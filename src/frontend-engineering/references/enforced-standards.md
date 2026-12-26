# A frontend codebase drifts, or a new one needs standards and tooling

Put each rule where a machine checks it, and leave to review what a machine cannot judge.

## What to automate

| Concern | Check |
| --- | --- |
| Formatting | A formatter, run on save and verified in CI. It ends the argument |
| Likely bugs and banned patterns | A linter in the editor and the build. One script error can stop a whole page |
| Types | A type check as its own step, since many bundlers strip types without checking |
| Behaviour | Tests run locally and in CI with the same command |
| Build | One command that produces the same output on any machine, from a lockfile |
| Production health | Error reporting and performance monitoring that name the release |

Build compiled output in CI and keep it out of the repository, where it only causes merge conflicts. Consumers get versioned releases.

Version control and CI come first. Choose tools by how quickly a new developer gets them running and how reliably they deploy, and prefer what the project has. To understand an inherited toolchain, strip a copy to the smallest working configuration and add pieces back.

Introduce a lint rule to old code without blocking work: fail only on changed files, or record current violations and let the count fall. A rule that is always red gets ignored.

## Code habits worth a rule

Prefer small named functions to long chains bound to page selectors. A written baseline lets review comments point at it rather than at taste.

## House rules a machine cannot check

Keep a short list of invariants for this system, for example "images declare their size" or "shared components never read the URL". State the rule in the simplest words, then what to do instead. Instructions and explanations go elsewhere. Once people can no longer recall the list, it has become documentation. Words such as "always" are a claim: keep them only where no real exception is known.

## Adopting a dependency

Before adopting a standard or a technology, find out who the users are, how many and where the product is going, and drop a common practice when the answers call for it. Start from the platform. Add a framework or library when a requirement would be hard to meet by hand, and count its bytes, upkeep and exit cost. Reverse this for security primitives, date and number formatting, accessible widgets and other areas where a hand-built version is usually wrong.

## Planning a new frontend

Settle which rows under What to automate this project needs now, and decide who writes down setup and house rules, and where. A small site can skip some, as long as somebody chose to. Raise frontend constraints before the platform and design are fixed. Trust a tool once it has proved itself on your own work.

**Verify.** Break each rule on a branch and confirm the build fails. Set up from a clean checkout following only the written steps.
