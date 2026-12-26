---
name: security-engineering
description: Use this skill when users can see or change someone else's data, a secret leaked, a vulnerability was reported, or a change touches login, tokens, permissions, API keys, file uploads, personal data, or untrusted input in SQL, shell, HTML, fetched URLs or prompts. Also for 'is this secure?', threat modelling a design, limits on guessing or scraping. Not for outages or writing test plans.
license: MIT
metadata:
  collection: by-the-books
  version: "0.1.0"
---

# Security engineering

Name the attacker, what they send and what they get, because a control without a named attack may protect nothing. First find the trust boundary the change crosses: who sends the input, what proves it, what it can reach. Extend the project's auth, policy and session mechanism, keep mandated platforms, and answer at the size of the request. Each arrow leads to the steps, limits and exceptions its line leaves out. Before you answer, open the one or two that match the case; skip them only for a quick question with little at stake.

## Rules that settle most arguments

1. **Being signed in is not permission.** Check this caller against this record on every path. A valid token, a scope and an unguessable ID each fail to show ownership.
2. **Data never becomes code.** Bind, encode or insert as text. What your own database returns is untrusted if a user wrote it.
3. **Allow by list, deny by default.** This covers fields, origins, schemes, hosts, new routes and new workload rights.
4. **An access check that cannot run has said no.** A caught exception that falls through is an open door.
5. **The client is the attacker's machine.** Its price, role, identity and shipped secrets prove nothing.
6. **A leaked secret stays leaked.** Deleting the commit changes nothing; replace it and stop the old one.
7. **Attack the product's rules, not only the code:** twice, out of order, at once, negative, from two accounts.

## Who may do what

- **A request names a record** (IDOR, broken object-level authorization): load it through a query scoped to the caller, unless a long random revocable share token is the permission. → [object access](references/object-access.md)
- **A body or response maps to a stored object** (mass assignment): name the settable and returned fields. → [client-set fields](references/client-set-fields.md)
- **A route or check is added, moved or refactored:** compare who is refused before and after. → [route checks](references/route-checks.md)
- **An answer differs when something exists:** hide it if existence is sensitive, matching status, body and rough timing. → [disclosure](references/disclosure.md)
- **A permission check depends on a cache or another service:** stay up with local verification or a brief cache, and state how long a revoked user keeps access. → [guard failure](references/guard-failure.md)
- **"It is internal."** Authenticate the calling service, since a shared network, host or process proves nothing. Find the live callers before enforcing. → [internal callers](references/internal-callers.md)
- **Workload rights:** start from none; narrow a broad running role from observed use plus rare paths, with a way back. → [workload grants](references/workload-grants.md)

## Proving identity

- **Sessions or tokens:** server sessions for one first-party app; short signed tokens for many verifiers, if revocation may lag by their lifetime. → [sessions or tokens](references/sessions-or-tokens.md)
- **Verifying a token:** a good signature still needs a fixed algorithm, a key from that issuer's own set, and the expected issuer, audience, expiry and token kind. → [token verification](references/token-verification.md)
- **Matching a token to an account:** key on issuer plus subject, not email. A client's own token is not a user's.
- **Sign-in through, or a user's access for, another app:** authorization code with PKCE from a maintained library. → [delegated access](references/delegated-access.md)
- **Storing credentials:** a slow salted hash for passwords, a fast one for long random tokens, encryption for a secret you must present or sign with. → [stored credentials](references/stored-credentials.md)
- **Reset links:** random, stored hashed, expiring, spent in one atomic update and built from a configured address. Short codes also limit attempts.
- **Second factors:** plan recovery first, and leave no path that skips them. → [second factors](references/second-factors.md)
- **Cookies and CORS:** protect cookie writes against CSRF, since CORS does not stop simple cross-origin posts; allow other origins only by exact name. → [cookie requests](references/cookie-requests.md)
- **Inbound callbacks:** verify the sender's documented signature over the raw bytes, and its timestamp if one is signed, then claim the delivery together with its effect. → [signed requests](references/signed-requests.md)
- **HTTPS headers:** start strict transport security with a short lifetime, since browsers remember it; cover subdomains or preload only once all serve HTTPS. → [transport and headers](references/transport-and-headers.md)
- **Guessing, credential stuffing, scraping, cost:** limit on what is expensive to fake, counted across instances; the client can write the leftmost forwarded address. Slow or challenge a targeted account, since a lock lets anyone shut the victim out. → [abuse limits](references/abuse-limits.md)

## Untrusted content

- **Query, command, template** (injection): bind values, map identifiers through a fixed list, pass argument arrays without a shell, stop values being read as options, never compile user text as a template that can run code. If running users' SQL is the feature, give it its own account limited to approved data, with no file, network or elevated functions. → [query and command](references/query-and-command.md)
- **The server fetches a URL** (SSRF): allow only web schemes and publicly routable addresses, connect to the address you checked, repeat per redirect, send no ambient credentials. If reaching private hosts is the product, an administrator lists the networks, never metadata or loopback. → [server fetch](references/server-fetch.md)
- **User content in a page** (XSS): insert as text, list allowed URL schemes, sanitize rich text last with a maintained library. → [page output](references/page-output.md)
- **Uploads and archives:** generated names, the record's own access rule, bounded unpacked size, no links or paths out of the target directory, served from a separate registrable domain (not a subdomain of yours) or as a download. → [uploaded files](references/uploaded-files.md)
- **Serialized data and XML:** parse with a data-only format into a declared shape, never into arbitrary types, with external entities off.
- **A model reads it:** assume planted instructions win; limit tools, reads and destinations in code, run tools with the served user's rights and hold consequential writes for approval. Test by planting one instruction to act and one to reveal another person's record. → [model input](references/model-input.md)

## Secrets, data and supply chain

- **Exposed secret:** ask first what it protects. Deleting an encryption key loses its data unless the data is re-encrypted first, and a leaked signing key works until every verifier refuses it. → [exposed secret](references/exposed-secret.md)
Treat an exposed access credential as compromised, even in a private place. Judge urgency by what it can do, who could reach it and what delay costs. With authority over it, revoke or restrict it at once if it is being misused. If it is public or high-impact, do the same, waiting only minutes and only for a replacement about to go live. Otherwise, if an outage now would do more harm, replace it and revoke it within a short, fixed window. Without authority, escalate immediately. Do not log in with it to see what it opens unless that check is authorized.
- **Delivering secrets:** keep them out of images, bundles and logs, using workload identity or else runtime injection. → [secrets](references/secrets.md)
- **"Encrypt it."** Name the reader to stop and keep the key from that reader. A lost key is lost data. → [encryption](references/encryption.md)
- **Personal data:** give it a purpose and an end date, and allowlist what is logged. Before deleting it, check legal holds. → [personal data](references/personal-data.md)
- **Caching user output:** authorize before the cache and key by everything that shaped it. → [shared cache](references/shared-cache.md)
- **A dependency added or updated:** confirm the exact name, install from the lock file without valuable credentials. → [dependency choice](references/dependency-choice.md)
- **Advisory or scanner alert:** decide by what ships and is reachable. A malicious package is urgent even in build tools, and whatever it could read counts as leaked. → [advisory triage](references/advisory-triage.md)
- **Generated code:** write refusal tests from the requirement, since passing tests do not show that anyone is refused. → [generated code](references/generated-code.md)

## When the question is bigger

- **No threat named:** rank what an attacker gains here, fix the top, hand over the rest. → [threats](references/threats.md)
- **A flaw is reported:** if live and serious, contain first and save evidence on the way; otherwise preserve logs first. Reproduce only with your own accounts, fix the siblings, keep details private until the fix is out, and tell the owner early if personal or payment data was reachable. → [reported flaw](references/reported-flaw.md)
- **Bounty or penetration test:** written scope before anyone tests. → [outside testing](references/outside-testing.md)

## Stay safe

This skill gives advice, not permission, and a question or a review is not a request to edit. Get a clear yes from someone who may give it before you touch a live system or its data, delete, spend, contact people, disclose anything or do what cannot be undone. Unsure who decides, or whether it is safe? Propose the step and stop.

- Before revoking, rotating, disabling or deleting something live, say what will break. Nobody with authority there? Prepare the replacement and escalate.
- Read only what the task needs, redacted where possible.

[Native code](references/native-code.md), only when the repository has it. If a skill for this repository's language, framework, database or platform is installed, open it as well: it holds the version limits and the code this one leaves out.

## Finish

Read the one that matches a narrow question; for a review, those for the inputs and routes it touches; for a design, threats first. Lead with the concrete attack, the smallest fix and what it costs users or operators. Show, outside production, that the forbidden request is refused and the allowed one works. Say what you could not confirm, and mention a worse hole in one line.
