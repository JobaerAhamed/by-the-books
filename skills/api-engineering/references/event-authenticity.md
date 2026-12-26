# How does a receiver know an event is genuine?

A shared token in the body is a password sent with every message. Anyone who sees one request can forge any other, and nothing ties the token to the content.

**Default: a signature (HMAC) over the raw body and a timestamp,** with a secret per subscriber.

Sender: sign timestamp plus exact bytes, and send the timestamp, the signature and a key identifier. Compute a fresh timestamp and signature on each retry, while the event ID stays the same. Put the event ID inside the signed content. Where one key serves several endpoints, sign the method, host and path too, so a capture cannot be replayed at another.

Receiver, in this order:

1. Read the raw bytes before any parser touches them.
2. Compute the signature over the received timestamp and bytes, and compare in constant time.
3. Reject timestamps outside a stated tolerance, often a few minutes. Allow for clock error.
4. Only then parse, deduplicate by event ID and process.

**The usual bug is verifying re-serialized data.** The framework parses the JSON, the handler encodes it again, and key order, spacing, `1.0` or escaped characters differ. Valid events fail, and someone turns the check off. Capture the body before middleware consumes it.

**What the timestamp does not do.** A captured request replayed inside the tolerance still verifies. Event ID deduplication stops that, so both are needed. It works only if the ID is covered by the signature, since an attacker can change an unsigned one, and only while the ID is remembered for as long as a replay would be accepted.

Where no timestamp is signed, a receiver that never saw the original will accept an old capture. Without authenticated freshness, deduplicate an authenticated stable event ID for the full accepted replay lifetime and check whether the event is still applicable. If identity or freshness cannot be established, use the callback as a hint and fetch current authoritative state.

**Rotation.** In a planned rotation, accept two active secrets for a short period, or send signatures under both. If the old secret may have leaked, the overlap lets its holder forge events, so ask the secret's owner to approve ending it as soon as both sides hold the new one, or sooner, and recover rejected events by redelivery or by fetching current state. Where secrets live and who can read them is a security decision.

**When a shared secret is not enough.**

| Situation | Use |
| --- | --- |
| A receiver must prove to others that you sent it, or must not be able to forge events | Asymmetric signature with a published key |
| Both sides already manage certificates | Mutual authentication at the transport, which often ends at the proxy, so confirm how identity reaches the handler |
| The sender offers only a static token | Treat the event as a hint and fetch the fact from the sender's authenticated API |
| The sender offers nothing | The same, plus rate control. Source addresses are supporting evidence, not proof |

An authentic event can still name an object your tenant should not touch. Check that the account in the event matches the subscription.

An amount in a payment event is safe to act on only if the message is verified and the amount matches your own record of what was due.

**Follow the sender's scheme when you are the receiver.** Use its documented construction or official verifier. A home-made variant fails on details such as separators and encodings.

Verify in a test environment with one valid delivery and these failures: one byte of the body changed, an old timestamp with an otherwise valid signature, a missing signature, another subscriber's secret, and a valid replay within the tolerance. The first four are rejected before parsing. The last is accepted and has no second effect. Repeat during a rotation.
