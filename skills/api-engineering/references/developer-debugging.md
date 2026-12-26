# How can callers find out why their integration fails?

Add these in the order support load justifies, for outside callers above all.

**A request ID on every response,** errors included, so a report can name one exchange. It identifies a call for tracing and does nothing to prevent a repeat.

**A request log the caller can read:** time, operation, status, error code, duration and request ID, limited to that caller's own traffic. Redact credentials, tokens and personal data before the entry is stored, since a log that shows bodies becomes a second copy of everything sensitive. Say how long entries are kept. Access rules and retention need their own owner.

**For pushed events,** a delivery log showing each attempt, the response received and a way to resend.

**Summaries** for both sides: most used operations, most common errors per caller, and accepted parameters that nobody sends or that are sent misspelled. For you this shows where the contract is misread. Do not remove a parameter on an aggregate alone, because one rare caller may depend on it.

**A sandbox** where calls behave like production without its consequences. It must not be able to move money, send messages to real people or read production data. Give it a way to force the hard cases: a timeout after commit, a rate-limit rejection, a declined payment, a duplicated or reordered event. State where it differs from production, such as limits or delays, or callers will test against behavior they will not get.

**A way to try one call** from the documentation helps a newcomer. If it uses live credentials, mark that plainly and do not let it run destructive operations by default.

Verify by taking a recent support question and answering it using only what the caller can see.
