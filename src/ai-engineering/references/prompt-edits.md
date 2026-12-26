# Prompt edits stopped helping, or fixed one case and broke another

**Read what is sent, not the template.** Render the full request for a failing input: system text, history, retrieved passages, tool definitions and anything a library adds. Look for an empty variable, a truncated document, a doubled or contradictory instruction, a role mix-up, and examples that disagree with the rule. Such faults raise no error. If a framework hides the request, use its supported debug output on a synthetic input before considering a replacement.

**Diagnose by the pattern of edits**

| Symptom | Likely cause | Try |
| --- | --- | --- |
| A rule is obeyed on short inputs and ignored on long ones | It is buried, or outweighed by later text | Put key rules at the start, and repeat the decisive one after the long material |
| Each new rule breaks an older case | Rules overlap with no priority | Merge them, state which wins, delete rules no case needs |
| It copies details from the examples | Examples too few or too alike | Vary the irrelevant features, keep the relevant one constant |
| Obscure exceptions misfire | Prose cannot carry the logic | Decide the branch in code and send the applicable rule |
| It refuses too much or hedges | Prohibitions with no permitted path | Say what to do instead and when |
| Good on one model, poor on another | The prompt was fitted to the first | Adapt it, then compare |

For a new or muddled prompt, state the task, the reader, the output format and what counts as done before adding anything else. A role line can set tone and vocabulary, but it supplies no missing fact, so keep it only if the scores move.

Examples teach the boundary better than adjectives. Show the pair that is easy to confuse, including one where the right action is to decline. Keep label proportions and order from implying a default answer.

**Split a prompt** when its parts can be checked separately, need different context, or could run on a cheaper model. Extract, then decide, then write is easier to debug than one request doing all three. Each split adds latency and a place where an error is passed forward as fact, so keep simple tasks in one call. Where the model does not already reason before answering, asking it to can help multi-step problems. It adds tokens and delay, and the written reasoning is not a reliable account of why the answer came out, so do not use it as an audit record.

**Release an edit like a behaviour change**

1. Give each prompt revision an identifier and attach it to responses. If prompts live in the repository, the commit is enough. A registry earns its place when non-developers edit prompts or edits ship without a deploy, and then it needs the same evaluation and rollback.
2. Run the whole set, not only the case being fixed.
3. Record why a strange-looking line exists by linking it to the case it protects. Later editors then know whether it can be removed.
4. After several rounds, try deleting lines. A shorter prompt that scores the same is cheaper and conflicts less.

**When to stop editing.** After two or three informed attempts on the same failure, check whether the needed fact was in the context and whether the task succeeds with an ideal hand-written request. If the fact was missing, no wording will supply it. If a rule must hold every time, enforce it in code: a prompt lowers the rate of violations and does not remove them.

A one-off script with a single literal prompt needs none of this versioning.

**Verify.** Snapshot-test the rendered prompt for a normal input, an empty optional field and a very long document. This is deterministic and catches assembly faults that a quality score blurs.
