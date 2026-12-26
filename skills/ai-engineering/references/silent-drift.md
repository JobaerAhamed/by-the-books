# Quality dropped and nobody deployed anything

"No deploy" rules out little. Model aliases, remotely stored prompts, feature flags, indexed documents, tool responses, provider defaults, the grader and the users can all change by themselves.

**First establish that something dropped.** Is the evidence a grader average, complaints or labelled failures? Check whether the grader and the traffic mix stayed constant. A fall that exists only in a drifting measurement needs a different repair.

**Split the causes with a fixed set** run through the production path

| Fixed set | Live results | Look first at |
| --- | --- | --- |
| Falls | Fall | Grader, if the same one scores both; then model, settings, prompt, framework, tools or index |
| Holds | Fall | New kinds of input, live-only context or flags, users, or a set lacking the failing slice |
| Falls | Hold | Grader, the set's labels, or a slice rare in live traffic |
| Holds | Hold, complaints rise | Expectations, display, or an unmeasured property |

These are leads, not proof. The set can hold because it bypasses retrieval, or because it has no example of the affected region.

When the fixed set falls, hold the other parts constant and swap one at a time: saved context against freshly retrieved, previous prompt revision against current, dated model version against the alias. If the old model version has gone, compare with previously stored scores for the same set and grader. With no earlier baseline, you can describe today's failures and what is known to have changed. You cannot honestly prove which one caused the drop.

Work from the start time as well. A cliff points to a configuration or model change. A slope points to documents, users or accumulated memory. A drop in one region or language points to data and routing.

**Contain while investigating.** Revert to a known prompt or pinned model only if that version remains available, compatible with current tools and data, and tested on the reported failure. Otherwise narrow the feature, send the affected slice to people, or turn off risky actions. Changing production needs whatever approval the project requires, so propose it if you lack that.

**Catch the next one**

1. Record the model identifier returned, not only the one requested. If only an alias comes back, note that gap.
2. Record prompt, tool, index and grader versions, plus flags, on each response.
3. Run a small fixed set on a schedule through the real path, with writes and outbound effects stubbed or disabled. Size and repeat it so that ordinary noise does not alert. Set the alert from its measured variation.
4. Keep the old cases when adding new ones. Replacing them each month destroys the baseline.
5. Track cheap content-free signals by slice: output length, refusals, invalid results, tool mix, empty retrieval, escalation. They show change, not whether it is worse.
6. Subscribe to provider change and retirement notices, and test the successor before the date.

**Where content cannot be stored.** Use synthetic or consented cases with synthetic context for the scheduled run, and permitted metadata for live traffic. Do not store plain hashes of short sensitive text, since they can often be guessed. An authorized reviewer can assess current outputs in place, if policy allows, and record only labels.

Set the frequency by how long a fault may go unnoticed, and always run it after a known upstream change.

**Verify.** In a test environment, make two separate trials without a deploy: remove a prompt line that several fixed cases depend on, then restore it and swap in a model known to score clearly lower. The scheduled run must alert in each, and the recorded versions must identify what changed. Then run the unchanged system for several cycles and count false alerts.
