# What an interface must meet so that people can perceive and operate it

**Which target.** Use the conformance level the project, contract or law names. If none is stated, WCAG 2.2 level AA is a reasonable working target. Say that you assumed it. The figures below come from there unless marked as a preference. Meeting them is a minimum, not proof that people can use the product. The same work pays off more widely: contrast, labels, cues beyond colour and generous targets also help people in glare, in a hurry or on a small screen.

| Need | Level AA figure | Often missed |
| --- | --- | --- |
| Body text contrast | 4.5:1 | Check on each surface. A grey that passes on white can fail on a pale tint |
| Large text, from 24 px, or about 18.7 px bold | 3:1 | An 18 px regular subtitle is not large |
| Parts needed to identify a control or its state, and meaningful graphics | 3:1 against what is next to them | A field recognisable only by a pale border fails. A button identified by its readable text does not also need a passing border |
| Pointer targets | 24 by 24 px, or enough spacing around smaller ones | Exceptions include links inside a sentence and an equivalent larger control. For touch, 44 to 48 is a better aim and a preference here |
| Enlarged text | Works at 200% | Fixed-height containers clip it |
| Narrow or zoomed view | Vertically scrolling content fits 320 CSS px wide without sideways scrolling | Excepted only for parts that need two dimensions, such as a map or a data table's grid, not the text in one cell |
| Keyboard | All functions reachable, no trap, visible focus | A sticky header can cover the focused item |
| Dragging | A way by click or tap without dragging, unless dragging is essential | A keyboard alternative alone does not pass. Reordering needs "Move up" or similar |
| Time limits | Can be turned off, adjusted to ten times the default, or extended at least ten times after a warning that allows 20 seconds; with exceptions | Session expiry loses the form |

Do not round up. 4.49 fails 4.5. Compute contrast from actual colours, including opacity over the real background. Text on a photo or gradient is judged at its worst point.

Disabled controls and pure decoration are exempt from contrast. The reason a control is disabled is not.

**Media.** Video with sound, including live video, needs captions. Prerecorded video needs audio description where the picture carries information. Recorded audio alone needs a transcript.

**Colour alone.** Give each status, link in text, chart series, selected item and error a second cue: words, shape, underline or position. A legend that asks people to match the same colours is not a second cue. Label the lines or bars directly.

**When a brand colour fails.** In order: use dark text on it instead of white (compute it, since the usual text grey may still fail), use it for large areas and accents rather than text, or use a darker shade for text and controls. Keep the brand colour where contrast does not matter. If the brand owner has to decide, show the computed ratio and a passing option.

**Names.** Each control has a name that says what it does, and contains its visible text. Make it unique among its neighbours too: that is good practice beyond the criteria. Ten buttons called "Edit" need the item's name as well. An image gets a description of its purpose there, or is marked decorative.

**Focus.** Opening a modal dialog moves focus in, keeps it there while it is open, lets Escape or a visible control close it, and returns focus to where it came from. A non-modal panel must let focus leave. When the focused item is deleted, move to the next one or to a heading, not to the top of the page. Keep reading order and visual order the same.

**Structure.** Real headings, lists and landmarks let people skim by ear. Heading levels follow the outline and can look any size, so do not choose a level for its looks.

**Motion.** Required at this level: a pause, stop or hide control for anything beside other content that starts by itself and moves, blinks or scrolls for more than five seconds; for content there that updates by itself, however briefly, a way to pause, stop, hide or set how often it updates; both unless essential. Also no more than three flashes a second, unless they stay below the defined flash thresholds. Beyond AA but expected here: a still alternative under a reduced-motion setting.

**Hover and focus content** can be dismissed without moving pointer or focus, can be pointed at without vanishing, and stays until the person leaves or dismisses it or it stops being valid. As a preference, it does not carry the only copy of needed information.

**On other platforms** the figures differ in unit, and the needs stay the same. Follow the platform's guidance on target size, text scaling and naming. In a terminal, respect the user's palette and the setting that disables colour, pair colour with a character or word, and offer plain output for screen readers.

**Build it into shared components.** Focus handling, names, keyboard support and contrast done once in a component are done everywhere; retrofitting screen by screen costs far more. Write test cases for seeing, hearing, moving and understanding, and use the platform's own accessibility features while running them.

**Checks by kind.** Contrast and missing names can be computed. Order, focus return and names that make sense need a person with a keyboard and a screen reader. Whether disabled people can finish the task needs disabled people. State which of these were done.

Verify by computing each text and control pair on each surface in each theme. Then complete the main task by keyboard, at 200% text, at 320 px wide and in greyscale. Report what was computed from code separately from what was tried.
