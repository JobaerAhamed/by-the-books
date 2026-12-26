# Building or reviewing a form in HTML

Open this only when the project renders HTML. The project's form library or component set may already handle some of it, so check what it outputs before adding attributes.

**Names and hints.** Connect each `label` to its control by matching `for` and a unique `id`. Tie hint and error to the input with `aria-describedby`, listing both ids when both exist. Set `aria-invalid="true"` once the field has been marked wrong and remove it when fixed. A `placeholder` is not a dependable accessible name. On username and code fields set `autocapitalize="off"` and `spellcheck="false"` (`type="email"` already never capitalises). Radios and checkboxes that form one question need a `fieldset` with a `legend`.

**Native types and their traps.**

| Need | Use | Trap |
| --- | --- | --- |
| Email | `type="email"` with `autocomplete="email"` | Browsers accept addresses without a dot, so check what matters on the server |
| Digits that are not a quantity | `type="text" inputmode="numeric"` | `type="number"` means a quantity: it can change on scroll or arrow keys, and converting it to a number drops leading zeros |
| Birth date | Three text inputs, with `autocomplete` values `bday-day`, `bday-month` and `bday-year` | `type="date"` varies by browser and can be slow for distant years |
| New password | `autocomplete="new-password"` | Blocking paste breaks password managers |
| One-time code | `autocomplete="one-time-code"`, single input | Six separate boxes break paste and correction |
| Length limit | A counter and validation | `maxlength` cuts pasted text without telling anyone |

**Disabled, read-only and busy.**

- `disabled` removes a control from the tab order and from the submitted data. A value that must be sent but not edited needs `readonly`, where the control supports it, or a plain display plus a trusted value on the server.
- To keep a blocked button discoverable, leave it focusable with `aria-disabled="true"`, stop the action in the handler and connect the reason with `aria-describedby`. The attribute changes the announcement only. It does not stop a click or the Enter key.
- While sending, ignore repeat submits in the `submit` handler. Guarding the button's `click` alone is weaker, because Enter, buttons and `requestSubmit()` all pass through `submit`. A script calling `form.submit()` does not. The server still has to reject or recognise repeats.

**Validation.** Handle the form's `submit` event so that Enter works. If the script shows its own messages, set `novalidate`, preferably from the script, so that native checks remain when the script does not load. `checkValidity()` still works with `novalidate`.

**Moving focus to a summary.** Give the summary container `tabindex="-1"`, insert it, then focus it. Each link targets the input's `id`. For a radio group, link to the first radio. Prefixing the page title with the number of errors helps after a full page reload.

**Announcing changes without moving focus.** A live region has to exist in the page before its text changes, or many screen readers will miss it. Use `role="status"` for progress and results, and `role="alert"` for something urgent. Do not make a per-keystroke counter live. Announce it when typing pauses or near the limit.

**Buttons.** Inside a form, a `button` without a `type` submits. Show-password toggles, "Add another" and clear buttons need `type="button"`, or they send the form.

**A click-only `div` picker** has no role, no focus, no keys and no value for assistive technology. Replace it with radios or `select` when either fits. If a custom widget is unavoidable, follow an established accessible pattern in full. Partial roles announce behaviour the widget does not have.

**Progressive enhancement.** Without a framework, a form with `action` and `method` can still work when scripts fail, if the server accepts what the native controls send. Keep that if the project has it.

Verify in a browser against a test back end. Tab through, using arrow keys within radio groups: each enabled control is reached, named and visibly focused. Press Enter in a text field. Submit empty. Paste a long value. Fill with a password manager. Zoom to 400%. Automated checkers find missing names and contrast failures. They do not find a wrong name, a poor order or lost focus. If only the source is available, report which of these remain unrun.
