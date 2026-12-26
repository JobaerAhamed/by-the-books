# Designing or fixing a CI/CD pipeline

A pipeline answers one question: can this exact build go to users? Order it so that the cheapest answer of "no" comes first, and keep whatever it approves unchanged all the way to production.

## Integrate small and often

Merge to the shared branch at least daily. A branch kept apart for stability only postpones the merge and makes it bigger, so hide unfinished work behind a switch. A red shared branch is the first thing to fix, ahead of new work: revert the change that broke it when the fix is not immediate. A CI server running on long-lived branches is not continuous integration.

## Build once, promote the same artifact

Build from the release revision, give the result an immutable identifier (a digest, not a tag that can move) and deploy those bytes to every environment. Rebuilding per environment ships something nobody tested. Keep environment settings outside the artifact, reviewed and versioned, and version them so that an older build still finds the settings it expects. Stamp revision and build number into the artifact, so that "what is running" has an answer.

## Make builds repeatable

Declare what goes in: locked dependencies, pinned toolchain and base images, no reading of whatever the build machine happens to have (a hermetic build). The same revision then gives the same result, results can be cached and shared, and a fix to last month's release does not drag in this month's tools. A build made of free-form scripts cannot be cached or split up safely, because nothing knows what each step reads.

## Stage by speed

| Stage | Holds | Rule |
| --- | --- | --- |
| Before merge | Compile, lint, fast and reliable tests | Minutes. A slow or flaky check here gets bypassed |
| After merge | Larger and slower tests on the built artifact | A failure stops promotion, and is reverted or fixed first |
| Production-like | Migration, start-up, smoke and load checks against realistic data shapes | As close to production as cost allows |
| Release | Small slice, halt condition, then wider | The same mechanism every time |

Running everything before every merge is too slow and still misses two changes that pass alone and break together. Test the merged result, through a merge queue where collisions are frequent.

A flaky blocking check teaches people to press retry. Fix it, or move it out of the gate with an owner and a replacement for anything dangerous it guarded.

## How to release and roll back

One command or one merge releases, with no hand-run steps that exist only in someone's memory. Keep pipeline definitions, infrastructure and configuration in version control, secrets excepted. Where a controller applies the repository to the platform (GitOps), a rollback is a revert, a manual change may be overwritten, and the build job needs no credentials to production. Write access to that repository becomes production access. A revert restores definitions, not data or messages already sent.

## Who may deploy

The pipeline can change production, so it is production.

- Anyone who can edit its definition, its runners or an included third-party step can use its credentials. Review those changes like code that holds the keys, and pin third-party steps to an immutable commit or digest, since a tag can move.
- Jobs for unreviewed or forked changes get no deploy credentials or secrets.
- Prefer short-lived credentials issued to the job over stored keys, one identity per environment.
- Self-service is fine when the gates are automatic. Require a second person where the change is hard to undo or a regulation asks, and record who released what.
- Keep a documented emergency path that still records its use, for the day the pipeline itself is down.

## How much to build

One small service: a test run on each change, one build, one scripted deploy and an exercised undo. Add stages when a failure reached users that a stage would have stopped. Measure time from merge to production, and how often a release fails or is reverted.

**Verify.** Deploy the same revision twice and compare artifact identifiers. Push a change that fails a test and confirm that no deploy path accepts it, including the manual one. From a branch without review, confirm that a job cannot read production credentials. Undo one release by the normal route and time it.
