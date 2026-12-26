# The answer is in our documents but the assistant does not find it

**Locate the fault with one failing question**

Look only at content you are permitted to read.

1. Search the source for the passage. Missing there: a content gap, so the correct answer is "not found".
2. Look in the index itself. Missing, stale, split from its heading or garbled: a preparation fault, and no ranking change fixes it.
3. Look at the filters. Wrong language, date, product or permission: a filter fault.
4. Look at the ranked list to a much greater depth than you send. Present at rank 40: a ranking fault. Not there at all: a matching fault.
5. Look at the text actually sent. Retrieved but cut by a length limit: an assembly fault.
6. Sent and still answered wrongly: not a retrieval fault.

**Match the search to the query**

| Query pattern | Strong | Weak |
| --- | --- | --- |
| Codes, part numbers, names, quoted errors | Term search, exact lookup | Embeddings: HX-2207-B sits beside HX-2270-B |
| Descriptions, paraphrase | Semantic | Term search when no words are shared |
| Question in one language, documents in another | Multilingual semantic search, or translating the query | Plain term search |
| Both kinds in one box | Combined, or a rule that routes identifiers to lookup | Either alone |

Use term search (BM25 in many search engines; a database's built-in text search may rank differently) as the baseline, since it is cheap, inspectable and hard to beat on exact strings. Check its tokenizer: one that splits on hyphens can turn a part number into fragments. When the language or vocabulary gap is known in advance, begin with the semantic option and keep the baseline for comparison.

**Combine carefully** (hybrid search). Term and vector scores are on different scales, so adding them raw lets one dominate. Merge by rank position, or normalize and tune weights on labelled queries. A reranker improves the order of candidates it is given and cannot recover a passage missing from them. Measure recall at the candidate depth first, then ordering at the depth you send. A reranker also costs latency per candidate.

**Follow-up questions.** "And the larger one?" has nothing to search for. Rewrite it into a standalone question from the conversation, keep the original for the answer, and test rewriting separately. A rewriter can drop a negation or a part number.

**Measure**

- Collect 50 or more real or realistic questions, mark the passages that answer each, and include identifiers, paraphrases, multi-passage questions and unanswerable ones.
- Report recall at k (how much of the needed evidence was found) and how much of what was sent was relevant. Report by query type.
- Anchor labels to document and text span, not to chunk number, or changing the split invalidates every label.
- Score answers separately with the correct passages supplied by hand. That is roughly the ceiling for retrieval work. If it is low, ranking gains will not rescue the answers.

More passages raise recall and add distraction and cost. Increase k until answer quality stops improving, not until recall is perfect. For questions needing several passages, reserve space across documents so that one source does not fill the list.

A nearest-neighbour search can return its closest matches even when nothing is relevant. Decide on labelled unanswerable questions how to recognize "nothing relevant". Raw similarity cutoffs shift with the embedding model and query type.

Keep added components only when they win. Record the baseline, each addition's gain by query type and its latency.

**Verify.** Report the labelled set before and after, and list which questions flipped each way. Include one near-identical identifier and one unanswerable question. An overall gain that breaks exact lookups is not acceptable to someone typing a part number.
