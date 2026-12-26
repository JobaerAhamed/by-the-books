---
name: ux-engineering
description: Use this skill when people get lost or stuck on a screen, abandon a form or checkout, click the wrong row, miss an update, or say a page looks busy, flat or off. Use it to review layouts, forms, error text, confirm or undo, loading and empty states, navigation, keyboard and screen reader access, contrast, or a pre-ticked option. Leave component code and client state to frontend work.
license: MIT
metadata:
  collection: by-the-books
  version: "0.1.0"
---

# UX engineering

When people fail at a screen, the screen is what to change. Start from one person, their task and the step where it breaks, and read the code or image, design tokens and stated policy; these and law outrank the defaults here. Answer small questions briefly. Each arrow leads to the steps, limits and exceptions its line leaves out. Before you answer, open the one or two that match the case; skip them only for a quick question with little at stake.

## Rules that settle most arguments

1. **Make the next action visible.** People scan, so an affordance without a signifier is not there.
2. **Borrow what people already know** (Jakob's law). A familiar convention and recognition beat a clever invention and recall.
3. **Set the visual hierarchy by ranking first.** Emphasis is relative.
4. **Keep the frequent and serious in sight,** the rest one named step away (progressive disclosure).
5. **Design the smallest screen first.** A desk tool used all day starts from its real screen.
6. **Undo beats "Are you sure?"** for what can truly be put back, because people dismiss dialogs by habit.
7. **Slip or mistake?** A slip (right plan, wrong action) needs a design change, not more explanation; a mistake (wrong plan) needs a clearer model.

## Find what is wrong

- **People fail, or someone proposes a tour:** name the broken stage (finding, operating, noticing, understanding) and fix it in the interface. → [failing screen](references/failing-screen.md)
- **The product idea is new to users:** teach at the moment of need, by doing. → [teaching content](references/teaching-content.md)
- **A dispute, or a poll offered as proof:** take the convention if cheap to reverse, retrains no habits and harms nobody; otherwise watch people attempt the task. → [disputed design](references/disputed-design.md)
- **A trade-off keeps returning:** write a ranked principle that says what loses. → [design principles](references/design-principles.md)
- **People use it all day:** density, shortcuts and stable positions beat first-use clarity. Contrast, readable type and visible focus stay. → [dense tools](references/dense-tools.md)
- **Changing a known tool:** keep frequent keys and positions; never move an old shortcut straight to a different action. → [dense tools](references/dense-tools.md)

## Shape the task

- **Too much on screen:** sort by frequency and consequence. Long scanned lists need order, not a cap. → [what to show](references/what-to-show.md)
- **A newcomer cannot tell what it is for:** say what, for whom and where to start. → [landing page](references/landing-page.md)
- **People get lost:** use their words, and match each page title to the link that led there. → [navigation](references/navigation.md)
- **A long or abandoned flow:** find where they leave, then cut questions before splitting. Short related inputs, and staff entering many records, stay on one screen. → [long task](references/long-task.md)
- **Search, filters or long lists:** keep query, filters and position on return. → [results list](references/results-list.md)
- **A preselection:** leave unselected whatever adds cost, gives consent, shares data or declares something; require a choice where a wrong guess is serious (unit, currency). Protective defaults may be on. → [defaults and pressure](references/defaults-and-pressure.md)
- **Changing someone's setting:** ask first if it costs them more or protects them less. → [defaults and pressure](references/defaults-and-pressure.md)
- **A request to add pressure,** such as a fake countdown or a buried cancel path: advise against it and design the same goal honestly. → [defaults and pressure](references/defaults-and-pressure.md)

## Forms, actions and feedback

- **Which questions to ask:** drop or derive any nobody uses. Check legal and downstream needs first. → [form questions](references/form-questions.md)
- **Labels and controls:** keep a visible label and prefer native controls. → [form controls](references/form-controls.md)
- **Cleaning up typed form input:** leave passwords, names and opaque codes exactly as typed. → [form questions](references/form-questions.md)
- **Validation:** leave submit enabled and check on submit; keep what was typed unless a security or payment rule forbids it. → [form errors](references/form-errors.md)
- **The person cannot clear the obstacle here, or a request is in flight:** block the action and state why. → [form errors](references/form-errors.md)
- **An action deletes, sends or pays:** check what else it triggers. What cannot be recalled, or what law says must be confirmed, gets a confirmation naming item and consequence, except a routine message the person wrote; a catastrophic one also needs the name typed. → [risky actions](references/risky-actions.md)
- **Many items at once:** show count and scope, act on the set that was reviewed and recheck each item as it is processed. Report partial failure. → [bulk actions](references/bulk-actions.md)
- **An operation takes time:** respond at once and give every wait an end. Show progress only if the system reports it. → [waiting](references/waiting.md)
- **Showing success early:** do it when success is likely and reversal harmless, as with a like; money, sends, scarce bookings and server decisions stay pending. → [optimistic results](references/optimistic-results.md)
- **Updates go unseen or interrupt:** answer where the person looks, and keep lists still under the pointer and keyboard focus. → [unnoticed change](references/unnoticed-change.md)
- **The system acts or suggests for people:** show what it is doing and keep an override. Where a wrong guess is costly or hard to notice, only suggest. → [automation](references/automation.md)
- **People talk to it in turns:** keep what they already said and make correcting it easy. → [conversation](references/conversation.md)
- **Empty or failed views:** never show "none" for a failed request. → [states](references/states.md)

## Look and fit

- **Busy or flat:** quiet the neighbours, their text still above the contrast floor, before enlarging anything. Equal choices keep equal weight. → [emphasis](references/emphasis.md)
- **Uneven gaps or colours:** choose from the scale, with more space between groups than inside. → [spacing and scale](references/spacing-and-scale.md)
- **Typeface or sizes:** keep the project's face unless it fails to read. → [typography](references/typography.md)
- **Correct but plain:** settle ranking first; decoration never carries meaning alone. → [decoration and depth](references/decoration-and-depth.md)
- **Skipped text:** cut what changes no decision; legal and safety text stays unless its owner changes it. → [interface text](references/interface-text.md)
- **Long names, translation, small screens:** test with the longest real content and keep frequent targets large and near (Fitts's law). → [real content](references/real-content.md)
- **Contrast, targets, focus, colour-only meaning:** meet the project's target, or assume WCAG 2.2 AA and say so. → [accessibility floor](references/accessibility-floor.md)

Stack notes, only when the repository has them: [web forms](references/web-forms.md) · [CSS colour](references/css-colour.md)

## Stay safe

This skill gives advice, not permission, and a question or a review is not a request to edit. Get a clear yes from someone who may give it before you touch a live system or its data, delete, spend, contact people, disclose anything or do what cannot be undone. Unsure who decides, or whether it is safe? Propose the step and stop.

- After a timeout on a payment, send or booking the outcome is unknown. Show it as pending, ask them not to repeat it yet, and offer a retry only if the system can recognise the repeat or reports a definite failure.
- Never reveal that an item or account exists to someone not allowed to know. Sign-in, recovery and registration messages follow the security rule.
- A message that disappears cannot be the only home of an error or an undo.
- A blocked button is only a cue; the system behind it must still refuse.
- Check screens in a test setup with test data, never real payments, sends or deletes.

## Finish

Read the matching reference; for a review, states, the accessibility floor and the one for the main action; for a full audit, each section that applies, in order. Walk the task cold, with keyboard, failure and return. Stop once the decision is settled. Answer with the failure, the smallest fix and what would change your mind; mark claims observed, computed or assumed. If you cannot run it, say what came from code and what is unchecked. Ask only when a missing fact would flip the answer. Five successes do not prove a design. Leave component structure, API formats and priorities to others.
