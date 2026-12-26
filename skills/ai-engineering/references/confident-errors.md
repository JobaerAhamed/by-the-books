# It states wrong things with complete confidence

For a hallucination or any other confident error, ask one question of each wrong answer: was the correct fact in the text the model received? The remedies do not overlap.

**The fact was absent.** Supply it, or make "not found" an acceptable outcome. Instructions to be accurate do not add knowledge. Check first that the system holds the fact in readable form.

**The fact was present.** Look for a conflicting older passage, a value cut off from its label, a question with a false premise, too much surrounding material, or arithmetic across passages. Remove superseded text, state which source wins, send fewer passages, and do the calculation in code.

**The fact was present, and the answer follows the usual convention instead.** A widespread convention carries weight of its own. If your return window, default unit or coding rule differs from the norm, the familiar value can override the supplied one, and it looks entirely plausible. The same pull answers the ordinary version of an unusual request, or does only the familiar part of it. State the exception as an explicit departure from the norm, include such cases in the evaluation set, and check each requested part of the output separately.

**The question cannot be answered.** Give an explicit way out: a "not enough information" value, a clarifying question, or a handoff. Show examples of when to use it. Without that path a required answer field forces an invention.

**Making claims checkable**

1. Ask for the supporting passage identifier and a short quotation with each factual claim.
2. In code, confirm that the identifier was among those sent and that the quotation occurs in that passage, after whitespace normalization. This catches invented citations.
3. Check that the passage supports the claim. A real quotation can support a different claim, and this step needs a calibrated grader or a person.
4. Show the source to the reader where the reader can judge it.

A correct citation proves provenance. It does not prove that the source is current or right.

**Confidence.** A model saying "I am 95% sure" is generated text. Token probabilities where the provider returns them, agreement across repeated samples and retrieval scores can be useful signals, but each needs testing on labelled cases: group by signal and compare with the observed error rate. Repeated samples can agree on the same mistake. Use a signal only if its high group really is more accurate.

**Tune declining as a trade.** Report two numbers together: how many questions it answers and how often those answers are wrong. For example, 95% answered at 12% wrong may become 80% answered at 3% wrong. Which is better depends on the cost of a wrong answer against a handoff. Track answerable questions that were wrongly declined, or a system that refuses everything looks perfectly safe.

| Stakes | Default |
| --- | --- |
| Brainstorming, drafts the author will edit | Allow unsupported ideas, labelled as suggestions |
| Product facts, support answers | Answer from supplied sources, decline otherwise |
| Money, health, legal rights | Return the governing record or fixed approved text, with a person where policy requires |

For values that already live in a structured record, such as a warranty period or an account balance, fetch the value and insert it in code. The model may write the sentence around it.

**When declining is the wrong default.** If general knowledge is what users came for (explaining a concept, rewriting text), insisting on a supplied source makes the feature useless. Restrict the rule to claims about your products, records and policies. If a wrong answer costs less than a delay and is easy to notice, accept more coverage.

**Verify.** Build three small groups: answerable from the context, unanswerable, and answerable but contradicted by an outdated passage. Expect an answer, a decline and the current value. Then remove the key passage from the first group and confirm those answers turn into declines.
