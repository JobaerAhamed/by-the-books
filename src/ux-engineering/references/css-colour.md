# Building and editing colour shades in a stylesheet

Open this only when the project uses CSS. Follow the notation and tooling the project already uses; converting a whole palette to another notation is a change of its own.

**Notations for shade work.** Hex and RGB values are hard to adjust by hand, because making a colour lighter or less saturated changes three channels at once.

| Notation | Gives | Watch for |
| --- | --- | --- |
| `hsl()` | Hue, saturation and lightness as separate dials, widely supported | Its lightness is not perceived lightness. A yellow and a blue at the same value look very different and contrast differently |
| `oklch()` | Lightness, chroma and hue that track perception more closely, so ramps across hues look more even | Some combinations fall outside what a screen can show, and the browser then shows a different colour. Check support against the browsers the project targets |

**A ramp.** Start from the base colour used for filled controls. Choose the darkest shade, for text on a tint, and the lightest, for a tinted background. Fill the gaps by eye, typically eight to ten steps in all. In `hsl()`, very light and very dark shades often look washed out unless saturation rises a little towards the ends. In `oklch()` do the opposite: chroma usually has to fall towards both ends to stay displayable. A small shift of hue can keep a dark yellow from turning muddy in either.

**Define once, name by role.** Put ramp values in custom properties and map role names onto them, such as `--text-muted: var(--grey-600)`. A theme then changes the mapping and leaves components alone. Generating shades at run time with `color-mix()` or filters produces values nobody has checked, so compute their contrast if you use it.

**No notation checks contrast for you.** Compute the ratio from the final colours, including any transparency over the real background.

Verify by rendering every ramp side by side in greyscale, where uneven steps show, and by listing each text and surface pair in use with its ratio.
