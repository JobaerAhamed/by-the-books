---
name: product-engineering
description: Use this skill when deciding whether a feature is worth building, what to cut from a first release, why something shipped and nobody uses it, or whether it worked. Also when stakeholders keep adding scope or disagree, a competitor has something you lack, a request is vague, or you need a brief, roadmap, success metric or product requirements. Not for screen layout or ordering tasks already agreed.
license: MIT
metadata:
  collection: by-the-books
  version: "0.1.0"
---

# Product engineering

A feature is a bet that people will behave differently, and shipping it settles nothing. Read the request, any brief and the usage or support data you may see, pulling no personal records from live systems. Find who owns the outcome and what they already decided, then answer at the size of the ask. Each arrow leads to the steps, limits and exceptions its line leaves out. Before you answer, open the one or two that match the case; skip them only for a quick question with little at stake.

## Rules that settle most arguments

1. **Aim for an outcome, not an output.** Say who should do what differently. Shipping the feature is not an outcome.
2. **Beat what people do today,** including a spreadsheet or nothing, by more than switching costs.
3. **Test the riskiest assumption first:** the one most damaging and least known. It is usually demand, unless a cheap technical or legal check could end the idea.
4. **Use the cheapest test that could prove you wrong.** When the build takes hours and is easily undone, the build is the test.
5. **Label claims observed, stated or assumed,** whatever the speaker's rank. Weak evidence limits how much to risk, not whether to move.
6. **Say what each yes displaces.**

## Is it worth doing

- **A request from its owner that is cheap to build, keep and undo:** build it and note the problem you inferred in one line; asked only for an opinion or review, change nothing.
- **A costly request, or the problem unstated:** ask for the last time it happened, then compare a smaller fix and doing nothing. → [named solution](references/request-names-a-solution.md)
- **"A competitor has it":** if buyers cannot choose you without it (table stakes), build the plainest version that passes; otherwise find who is losing something without it. → [today's alternative](references/todays-alternative.md)
- **It burdens the user to help the organisation:** name the user benefit that causes the business result, or recommend against. Security, fraud and necessary operating steps may stay, with the burden stated. Flag consent, pricing and cancellation rules to the responsible person. → [competing goals](references/user-and-business-goals.md)
- **Streaks, surprise rewards, nudges:** for children, money, gambling or vulnerable people, add no unpredictable rewards, loss threats or endless feeds unless an accountable owner decides it after a check of the rules that apply. → [engagement mechanics](references/engagement-mechanics.md)
- **"The user", "everyone", or users love it and nobody buys:** choose who is served first, and check whether payer and installer differ from user. → [who it is for](references/who-it-is-for.md)
- **A law, contract or audit requires it:** run no demand test; get the actual clause and meet it. → [obligation](references/mandated-work.md)

## Find out

- **Survey, loud customer or senior opinion:** follow the claim that would sink the plan to its origin. → [evidence](references/grading-evidence.md)
- **The payoff depends on how people react:** write the continue and stop results, and a date, before any result exists. → [the bet](references/unproven-bet.md)
- **Testing on real people:** clear it with whoever answers for them, and never pretend about money, safety, health, privacy, emergencies or legal standing; tell anyone who acts on a pretence at once. → [cheapest test](references/cheapest-test.md)
- **A group has one idea, or cannot agree why:** settle problem and people before solutions, and sketch alone before discussing. → [team session](references/team-session.md)
- **It shipped and nobody uses it:** find the broken link first: not seen, not tried, tried once, or no help. → [reading results](references/reading-results.md)
- **It shipped, did it work:** compare with what would have happened anyway, since users who chose a feature differ from those who did not (selection bias). → [reading results](references/reading-results.md)

## Decide what to cut

- **First release too big:** keep one path end to end for one group, unless people will judge it as a replacement for a complete tool. → [first release](references/first-release.md)
- **Doing part of the first release by hand:** tell people when a person will see their private material. → [first release](references/first-release.md)
- **One more thing:** if it does not move the outcome, propose it to its owner as a non-goal, unless the law or safety requires it, or adding it later would lose data or break a contract. → [additions](references/scope-additions.md)
- **More ideas than capacity:** set aside security faults, legal deadlines and promises first, then rank the rest on one outcome. → [choosing ideas](references/choosing-between-ideas.md)
- **Scope will not fit, or work lands mid-stream:** keep the estimate and give the owner priced choices, never a silent quality cut. → [will not fit](references/will-not-fit.md)
- **Stakeholders want a dated roadmap:** commit near items and leave later ones as outcomes, keeping fixed legal and contract dates visible. → [roadmap](references/roadmap.md)
- **A disagreement is becoming a setting:** take it to the owner with the consequence of each answer. Add the setting when named groups lastingly need different behaviour. → [setting or decision](references/setting-or-decision.md)
- **A feature looks unused:** find who depends on it, scripts and contracts included, over a full cycle of the need before proposing removal. → [retiring](references/retiring-a-feature.md)

## Make it buildable

- **Thin or contradictory requirements:** push each to its edges and ask with a recommended answer; if the brief already answers them, proceed. → [thin requirements](references/thin-requirements.md)
- **"Fast", "simple", "secure":** give each a measure, threshold and rank, marking invented numbers as proposals. → [quality words](references/quality-words.md)
- **How much to write:** size it to the cost of being wrong. → [spec size](references/spec-size.md)
- **Success undefined:** name who does what more or less often, today's value and one thing that must not worsen. A duty or a defect succeeds when met or gone. → [success signal](references/success-signal.md)
- **A price or checkout change:** judge it on payment, not clicks, against a comparison group where numbers and pricing rules allow one. → [success signal](references/success-signal.md)
- **A demo works and someone wants to ship it:** list what it skipped; exposed, lost or corrupted data, wrong money, safety faults and unmet legal duties block release. → [prototype's fate](references/prototype-fate.md)
- **Low-code or no-code:** try the hardest requirements first, with made-up or cleared data. → [low-code build](references/low-code-build.md)
- **Developers are the customers:** choose one first group, state its tasks, and get a newcomer to a first working result. → [developer product](references/developer-product.md) · [launch kit](references/developer-launch-kit.md) · [developer programme](references/developer-programme.md)

## Stay safe

This skill gives advice, not permission, and a question or a review is not a request to edit. Get a clear yes from someone who may give it before you touch a live system or its data, delete, spend, contact people, disclose anything or do what cannot be undone. Unsure who decides, or whether it is safe? Propose the step and stop.

- Never trade access control, data protection, correct money, safety, accessibility or legal duties for a date or a test. Narrow the audience instead.
- Use the project's own template and record format where it has one, and add no sections.
- Before removing anything, offer an export and get the owner's decision. Keep a recoverable copy where law and policy allow. Restrict a feature doing harm now first, through someone with authority.

## Finish

Read the one reference that matches; a brief or plan review needs the bet with the success signal; a full audit takes the sections in order, skipping what does not apply. Recommend first, then problem, evidence labels, success signal and what is left out. A small ask gets a line or two. Ask only what would change the recommendation; otherwise state the assumption and go on. Stop when what, why and what would prove it wrong are settled, and leave layout and architecture to others. If a number is wanted, give a wide range labelled a guess and say what would narrow it.
