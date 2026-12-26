# Gaps, sizes and colours are inconsistent, or a layout feels off

**First look for an existing system:** tokens, theme variables, a component library, a utility scale. Choose from it. If a value is missing, extend it at its own steps and tell its owner. A second scale beside the first makes the inconsistency permanent. If two systems already coexist, use the one that newer code uses and note the conflict.

Then find the complaint that matches.

## "I cannot tell what belongs to what"

People read closeness as relation (the proximity principle), and groups are what lets them scan. If the gap between a label and its field equals the gap to the previous field, the label belongs to both.

- Make the gap between groups clearly larger than the gaps inside, about double as a starting point. A small difference reads as a mistake.
- Give each level, from item to row to group to section, a visibly larger gap than the one below it.
- Compare a generous, a middle and a tight value side by side on real content instead of nudging one. Where two of them work, keep the roomier. In dense professional tools, where rows in view matter, begin at the tight one and loosen only where items run together.
- Decide who owns the outer gap. In most component systems the parent sets the space between children, and the component sets only its inside. Follow the project's convention.

## "Every page uses different values"

List the values in use with counts. If there is a scale, map each to the nearest step. If there is none, make a short one. The aim is that two people choosing independently pick the same value, so neighbouring steps must differ obviously. For example, 4, 8, 12, 16, 24, 32, 48 and 64 works because the steps grow with size. These figures are an example, not a standard.

| Property | Enough for most products |
| --- | --- |
| Spacing | 6 to 10 steps |
| Type sizes | 5 to 8, chosen by eye at real sizes |
| Weights | 2, regular and a clear bold |
| Text colours | 2 or 3 roles: main, secondary and perhaps muted, each passing contrast on every surface it is used on |
| Greys | 8 to 10 shades across text, borders and surfaces |
| Accent and status | Several shades each: fill, text on fill, tint, text on tint |
| Radii and shadows | 2 or 3 each, tied to role or elevation |

Look at the values that fall midway between steps, since they may show a missing step or a role nobody named. Change one property at a time so that a visual difference has one cause.

Name tokens by role, such as `text-secondary` or `surface-raised`, on top of raw values. Roles survive a rebrand and a dark theme. "Grey-500" does not say where it is safe to use.

## "The edges do not line up, or the page feels empty"

- Use as few alignment edges as the content allows, since each extra edge is one more thing the eye has to resolve. Tabs, headings and actions usually share the page's starting edge. Centre only where the whole composition is centred, such as a small dialog or an empty state.
- Content need not fill the screen. Limit forms and prose, and let tables, boards, maps and canvases use the room.
- Give a sidebar a fixed or bounded width and let the content flex. A percentage makes it too narrow on small screens and too wide on large ones.

## "It is hard to read"

- Keep running text to around 45 to 80 characters per line in Latin scripts. Limit the text, not necessarily the page.
- Give body text a line height of about 1.5, tighter for large headings, looser for long lines.
- Align paragraphs to the reading start. Centre only a line or two. Align numbers by their digits.
- Use capitals for short labels at most.
- Grey text on a coloured surface looks washed out. Pick a shade of the surface's own hue and check its contrast.
- In `hsl()`, very light and very dark shades often look dull unless saturation is raised a little.
- Do not invert colours for a dark theme. Raise surfaces by making them lighter, since shadows barely show, and recheck each text and surface pair.

## When the screen is new

Settle structure on one real feature, with real content and no decoration, before choosing shades and shadows. Polish makes people reluctant to move things.

Verify by removing borders and fills in a copy. The groups should still read. Then list distinct spacing, size and colour values before and after: the count falls, and each remaining one has a role. If the page cannot be rendered, say that the arithmetic is checked and the look is not.
