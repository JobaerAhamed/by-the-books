# Several services use one database

"They share a database" describes arrangements with very different costs. Establish which one is present from connection settings, roles and queries before recommending anything.

| Arrangement | What is coupled |
| --- | --- |
| Several copies of one service on one store | Nothing new. This is normal |
| Separate schemas and credentials on one server | Capacity, outages, maintenance windows and engine version |
| Same schema, one writer per table, others read | Those, plus each table change can break readers |
| Same tables written by several services | Those, plus rules enforced in several places |

Independently released services on isolated schemas are not a distributed monolith. They can deploy and scale their own processes separately, within the limits of the shared server. Do not recommend merging them, or buying a server each, on principle.

## When isolated schemas on one server stop being enough

- One service's queries measurably slow another, and quotas or query limits have not contained it.
- One needs an availability or recovery target the server cannot give it.
- Access or residency rules require physical separation.
- A different kind of store is needed for a stated query or volume.
- Total connections approach the limit.

The last one often surprises people after a split. An application with one pool of 200 becomes ten services with five copies each and 20 connections per copy, which is 1,000. Give each service a quota and count the maximum number of copies, including both versions during a rollout.

## When a shared schema should end

Once several services read the same tables, the schema is an interface that was never designed or agreed. Readers depend on column names, on nullability and on the meaning of status values, so the owner cannot tell which changes are safe. End it when table changes regularly need coordination or a foreign reader breaks. It can stay when one team owns all the services, the change rate is low, or it is a recorded stage of a migration.

A middle step works well: the owner publishes views for outside readers and withdraws direct table access. Internal columns become free to change, and the list of view users is the list of dependencies.

## Before separating the data

List what the database does for free today, and what replaces it:

- **Foreign keys across the line.** Records can now refer to something deleted. Decide who detects that, or keep deleted records as retired instead of removing them.
- **Transactions across the line.** Each becomes a process with intermediate states. If several important ones cross it, the line is in the wrong place.
- **Joins and reports.** Each needs a call, a copy or a combined read store.
- **One consistent backup.** Two stores restored to different moments disagree with each other. Plan a reconciliation.

Separate logically before physically: group tables by owner, remove cross-owner queries, enforce with credentials, and leave the server move for last. Most of the value arrives at the credentials step, and stopping there is legitimate.

Under a rule such as "one cluster, no new stores", isolated schemas with separate credentials and resource limits may be the finished design. State plainly that a cluster outage still stops everything.

Verify by reading the grants of each service's role. In a test environment with the same grants, attempt with each test credential to read and write another's tables, and use production credentials only if the owner runs or approves the check. Then rename an internal column in a test environment and see which services fail. The list should contain its owner and no others.
