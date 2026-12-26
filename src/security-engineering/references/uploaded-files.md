# Users supply files, archives or serialized data

There are four separate risks: where the file lands, what opens it, who can fetch it, and what browsers do with it. A virus scan answers none of them fully.

**Where it lands.** Store under a generated name and keep the user's name as display data. If a user path is unavoidable, join it to the root, resolve fully including links, and compare by path component. A string prefix check lets `/data/uploads-old` pass for `/data/uploads`. The check and the open must refer to the same file, so where others can write to the directory use an open that stays beneath a directory handle through every path component.

**Archives.** Apply that check to every entry and refuse links and special files. Count entries and bytes while extracting, not from the header: at 1000 to 1, a 10 MB archive becomes 10 GB. Nested archives multiply. Extract into an empty private directory and move the approved files out.

**What opens it.** Decoders for images, documents and media are large and have memory bugs, so malformed "data" can run code. Decide type from content and accept a short list. Decode and re-encode images into an approved format with metadata copying disabled, then check that location, embedded profiles and other disallowed metadata are absent from the result. Re-encoding drops much smuggled content and is no guarantee, so keep decoder isolation and resource limits. Check pixel dimensions before decoding, because a tiny file can declare an enormous canvas. For complex formats, use a separate process with no network, no secrets, and time and memory limits.

Disable external entity and external document loading in XML-based parsers, including the office formats and SVG built on them. The defaults differ by library, so test yours.

**Serialized objects.** Do not revive untrusted bytes with a format that can construct arbitrary types or run hooks. Some data loaders offer this quietly through a "full" or "unsafe" mode, and some model and cache files are executable formats. Use a data-only format parsed into a declared shape. A signature helps only if nobody untrusted can obtain a signed value. It proves origin, not safety.

**Who can fetch it.** The file inherits the access rule of the record it belongs to. A public bucket with random names becomes permanent public access once a link is shared. Signed download links work for anyone holding them, so keep them short and issue them after the check.

**Direct upload to storage.** The signed upload permission should fix the object key, maximum size and expiry. An upload permission can usually be used again until it expires, so the client may replace an object after inspection. Keep uploads pending in a location the application never serves directly. Inspect an immutable object version, then publish that exact version or copy the verified bytes to a destination the uploader cannot replace. Bind approval to the version or digest. Expire upload permissions and delete abandoned uploads.

**What browsers do.** An uploaded HTML or SVG served from the app's own origin runs script as the app. Serve user files from a separate registrable domain, force download for anything outside a short safe list, set the content type yourself and forbid sniffing. Images shown inline through an image element are lower risk than the same file opened directly, and the direct address still exists.

If the product must host user HTML, isolation by origin is the control. Filtering is secondary.

**Verify** with an archive containing a parent-directory entry and a link, an archive that expands past the limit, an SVG with script opened directly, an XML file naming a local file as an entity, and another user's file address. For direct upload, reuse the upload permission after approval and confirm the served bytes do not change. Check that nothing was written outside the root and that no partial extraction remains. Run these in a test environment with harmless stand-in files.
