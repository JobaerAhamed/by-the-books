# Which records must be saved together?

The question arises as "should attempts live inside the quiz?", as conflict errors under load, or as one object that loads thousands of rows.

Domain design calls this unit an **aggregate** and its one entry point the root.

## Start from the rule

List the rules that must be true after every commit, and the data each one reads. A record belongs in the unit only if such a rule needs it. Being displayed together, being deleted together or being "part of" something in conversation is not enough.

Take a quiz that may be published only when every question has a correct answer marked. One editor publishes it while another clears the answer on question 4 to rewrite it. Each request passes its own check and saves a different row, and a published quiz now holds a question nobody can get right. The rule reads the quiz's status and every question, so they form one unit: one version, which publishing and any change to a question check and advance.

Students' attempts usually stay outside. They arrive later, from other people, and a score can be worked out from recorded facts. Inside the unit, each incoming attempt would collide with an editor fixing a typo.

## Working rules

- One entry point changes the unit. In a codebase without rich objects, that is a function or procedure that every writer uses.
- Load and save the whole unit through one access point (a repository). A stray query that writes a member drains the rule out of it.
- Create it complete, with every rule already true; give creation its own function (a factory) when it is intricate.
- Hold no link that nothing follows, and add a link back only for a named reader. Put a lookup such as the membership current on a given date in one operation, so callers do not sift the history themselves.
- Save it all or save nothing, and refuse if it changed since it was read.
- Point to other units by identifier. Holding the live object invites a change that skips its rules.
- Change one unit per commit by default. When a rule spans two, first ask whether it can lag. If it cannot, that is evidence for one unit. If both sit in one store and contention is low, one transaction over two units is a sound choice if it locks both before reading them, or checks and advances both versions. Write down why, and touch them in a consistent order.
- Avoid dividing one unit across services or independently triggered functions. Its rule would have no place to run.

## Too big

Signs are frequent conflicts between people doing unrelated things, or loading 5,000 rows to change one. Consider a conference held as one record with every registration inside. At opening, 5,000 people save the same record, each save invalidates the others, and most retries fail.

Go back to the rule. Capacity needs a number, not the attendees. Keep capacity and places taken in a small unit, change it with one conditional step, and give each registration its own record. The place and the registration must then agree, so take both in one local transaction, or treat the place as a hold that expires if no registration follows.

If contention remains on that number, divide it into blocks of places with their own counts, accepting that one block may refuse while another has room.

## Too small

Signs are half-saved states, checks repeated in callers, and a repair job for something the business considers a single act. Advice to keep units small is about contention. It is no reason to separate data that a hard rule joins. If two units nearly always change together and rarely conflict, merge them.

## Fixing the size without a rewrite

Separating the loading problem from the saving problem often suffices. Screens and reports can read whatever joined view they need without going through the unit. A unit can also check its rule from a maintained total instead of loading each child, as long as every child change goes through it.

## Verify

For each member of the unit, name the rule that would break if it were saved separately, and move out any member without one. For each rule left between units, state how long it may be untrue and what restores it. Then, in a test environment, run two concurrent changes that are valid alone and break the rule together, and two unrelated ones. One of the first pair should be refused. If the second pair conflicts, ask whether the unit is too big.
