# The input space is too large to list: parsers, encoders, importers, rules with many combinations

Hand-picked examples contain only what the author thought of. For structured or huge input spaces, let a generator or recorded data supply the inputs and check properties that must hold for all of them (property-based testing; fuzzing when the hunt is for crashes).

**Find a property that does not repeat the implementation.**

| Relationship | Example | Blind spot |
| --- | --- | --- |
| Round trip | Decode(encode(x)) equals x | Both sides share the same mistake, so add fixed bytes from the specification |
| Same answer by another route | New engine and old engine, fast version and simple version | Both can be wrong the same way |
| Conserved quantity | Allocated parts sum to the total, no row lost | Parts may still be assigned wrongly |
| Predictable change | Reordering rows leaves the total alone | Says nothing about the total itself |
| Doing it twice | Normalizing a normalized value changes nothing | Passes for a function that returns its input |
| Bounded damage | Any bytes give a value or a declared error, within a size and time cap | Says nothing about meaning |

One property is seldom enough. Pair a structural one with a few fixed examples whose answers you know.

**Round trips need care.** Encoding may legitimately drop information such as field order, trailing zeros or unknown fields. Then compare meaning instead of bytes, or check that a second pass changes nothing. State which.

**Generate near the edge of validity.** Uniform random bytes are usually rejected by the first header check and rarely reach the interesting code. Start from valid values and mutate: truncate at each position, change a declared length, duplicate a section, nest deeply. Bias numbers toward limits. Measure how many generated inputs get past the first check. If almost none do, the green result means little.

**Replay recorded input** when real users produce shapes nobody would invent. Sample across regions, times of day, versions and customers. Before copying production data into a test, get permission and remove or replace personal and secret values, preserving the odd shapes: lengths, character classes, missing fields. If it cannot be cleaned safely, generate data with the same shape.

**Handle a failure.** Record the seed and the shrunken input, then add that input as an ordinary fixed test. The generator may not find it again. A generated test that fails once in a while is not flaky in the usual sense: it found something. Do not rerun it to green.

**Budget.** Run a modest count on every change, with a time cap, and a longer run on a schedule. In the blocking suite, choose between a fixed seed (repeatable, finds nothing new) and a fresh printed seed (finds new cases, may stop an unrelated change). Fresh seeds suit the scheduled run best. Follow the project if it already chose.

**When not to.** For a rule with five outcomes, a table of named cases is clearer and complete. When no property can be stated beyond recomputing the answer, use examples from an independent source. When inputs are few and enumerable, enumerate them.

**Stack notes.** Many languages have a property-testing or fuzzing library, and the project may already carry one. If it does not, a loop over a seeded generator that prints the seed is enough. Ask before adding a dependency. Memory-unsafe code benefits most from running with memory checking enabled, because corruption may not crash at the point of error.

**Verify.** Plant a realistic defect: drop the last record, treat a length as signed, swap two fields. Confirm the property fails within the normal budget and that the printed seed reproduces it. If the swap survives a round trip, that is the shared-mistake blind spot, so add the fixed specification example.
