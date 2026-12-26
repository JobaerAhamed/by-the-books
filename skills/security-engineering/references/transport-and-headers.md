# A site's HTTPS setup and browser security headers

A header is an instruction to a browser. It hardens a working application and does not repair a missing access check or unescaped output, so say which attack each one closes.

**HTTPS first.** Redirecting plain HTTP is not enough: the first request still travels in the clear, cookies included unless marked TLS-only, and an attacker on the path can keep the victim on HTTP. Strict transport security (HSTS) tells the browser to use HTTPS for that host without asking. It is honored only when received over HTTPS, and it cannot protect a first visit.

**Before widening it, check every name it will cover.** Browsers remember the policy for its full lifetime, and removing the header does not undo what they stored. Steps 2 to 4 need the domain owner's approval.

1. Start with a short lifetime, such as minutes or a day, on the one host.
2. Raise it to months or a year once nothing breaks, including certificate renewal.
3. Add `includeSubDomains` only after listing subdomains, internal tools and device addresses, and confirming each serves HTTPS. Drop to a short lifetime when you add it, then raise it again in stages.
4. Preload is built into browsers and closes the first-visit gap. It needs the preload directive and a lifetime of at least a year with subdomains included, and leaving the list takes months. Treat it as one-way.

To back out, serve a lifetime of zero over HTTPS. It clears the policy only in browsers that return while the site still answers on HTTPS. Do not send the header from local development hosts, where it sticks to the developer's browser.

**Headers worth deciding on:**

| Header | Closes | Breaks when |
| --- | --- | --- |
| `X-Content-Type-Options: nosniff` | a file served as one type being run as another | a server sends wrong types for scripts or styles |
| `Referrer-Policy: strict-origin-when-cross-origin`, or `same-origin` to send nothing to other sites | paths and query strings leaking to other sites | a partner relies on the full referrer. `no-referrer` also makes the app's own form posts arrive with origin `null`, which an origin check refuses |
| Framing rule (`frame-ancestors` in the content policy) | clickjacking | the product is meant to be embedded: list the allowed parents |
| `Cross-Origin-Opener-Policy` | another window keeping a handle on yours | sign-in or payment popups that report back: use the popup-allowing value |
| `Cross-Origin-Resource-Policy` | other sites loading your responses as images or scripts | assets or a public API are meant for other sites |
| `Cross-Origin-Embedder-Policy` | needed with the opener policy for features such as shared memory | with `require-corp`, any third-party resource that does not opt in stops loading. `credentialless` loads many of them without cookies instead. Add only for those features |
| `Permissions-Policy` | embedded or injected code using camera, microphone or location | a feature you use is left out of the allowlist |

An API that receives credentials is better off refusing plain HTTP than redirecting it, since a redirect hides clients that already sent a token in the clear. A JSON API needs transport security, the correct content type and `nosniff` far more than page-oriented headers. Obsolete filter headers such as `X-XSS-Protection` add nothing on current browsers.

**Behind a proxy or load balancer** that ends TLS, the application sees plain HTTP. Make it reachable only through the proxy, and trust the forwarded scheme only from there, or secure cookies and redirects are decided by a value the client can send. Set each header in one layer: two layers can emit conflicting copies.

**Certificate expiry.** Renew automatically and alert well before the date, since with strict transport security an expired certificate blocks visitors with no way to click through.

**Verify** by reading the headers from the real public address, including error pages, redirects and static files, which often come from a different layer. Request the plain HTTP address without credentials and confirm a redirect that sets no session cookie, or a refusal for an API. Exercise sign-in popups and embeds after each cross-origin header.
