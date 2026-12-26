# Which concrete inputs are worth a test

A happy path plus one error case leaves the usual defects in place: the comparison that should include its limit, the empty list, the field that is present but blank.

1. **Split by treatment** (equivalence partitioning). Group inputs the requirement says are handled alike and take one representative of each. Split outputs too: if a function can return four outcomes, some input must produce each. Then read the code for divisions the requirement never mentions, such as a cache threshold, a batch size or a divisor that can reach zero.
2. **Go to the edges** (boundary values). For each limit take the value at it and the nearest one on each side. With free delivery from 100.00, use 99.99, 100.00 and 100.01. The middle one is the test that catches `>` written for `>=`. "Nearest" depends on the type: one cent, one day, one item, one character.
3. **Give absence its own cases.** Missing, null, empty, whitespace, zero and default often take different paths. Test the ones that can arrive. A missing discount and a discount of zero may legitimately mean different things.
4. **Then try to break it.** Malformed, oversized, duplicated, out of order, wrong unit, valid but absurd. Assert the exact refusal and that nothing was changed, since rejecting after a partial write is the common defect.

**Edges people forget.**

- Text: a multi-byte character at a length limit, combining characters, trailing spaces, case-insensitive matching across locales.
- Numbers: the largest storable value, negative amounts, a sum of rounded parts that differs from the rounded sum.
- Collections: exactly one page, one page plus one, two items that tie on the sort key, the same item twice.
- Dates: end of month plus one month, 29 February, the hour that repeats or disappears at a clock change, a range whose ends are equal.
- Identity: the caller's own record, someone else's record, a record that was just deleted.

**Several inputs together.** Testing all combinations explodes: six options with four values each is 4,096 runs. Decide by whether the options interact.

- Independent options: vary one at a time around a normal case.
- Options that feed the same decision: write the decision as a table with one row per rule, even where two rules share an outcome, and test each row, including the row where two rules both apply. That row usually exposes a missing requirement.
- Many settings with unknown interaction: cover every pair of values. A pairwise set for the example needs around two dozen runs. It misses a defect that needs three particular settings, so add known dangerous triples by hand.
- Environments (browsers, engines, versions): rank by actual use and by which ones touch the changed feature, and publish what is left out.

**Limits of this method.** A partition is a guess that members behave alike. If a defect turns up inside one, the guess was wrong, so split it. A rule stated only in the code gives no independent edge: ask or read the specification before treating the present cutoff as correct. When history changes the result, input cases alone will not reach the defect. When the format is a grammar or binary layout, generate inputs instead of hand-picking.

**Keep the set small.** When two cases would fail for the same reasons, keep the one nearer the edge. A table-driven test is a good carrier as long as each row has a name that says what is special about it and each row is reported separately.

**Verify.** For each limit in the requirement point to three cases. Flip each comparison between inclusive and exclusive, one at a time, and confirm that a named case fails, then restore that edit. If a flip survives, the edge case is missing or its assertion is too weak.
