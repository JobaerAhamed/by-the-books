# Indexed documents come back split, mangled, stale or shown to the wrong reader

Open the stored chunks for ten documents you are permitted to read and read them as the model would. Many ranking problems are visible there without a single metric.

**Extraction.** Compare text with the original for tables, columns, scans, footnotes, headers and code. A row reading "Premium 36 12 yes" has lost its column names. Repeat headers with each row or keep the table whole. Flag scanned pages that yield little text, since an empty document usually indexes without an error.

**Splitting.** Prefer the document's own units: section, clause, question and answer, function, table. Fixed windows are a fallback for text with no structure. A useful chunk states what it is about when read alone.

Example: "This does not apply to refurbished units." Alone, it answers nothing. Prefixed with the document title, product and section path, it can be found and understood. Generated summaries or keywords can add this context too, but they are model output, so keep them apart from the quoted source and re-create them when the text changes.

| Symptom | Try |
| --- | --- |
| Value found without its condition | Larger or structural chunks, or fetch the parent section |
| Relevant sentence lost in a long chunk | Smaller units for matching, larger context sent |
| Answer straddles two chunks | Split at structure, or add overlap |
| Same text returned five times | Deduplicate, and reduce overlap |

There is no best size to copy. Compare two or three on labelled questions, holding the total tokens sent constant, or the larger chunk wins simply by sending more.

**Keep it current**

- Give each chunk a source identifier, version and access scope.
- Replace all chunks of a changed document together, so a query cannot mix an old clause with a new one. Build the new set, then switch.
- Handle deletion and permission changes as well as additions. An add-only job keeps answering from a withdrawn policy.
- Where two versions must both remain, store effective dates and filter by the date the question is about.
- Monitor the age of the oldest unprocessed change and counts by source, comparing them with the source system.

**Permissions.** Filter by the asking reader's access inside the search, before the top results are taken. If you take the top ten and then remove forbidden ones, a reader may get nothing although permitted passages were at rank eleven, and counts or timing can hint at what exists. Get access rules from the source system rather than from the model. Unless the delay before a revocation reaches the index is acceptable, re-check the final passages against the source as well. Some approximate indexes return too few results under a narrow filter, so test the smallest group.

If restricted text has already reached the wrong reader, the first step, before any rebuild, is to stop serving every source whose access rules are not enforced, not only the document that surfaced, and to clear stored answers built from them, or to propose exactly that if you lack the authority. Keep the records that show who received what, and tell whoever owns disclosure incidents.

**Changing the embedding model.** Treat vectors from different models as incomparable, even with equal dimensions, unless the publisher documents a shared space. Re-embed everything into a separate index and compare on labelled questions. With the approval the project requires, switch queries and documents together. Keep the old index until the result holds, and keep applying updates, deletions and permission changes to it, or a rollback will bring back withdrawn and revoked content. Delete it only with that approval too.

**When simple is enough.** For short, self-contained items such as catalogue entries or common questions, use one item per chunk and skip splitting. When documents have reliable sections, structure beats clever segmentation by a model, which adds cost and variation on every re-index.

**Verify.** With test documents and a test reader, edit one, delete another and revoke access to a third. After the stated delay, ask about each as an affected reader. Expect the new text, "not found" and no trace of the restricted one. Then pick 20 random chunks and ask whether each names its own subject.
