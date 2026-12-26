# A new area needs a model and the spec shows only the happy path

Models come from working cases through with people who do the job, repeatedly discarding shapes. Nouns in a spec give tables. The rules sit in what happens between them, mostly when something goes wrong. Walk cases through the model before the schema is fixed, because every later record will be shaped by it.

## The walk

With several experts in the room, first map what happens as past-tense events on one wall, then what causes each (event storming), and leave the current implementation out.

Take one concrete case with names, amounts and dates. For each step write:

| What happened | Who asked | Who can refuse, and why | What is now true |
| --- | --- | --- | --- |
| Drill reserved for 3 to 5 May | Ines | Desk: none free | One unit promised, no particular drill yet |
| Drill 12 handed over | Desk | Desk: deposit missing | Drill 12 is with Ines, due on 5 May |
| Drill 12 returned damaged | Ines | Nobody | Back, not lendable, charge open |

The table already shows that reservation is for a kind of tool and loan is for a specific one. A single "booking" with a tool id would have hidden that.

Then run the cases that specs omit:

- **Refused.** Is the refusal recorded? Can it be appealed or retried?
- **Partial.** Two of three delivered, half paid.
- **Late or never.** No reply, returned after closing, no-show. Who decides that it is over, and when?
- **Reversed or corrected.** After others have acted on it.
- **Twice.** The same request again, or two people at once.
- **Changed midway.** A new price, a new owner, the person leaves.
- **Existing.** How does what is already under way enter the system on day one?

Choose those that could happen here. Three well-chosen cases beat a complete matrix.

## Read the result

- "It depends", with nobody able to say on what: an undecided policy. Record it as a question to its owner. Do not pick an answer silently.
- A step with nowhere to put a fact: a missing concept.
- A step that needs a special flag: the shape is off. Try another.
- One noun behaving differently in two scenes: perhaps two concepts.
- A refusal that needs data owned by someone else: a boundary to settle.

## Compare two shapes

Sketch at least two that really differ, not two spellings of one. For the tool library: a calendar per tool, or a count per kind with a tool chosen at pickup. Run the same unhappy cases through both and count special rules. The calendar needs reassignment when drill 12 breaks. The count needs none while a spare remains, but it must drop for the affected dates and someone must handle reservations that now exceed it. It also cannot promise a particular tool. Which one is right depends on whether customers ask for a particular tool, so ask that one question.

Look for established models before inventing: double entry for balances, reservations against capacity, recurrence rules. Take the structure and check that the terms keep their published meaning.

## How much, and with whom

For a small record-keeping area, a few lines of notes are enough. Go further where mistakes are expensive, where several teams meet, or where people disagree in the room.

Someone who does the work gives better cases than the author of the spec. If nobody is available, use support tickets, spreadsheets and the notes column staff keep today. A spreadsheet column called "remarks" is a list of missing features. State which steps you assumed.

Build the slice with the hardest rule first. A slice of plain data entry proves the tools and leaves the model untested.

## Verify

Every unhappy case ends in a named state with someone responsible for the next move. No step requires editing a field by hand in the store. Open policy questions are listed with an owner. Keep the walked cases as tests in the business's words.
