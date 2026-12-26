# Designing errors that callers can act on

Use the project's error format if there is one, including its field names and media type. A second shape forces callers to handle both.

**Every error answers four questions.** What happened, as a stable code. Whether it is worth trying again. Whether the request may have taken effect. What to change, in text for a person.

**Codes.** Without one, callers match on message text, and correcting a typo breaks them. Create a separate code when a caller would act differently: `card_expired` asks for another card, `card_declined` may not. Do not mint one per internal cause, since each is contract. Tell clients how to treat an unknown code, normally by its broad class, so that adding one is safe. Splitting or renaming a code already in use is a break. Add detail beside it.

**All input problems at once.** Report every invalid field with its path and own code. One at a time makes a form of six mistakes take six submissions. Skip checks that depend on a value already invalid, or the list fills with noise.

**Be truthful about the kind of failure.**

- **An outage is not an absence.** A photo store times out, the lookup returns "not found", and a cleanup job deletes every image whose record is "gone". Report a dependency failure as a server failure. Return "not found" only when the authority said so.
- **A failure is not a success with an error inside.** If the protocol has an outcome status, generic clients, caches and monitors read it. Two fair exceptions are fetching an operation that failed, and per-item results in a batch. Some query protocols put errors in the body by design. Follow them.
- **The caller's fault is not the server's.** Bad input reported as a server error gets retried and wakes someone up. A server bug reported as bad input is never investigated.
- **State unknown is worth saying.** After an ambiguous payment call, "outcome unknown, check operation 71" beats a generic error.

**Distinguish the refusals.** Not signed in, not permitted, wrong state for this action, stale version, over limit, and overloaded all need different responses from the caller. Collapsing them into one code makes clients retry what can never work.

**What not to reveal.** Send internal detail such as queries, stack traces and host names to logs, with a reference ID in the response. Whether to admit that a record exists to someone without access is a security decision. Raise it, and apply the answer consistently in status, code and text. Internal callers may get more detail, if the public edge removes it.

**Localized text** belongs to the message, never the code. Give parameters such as a limit value as separate fields, so clients can build their own wording.

**Changing errors in a live API.** Turning a wrong success into a proper error breaks callers who believed it, even though it is right. Turning one error into another breaks handling. Check who depends on it and introduce the code beside the old text first.

**When less is enough.** A private endpoint with one caller in the same repository can use the language's normal errors, provided retry and unknown outcomes stay distinguishable.

Verify by sending two invalid fields and getting both back. In a test environment, stop a dependency and confirm the answer does not say "not found". Trigger each refusal and check that a client can choose its next step from the code alone. Search the response for internal names.
