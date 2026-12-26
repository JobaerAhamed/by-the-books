# A screen works but looks plain, lifeless or cheap

Settle hierarchy and spacing first, because decoration added to a confused layout makes it busier. Then name what is wrong with the look and change only that. These are aesthetic choices within a design system; where the system defines them, use its values. None of them may be the only carrier of state or meaning.

| What people say | Try | Watch for |
| --- | --- | --- |
| "Nothing stands out" | A thin band of strong colour on what the eye should find first, or on the one item that differs from its neighbours | On every box it stops pointing at anything |
| "The greys look dead", or they clash with the accent | One hue mixed into the whole grey set and used everywhere. Towards blue reads cool, towards amber warm | In `hsl()` the palest and darkest steps lose the tint unless their saturation is raised |
| "It is all lines" | A change of background to separate sections in place of a border | Contrast of text on the new background |
| "I cannot tell what is on top" | One order of depth for the product, below | The same role shown at two heights |
| "The options all look the same" | A restyled control that shows what people need in order to choose, such as plan prices that appear only after selection | Behaviour, name and keyboard handling of the control it replaces must stay, or the gain in looks costs usability |
| "Make it look like that other product" | Say what problem one of its choices solves, such as showing which item matters, and use that reasoning if your content has the problem | Its values were tuned to other content |

A monitoring table or a form filled all day usually gains nothing from restyled controls.

**Depth.** Decide what is above what and tie it to role, so that it looks the same each time: a button barely lifts, a menu more, a dialog most. How to show it depends on the visual language and the theme.

- **With shadows,** keep the light coming from above. If a shadow looks muddy, or the surface seems detached from the page, try a second one with a different blur and offset and tune the two together.
- **Without blur,** let the element's job pick the means. A pressable control can sit on a hard-edged offset that closes when pressed, a drop zone reads as a hollow with a darker fill, and a panel that must stand out takes a lighter one.
- **In a dark theme** shadows barely show, so raise surfaces with lighter fills.
- **Across an edge,** a card may cover the join between two sections. Check that on narrow screens and with long text.

Verify by viewing in greyscale and in each theme: state and grouping still read, and contrast still passes on tinted surfaces. Ask whether each decoration marks something, and remove those that do not.
