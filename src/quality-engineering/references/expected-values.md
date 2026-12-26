# Where does the expected value come from

An expected value taken from the code proves that the code does what it does. Three common forms:

- **Pasted output.** Run it, copy the result into the assertion. The defect is now the specification.
- **Same formula.** `assert total(50, 20) == 50 * 20 * (1 - rate(50))` agrees with any error inside `rate`, and with a wrong order of rounding.
- **Shared constant.** The test imports the limit it checks. Changing 30 days to 3 breaks nothing.

**Use a source that could disagree.** In rough order of strength:

1. A worked example from the requirement, contract, standard or domain expert.
2. A calculation by hand or in a separate tool, with the working shown in a comment or the case name.
3. A trusted earlier system given the same inputs. Its known defects come along, so ask whether to keep each one.
4. A different, simpler algorithm written for the test, for results too large to do by hand.
5. A property such as "parts sum to the total" when no exact answer is available.

Then write the value as a literal. `19.99` at 8.25 percent tax is 1.649175, rounded to 1.65. A reader can check that without reading the code.

Tests drafted by a tool from the code are pasted output in another form. Check each expected value against the rule before keeping it.

**No source exists.** Do not invent one. Offer the value you believe, say what rule it assumes and ask for confirmation: "I assumed half-cent amounts round away from zero, and the code rounds to even. These differ on an exact 2.665: 2.67 against 2.66." Continue with cases where the rules agree, and mark the disputed one.

**Rounding, money and floating point.** Decide the rounding rule and the point where it applies before writing the number. Rounding each line and then summing can differ from rounding the sum: three lines of 0.335 give 1.02 when each is rounded up to 0.34, and 1.01 when 1.005 is rounded up once in exact decimal arithmetic. Use exact comparison for decimal money. Use a tolerance for measured or floating results, sized from the accuracy the user needs. A tolerance widened until the test passes is a loosened assertion.

**Legitimate exceptions.**

- Pinning untested legacy behavior before a change records current output on purpose. Name the test so nobody mistakes it for a rule.
- Building an expected object from the test's own inputs is fine when it is a plain copy: the saved name equals the name submitted.
- Importing a constant is fine when the test is about something else. Keep one test with the literal.
- In a round-trip or comparison test the relationship is the expectation.

**When code and expectation disagree,** check the expectation as seriously as the code. It was also written by someone. Settle it from the source, then say which was wrong.

**Reviewing someone's tests.** Cover the implementation and ask for each expected value: how would I know this? If the only answer is "the function says so", request a literal from the rule. Full coverage changes nothing here, because every line ran and every assertion agreed with itself.

**Verify.** Change a constant, a rate or a rounding mode in the code and run the tests. At least one literal should disagree. If nothing fails, find which assertion moved with the code. Undo the change.
