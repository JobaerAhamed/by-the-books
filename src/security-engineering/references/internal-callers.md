# A service trusts callers because they are internal

Reachability is a useful layer and not an identity, and zero trust means no call is trusted for where it comes from, east-west traffic included. One compromised workload, one server-side fetch an attacker can steer, or one mistaken routing rule inherits everything the network trusts.

**Default.** Authenticate the calling service and allow named callers per target, starting from none. Use what the platform already provides: workload identity, certificates from a mesh, or signed service tokens with an audience. A small team without these can start with one credential per caller, mounted from the secret store. One credential shared by all callers cannot say who called, and cannot be revoked for one.

**Where no credential is needed.** Calls inside one trusted execution boundary may rely on the identity and authorization already established there. Sharing a process, host or deployment does not establish that boundary: plugins, customer scripts, other tenants' jobs and sidecars can be mutually untrusted. Preserve caller authority across those boundaries. Two other cases need none: a local socket whose file permissions already limit which account connects, and a health probe that reveals only up or down and triggers nothing expensive. Say so in the code. "Listens on localhost" is weaker than it sounds: other local processes can reach it, and pages in a developer's browser may too. Some browsers now ask the user before a site may call a local address, but not all do, some kinds of request are not covered, and the user can say yes. So require a token for local admin tools. Checking the host header alone does not authenticate the caller.

**Whose authority is used?** When service A calls B for a user, B sees two identities. If B checks only that A is A, any confusion in A lets one user reach another's data.

| B needs | Send |
| --- | --- |
| Only to serve A, with no user data | A's own identity |
| To enforce the user's rights | A's identity plus a user token B can verify, with B as audience |
| To trust A's assertion of the user | a user ID accepted only from A, by explicit decision, with both recorded |

**Identity headers from a gateway.** A header such as `X-User-Id` is safe only if the gateway deletes any incoming copy, sets its own, and the service refuses connections not from the gateway. Miss the last and anyone inside the network is anyone. Watch spellings: some servers treat `X_User_Id` and `X-User-Id` alike.

**Adding authentication to a live internal endpoint.** Turning it on at once breaks callers nobody remembered.

1. Accept and record credentials without enforcing, logging caller identity and route.
2. Give credentials only to callers the service owner confirms should have access. Cover a full business cycle, since monthly jobs are the ones missed.
3. Enforce for new endpoints immediately and, with the owner's approval, for existing ones once legitimate callers all identify themselves.
4. Keep a quick switch back, with an owner and an end date for removing it.

If the exposed action is destructive or known to be reachable from outside, close it first with a network rule and accept breaking an unknown caller, once someone with authority over the system has approved that. If nobody with authority is present, prepare the rule and escalate at once.

**Routing.** Sending internal traffic out through the public edge to reuse its checks adds latency, exposure and a shared failure point. Apply the checks at the service. Do include internal calls in limits, because circular calls can overwhelm you without any attacker.

**Verify** in a test environment, with an action that is harmless if accepted, by calling from an unlisted workload: without credentials, with a credential for another audience, and with a forged identity header. All must be refused. Then revoke one test caller and confirm the others still work.
