# What should we promise when we push events to someone else?

**State the promise the mechanism can keep.** "At least once" is false if attempts are capped. With eight attempts over 24 hours, a receiver down for 30 hours gets nothing. Write down:

1. Attempts and total duration, with the timeout and what counts as acceptance.
2. That duplicates happen and order is not guaranteed, or the exact scope in which it is.
3. What happens after the last attempt: retained how long, visible where, replayed by whom.
4. How a receiver finds and fills a gap without contacting support.

Delivery is then conditional: an attempt must reach the receiver and be accepted, or the receiver must fetch the gap while it is still retained.

**Do not lose events before the first attempt.** If the change commits and the process dies before publishing, no retry exists. Record the event in the same transaction as the change, in its own table (a transactional outbox), and deliver from that. Do not publish a raw change stream of your tables, or a dropped column breaks strangers. If no such record is possible, provide a reconciliation listing and say that pushes can be missed.

**What each event carries.**

- An ID that is identical on every redelivery and different for every distinct event.
- A type, the time it happened and the resource identity.
- For state snapshots, a per-resource version so a receiver can tell which is newer.
- For increments and transitions, enough to apply or order it. A lone sequence number invites receivers to drop older events, which loses a real increment.
- A payload version, following the subscriber's API version.

Every field sent becomes contract and rests in someone else's logs.

- **Send the facts** when receivers must act without another call, for deletions, or if fetching back would exceed limits.
- **Send type and ID only** for sensitive or fast-changing data. The receiver fetches through normal authorization, so revoked access takes effect at once. This costs one call per event.
- Keep credentials and one-time secrets out of either form.

**Replay is what makes the rest honest.** Offer a list of events since a cursor, plus redelivery with the original ID. Build the cursor carefully: if positions are assigned before commit, a slow transaction can become visible behind a cursor that already moved past it. Page over a commit-ordered log, or expose only positions before the oldest transaction still open. Holding the cursor back by a fixed margin is safe only if the database enforces a maximum transaction time shorter than that margin. Otherwise it only narrows the gap. Keep history well beyond the longest outage you intend to tolerate.

**Failing endpoints.** Give each its own queue or concurrency limit, so one that hangs for 30 seconds cannot delay the others. After sustained failure, suspend, tell the owner through another channel, and keep recording events. On resume, let the receiver choose to replay or continue, and pace the backlog. Do not suspend on a few errors during a deploy.

**Ordering.** Per-resource order means one stuck event blocks everything after it for that resource. Offer it only if receivers cannot cope without it, and define when the block ends. Otherwise send enough for receivers to converge without order.

**Reduce noise.** Let subscribers choose types. Coalesce rapid snapshots of one resource if intermediate states are meaningless, but never merge or drop distinct increments. Prevent loops where a receiver's API call triggers its own event.

**Registration.** Subscriber-supplied addresses make your servers call arbitrary hosts. Confirm ownership with a challenge. Block internal targets by checking the address actually connected to, on every delivery, because a name that passed at registration can later resolve elsewhere. Do not follow redirects, which lead to addresses nobody confirmed. Raise internal-network access as a security review item.

**Lighter version.** For a best-effort signal, such as a cache-refresh hint, send once and say so in the contract. Do not dress it as reliable delivery.

Verify in a test environment by keeping a receiver offline past the whole window: the documentation must say what it missed and the listing must return it. Kill the sender between commit and publish. Hang one endpoint and measure delay on another.
