# What to call this, or a name that misleads

A name is read far more often than it is chosen, and a vague one lets two different things pass for one. A payroll field called `rate` leaves every reader to ask whether it is per hour or per day. `hourlyRate` and `dailyRate` answer that wherever they appear, and the wrong one stands out in a formula.

**Say what the value is in the terms of the problem.** `unpaidInvoices` beats `list2`; `retryDelayMs` carries the unit that `delay` leaves to guesswork. Vague words such as `data`, `info`, `result`, `count` or `handle` are fine when nothing else could be meant, and a warning when two candidates exist.

| Case | Choose |
| --- | --- |
| Boolean | A predicate whose true case is obvious: `isExpired`, `hasConsent`. Avoid negatives that need a double negation to read |
| Two ids, amounts or units of the same primitive type | Names that carry the difference, and distinct types where the language allows, since a type rejects a swap and a name only hints at it |
| One concept | One word for it everywhere. Do not alternate `client`, `customer` and `account` for the same record |
| Two concepts | Two words, even if the values look alike |
| Loop index or short closure argument | A short name is fine; the declaration is on screen |
| Field, export or module-level value | A longer name, because readers meet it far from its definition |
| Function | What it achieves, including effects. A `validate` that also saves is named wrongly |

Length is a poor test on its own; how far the reader is from the declaration matters more than the count.

**Rename when you understand more.** First names are rarely right, and a better one costs little inside private code.

**Difficulty naming is evidence.** When no precise name fits, the thing often has two jobs or an unclear one. Split it or decide what it is before settling for `processStuff`.

**Project vocabulary wins.** Use the words the domain experts, the schema and the surrounding code already use, even where you would have picked others. If an existing word is wrong, renaming it is its own change.

**Renaming is not always free.** Serialized fields, database columns, configuration keys, log fields that alerts match, and reflected or exported symbols are contracts. Search for the string as well as the symbol, keep the external name through a mapping if consumers exist, and leave renames out of a behavior fix.

Verify by reading each call site without opening the definition: the unit, the direction and the truth of a condition should be clear. Then search for the old name, including in strings.
