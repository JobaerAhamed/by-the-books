# The design documents and the code describe different systems

A diagram shows "Policy", "Endorsement" and "Coverage". The code has `Record`, `RecordChange` and forty flags. Discussions use one and fixes happen in the other.

## Why two models drift

A model drawn apart from the code drifts: the first awkward case is solved in code and nobody returns to the drawing.

Aim for one model that both explains the business to the people who run it and maps plainly onto the code. It may leave things out, but what it names should be findable.

## Test it in both directions

- Take a term or rule from the documents and find its place in code. If it is scattered or missing, find what enforces it, if anything, including constraints, configuration and other systems.
- Take a rule from code and put it to someone who does the work. If they do not recognise it, the code holds an idea of its own.

## Close the gap

1. Decide which side is right for each difference. Code is evidence of what happens, not of what should.
2. Start where changes are frequent and expensive. Leave stable, quiet areas with a note.
3. Rename and reshape the code in small steps, or correct the document. Do not do both by decree.
4. Keep only documents that say what code cannot: why a distinction exists, rejected alternatives, scenarios, who decides.
5. Delete or mark as historical the rest, since a stale diagram is trusted by newcomers.

## Keep the feedback

Whoever shapes the model should also write some of its code.

Knowledge that lives only in people leaves when they do. Where a team is changing or work moves to a supplier, put the rules and their reasons into named operations and tests before the handover.

## Verify

Give a new developer one business scenario and ask them to find where it is decided. Give a domain expert the names from that code path and ask what is wrong or missing.
