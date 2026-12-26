# Adding or updating a third-party package

A package and all it pulls in run with your authority. Ask whether a few lines or the standard library suffice. Then:

- Confirm the exact name from the project's own documentation. Misspellings and names invented by code generators are registered by attackers. An internal package name must resolve to your registry only, or a public package with the same name and a higher version can win.
- Look at who publishes it, release history, open security issues and what it pulls in. The tree matters more than the package. Reading one package by hand is feasible; a tree needs automated checks on every change.
- Check that its licence allows your use, and do the same for copied code.
- Check whether installation runs scripts. Disable these by default if the tooling allows, and permit the few that need them.
- Commit the lock file, install from it strictly in the pipeline, and read lock changes. A one-line manifest change with hundreds of new entries deserves a look.
- Wrap what touches secrets, parsing or network, so replacement is possible.

**When to update.** Two risks pull in opposite directions. A brand-new release may be hijacked, and hijacks are often found quickly, so a short delay for routine updates is sensible. A fix for a flaw being exploited goes out without that delay, through the normal tests. Automatic merging without that distinction gets one of them wrong.

**Plan for it to vanish.** Pin toolchains and base images as well as libraries, and know what you would do if a package or registry disappeared.

**Keep patching.** An unpatched known flaw is the cheapest way in, so someone owns updates on a schedule.

**Know what is running.** Stamp each build with its source revision and keep its resolved dependency list. When an advisory arrives, "are we affected" is then a lookup across deployed versions, not a guess from the main branch.

**Verify** by a clean install from the lock file with only the approved install scripts allowed, in an environment holding no production credentials.
