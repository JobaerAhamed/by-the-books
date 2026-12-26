# A dependency or platform is several versions behind

Upgrades look like one change and behave like many. Behaviour, defaults, plugins and stored formats move together, and an error after the jump may come from any version skipped.

**Find what blocks it before touching anything.** List the packages, plugins, tools and runtime tied to the thing being upgraded, and find a version of each that supports the target. The usual end of such a plan is an abandoned plugin discovered in week two. Settling it (replace, fork, remove the feature) is often the largest step and belongs first.

**Read the published change notes for each version crossed, against your actual use.** Sort the breaking changes into: not used here, a mechanical edit, and changed behaviour with no error. The third group deserves the attention: a new default timeout, stricter parsing, a different rounding or sort order, a cookie attribute. Each needs a check of its own, since compilation and existing tests may both pass.

**Do not let the version number set the effort.** It is the publisher's estimate of risk. A minor release can break a behaviour you depend on, and a major one may not touch you. The notes read against your use, and your own checks, decide.

**Watch for two versions at once.** Where several applications or packages in one build share the dependency, upgrading one of them can leave two copies installed, or two parts demanding versions that cannot both be satisfied. Look at the resolved dependency tree. Prefer moving all users together. If they must move separately, list who is on which version, confirm the two can coexist and set a date for removing the old one.

**Choose stepwise or direct.**

| Evidence | Path |
| --- | --- |
| Intermediate versions warn about what the next one removes | One major version at a time, clearing warnings before each move |
| Stored data or files are converted by each version | The supported path only, which is commonly stepwise |
| Many breaking changes touch code you use | Stepwise, so that a failure has one suspect |
| Intermediates no longer run on any available runtime, and none converts stored data | Direct, with a comparison of old and new behaviour |
| Few of the breaking changes apply to you | Direct |

**A sequence that keeps the system releasable:**

1. Put checks around the features that rely on the dependency, if they have none.
2. Move to the last release of the current major version. Clear its warnings there. Those edits usually work on both sides of the jump and can ship at once.
3. Upgrade surrounding packages to versions that support both old and new.
4. Make the jump with as little else as possible. Keep the regenerated lock file separate from hand edits, and look in it for unrelated packages that moved.
5. Compare: error rates, timings, output for sample inputs, installed size if that matters.
6. Remove compatibility shims. Adopt new features as separate work.

Refactoring "while we are in there" hides which change caused a failure. Hold it until the upgrade has settled.

**Check the way back before the way forward.** Some upgrades convert a data directory, an index or a message format on first start, and the older version then refuses to open it. In that case reverting the package is not an undo. Take a copy, restore it once in a test environment and measure how long that takes.

**When a security problem forces the date,** separate closing the hole from modernizing. Look first for a fixed release on your present line, a vendor backport, or a way to disable or shield the affected feature. Then plan the larger upgrade without the emergency. If the only fix is in the far version, take the shortest path the publisher supports, with the narrowest scope and heavier checking, even if that passes through intermediate versions.

**If the upgrade is not worth doing now,** say what it depends on: how long the present version receives fixes, what else it holds back and what each year of waiting adds. A system near retirement may be better isolated than upgraded.

Staying put is a bet that nothing urgent, such as a security fix or a platform change, will arrive while the gap is too wide to cross quickly. Small upgrades taken often cost less than one large one, and they keep code from leaning on old quirks. For anything expected to live for years, protect the ability to upgrade, even when one upgrade can wait.

A new dependency starts this clock. Before adding one, check that it is maintained, what it promises to keep compatible and who on your team will upgrade it. In an application, record exact versions in a committed lock file that someone keeps current. A published library declares the range it supports. Keeping one version of each across a codebase (the one-version rule) avoids two parts requiring copies that cannot coexist.

For a minor release that converts no stored data, of something with good tests, change the version, run the checks and read the notes. This procedure would be excessive.

The same questions fit firmware, compilers, database engines and operating systems: what is attached to it, what changed silently, is the stored form converted, and has going back been tried.

**Watch the slow costs.** Upgrade effort creeps up and nothing forces the question, so give the version gap an owner who looks at it on a set date.

**Verify** that each silent behaviour change relevant to your use maps to a named check, and that the return path has been carried out once on a copy containing data written by the new version.
