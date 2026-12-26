# Other parts must react when something happens

A **domain event** is a past-tense fact the owner records for others to act on.

## Call or record a fact?

| The reaction | Do |
| --- | --- |
| Can refuse the change, or supplies an answer it needs | Call first and use the result. If the call also changes something elsewhere, treat it as a process over several owners |
| Belongs to the same rule, such as a total after adding a line | Update directly in the same operation |
| Is local and cheap, and may be lost | Call afterwards, with its failure contained |
| Must happen, but may happen later | Record a fact in the same commit, act on it afterwards |
| Belongs to other teams, or there will be more of them | Record a fact and publish it |

An event used as a question is the common misuse. Placing an order, emitting "credit check requested" and showing "confirmed" announces something undecided. If the check really runs later, the order is pending, and the process has to say so.

## Record it with the change

The owner of the change creates the fact, saved in the same commit. A separate step publishes it (transactional outbox).

- Publish before commit, and the commit fails: others act on something that never happened.
- Commit and then publish, with a crash in between: the change is real and nobody hears.
- Send the email inside the transaction: a rollback cannot recall it, and a slow mail server holds the transaction open.

The publishing step can run twice for one fact, so give each fact an identity, and let a reaction with an effect claim that identity uniquely in the same commit as the effect, or pass it to a receiver that deduplicates on it for as long as repeats can come. Where neither is possible, as with much outgoing email, a crash can lose or repeat the effect: record the attempt first, and let the business choose whether an unknown one is repeated or handed to a person. Checking first and recording afterwards lets two deliveries both act. A publisher that reads "everything after the last number seen" can skip a fact whose transaction commits late, so mark facts as sent or read the store's log.

If losing an occasional reaction is acceptable, as with a cache hint, a plain call after commit is enough. Do not build publishing machinery for it.

## Name and content

Use the past tense and the business's words: `InvoiceFinalized`, `ShipmentRefused`. `InvoiceUpdated` makes every reader compare fields to guess why. `SendInvoiceEmail` is an instruction, and it hard-codes who reacts.

Decide what each reader needs to interpret the fact later:

- **The values as they were:** amount, currency, tax rate, price version, when it took effect. A reader who gets only an identifier and fetches the invoice an hour later sees today's state, perhaps already credited.
- **Identifiers**, for linking and for fetching what should be current.
- **The reason**, if it changes the reaction. Cancelled by customer and cancelled for fraud lead to different letters.

An identifier alone suits readers that always want the present, such as a search index. It also suits sensitive content that should stay behind the owner's access control. Leave personal data out unless a reader needs it, since copies spread and are hard to erase.

Every field becomes a commitment, so add the ones with a known reader and not the entire record. Passing a whole structure to a reader that needs one field (stamp coupling) makes unrelated changes breaking. It earns its place where a chain of reactions with no coordinator must carry the state along. Keep facts for internal use apart from those published to others. Internal ones can then change with the model.

Say whether an amount is a change or a new total. "Two added" must be applied once and none may be skipped. "Now 14" can replace an older value if readers can tell which is newer. Readers who confuse the two corrupt their figures without an error.

## Corrections

A published fact is not edited. Publish another: `InvoiceVoided`, with the identifier of the first. Readers must already know that such a fact can come.

## Not the same as event sourcing

Recording facts for others does not make them the source of truth. Rebuilding state from events adds replay, versioning and erasure problems. Choose that for its own reasons, such as needing full history as the basis of calculation.

## Verify

At the owner, assert that the operation records exactly the expected fact, and none when it refuses. This needs no messaging stand-in. In a test environment, fail between commit and publish and confirm that the fact is still sent. Process one fact twice and expect one effect. Change the source record after publishing and check that a late reader still produces the right document.
