# This block of logic is hard to follow

The goal is that the layout and names show what the code decides, in the order a reader needs it. Change shape only, keep results identical, and leave code alone that nobody is reading or changing.

**Conditionals**

- Return early for the unusual cases, so the main path reads at the left margin. A rule demanding a single exit point usually costs more than it gives, unless cleanup in that language depends on one path; follow an enforced rule.
- Give a compound test a name that states the business question: `if (isRefundable(order))`. Extract a branch into a named function when the name lets a reader skip it.
- Keep the order of evaluation when conditions have side effects, can throw or guard each other against null.
- Before flattening nested branches, check what each path did when nothing matched. Guard clauses can silently add or remove a default.

**Size signals.** More than three or four levels of nesting, or a decision count (one plus each branch point) above about ten, are prompts to look again. They are flags from experience and not limits: a flat dispatch over twenty cases can be perfectly clear.

**Variables**

- Declare near first use, with the narrowest visibility that works.
- Shorten the stretch between setting a value and using it, since everything live in between must be held in the reader's head.
- Give each variable one meaning.
- A global has the widest visibility of all. Pass values in, or reach it through a few functions that speak the problem's terms.

**Level of language.** Where a routine mixes business rules with index arithmetic or byte handling, move the mechanics behind names so the rule reads in domain terms.

**Layout.** Indentation must match real structure, with one statement per line. Use the project's formatter and do not mix reformatting into a logic change. Column alignment by hand breaks on the next rename.

**Comments** say what the code cannot. Above the code, the intent and why: the constraint, the rejected alternative, the outside quirk. At the declaration, the precision: unit, inclusive or exclusive bound, what null means, who owns it, what stays true. A comment that repeats the statement will drift from it, and one that explains a trick is a reason to rewrite the trick. Keep each beside the code it describes, document a decision once, and do not leave it only in a commit message.

**Writing something intricate from scratch.** Sketch the steps first as short sentences about intent, in the order they happen. Fix the gaps and awkward cases while they are cheap to move, then write code under the sketch and keep the sentences that explain why. Skip this for routine code.

Verify with the existing checks unchanged, including one input for each exit and one that matches no branch.
