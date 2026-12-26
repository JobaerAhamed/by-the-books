# What does this change reach beyond the files listed?

Start from each planned edit and follow it outward. The aim is a list of affected parties, each of which becomes a step, a written non-goal or a question for its owner.

| Channel | What to look for | What a name search misses |
| --- | --- | --- |
| Return values and arguments | Callers, and arguments the code mutates in place | Calls through reflection, string-built names, dependency injection, templates |
| Shared state | Globals, caches, environment settings, a row two features write | Another process reading the same key or row |
| Inheritance and generation | Overrides, implementers, generated clients and schemas | Copies generated earlier and committed in another repository |
| Stored form | Rows, files, queued messages, cached or serialized objects | Data written before the change, read after it |
| Outside readers | Reports, exports, webhooks, scripts, scheduled jobs, partner integrations | All of them, unless they live in this repository |
| Observable behaviour (Hyrum's law) | Ordering, error text, timing, rounding, null versus absent | Nothing records the dependence until it breaks |

**Follow it more than one hop.** A caller that has to change its own output is a new edit, with readers of its own.

**Ask what the stored data means after the change, not only who reads it.** Suppose amounts are stored as an integer count of cents and a second currency arrives. Adding a currency column looks additive. Old rows now carry an assumed currency that somebody must confirm, a report that sums the column adds yen to dollars without an error, and code that divides by 100 shows 1,000 yen as 10.00 because yen has no minor unit. None of those files appear in a search for the new column name.

**Treat additive changes as reaching too.** A new enum value lands in a consumer's default branch. A new field breaks a strict decoder. A new optional filter with a default changes results for callers who never pass it.

**Include time as a channel.** During a deploy, and for as long as rollback stays possible, old and new code run against the same data. Installed clients may lag for months. List what an old reader does with a new record and the reverse.

**Know where to stop.** Tracing can stop at a boundary whose observable behaviour you can show is unchanged, for example an interface whose existing tests pass untouched and whose output for sample inputs compares equal. If the edit sits in a private unit with one caller and fast tests, read that caller and move on. Tracing a whole system for a local edit is waste.

**When nobody can describe the structure, sketch a small part of it first.** Ask whoever knows the system best to walk a newcomer through one real request, drawing each running part it reaches and what calls what, then to add what that account skipped. Check the account against the code or logs, since memory keeps the intended design. The goal is enough of a map to trace this change, not documentation of the whole.

**Handle what you cannot see.** Some readers cannot be found from here. Write them as named unknowns: "analytics may query this table directly, owner to confirm". Give each a cheap probe, such as access logs, database grants, network records or a message to the owning team. An unanswered question need not stop reversible work. It should block the step that would break that reader.

In an unfamiliar stack, ask three questions about the thing being changed: what reads it at run time, what reads it at build or load time, and what a person reads or copies by hand. For a controller, that covers interlocks, operator screens and stored recipes. For a spreadsheet pipeline, it covers macros, linked sheets and the person who pastes column F each Monday.

**Verify** by picking two entries from the list at random and naming the plan step, non-goal or owner question that covers each. Then name one consumer the search could not have shown. If you cannot, state which channels were not inspected.
