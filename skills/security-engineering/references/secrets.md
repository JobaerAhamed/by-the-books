# Getting a secret to the process that needs it

**First ask whether a secret is needed.** Where the platform can give the workload an identity that obtains short-lived credentials, there is nothing long-lived to leak or rotate. Prefer that for cloud resources, databases that support it, and pipelines.

**Otherwise inject at startup** from outside the code and image, readable only by the identity that uses it.

| Route | Fits | Watch |
| --- | --- | --- |
| Fetch from a secret store | rotation without redeploy, access records | the store becomes a startup dependency, so decide what a restart does while it is down |
| Mounted file | orchestrators, tools that accept a file path | file permissions, and whether the process rereads after a change |
| Environment variable | platforms that offer nothing else, established project convention | inherited by child processes, shown by diagnostics and crash reports |

With a free choice, prefer the first two. If the platform or the project uses environment variables, use them and close the leaks: allowlist the variables passed to subprocesses, and keep environment dumps out of error reports and debug pages. Insisting on another mechanism against a stated constraint is not a security fix.

**Command-line arguments show in process listings.** Pass a file or standard input.

**Build time.** Build arguments and earlier image layers remain readable after a later step deletes the file. Use the builder's secret mount if it has one. Otherwise fetch in a stage that is discarded, copying out only the artifact. A discarded stage given its secret as a build argument can still expose it in build metadata and shared caches. Prefer a short-lived token that can only read packages.

**Client applications.** Anything shipped to a browser, phone or customer machine is public, including variables compiled into a bundle. Keep the secret on a server that makes the call after its own check. Keys the vendor designed to be public are the exception. Restrict those by origin, application and quota.

**One secret per consumer and environment.** A shared key cannot be rotated without coordinating everyone, and its use cannot be attributed. Production values do not belong in development. Local files are fine if ignored by version control and holding only development values.

**Design rotation now.** The accepting side must honor two values at once: add new, move consumers, confirm the old is unused, remove old. If the process reads secrets only at startup, rotation means restart, so say so in the runbook. A leaked value nobody dares rotate is the predictable result of skipping this.

**At startup,** fail with the name of a missing secret, never its value. Do not fall back to a built-in default signing key. That is a public secret in production the first time the setting is missing.

**Logs.** Allowlist fields and mark secret types so printing them shows a placeholder. Pattern scrubbing is a backstop that misses encoded and split values.

**Verify** with a canary value: exercise a normal request, a crash and a subprocess, then search logs, error reports, image layers, build output, repository history and the client bundle for it. Rotate it once in a test environment with traffic running.
