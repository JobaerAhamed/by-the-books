# Storing something a caller later presents or a system must sign with

"Hash every secret" is wrong for some of these. Ask how the value is used.

| Value | Store |
| --- | --- |
| Password chosen by a person | salted, slow, memory-hard password hash from a maintained library, parameters stored alongside |
| Long random token: session, API key, reset link | a fast cryptographic hash is enough at 128 bits or more, since guessing is hopeless |
| Short code: 6 digits | any hash falls to a million guesses, so rely on expiry and an attempt limit, with a keyed hash if stored |
| Shared key for checking request signatures, or a one-time-code seed | recoverable: encrypt it and limit who can read it. A hash cannot verify a signature |
| Public key of a counterparty | plain, protected against replacement |
| Credential you present to a third party | recoverable, in a secret store |

**Passwords.** Tune cost on production-like hardware and cap concurrency, because the slow hash is also a way to exhaust you. Cap input length generously. Know your algorithm's own limit: some ignore bytes past 72. Do not trim or case-fold. To upgrade an old scheme, rehash at next successful login. For weak hashes already at rest, wrap them now (`slow(old_hash)`) so dormant accounts are protected too. Encode the inner hash as text, because some algorithms stop at a zero byte. Prove verification with test accounts and get approval before replacing originals, since there is no way back.

**Generated tokens.** Use the platform's secure random source, not a time, counter or general random function. Show the full value once. Keep a non-secret prefix or key ID to locate the row, tell users which key is which and let scanners recognize leaks. Record owner, scope, creation, expiry and last use, or nobody will dare revoke it. Allow two active keys so rotation needs no outage.

**Reset, invitation and sign-in links.**

- Consume atomically: one conditional update from unused to used, and proceed only if it changed a row. Read-then-mark lets two requests both win.
- Mail scanners and previews open links. Let the link show a page and spend the token on the button press.
- Build the link from configured addresses. If it uses the request's host header, an attacker can request a victim's reset with a forged host and receive the token when the victim clicks.
- Expire within the hour for resets, longer for invitations. A password change kills outstanding resets.
- Bind the token to the account and purpose, so an invitation cannot reset a password.
- Keep tokens out of logs, analytics and referrer headers.

**Recovery is a login path.** A strong second factor that support staff can remove after a birthday question is as strong as the birthday. Notify the old contact on changes to credentials or contacts.

**Prefer not to hold it.** If an identity provider already serves the project, use it. Do not design a scheme or primitive.

**Verify** in a test environment by presenting stored values of test accounts as credentials: for anything checked by comparison, none may work. Redeem one reset link from two simultaneous requests and expect one success. Request a reset with a forged host header and inspect the link. For signature keys, confirm verification still works after a restart and that only the intended identity can decrypt.
