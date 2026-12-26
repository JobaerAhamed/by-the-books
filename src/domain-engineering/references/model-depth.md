# How much modelling does this area deserve?

The domain, not the plumbing, is usually where a system becomes hard. Too little modelling leaves rules scattered over screens. Too much surrounds an address form with operations, events and mappers that protect nothing. Decide per area, not once for the whole system.

## Sort the area

| Kind | Signs | Approach |
| --- | --- | --- |
| Record keeping | Create, edit, list. Rules are required fields and formats. Any edit is legal at any time | Plain record editing, with validation on save |
| Generic subdomain | Calendars, tax tables, accounting, currency, identity, notifications. Every company needs it and it is no reason customers choose this one | Established product, library or published model |
| Core domain | States, limits, exceptions, disputes. Staff argue about cases. Mistakes cost money or trust | Explicit model, with operations, scenarios and tests |

A supporting subdomain, specific to you but no advantage, takes whichever row its rules call for, built simply.

One feature may contain all three. Shift scheduling for a logistics firm has recurrence and time zones (generic), a list of depots (record keeping) and driver rest rules, swaps and cover (distinctive). Put the effort in the last.

## Make the distinctive part visible

A team that cannot say which part is distinctive spreads its care evenly. Before restructuring anything, write a short note on what sets the product apart and which rules carry it, or simply mark those modules. Then treat a change there as worth a second opinion from someone who knows the area. A page is enough; a long document is not read.

Build the distinctive part only if people will stay close enough to keep learning it.

## Record editing on purpose

It is a sound choice, not a lapse. Use what the framework gives, keep validation in one place, and say in a sentence why. Skip separate layers, repositories and events.

Signals that it has been outgrown:

- a status field appears, or a button that is sometimes disabled
- someone asks who changed this and why
- two screens apply different checks to one field
- an edit has to trigger something elsewhere
- "except when" shows up in tickets

One signal means improve that spot, for instance with one named operation for one transition. Several together mean the area has changed kind. Plan the move, because adding the sixth condition to a form handler is how such areas become untouchable. There is no smooth path from logic in screens to a model. Extract the rule first and leave the plain fields as they are.

## Generic does not mean simple

Do not write a recurrence engine, a tax calculator or a ledger from first principles. Clock changes, month ends and corrections took others years. But check the fit before adopting:

- Can it express your two strangest cases? Try those, not the demonstration.
- Where does your rule live if the product cannot hold it? Having some in the product and some in your code is the usual trouble.
- Can you get your data out, with its history?
- What will the product call things, and does that conflict with your terms? Keep it behind a small edge if you have rules of your own.

If the fit is poor in one respect, consider changing the process before customising the product. Staff may not care about the difference. If that difference is what customers pay for, the area was distinctive after all.

## Mixed conventions and constraints

Follow the codebase. If everything around is transaction functions over tables, add well-named functions for the rules and do not introduce a new architecture for one feature. If the framework expects behaviour on its record classes, put it there. Depth is in the explicit rules, not the number of layers.

## Verify

Name the rule that each added type or layer protects, and remove any that protects none. For record editing, confirm that saving any valid form at any time is acceptable to the business. For an adopted product, run your two strangest cases through it before committing.
