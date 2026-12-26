# Adding or enforcing a second sign-in factor

A second factor answers a stolen or guessed password. It does little against a stolen session, and a weak recovery path cancels it.

**Choose by what the attacker can do.**

| Factor | Holds against | Falls to |
| --- | --- | --- |
| Passkey or security key | guessing, reuse, and look-alike sites, since the credential is bound to the real site's domain and the server checks the origin | theft of the unlocked device or of the account that syncs it |
| Authenticator app code | guessing and reuse | a look-alike page that relays the code at once |
| Push approval | guessing and reuse | repeated prompts until someone taps yes. Require typing a number shown at sign-in |
| Text message or call | most password reuse | phone number takeover, interception, relaying, and message fraud costs |
| Emailed code | reuse of the password elsewhere | anyone holding the mailbox, which usually also resets the password |

Offer the strongest the users can actually operate, and allow more than one per account. Where phishing of staff or administrators is the threat, require the first row for them. A text message is still far better than nothing for users who have no other option.

**Plan recovery before enforcing anything,** or the first lost phone locks someone out for good. Issue single-use recovery codes from a secure random source, show them once and store them hashed. Encourage a second registered device. A support reset needs identity proof at least as strong as sign-in, a notice to the existing contacts and, for valuable accounts, a delay the owner can cancel.

**Enrolment.** Ask for fresh proof of identity before adding, replacing or removing a factor, and require a successful use before it takes effect. Otherwise a thief with a session enrols their own device and locks the owner out. Notify the account on every change.

**Close each way into the account that skips it:** password, social sign-in, password reset, older protocols and "remember this device" need the factor. Single sign-on may satisfy it if you verify that the identity provider enforced it. A passkey with user verification already counts as both. Personal access tokens cannot answer a challenge, so require fresh proof to create one, then scope it, expire it and list it for revocation. With the owner's approval, turn off protocols that cannot support any of this. The state between password and second factor is not a session. It must reach nothing except the challenge.

**Checking codes.** Limit attempts per account, not only per request. Accept only a small clock window, commonly one 30-second step each way, and refuse a code already used. The shared seed must stay recoverable, so encrypt it.

**Step up for dangerous actions** such as payout changes, exporting data or creating keys. A factor checked at sign-in last week says little about who is at the keyboard now.

**Rollout.** The owner approves enforcement and any announcement to users. Start with administrators, set a deadline, let people enrol before it bites, and watch failures and support volume. Making it mandatory for every consumer account trades sign-in failures for takeover protection, which is the owner's call.

**Buy before building.** An identity provider usually handles challenges, replay and device registration. A code library often leaves replay and attempt limits to you.

**Verify** by trying to reach a protected page with only the password through every entry path, resetting the password and checking the factor is still required, reusing a code, using a recovery code twice, and removing a factor from a session older than the fresh-proof window.
