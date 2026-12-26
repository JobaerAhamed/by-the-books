# Should these two pieces be one service or two?

Look in three places before deciding, for reasons on both sides. Proposals to split usually bring only one column.

| Look at | Keep one if you find | Split if you find |
| --- | --- | --- |
| The data and its obligations | A stated rule that must hold at every commit, constant joins, or foreign keys that enforce something important | An assessor, contract or policy that names what must be fenced off |
| Production traffic and incidents | Several calls each way to finish one user action | Measured demand that differs in size, shape or resource, or an incident or requirement that says one side must survive the other |
| Change history and plans | The same domain logic edited on both sides | One side changing far more often and holding up or endangering the other, or scheduled variants that will each land on one side only |

One weighty finding can outvote several slight ones. If nothing in the last column has evidence, keep or make it one unit with an internal boundary. A separate vocabulary or model is a reason for a module boundary, not by itself for a deployable.

## Signs an existing pair is cut in the wrong place

- Routine features need coordinated changes in both.
- They have to be released in a fixed order.
- One reads or writes the other's tables.
- Neither can do anything useful while the other is down.
- One has no meaningful name except in terms of the other.
- One is only create, read, update and delete over tables, and its callers hold the rules.

These are signals to investigate, not verdicts. High traffic between two services does not by itself mean the boundary is wrong. A card-token vault, a permission service or a signing service may be called on every request and still be right, because the purpose is a small protected surface. Compare the interaction with the reason the split exists. If that reason still holds, keep the boundary and make the call cheaper, shorter or safer to lose. If nobody can name a reason, merge or move the boundary.

Merging is not the only possible answer:

- **Move the boundary** when one capability sits on the wrong side. Follow the rule that keeps changing on both sides and give it one home.
- **Merge** when the two share a transaction, or almost all their changes.
- **Leave it** when shared changes come from a temporary migration or one large feature.
- **Fix the contract** when the coupling comes from exposing internal structure, not from the division of work.

## Reading co-change evidence

Count, over several months, the changes that touched both sides and divide by the changes that touched the smaller one. Compare that ratio with other pairs in the same system. Exclude bulk edits such as formatting, dependency upgrades and generated files. Two repositories hide co-change from a single log, so join on ticket numbers or release dates. A ratio well above the rest is worth a conversation; there is no universal threshold.

## If the answer is to split

- Start coarse. It is cheaper to divide a service later than to rejoin two that own separate data.
- Keep records governed by one rule at commit time (an aggregate) in one service.
- When dividing a service that has callers, leave the existing interface in front, so the division stays an internal detail.
- Say what the callers do when the new service is unavailable, before it is built.

## If the answer is to merge

Merge the code and release first, then the data. Keep both old interfaces answering until their callers have moved. The former boundary remains useful as a module boundary, so keep the check that guards it.

Verify by predicting before the change: name the last ten features or incidents and mark which would have touched one side only. If the new boundary improves none of them, ask for other evidence from the last column above and how the boundary meets that need. Without either, it solves nothing yet.
