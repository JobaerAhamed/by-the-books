# XSS: user or third-party content is shown in a page

**Default.** Insert user data as text through the framework's normal binding. The risk sits in the exceptions, so search for them: raw HTML properties, URL attributes, script blocks, and code that builds markup outside the framework.

| Destination | What makes it safe |
| --- | --- |
| Element text, quoted attribute | normal escaping |
| Link or image address | parse and allow listed schemes. Escaping leaves a script-scheme link working |
| Data inside a script block | serialize as JSON and escape `<` too, or a value containing a closing script tag ends the block |
| Event attribute, style text, unquoted attribute | do not put user data there. Use a data attribute and code you own |
| Rich text, rendered Markdown, a frame's `srcdoc` | one shared, maintained sanitizer with an allowlist |

**One vetted path.** Where a risky operation is needed, such as setting HTML, send every use through one shared helper with the protection built in, so that a new caller gets it by default and review has one place to look.

**Sanitizing.** Do it as the last step. Any string change afterwards can rebuild what was removed, and Markdown can carry raw HTML and script-scheme links, so sanitize its output and not its input. Keep the original and sanitize at render, caching the result by sanitizer version, so a sanitizer fix also protects old content. Sanitizing only on save leaves everything saved earlier. Do not write your own filter. If other consumers read the stored value, they need safe handling for their own output.

**When user HTML and script are the product.** A site builder or a code playground cannot be sanitized into usefulness. Serve it from a separate registrable domain, or in a sandboxed frame without same-origin privileges. The frame attribute does not apply when the address is opened directly, so a document on your origin also needs a `sandbox` content policy without `allow-same-origin`. Check each message's origin. A sandboxed frame's origin reads `null`, so check the source window instead and send it no secrets.

**Content policy as a second layer.** A useful policy blocks inline script and dynamic evaluation, and allows scripts by nonce or hash. A policy that permits all inline script provides little against injection, and long host lists often include a site hosting something exploitable. Generate the nonce per response. A nonce cached with the page is a constant. For an existing app, start in report-only mode, fix violations, then enforce. Also set who may frame the page, for clickjacking, and restrict base and form targets.

Do not promise that the policy fixes the injection. Fix the output first.

**Third-party script** runs with the page's full authority: it can read forms, tokens and everything rendered. In order of preference:

1. Do without it, or call the vendor from your server.
2. Isolate it in a sandboxed frame on another origin.
3. Self-host a reviewed version, or pin the exact file with an integrity hash.
4. If the vendor changes the file in place, a hash breaks the page at the next change. Accept it only on pages without credentials, payments or private data.

A tag manager lets anyone with its login add script to the page, so its access list is part of your deploy permissions.

**Links that open new windows** should not give the opened page a handle to yours. Modern browsers default to this for ordinary blank targets. Script-opened windows need it stated.

**Client-side sources.** The address fragment, window messages and stored values reach the page without passing the server. Check the sender's origin on messages, and do not use these as HTML or as a navigation target.

**Verify** in a test environment by saving content with an event attribute, a script-scheme link, a closing script tag and an encoded variant, then viewing as another user. Confirm nothing executes with the policy switched off, then confirm the policy blocks a deliberate inline script.
