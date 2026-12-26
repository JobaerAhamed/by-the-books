# Which protocol or delivery style fits these callers?

Follow the existing style unless a caller need rules it out. Decide on who the callers are and how data moves.

| Need | Fits | Watch for |
| --- | --- | --- |
| Many outside callers, ordinary records, cacheable reads | Resource-style requests | Actions forced into field updates |
| You control both ends, high volume, typed clients | Binary RPC | Browser and tooling reach, rigid schema rules |
| Many actions, few nouns | RPC-style calls | Function sprawl with no shared pattern |
| Varied clients needing different fields from several sources | Client-shaped queries | Unpredictable cost, weaker caching, per-field authorization |

Common starting points: resource-style HTTP at the public edge and wherever caching or client variety matters, binary RPC where you own both ends, client-shaped queries as an edge layer for constrained clients rather than between services. Hypermedia links that clients must follow rarely repay their cost.

Several can coexist when each has its own audience. Design each interface on its own terms. Generating a resource API from RPC definitions, or the reverse, usually gives a poor version of both and ties their release cycles.

With client-shaped queries, limit depth and estimated cost before launch. A request count limits nothing when one query can fan out to thousands of loads.

## Telling callers that something changed

| Style | Choose when | Give up |
| --- | --- | --- |
| Polling with a change cursor | Receivers cannot accept connections, minutes of delay are fine, or completeness matters most | Freshness, many empty calls |
| Webhooks | Server-to-server, changes are rare relative to checks | You run retries, signing and support for other people's endpoints |
| Persistent connection | Interactive two-way or sub-second updates | Connection state, reconnect storms, missed messages while offline |
| One-way stream | Server-to-client progress or feeds | Buffering intermediaries, no replies |

**Polling is not automatically the poor choice.** A cursor over an ordered change feed is easy to recover: the receiver asks for everything since its last position. That holds only if no change can later appear behind a position already served, so order the feed by commit. If nearly all polls return nothing and callers want speed, add webhooks as a hint and keep the feed as the source of truth. That pair survives lost pushes. A push-only design leaves permanent gaps.

**A persistent connection needs a resume story.** State what a client gets after being offline for five minutes: replay from a position, a fresh snapshot, or nothing. Without an answer, clients show stale data and believe it is live. After a restart, spread reconnects randomly.

**Reduce the need first.** A narrower query or a bulk read may remove the traffic without a new transport.

Before committing, write one real task in the candidate style as a literal sequence of requests: the first call, the failure, the recovery. Compare the count of round trips and states the client must hold. A performance claim needs a measurement with realistic payloads.

Verify with a client on the worst realistic network: behind a firewall that blocks inbound traffic, disconnected for longer than any buffer, or fetching the largest permitted query. It must either catch up fully or learn that it cannot.
