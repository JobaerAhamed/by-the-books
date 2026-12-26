# Can one stored answer serve another request?

Reusing a prompt prefix saves computation and still generates a fresh answer. Reusing an answer asserts that two requests deserve the same reply. The second needs evidence.

**Exact reuse.** The key must cover everything that could change the right answer: normalized question, tenant and access scope, retrieved document versions, language, product or region, prompt and model version, relevant settings, and conversation state. Leave out only what you can show is irrelevant. Omit per-call tracing IDs that do not affect the answer. Preserve identifiers that select a record, operation, conversation or other fact the answer depends on.

Identity rules:

- If data about one person influenced the answer, put their identity in the key and reuse it only for them, or do not cache it. If permission-limited data influenced it, share it only among requests whose current access covers every source used. Check access when reading, since it may have been revoked after storage.
- A public question can yield a private answer when the prompt contains the user's profile. Decide by what the model was sent, not by how the question sounds.

**Similarity reuse** (a semantic cache) is risky because closeness in embedding space means same topic, not same answer. "Can I return opened software?" and "Can I return unopened software?" are neighbours with opposite answers. So are different model numbers, dates and currencies. "What about the other one?" matches countless conversations and means something else in each.

Before enabling it:

1. Replay real or representative questions without serving the cached answer, and collect would-be hits near the chosen threshold.
2. Label whether the stored answer is right for the new question, not whether the questions look alike. Add adversarial pairs that differ in one name, number, negation or date.
3. Set a tolerated wrong-hit rate from the harm. Zero errors in 300 independent labelled hits, sampled from all accepted ones, still allows a true rate near 1%.
4. Exclude follow-ups, personal data, prices, availability, safety topics and tool results unless each has its own evidence.
5. Require matching identifiers, numbers and scope in code before accepting a hit.

No threshold transfers from an article or another embedding model.

**A safer form for common questions.** Match incoming text to a small list of curated questions with owned, approved answers, and send unmatched questions to the normal path. If answers are public, stable and context-free, labelled matching shows an acceptable error rate and entries have owners, this is a reasonable thing to ship. Do not reject it merely because it uses embeddings.

**Staleness.** Tie entries to source versions where possible, and delete or bypass them when the source changes. Use expiry as a second limit, set by how long a wrong answer can be tolerated. A six-hour expiry means that a withdrawn policy may be repeated for six hours. Changing the prompt, model or safety rules should start a new namespace.

A cached wrong answer is repeated to everyone until removed, so store only responses that passed their checks. Do not store errors, declines caused by a temporary outage, or partial streams. Provide a way to remove one entry quickly.

**Judge the benefit by hits.** An 80% faster average on replayed traffic may come from a test full of duplicates. Report hit rate on real traffic, latency for misses and wrong hits. Estimate saved generation cost and latency from the actual hit distribution, then subtract lookup, storage, invalidation, operational and error costs. Keep the cache only when the measured benefit justifies those costs. A cache added for speed becomes load-bearing as traffic grows, so size the service to run without it or treat the cache as critical.

**Verify.** In a test environment, run two tenants, a revoked user, a changed source document and the one-word-different pairs through the cache. Each must miss or return a correct permitted answer. Then turn the cache off under a load test and confirm that the service survives.
