# CSRF and CORS: a browser sends requests with the user's session attached

Two mechanisms are often confused. Forgery protection decides whether a hostile page may cause an action. Cross-origin rules decide whether a hostile page may read a response. A cross-origin form post still arrives and still acts even when the browser hides the reply.

**Who needs forgery protection.** It is needed for anything the browser attaches by itself: cookies, client certificates, cached basic authentication. A token that script adds to a header is not attached automatically and needs none. If an endpoint accepts both, it needs protection, because the attacker chooses the cookie path.

**A preflight is not the protection.** Browsers send some cross-origin writes without asking first: a POST with a form or plain-text content type and no custom header. A failed preflight stops only requests that need one, so an endpoint that parses JSON sent as `text/plain` can be driven from a hostile page. Refuse a missing or unexpected content type on writes, and keep the token or origin check as well.

**Default for cookie sessions.**

1. Mark cookies unreadable by script, TLS-only and restricted for cross-site sending. Scope them to one host unless sharing across subdomains is required.
2. Keep safe verbs free of effects. The common "lax" setting still sends cookies on top-level navigation, so a state-changing GET can be triggered by a link.
3. Apply the framework's token, or a check of the browser's origin headers, once for the whole app. Exempt named routes instead of opting in one at a time. An origin check accepts your own origin and any other exact origin you list, never the whole site, and refuses a write when the headers it relies on are absent. Do not pair it with a `no-referrer` policy, which turns the origin of your own form posts into `null`. Change the policy, never accept `null`.

The cookie setting alone is not complete. "Same site" includes sibling subdomains, so a page on `uploads.example.com` counts as friendly to `app.example.com`. If users can publish content on a sibling, serve it from a different registrable domain.

**Legitimate exceptions.** Provider callbacks and payment returns arrive cross-site as posts without your token, often without the cookie. Exempt only that route and rely on its own proof: a signature, or a one-time state. A valid state does not show that a payment happened, so confirm it with the provider before fulfilling. An embedded widget that must work inside other sites needs cross-site cookies or another credential, so it needs the token as well. The sign-in form needs protection too, or a victim can be logged in to the attacker's account and store data there.

**Allowing other origins to read.**

- List exact origins. Compare parsed scheme, host and port. Suffix tests accept `evilexample.com`, and prefix tests accept `example.com.evil.test`.
- Reflecting whatever origin arrived while allowing credentials gives every site your user's data. Do not admit the `null` origin: sandboxed frames can produce it.
- If the response depends on the origin, say so in the vary header, or a cache hands one origin's permission to another.
- A public, credential-free resource such as a font or open dataset can allow any origin. An allowlist there adds work and no safety.
- These rules bind browsers only. A script on a server ignores them, so they are not authentication.

**Sockets.** A WebSocket handshake carries cookies and is not covered by the response-reading rules. Check the origin at the handshake or require a token in the first message.

If the user reports "blocked by CORS", find what the server returned first. An error page or a redirect to login without the headers produces the same message.

**Verify** from a page on a different site, signed in to a test account on a test instance: post a form to a state-changing route, follow a link to one and open a socket. None may act. Request with origins `https://evilexample.com` and `null` and confirm neither is allowed. Inspect real response headers, since proxies rewrite cookies.
