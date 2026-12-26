# One business action changes state held by several owners

Placing an order touches payment, stock and delivery. If all the state is yours and the business needs all or nothing at every moment, put it under one owner, or use one local transaction where the owners already share a store. For separate stores, check whether every participant supports a transaction mechanism that someone operates and that gives the required guarantees. In a two-phase commit, a participant that has voted yes holds its locks until it hears the decision, so a stalled coordinator leaves others blocked. Otherwise move the rule's state together, or run a process whose intermediate outcomes the business has accepted. Assume an outside party such as a card processor cannot join your transaction unless its contract explicitly supports that. A process will be seen half finished, so design the halves.

Payment must precede dispatch however the parts are deployed. A design can add coordination but not remove that.

## Give the process its own record

A sequence of local transactions with a compensating action for each step that can be undone is a **saga**.

Keep what has completed, what it waits for, since when, and the identifiers used with each owner. Do not infer progress from other people's tables. Name states as the business would, "awaiting payment" or "payment taken, dispatch failed", and show customers no state you may have to withdraw without saying so.

Schedule the steps most likely to fail at the start, when abandoning the plan costs least, and the steps hardest to reverse at the end, after every check that could cancel them. Give each irreversible step an undo path or an explicit note that none exists. If the plan cannot learn what it needs without such a step, first look for a reversible experiment that teaches the same thing. Otherwise take the step early only with explicit authorization and every precondition met, and record why.

Record the intention to do an outside step before doing it. If the process stops in between, the record says that something may have happened, and recovery can ask.

## Decide per step

| Step outcome | Do |
| --- | --- |
| Refused, such as card declined | Choose the business alternative: another card, or release the stock |
| Unknown, such as a timeout | A lookup that shows the result settles it; one that finds nothing does not, since the request may still land. Unless repeating is harmless, repeat only with the same operation identity (idempotency key) and content while the other side still deduplicates on it, or when the authoritative record, read after the first attempt can no longer take effect, shows nothing. Otherwise leave it pending until a definitive answer or a person settles it |
| Temporarily unavailable | Retry with the same operation identity until a stated limit, then hand to a person. If the other side does not honour one and the request may have reached it, treat the outcome as unknown |
| Failed after the point of no return | Go forward: retry, substitute or resolve by hand |

Treating a timeout as a refusal is how customers pay twice, or get goods for free after a mistaken release.

Mark the point of no return. Before it, steps can be compensated. After it, only completion makes sense. If the parcel has left, failing to print the invoice is no reason to refund.

## Compensation

It is a business act with its own rules, record and failure state. A refund can take days, lose the fee and show on a statement. Someone may have acted on the state in the meantime. Some acts have no compensation, such as an email or a disclosed document, so those go last or are phrased conditionally.

Where possible, avoid the need for one: reserve, then confirm. A card authorisation or a stock hold can simply be released where a charge and a decrement must be reversed.

Compensate what is known to have happened. A handler that refunds on any error will refund a charge that was never made, or cancel an order whose only fault was a failed receipt. Do not refund or release on a guess about what the first attempt did. A hold may still expire on its agreed terms. A cancellation sent too early can be overtaken by the original. Send one only if it is tied to the original operation's identity, has no effect when nothing happened and also stops a late arrival; otherwise leave the case pending for a person.

Name the primary outcome. Receipt, points and analytics are retried or flagged on their own, and do not fail the order.

## Deadlines and late arrivals

Every waiting state needs a time limit and a decision for when it passes. It also needs a decision for what arrives afterwards:

1. 10:00, stock is held for 15 minutes and the customer goes to pay.
2. 10:15, the hold expires and the stock is sold to someone else.
3. 10:16, "payment succeeded" arrives for the first order.

Ignoring step 3 keeps the money and sends nothing. Options are to take new stock if there is any, refund with an explanation, or make the hold outlast the longest payment. Similar cases are a cancellation while dispatch is under way and a reply for a process already closed. Write a transition for each, or a queue that a person looks at.

Expiry and confirmation can race. Both must change the process record conditionally, so that one wins and the other sees it. That settles only your record. The holder decides whether its hold is still live, so a confirmation can still be refused and needs its own transition.

## Who drives

One coordinator (orchestration) suits many failure paths; reacting to each other's facts (choreography) suits short flows with few. With events, put one correlation identifier in each, so a single process can be reconstructed. One team owning the whole flow can well coordinate it, while across teams reacting to events keeps their ownership apart.

## Verify

In a test environment, stop the process after each step in turn, both before and after the outside effect, and restart it. It should reach a named end without a second charge. Then deliver a late success, a duplicate reply and a cancellation midway. Make a compensation fail and confirm that someone is told.
