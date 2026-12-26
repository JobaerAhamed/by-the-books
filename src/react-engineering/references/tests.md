# What to test in a React codebase, and at which level

Test through the screen, as a user would. A test that knows component names, state or call counts breaks on every restructuring and passes when the user is stuck.

| Code | Test |
| --- | --- |
| A business rule: price, eligibility, dates | Plain function, no React. Many cases, milliseconds |
| A feature | Render its published component with real children. Fake the network at its edge, not the hooks |
| A resource module | The parser with good, missing and unknown fields. Which reads a write makes stale |
| A `ui` primitive | Keyboard, focus, controlled and uncontrolled use, plus a visual comparison of its variants |
| Sign-in, payment, the one journey that must work | A few runs in a real browser against a real or realistic server |

Most of the value is in the feature row.

## Writing them

- **Find by role and name**, as assistive technology does: the button called "Pay". A test id is the fallback. If nothing can be found by role, the markup has a problem worth fixing.
- **Fake HTTP, not modules.** Replacing `useOrder` with a stub skips the parsing, the key and the loading state, which is where the bugs are.
- **Each resource publishes its own fakes:** builders and sample responses in `resources/orders/testing`, passed through its real parser. When each team writes its own fake order, tests pass on shapes the server never sends.
- **Wait for what appears**, not for a time.
- **Give each test its own** cache, store and providers, from one render helper. A shared query cache makes tests pass in one order only.
- **Type and click through a user-level helper** that fires the full sequence of events, not a single synthetic one.
- Test a hook through a component that uses it. Test it directly only if it is a published piece with its own contract.
- Leave out large markup snapshots. They fail on every change and get accepted unread.

## Cases people skip

The empty list, a failed first load, a failed refresh over good data, a slow response arriving after a newer one, a double click on submit, switching record with unsaved text, and signing out as one user and in as another.

Run with Strict Mode on. Its second mount in development finds effects without cleanup.

Server components that wait for data are poorly served by component test tools in many versions. Test their data functions directly and the page in a browser.

## Before restructuring

Write black-box tests at the page for what users rely on, then change the inside. If a pure move breaks a test, the test knew too much.

**Verify.** Rename an internal component and move its state: no test fails. Break the parser, swap two cache keys or drop the pending state on submit: one does.
