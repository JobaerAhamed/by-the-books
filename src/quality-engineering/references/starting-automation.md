# A project or team with few or no automated tests wants to start

The risk is an ambitious start that stalls: hard code first, slow fragile tests, then the effort is blamed.

**Start where success is likely and useful.**

1. Make one test run on a developer machine and in the build. A runner that works matters more than the first assertion's value.
2. Cover plain logic next, failure paths included, with stand-ins where needed.
3. Move outward as real cases call for it: effects that leave the process, then a database, threads or a user interface.
4. Give large untested code its own project, last. Pin it where changes are planned, from outside, on the features people change most.

This orders learning, not risk. A dangerous path in old code that is about to change still gets its check now, by the simplest means that works, such as one end-to-end comparison.

**Make it stick.** New defects get a failing test with the fix, new code arrives with tests, and the blocking set stays green and fast. Plan time for learning and for cleaning up early tests, and do not expect speed at once.

**Decide a few things on purpose,** because many tests will inherit them: the levels, how test data is built and isolated, how external systems are replaced, and naming. A weak data strategy often hurts only after hundreds of tests exist. Decide each when the first real case needs it, and write it down briefly. A large framework designed before any test exists is usually wrong. Recorded interface tests give quick cover to an old application but are hard to repair, so script whatever has to last.

**Choose goals that are hard to game.** Test counts grow by splitting tests and coverage grows without assertions. Better signs: defects that escape, changes people dare to make, how long the suite takes and how often it fails for no reason.

**Keep exploring.** Automation repeats the checks you wrote. It cannot notice what nobody scripted, so keep time for exploring by hand.

**Verify.** After a few weeks, a deliberately broken behavior turns the build red, and someone other than the first author has added a test.
