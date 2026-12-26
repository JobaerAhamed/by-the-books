# Testing documentation, setup instructions, examples and error messages

What ships with a product is part of it: help pages, a readme, install steps, sample code, configuration examples, labels and messages. A user who follows a wrong instruction experiences a defect, whatever the code does.

**Follow instructions literally,** from a clean environment that matches the reader's: a fresh checkout, container or account, with none of your cached tools or saved settings. Before running a step that deletes, migrates, publishes or spends, confirm that the target is disposable. Publish or spend for real only when authorized; otherwise use a sandbox or dry run, or report the step as unverified. Then do each step as written, and wherever you had to know something that is not on the page, record it.

**Check the facts.** Type or execute every example and compare the output shown with the output received. Follow links. Compare command names, flags, default values, version numbers and screenshots with the current product.

**Error messages.** Trigger each important one. It should say what failed, whether anything was changed, and what to do next, in the reader's terms, without exposing secrets or internals. A message that suggests the wrong remedy is worse than a bare one.

**Keep it from rotting.** Run code examples in the build where the language or tooling allows it, or generate reference values from the source. For steps that cannot be automated, name who reruns them and when, such as before each release.

**When less is enough.** An internal note read by its author needs no procedure. Spend the effort on first-run, upgrade, recovery and destructive instructions, where readers cannot improvise.

**Report** which pages and steps were performed, on what platform, and which were only read.

**Verify.** Someone unfamiliar with the product completes the main path using only the page, or you state that this was not done.
