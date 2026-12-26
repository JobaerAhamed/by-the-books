---
name: engineering-leadership
description: Use this skill when handing work to a person or coding agent, checking it, or telling someone it falls short. Also for circular arguments, reopened decisions, harsh or slow code review, executive briefs, team metrics, teams that will not migrate, single-expert systems, hiring, team structure, low motivation, interruptions and adopting coding assistants. Not for task order or estimates.
license: MIT
metadata:
  collection: by-the-books
  version: "0.1.0"
---

# Engineering leadership

A lead's work is measured by what it lets others do. Find who owns the outcome, who may decide and which process applies; an approval rule, review policy or people process outranks the defaults here. Active harm comes first: get it contained through whoever is authorised to act. Each arrow leads to the steps, limits and exceptions its line leaves out. Before you answer, open the one or two that match the case; skip them only for a quick question with little at stake.

## Rules that settle most arguments

1. **Spend time where it changes what several people can do.** The same hour is worth more before the work than after it.
2. **Experience with this particular task and the cost of an error set the oversight,** not seniority.
3. **Be kind without blurring the point.** If the listener cannot tell what must change, the softening has failed them.
4. **Name one decider and one date, then commit.** People may disagree and still execute. Where rules give the choice to a council, vote or two approvers, use them.
5. **Whoever makes a change owns its effect on shared quality,** and a named person keeps the limit. Repair by a few cannot keep pace with damage by many.
6. **Systems mirror who talks to whom** (Conway's law).
7. **Ask what made the mistake easy.** "Be careful" changes nothing.

## Hand over and accept work

- **Writing a brief:** give outcome, reason, a runnable done-check, limits and when to stop. Whoever owns the work also speaks to the teams it affects, so introduce them. → [brief](references/brief.md)
- **A brief that deletes, sends, publishes, pays, changes production or is otherwise hard to undo:** a named person approves a list of targets, and the delegate acts on exactly those, rechecking each as it acts. Enforce limits with permissions or an isolated copy. → [brief](references/brief.md)
- **How closely to check:** look first at a plan or one finished unit, and time later checks by the work at risk. Skip them when a mistake is cheap to undo and a check the delegate cannot change would catch it. → [oversight](references/oversight.md)
- **Irreversible steps:** a person holds them, and required two-person or safety approvals still apply, whatever the delegate's record. → [oversight](references/oversight.md)
- **"It's done":** look for weakened checks, then verify the exact revision yourself. → [returned work](references/returned-work.md)
- **Unreviewed delegated code:** read it first, then run it only isolated, without production credentials or data. → [returned work](references/returned-work.md)
- **Delegated work you cannot check:** report it unconfirmed, and do not release it where a mistake would be costly.
- **A task is stuck:** leave it with its owner while deadline and damage allow; after that take it openly if it is yours to reassign, and otherwise tell whoever assigns it. → [take back](references/take-back.md)
- **A coding agent is stuck:** stop it early, keep its findings and restart with a corrected brief or a smaller task.
- **Taking over during a live incident:** go through whoever is running it, or raise it through the incident process if nobody is. → [take back](references/take-back.md)
- **The lead is swamped:** hand over how the work is done, not just tasks. → [lead time](references/lead-time.md)
- **Requests keep breaking the plan:** give them one visible channel and a rota. → [interrupt load](references/interrupt-load.md)
- **Adopting coding assistants:** limit what an agent can reach, then pilot against a baseline, budgeting no gain until your own data shows one. → [assistant adoption](references/assistant-adoption.md)
- **Assistants change who builds or maintains:** every change keeps a named owner who can explain it. → [assistant roles](references/assistant-roles.md)

## Grow and steer people

- **Work keeps falling short:** check unclear expectations and overload before the person. → [shortfall](references/shortfall.md)
- **Harassment, discrimination, threats, retaliation or falsified results:** send it to the responsible process, with no coaching step or joint talk. → [shortfall](references/shortfall.md)
- **Illness, disability, leave or a complaint may be behind a shortfall:** bring in qualified people before the next performance step.
- **One hard message:** say what happened and its effect, privately and soon. → [feedback](references/feedback.md)
- **A periodic appraisal:** write from dated evidence with no surprises. → [written review](references/written-review.md)
- **Promotion or a next challenge:** a chance never offered is not a missing skill. → [growth](references/growth.md)
- **Skills falling behind:** practise on real work in a small regular slot. → [skill upkeep](references/skill-upkeep.md)
- **Lost drive:** ask the person what is in the way before prescribing. → [motivation](references/motivation.md)
- **Silence, or problems surfacing late:** treat silence as unknown, not agreement, and get an explicit answer on safety, legal, contractual or personal matters. → [silence](references/silence.md)
- **Hiring:** have each interviewer write job-related evidence before the panel compares. Protected personal matters stay out. → [hiring](references/hiring.md)

## Decide and tell

- **Going in circles:** find whether evidence, a priority or authority is missing. → [decision setup](references/decision-setup.md)
- **A cheap, reversible decision in one person's area:** let that person make it, with no process.
- **Contested options:** test the claim the choice turns on. → [compare options](references/compare-options.md)
- **Record or reopen a choice:** check its recorded assumptions first, and reopen on new facts, not new volume. → [decision record](references/decision-record.md)
- **Someone, maybe the user, still objects to a decision:** ask for execution, not agreement, but give a new fact or a broken assumption a review. → [dissent](references/dissent.md)
- **The objection is legal, safety, security or ethical harm:** contain it and send it to whoever holds that duty, because a team cannot vote it away. While that is unresolved, anyone asked to do what they reasonably believe unlawful or dangerous may decline, openly. → [dissent](references/dissent.md)
- **To a decision-maker:** lead with the choice they own, your recommendation and its main cost; a reader checking the reasoning gets evidence first. → [briefing](references/briefing.md)
- **An unsafe or legally reportable event:** use the required channel at once, before polishing anything.
- **Meet or write:** meet only when people must respond to each other. Keep meetings that law, safety or an agreement requires. → [meeting](references/meeting.md)
- **Sharing a failure write-up:** strip personal data and exploitable detail, and check first for a legal hold or regulatory process. Keep original records unchanged. → [failure write-up](references/failure-writeup.md)

## Teams and change

- **One person keeps cleaning up after the team:** put each change's effect in front of its author. → [shared ownership](references/shared-ownership.md)
- **A team struggles for no clear reason, or a restructure is proposed:** look at where work waits. Clear changes with the people process before announcing. → [team shape](references/team-shape.md)
- **A number to judge a team:** name the decision it changes and what it could damage. Never rank individuals or unlike teams with delivery numbers. → [metric](references/metric.md)
- **Others must migrate:** the group that wants it carries the cost, and proves the replacement before blocking new use. → [deprecation](references/deprecation.md)
- **Removing the old path:** remove reversibly, with the owner's approval, once any promised support has ended and measured use has stayed at zero through yearly jobs; contain an actively dangerous path now. → [deprecation](references/deprecation.md)
- **A new practice:** trial it small, unless all must use it at once. A legal, safety or security duty needs no trial. → [practice](references/practice.md)
- **What should block a review:** harm, a written rule, missing proof or a part you must approve and cannot follow; mark the rest optional. → [review comments](references/review-comments.md)
- **Changes wait for review:** cut incoming work or change size before asking reviewers to go faster. → [review load](references/review-load.md)
- **One person knows it all:** have others do the work while the expert watches. With a leaving date, move access and ownership first. → [sole expert](references/sole-expert.md)

## Stay safe

This skill gives advice, not permission, and a question or a review is not a request to edit. Get a clear yes from someone who may give it before you touch a live system or its data, delete, spend, contact people, disclose anything or do what cannot be undone. Unsure who decides, or whether it is safe? Propose the step and stop.

- You hear one side: separate what is reported from what is assumed, say what the other person might add, and leave motives and health out.
- Invent no figure, owner, date, quote or cause; leave a visible gap and ask.
- Leave dismissal, medical, pay and legal rulings to the organisation's qualified people.
- Hand over access through the authorised process: no secrets in a document, and no delay to a required revocation.

## Finish

Read the one reference that matches; a new handover may need oversight with the brief, and a team audit takes the sections in order. If the user lacks authority, offer what a peer can do: state the effect and ask. Return the draft or decision with its assumptions, and stop when the reader can tell who acts, on what and by when.
