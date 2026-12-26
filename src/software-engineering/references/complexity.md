# Is this design too complex, and is it worth restructuring

Judge a design by what the next change costs someone who did not write it. Look hardest where people work most.

**Plan a coming change on paper.** List the edits in order and what each one rests on. Where you cannot tell whether the list is complete, find what ties the parts together and make a break in it fail loudly, with a type, a shared definition or a test. Do that first, since a missed place shows up in production. Where an edit depends on knowing call order, flags or globals, move that knowledge behind the call. Where one decision, such as a tax rate, turns up in several edits, give it one home.

Then plan the same change against the proposed design. If the list is no shorter, no surer and needs no less knowledge, the proposal only moves code around. A longer version that shows a hidden link is the simpler one.

**Make each module worth learning** (a deep module). Weigh what a caller must know against what the caller is spared. `sendReceipt(orderId)` that settles the template, language, channel and retries saves four subjects. A class that hands five options on to a mail client saves none and adds a name to learn. Let a module own one decision, such as how receipts are delivered, so that revising it touches one place. A getter and setter for each private field hides nothing. Keep core rules free of transport, framework and storage details when those are likely to change or the rules need testing alone, with adapters converting in and out. For a small script this is ceremony.

**Review each addition by the same standard.** Most designs get worse through additions that each looked harmless, and undoing them later costs far more than turning each one down. Within ordinary work, spend a little time on design: rename, extract, and delete what this change made obsolete. Keep those as steps apart from the behavior change, and out of a hotfix. A cleanup project is different and needs its own approval.

**Argue for it in terms of speed.** The case for restructuring is that the next features in this area will be cheaper and safer. Name them. Code that works, is not changing and is not read repays nothing, however ugly. "This is not clean" persuades nobody and should not.

**Ask three questions of the design.** Would a change to one format, such as a date in an export, need edits in two places? Does this function do anything besides pass its arguments on? Could you name it, and could a caller use it, without an explanation of the insides? A bad answer is a reason to look again and does not decide the matter: a function that only forwards may restrict access or adapt a foreign interface, and then it is doing its job. A metric threshold settles none of this. Sketch a second design before choosing.

**Keep to the existing convention.** A reader can reuse what they learned only if like things are done alike. Change a convention only for new knowledge and a gain that repays converting every old use. Do not force unlike things into one shape.

**Verify.** Name the likely change and what gets easier about it. Count the places it would touch before and after.
