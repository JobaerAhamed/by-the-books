# How skills load

You install the skills once. Your agent then reads only as much as a task needs, in three layers.

| Layer | What loads | When | Rough size |
| --- | --- | --- | --- |
| Discovery | The name and description of each installed skill | At the start of a session. Some programs load the names alone, see [compatibility](compatibility.md) | About 1,600 tokens for all of them, less for names alone |
| Entry | `SKILL.md` | When the agent opens the skill | About 1,100 to 2,400 tokens |
| References | One file under `references/` at a time | When the task needs it | Up to about 1,300 tokens each |

The sizes are estimates from one tokenizer, not measurements inside an agent. `pnpm run budget` prints them for every skill.

The entry says which references to open, and asks the agent to open the one or two that match before it answers. A narrow question needs the one that matches, a review needs those the change touches, and a full design follows the reading path the entry names. The entry holds the main rules with their exceptions and safeguards, so it is written to be safe even if no reference is opened.

## Getting skills opened

Installing a skill does not make an agent open it. Add [the line from the install page](install.md#tell-your-agent-to-use-them) to your project instructions.

Larger models often open a skill without the line and smaller ones rarely do. A named skill can still be the wrong one, because the agent may open only a neighbouring skill.

## Choosing skills

You usually do not need to choose. Install the collection and your agent can open the skill a task calls for, though it does not always. To take only some, pick them from the [skills list](../../skills/README.md). Each folder works alone.

Where two skills sit close together:

| The question is about | Start with | Not |
| --- | --- | --- |
| What a screen should do or look like | UX engineering | Frontend engineering, which covers how it is built |
| What a business rule allows | Domain engineering | Data engineering, which covers how it is stored |
| What a caller sees | API engineering | Data engineering, even when a table sits behind it |
| How one module is built | Software engineering | Systems engineering, which covers the shape between parts |
| What to build at all | Product engineering | Delivery planning, which orders work already chosen |
| Ordering and estimating work | Delivery planning | Engineering leadership, which covers people and teams |

## Known gaps

- Context use depends on the agent.
