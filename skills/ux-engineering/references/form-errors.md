# When a form should validate, and how it reports problems

**The submit button.** Keep it available by default and answer with what is missing. A greyed button gives no reason, is often skipped by the keyboard, and is hard to read. On a long form the missing field may be out of view.

Reverse this when:

- The obstacle is not something the person can fix in this form: a second approver has not signed, an interlock is open, a file is still uploading. Then block the action and state the reason beside it.
- A request is in flight. Prevent a second submission and show that it is working.
- Pressing would do nothing and the reason is obvious, such as Send beside an empty message box.

A blocked control in the interface is only a cue. The system that performs the action still has to refuse it.

**When to check.**

| Moment | Use it for |
| --- | --- |
| While typing | Helping someone meet a rule that is already stated: password rules, remaining characters. Show progress, not failure |
| After they change a field already marked wrong | Clearing the error as soon as it is fixed |
| On leaving a field | A completed answer whose problem is costly to learn later, such as a taken username. Not an empty field someone merely passed through |
| On submit | Everything, including rules that involve two fields |

Submit-time checking is the safe default because the person has finished. Checking on each keystroke marks "a" as an invalid email before the "b". Checking on leaving fires when someone switches to a password manager. If the project already validates on leaving, keep it, and suppress errors on untouched and empty fields until submit.

Late answers from a server check need care: a result for "sam" can arrive after the person typed "samira". Show a result only if it comes from the latest check and the value and other inputs it used are unchanged.

**Reporting.**

1. Keep everything entered. Explain when something must be entered again, such as a card security code.
2. Put a message by each field, connected to it for assistive technology and marked by more than colour.
3. If problems can be off screen, add a summary at the top that lists each one, links to its field and receives focus. On a short form move focus to the first problem.
4. Report all known problems together. One at a time turns three mistakes into three submissions.
5. Map each server-reported problem to its field. Put those with no field in the summary. Leave the response format as it is.

**Wording.** Say what is wrong and what to do, using the label's own words. Separate the causes.

| Cause | Weak | Useful |
| --- | --- | --- |
| Empty | Required | Enter your date of birth |
| Impossible | Invalid date | Date of birth must be in the past |
| Too long | Max length exceeded | Shorten the description by 34 characters |
| Taken | Error 409 | That workspace address is taken. Try acme-uk |
| Declined | Payment failed | Your bank declined this card. Use another card or contact the bank |
| Our fault | Something went wrong | We could not save this. Your answers are still here. Try again |

Do not blame, joke or apologise at length. A fault in the service should not read as a mistake by the person.

**Exceptions to being specific.** For sign-in, account recovery and registration, follow the project's security rule on what may be revealed. "Email or password is incorrect" is deliberate. For fraud declines, say what the person can do without describing the check.

**After a timeout on a payment, booking or send, the result is unknown.** Do not report it as failed or invite an immediate repeat. Show it as pending, ask them not to repeat it yet, and find out the outcome. Offer another attempt only when the system can recognise the repeat, or once it reports a definite failure; finding no record is neither.

**Warnings differ from errors.** An unlikely but possible value gets a question and can be accepted.

Verify by submitting empty, then with two bad values, then with a server-side rejection. Focus lands on the summary or first problem, each message names a fix, and valid entries survive. Repeat with the keyboard only.
