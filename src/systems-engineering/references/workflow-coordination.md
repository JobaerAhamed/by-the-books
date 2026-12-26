# Who drives a process that spans services: a coordinator or events?

The names are orchestration (a coordinator) and choreography (events). The order the business imposes exists either way; the choice only decides where it can be seen.

Decide what the business needs from the process first, including whether partial completion is acceptable. Then count the ways it can fail. Diagrams of the successful path make both designs look simple.

Write the failure list for this workflow. For an order: payment refused, payment outcome unknown, item out of stock after payment, address undeliverable, customer cancels in the middle. For each, ask which services must act and who tells them.

| Evidence | Leans toward |
| --- | --- |
| Many failure paths, or steps that depend on earlier results | Coordinator |
| Someone must see or change where one instance is | Coordinator |
| Deadlines, waiting for people, or cancellation part way | Coordinator |
| Independent reactions to a fact, with no overall outcome | Events |
| New reactions are added often by other teams | Events |
| Very high volume and a short, simple flow | Events |
| Short flow, one owner, trivial failures | Whatever the team already operates |

Team ownership matters but does not settle it. Across separately owned services events let each team decide its own reaction. A process that one team answers for still needs a place where its state is known. In that case let the accountable team run a coordinator that sends requests the other services may refuse.

Mixing is normal: a coordinator runs the steps that must agree, then publishes "order confirmed", and email, analytics and loyalty react on their own.

## A coordinator that stays small

- One for each kind of process, not one engine through which all business logic passes.
- It owns sequence, deadlines and the state of the process. Whether a refund is allowed stays with the service that owns refunds.
- It records state before asking for a step and after the answer, so a restart resumes where it stopped. It may ask twice, so the receivers must recognize a repeat.
- If services become thin wrappers around tables because the coordinator decides everything, move the rules back.

A coordinator does not require a workflow product. A table with a state column and a worker that claims overdue rows conditionally covers many cases. A durable workflow engine earns its place with long waits, many steps or many process types; check that the team can operate it, and how running instances survive a change to the workflow code.

Calls from a coordinator can be synchronous or messages. "Orchestrated" does not mean that the user waits.

## Events without a coordinator

- Put one correlation identifier in every event of an instance, or nobody can reconstruct it.
- Assign someone to notice what did not happen. With no coordinator, a missing reaction raises no error. A small observer that records progress and flags instances past their deadline is usually needed.
- Watch for implied commands. If the publisher depends on a particular consumer acting, that is a request, and hiding it in an event hides the dependency too.
- Check for loops, where an event causes a change that publishes the same event.

## Signs the choice should change

- From events to a coordinator: each new failure adds another service-to-service link, support reads five logs to answer one question, or the order of steps is known only by asking several teams.
- From a coordinator to events: it changes whenever anyone adds a side reaction, or it limits throughput for steps that never needed an answer.

Verify by taking each listed failure and pointing to the component that detects it, the one that acts, and the stored state afterwards. Then, after a test run, ask "where is order 1234?" using only what the system records in production. If answering takes a search across logs, the design is unfinished.
