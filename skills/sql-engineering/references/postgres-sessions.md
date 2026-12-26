# PostgreSQL: what happens to session state behind a transaction-mode pooler?

In transaction pooling a client cannot count on keeping the same server session from one transaction to the next, so put everything a request needs inside the transaction. Session settings, session advisory locks and listeners are not discarded for you: they can stay on a backend and affect the next borrower, possibly another tenant, unless the pooler explicitly resets them.

## What to do with each kind of state

| State | Behind the pooler |
| --- | --- |
| Per-request setting such as a tenant ID | `SET LOCAL`, or `set_config(name, value, true)`, inside the transaction |
| Mutual exclusion | `pg_advisory_xact_lock`, released at commit or rollback |
| `LISTEN`, session advisory locks, session-long temporary tables | A dedicated connection that bypasses transaction pooling |
| Prepared statements, temporary tables | Support depends on the pooler version and settings. Check the one in use |

A plain `SET`, or `set_config` with the local flag off, persists on the session. A session advisory lock can stay held after the client has moved on, and the unlock can reach a different backend. Session locks also stack: taking one twice needs two unlocks, so one unlock in a cleanup path leaves it held.

## A trap when reading the setting

`current_setting('app.tenant', true)` returns null on a session where the setting was never made. Once any transaction on that session has used `SET LOCAL` on it, later transactions read an empty string. A policy or query written as "null means no tenant" then behaves differently on a fresh and a reused connection. Write `nullif(current_setting('app.tenant', true), '')` and make the missing case deny.

```sql
BEGIN;
SELECT set_config('app.tenant', $1, true);
SELECT * FROM invoice;  -- policy reads nullif(current_setting('app.tenant', true), '')
COMMIT;
```

## What this does not protect against

`SET LOCAL` guards against leakage between borrowers only. Where users or a model can write the SQL, a `set_config` or `SET` inside their statement changes the tenant and reads another's rows. Give each tenant or reader a database login that the policy checks, or keep such SQL off the connection. A superuser bypasses row level security, and so does the table owner unless the table forces it, so the application's login must be neither.

## Existing code

Search for `SET ` and `set_config(`, `pg_advisory_lock`, `LISTEN` and `CREATE TEMP` before moving a service behind a transaction pooler. Switch each to the transaction-scoped form or give it its own direct connection, and only then change the pool mode. A framework that sets the time zone or search path at connect time needs the same check.

`DISCARD ALL` clears session state, including advisory locks. It is a reset a session pooler can run between clients, not something a transaction-mode client can rely on.

**Verify.** In a test environment with a pool of one server connection, let one client set state and take a lock in a transaction, then finish. A second client must not see the setting, and `pg_locks` must show no advisory lock still held. Do not test the lock by taking it again through the same server connection: advisory locks are re-entrant, so a leaked one would be granted. Try from a separate direct connection.
