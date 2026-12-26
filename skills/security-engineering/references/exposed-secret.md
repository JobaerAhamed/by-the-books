# A secret was committed, logged or sent somewhere it should not be

Treat it as known to others once it has left its boundary. Deleting the file, the message or the commit does not restore secrecy. Clones, caches, forks and automated scanners copy within minutes.

Treat an exposed access credential as compromised, even in a private place. Judge urgency by what it can do, who could reach it and what delay costs. With authority over it, revoke or restrict it at once if it is being misused. If it is public or high-impact, do the same, waiting only minutes and only for a replacement about to go live. Otherwise, if an outage now would do more harm, replace it and revoke it within a short, fixed window. Without authority, escalate immediately. Do not log in with it to see what it opens unless that check is authorized.

**Before acting, ask what the secret protects.** The right order differs, and one case can destroy data.

| Secret | Do first |
| --- | --- |
| API key, password, access token: public, actively misused or high-impact | revoke or restrict immediately and accept the outage, then deploy a replacement. With no misuse seen and a replacement minutes away, swap first, then revoke at once |
| The same, limited exposure and limited power | create a replacement, deploy it, revoke the old one within a stated window |
| Token-signing key | anyone holding it can mint any user, so publish and sign with a new key, remove the old one from the published set at once instead of waiting for tokens to age out, and make every verifier drop its cached copy by restart, cache purge or explicit key denial. Until each verifier refuses a token signed with the old key, the exposure is open. Tokens signed with the old key stop working, so users may have to sign in again. Also revoke sessions and refresh tokens obtained with forged tokens |
| Shared signing secret | anyone holding it can sign too. Never publish it: deliver a new value to every signer and verifier, then have each refuse the old one at once. Until all do, the exposure is open. Users may have to sign in again. Also revoke sessions and refresh tokens obtained with forged tokens |
| Data encryption key | restrict access to the ciphertext and to the place the key leaked, and keep the old key. Encrypt new data under a new key, re-encrypt the old data, verify, and only then retire the old key. Destroying it first loses the data. Re-encryption does not protect ciphertext someone already copied, so if both may have been taken, treat the data as disclosed |
| Private key of a certificate | issue a new pair, install it everywhere in place of the old and revoke the old certificate. Not every client checks revocation, so report the exposure as open to those clients until the old certificate expires |
| Key shared with a partner | have the owner tell the partner at once. An overlap in which both work is for limited exposure only |

If nobody can say what uses it, check recent use at the provider. For an administrator credential exposed publicly, brief breakage usually costs less than waiting. Put that trade to the owner in one sentence. If the person asking lacks the authority to revoke, prepare the replacement and escalate at once.

**The sequence.**

1. Establish what it opens and where it is exposed, enough to pick a row. Do not let the full history delay containment.
2. Contain it as in the table. If the provider allows, narrow its permissions or source addresses while the replacement rolls out.
3. Preserve provider and access logs before retention removes them. Establish since when it was exposed and who could see it, and look from that time, not from discovery.
4. Look for persistence. A misused key may have created other keys, users, forwarding rules or running jobs. Revoking the original leaves those.
5. Tell the owner. If personal or customer data was reachable, whoever handles legal duties needs to know promptly. Do not judge notification yourself.
6. Remove the value from the visible place, and find how it got there.

**Rewriting repository history** is optional tidying after revocation. It disrupts every clone and leaves copies in forks, build caches and pull request views. It is worth it when the content cannot be revoked, such as personal data, or when policy requires. It needs agreement from the people who share the branch.

**Do not repeat the secret** in the ticket, chat or commit that fixes it. Refer to it by its key ID or last characters.

**"It was a private repository"** does not by itself establish safety. Assess urgency from the credential's power, who could access it (contractors, laptops, integrations, build logs) and the consequences of delay.

**A test value** needs no rotation if you confirm it opens nothing. Names mislead. Establish whether the value is live through the issuer's inventory, an authorized administrator or an approved credential-management interface. Do not authenticate with a discovered credential unless that specific check is authorized.

**Prevent the next one** at the point it happened: a scan before commit and on the server, plus push blocking if available. Scanners recognize formats and miss plain passwords.

**Verify** revocation through the issuer's control plane or an explicitly authorized test, and confirm that each dependent works with the replacement. Before an encryption key is destroyed, confirm by key identifier or a full pass that nothing retained, backups included, still needs it. Then disable it, with approval, and have an authorized job decrypt samples from every storage location, including a restored backup, reporting success without displaying the values.
