# The output is wrong and everyone proposes a different fix

Better prompt, vector store, fine-tune and bigger model each repair a different fault. Applying one to another's fault costs weeks and can seem to help on a few examples.

**Find the first broken stage.** Take one failing input and walk forward: raw input, retrieved material, rendered prompt, model response, parsed value, tool effects, final display. Stop at the first stage whose output a careful person would call wrong. A good model answer cut off by a parser and a bad answer caused by an empty context look identical on screen.

Before tuning temperature or other sampling settings, confirm in the provider's current documentation that this model honours them. Some reject the setting, and some accept it and silently ignore it, so a change that does nothing looks as if it worked. Where they are honoured, a high temperature scatters an extraction task, and a very low one flattens drafts.

**Then run the substitution test.** Change one thing at a time, running each several times. First paste the ideal context by hand and keep the current instruction. Only if it still fails, also rewrite the instruction as plainly as possible.

- It now works with the context alone: the fault is supplying facts.
- It works only once the instruction is rewritten: the fault is the prompt.
- The substance is right but style, format or behaviour stays off: the fault is form.
- It fails with ideal context and instruction: suspect capability, or an impossible or contradictory expectation.

Repeat for 20 to 50 failures and count causes. A failure can have two. Fix the earliest, then recount, because repairing retrieval often removes failures that looked like bad reasoning. If two people familiar with the task label the same case differently, the requirement is unclear, and that is the thing to settle.

| Dominant cause | First remedy | What usually fails |
| --- | --- | --- |
| Instruction | State the task, resolve conflicts, add examples of the hard boundary | A longer list of warnings |
| Missing, private or recent fact | Supply it per request by retrieval, query or tool | More wording or tuning: both make guesses more fluent |
| Shape consumed by code | Schema constraint, then validation in code | "Return only JSON" in capitals |
| Style or behaviour | Curated examples, then tuning if it persists | Retrieval |
| Several jobs in one call | Split into steps with checkable outputs | One larger prompt |
| Capability | Stronger model, a tool for the hard part, or narrower scope | Tuning a weak model to reason |

**Capability options before giving up.** Give arithmetic, dates, sorting and lookups to code. If answers can be checked automatically, generate several and keep one that passes: a verifier turns extra computation into quality. Without a verifier, majority voting (self-consistency) helps only when errors scatter. If the model makes the same mistake each time, voting confirms it. Rare languages and specialist domains may be weak in every size of the same model, so test them as their own slice.

**When to reorder.** If a hard limit (offline device, tight latency, data that may not leave) rules out the prompted model anyway, begin with candidates that fit the limit and measure the gap. If one severe failure matters more than the common ones, fix that first even though it is not dominant. If the trouble began at a known moment, look at what changed then before labelling fifty cases.

With no access to intermediate stages, and where you may change code, add the smallest probe that shows the rendered prompt for a synthetic input. Do not infer the cause from the final text.

**Verify.** Predict before the change which labelled cases it should fix and which it should not touch. If the untouched group improves equally, the diagnosis is wrong or the measurement is noise.
