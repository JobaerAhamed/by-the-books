# Deciding what a failed request may reveal

Two different leaks hide here: internals in error text, and existence in differing answers.

**Internals.** Give callers a stable code, a safe message naming what they can fix, and a correlation ID. Keep stack traces, query text, hostnames and upstream messages out. In the log under that ID, record approved fields: error class, route, internal IDs, timing. "Log everything" moves the leak, since exceptions often carry request bodies, tokens and customer data. An authorized caller deserves a specific, actionable error. Vague answers to a legitimate integrator create support load and protect nothing.

**Existence.** Hide it when knowing that a thing exists helps an attacker or harms a person: accounts on a health or dating service, another tenant's project, a legal matter. The outsider's two answers must then match in status, body, headers and roughly in time.

| Flow | Default | Reverses when |
| --- | --- | --- |
| Record of another tenant | same answer as a nonexistent ID | the caller may already see it but lacks this action: say "not allowed" |
| Sign-in | one message for a wrong account or password | membership is open knowledge, such as a staff directory every caller can read |
| Password reset | same page either way, difference sent to the address entered | membership is open knowledge, as for sign-in |
| Sign-up by email | same page, then mail "you already have an account" | the product accepts disclosure for smoother sign-up: limit the rate and record the choice |
| Sign-up by public username | must say it is taken | not applicable: usernames are public, so limit the rate |

**The helpful version of a neutral page.** "If an account uses this address, a link is on its way" generates tickets when people used another address. Reduce them with text naming the sender, typical delay and other addresses to try. Send mail to unregistered addresses saying no account exists there, with a limit per address so the form cannot be used to flood someone.

**Timing.** Skipping the password hash for an unknown account creates a timing difference that can be measured across a network. Do comparable work on both paths by checking against a dummy hash with current settings. Queue mail so that sending does not lengthen one branch. Exact equality is unattainable. Aim for overlapping distributions, backed by a rate limit.

**Other tells.** Other tells include sign-up refused after a neutral reset page, "remaining attempts" shown only for real accounts, an autocomplete that finds people, differing redirect targets, a file host that returns 403 for real names and 404 for others. Making one page neutral achieves little if a neighbor answers. Name the neighbor and let the owner decide.

Unpredictable identifiers slow walking the key space. They add to the check and do not replace it.

**Verify** in a test environment by requesting an existing and a nonexistent item as someone without access and comparing status, body and headers byte for byte, apart from per-request IDs. Compare the median of a few hundred timings each. Trigger a fault with a canary secret in the request and search the response and logs for it.
