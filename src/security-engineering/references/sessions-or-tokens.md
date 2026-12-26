# Choosing between server sessions and self-contained tokens

Ask first: after logout, a role change or a compromise, how soon must access stop? Then ask who verifies: one application, or many services that cannot share a store?

| Situation | Choose |
| --- | --- |
| One first-party app, or access must stop on the next request | server session, or an opaque token looked up per request |
| Many verifiers, lookup too costly or unreachable, minutes of delay acceptable | short-lived signed access token with a revocable refresh token |
| Mandated signed tokens, a few operations that cannot wait | keep them, and ask the issuer for current status on those operations |

**The lookup is usually cheap.** An indexed read per request is small beside the queries the handler makes anyway. Measure before giving up immediate revocation to avoid it. Do not replace a working session system without a stated need, and do not replace mandated tokens with a private session store.

**A denylist of revoked tokens is a lookup too.** If every request consults a shared one, you have a session store that knows only half the facts. It earns its place when it is tiny, pushed to each verifier and holds entries only until the tokens expire. State what happens when a verifier has a stale copy.

**The signed token is a snapshot.** Roles inside it stay true for its lifetime. With 15 minutes of life, a dismissed administrator keeps administrator rights for up to 15 minutes, plus any clock tolerance. Write that number down and have the owner accept it.

**Refresh rotation without logging people out.** Issue a new refresh token on each use and invalidate the old one. Reuse of an old one suggests theft, so revoke the whole chain. But two tabs, or one retry after a lost response, reuse a token honestly:

1. Tab A sends R1, receives R2.
2. Tab B sends R1 a moment later.
3. Strict detection revokes everything and the user is signed out.

Serialize refreshes per client session and coordinate tabs, so that only one refresh is in flight and the others take its result. With replay-detecting rotation, invalidate the previous token atomically and revoke the active chain on detected reuse according to the provider's policy. A response lost after rotation then costs a new sign-in. Prefer sender-constrained tokens, bound to a key the client holds, where supported. Treat any provider-specific retry grace as an explicit weakening of replay detection and document its residual exposure.

**Session details that get missed.**

- Issue a new session identifier at login and at any rise in privilege, or an identifier planted beforehand becomes an authenticated one.
- Set an absolute lifetime besides the idle one, since a stolen session kept busy never idles out.
- Revoke other sessions after a password reset or suspected compromise. Offer the choice on a routine change.
- Ask for fresh proof before changing credentials, recovery details or payout targets.
- Long-lived connections were checked when opened. Recheck periodically or close them on revocation.

**Where a browser keeps it.** A cookie unreadable by script limits what injected script can steal, though such script can still act while the page is open. It needs forgery protection. Script-held tokens suit clients that are not browsers or an API on another site.

**Verify** by signing in on two devices, revoking one, and timing how long its next requests keep working. Compare with the stated window. Trigger refresh from two tabs at once and confirm the user stays signed in, then replay the old token and confirm the chain is dead. Use a test account.
