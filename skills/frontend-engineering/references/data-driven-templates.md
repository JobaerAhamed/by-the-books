# Pages are assembled from content-system data or schemas, and prototype and live output differ

This applies when editors, not developers, decide what appears: a content system, a page builder or server-sent layouts.

## One template for prototype and live site

A prototype with its own templates drifts from what the content system outputs, and stops being trustworthy. Render the same template files in the style guide and in production, so identical data gives identical markup. That may need a template language or component runtime both sides can execute, or a rendering service the content system calls. Weigh this against the coupling it creates before choosing it for a small site.

## Describe each component's data first

Write a schema per component before its template: fields, types, which are required, allowed values and permitted alternatives. A standard schema format lets existing tools read it. It does four jobs:

- Forces design questions early, such as how two quotes look where three were drawn.
- Rejects bad content before rendering, with a message naming the field.
- Gives the template a known input.
- Can generate the editing form.

A restricted schema can encode a ready-made recipe, such as exactly four team photos, so editors choose an outcome without assembling it.

## Generate the editing fields

Recreating schema fields by hand in the content system is repetitive and loses detail. An importer that turns component and layout schemas into content types lets a new component reach editors without separate backend work. It pays off with many components that change. For a few stable ones, do it by hand. Decide what happens to stored content when a schema changes, and version or migrate it.

## Let data choose, and limit what it can change

A layout that renders whatever blocks its data lists, through a registry from block type to component, is reusable for any combination. A layout with hard-coded imports is not. Offer a closed set of variants and no raw markup, wrapper or source-order edits. Those limits are what keep hundreds of editor-made pages from breaking. When editors keep needing something the set lacks, add a designed variant.

Treat the content as untrusted input. An unknown block type renders nothing visible to readers and is reported, one bad block does not blank the page, and rich text is sanitized before it becomes markup.

**Verify.** Render the same data through the style guide and the live path and compare the markup. Feed a missing field, too many items, an unknown type and script in a text field.
