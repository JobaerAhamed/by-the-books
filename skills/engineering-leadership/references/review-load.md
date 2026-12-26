# Changes wait too long for review

If 30 changes arrive each day and people can understand 20, the queue grows by 10. Asking for faster replies hides the gap or lowers attention. More generated changes make this visible because writing has become cheaper while review has not.

First sample recent changes. Separate waiting for a first look, waiting for the author and repeated rounds. Look at size, risk, number of required reviewers and who does most of the work.

| Pattern | First repair |
| --- | --- |
| Many large changes | Split independent behaviour. Around a few hundred changed lines is a prompt to look for a seam, not a limit. |
| Repeated style or simple failures | Automated checks before a person is asked |
| Several approvals on routine work | Remove optional ones after checking ownership and policy |
| Two experts approve everything | Share domains, pair on review and give others responsibility |
| Authors return after days | Fewer changes in progress and an agreed author response time |
| Generated drafts arrive unread | Author reviews and explains them first. Limit concurrent drafts to review capacity. |
| Disagreement about design at the end | A short design check before the expensive build |

## Give changes different depth

A dependency update, a copied setting and an authorisation change need different attention. Use the cost of failure, not whether a person or a tool wrote it. For repetitive changes, review the method and exceptions. For identity, money, destructive work or subtle concurrency, slow reading by a qualified person is part of the work.

One prepared reviewer is often enough for ordinary changes. Add another for a distinct skill or required control, with a named area to check. Two people assigned the whole change can each assume the other found the difficult fault.

An automated reviewer can find candidates for attention. Its approval does not replace a required independent person, and its unverified comments should not create twenty tasks for the author. Measure useful findings and time spent answering it.

## Restore flow

1. Stop adding low-value changes until the oldest important ones move.
2. Group or close duplicate and abandoned drafts, with their authors' agreement.
3. Reserve daily review time and route urgent work visibly.
4. Agree a first-response target, perhaps one working day, that fits time zones. A response can name when a full review will come.
5. Require author evidence: intent, risky part, checks run and what is uncertain.
6. Look again after two weeks at queue age, late defects and reviewer load.

Do not solve overload by silently weakening security, ownership or separation-of-duties rules. If policy requires more capacity than exists, take the choice to its owner: add qualified reviewers, reduce incoming work or revise the policy with accepted risk.

If the queue is short but every review takes days, the problem may be unclear changes or missing context. Adding reviewers will not fix that. If the team's work is safe to integrate without prior review under its agreed method, use that method and check outcomes afterwards.

**Running several coding agents is leading a team:** merges, conflicts, written standards and setup for each new one all take someone's time. Count it before adding another.

**Verify.** Compare arrivals with completed reviews for a week, including rework. The new plan should close the gap through less arriving work, less effort per change or more real capacity. Check later defects to see whether speed came from understanding or rubber-stamping.
