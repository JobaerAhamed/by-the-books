# The assistant forgets what the user said earlier

Sending the last N messages drops the opening goal first, which is often where the budget, the allergy and the "never do this" were stated. A larger window delays the loss, raises cost each turn and can bury the rule under chatter.

**Give each kind of information a policy**

| Kind | Policy |
| --- | --- |
| Goal, standing constraints, decisions made | Structured state, included in every request |
| Recent turns | Verbatim, for tone and references such as "that one" |
| Older discussion | Summary that keeps open questions and reasons |
| Large tool results and files | Keep a handle and a short extract, fetch again if needed |
| Facts held elsewhere (order status, profile) | Read from the source, do not remember |
| Small talk, rejected drafts | Drop |

**Pin the current value, not the first one.** The user says the budget is 2,000 at turn 1 and 3,000 at turn 30. A pinned opening message now makes the assistant enforce the wrong limit with more confidence than before. Store constraints as named values with the turn that set them, and let an explicit later correction replace the earlier one. If the new statement is ambiguous ("maybe a bit more"), ask. Keep temporary exceptions apart from permanent changes: "for this trip only" should not rewrite a profile.

**Update state safely**

1. After a turn, propose changes as add, replace or remove against the current state, instead of rewriting everything.
2. Accept standing instructions from the user, not from retrieved pages or tool results. Otherwise a planted sentence in a document becomes a lasting rule.
3. Validate types and limits in code, and show important constraints to the user where they can be corrected.
4. Derive money, permissions and completed actions from the system of record. A summary saying "refund issued" is not a refund.

**Summaries lose exactly what matters.** Numbers, negations and exceptions vanish first, and summarizing a summary compounds it. Keep constraints outside the summary, regenerate from original turns where retention allows, and test the summarizer with a conversation full of numbers and reversals. Trigger at a token budget with room for the answer, not at a message count, because one pasted file can outweigh forty turns. Do not split a tool call from its result.

**Enforcing a constraint.** A pinned "no flights" makes compliance likelier. If violating it matters, also check the proposed itinerary in code or filter the options before the model sees them.

**Memory across sessions** is a separate product decision. It needs a clear purpose, consent where required, isolation per user, a way to view and delete, and an expiry. Save little. Something true in one context can be unwelcome or wrong in another.

**When no policy is needed.** If full conversations fit within the cost bar and long-chat tests pass, send them whole. Single-turn tools need no memory. When a user starts an unrelated task, offering a fresh conversation can beat carrying old state forward.

If the stack offers only a list of messages, put the state block in a stable, clearly delimited message rebuilt on each request.

**Verify.** Script a conversation past the trimming point that sets a constraint at the start, changes it midway, mentions a tempting violation in a tool result, and asks for a final decision. Assert the latest user value is applied, the unchanged constraint still holds and the planted one is ignored. Run it several times and record input size per turn.
