# Should the test come before the code, and how to design code that can be tested

Test-first is a way of working, and projects differ on it. Follow the project's habit. Where there is none, it pays most when the expected behavior can be stated before the code exists: a rule, a parser, a defect fix, new logic added to old code. It pays less while exploring an unknown interface or layout. Explore there, then write the tests before the work is relied on.

**What writing it first buys.** You see the test fail for the right reason, you cannot copy the expected value from code that does not exist, and an unclear requirement shows up while it is cheap to ask.

**Work from the outside in.**

1. Write the assertion first: what must be true afterward.
2. Write the action that should make it true, naming the call as a caller would like it to read.
3. Fill in the setup last, using helpers with intention-revealing names, even ones not yet written.
4. See it fail, write the simplest code that passes, then tidy with the tests green.

Where a collaborator does not exist yet, a stand-in records what the code needs from it, which is a draft of its interface. Check that draft against the real thing once it exists.

**Two points a testable design provides.** A *control point* lets a test put the unit in a chosen situation: inputs as parameters, dependencies passed in, the clock and randomness supplied. An *observation point* lets it see what happened: a return value, readable state, or an outgoing message through a replaceable edge. When a test is awkward to write, ask which of the two is missing and add it as a normal design choice rather than a test-only switch.

**Do not design testability in the abstract.** Seams guessed up front are often in the wrong places and cost indirection. Let the first real test show which one is needed.

**Aim to break it.** Once the expected path passes, look for the input that should defeat the code. A writer who wants green tends to pick the inputs already in mind.

**Schools differ.** Some teams isolate tests from each other and let real collaborators run (the classical school); others isolate each class behind doubles (the mockist, or London, school). Before arguing a review point, say which one the project follows, and keep to it within a suite.

**Verify.** Each new test was seen failing before the change that makes it pass. If the code came first, remove or bypass the behavior by hand, see the test fail, and restore exactly that edit.
