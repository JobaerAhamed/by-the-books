# Should we build this part, or buy, adopt or configure it?

## Sort the parts first

- **What sets the business apart.** Usually a small share of the code. Build it, keep its model visible and clean, and give it people who will stay.
- **Necessary but the same everywhere,** such as accounting, time zones, identity or sending email. Prefer a product, a library or a published model. If it must be built, build only what this system needs. A common problem is no reason to build a general platform.
- **Supporting logic** that is specific to the business but gives no advantage. Build it simply.

Watch where effort goes. Strong developers drift toward infrastructure and tooling, leaving the differentiating part to whoever is free. Writing one page that says what the core is and why, or marking the core modules, costs little and tells reviewers which changes deserve discussion. It reverses when the business changes what it competes on.

## Low-code tools, generators and declarative platforms

They are quick for the common case and can stall on the last part of the requirements, when something needed cannot be expressed. Before committing, list the hardest known requirements and prototype those first, not the easy screens. Ask how custom code is added, how changes are reviewed, tested and rolled back, and how data and logic come out again.

Narrow generation, such as mapping objects to storage or producing clients from a contract, tends to pay because the hand-written escape is small. Generating the whole application tends to confine the team to what the generator foresaw.

The opposite holds for a small internal tool with a short life and no hard requirement: the fast platform is the right choice.

## Adopting a tool or product

Judge fit, maturity and learning cost for this team. Young tools have defects the team will find itself. Read what it installs and what permissions it asks for, and try it in an isolated place first. A forecast that a technology is about to become standard is a guess; adopt it on the need you have now.

Keep the tool behind an interface you own where replacing it is plausible, and translate its model at that edge. A wrapper for a tool nobody would replace is cost without benefit.

Verify by building the hardest requirement in the candidate, and by exporting the data, before the contract is signed.
