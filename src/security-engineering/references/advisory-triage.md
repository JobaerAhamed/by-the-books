# A scanner or advisory reports a dependency

**First separate a malicious package from a flawed one.** Malicious code runs when installed, imported or built, whether or not you call it. Build tools still hold credentials, so it is urgent there too. Removing it is not enough: treat what that environment could read as exposed, preserve logs and tell the owner.

**For an ordinary flaw, severity scores describe it in general.** Decide by your use:

1. Is the affected version actually installed, and in what ships or only in build tools?
2. Is the vulnerable function reached, with input an outsider controls?
3. Does a fixed version exist within your version range?

A critical flaw in a development-only formatter that sees your own files can wait for the normal update. A moderate one in the parser on a public endpoint may not. Record the reason and a review date for anything deferred. Where the fix is unavailable, propose blocking the input, disabling the feature or replacing the package, and do it in a live system only with its owner's approval. Reachability judgments can be wrong, so when updating is cheap and the task allows changes, just update.

**Tools find patterns.** Scanners report known flaws in known versions. Silence does not mean your own code is safe.

**Verify** that the resolved version in what is deployed, not only in the manifest, is the one you decided on. A dependency audit in the pipeline that fails above the agreed threshold keeps it that way, with deferrals listed and dated.
