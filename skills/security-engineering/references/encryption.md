# Asked to encrypt stored data

Name who must not be able to read it. The layer follows, and many requests are met by a layer that does not address the fear behind them.

| Reader to stop | What works | What does not |
| --- | --- | --- |
| Someone with a stolen disk | disk, volume or database encryption, with keys stored elsewhere | login and permission rules, which a raw disk read bypasses |
| Someone with a lost or copied backup | encryption of the backup itself, with its key stored elsewhere | disk encryption on the source server, since a dump taken through the running system is plaintext |
| A database administrator, leaked query access, injection through another path | encryption in the application, key outside the database | disk encryption, since the database decrypts for every query |
| Whoever takes over the application | keep the data out, or decrypt in a separate narrow service with limits and records | any key the application holds |
| You, the provider | keys held only by users, accepting lost recovery and server-side search | keys in your own key service |

If the driver is a contract or audit clause, read its wording. Platform encryption may satisfy it entirely, and field encryption would add cost without credit.

**Consider not storing it.** If you only compare, store a hash. If you only show the last four digits, store those. If a payment provider can hold the number, keep its token. For low-variety values such as phone numbers or national identifiers, an unkeyed hash can be reversed by trying all of them. Use a keyed hash, with the key outside the database.

**If you do encrypt a field:**

1. Use authenticated encryption through a maintained high-level library that manages nonces. Reusing a nonce with common modes can expose plaintext and permit forgery. Do not assemble a mode and a separate checksum yourself.
2. Bind context: pass record ID, tenant and field name as associated data. Otherwise someone with write access can copy the encrypted salary from one row to another and it decrypts happily.
3. Store a key identifier with each value.
4. Use a key service to protect data keys, so that rotation of the master key does not require rewriting all data.
5. Keep decryption in few places, and record who asked.

**What you lose.** You give up sorting, range queries, partial search and database constraints on that field. A keyed hash column restores exact match and uniqueness. It also reveals which rows are equal, a real leak for values such as a diagnosis. Decide with the owner before choosing deterministic encryption for convenience.

**Existing data.** First make every reader handle both forms, and only then write encrypted values, without rolling back past that reader change. Convert the old in batches without overwriting newer updates, verify by decrypting, then drop the plaintext with the data owner's approval. Remember replicas, search indexes, exports, logs and old backups, where the plaintext remains until they expire. Do not delete plaintext until a restored copy decrypts with keys restored from their own backup.

**Key loss is data loss.** Back up keys separately from data, with different access. A backup holding both gives a thief everything, and a data backup without its keys restores nothing. Destroying a per-user key can serve as deletion across backups, if no other copy exists. It cannot be undone, so check retention duties and get approval first.

**In transit.** Use TLS on every link that leaves the host, internal ones included, since those links carry credentials and personal data, and verify the certificate. An encrypted overlay or mesh that authenticates both ends also satisfies this. A client configured to skip verification is encrypted to whoever answers.

**Verify** on test records, never by altering live rows, by reading the stored bytes with database access alone and finding nothing usable. Swap two encrypted values between rows and expect decryption to fail. Decrypt data under the previous key after a rotation. Restore data and keys from backup on a clean, access-controlled machine.
