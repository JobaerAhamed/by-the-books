# A demo works and someone wants to ship it

Before an early build, declare which it is: a disposable spike that answers one written question, or a thin slice through every layer built to production standard and kept. A spike needs an explicit discard step, and a quickly generated demo counts as one until hardened. If someone is likely to insist on shipping the spike, build the slice instead. Work inside one layer behind a settled interface needs neither.

**Why it goes wrong.** A demo shows the path where everything succeeds, and to a stakeholder that path is the product. The rest is invisible because nothing on screen is missing. So "it already works, just release it" is a reasonable conclusion from what they saw. Correct what was seen; do not argue about engineering virtue.

**Before anyone outside depends on it, list what was skipped**, in terms of what a user would meet:

- Data unlike the sample: empty, huge, old, in another language, duplicated.
- Failure of anything it calls: what the person sees, and whether their work survives.
- Two people at once, or the same person twice.
- Who may see what. A prototype often runs with one powerful account.
- Where real data goes, including outside services and logs, and what was promised about it.
- Whether it can be used by keyboard and assistive technology.
- How anyone will learn that it has broken, and who responds.
- Whether what it stores can be kept. Data created in a trial becomes a promise.

Show one of these live. Loading a realistically messy file in front of the owner settles more than a list. Make it up, or use a customer's only with permission and in a setup whose data handling has been checked.

**Separate blockers from rough edges.** The owner may accept rough edges, slow screens or missing options. Exposure of other people's data, loss or corruption of what people store, wrong amounts of money, safety faults and unmet legal duties should be put as blockers, not priced as options.

**Offer choices with different exposure**, each with what it gives up:

1. Demonstrate it with chosen data, labelled as a preview. Little work, nothing promised.
2. Give it to a few named people who know its limits, with an end date, and with access and data handling checked first. Buys real use.
3. Build a reduced version to the usual standard and release that. Later, and safe to depend on.
4. Release as it stands, if no blocker is open. State the first two or three failures you expect and who will answer for them.

**Do not extrapolate the date from the demo.** Reaching most of the target quality is the quick part; closing the rest often takes several times as long, and a probabilistic feature makes the gap wider. Estimate the last stretch on its own.

**Ask how long this will live and who depends on it.** A script used once and code that others maintain for ten years justify opposite standards, so no single bar fits both.

**Deciding before you start.** Ask what happens if it impresses people. If the honest answer is "they will want it on Monday", a throwaway is the wrong form; build a narrow piece properly. If the build is meant to answer a question, write the question at the top and make the result visibly unfinished: sample names, a banner, a limited place to run.

**When keeping a prototype is right.** It was built within the project's normal checks and only its scope is small. It serves its author alone, or a one-time analysis, and nobody will act on it later without knowing that. Or replacing it costs more than hardening it: compare honestly, since "rewrite from scratch" is also a habit. Read the skipped list and decide per item. Code produced quickly can be sound, and code produced slowly can lack all of the above; judge what was checked, not how fast it appeared.

**When the builder is not a developer.** Designers, product managers and others can now produce working features. Welcome the clarity it brings and keep the same bar: someone able to judge access, data handling and failure reviews it before release, and a named person maintains it afterwards.

**What to keep when you discard.** The answer to the question, the awkward inputs found, the parts of the design people understood at once. Record those before deleting, or the next person repeats the experiment.

**Verify.** The artifact says what it is for and what happens to it, in a place its next viewer will see. For anything about to be released, one person who did not build it has used it with realistic data (real personal data only once access and handling are checked), a refused permission and a failed dependency, and the results are written down.
