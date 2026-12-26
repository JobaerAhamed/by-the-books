# The code and the staff use different words for the same thing

Tickets need translating, new developers ask what an `Entity` is, and a report titled "active accounts" counts something nobody recognises.

The aim is one **ubiquitous language**: the words the staff say are the words in code, tests and discussion, inside the area where they mean one thing. Friction in saying a rule with the model's words is a finding about the model.

## Decide whether the name is wrong

Rename when people who run the business would need the term explained, when one thing has two names in code, or when the behaviour has moved and the name has not. A misleading name is the most urgent: `customer.approved` that now means "email confirmed" will be used for a credit decision by someone who trusts it.

Leave it when the thing is technical, such as a retry queue, or when the old name is consistent, understood and merely unfashionable. A rename touching hundreds of files to swap two synonyms costs review time and history, and prevents no mistake.

Check for a hidden difference first. If staff say both "client" and "account holder", ask for a case where someone is one and not the other. A parent who opens a child's savings plan is a client and not the holder. Those are two concepts, and renaming both to one word would delete a distinction the business uses.

## Whose word?

- Use the word of the people who do the work in that area. When two areas differ, each keeps its word inside its own module, with one stated translation.
- When experts contradict each other, bring a concrete case and ask each what happens. The disagreement may be two regional rules or an undecided policy. Choosing a compromise word in code settles it by accident.
- When a published standard has a term, do not reuse it for something else. If yours differs, choose another word.
- Name operations and states as well as things. "Lapse" and "surrender" end a policy with different consequences, and `deactivate` hides which one happened.
- Do not translate to be neutral. `Party`, `Item` and `Record` avoid the argument and tell the reader nothing.

If the business language differs from the code language, agree on one translation per term and write it down. Where no exact equivalent exists, as with many legal terms, keeping the original word is clearer than an approximation.

## Where the old name has escaped

Inside the code, rename in one step if the tools allow, after checking whether the name is used by convention in a serialized payload, column mapping, stored type or enum name, queued job or reflection lookup. Pin the old outside name explicitly wherever it is. Stored columns, published fields, event names, exports and reports have readers you cannot edit.

1. Rename internally and map to the old outside name at the edge.
2. Put a note in the one mapping, so that the difference is found once and not rediscovered.
3. Rename the outside form only as its own compatibility-managed change, if it is worth it at all.

Separate the rename from any change in behaviour. When both arrive together, reviewers cannot tell which difference was intended.

## Keep it alive cheaply

A short glossary helps if it holds what the name does not say: the test for membership, a case that does not count, and when the thing starts and ends. "Active member: has paid for the current month and is not suspended. Guests do not count." A list restating the names will be ignored. Put the definitions where the code is changed, and remove an entry when nobody uses its word.

## Verify

Put a rule from the code, in plain words, to someone who does the work and ask them to correct it, if you are authorized to contact them and share it. Otherwise give the user the question. A nod is weak evidence, and a correction is useful. Give them one borderline case and check that the code gives the same answer. After a rename, search logs, exports, saved queries and messages for the old name, and confirm that each remaining use is the deliberate edge.
