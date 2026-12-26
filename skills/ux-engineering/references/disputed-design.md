# The team disagrees about a design, or wants proof that it works

First ask what kind of question it is, because each kind has one sort of evidence that can answer it.

| Question | Evidence that answers it | What cannot answer it |
| --- | --- | --- |
| Where do people get stuck? | Watch a few people attempt the real task | A survey, a poll or praise for a mockup |
| Which of two versions performs better? | A randomised comparison with enough traffic, or a measured task study | Five sessions, a vote |
| How many people hit this? | Product events, support counts with a denominator | A handful of sessions, one loud customer |
| What do people expect to find, and where? | Ask them to predict before they click; have them sort items into groups | The team's own map of the product |
| What do people call this? | Their words in interviews, tickets and search logs | Internal names |

**Decide without a study when all three hold:** a well-known convention fits, the choice is cheap to reverse, and a wrong choice harms nobody. Take the convention, label it an assumption and name the signal that would reopen it. A week of argument over tabs or a sidebar costs more than being wrong. This reverses when the change retrains habits people already have, or when an error costs them money, data or safety. Then observe before release, and where an error cannot be undone, first add a delay, a check or a person who can stop it, then release to a small group with a named harm signal and a way to switch it off.

**What small samples show.** If a problem trips one person in three, five sessions show it about 87% of the time. If it trips one in ten, five sessions show it about 41% of the time. So a few sessions are strong at finding common blockers and weak at clearing a design. Five out of five succeeding is still compatible with a failure rate above 40%. Say "we saw no blockers in five sessions", not "it works".

**What an experiment needs.** To detect a move from 4.0% to 4.4% conversion at 80% power and two-sided 5% significance takes very roughly 40,000 people per version. If the screen gets 300 visits a week, that experiment would take about five years, so watch people instead. Declare before starting what would count as harm, such as refunds or tickets, since a version can win its metric by confusing people.

**Run useful sessions.**

1. With approval to contact them, recruit people who have the task. For a specialist domain they must know the domain. For a general screen almost anyone outside the team will expose the worst problems. Get consent for what you record, and use test accounts where the task would pay, send or delete.
2. Give a goal, not directions: "You were charged twice. Sort it out", not "Open Billing and click Disputes". Using the interface's own words gives the answer away.
3. Stay silent when they stall. The stall is the finding.
4. Record what they did, where they paused, and what they believed had happened at the end.
5. Fix the worst blocker with the smallest change, then watch again. Later problems hide behind the first one.

Running a session is a skill the team can pick up without a specialist. Time it for while the design is still cheap to change. Then repeat in each round of work, a few people at a time, with the whole team watching. Specialist questions, sensitive subjects and claims about frequency still need a specialist.

**Expect distracted, stressed, mistake-prone people** and fit the screen to them; a general rule about minds does not replace watching them.

**Sorting what you saw.** Group observations by the repair they call for, since that is what the team decides next.

- **Never got to it:** they missed it or went elsewhere. Change placement, grouping or the labels along the route.
- **Got there and read it wrongly:** they chose wrong or believed something untrue. Change the wording, or put the facts needed to choose beside the choice.
- **Understood and still struggled:** they carried a value from another screen, repeated work or ended unsure and uneasy. Change the steps: carry values forward, confirm the result, ask for less.

With no session possible, the same three groups serve as a review checklist, with findings marked as assumptions.

**Choose the cheapest thing that answers the question.** A sketch can settle grouping and order. A clickable mock can test whether people find a route. Timing, real data and trust need something working. Produce documents and mockups to reach shared understanding and a test, not as ends.

**Discount these, without discarding them.** People reconstruct past behaviour, misjudge future use and explain choices after the fact. An attractive version gets rated easier to use even when people fail with it, so read what they did before what they said. Stated opinion does count for tone, trust, dignity and wording that offends, because there the reaction is the outcome.

**Platform standards come first.** Where an operating system or an established product family has a way of doing it, follow it: people arrive knowing it, and it outranks a reviewer's taste.

**If no participant can be reached,** walk the task step by step as a newcomer: would they look for this action, recognise it, work it, and notice and understand the result? Report the output as assumptions with the cheapest check for each. Do not write it up as research.

**What observation will not do.** Watching people is strong for improving something they already do. It predicts poorly whether they would adopt something unlike anything they know, because they judge it by present habits. Do not let a confused first reaction, or an enthusiastic one, settle that question alone.

Verify that each claim in the recommendation carries one of three labels: observed, with who did what; measured, with the denominator; or assumed, with a planned check.
