# Break this function up or keep it together

Ask what a reader gains. An extraction pays when its name and signature let someone skip the body. It costs a jump, a name to learn and an interface to maintain, so a split that forces readers to open every piece makes the code longer and no simpler.

**Evidence for splitting**

- A block states an intent the surrounding lines do not: `isWithinGracePeriod(invoice)` in place of three date comparisons.
- It hides a decision likely to change, such as a file format or rounding rule.
- The function mixes levels, with policy next to byte handling.
- A general piece is buried in a specific one and can be described without mentioning its caller.
- It must be tested alone, or changes for a different reason than the rest.

**Evidence for keeping it whole**

- Following one piece requires reading the others.
- State would travel through long parameter lists, or be hoisted into fields so that order of calls starts to matter.
- Each helper has one caller and must be read in sequence.
- The only available names are `part1`, `handleRest` or a paraphrase of the code. Failing to find a name is usually a sign that the cut is wrong.

A long function with a small signature and clearly separated blocks can be the best form. A parser's state loop is the classic case. When a reviewer asks for a split on length, look for a real seam and take it if there is one. If there is none, explain what the split would separate. The reviewer's confusion is still real, so reorder, name or comment the part that caused it.

**When a size rule is enforced** and exemptions are not available, comply. Look for the best seam: a pure decision ("given state and token, what comes next") usually leaves cleanly, as does the body of a large case. Bundle loop state into one value passed in and returned, not six parameters. If the project permits a documented exemption, a justified one can beat a bad cut. Do not change the lint configuration as a side effect.

**Splitting classes and modules.** Group by the knowledge each part needs, not by order of execution. If booking and reminding are split only because one runs first, both compute the cancel deadline, so each rule change hits both. One module owning it is larger and better. Two other signals:

- One module edited for unrelated reasons holds several responsibilities. Look at which methods use which fields; separate clusters suggest the line.
- One change touching many modules means one responsibility was scattered. Join them.

**Undoing a bad split.** Inline the pieces until the logic is in one place, then extract again along the boundary that has become visible. Moving code among existing fragments preserves the shape that caused the trouble. A layer that forwards each call with nearly the same signature is a candidate for removal, unless it exists to restrict access, translate a foreign interface or serve as the point where tests substitute something.

**Do not carry size limits between languages.** A twenty-line norm from one ecosystem is arbitrary in assembly, SQL or a declarative configuration. Follow what the repository's well-regarded files do.

Verify by covering the bodies. Reading the parent alone, can you say what happens and in what order? Then check each new unit: its call can be understood without opening it, it takes no parameter that merely passes through, and no caller has to know which sibling ran first.
