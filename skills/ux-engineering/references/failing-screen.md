# People fail at a screen, or someone wants to add help text or a tour

Locate the failure before choosing a fix. The same ticket, "I can't export", has four different causes.

| Stage | What you would see | Typical cause | Fix |
| --- | --- | --- | --- |
| Finding | They look elsewhere, open menus in turn, ask support where it is | No signifier (the visible cue that says an action exists): hidden behind hover, an icon with no text, a label in the team's language | Surface it, name it in their words |
| Operating | They reach the control and work it wrongly | Layout does not match effect, target too small, a hidden mode | Match layout to effect (natural mapping), show or remove the mode |
| Noticing | They repeat the action, or leave and come back to check | No response, or it appears away from where they look | Respond at the control |
| Understanding | They act on a wrong belief about what happened | Ambiguous status, a success message for a queued job | Say what is now true and what happens next |

Fix the earliest broken stage first, because later ones cannot be observed until people get that far. The first two rows are the gulf of execution (how do I do this?), the last two the gulf of evaluation (what happened?).

**Give people a conceptual model they can guess from.** Users build a story of how the thing works from what the screen shows and says, and act on it, muddling through without reading instructions. Make that story match what happens underneath. A screen that implies something the system does not do, such as "favourites" that are really copies, fails later in ways no label explains: show the real model or change it.

**Then ask whether it was a slip or a mistake.** They need opposite remedies.

- A slip is the right intention carried out wrongly: the neighbouring row, the wrong mode, a habitual click. Experts slip most, because they run on autopilot. More explanation does nothing. Separate targets, make rows distinguishable, remove modes and offer undo.
- A mistake is a wrong plan: they believed "Remove" detached a member when it deleted the account. Spacing does nothing. Correct the wording, the preview or the model the screen presents.

**Modes** are a frequent hidden cause. If the same key or button does different things depending on state, people act on the state they remember. Remove the mode, make it last only while a key is held, or show it at the point of action rather than in a distant status bar.

**Stress and interruption raise the error rate,** and people recover differently: some explore, some repeat the same step harder. Try the task with distraction and offer more than one way out.

**"User error" ends an investigation too early.** Ask why the error was easy to make, why nothing showed it, and why it could not be reversed. Any of the three can be the cheapest fix.

**When the proposed fix is a tour, tooltip, help text or training.**

- If people cannot find or work a control, treat the request as evidence and fix the control. A first-login tour explains an action days before it is needed, and people dismiss it to get to their task.
- Explanation is the right fix when the idea itself is new: an unfamiliar domain rule, a consequence they cannot see, a model that differs from similar products. Put one or two sentences beside the decision, at the moment it arises, with a worked example. A filled-in sample teaches more than a paragraph describing it.
- Safety instructions, legal notices and accessibility guidance stay whatever the redesign.
- If the control cannot move this release, a short inline hint is an honest stopgap. Say that it is one and what will replace it.

**When the proposed fix is a redesign,** list the observed blockers in order and price the smallest change for each. A redesign resets everyone's habits and brings new, unknown blockers. It is justified when the blockers share one structural cause, such as a model of the task that users do not hold.

**With only code to read,** list the task's actions and note for each its visible cue, its accessible name, what changes after it and where. A missing entry is a candidate cause, not a confirmed one.

**Find the route people think they must take,** which may differ from the one you designed: ask what they expect to do first and next, and put each needed fact at the step where they decide.

**Small frustrations add up.** A person forgives one annoyance and leaves after several: a sign-in that expires mid-task, a file they must upload a second time, a confirmation for a harmless step, a page that jumps as it loads, a term they have to look up. When no single blocker explains abandonment, walk the task and list these. If a step cannot be plain at a glance, put the answer right beside it.

Verify that the diagnosis names a stage and whether it is a slip or a mistake, and that the fix changes that stage. After release, compare the same signal that raised the problem, such as tickets per hundred active users, not the count of people who finished a tour.
