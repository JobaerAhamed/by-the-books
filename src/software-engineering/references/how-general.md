# How general should this code be today

Decide two things apart. **How much it does:** what a present caller needs, and no more. **How the call reads:** in terms of the operation itself, not the screen or workflow that asks for it first.

A warehouse screen is the first thing that needs to set stock aside. Name the operation `reserve(sku, quantity, until)`, not `holdForWarehouseScreen()`: the name and parameters say what happens to the stock, so a later caller can use it unchanged, and nothing extra is built for that caller today. For a CSV export, `writeCsv(rows, columns, output)` is general enough. `exportReportsScreenToDisk()` is too narrow, and an exporter registry with one entry is machinery without a user.

A test for the interface: could you describe it without naming the caller? If a second caller would need a new method, it is too specific. If today's caller must assemble options and callbacks to do the simple thing, it is too general.

**Default against** (yagni) a plugin point, configuration setting, event hook, type parameter or single-implementation interface that no current caller needs. Guessed variation is usually along the wrong axis: a registry keyed by file format does not help when the second request is the same format on a schedule. The unused path is also untested and still has to be read.

**Build more up front when changing it later is expensive or impossible:**

- Published interfaces and SDKs. A version field, an extensible options object or a page token costs little now and a breaking release later.
- Persisted data and wire formats, which outlive the code that wrote them.
- A second concrete need that is committed, with details known. Design against both real cases, and check that they differ in the way you assume.
- A seam that tests need today, or a form the framework or repository convention requires.
- Properties that cannot be retrofitted cheaply, such as tenant identity on every record or an audit trail.

The question to ask is what it costs to add the mechanism in six months. If the answer is "rename a function and add an argument across our own callers", wait.

**When you cannot tell which of two designs will be easier to change,** choose the one whose piece is easier to replace: small, behind a narrow call, with no knowledge leaking out.

**Settings are deferred decisions.** Put in configuration what truly differs by environment or must change without a release: credentials, addresses, limits, switches. A setting added because nobody could decide moves the decision to someone with less information, and each one multiplies the combinations to test. Pick a default and record the reason. Separate a rule the business revises, such as who may approve, from one that defines the product. The first can live as data behind one check, and the second belongs in code.

**Keep unequal cases apart.** Do not give a general module a special case for one feature. Let the feature's code call the general operation and add its own detail. A general store that knows about invoices has lost its generality and invoices have lost their home.

**Removing generality** that never paid off is legitimate when the task touches it: inline the single implementation, drop the unused parameter, delete the hook used only by its own test. First confirm there is no outside consumer.

**When you decline to build the extension point,** say what will trigger it ("a second format with a named owner") and show that the present shape allows it. That answers the worry behind the request.

Verify that each parameter, option and abstraction has a caller that needs it now or one of the listed reasons, that the interface reads sensibly with the first caller's name removed, and that adding the most likely second case would touch the new code and one registration point at most.
