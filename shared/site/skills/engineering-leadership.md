## What it does

This skill helps with the parts of engineering that happen through other people: handing work over, checking it, giving hard messages and reaching a decision. Much of it applies to coding agents too.

## When to reach for it

Use it when the difficulty is who does, decides or says what.

| What you have | Reach for |
| --- | --- |
| A task to hand to a colleague or coding agent | This skill |
| An argument that keeps returning | This skill |
| Changes that wait days for review | This skill |
| Tasks that need an order and estimate | [Delivery planning](skill:delivery-planning) |
| Doubt about which tests would prove a change | [Quality engineering](skill:quality-engineering) |

Order and estimates stay with delivery planning.

## How it works

1. The skill asks your agent to find who owns the outcome, who may decide and which process applies.
2. Active harm comes first: someone authorised contains it.
3. It opens the reference that matches, such as [brief](ref:brief) for a handover.
4. It returns a draft or decision with its assumptions, saying who acts, on what and by when.

The entry comes first; a reference follows when the situation calls for it ([how skills load](doc:how-skills-load)).

## What it will tell you

- **Set oversight by the delegate's record on this task and the cost of a mistake** - a cheap, reversible task behind a check they cannot change needs no look along the way; a person still holds irreversible steps. See [oversight](ref:oversight).
- **Treat "it's done" as a claim and check it against the request** - a throwaway prototype need only answer its question, kept from real users and data. See [returned work](ref:returned-work).
- **Leave a stuck task with its owner** - deadline and damage can justify taking it over openly, if it is yours to reassign; a stuck coding agent is stopped early and restarted. See [take back](ref:take-back).
- **Leave matters of taste in review to the author** - a name that reverses the meaning of a public setting can still block. See [review comments](ref:review-comments).

## Get the most from it

Say what is at stake, what this person or agent has done before, your authority and what you saw yourself.

```text
Write a brief for an agent to remove our old feature flags.
I need to tell a senior developer that their reviews come across as harsh.
We keep reopening the queue decision. How do we close it?
```

[The instruction line](doc:install#tell-your-agent-to-use-them) makes your agent more likely to open the skill.

## Common questions

**How is it different from delivery planning?**

Delivery planning orders and estimates tasks. This skill deals with the people and agents around them.

**What will it not do?**

It leaves dismissal, medical, pay and legal rulings to qualified people. It is told not to invent figures, owners, dates, quotes or causes, or contact anyone without a clear yes.

**What if I lack the authority?**

It offers what a peer can do: state the effect and ask.

**What if a default clashes with our process?**

Your organisation's approval rules, review policy and people processes come first. Say which one applies.

## It's working if

- A brief has a done-check the delegate can run and says when to stop.
- Accepted work is split into confirmed, not confirmed and not done.
- Drafts about people describe events and effects, not motives.
- Missing facts show as gaps or questions.

## Where it fits

It applies wherever work passes between people.

```text
delivery-planning → engineering-leadership → quality-engineering
```

Delivery planning orders the steps. Quality engineering helps when the question is what evidence would be enough.
