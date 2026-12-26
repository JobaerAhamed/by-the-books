# Inviting outside testers: disclosure policy, bounty or penetration test

These find different things, and none replaces fixing what is already known. If the team has a list of open holes, or cannot triage a report within days, work on that first.

| Option | Fits | Costs and limits |
| --- | --- | --- |
| Disclosure channel and policy | every product with outside users | little: someone must read and answer it |
| Penetration test | before a launch, after a large change to sign-in or tenancy, or when a customer or contract requires it | a fee, and a snapshot of what was in scope during those days |
| Bug bounty | a team that already fixes reports quickly and wants continuing attention | steady triage work, many duplicate or low-value reports, payouts |

**Get written authorization before anyone tests.** It names the systems, the dates, the allowed techniques, a contact and a stop condition, and is signed by someone entitled to give it. Hosting providers and third-party services may need their own permission or forbid certain tests. Without this the work may be unlawful and can take down production.

**A disclosure policy** states where to send a report (commonly also published at `/.well-known/security.txt`), what is in scope, what testers must not do (reading others' data, disrupting service, social engineering), when to expect an answer and that good-faith research will not be pursued. The legal owner approves that last promise.

**Preparing a penetration test.**

- Give testers accounts for each role in two separate tenants. Cross-tenant and role flaws are what scanners miss and what needs a person.
- Provide the source and a description of the flows that matter, so that days are not spent rediscovering them.
- Prefer a production-like environment with invented data. If production is the target, agree on rate, hours and backups.
- Name the business rules to attack: money, quotas, approvals.
- Require for each finding the steps to reproduce, the impact here, and a retest after the fix.

**Starting a bounty.** Begin invitation-only with a narrow scope, set payout bands before the first report, and widen once response times hold.

**Reading the result.** A clean report says those testers found nothing in that scope in that time. It is not proof of safety, and later changes are untested. Fix each finding as a class, and add the check to the pipeline where it can be automated.

Whether to spend money on this is the owner's decision. Say what each option would and would not have found for the threat they care about.

**Verify** the channel by sending a test report from outside and timing the answer. After a test, replay each finding against the deployed fix and remove the testers' accounts, keys and planted data.
