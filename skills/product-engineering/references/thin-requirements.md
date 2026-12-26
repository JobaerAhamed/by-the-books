# The requirements are thin, or they contradict each other

**People recognise what they need when they see a consequence.** Asked for a complete list, they give the ordinary case and forget what they consider obvious. So take each statement, follow it to where it strains, and return a small decision.

"Managers approve refunds over 500" leads to:

- The manager is on leave. Wait, delegate, or escalate after a day?
- The manager requests one personally. Who approves?
- Three refunds of 400 to one customer in an hour. One request or three?
- The limit changes from 500 to 300 while a request is waiting. Which applies?
- Approval arrives after the order was already refunded another way.

Each is answerable in a sentence, and each would otherwise be answered by whoever writes the code.

**Places where statements usually strain:**

| Probe | Example |
| --- | --- |
| Absence | No manager, no email, no history |
| Quantity | None, one, ten thousand |
| Time | Late, twice, out of order, across midnight or a year end |
| Change | The rule, the price or the person changes midway |
| Reversal | Undo, correct, cancel after it took effect |
| Permission | The person asking is also the person approving |
| Exit | Someone leaves; who owns their items? |

Do not run all of them over every line. Choose those where a wrong guess costs money, trust or data, or is hard to correct afterwards. Aim for the few questions that would change what is built, with your recommended answer beside each, so the reader can say "yes to all but the third". Twenty open questions get no reply.

**Look hard at whatever everyone calls simple.** "Just import the customers" and "then send the receipt" get no discussion and hide duplicates, bounced addresses and corrections.

**Contradictions are often two situations.** "Every order needs review" and "orders ship within an hour" may refer to different orders. State the smallest case in which both cannot hold and ask which gives way. If the two come from different people, put them in one conversation; carrying messages between them turns you into the decider.

**Settle first what is costly to reverse**: what data is kept and for how long, what customers are promised, prices, anything other systems will depend on. Wording, ordering and thresholds can follow. A requirement got wrong often costs far more to correct after people build on it than while it is a sentence.

**Show something when words fail.** A filled-in example with awkward values, a table of cases and results, or a rough screen produces corrections faster than a paragraph. Label it as an illustration.

**Ask whether a rule is likely to change.** "Only managers" may be this year's arrangement or part of what the product means. Record who can change it and how often it has changed; how to model it is a design matter.

**Reluctance to start is worth a minute.** If you cannot begin, or each attempt grows special cases, name the question that is unanswered or check whether this solves the wrong problem. Explaining it aloud to someone often finds it. If nothing turns up, build the smallest piece and label it a trial.

**When the default reverses.** A signed specification, a standard or a regulation is read and followed; raise gaps, but do not reinvent it by interview. A brief may already be complete: if you followed the risky statements to their edges and the document answers them, report what you checked and proceed. Finding nothing to change is a valid result, and inventing objections to appear thorough costs trust. For cheap, reversible work, choose sensible answers, list them and build.

**Verify.** For each risky statement there is a recorded consequence with either an answer or an open question that has an owner, or a note that the brief already covered it. Have someone else read the answers and predict the behaviour in one awkward case. If the two of you differ, it is still thin.
