# The system has many parts and nobody can place things: should we adopt a system-wide scheme?

A system-wide scheme is a small set of rules that lets someone say where a new responsibility goes without knowing every part. Have it prove itself on real concepts before anyone must follow it.

## Rule out the other causes

- **Tangled dependencies, unclear data ownership or missing module boundaries** make placement hard too. Repair those first.
- **Complexity the design added** can be removed, and a scheme laid on top only hides it.
- **Complexity that comes from the problem** has to live somewhere. Choose one place for it and keep the rest simple.
- **Names that do not match the business** send people to the wrong module. Start with names and boundaries taken from business capabilities.

## Test a candidate on real concepts

Write the scheme as one paragraph with examples. Take a sample of concepts the system already has and place each by that paragraph alone. If people argue about where the concepts go, do not adopt it. With a poor fit, go without, or people bend the model to satisfy the scheme.

A candidate worth trying where it fits is to sort concepts by how often they change. A railway has its track and stations, which rarely change, a timetable revised each season, and the trains running today. A new "platform closed this morning" notice belongs with today's running. It may refer to the timetable and the station, but neither refers back to it. Where concepts sort cleanly like this, make dependencies point one way, from what changes often toward what is stable. Placement becomes consistent, at the price of a few local compromises.

Most domains do not sort this way. Technical layers such as web, service and storage are a different thing and do not tell anyone where a business concept belongs.

## Adopt it in small steps

Apply the rule to new work and to code already being changed. Once it has proved useful, check the direction of dependencies in the build. Revise it as understanding grows, and abandon it when the cases that do not fit keep accumulating.

Verify by asking two developers separately to place five upcoming features. Agreement is evidence the scheme helps. Disagreement means it adds vocabulary without guidance.
