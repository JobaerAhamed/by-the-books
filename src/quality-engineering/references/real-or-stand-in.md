# Use the real dependency, a fake or a mock

The question is what this substitution stops you from seeing. Answer by who can observe the dependency, then by cost.

| Dependency | Default | Why |
| --- | --- | --- |
| Your own classes in the same process | Real | The conversation between them is free to change |
| Storage only this application uses | Real engine, assert final state | Defects in queries, mappings and constraints show there |
| Storage other applications read | Real engine, and treat the shared part as a published format | Someone else depends on exactly what is written |
| A third-party service, a shared message bus, email | Stand-in at your outermost adapter | You cannot control it, and others see the effect |
| Clock, randomness, identifiers | Supplied value | Repeatability |

Deviate for a reason you can state. A pure in-process class that takes a minute to run, or starts hardware, can be replaced. A tiny third-party library with no I/O can stay real.

**Which kind of stand-in.** A placeholder that is passed and never used is a dummy. Pick the lightest that does the job.

- **Stub** (fixed answers) for something that only supplies data. Do not also verify that it was asked, unless the number of requests is the requirement.
- **Spy** (a recorder) for something the code tells: run, then inspect what was sent. This suits messages whose content you want to examine with ordinary assertions.
- **Fake** (a working simplified version, such as an in-memory store) when many tests need realistic behavior over several calls and the real one is too slow for the edit loop. It is code to maintain. Give it an owner and run the same behavior tests against it and the real thing.
- **Failing stub** (fails on purpose) to reach error branches the real one will not produce on demand.
- **Mock** when the check belongs inside the stand-in: it holds the expected calls and fails by itself. It ties the test most tightly to how the code talks.

**Substitute at the outer edge.** Replace the adapter that hands bytes or a request to the outside, not your own wrapper three layers above. The test then runs your mapping code and can assert the actual fields sent. Mocking a vendor's client type directly spreads its shape through the tests, so wrap it if the project has or accepts an adapter. For one call in a small program, a wrapper may be ceremony. A local fake server gives the same coverage.

For collaborators you own or can run safely (a sandbox), keep one test with the real one wired in, or wrong wiring passes every stubbed test.

**A stand-in keeps passing after reality changes.** This is how a green suite ships a broken integration. Pair every stand-in for a remote system with one check that touches reality:

- a contract or schema the provider publishes, compared in the build
- the provider running your expectations in its own build (consumer-driven contract tests), inside one organization
- a small scheduled run against its sandbox
- recorded responses with a recording date and a job that refreshes them, recorded from a sandbox or test account, with credentials and personal data removed before anything is saved to the repository

A schema check catches a renamed field and misses a changed meaning, such as an amount moving from units to cents. Keep an example with values for that. If none is possible, write the gap down.

**An in-memory substitute for storage** differs in types, constraints, locking and query dialect. Use it for logic that happens to load and save, and keep the queries themselves on the real engine.

**A test that needs ten stand-ins** is reporting on the code: one unit both decides and coordinates. Separate the decision so it takes values. If that is out of scope, test at the next level out, where more is real. Do not add a testing flag to production code, since the shipped path is then the untested one. A replaceable dependency does the same job.

**Conventions win.** If the house style mocks collaborators, or a suite bars databases, write to that and put the missing check in a suite that permits it. Do not introduce a second mocking library.

**Verify.** For every stand-in, name what observes it or why it cannot be real, and name the check that would notice if the real one changed. Then alter one field name in the outgoing request and see a test fail.
