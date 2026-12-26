# Which control, label and layout each field gets

**Labels.** Give each field a visible label that remains while it is filled, near the field and read before it. Above the field is the usual default. It handles long words, translation and narrow screens. Labels at the side can suit dense forms that people scan or edit more than fill in, if they stay close to their fields.

Text inside the empty field disappears when typing starts, so a person who is interrupted cannot check what they were asked, and pre-filled text gets mistaken for an answer. Put format hints and rules between label and input, where they stay readable. Do not add a hint that repeats the label.

If a design system mandates floating or inline labels, keep them. Put hints outside the field, check the label's contrast and size in its small state, and check that long labels are not cut off.

Mark the minority. When most fields are required, write "(optional)" on the others. When most are optional, mark the required ones. If the system already uses an asterisk, keep it and explain it once.

**Pick the control from the answer.**

| Answer | Control | Watch for |
| --- | --- | --- |
| Yes or no, saved with the form | Checkbox | One statement, worded positively |
| On or off, effective at once | Switch | Do not put it in a form with a Save button, where nobody can tell when it applies |
| One of about two to six | Radios | A radio group cannot be cleared, so add "None" if that is an answer |
| One of many, known by name | Autocomplete that tolerates spelling | It must work by keyboard and screen reader, and say when nothing matches |
| One of many, unfamiliar | A grouped, visible list | People cannot type what they do not know |
| One of a medium set, little space | Native select | Options are hidden until opened |
| A memorised date, such as birth | Typed day, month and year | Paging a calendar back to 1961 by month takes hundreds of taps |
| A date chosen by weekday or against others | Calendar, plus typing | Show unavailable days and why |
| A quantity, small and adjusted | Stepper with a typed value | |
| An exact number | Text field with a numeric keyboard | A slider makes an exact value hard to hit |
| A code or identifier that happens to be digits | Text | Treating it as a number loses leading zeros |
| Several of many | Checkbox list with search | Show what is selected without opening it |

Prefer the platform's own control. It brings keyboard, screen reader, zoom and mobile behaviour that a custom one must rebuild. Go custom when no native control can do the job, someone will own that behaviour, and it is tested with assistive technology. "It does not match the brand" is usually answered by styling the native control.

**Layout.** Use one column by default, because side-by-side unrelated fields get skipped or read in the wrong order. Put short parts of one answer together, such as expiry and security code. Two columns can work for staff who enter from a matching document. Size a box to its expected answer: a postcode box as wide as an address suggests the wrong thing. Order fields as people think of them or as their document lists them, and group them under headings when there are more than a handful.

**Limits.** Do not silently stop input at a maximum length. A pasted value loses its end and nobody notices. Accept it, show the count and report the excess.

**Repeated entries** such as expense lines need "Add another", a remove control naming the item, focus on the new entry, and a running total if one matters. **File uploads** need the ordinary file picker first, with drag and drop as an extra, limits stated before choosing, progress per file, and errors that name the file and leave the others intact.

**Mobile.** Bring up the keyboard that suits the answer, allow autofill and pasting, and do not auto-correct names, emails or codes. Focus each field on a real phone: some mobile browsers zoom the page when its text is small, and 16 px or more usually avoids it.

**New passwords.** Ask once, with a control to show what was typed, and state the rules before typing begins. Asking twice makes people repeat a hidden entry without letting them see the mistake. Label it "Choose a password", so that nobody takes the form for sign-in.

**Buttons.** Name the action, "Create account", and place it where the last field leads. Keep reset and clear buttons out unless people really start over often, since they get pressed by accident. On sign-in, place the forgot-password link after the button, in source and on screen, so that Tab goes from password to sign-in. Do not take it out of the tab order.

Verify by filling the form with the keyboard only and at the narrowest width. With every field filled, someone else can still tell what each was for.
