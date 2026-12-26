# Limiting credential stuffing, guessing, scraping and costly requests

Ask what a new identity costs the attacker. If the answer is one changed header, there is no limit.

**Client address.** The forwarding header is a list that proxies usually append to, and the client can start it with anything. Confirm what each of your hops does with it. Walk from the right, skipping only proxies you operate or have deliberately put in front of the service, such as your CDN's published address ranges, and take the first address outside that list. Keep the list current, and refuse connections that bypass those proxies. Treat the leftmost value as untrusted unless the verified ingress configuration removes incoming copies and constructs the chain itself. Where the service can still be reached around the proxy and you cannot refuse it, ignore the header on those connections. Mobile carriers and offices put thousands of people behind one address, while an IPv6 user controls a whole block, so group IPv6 by prefix and avoid tight limits on address alone.

**Login.** One key is not enough:

| Key | Stops | Misses or harms |
| --- | --- | --- |
| Source address | one machine guessing widely | a botnet, and offices sharing an address |
| Targeted account | many machines guessing one account | anyone can lock the victim out if it hard-locks |
| Whole service | one common password tried across all accounts | too blunt to block, so use it to alert and add friction |

Credential stuffing replays password pairs leaked elsewhere, and password spraying tries one common password on many accounts, so both slip under a per-account count. Screen new passwords against known leaks and offer a second factor.

Combine them. When the account limit is hit, slow down or add a challenge for unknown devices while a device that signed in before continues. A hard lock is justified where the owner accepts the denial-of-service risk, for example a policy requirement with staffed unlocking. Count failures for unknown accounts the same way, or the limiter reveals which accounts exist.

**Short codes.** Six digits with five attempts gives a one in 200,000 chance per code. A thousand permitted reissues raises that to about one in 200. So limit attempts per code, issues per account and issues per destination. Sending also costs money: message fraud sends codes to premium numbers, so limit by destination region and watch the ratio of codes sent to codes used.

**Authenticated abuse.** Key on the account, tenant or key. If accounts are free, limits per account are evaded by making more, so limit creation or tie allowances to something costly such as a verified contact or payment method. Charge by cost and not by count when one search can cost a thousand times another. For guessable business codes, make the code long enough and limit failed redemptions.

**Counting correctly.** Increment and read atomically across instances. Ten servers with separate counters allow ten times the limit, acceptable only if chosen. A fixed window permits double the rate across its boundary. Check the limit before the expensive work: a limiter after the password hash does not save the cost of hashing. Expire idle counters, since attacker-chosen keys otherwise fill memory.

**Introducing a limit on live traffic.** Record what would have been refused, look at legitimate heavy users, then enforce. Skip the observation when guessing is happening now.

**Seeing it happen.** Record how long each request and background job takes, or a denial of service looks like ordinary slowness. Treat its forms separately: a pattern that makes a regular expression backtrack for seconds, a legitimate feature asked to do enormous work, and sheer distributed volume, which needs help upstream of the application.

Watch refusals too: a run of 403s can be probing, and failed sign-ins from a partner can mean a stolen token. Alert on departure from a baseline.

**Your own campaigns** can do what an attacker does. Uncapped promo codes, mass mail with deep links and launches need caps, a warning from marketing and, for a planned surge, a static or cached landing page.

**When not to add one.** On a cheap, authenticated internal call whose total concurrency and retries are already bounded, a limiter may only add a new way to fail.

**Verify** in a test environment with test accounts, since these attempts can lock out or block real users, by rotating a forged forwarding header past the threshold and confirming refusal continues. Guess one account from many addresses and confirm the account limit acts while the real user on a known device signs in. Fire parallel requests at the limit and count how many passed.
