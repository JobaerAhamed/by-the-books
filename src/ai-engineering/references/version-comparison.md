# Is the new prompt or model really better?

Most disputed improvements are a few points on a small set, which is within what luck produces. Compare case by case instead of comparing two averages.

**Procedure**

1. Freeze the inputs, retrieval data, grader version and settings. Change one thing, or accept that the result describes the bundle.
2. Run the unchanged version several times and record how much its score moves. That is run noise.
3. Run both versions on the same inputs and sort them into four groups: both pass, both fail, gained, lost.
4. Read all the lost cases, then the gained ones.
5. Check each important slice and each severe failure on its own.

**Why gained and lost matter.** On 200 cases, version A passes 164 (82%) and B passes 170 (85%). Suppose B gained 14 and lost 8. With no real difference, a split at least that uneven happens more than a quarter of the time, so "three points better" is not established. If B had gained 10 and lost 1, the net gain would be 9 cases instead of 6 and chance would explain it about once in a hundred. The cases where both agree carry no information about which is better. If cases are independent, a sign test on gained against lost is enough. When each case has several runs, compare its pass rates and keep the case, not the run, as the unit. Twenty runs of ten inputs is still ten inputs.

**Which decision does the evidence support?**

| Evidence | Reasonable action |
| --- | --- |
| Clear net gain, no severe loss | Adopt |
| Gain within noise, simpler or cheaper | Adopt as non-inferior only if the uncertainty bound excludes losses greater than the predeclared tolerance. Otherwise gather evidence or have the owner explicitly accept the unresolved risk |
| Gain within noise, more complex | Keep the current version or gather more cases |
| Net gain with losses in one slice | Fix or exclude that slice first |
| Any new severe failure | Hold, whatever the average says |

"No significant difference" is not proof of equality. A set of 40 cannot tell a harmless change from a five-point loss. To claim a cheaper version is as good, show that the plausible loss is smaller than the tolerance.

**Ways the comparison lies**

- The set was used to write the new prompt. Confirm on held-back cases.
- Ten variants were tried and the best reported. The winner's score includes its luck, so re-run it on fresh cases.
- The grader favours the new version's longer answers or familiar style. Compare lengths, and have a person read a blinded sample of the gained cases.
- One version failed by timeout and those cases were dropped. Count them as failures.
- A prompt tuned for one model was reused unchanged on the other.

**When a formal comparison is unnecessary.** If the change fixes a deterministic fault, such as a missing variable now present in the rendered prompt, check that fault directly and run the set for regressions. Do not demand statistical proof that a corrected value is correct. If the effect can be seen only in behaviour (rephrasing, abandonment), split live traffic by user or conversation once the offline check passes and the project has approved the production change.

**Verify.** Run repeated comparisons of the unchanged version with itself, or resample representative unchanged outputs. Check that false winner declarations occur at roughly the intended rate, and investigate a systematic direction, excess false positives or dependence between observations. One false winner is expected now and then.
