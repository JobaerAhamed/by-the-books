# Another party sends you signed or callback requests

If the sender has a scheme, implement theirs exactly. If they ask what you want, use the following.

**What is signed.** Compute a keyed signature over the exact bytes received plus a timestamp and a delivery ID. Verify before parsing, since re-serialized JSON changes spacing and key order and a valid message then fails. If signatures might be replayed between endpoints, include method, host and path. Sign a digest-based canonical form only when intermediaries alter requests or bodies are streamed, and define it to the byte. Reject duplicated signature or timestamp headers.

**The receiving sequence.**

1. Read a bounded body as raw bytes.
2. Pick the key from the sender's key ID. This is a lookup, not yet trust. Keep separate keys per sender, so one partner cannot forge another.
3. Compare in constant time. Accept the current and previous key during rotation.
4. Refuse outside the time tolerance, commonly five minutes.
5. Claim the delivery ID, one that stays the same across retries, atomically together with the effect, or store the event durably and process from there. Claiming first and crashing before the effect loses the event forever, because the retry looks like a duplicate. An effect in another system cannot join that transaction, so send an idempotency key derived from the delivery if that system honors it for the whole retry period. Otherwise check whether the effect happened before retrying.
6. Acknowledge a completed repeat with success and do nothing. An error makes an honest sender retry harder or disable you.

**Time tolerance and honest retries interact.** If the sender re-signs each retry with a fresh time, keep delivery IDs for the sender's entire retry period, possibly days, not just five minutes. If it resends the original timestamp, a retry an hour later fails your window. Then either ask for re-signing, or widen the window and rely on durable deduplication for as long as the window.

**A valid signature is not permission.** Check that this sender may speak about this order, and that the change is allowed from its present state. Do not take the tenant from the body if the key already determines it. A signed old event can still be stale.

**Choosing the proof.**

| Need | Mechanism |
| --- | --- |
| Two parties, integrity and origin | shared-key signature |
| Proof to a third party that the sender sent it | asymmetric signature. With a shared key you could have forged it |
| Two organizations with certificate operations in place | mutual TLS, if the verified identity reaches the application and not just the proxy. Nothing is provable once the connection closes, and replay protection remains yours |
| Sender cannot sign | treat the call as a hint: ignore its content, limit its rate, fetch current state over the authenticated API |

That last row is a sound design in its own right. A forged hint costs one fetch. Demanding signatures from such a sender only blocks the integration. Restrict what a hint may name, so that it cannot cause fetches of arbitrary addresses.

Put no secrets in a payload, since a signature does not hide it.

A source-address allowlist or a static token in a header can add a layer. Alone, neither protects the body, and the token is replayable by anyone who sees one request.

Shared keys must be recoverable to verify, so encrypt them at rest. Do not hash them.

**Verify** against a test endpoint with test keys: one altered byte (refused), stale (refused), repeated within the window (acknowledged, one effect), two copies at once (one effect), previous key during rotation (accepted), retired key (refused), and a crash between claim and effect (the retry completes it).
