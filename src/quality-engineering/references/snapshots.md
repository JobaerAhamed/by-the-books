# Snapshot or screenshot tests failed, or someone wants to add them

A stored baseline detects change. It does not know whether the change is right. Its value depends on somebody reading the difference, and that fails when a baseline is large or many change at once.

**Baselines went red.** Do not run the update command first. It overwrites the only record of what was approved.

1. Group the differences by cause. Forty failures are usually one shared component, one date, one library upgrade.
2. For each group compare with what the task was meant to change.

| The difference is | Do |
| --- | --- |
| Exactly the intended change, approved or specified | Update those baselines only, in the same change, and say so |
| Intended, but reaching places the task did not mention | Show the affected list and ask whether the wider effect is wanted |
| Unrelated to the task | Treat it as a regression until explained |
| A date, identifier, path or order | Control that value or mask that region, do not re-record |
| Rendering noise between machines | Fix fonts, size, animation and environment before touching thresholds |

3. Read the new baseline as output. Would you approve this text or screen if you had never seen the old one?

Updating is the right answer for an approved redesign. Reverting the feature to satisfy an old picture would be the mistake. The difference is that somebody can point to the approval.

**When a baseline earns its place.**

- A small, stable output where any difference matters: a generated query, an error format, a compiled template, a public payload.
- An approved visual component where a shared style can alter it from a distance. Capture the component in isolation, in its important states and at the widths the design defines, rather than whole pages with changing content.
- Untested code about to be restructured, as a temporary hold. Plan its removal.

**When it does not.** For a calculation or a rule, a direct assertion says what matters and why. For markup that changes weekly, the baseline trains people to approve without reading. Few people review a 600-line baseline. If only two fields matter, assert two fields.

**Keep them reviewable.** One baseline per behavior, named for it, short enough to read in the review, stored beside the test. Format it so that a small change makes a small difference: one attribute per line, sorted keys where order is not part of the contract. Mask volatile values narrowly, since a mask over a whole block hides defects in it.

**Tolerance.** For images, a small threshold absorbs anti-aliasing. Set it from the noise between repeated runs of the same build. A whole-page percentage can hide a missing button: 1 percent of a 1280 by 800 screen is 10,240 pixels, more than an icon. Smaller captures make a small threshold meaningful.

**Limits to state.** An image shows neither keyboard access, screen-reader output nor what happens on click. A text snapshot of a component shows neither layout nor behavior. Keep separate checks for those.

**Verify.** Make one unwanted edit, such as swapping two labels or removing a margin, and confirm the right baseline fails with a difference a reviewer would notice. Then run the unmodified suite twice on the environment that enforces it: any difference is noise to fix before the check may block a merge.
