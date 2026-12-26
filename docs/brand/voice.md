# Voice and naming

Write like the engineer who keeps the references in order. Name the file, the reader and the decision. Give a reader enough to skip a reference confidently. A little life is welcome, hype is not.

Speak to the reader about their work. A count of skills or references is a fact about cost and coverage, never the reason to install. Use “you” for the engineer and “the agent” for the software. In instructions written for agents, use the imperative.

## Where the words appear

- **Docs** address the person or agent doing the work. Start with a condition and an action. Put the answer first.
- **README** lets a stranger understand what this is in thirty seconds and install it with one command. It lists every skill, and states each caveat once, where it matters.
- **Site** gives visitors the idea in one line, follows it with a concrete example and names every link's destination.

Say what is true and tested, in words a newcomer knows. Maintainer terms such as the names of release statuses stay on maintainer pages.

## Six edits

| Place | Before | After |
| --- | --- | --- |
| Docs | Review the relevant materials as appropriate. | If the change adds a retry, open the reference on idempotency. |
| Docs | Something went wrong! | The entry points to a missing reference. Check the filename and rebuild the package. |
| README | Meet your new team of experts. | By the Books is a set of portable Agent Skills for software work. |
| README | Trust this skill with your next release. | The collection is experimental. Until version 1.0, any release may change names or files. |
| Site | Unlock the full power of contextual knowledge. | Good engineering, written down for agents. |
| Site | Learn more | Browse the skills |

The docs edits illustrate wording for a particular task or error. Use the actual condition and filename when available.

Write **By the Books** in titles, prose and navigation. Keep the lowercase “the” and the plural “Books”. Use “the collection” after the first mention. Avoid “By The Books”, “By the Book”, “BTB” and “BTB Skills”.

For a first mention, use “By the Books is an open-source collection of portable Agent Skills for software work, released under the MIT license.”

## Names

Use sentence case for a human label, such as **API engineering**. Keep established initialisms uppercase. Use the exact ID in commands, paths and code, such as `api-engineering`. An ID carries no prefix, puts the subject first and the kind of work last, and separates words with single hyphens. Never translate an ID or add a prefix. A host that loads plugins may add the plugin's name itself.

## Vocabulary

| Use | Meaning | Avoid |
| --- | --- | --- |
| Skill | A folder of Markdown with an entry and references | Expert, bot |
| Entry | The short file the agent always reads when it uses the skill | Full manual |
| Reference | One of 20 to 40 files per skill, each answering one question | Dump, mega-guide |
| Factory | The build process that reproduces packages from one source of truth | Magic, content engine |
| Candidate | A release status, on maintainer pages: not yet measured | Proven, production-ready |
| Portable | Describes the Markdown format | Works everywhere |

## The three budgets

Keep this order and wording in compact labels.

- **Discovery small** means a short description, the only part every session pays for.
- **Execution adaptive** means the task determines which references the agent opens.
- **Knowledge unlimited** means the references can grow independently of the entry. It describes the collection's design, without promising unlimited context.
