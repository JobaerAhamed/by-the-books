# The code to change has no tests

Before editing code that no test covers, capture what it does today in tests placed at the narrowest point where the planned change will show, covering only the area you touch. Confirm they pass on the unmodified code and fail when you break it on purpose. Report odd behavior you find there instead of fixing it in passing. An existing higher-level check that exposes the whole change can serve as the pin.

Tests that record what code does now, right or wrong, are **characterization tests**.

**Find the place to observe.** Follow the effects of the planned edit outward: return values, changed arguments, shared or global state, rows written, messages sent. The narrowest place through which they all pass (a pinch point) is where to pin. In a 300-line invoice routine where the late fee lands in one stored total, assert that total, not twenty intermediate values. If the effects spread with no common place, pin at the outer boundary, such as the generated document or the response.

**Choose cases by the edit.** Take inputs that travel through the lines you will change, each side of every condition there, and one case that should not be affected. Use coverage on those lines only to see whether the cases reach them. If you will move or extract code, add one case that fails when the moved piece is not called.

**Record actual output, including what looks wrong.** Name these tests as current behavior. When an odd result appears, such as a fee applied to a paid invoice, someone may rely on it. Report it and keep the pin until the owner decides. If the planned change is meant to alter that very result, pin the neighbors and write the new expectation from the new rule.

**Large or messy output.** Capture the whole output for a range of realistic inputs and compare before and after. Replace timestamps, identifiers and unstable order with fixed markers first, and confirm that two runs of the unmodified code match. This is quick and coarse. It shows that something moved without saying whether that is right, so retire it once direct tests exist.

**The code will not run in a test.** Find out what stops you, since the answer picks the edit.

- **The test cannot start it,** because it reaches for a live connection or device: cut that tie.
- **It starts but keeps its result to itself:** hand the result to the test.

The first calls for a seam: a point where a test can put something harmless in place of the live thing while the logic around it stays as written. The second may need only a returned value or an existing boundary.

Then make one mechanical edit without tests, and nothing else in it. Typical ones: add a parameter whose default is the present object, move the troublesome call into its own function that a test can replace, or return a value that was only written. Keep signatures compatible, let the compiler or a search list the callers, and keep it apart from the real change, as its own commit where you are allowed to commit. In procedural code, a replaceable function pointer or a different linked implementation serves the same purpose.

Before running such code, find out what it touches. Untested code tends to be code with a hard-coded address, and pinning it can send mail or write to a live store.

**New logic beside old** (sprout a method or class). When the old routine resists and the addition stands by itself, write the addition as a separate tested unit and call it from one line. Pin that the call happens with the right values. The routine gets no better, so mention that. This is a poor fit when the new rule must change decisions in the middle of the old ones.

**When pinning is not worth it.**

- An existing end-to-end or contract check already exposes the entire change. Run it before and after, and confirm it can fail.
- The code is being deleted. Test that callers no longer need it.
- The edit is confined to text no program reads. Verify that first.
- It is on fire. Restore service with the smallest reversible action that whoever runs the incident approves, then pin before the permanent fix.
- The current behavior is known to be wrong everywhere. Write the intended behavior as failing tests instead.

**How far to go.** Stop at the area you touch. Covering the entire module delays the work and fixes behavior nobody checked.

**Verify.** The pins pass repeatedly on the unmodified code. Breaking the target lines on purpose turns at least one red, and you undo exactly that edit. After the real change, every pin that moved is one you can name as intended.
