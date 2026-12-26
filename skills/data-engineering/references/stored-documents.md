# A stored JSON or serialized document comes back changed, or an old one no longer loads

A document in a column, cache, queue or file is a contract with every release that ever wrote one. A deploy replaces the code but leaves the stored documents as they are.

| What happens | Why | Do |
| --- | --- | --- |
| A newer field disappears | An older instance loads the document into its own type, edits it and saves the whole thing | Change only your own keys, or keep unknown ones and write them back. Hold a new field until no old writer is left |
| A long number changes in its last digits | A reader held it as a double, which is exact only up to 2^53 | Store identifiers as strings, or decode into an exact type |
| Zero, false or empty turns into a default | The writer leaves out "empty" values, and the reader fills in its own | Make absent, null and zero three different things on purpose |
| A date shifts or loses precision | No zone, or a store that keeps fewer digits | Write the zone, and use a precision the store holds |
| An enum means something else | A position was stored and a value was inserted before it | Store names, or numbers written out by hand |
| A hash or signature no longer matches | Key order or spacing differs between writers | Sign the stored bytes, not a re-encoded copy |

**Reading old ones.** Give the document a version when its shape changes in a way that defaults cannot express, and convert old versions in one place as they are read. Make every reader accept both forms before any writer produces the new one. Rewrite old rows in batches only if you want to delete the old reader.

**When a field should be a column.** Move it out if you filter, join, sort or constrain by it, or if other systems write it. Keep the document for what is read whole and belongs together.

**Verify.** Keep a real sample from each release as a test file and load them all. Load, save and compare a document holding an unknown field, a zero, an empty list, a null and an identifier above 2^53.
