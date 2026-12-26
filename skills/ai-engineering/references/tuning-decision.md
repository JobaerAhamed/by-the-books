# Someone wants to fine-tune a model

Tuning changes how a model tends to respond. It is an unreliable way to add facts that change, cannot cite where a fact came from, and leaves you with a model to serve, evaluate and replace.

Try better instructions and examples first, since many apparent model limits are weak instructions.

**Sort the reason given**

| Reason | Position |
| --- | --- |
| "It does not know our products or policies" | Supply facts per request. Tuning on documents may teach their style and leave facts blurred and stale |
| "It is only 70% right" | Diagnose first. The number names no cause |
| "It ignores our format" | Schema constraint and validation first |
| "The style or judgement is off despite good examples" | Good candidate |
| "The prompt is huge because it holds 40 examples" | Good candidate if volume repays the work |
| "It must run offline, faster or cheaper than the good model can" | Good candidate: tune or distil a small model |
| "We need to stand out" | Not a reason until a measured defect is named |

Do not demand more prompt work from a team that has already shown the defect with the right context, several curated examples and scores on a held-out set. Likewise a hard device limit makes a large prompted model irrelevant except as a teacher or a reference score.

**Before starting, write down** the prompted baseline and its score, the target, the slices that must not regress, who will retrain it, the serving cost, the licence and data permissions, and what would make you abandon it. Confirm in the provider's current documentation that tuning is offered for the model you would use, since providers differ and change, and design around it only then. Check that the provider's terms allow using one model's outputs to train another.

**Run a pilot, not a programme**

1. Build a clean held-out set first and keep it out of training.
2. Prove the pipeline by overfitting a handful of examples. If it cannot memorize ten, suspect the template, masking or learning rate, not the idea.
3. Train on 50 to 100 excellent examples. Use a parameter-efficient method such as low-rank adapters (LoRA) unless there is evidence that full tuning is needed: it trains a small fraction of the weights and is cheaper to repeat. Its serving overhead depends on whether adapters are merged or loaded dynamically, so measure it.
4. Use exactly the same chat template, separators and system text in training and at inference. A mismatch in whitespace or special tokens can erase the gain with no error.
5. Compare the tuned model using its best prompt with the prompted baseline using its best prompt.
6. If it helps, plot scores at 25%, 50% and 100% of the data. A rising curve argues for more examples. A flat one argues for better or different ones.

No gain from a sound pilot is evidence against scaling up, not proof, since some narrow behaviours need more data. Look at the errors before collecting thousands of labels.

**Distilling.** Generate outputs with the strong model, filter them by verified correctness, and train the small one on realistic inputs. The small model also learns the teacher's mistakes, so set the bar on human-checked truth and not on agreement with the teacher.

**After release.** Tuning for one behaviour can damage others, including refusals and safe handling, so re-run the general and adversarial slices. A new base model may beat the tuned one. Keep the data, recipe and evaluation set, which outlive the weights.

**Verify.** On held-out cases, report prompted baseline, tuned model and the base model with the tuned model's prompt. The last shows whether tuning did the work or the new prompt did. For devices, measure on the slowest supported device with a cold start.
