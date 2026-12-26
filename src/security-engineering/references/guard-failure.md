# What a protective check does when its dependency is down

Decide this for each guard before the outage. An unhandled path decides for you, usually in a catch block that logs and continues.

| Guard | Default when it errors or times out | Reverses when |
| --- | --- | --- |
| Identity or permission lookup | reject | a recent decision is still inside a stated cache lifetime |
| Limiter on login, reset codes or other guessing | reject new attempts or require an independent challenge, leaving existing sessions alone | a conservative in-process count is acceptable if its total across instances, restarts and routing stays within the accepted risk |
| Limiter on an ordinary, non-sensitive read | admit, recorded as a choice | the work behind it is expensive enough to take the system down |
| Revocation list | reuse the last copy up to a stated age | age exceeded: reject the sensitive operations |
| File or content scanner | hold as pending | content is visible only to its uploader |
| Fraud or risk score | hold or send to review above an amount the owner sets | small, reversible amounts the business agreed to absorb |
| Audit record | reject actions that must be provable | the event can be stored durably elsewhere first |

**When outright rejection costs too much.** Shorten the dependency before reversing the direction.

- Verify locally: signed tokens need no call.
- Ship policy to each service, so that evaluation continues on the last good copy.
- Cache positive decisions for a short time, keyed by every input to the decision, such as tenant, subject, action, object and authentication strength. A cached allow outlives a revocation by its lifetime. Give refunds, role changes and payouts a shorter time or none.
- Separate operations. Browsing a public catalog need not call the permission service at all.

Do not cache a timeout as a denial or an allow. A brief failure would then last the whole cache lifetime.

**Emergencies.** In some systems refusal harms people: a clinician who cannot open a record, an operator who cannot stop a machine. The answer is a designed emergency path and not a general fail-open: named people, narrow actions, a reason entered, an expiry, an alert and later review. It must not depend on the service that failed. The risk owner approves it.

**Ambiguity counts as failure.** Treat an empty reply, an unknown role, a malformed policy, a missing tenant and a success status with an unreadable body the way you treat a timeout. Check the client library's own default, since some return "allowed" when no rule matches. Unknown feature flags guarding access should mean closed.

**Reading the code.** For each guard follow four paths: returns false, throws, times out, never resolves. In asynchronous code look for a promise that nobody awaits. The check then runs after the action. Look also for an outer handler that turns a rejected check into a retry on a different route.

**Give the caller a different answer.** "Could not check" is a temporary unavailability and "checked and refused" is a denial. Reporting both as a denial makes clients drop valid credentials and sends people to the wrong fix.

**Verify** in a test environment by stopping the dependency, then making it hang, then making it return nonsense, and asserting the documented direction each time. A hang matters most: it often bypasses error handling and exhausts the request pool. Then restore it and confirm normal decisions resume.
