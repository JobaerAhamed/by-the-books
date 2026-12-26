# Is this model feature good enough to ship?

A prompt that looks good on five chosen inputs mostly measures the choice of inputs. The first convincing version arrives early, and the remaining failures take most of the work, so agree on what counts as finished while changing it is still cheap. Budget for that stretch from your own rate of fixed failures once you have a few weeks of it, since early progress does not predict it.

**Write the bar as separate lines, not one average**

1. Name the unit of success: one summary an agent need not correct, one claim routed properly, one task finished.
2. List the failures you fear and price them. A missed allergy and a clumsy sentence do not belong in the same score. Give severe failures their own line with their own limit.
3. Set the minimum quality, the latency at a tail percentile and the cost per accepted result. Tie each to today's alternative: the current process, a simple rule, a product you could buy, or no feature.
4. Decide what happens below the bar: abstain, hand to a person, show the source, or do not ship.

If a property matters and is hard to measure, keep it on the list with a human review. Dropping it leaves the team optimizing whatever was easy to score.

**Build the set from the use, not from imagination**

| Slice | Why it is there |
| --- | --- |
| Typical traffic, in its real proportions | Predicts the everyday rate |
| Feared cases: long, ambiguous, contradictory, empty, other languages, typos | Average traffic hides them |
| Out of scope or unanswerable | Checks that it declines |
| Hostile or planted instructions, if outsiders supply text | Tests containment |
| Every past production failure | Stops a repeat |
| Pairs differing only in a name, gender, age, dialect or other group marker, if the output affects people | Shows unequal treatment that an average cannot |

Report slices separately. A 96% average with 60% on the one language a customer uses is a failed launch for that customer. Do not blend a deliberately hard slice into a number presented as the expected production rate.

Use real inputs where consent and data rules allow. Otherwise have someone who does the job write them, because developers write tidy inputs. Generated inputs help fill named gaps but tend to be uniform, so compare them with real ones.

**Ask whether the person receiving the output can judge it.** An expert reshapes a weak draft; a novice accepts it, so a reader who cannot tell is no safeguard and the bar must be higher: show sources, or have someone who knows the work review it.

**Size it by the decision.** Thirty to fifty cases expose gross faults and start useful arguments about the rubric. For independent cases sampled to represent real use, the 95% margin on a pass rate is at most about 1/sqrt(n): 100 cases gives up to 10 points either way. For a rare severe failure, zero seen in n such cases still allows a true rate near 3/n (the rule of three). A clean run of 100 cannot support "below 1%", so rely on a code guard for a failure that must not happen.

**Rights and disclosure.** If the feature generates code or prose that will be published or shipped, decide who checks output that looks copied from licensed material, and whether people are told a model wrote it. These are questions for whoever owns legal risk, and a quality score does not answer them.

**Keep part of it unseen.** Prompts get fitted to cases read every day. Hold back a portion, check it at release points, and refresh it once its failures have guided edits.

**When less is right.** A throwaway spike asks whether the task is possible at all, so skip thresholds and save every input tried. An internal tool whose user sees and corrects each result can launch with a small set and a feedback path, provided that user can tell a wrong result from a right one. Automatic writes, regulated advice and output nobody reviews justify more.

In an unfamiliar stack, a file of inputs, a script that runs the production code path with writes and outbound effects stubbed, and a table of results is enough. Bypassing production retrieval or templates measures a different product.

**Verify.** Someone else can run one command and get the score per slice beside its threshold. Then, in a test copy, break the feature on purpose, for example by removing its context, and confirm the score falls. A set that still passes is not testing the feature.
