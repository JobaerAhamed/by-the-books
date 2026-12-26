# Services will exchange messages: which channel, and what goes in them?

Decide the style first (does the sender wait, is it a request or a fact, or is shared data enough), and the product afterwards; a tool chosen first brings its constraints with it.

- **A command** asks one receiver to do something and may be refused. It goes to a queue owned by that receiver.
- **An event** states that something happened. Any number of parties may react, and the publisher does not depend on any of them.

If the publisher breaks when a particular subscriber does nothing, it has sent a command under an event's name.

## Queue, topic or retained log

| Need | Suitable channel |
| --- | --- |
| One worker out of many handles each item | Queue with competing consumers |
| Each of several services gets its own copy | Topic with a subscription for each service |
| New consumers must read history, or old ones must replay | Retained log |
| Order matters within one entity | A partition or group keyed by that entity |
| Items have different urgency or very different duration | Separate queues |
| Low volume and no broker allowed | A jobs table in the existing database |

Two different services reading from one queue compete, so each gets part of the messages. The symptom is that fulfilment and email each miss some orders. Each service needs its own subscription, while copies of the same service share one.

More consumers raise throughput but weaken order. In an ordinary consumer group a log partition is read by one consumer at a time, so the number of partitions limits parallelism and one slow message holds up those behind it. Some logs also offer a shared mode with acknowledgement per message, which lifts that limit but weakens order. Choose the key for the order you really need, usually the order or account identifier. A single key for everything serializes everything, and one very active customer can fill a partition.

A retained log is not a permanent archive unless configured so. A consumer that is down longer than the retention period can lose messages, so alert on lag as a share of retention.

## What to put in the message

- **Full state** lets consumers act without calling back and survives an outage of the publisher. It exposes more fields, and may spread personal data.
- **Identifier only** keeps the message small, but each consumer calls the publisher. One change with eight consumers causes eight reads, and they see the state at reading time, not at the time of the event.
- **What changed plus the key facts** is a common middle.

Include a unique event identity, the entity identifier, a version or sequence for the entity, the time it happened, a schema version and a correlation identifier. Publish facts others would need, not the internal row. Each published field is something you can no longer change freely.

## What delivery guarantees cover

Assume a message can arrive more than once (at-least-once delivery). A broker's stronger guarantee normally covers its own storage and offsets, not your database or an outside call. Record the message identity together with its effect. For an outside call that cannot be done, so send a stable key that the receiver deduplicates on.

It can also not arrive: the publisher may crash before sending, the retry limit may run out, or retention may pass. If a missed message matters, capture the send together with the state change, and compare both sides periodically.

Plan these before the first release:

- A limit on attempts, each retried after a delay off the main line, then a separate place for failures (a **dead-letter queue**), with an owner, an alert and a tested way to replay. Without a limit, one message that crashes its reader can take down worker after worker.
- For ordered streams, setting a failed message aside lets later ones for the same entity overtake it. Hold back that entity as well, or make later messages safe on their own.
- What to do with a backlog. After an outage, some items are worthless, such as a login code from two hours ago. Give those an expiry. Do not drop accepted orders to catch up.
- A bound on the queue. If arrivals exceed processing for long, no buffer is large enough.

Verify in a test environment by delivering a message twice, two in reverse order, and one that always fails. Confirm that the first has one effect, the second pair ends in the right state, and the third stops blocking the others and alerts someone.
