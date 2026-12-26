# Which remote failures deserve a test

A stub that answers instantly and correctly leaves the failure paths to run for the first time in production. Testing every call against every failure is waste. The unit of choice is a decision your code makes.

**Choose the calls.** Take calls on a path that matters, then ask what this code does when the call goes wrong. If it decides something (fall back, give up, queue, tell the user, undo) test that decision. If a shared client already owns timeouts and is itself tested, do not repeat its tests in each caller. Test once that this caller really uses it, since a hand-made client with no timeout is the common hole.

| Failure | What it exposes | Assert |
| --- | --- | --- |
| Refused at once | The easy path, usually handled | The user-visible result |
| Accepts and never answers | A missing deadline, workers held | The call returns within its bound and the worker, connection or lock is released |
| Trickles a byte at a time | A read timeout that restarts with each byte | An overall deadline ends it |
| Closes halfway through the body | A partial result treated as complete | Nothing partial is stored |
| Success status with a wrong or empty body | An error page parsed as data, an empty list taken to mean delete everything | Rejected, previous state kept |
| Very large body | Unbounded buffering | A cap is enforced |
| Acts, then the reply is lost | A repeat of the effect | See below |

Most projects need two or three rows. The last row matters whenever the peer charges, sends, ships or deletes.

**Acted, then lost.** The stand-in performs the effect, records it, then drops the connection. The code under test retries or the user presses the button again. Assert on the stand-in's record: one effect for one intent. If the provider promises to recognize a repeated key, let the stand-in recognize it only as the provider documents, including any check that the request is unchanged, and assert that both requests carry it. Also assert what the user is told, because "payment failed" is false here. If the code has no way to find out what happened, the test has found a design gap. Report it instead of asserting the present behavior. Do not point this test at a live account.

**How to stage it.** A small local server or socket that misbehaves exercises the real client, including its timeout settings. A stand-in object that throws a timeout exception skips exactly that part and proves only the branch after it. Use the server for the first few rows, the object for testing many variations of the decision. In a stack without a convenient server, a listening socket that accepts and never writes covers the most valuable case.

**Keep it fast and stable.** Make the deadline configurable and shorten it in the test. Assert that the call ended well under an upper bound, not at an exact time. Assert the behavior and leave the production timeout value out of the assertion, so that tuning it does not break the suite. One separate assertion that some finite deadline is configured is useful.

**When the default reverses.** If the call is a best-effort extra, one test that its failure does not fail the main action is enough. If the peer is on the same machine and dies with the caller, test restart instead of slow answers. If the correct reaction is undecided, ask or propose one before writing a test that fixes it in place. Experiments that break dependencies in a shared or live environment need the owner's agreement and a stop condition first.

**Verify.** For each chosen call, point to the test or write why it has none. Then remove the deadline or the fallback and confirm that the test fails within its own time limit rather than hanging the suite.
