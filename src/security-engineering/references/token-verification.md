# A service accepts a signed token someone else issued

Use a maintained library, then check that these decisions were actually configured. Several libraries verify the signature and leave the rest to you.

| Check | Mistake it prevents |
| --- | --- |
| Algorithm fixed in server configuration | the token selects "none", or selects a shared-key algorithm so your public key becomes the forging key |
| Key found only among keys of the configured issuer | the token's header points to a key or URL the attacker supplied |
| Issuer equals the expected string | a token from another tenant or environment on the same platform |
| Audience contains this service | a token a user gave to a low-trust service is replayed here |
| Expiry required, and not-before if present | leaked tokens live forever |
| Token kind | an identity assertion meant for a login client is used as an access grant |

Allow clock tolerance of around a minute at most and count it in the exposure window. A large tolerance chosen to hide a broken clock extends every stolen token.

**Key rotation.** Cache the issuer's published keys with a maximum age, commonly minutes to a few hours, and replace the whole set on refresh so that a withdrawn key stops being trusted. Also refetch once on an unknown key ID, with a minimum interval so that random key IDs cannot turn each request into an outbound call. If the refetch fails, continue with cached keys for a bounded time and reject unknown ones. Pinning a single key in configuration is simpler and turns the issuer's next routine rotation into your outage.

**A user or the client itself?** A client acting as itself (client credentials) also gets a token with a subject. Where a user is required, tell the two apart by what the issuer documents for that purpose, such as a grant-type claim. A subject equal to the client ID is a common sign, not proof. Refuse a token you cannot classify. Otherwise a client whose ID matches a user's subject is treated as that user.

**Claims are facts at issue time.** Use them for identity. Read volatile facts such as suspension, plan or balance from the source of truth when the decision matters. Claims are readable by anyone holding the token, so keep confidential data out.

**Which claim is the user.** Key accounts on issuer plus subject. Email addresses change hands and some issuers let users set unverified ones. The sequence to prevent: a victim has a local account for an address, an attacker registers that address at a lax provider, signs in through it, and your code links the two by email. A matching email, even a verified one, is not enough to link, since addresses are reassigned. Require the user to prove control of the existing account.

**Many tenants, many issuers.** Choose the issuer from the tenant being accessed, then verify against it. Trusting any configured issuer for any tenant lets the administrator of one customer mint users in another.

**Opaque tokens.** If the issuer documents its token as opaque, use its introspection endpoint even if the string happens to decode. The format may change without notice. Check active status in the reply, and audience. The audience is optional in that reply, so if it is missing, establish it another way before accepting the token.

**Gateway already verified.** A service may rely on that if it can prove the request came through the gateway and the gateway removes identity headers sent from outside. Otherwise verify again. Verification is local and cheap.

**Verify** in a test setup with test keys, using a table of bad tokens, each differing from a good one by a single property: altered payload, wrong audience, wrong issuer, expired, unsigned, signed with a shared-key algorithm using the public key text, identity assertion in place of access token. Each must fail, and the good one must pass.
