# Each agent step works, but whole runs fail

**Errors compound, so estimate, then measure.** Eight steps that each succeed 96% of the time finish about 72% of the time if failures are independent. They often are not. If the same 4% of accounts break every step, whole runs succeed about 96%. Per-step rates alone allow anything from 68% to 96%. In a fixed sequence of required steps, multiplying is also valid if each rate was measured on runs where every earlier step had succeeded. Otherwise, record whole runs with a run identifier and look at where they stop.

**Choose how much the model decides**

| Work | Structure |
| --- | --- |
| Known order, known steps | Ordinary code, with model calls only for the parts needing judgement |
| A few known routes | Classify, then run a fixed route |
| Next step depends on what is discovered | A loop with limits and checks |

A loop buys flexibility and costs predictability. If the transcripts show the same path nearly every time, write that path down in code. More agents add handoffs where context is lost. Use them for separate permissions or truly parallel work, not for role names.

**Gate the plan and the action.** When steps can be known in advance, have the model return a plan as data, and check permitted actions, order, scope and limits before running it. When they cannot, gate each action as it is proposed. A plan approved at the start does not cover steps invented later. Scale the gate to the damage: a repeatable authorized read runs automatically, while deleting, paying or messaging outsiders waits for a rule or a person, and for a person where outside content can steer it.

**Catch errors between steps.** Check the result against the system, not against the model's report: the account exists, the row count matches, the tests were not deleted. A detected failure can be retried. If failures are independent, a step at 90% with one safe retry becomes 99%, and ten such steps rise from about 35% to 90%. That gain disappears when the failure goes unnoticed, the retry repeats the same mistake, or the action is unsafe to repeat.

**Design for stopping in the middle**

1. Save the state of each completed step and the identifiers it created.
2. Before each external write, know how a rerun recognizes that it already happened: a stable operation key or a lookup.
3. Treat a timeout as unknown. Repeat with the same operation key and arguments if the receiver deduplicates on it and still retains that key. Otherwise wait until the original call can no longer take effect, including from a queue, and only then treat "not found" in the authoritative record as final. If you cannot establish that, leave the step pending until a definitive answer or a person settles it.
4. Put reversible work first, and messages, charges and deletions last, unless the business order requires otherwise.
5. Write down what a person sees and does when a run is stuck, including how to undo what can be undone.

**Reviewer capacity.** Where runs wait for a person, parallel runs add value only as fast as someone can properly check them. Supervising many at once is tiring, and tired review turns into routine approval. Start with a few concurrent runs, watch how long they wait and how often approvals are later reversed, and raise the number while both hold.

**Limits.** Set maximum steps, time, spend and repeated identical calls. Detect no progress, such as the same error twice with no change of approach. On reaching a limit, stop with a truthful partial state. Raising the step cap seldom fixes a loop.

**If a deadline fixes the date,** reduce scope: automate the reliable reversible prefix, prepare the rest as drafts and let a person release them. That provides real traffic for measuring whole runs without putting customers behind an untested chain.

**When a low full-run rate is acceptable.** If runs are cheap, side-effect free and automatically verified, a 40% rate with three tries may be fine. Where one wrong run is expensive, 98% may be too low without approval.

**Verify.** In a test environment with stand-in services, run realistic whole tasks and report completed, safely stopped and wrongly completed. The last is the dangerous one. Then kill the run after every step and rerun it. Expect one account, one charge and one message, and a clear state wherever it could not continue.
