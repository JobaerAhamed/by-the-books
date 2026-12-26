# What should we log about each model call?

Prompts and tool arguments gather whatever the product touches: customer documents, health details, access tokens, pasted passwords. Full capture makes debugging easy and creates a second, often less protected, copy of the most sensitive data. Decide what question a record must answer before deciding its contents.

**Default record: approved fields, listed by name**

| Purpose | Fields |
| --- | --- |
| Tie steps together | Request, conversation and step identifiers, parent step |
| Explain which version answered | Requested and returned model, settings, prompt, tool and grader versions, flags |
| Locate context faults | Document identifiers and versions, ranks, counts, truncation |
| Explain actions | Tool name, validated target reference, approval, outcome, error class |
| Cost and speed | Token classes, retries, reused input, time to first token, total |
| Quality | Check results, scores with grader version, user signals |

Even identifiers can be personal or secret-bearing, so use the project's approved form. Build from an allowed list instead of trying to delete bad patterns from everything: a pattern filter misses names, free-form addresses and unfamiliar token formats.

**When content is justified,** state the debugging or evaluation purpose, get the required approval or consent, sample instead of capturing everything, restrict access, set automatic deletion, and redact before the data leaves the process. Keep it in a separate store linked by identifier, not in ordinary logs or metric labels. Check that customer deletion requests reach it. "We might need it" does not define a retention period.

If policy forbids content, do not work around it with encryption, truncation or a "temporary" debug flag. Those are still stored content. Use versions, reason codes, synthetic reproductions and permitted live review.

**Places content escapes**

- A tracing library or model framework that captures requests by default.
- Exception messages that contain the failed payload, and local variables in crash reports.
- Tool results appended to span attributes.
- Evaluation platforms, grader requests, caches, failed-message queues and analytics events.
- The provider's own retention, governed by settings and contract and not by your logger.

Disable content capture at the source where possible. Filtering in a downstream dashboard leaves earlier copies.

**Replay without hoarding.** Often the prompt version, document versions and stable input reference are enough to rebuild a request from the system of record under its access rules. State the limits: documents may have changed or been deleted, and a model may not repeat its output. For consequential decisions, a required audit record may need the exact input and output. Follow that rule using the approved system of record, not the debug log.

**Keep it usable.** Record the planned effect and the actual outcome separately, so "requested", "approved" and "completed" are not confused. Keep errors and rare risky actions at a higher sampling rate, and record that rate so counts can be corrected. Audit records of consequential actions should not be sampled away.

**When fuller logs are fine.** A test may print the entire rendered prompt when every part of it is synthetic, including retrieved material, history and tool results. Keep the switch out of production, or, where policy allows content at all, make it time-limited, authorized and itself recorded.

**Verify.** In a test environment, put a unique fake credential and fake personal detail in the user message, a retrieved document, a tool argument, a tool result and an exception. Exercise success, failure and retry. Search each destination, including traces, crash reports, analytics, evaluation tools and queues. Find none of them outside an approved content store. Then confirm that the remaining record can still tell a wrong-document failure from a rejected tool call.
