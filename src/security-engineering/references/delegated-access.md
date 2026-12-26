# One application acts at another on someone's behalf

First identify who the caller represents. That picks the flow.

| Caller | Flow |
| --- | --- |
| Web app with a server, acting for a user | authorization code with proof key (PKCE), plus client authentication |
| Browser-only, mobile, desktop or command-line app | authorization code with PKCE and no embedded secret |
| Confidential service acting as itself | client credentials with an approved authentication method. Prefer platform workload identity where available |
| Device with no browser or keyboard | device authorization |
| Partner script reaching only the partner's own data | a scoped, revocable API key may be enough |

A public client, one running on a user's device, cannot rely on an embedded credential and so cannot use client credentials. A device code can be phished by getting a victim to enter the attacker's code, so use that flow only where no browser flow works.

A mobile or desktop app opens the sign-in page in the system browser, never in an embedded web view, where the app could read the password and session.

Do not start with the implicit or password grants. One exposes tokens in URLs, and the other hands the user's password to the application. Use the identity provider's or framework's maintained implementation. Hand-assembled flows usually miss one of the bindings below.

**Why redirect matching is not enough.** An exactly registered redirect stops codes being sent to a stranger's site. It does not stop another application on the phone that claims the same custom scheme, or a code leaking from history or logs. PKCE does: the client sends a hash of a one-time secret at the start and the secret itself when exchanging the code, so an intercepted code is useless alone. Set the method to `S256`: the default, `plain`, sends the secret itself in the first request. Anything shipped to a user cannot keep a client secret, so treat an embedded one as public.

**Bindings the client must hold.**

- A per-attempt value tied to this browser session and checked on return, so an attacker cannot make a victim's browser complete the attacker's login. PKCE enforced by the server can also cover this, and the state value is still the usual way to restore where the user was.
- The nonce in an identity assertion, when signing users in.
- The issuer that answered, if you support several, so one provider's code is not sent to another.
- The return destination after login. An unchecked `next` parameter is an open redirect.

**If you operate the authorization side.** Match redirects as exact strings, ignoring only the port on a native app's loopback address, and require HTTPS except for loopback and app-scheme redirects. Require PKCE from public clients and refuse a downgrade. Make codes single-use and short-lived. Refuse to be framed on the consent page. Show users who is asking, tell them about each new grant, let them revoke per application, let developers reset client secrets, and block names that imitate you.

**Scopes.** Give sensitive data a separate scope, and offer a minimal one for identity. Too few scopes make each integration all-powerful, and splitting them after adoption forces everyone to consent again. Too many produce a consent page nobody reads. A scope caps the application. The user's own right to the object is still checked. When a scope is missing, name the needed one in the error.

**Your users trust you, not the other application.** Make permissions readable, watch what connected applications actually do, and limit or disable one that breaks the terms.

**Identity versus access.** A sign-in assertion tells the client who the user is and does not authorize calls to your API. An application key says which application called and proves nothing about a user it names.

**Holding someone else's tokens.** Refresh tokens for a user's account elsewhere must be recoverable, so encrypt them, restrict which process reads them and delete them on disconnect after revoking at the provider.

**Verify** with a test client and account by exchanging an intercepted code without its proof, returning with a state from another session, reusing a code, and changing the redirect by one character. All must fail. Revoke the grant and confirm refresh stops.
