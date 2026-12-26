---
name: ai-engineering
description: Use this skill when a product feature built on a language model makes things up, misses facts in your documents, forgets earlier messages, calls the wrong tool, costs too much or got worse with no deploy. Also for judging prompt or model changes, LLM judges, retrieval (RAG), fine-tuning, agents and answer caching. Not for configuring a coding assistant.
license: MIT
metadata:
  collection: by-the-books
  version: "0.1.0"
---

# AI engineering

A model's output is not guaranteed to be right, so give it only work that needs a model, and measure it. Start from real failing inputs you may read: what was sent, what came back and which stage failed first. Answer small questions small. Stay inside the project's provider and data rules. Each arrow leads to the steps, limits and exceptions its line leaves out. Before you answer, open the one or two that match the case; skip them only for a quick question with little at stake.

## Rules that settle most arguments

1. **A plain function beats a model** for arithmetic, counts, lookups, fixed rules and anything that must hold every time.
2. **Evaluate before you tune.** A better answer to one case is not an improvement.
3. **Fix the first broken stage.** A remedy for one fault rarely repairs another.
4. **Use retrieval for facts, not fine-tuning.** Tuning changes behaviour and leaves facts stale and uncitable.
5. **Treat text you did not write as untrusted.** Enforce authority in code, not in the prompt.
6. **Make one direct call before you add a framework or agent,** unless a shared gateway, an existing framework or durable approvals already call for more. Any added part must fix a failing measure you can name. → [added machinery](references/added-machinery.md)

## Judge quality

- **Before shipping:** write the quality, latency and cost bars first, unless it is a throwaway spike. Score typical and feared inputs through the production path, and require severe cases to pass on every run. → [success bar](references/success-bar.md)
- **Choosing a check:** use code for what can be parsed, run or compared. Give free text a pass rate, not an equality test, unless exact wording is the requirement. → [output scoring](references/output-scoring.md)
- **Trusting a model grader:** compare it with human labels before its score blocks a release or decides anything sensitive. A coarse check with cheap, visible errors needs only a spot check. → [model grader](references/model-grader.md)
- **A grader's average moved:** check the same inputs were scored, then re-grade the old stored outputs today. If their scores drop too, the grader moved.
- **"It improved":** hold the change on any new severe failure, whatever the average. A gap within chance is no gain. → [version comparison](references/version-comparison.md)

## Fix weak output and supply facts

- **Cause unknown:** change one thing at a time, and label failures as instruction, missing fact, form or capability. → [failure diagnosis](references/failure-diagnosis.md)
- **Prompt edits:** read the rendered prompt, then run the whole set. → [prompt edits](references/prompt-edits.md)
- **Confident falsehoods (hallucination):** check whether the right fact was in the text sent, then allow "not found" and count wrong refusals too. → [confident errors](references/confident-errors.md)
- **Code consumes the output:** let values be absent. Before any write, check in code that each value is allowed, exists and may be used by this caller, since valid JSON can carry an invented value. → [structured output](references/structured-output.md)
- **Fine-tuning proposed:** try instructions, context and examples first, unless a style defect has survived them or a prompted model cannot meet a latency, cost or offline limit. → [tuning decision](references/tuning-decision.md)
- **Collecting training examples:** confirm the data may be used, and hold out whole customers or documents, not random rows. → [training data](references/training-data.md)
- **Picking or switching a model:** drop models failing hard constraints, then test the rest on your set with the prompt adapted to each. → [model choice](references/model-choice.md)
- **Need for retrieval (RAG):** test sending a small corpus whole, with facts from its middle, if every reader may see all of it. → [retrieval need](references/retrieval-need.md)
- **Counts and totals:** run a query, since passage search sees only the closest matches. If the model writes it, use a database role that can only read approved views, with the reader's row permissions and time and row caps.
- **Retrieval misses:** look for the passage in the index first, then compare with term search (BM25), which usually beats embeddings on part numbers and codes. If queries and documents share no vocabulary, lead with multilingual semantic search or query translation. → [retrieval misses](references/retrieval-misses.md)
- **Split, stale or mangled text:** read the stored chunks and fix parsing before retrieval settings. → [document preparation](references/document-preparation.md)
- **Restricted documents:** filter by the reader's access before ranking. If someone already got text they may not see, first stop serving every source with unenforced rules, or propose that. → [document preparation](references/document-preparation.md)
- **Changing the embedding model:** build a second index, and keep applying deletions and revocations to the old one until it is dropped.
- **Long chats:** pin the current goal and constraints. Let the user's explicit corrections replace them, never retrieved pages or tool results. Read money, permissions and completed actions from the system of record. → [long conversations](references/long-conversations.md)

## Let the model act

- **Outside text reaches a tool that writes or publishes** (prompt injection): hold consequential writes for a person who approves the exact values, even with no private data in reach. Authorize every read and write in code as the person served. → [untrusted content](references/untrusted-content.md)
- **Private data, outside text and a way out together** (the lethal trifecta): close one, even if every tool only reads, since a link or remote image can carry data out.
- **Wrong tool or invented arguments:** offer few tools and take identity from the session. Check ownership and state inside the write. → [tool calls](references/tool-calls.md)
- **Multi-step runs:** cap steps, time and spend, and hold irreversible steps for a rule or a person. Before any external write, know how a rerun detects it already happened. → [multi-step runs](references/multi-step-runs.md)
- **Judging whether an agent works:** check the resulting state of whole runs, not its own report. Multiplied step rates mislead when failures cluster.

## Run it

- **Cost or latency:** find the dominant tokens or stage before changing models. Score any saving that can change answers on the slice it affects. → [cost and latency](references/cost-and-latency.md)
- **Streaming model output:** do not stream output a check must see whole.
- **Stored answers:** reuse only within the access scope that shaped them, and only for that person if their own data did. Check current access on every read, and drop them when a source changes. → [cached answers](references/cached-answers.md)
- **Matching stored answers by similarity (semantic cache):** serve only after labelled would-be hits prove it, since one name, number or negation can flip the answer.
- **Worse with no deploy:** rerun a fixed set, and check served model, data and grader. → [silent drift](references/silent-drift.md)
- **Logging calls:** record metadata only, unless content has a purpose, approval and retention, and never where policy forbids it. Local dumps count, and telemetry libraries may store prompts by default. → [call records](references/call-records.md)
- **Thumbs and edits:** treat them as leads, and measure accuracy on a labelled random sample. → [user feedback](references/user-feedback.md)

## Stay safe

This skill gives advice, not permission, and a question or a review is not a request to edit. Get a clear yes from someone who may give it before you touch a live system or its data, delete, spend, contact people, disclose anything or do what cannot be undone. Unsure who decides, or whether it is safe? Propose the step and stop.

A timeout means unknown, not failed, and finding no record proves nothing while the first attempt can still land. Repeat only if one of these holds: repeating is harmless; the receiver still deduplicates the same operation ID with the same arguments; or the first attempt can no longer take effect and the authoritative record, read after that point, shows nothing. Otherwise leave it pending until a definitive answer or a person settles it. Do not refund or undo it on a guess.

- Stub side effects in evaluation, replay, shadow and attack runs, even through the production path. Use real traffic only where data rules allow. Attack live systems only with their owner's authorization and test data.
- System text can leak, so put no secret in it.
- Run model-generated code isolated, as a tool or as a check, with no credentials and limited network, files and time.

## Finish

Before designing tool or data access, open the untrusted content reference. For a release, open success bar and version comparison. For a full design or audit, take the sections in order and skip what does not apply. Report the first failing stage, its evidence, the smallest change and what would prove it wrong. Re-run the failures plus cases that used to pass, or say what to run. Leave client retries, rendering and general service design to others.
