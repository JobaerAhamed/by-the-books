# Where to validate, and when inner code may stop checking

**Convert at the edge.** Turn outside data into a stricter internal form once: raw text into a date, an optional field into a value with its default applied, a string into one of the known statuses. Return the converted value and pass that inward. A function that only answers "valid?" leaves the raw value in circulation, so the next function cannot know whether anyone asked.

Inner code can then skip re-checking, under a condition that needs proof: **every path in goes through the converter.** List the entry points before deleting an inner check. The web handler is the obvious one. The nightly job, queue consumer, admin script, import tool and tests that call the inner function directly are the ones that get missed. Where they bypass the edge, route them through the same converter first.

| Situation | Check where |
| --- | --- |
| Same process, same trust, converted type | At the edge. Inner functions rely on the type |
| Internal precondition a type cannot express | An assertion in the inner function, as documentation that fails loudly |
| Crossing into another privilege, tenant or service | Again on the receiving side. An earlier check by another party is a claim |
| Fact that can change: permission, balance, stock, file exists | At the moment of use, atomically with the action |
| Data read back from storage | Convert on read when older versions, other writers or manual edits could have stored something else |
| Rule guarding irreversible harm | Repeat it close to the action, even if redundant |

So "validate once" is about one trust zone and about shape. Format checked at the edge remains true. "This user may edit this document" does not, and "the name is free" was only true when asked. For those let the final operation decide, for example a unique constraint or a conditional update, and translate its refusal.

**What to reject, repair or pass on**

- Reject what cannot be interpreted, naming the field and the accepted form. Report all problems of a form together when a person must fix them.
- Normalize only where the field's meaning says two forms are equal. Trimming a search term is harmless. Trimming a password, lowercasing a case-sensitive id or guessing between day-first and month-first dates changes what was said.
- For an unknown value from a newer partner version, decide by consequence. Preserving an unrecognized field while forwarding is often right. Acting on an unrecognized status as if it were a known one is not.
- Distinguish missing, null, empty and zero before applying defaults. `quantity || 1` turns an explicit zero into one.
- Bound size and nesting before parsing, not after.

**Batches need a stated policy.** All or nothing, or accept good rows and report bad ones with their positions. Silently skipping is the option to avoid. The sender needs to know which rows count as delivered before retrying.

**Configuration is input too.** Read and convert it at startup, so that a bad value stops the program at deployment instead of at the first use on a Sunday. Keep it in version control, review it like code and test it with the build that reads it: a bad setting can cause as large an outage as a bad commit.

**In a language with weak types,** the converter can return a wrapped record that is only built there, or by convention live in one module that nothing else bypasses. A name such as `ParsedOrder` helps a reader but proves nothing, so back it with a test per entry point.

What to allow for security purposes, and how to encode output, is a stricter topic with its own review. Conversion at the edge does not replace it.

Verify by sending one malformed value through each entry point, not just the main one, and confirming the same rejection. Then search for constructions of the internal type outside the converter.
