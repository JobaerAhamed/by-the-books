# What has to ship alongside an API or SDK?

**An interface without its explanation is unfinished**, because an outside developer cannot walk over and ask. Size the set to the audience: a single partner you work with directly needs far less than open sign-up. Before the public can use it, plan for these, listed in the order a newcomer tends to need them:

| Piece | Job | Common failure |
| --- | --- | --- |
| Front page | What it is for, who it suits, where to go next | A list of endpoints that gives no reason to start |
| Getting started | From nothing to one successful request | Assumes a key, a setup step or vocabulary the reader lacks |
| Guides | Whole tasks across several calls | Topics chosen by guessing; take them from support questions and partner work |
| Reference | Every operation: inputs, outputs, errors, limits, permissions | "See above" for shared details; each entry should stand alone, since readers land in the middle |
| Common questions | Short answers to repeated problems | Written once and never pruned |
| Change history | What changed, when, what to do, with a way to subscribe | Developers learn of a change from a failure |

**Samples and snippets do different work.** A snippet is a few lines showing one call, placed beside its description. A sample is a runnable program showing how the pieces fit, including credentials, errors and paging. Offer them in the languages your first group actually uses; sign-up data or partner conversations tell you which. Two maintained languages beat six stale ones.

**Samples get copied into production.** Keep secrets out of the source, verify what must be verified, handle rate limits and failures, and say where a shortcut was taken. Do not tune a sample so tightly to one scenario that readers cannot adapt it.

**Keeping it true is the real cost.** An outdated tutorial is worse than none, because the reader blames themselves first. Make updating the documents and samples part of the definition of done for each interface change, run samples automatically where possible, and label which version a page describes. Generating reference from the interface description helps with accuracy and does not write the guides.

**Unfamiliar ecosystem.** Follow what developers there expect to find, such as packaged libraries, manual pages or example projects, over a generic documentation shape.

**Verify.** A developer outside the team completes the getting-started page on a clean machine without asking a question. Run every sample against the current version in a sandbox or test account, never where it would charge, send or delete for real. Pick three recent support questions and check that each is now answered somewhere findable.
