# How should this output be checked?

Split "good" into properties and choose a checker for each. One score for a whole answer hides which property failed and usually forces everything onto the most expensive checker.

| Property | Suitable check | Trap |
| --- | --- | --- |
| Parses, fits limits, label in a closed set | Code, every case | Passing says nothing about truth |
| Generated code or query works | Run it isolated, compare results | A query can return the right rows by luck, so vary the data |
| Known answer: number, date, entity | Normalize, then compare | "14 days" and "two weeks" should match |
| Required or banned statement | Code if wording is fixed, else a grader | Keyword search passes "refunds are not available" |
| Supported by the supplied source | Grader, claim by claim, with that source | Fluent unsupported additions |
| Useful, right tone, answers the question | Grader with a rubric, plus people | Graders reward length and polish |
| Task finished | Inspect the final state of the system | The transcript says it finished |

**Exact equality.** For free text it fails on harmless rewording. Temperature zero or a fixed seed does not repair that: serving changes can still alter the text, some models ignore the setting without an error, and a snapshot approves whatever was produced first. Exact match remains correct when the text itself is the contract, such as a legal notice, a command or a quoted passage. Even there, prefer inserting the fixed text in code over asking the model to reproduce it.

**Reference answers and similarity.** Overlap and embedding similarity are cheap screens for large changes. They can score "covered" and "not covered" as near twins, so they should not decide correctness. Prefer listing the facts a good answer must contain and must not contradict.

**Placing checks**

1. Ordinary unit tests: stub the model and test prompt assembly, parsing, validation, fallback and retry limits. These are deterministic and belong on every commit.
2. A small live set on changes to the prompt, model, retrieval or settings. Assert a pass rate over cases, plus individual cases that must pass on every run.
3. A larger set and any costly grader before release and on a schedule.
4. A recurring human read of real outputs, where permitted. It finds failure types nobody wrote a check for.

For a severe property, one failure in twenty runs is a failure and must not vanish inside a 95% threshold. Run those cases several times and require all to pass. For ordinary quality, set the regression threshold just below the unchanged system's measured noise band, or the gate will fail at random and people will learn to rerun it. Never set it below the agreed minimum quality: if the noise band reaches that minimum, add cases or improve the system.

**A cheaper model in development.** Pointing development and plumbing tests at a small model behind the same interface saves money and time. It shows that the wiring works, not that the answers are good, so run every quality gate against the model and settings that will serve users.

**Trajectory or outcome.** Score the outcome first, because several routes may be valid. Check the route when the route is itself the requirement (approval was requested, no forbidden record was read), or to locate a failure. Demanding one exact sequence of steps punishes better solutions.

In an unfamiliar domain, take ten outputs to someone who does the work, ask for pass or fail and why, and turn the repeated reasons into properties.

**Verify.** For each property, feed the checker a good output and a subtly bad one, plus a harmless rewording where the wording is free. Only the bad one may fail. A checker that has never been seen to fail proves nothing yet.
