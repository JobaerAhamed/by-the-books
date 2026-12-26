# Someone reports a vulnerability, or you find one in live code

Two mistakes are common: fixing only the reported URL, and never asking whether it was already used.

1. **Have the reporter acknowledged** by whoever runs the project's security channel, politely and without promises. Do not discuss details in a public issue.
2. **Reproduce safely.** Use accounts you own, in an environment with production's configuration. Do not open real customers' data to prove the point. If it fails, compare version, configuration and role before dismissing the report. Some reports are misconfiguration, which still matters where it exists. If the flaw is live and serious, contain first and reproduce afterwards.
3. **Judge severity for this system.** Who can reach it, what they gain, how repeatable it is, and what already limits it. A generic score is a starting point. Reading any tenant's invoices with a free account is severe although it is "just" a missing condition.
4. **Contain if the fix will take time.** Unless the flaw is live and serious or being exploited, preserve logs (step 5) first. Disable the route, require a higher role, block a pattern at the edge, with approval from whoever runs the system. A pattern block is temporary: variants pass.
5. **Preserve evidence before it expires or a redeploy removes it.** Extend log retention and copy relevant logs. Then search for past use: one account reading many owners' records, sequential IDs, unusual volume. If logs cannot answer, say "unknown", not "no evidence of misuse".
6. **Fix the class.** Find the cause as a pattern and search for siblings: other handlers that load by raw ID, other statements built from strings, the older API version, the mobile endpoint, the export job. Prefer a shared fix that makes the mistake hard over a tenth local condition. If the shared fix is large, ship the narrow one now and list the rest.
7. **Repair consequences.** With the owner's approval, rotate exposed credentials, end sessions and correct altered records, keeping the evidence of what they were.
8. **Tell the owner early** if personal, payment or customer data may have been reached. Reporting deadlines can be short and start on awareness. Whether to notify is their decision with counsel.

**Working in public.** In an open repository the commit itself discloses the flaw. Prepare the fix privately, using the platform's private advisory process if present. Release and announce together, when the project's maintainer approves. In an internal repository, a plain description helps future readers.

**A regression test that means something** performs the attacker's request with the attacker's identity, fails on the old code and passes on the new. Add the siblings you found.

**Low-quality reports.** Many are scanner output about missing headers. Ask for a concrete impact, answer briefly and move on. A report with a poor tone and a working example is still valid. Do not threaten good-faith reporters. A legal question or a demand for payment goes to the owner.

**Accepting instead of fixing** can be right when exploitation needs access that already grants the same power. Record who accepted it, why, and what change would reopen the question.

**You noticed it while doing something else.** Report it in a sentence with the location and impact. Do not mix an unrequested fix into an unrelated change unless it is already being exploited and you have authority.

**Verify** by replaying the original report and at least one variant, with your own test accounts, against the fixed build and, where authorized, the deployed one. Confirm normal users still succeed, and that older versions still in service were included.
