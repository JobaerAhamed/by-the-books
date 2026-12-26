## What it does

A model's output is not guaranteed to be right. This skill asks your agent to use a model only where the work needs one, start from real failing inputs and measure whether a change helped. It runs no evaluation by itself.

## When to reach for it

Use it when a model is part of what you ship.

| What you have | Reach for |
| --- | --- |
| Confident answers that are wrong | This skill |
| A new prompt or model that "seems better" | This skill |
| An agent that calls the wrong tool | This skill |
| Doubt whether an AI feature is worth building | [Product engineering](skill:product-engineering) |
| Users who can read each other's records | [Security engineering](skill:security-engineering) |

It is not for setting up a coding assistant.

## How it works

1. The skill asks your agent to start from a failing input it may read and find which stage failed first.
2. It opens the one or two matching references, and the untrusted content one before designing tool or data access.
3. It settles the bar or check before tuning.
4. It reports the failing stage, evidence, smallest change and what would prove it wrong, then re-runs old passes and failures or says what to run.

A narrow question costs the entry and one reference ([how skills load](doc:how-skills-load)).

## What it will tell you

- **Write quality, delay and cost bars before shipping** - a throwaway spike can skip the thresholds. See [success bar](ref:success-bar).
- **Send a small, stable corpus whole before building retrieval** - different reader permissions, or citations to the exact passage, can justify retrieval from the start. See [retrieval need](ref:retrieval-need).
- **Start with one direct call, not a framework or agent** - an existing gateway or framework, or approvals that must survive restarts, can justify more. See [added machinery](ref:added-machinery).
- **Do not count a gain within chance** - a plain fault, such as a variable missing from the prompt, is checked directly, then run against the set. See [version comparison](ref:version-comparison).

## Get the most from it

Give your agent failing inputs and outputs, the rendered prompt, what was retrieved, your limits and which data it may read.

```text
Our support bot quotes refund rules we do not have. Here are five transcripts.
Is the new prompt better than the old one? Both sets of outputs are attached.
Review this agent's tools before it gets permission to send email.
```

A line in your project instructions helps the skill get opened: [copy it from the install page](doc:install#tell-your-agent-to-use-them).

## Common questions

**How is this different from security engineering?**

This one is about a model in your product, including what it may read and do. [Security engineering](skill:security-engineering) is about attackers and access, model or not. A model reading outside text is a reason to open both.

**What does it leave to others?**

It leaves client retries, rendering and general service design to others, and needs a clear yes before touching a live system or spending money.

**What if its default does not fit my case?**

Say what differs, such as a gateway you must use. For what a model supports, check your provider's documentation.

## It's working if

- Your agent asks to see failing inputs before proposing a remedy.
- It names which stage failed, not only that the answer was bad.
- A prompt change comes with a run over the whole set, or a statement that it was not run.
- Tool limits appear in code, not only in the prompt.

## Where it fits

It sits in the middle of building a feature.

```text
product-engineering → ai-engineering → quality-engineering → security-engineering → production-engineering
```

[Product engineering](skill:product-engineering) first decides what is worth building. [Quality engineering](skill:quality-engineering), security and [production engineering](skill:production-engineering) then cover proof, permissions and release.
