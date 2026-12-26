# Tests are long, share setup or are hard to change

A reader should see which facts cause the result. Trouble starts when the cause sits in a shared block 200 lines up, or is buried among 30 irrelevant fields.

**Setup shows what matters and hides the rest.** Use small creation helpers with valid defaults and named overrides: `an_order(total=49.99, country="NO")`. Every value visible in the test affects its outcome, and a value that affects the outcome is visible even if it equals the default. Otherwise a changed default breaks tests with no hint why.

**Shared setup.** Compare the options by what they couple.

| Form | Good for | Cost |
| --- | --- | --- |
| Helper called in each test | Most cases | A little repetition |
| Setup block before each test | A few tests that need exactly the same start | Grows until no test needs all of it |
| Built once, shared, read only | Reference data, an expensive server start | A write can break the others |
| Built once, shared, changed | Almost nothing | Order dependence |

When one test needs a variation, call the helper with an override. Do not add a flag to the shared block. If a shared fixture must be changed by one test, give that test its own copy.

**One behavior per test, not one assertion.** Several assertions about one outcome belong together: status, stock and message after a cancelled order. Split when there are two actions, because the first failure hides the rest and the name needs an "and". Keep a longer scenario in one test when resetting an outside system is slow or impossible, or when the sequence itself is the behavior.

**Repetition in tests is often cheap.** Extract what is irrelevant to the case or changes for one reason, such as how to log in. Leave the distinguishing values and the assertion in place. If a reader must open three helpers to learn what is expected, extraction went too far. A helper with branches needs its own test.

**Logic in tests.** Loops and conditions can silently skip the assertion: a loop over an empty result passes. Assert the count first or write the cases out. A table of named rows is fine because each row runs and reports separately. A condition that picks a different expectation per environment means the environment is not controlled.

**Failures explain themselves.** With several similar assertions, a bare "expected true" does not say which broke (assertion roulette). Give each a message, or write one assertion helper named for the rule.

**Names.** State the situation and the result in the language of the domain: "expired coupon is refused and the cart is unchanged". Follow the project's naming pattern if it has one.

**Cleanup.** Prefer data that does not need cleaning: temporary directories, unique keys, per-test instances. When something must be released, register the release as soon as it is acquired, so a failing assertion cannot skip it. A killed process skips every cleanup, so the next run must tolerate leftovers. Cleanup that deletes by a broad condition needs a check that the target is the test environment before it runs.

**Tidying an existing file.** Keep each edit either structural or behavioral. Do not change setup and expected values together, since nothing tests the tests. Before starting, count tests and note which pass, are skipped or fail. A copied or renamed test that the runner no longer discovers disappears silently. Work on the group causing the pain and leave the rest alone.

**When repetition is right as it is.** A short file nobody struggles with, or a test style the project applies everywhere, does not need a new builder pattern. Match it.

**Verify.** Run any one test alone, then the file in another order. The number of discovered tests should match the count from before. Break the behavior each rewritten test guards and confirm the failure is understandable from its message without opening the helpers.
