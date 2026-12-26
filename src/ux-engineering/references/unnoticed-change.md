# People miss an update, or notifications and live changes interrupt them

People look at one place at a time. Peripheral vision picks up movement and rough shape, not detail, so a change elsewhere, even a large one, can go unseen, and one that arrives while they are aiming can make them click the wrong thing.

**Place the message by who caused it and what is needed.**

| Situation | Treatment |
| --- | --- |
| Result of the person's own action | At the control or item, at once |
| Result appears elsewhere, such as a cart total | Respond at the control and mark the change where it occurs |
| Background news that can wait | A count or badge in a fixed place |
| Something finished that they are waiting for | A brief message that leads to it, plus a lasting record |
| Affects the work in front of them, such as a lost connection | A persistent notice near the work until it is resolved |
| Must be decided before continuing | A dialog |

**Short-lived messages.** A toast suits news that is harmless to miss. Do not make it the only place for an error, a needed action, an undo or a reference number. Someone using magnification may never see a corner of the screen, and reading speed varies. Let it wait while it has focus or the pointer over it, and keep the information elsewhere.

**Live lists.** Suppose new tickets are inserted at the top while an agent aims at row 3. A row arrives 150 ms before the click, everything moves down, and the click opens or closes the wrong ticket.

- Hold new items behind "5 new" and insert them when asked.
- Update values in place, but do not re-sort under the pointer or keyboard focus. Re-sort on request or when the list is idle.
- If items must appear at once, as in dispatch or trading, reserve a separate area for arrivals and keep the working list still.
- If a selected item changes or disappears, say so. Do not let the selection slide to its neighbour.
- Reserve space for late content such as banners and images, so that they do not push controls.

**Data that changes while someone edits.** If another person saves the record that is open here, do not overwrite the form and do not wait until save to mention it. Show who changed what, and let the person compare or keep their version.

**Making a change visible.** A brief highlight on the changed part, then a lasting mark if it matters later. Motion draws the eye strongly, so reserve it for what deserves attention. A looping animation competes with reading for as long as it runs. Respect a reduced-motion setting by replacing movement with a static mark, not by removing the information. Avoid flashing altogether.

**For people who cannot see it.** Announce background results and errors through the platform's status mechanism without moving focus. Move focus only when something new is opened by the person, a rejected submit needs its summary or first problem attended to, a dialog must be answered before continuing, or the focused item is removed. Announce summaries, "5 new tickets", rather than each arrival.

**Interruptions cost more than their length.** People do not multitask: they switch, lose their place and make more errors, and an absorbed state (flow) takes time to regain. Before sending one, ask what the person would do differently now. If nothing, collect it. Combine repeats, give control by type, and separate the urgent channel from marketing, or people will mute both. Safety, security and money alerts may interrupt. If they fire often without need, people stop reading them, so treat false alarms as a defect.

**Resuming.** After an interruption show where the person was: the current step, the last completed item, the unsaved draft.

Verify by watching someone whose attention is on the task while the change occurs, then asking what changed. Trigger an insertion just before a click. Repeat with a screen reader, with magnification and with reduced motion. From code, list each message with its trigger, its lifetime and where the information remains afterwards.
