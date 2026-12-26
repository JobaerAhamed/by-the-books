## What it does

Security advice should name the attacker, what they send and what they get.

The skill has your agent look for where untrusted input can affect something, then deal with that path.

## When to reach for it

Use it when a change involves identity, permission or input from a stranger.

| What you have | Reach for |
| --- | --- |
| A route that loads a record by the ID in the request | This skill |
| A key that was committed or logged | This skill |
| A feature where the server fetches a URL a user typed | This skill |
| A live service that is down or erroring after a deploy | [Production engineering](skill:production-engineering) |
| A test plan for a feature with no security question | [Quality engineering](skill:quality-engineering) |

A signed-in user is not automatically allowed to do everything.

## How it works

The skill sets your agent these steps.

1. Find the trust boundary the change crosses: who sends the input, what proves it and what it can reach.
2. Build on your existing sign-in and permission code, and open the references for the inputs and routes involved. A design starts with [threats](ref:threats).
3. Lead with the concrete attack, the smallest fix and what that fix costs.
4. Outside production, show the forbidden request refused and the allowed one working, and say what could not be confirmed.

A review opens only the references for what it touches ([how skills load](doc:how-skills-load)).

## What it will tell you

- **Check this caller against this record on every path** - a share link whose long, random, revocable token is itself the permission is the exception. See [object access](ref:object-access).
- **A permission check that cannot run refuses** - a recent cached decision can stand in for a stated time, so say how long a revoked user keeps access. See [guard failure](ref:guard-failure).
- **Revoke a public or misused credential at once** - a data encryption key is different, and is kept until the data is re-encrypted and verified. See [exposed secret](ref:exposed-secret).
- **Hold a model's consequential writes for a person to approve** - where people would approve hundreds a day, narrow the tool with low caps instead, and keep a person for irreversible or uncapped actions. See [model input](ref:model-input).

## Get the most from it

Say who the users are, what each may do, where input comes from and which environment is safe to test in.

```text
Can a user of one company download another company's invoices here?
We pushed an API key to the repository an hour ago. What now?
Threat model this design for letting users import data from a URL.
```

To make your agent more likely to open it, copy [the line on the install page](doc:install#tell-your-agent-to-use-them) into your project instructions.

## Common questions

**How does it differ from quality engineering?**

[Quality engineering](skill:quality-engineering) asks whether the product does what it should. This one asks what someone can make it do that it should not.

**Will it act on live systems for you?**

It asks for authority, and a statement of what will break, before anything live is revoked or deleted. A found credential is not tried unless that check is authorised.

**What if a mandated platform rules out its default?**

The skill keeps mandated platforms and works within them, so say what is fixed when you ask.

## It's working if

- Your agent describes an attack as a request someone could send.
- Fixes come with a refused case and an allowed case.
- Before touching a live secret it says what will break.
- It says what it could not confirm.

## Where it fits

It checks the built change before release, wherever a trust boundary moves.

```text
systems-engineering → api-engineering → software-engineering → security-engineering → production-engineering
```

[Systems engineering](skill:systems-engineering) and [API engineering](skill:api-engineering) set the boundaries and what callers see, and software engineering builds within them. A design review for threats comes earlier, before the code exists.
