# What must the brief say so the work can proceed without you?

A person can ask in the corridor. An agent with a fresh context, or a colleague nine time zones away, has only the text. Include these, and leave out what the repository already states clearly.

1. **Outcome and reason.** The reason lets the delegate settle cases you did not foresee. "Upgrade the logger" leaves open whether to change log formats. "Upgrade the logger because the old one drops records on shutdown, downstream parsers must not notice" settles it.
2. **Done-check.** A command, query or observable state the delegate can run. Add a guard against passing the wrong way: "the suite passes, with no fewer tests than before and none newly skipped".
3. **Scope.** What may change, what may not, and which choices they may make alone.
4. **Known facts.** What was tried, what is ruled out, where a good example lives. Mark each as confirmed or believed. A wrong belief stated as fact sends the delegate round in circles.
5. **First checkpoint.** What to bring back, and before which step.
6. **Stop conditions.** The findings that should end the attempt, such as a public interface needing to change or a second failed approach.
7. **What to return.** Check output, list of changes, anything skipped, anything uncertain.

Give one outcome per brief and split bundled requests. Put standing conventions and known traps in the repository's instruction file, including an instruction to ask rather than guess.

Leave the method open for someone who has done this before, unless a constraint forces it. For someone new to it, add the steps and a worked example.

## Destructive words need a definition

"Clean up the unneeded branches" asks the delegate to guess what unneeded means and then to act on the guess. Unmerged work goes with it. Split the request: state the rule, have the targets listed, let a named person approve the list, then act on exactly that list, skipping and reporting any item that no longer meets the rule at the moment of acting. If it can change between that check and the action, use a conditional operation or a lock, or skip it. Do the same for deleting, sending, publishing, paying and changing production. Where tooling allows, enforce limits by permissions or an isolated copy, because a written prohibition can be missed.

## Shape for a repeated change

> **Goal.** Move all 40 packages to version 3 of the logging library so shutdown no longer drops records. Output format stays the same.
> **Start.** Change one package that has custom formatting. Bring back the diff, the check output and a plan for the rest. Wait for approval.
> **Then.** Batches of about five, each separately revertible.
> **Done when.** No package resolves the old version, the full check passes with no test removed or skipped, a sample log line per package matches its earlier form, and a shutdown test that loses records on the old version loses none on the new.
> **Do not touch.** The parser, the release configuration, unrelated formatting.
> **Stop and ask if.** A package pins the old version on purpose, or a format change looks necessary.
> **Return.** A table of packages: changed, skipped with reason, or failed with output.

Fill in real commands from the repository. If you have not confirmed one, mark it as needing confirmation.

## Remarks that become orders

A passing preference from someone senior is easily executed as an instruction. Mark ideas as ideas: "a thought, no action wanted". Say when something is a requirement, and what you have left to their choice.

## When a lighter brief is right

- For a two-minute reversible request, one sentence with the outcome is enough.
- For an investigation there may be no pass condition. Give the question, a time limit, and the form of the answer, including "could not determine, because".
- For a person, talk it through where the team's norms allow and ask how they would start. The first step they name shows what the text failed to say.

**Verify.** Give the text to a reader with no context, or reread it as one, and ask for the goal, the done-check, the off-limits areas and when to stop. A guess at any of them is a gap to fix. Then ask how a lazy delegate could pass the done-check without doing the job, and close that route.
