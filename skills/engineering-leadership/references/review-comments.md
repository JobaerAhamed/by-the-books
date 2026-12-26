# What should block a colleague's change, and how should you say it?

Read the project's review policy first. It decides who approves and what is required. In its absence:

| Finding | Treatment |
| --- | --- |
| Incorrect result, security exposure, data loss, broken published contract | Block. State the case that fails. |
| Breach of a written project requirement, including accessibility, compatibility, compliance or maintainability | Block. Link the requirement. |
| Missing evidence for a risky behaviour | Block until the behaviour can be checked. |
| You cannot follow a part you are responsible for approving | Ask, and do not approve that part yet. The answer may belong in the code. |
| Clear improvement with limited effect | Suggest, marked optional. |
| Personal taste, or two equal approaches | Usually leave it to the author. |

Labels follow the harm or the rule, not how strongly you feel. A naming comment can block when the name reverses the meaning of a public setting. A performance comment can be optional when the code runs once a year. If the project says each comment must be resolved before merge, "optional" needs to be resolved in that system too.

## Write a comment the author can answer

- Weak: "This is wrong. Use a lock."
- Better: "Blocking: if refreshes A and B both read version 4, A can store version 5 and B can then replace it with older data. Can the write check the version, or is there another guard? A test with the replies reversed would show it."

Give trigger, consequence and what would resolve it. Suggest a method without insisting on it unless it is the only safe one. Ask a question when you have a question, but do not disguise a known blocker as "just wondering".

Explain a repeated pattern once and point to its other occurrences. Move mechanical style to a formatter or linter in a separate change. Until the tool exists, follow the written style without turning unwritten preference into law.

## Large or stuck reviews

If a change cannot be understood, ask for a split along behaviours that can be reviewed and released safely. Exceptions include generated output, a mechanical rename or a change that must land together. For these ask for the generation method, separate the semantic changes and review invariants and samples.

If a disagreement goes round twice, talk directly or bring in the design owner, then leave the result on the review. Questions about whether the feature should exist belong with its decision owner, not in line comments after it is built.

When someone else has left forty comments, write a short summary: which must be resolved, which are optional and which rule the tool should handle. Do not silently overrule a code owner or their formal block. Ask them to confirm. Talk about volume privately with an example and effect, and tell the author which first step matters.

For an urgent repair, use the project's emergency path. Reduce reading to correctness, exposure and a safe way back, then create an owned follow-up for the rest. Urgency by itself does not waive required approval.

**A confused reader is a finding.** If a reviewer finds the code unclear, look for what misled them before arguing. Change the code if its usual readers could stumble there too, and otherwise answer on the review.

**Verify.** Each blocking comment names a harm, required rule or missing proof and a condition that clears it. The author can tell what is needed before merge. Check that someone reading later will find the final reason.
