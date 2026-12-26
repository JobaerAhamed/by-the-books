# Which team should own which part, and how should the teams be arranged around it?

Systems tend to mirror how the people building them communicate (**Conway's law**), so structure and team lines push on each other. Parts that one team owns change together cheaply; a part that several teams edit, or a feature that needs several teams in turn, queues on their schedules. Find the current owner of each part and the path one recent feature took before proposing a change.

## Defaults

- **A long-lived team owns a business capability from interface to data.** A team that stays with what it builds feels the consequences of its shortcuts and keeps its checks alive. Teams assembled per project disperse and leave nobody who knows why. Reverse for a short-lived experiment, or where a specialist skill cannot be spread across teams.
- **Knowledge of the hard part stays in the team.** What the model does not record leaves with the people, so give the differentiating part stable developers.
- **The people who model also write code.** A design handed over untouched loses its intent and gets no feedback.
- **Boundary decisions include the teams that must live in them.** Rules issued by a detached group tend to be ignored or to block delivery. Keep experienced designers in application teams.
- **How much is fixed centrally depends on the team and the system.** New teams and risky systems need more agreed constraints than experienced teams on simple ones.

## Autonomy and alignment

Independent teams still need shared standards where they meet: identity, telemetry, interface compatibility, release safety. Offer these as a paved path, meaning templates and a platform that provide them by default, and treat developers as its users. A default is an opinion that constrains, so keep a documented way to depart from it with a reason.

A platform team builds what others consume without filing a ticket. An enabling group teaches and then leaves. A group whose approval every change needs is a queue.

With one or two teams, skip the platform group and keep the shared standard as a template in the repository.

## Signs ownership is wrong

- One routine feature needs work from three teams in order.
- A part has no owner, or changes come mostly from teams other than its owner.
- A team owns more parts than its members can explain or answer for at night.

Move ownership before moving code where that is enough. It is cheaper and reversible.

Verify by tracing the next few planned features to owners. Most should fit one team, and every deployable and store should have exactly one name against it.
