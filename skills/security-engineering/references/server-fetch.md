# SSRF: the server fetches an address a user supplied

Typical features: import from URL, link previews, webhook destinations, PDF rendering, feed readers. The server sits where the user does not: beside internal services and the cloud metadata address that can hand out credentials.

**Best option: remove the choice.** If the destinations are known, store an identifier and build the address in code, or allow exact hosts. For an avatar, letting the browser upload the file may remove the server fetch entirely.

**If the destination is open:**

1. Parse once with a standard parser and use the parsed result for both checking and connecting. Two parsers disagreeing on `http://good.test@10.0.0.1/` is the classic bypass.
2. Allow only web schemes, and only expected ports unless users need others.
3. Resolve the name and check every returned address with the platform's address library: accept only globally routable unicast addresses and refuse everything else: private, loopback, link-local, shared (100.64.0.0/10), multicast, unspecified and reserved ranges, for IPv6 and for IPv4 embedded in or translated through IPv6. Test the library's predicates against each range, since several omit the shared one. Also deny public addresses that reach internal services, whether yours or the cloud platform's, such as 168.63.129.16 on one large cloud. String checks miss decimal and shortened forms.
4. Connect to the address you checked, keeping the original name for TLS and the host header. Otherwise an attacker's name server returns a public address for the check and an internal one a second later.
5. Turn off automatic redirects, or repeat every step at each hop, with a small maximum.
6. Limit connect time, total time and bytes after decompression. Do not trust the declared length.
7. Send no ambient internal credentials or cookies. Strip authorization and other sensitive headers on every cross-origin redirect, including a change of scheme or port, since client libraries often compare only the host. Refuse HTTPS downgrades. Supply destination credentials only under an explicit policy for that origin.

**Better enforced outside the code.** Route these fetches through a separate worker or an egress proxy with no path to internal networks. That survives a mistake in step 3 and covers libraries whose connections you do not control. Browsers and document renderers load images, styles and frames by themselves, so checking only the first URL is not enough. Give them the restricted network, and disable script and local file access if unneeded.

**What to return.** Do not echo the raw response, detailed connection errors or timing. "Connection refused" versus "timed out" lets the feature be used as a port scanner. Validate the content as the type expected and store it under a generated name.

**Stored destinations.** Check a webhook address when it is saved, for early feedback, and again at each delivery, since names can be repointed.

**When internal targets are legitimate.** A self-hosted monitor or an on-premises connector exists to reach private addresses. Blocking private ranges breaks the product. Let the installation's administrator, not each user, define permitted networks. Keep metadata and loopback denied. Restrict who may create targets, and treat results as sensitive. In a multi-tenant hosted version of the same product, run an agent inside the customer's network instead of loosening the central one.

**Verify** in a test environment with stand-in internal targets, by fetching: a public address that redirects to an internal one, a name with both a public and a private record, an IPv6 form of loopback, a body larger than the limit and a slow trickle. All must fail quickly, and with the same outward message. Watch actual connections from the worker, because a test on the validator alone misses the second lookup.
