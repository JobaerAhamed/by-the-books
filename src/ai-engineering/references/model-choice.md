# Which model should this use, and is it safe to switch?

**Eliminate, then measure**

1. Drop candidates that break a hard constraint: licence, where data may go and how long it is kept, required languages, context size, tool or schema support, device memory, latency floor. If one survives, stop comparing, check that it meets your bar and work on adapting it.
2. Use public rankings only to shorten the list. Their questions may be in the training data and probably do not resemble your task. A few points between leaders rarely predicts your result.
3. Run three or four survivors on your own set, with your retrieval and output format. Give each comparable prompt effort: a prompt grown over months on the current model understates every alternative.
4. Compare quality per slice, tail latency, refusals and cost per accepted result.

**Cost per accepted result** changes winners. Suppose a repair by a person costs 50 cents. Model A costs 1 cent and passes 95%: 1 + 5% of 50 = 3.5 cents. Model B costs 0.2 cents and passes 88%: 0.2 + 12% of 50 = 6.2 cents. So the model with the cheaper call costs more per accepted result. The result reverses if failures are caught automatically and retried for almost nothing. Token prices alone also mislead because models use different tokenizers and produce different lengths.

**Hosted or self-hosted**

| Evidence | Leans toward |
| --- | --- |
| Uneven or low volume, small team, need for the strongest models | Hosted |
| Data or contract forbids sending it out | Self-hosted, or a hosted offer whose terms and region satisfy the rule |
| Steady high volume that keeps hardware busy | Self-hosted, after including staff, redundancy and idle capacity |
| Offline or on-device use | Small local model |
| Need for frozen weights, custom decoding or deep inspection | Self-hosted |

Do not infer privacy from either label. A self-hosted service can log everything, and hosted terms vary by product. Read the actual agreement. Re-examine the choice when volume, price or constraints change, not on every release announcement.

**Switching a live feature**

1. Inventory what depends on the old model's habits: prompt wording, parsers, stop conditions, tool descriptions, length limits, stored conversations, cached answers and grader thresholds.
2. Adapt the prompt, run the full set, and read the lost cases.
3. If privacy and cost permit, run the new model on real inputs without showing the output. Disable side effects: a shadow agent must not send the email twice.
4. With the approval the project requires for a production change, expose a small share, assigned by user or conversation so that one chat does not change voice midway. Watch accepted results, corrections and declines beside errors and latency.
5. Keep the old version callable until the new one is established. A provider's retirement date can remove that way back, so start well before it.

Pin a fixed version and note its retirement date. Check the provider's documentation for which names are fixed, since a name without a date can be a pinned version or a moving alias. An alias that follows the latest version is acceptable for low-stakes work with scheduled evaluation. Pinning does not promise byte-identical output.

An emergency reverses the order. If the current model is unavailable or disallowed today, use the best tested fallback that is already permitted to receive this data, with whatever approval the project requires for a production change. Reduce its scope, turn off consequential actions it has not been evaluated for, and complete the comparison afterwards. If no permitted fallback exists, disable the feature or hand the work to people.

**Verify.** The decision record shows, for each rejected candidate, the constraint or slice that excluded it. Re-running the current model through the same harness reproduces its known score within run-to-run noise. If it does not, find out what changed before trusting the comparison.
