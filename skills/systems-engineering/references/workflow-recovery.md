# A multi-service process failed part way

An undo step is not a rollback. A rollback erases work nobody saw. After a commit in another service, the customer may have read the receipt, the warehouse may have picked the goods, and the undo can itself fail. Treat a refund or a released booking as a new business action with its own record.

If a process is stuck in production now, establish what actually happened in each service before re-running or undoing anything. A timeout is not a failure. Query the provider or service by the identifier sent, using access you have been given. A lookup that finds nothing does not prove the action will never happen, since the request may still be in flight; an empty result settles it only when it comes from the authoritative record, read after the first attempt can no longer take effect. Repeating, refunding or undoing on a guess can duplicate an effect or cancel one that should stand. Once the outcome is known, propose the retry or reversal and let the owner of the process approve it. While it is unknown, unless repeating is harmless, repeat only with the same operation ID and arguments while the receiver still deduplicates that ID. Where neither that nor an authoritative read settles it, leave the step pending and hand it to a person.

## Assign an outcome to each step

| Kind of step | On failure |
| --- | --- |
| Before the decisive step, reversible | Stop. Reverse what was done, in an order the business accepts |
| The decisive step, often the charge or the commitment | Learn its real outcome before moving either way |
| After it, repeatable | Retry with spacing up to a limit, then hand to a person |
| After it, not safely repeatable | Query the outcome. While it stays unknown, park for a person |
| Secondary, such as a receipt or survey | Retry separately. Do not fail or reverse the main outcome |

Prefer going forward once the main outcome stands. A paid order whose label service is down needs a retry in ten minutes, not a refund. Reverse when the business has defined reversal, the remaining step cannot succeed, or waiting causes more harm. The law or a contract may require prompt reversal, and that settles it.

A permanent failure, such as an address that does not exist, gains nothing from retries. Separate it from a temporary one, and go straight to the defined alternative.

## Order the steps

Schedule the steps most likely to fail at the start, when abandoning the plan costs least, and the steps hardest to reverse at the end, after every check that could cancel them. Give each irreversible step an undo path or an explicit note that none exists. If the plan cannot learn what it needs without such a step, first look for a reversible experiment that teaches the same thing. Otherwise take the step early only with explicit authorization and every precondition met, and record why.

For an order this usually gives: validate, reserve stock, authorize payment, commit the order, capture, ship, then notify. Moving one step can remove a whole compensation. Requesting the carrier label only after picking is confirmed means an order that falls short at picking has no label to void. The cost is that the warehouse cannot print the label ahead of the pick.

## State that makes recovery possible

Persist for each instance: identity, current state, steps completed with the identifiers returned, attempts, last error, and when it should next be examined. Write the intention before making an external call and the result after it. Otherwise a crash leaves a charge nobody knows about.

- A worker finds instances past their deadline. Waiting for an event that will never arrive is the most common way to be stuck.
- Limit attempts and space them out. Then move the instance to a visible queue with enough context for a person to act.
- Give that person safe actions: retry the step, mark it done with evidence, or reverse. Editing the database by hand is a sign these are missing.
- Two workers may pick up one instance, or a late reply may arrive after a timeout. Make each transition conditional on the expected current state.

A compensation needs the same care: its own identity so it is not issued twice, retries, and a path to a person. Consider what it cannot restore. A refund may lose fees, and a released seat may already be sold.

## A concrete interleaving

The worker charges the card and the reply is lost. A timeout handler marks the order failed and releases the stock. The customer tries again and is charged a second time. A longer timeout does not repair this. The repair is a recorded "charge outcome unknown" state that blocks a new charge for the same order until the provider, queried with the original key, shows the charge, or its authoritative record shows none after the first attempt can no longer take effect. The stock is not released on a guess.

Verify in a test environment by stopping the process after each external effect and before its result is recorded, then restarting. Check that no effect happens twice and that each instance ends completed, reversed or visible to a person. Also make a compensation fail and confirm that somebody would know.
