---
name: domain-engineering
description: "Use this skill when deciding what enforces a business rule or how to model a business area: a status set from many places, impossible combinations, double bookings, fields that disagree, old invoices changing after a price change, totals off by a cent, piled-up flags, one word with two meanings, an order stuck half done. Skip questions only about indexes, lock syntax or status codes."
license: MIT
metadata:
  collection: by-the-books
  version: "0.1.0"
---

# Domain engineering

A model is good when the rule the business would say out loud has one home that no write can get around. Follow the project's layering, naming and key conventions. Where no rule attaches, keep a plain field and stop.

First find the rule in the business's own words, every path that writes the state it protects (imports, admin screens and scheduled jobs included) and the records that already break it. Use only the access you were given, and otherwise hand the query to the data's owner. Each arrow leads to the steps, limits and exceptions its line leaves out. Before you answer, open the one or two that match the case; skip them only for a quick question with little at stake.

## Rules that settle most arguments

1. **"Must never" means blocked.** Relax it only when the act can be undone, no law, contract or consent forbids it and the business accepts temporary violations that are bounded, reliably detected and paid for. Nobody can say? Keep it blocked. A refund does not make a forbidden act permitted. → [rule strength](references/rule-strength.md)
2. **An invariant needs one gate.** Every write that could break a hard rule passes one point: a constraint, a conditional write or one versioned unit (the aggregate). Put in a unit only what the rule needs saved together, where a count can stand in for its members. → [unit of change](references/unit-of-change.md)
3. **Make illegal states impossible.** Each state carries its own data plus what a later step needs (the payment on a cancelled order), and changes are named operations that can refuse, not setters. → [state shapes](references/state-shapes.md)
4. **Give each word one meaning inside one boundary** (a bounded context). Use the staff's words in the code (ubiquitous language) and translate at the edges. → [business vocabulary](references/business-vocabulary.md)
5. **Do not rewrite history.** Edit what nobody has acted on. Once someone has, or it is in the books, add a linked correcting entry, unless a legal duty to erase applies. → [undo and correction](references/undo-and-correction.md)
6. **Spend modelling where the business is distinctive** (the core domain). Where no rule attaches, use plain record editing. For generic problems, use an existing product or library. → [model depth](references/model-depth.md)

## Protect rules

- **A rule spans several records** (at least one, at most N, no overlap): guard it with a constraint, a conditional write or one owning version that every writer passes, removals and imports included. → [set rule](references/set-rule.md)
- **Two requests each pass the check, yet together break the rule** (write skew): decide from data read under that guard. A transaction at common isolation levels, or a version on each record, does not prevent it. → [set rule](references/set-rule.md)
- **A limit or approval rule changes over time:** hold it as dated policy and record the version that decided each case. A number that never varied, or that defines the thing, stays in code. → [changing policy](references/changing-policy.md)
- **Where does this rule go:** on the owner of the data it uses, callable without a request or screen. A one-line guard needs no object. → [rule home](references/rule-home.md)

## State, history and shape

- **Callers set a status directly:** write the legal moves once, as a table, and replace the setter with an operation that saves only if what it relied on is unchanged, where a change has a precondition, permission or consequence. → [lifecycle](references/lifecycle.md)
- **Impossible combinations or a new status:** two things that advance independently get two statuses. Report rows that fit no state instead of defaulting them. → [state shapes](references/state-shapes.md)
- **Rolling out a new state:** teach every reader before anything writes it.
- **Undo, correct or delete:** ask who has acted on it. A reversal says the world changed, a correction says the record was wrong; a typo is never a refund. Erasure and retention duties belong to whoever owns the legal question. → [undo and correction](references/undo-and-correction.md)
- **A stored field disagrees with its facts:** derive it, unless it records a decision, a promise or an outside statement. Stop the drift, sort mismatches by cause and keep old values before overwriting or dropping any: a flag may be the only evidence of a missing fact. → [derived status](references/derived-status.md)
- **Old records change when current data does:** copy what was agreed, or pin an uneditable version; keep a reference for what should follow the present. → [frozen values](references/frozen-values.md)
- **Several jobs write one field:** same meaning, one writer and requests to it; different meanings, two fields. → [fact ownership](references/fact-ownership.md)
- **Choosing a key:** an identity that survives changes to every attribute. An outside code qualifies only if it never changes, is never reissued, exists at creation and is not sensitive. → [identity](references/identity.md)
- **Money, dates, quantities:** a value object with its unit; rounding and allocation are business decisions. → [value types](references/value-types.md)
- **A rule keeps growing flags:** find the unnamed business concept before rearranging conditionals. → [missing concept](references/missing-concept.md)

## Boundaries and new areas

- **One word, two rule sets:** compare fields, rules and owners. Barely overlapping means two models; one team with matching rules means merge; same fields but different reasons to change means keep two. → [overloaded term](references/overloaded-term.md)
- **A vendor's, legacy or another team's model:** map who depends on whom (context map). With rules of your own, translate at the edge (anticorruption layer); as a thin consumer, adopt theirs. Unknown codes stay visibly unhandled and release nothing irreversible. → [outside model](references/outside-model.md)
- **A new area:** walk a rejection, a partial result and a reversal through the model before fixing the schema. → [model scenarios](references/model-scenarios.md)
- **Documents and code disagree:** code shows what happens, not what should; settle each difference with someone who does the work. → [model and code drift](references/model-code-drift.md)

## Several owners

- **One action changes several owners:** state that is yours, in one store and must change together takes one local transaction; otherwise a recorded process (saga) with accepted intermediate states, hard-to-undo steps last. Where half-done is unacceptable, move that state under one owner, or use a shared transaction only if every participant demonstrably supports it (assume an outside party cannot). → [multi-owner process](references/multi-owner-process.md)
- **Others must react:** record a past-tense fact (domain event) in the same commit and react afterwards, recognising repeats. A reaction that can refuse, or is part of the same rule, is a direct call. → [domain event](references/domain-event.md)

## Stay safe

This skill gives advice, not permission, and a question or a review is not a request to edit. Get a clear yes from someone who may give it before you touch a live system or its data, delete, spend, contact people, disclose anything or do what cannot be undone. Unsure who decides, or whether it is safe? Propose the step and stop.

A timeout means unknown, not failed, and finding no record proves nothing while the first attempt can still land. Repeat only if one of these holds: repeating is harmless; the receiver still deduplicates the same operation ID with the same arguments; or the first attempt can no longer take effect and the authoritative record, read after that point, shows nothing. Otherwise leave it pending until a definitive answer or a person settles it. Do not refund or undo it on a guess.

- Cancel a call of unknown outcome only under its own operation identity (idempotency key), and only where the cancel is harmless if nothing happened and also stops a late arrival. → [multi-owner process](references/multi-owner-process.md)
- A compensation is not a rollback: it is a new act that others see and that can itself fail.
- Count the rows that already break a new rule, and do not invent history to make them fit.
- Two models do not imply two services.

[Storing the model in relational tables](references/relational-mapping.md), only when the repository does. If a skill for this repository's language, framework, database or platform is installed, open it as well: it holds the version limits and the code this one leaves out.

## Finish

Read the one reference that matches a narrow question.

For a full design go in this order: model depth and scenarios, words and boundaries, rules, state and ownership, then processes and events.

Lead with the scenario that breaks the current design, then the rule in one sentence, its owner, where it is enforced and what would change your advice.

Verify in a test environment, with two conflicting actions from one starting state or a rejection and a reversal traced end to end.

Stop when every rule in the request has a named point that enforces or detects it.
