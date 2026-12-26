// A minimal, deterministic ZIP writer (stored entries, fixed timestamps) so
// archives are byte-identical on every machine without a dependency.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const DOS_DATE = 0x0021; // 1980-01-01
const UTF8 = 0x0800;

export function zip(files: Map<string, string>): Buffer {
  const local: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  for (const name of [...files.keys()].sort()) {
    if (name.startsWith('/') || name.includes('\\') || name.split('/').some((p) => p === '..' || p === '')) throw new Error(`unsafe archive entry: ${name}`);
    const data = Buffer.from(files.get(name)!, 'utf8');
    const nameBytes = Buffer.from(name, 'utf8');
    const crc = zlib.crc32(data);
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0);
    head.writeUInt16LE(20, 4);
    head.writeUInt16LE(UTF8, 6);
    head.writeUInt16LE(0, 8);
    head.writeUInt16LE(0, 10);
    head.writeUInt16LE(DOS_DATE, 12);
    head.writeUInt32LE(crc, 14);
    head.writeUInt32LE(data.length, 18);
    head.writeUInt32LE(data.length, 22);
    head.writeUInt16LE(nameBytes.length, 26);
    const dir = Buffer.alloc(46);
    dir.writeUInt32LE(0x02014b50, 0);
    dir.writeUInt16LE(20, 4);
    dir.writeUInt16LE(20, 6);
    dir.writeUInt16LE(UTF8, 8);
    dir.writeUInt16LE(DOS_DATE, 14);
    dir.writeUInt32LE(crc, 16);
    dir.writeUInt32LE(data.length, 20);
    dir.writeUInt32LE(data.length, 24);
    dir.writeUInt16LE(nameBytes.length, 28);
    dir.writeUInt32LE((0o100644 << 16) >>> 0, 38);
    dir.writeUInt32LE(offset, 42);
    local.push(head, nameBytes, data);
    central.push(dir, nameBytes);
    offset += 30 + nameBytes.length + data.length;
  }
  const dirBytes = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.size, 8);
  end.writeUInt16LE(files.size, 10);
  end.writeUInt32LE(dirBytes.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, dirBytes, end]);
}

/** Reads back the entries of an archive written by `zip`, for verification. */
export function unzip(archive: Buffer): Map<string, string> {
  const out = new Map<string, string>();
  let at = 0;
  while (archive.readUInt32LE(at) === 0x04034b50) {
    const size = archive.readUInt32LE(at + 18);
    const nameLen = archive.readUInt16LE(at + 26);
    const name = archive.subarray(at + 30, at + 30 + nameLen).toString('utf8');
    const data = archive.subarray(at + 30 + nameLen, at + 30 + nameLen + size);
    if (zlib.crc32(data) !== archive.readUInt32LE(at + 14)) throw new Error(`checksum mismatch: ${name}`);
    out.set(name, data.toString('utf8'));
    at += 30 + nameLen + size;
  }
  return out;
}

/** The same for npm, which only takes a gzipped tar. Stored rather than compressed, for the reason above. */
export function tgz(files: ReadonlyMap<string, string>): Buffer {
  const blocks: Buffer[] = [];
  for (const name of [...files.keys()].sort()) {
    const data = Buffer.from(files.get(name)!, 'utf8');
    if (Buffer.byteLength(name) > 100) throw new Error(`archive entry name is over 100 bytes: ${name}`);
    const head = Buffer.alloc(512);
    head.write(name, 0);
    head.write('0000644\0', 100);
    head.write('0000000\0', 108);
    head.write('0000000\0', 116);
    head.write(`${data.length.toString(8).padStart(11, '0')}\0`, 124);
    head.write('00000000000\0', 136);
    head.write('        0', 148);
    head.write('ustar\u000000', 257);
    head.write(
      `${head
        .reduce((sum, byte) => sum + byte, 0)
        .toString(8)
        .padStart(6, '0')}\0 `,
      148,
    );
    blocks.push(head, data, Buffer.alloc((512 - (data.length % 512)) % 512));
  }
  const packed = zlib.gzipSync(Buffer.concat([...blocks, Buffer.alloc(1024)]), { level: 0 });
  packed[9] = 255; // the byte that names the operating system
  return packed;
}

/** One archive per skill, one for the collection, any `extra` files as they are, and a checksum list. Every skill folder carries the license. */
export function archives(outputs: Map<string, string>, version: string, extra: ReadonlyMap<string, Buffer> = new Map()): Map<string, Buffer> {
  const out = new Map<string, Buffer>();
  const all = new Map<string, string>();
  const bySkill = new Map<string, Map<string, string>>();
  for (const [rel, text] of outputs) {
    const inner = rel.replace(/^skills\//, '');
    all.set(inner, text);
    const [name] = inner.split('/');
    if (inner.includes('/')) bySkill.set(name!, (bySkill.get(name!) ?? new Map<string, string>()).set(inner, text));
  }
  for (const [name, files] of bySkill) {
    out.set(`${name}-${version}.zip`, zip(files));
  }
  out.set(`by-the-books-${version}.zip`, zip(all));
  for (const [name, bytes] of extra) out.set(name, bytes);
  const sums = [...out].sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, bytes]) => `${crypto.createHash('sha256').update(bytes).digest('hex')}  ${name}\n`);
  out.set('SHA256SUMS', Buffer.from(sums.join('')));
  return out;
}

/**
 * Replaces `dir`, which holds only generated files, with `files`. Everything is
 * written to a sibling temporary directory first, so a failure leaves the
 * previous contents in place.
 */
export function replaceDir(dir: string, files: Map<string, Buffer>): void {
  const tmp = fs.mkdtempSync(path.join(path.dirname(dir), `.${path.basename(dir)}-`));
  const old = `${tmp}.old`;
  try {
    fs.chmodSync(tmp, 0o755);
    for (const [name, bytes] of files) {
      if (path.basename(name) !== name) throw new Error(`unsafe archive name: ${name}`);
      fs.writeFileSync(path.join(tmp, name), bytes);
    }
    const had = fs.lstatSync(dir, { throwIfNoEntry: false });
    if (had) fs.renameSync(dir, old);
    try {
      fs.renameSync(tmp, dir);
    } catch (e) {
      if (had) fs.renameSync(old, dir);
      throw e;
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
    fs.rmSync(old, { recursive: true, force: true });
  }
}
