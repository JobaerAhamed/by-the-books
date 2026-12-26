# Mass assignment: a request body or response is mapped to a stored object

**The failure.** `user.update(body)` lets the client send `{"timezone":"UTC","role":"admin","tenant_id":7}`. Nothing looks wrong in the interface, which never sends those fields. The reverse direction leaks: serializing the stored object publishes a column someone adds next year.

**Input.** Decode into an explicit shape that names the fields this caller may set in this operation. Role, owner, tenant, price, balance and verified flags come from server state. Prefer an allowlist to a blocklist of dangerous names, because the next sensitive column will not be on the blocklist.

- The same record may need several shapes. A user edits a display name, and an administrator edits a role through an operation that checks the administrator's permission. "Clients can never set role" is wrong when setting it is the feature.
- Check nested objects too. An allowed `address` object bound whole can carry `address.user_id`.
- An allowed field can carry a harmful value. Reject a negative quantity, a price in the wrong currency, a status transition this caller may not make.
- Partial updates must tell "absent" from "null" and "zero", or a client that omits a field clears it.

**Unknown fields.** Follow the API's existing contract. Rejecting reveals typos and probing but breaks clients that send extras. Ignoring is compatible. Both are safe provided the field never reaches the model. Changing a live endpoint from ignoring to rejecting is a breaking change.

**Bound the decoder.** Cap body size, nesting depth and collection length before building objects. A small deeply nested document can exhaust a recursive parser. Refuse trailing data and duplicate keys where the parser allows: if a gateway reads the first `amount` and the service reads the last, the check and the action see different requests.

**Generic merging.** Copying arbitrary keys into a plain object can alter shared behavior in languages where keys such as `__proto__` or `constructor` are special. Copy named fields, or use a map type with no inherited members. Where a query API accepts operator objects, require a scalar: a password field holding `{"$ne": null}` must fail decoding.

**Output.** Serialize from an explicit shape as well, chosen by what this reader may see. Removing a field in the interface does not remove it from the response.

**How often to validate.** Inside one module, validate once at the edge and pass a typed value. When data enters another trust zone, validate again even behind a gateway, since the gateway can be bypassed, misconfigured or ignorant of business rules.

A bulk-import tool used by operators may accept more columns, if the check that makes it operator-only is itself enforced.

**Verify** against test records by sending each privileged field, top level and nested, and asserting the stored record is unchanged. Compare the response keys with the declared output shape, using a stored record that has an extra column.
