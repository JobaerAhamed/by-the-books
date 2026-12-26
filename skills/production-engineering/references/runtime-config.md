# Changing configuration on a live system

A one-line value change can do as much damage as a release and skips its gates. Treat it by its reach.

## Give it the same path as code

Endpoints, credentials, limits and rates that differ by environment belong outside the code, read through one small interface and supplied at startup. Each setting is a state somebody must test, so do not add one to avoid making a product decision.

Keep configuration in version control, reviewed, and validated by the code that will read it. Do not commit secret values there, in plain or merely encoded form. A syntax check accepts a timeout of `5` in a field that means milliseconds. Load the file with the real parser and check ranges, units, relationships such as minimum below maximum, and references to things that must exist.

Send it out in slices with the same halt rules as a build. A shared file that every instance reloads within a minute is a release to everyone at once, with no slice.

Version configuration so a rollback of code brings back the settings it expects. An old build given new keys may ignore them silently or refuse to start.

## What a reader does with bad input

| Situation | Default |
| --- | --- |
| Reload receives empty, unparseable or implausible content | Keep the last good state, count the failure and alert |
| Source unreachable during operation | Keep running on the last good state and expose its age |
| Bad or missing at startup, with a saved good copy | Start from the copy if that setting tolerates staleness, and alert |
| Bad or missing at startup, no copy that can be used | Refuse to start with a message naming the key. An invented default hides the fault |
| Value is a security control or a revocation | Staleness may be unsafe. Let the owner set how old is too old, after which the reader denies |

An empty list deserves special suspicion. "No backends", "no allowed users" or "no active accounts" is far more often a failed query upstream than a true statement. Compare the size with the previous version and reject a collapse beyond a stated share, unless a person confirms it.

Last good state has a cost. If nobody watches the alert, instances run for weeks on old settings and fail at their next restart. Alert on age, and restart one instance periodically with current configuration to prove that it still boots.

## Restart or live reload?

| Prefer restart | Prefer live reload |
| --- | --- |
| Setting affects structure: pools, listeners, schemas | Value is needed during an incident: a rate limit, a kill switch, log detail |
| Audit or regulation wants every change to be a deploy | Restart is costly: long warm-up, long-lived connections |
| Correct behaviour needs all parts to agree | Setting is a single independent value |

Restarting is easier to reason about because an instance has one configuration for its whole life. Live reload needs its own audit record, atomic replacement of the whole set so that no request sees half of each, and evidence of which instances have taken the new version.

If runtime change is prohibited, do not work around it. Speed up the permitted route: a pre-approved emergency change, an alternative build prepared in advance, or a control in another component that is allowed to change. Time the route in a rehearsal.

## Emergency changes

Agree beforehand who may bypass the slow path and for which settings. Log each use. Return the value to version control the same day, or the next routine deploy silently reverts the mitigation.

**Verify.** In a test environment, push an empty file, a malformed file and a syntactically valid file with one absurd value. Each time the old behaviour continues and an alert fires. Then restart an instance while the source is down and compare what happens with the table above.
