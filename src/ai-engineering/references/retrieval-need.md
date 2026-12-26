# Do we need retrieval, a query or just a longer prompt?

"The model must answer from our data" does not imply a vector index. Choose by the question's shape, the corpus size and who may read what.

| Situation | Start with |
| --- | --- |
| Small stable corpus, same readers, fits comfortably in context | Send all of it, then test it as below |
| Many documents, each question needs a few passages | Passage retrieval |
| "How many", "total", "latest", "all customers who" | A query against the system of record |
| One known record: this order, this user's plan | Fetch by identifier |
| Changes by the minute: stock, status, price | A live call at request time |
| Needs all of one long document | Send that document, or process it in sections and combine |
| Fixed answer to a common question | Stored approved text |
| Facts never change and are widely known | Perhaps nothing: test without context first |

Features often mix these. A support bot might retrieve policy passages and fetch the order by identifier.

**Sending everything.** Count tokens for the real corpus plus instructions, history and the answer. Then test, because fitting inside the limit does not mean that the middle gets used. Ask about facts from the beginning, middle and end, and about two facts far apart. Put stable text first so a prefix cache can reuse it. This option is simple and avoids retrieval misses entirely.

It stops being right when:

- readers have different permissions. Sending a restricted section with "do not reveal this" gives the model text the reader is not allowed to see. Select permitted sections in code first.
- cost or latency per question exceeds the bar even with prefix reuse.
- the corpus will clearly outgrow the window soon, not merely someday.
- accuracy falls as irrelevant material grows.

**Passage search is the wrong tool for sets.** Asked "how many invoices are overdue?", it returns the five passages most like the question, and the model counts those five. The answer looks grounded and is wrong. Run a query instead. For a handful of recurring questions, parameterized queries chosen by the model are safer than free-form ones.

**When the model writes the query,** run it under a database role that can only read approved views and cannot touch the base tables. Do not assume that row policies on a table reach through a view: in some engines a view reads with its owner's rights, and a view owned by the table's owner skips those policies. One combination that works is a view owned by a separate role that owns no tables and is not exempt from row policies, with the policies keyed to the reader. Make sure the query cannot change who the reader is. SQL can switch an identity held in a session setting, or a shared login's role, so connect with a login per reader, or accept only a single read statement and block the functions that change settings. A view that runs with the caller's rights can also work, but the role can then query the base tables directly, so their row policies and column grants are the limit, not the view. Test as two readers, including a query that tries to change the identity. Cap time and rows, and show the interpretation of ambiguous terms.

Questions about a theme across everything ("what do customers complain about most?") are also not lookup questions. Classify or summarize every item in a batch, then aggregate in code.

**If retrieval is needed, use what is already running.** A relational database with text search, or the project's existing search service, supports a first version for many collections. Add a new store when measured recall, scale or filtering demands it. Changing the store does not fix badly split documents.

**When the default reverses.** Build retrieval early for a corpus that fits today if per-reader permissions, source citations at passage level or known near-term growth require it. Skip it for a corpus that does not fit if questions always name the document.

**Verify.** Write 20 real questions and mark which source holds each answer and whether it is a lookup, a set question or a live value. If more than a few are not passage lookups, the design needs more than an index. For the send-everything option, compare answers against the same questions with only the right section supplied. A clear gap that persists over repeated runs suggests that the extra material is hurting.
