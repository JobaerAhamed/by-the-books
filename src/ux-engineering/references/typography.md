# Choosing a typeface and a set of text sizes

**Use what the project has.** A brand or system typeface is a constraint. Change it only if it fails to be readable at the sizes in use, and show the owner the failing case.

**With a free choice,** a plain sans-serif that is widely used, or the platform's system font, is a safe start for interface text. It reads well small, stays out of the way and costs little. A serif or a distinctive face can suit long reading, headlines or a product whose character is part of its value. This is a default about risk, not a rule that other faces are illegible.

**What to check in a candidate.**

- **Several weights,** so that hierarchy does not have to come from size. A family with about five or more leaves room; two are enough for most screens.
- **Tall lowercase letters** relative to capitals. They tend to stay legible when text is small. Compare two faces at the same pixel size, because equal sizes do not look equal.
- **Distinct look-alikes:** capital I, lowercase l and digit 1; zero and capital O. This matters for codes, addresses and account numbers.
- **Figures of equal width** for tables and changing numbers.
- **Coverage** of every language and script you ship, and a licence and file size you can accept.

**Sizes.** Two ways to get a small set:

| Method | Use when | Weak point |
| --- | --- | --- |
| Derive from a base and a ratio, rounded to whole units, for example 16 with a ratio of 1.2 | A new system, many authors, a need to generate and explain the steps | Can give steps too close together at the small end and too far apart at the large end |
| Pick each size by eye on real screens | A dense product, or an existing set to tidy | Needs someone to own it, or it drifts |

Either is sound if neighbouring sizes are visibly different and no one invents values between them. A ratio proposes candidates; keep the ones that work on real content.

**Letter spacing.** Large headings usually look better a little tighter, and capitals a little wider. Otherwise leave the typeface's own spacing.

**Text colour.** Very dark grey for main text leaves room to make secondary text quieter while both stay readable. Pure black is not a defect, and in a high-contrast theme or for low-vision users it may be the better choice. Check the contrast of whatever is chosen.

Verify with real content at the smallest supported size: a paragraph, a table of numbers, a code with look-alike characters and the longest language. Then enlarge the text to 200% and check that nothing is clipped.
