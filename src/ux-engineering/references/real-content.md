# A layout breaks with real content, other languages or small screens

Mockups use a short name, one plural, a good photo and a full list. Test with what the system permits, not with what the mockup shows.

**Build the hard set first.**

| Content | Values worth trying |
| --- | --- |
| Names and titles | One letter, 60 characters, one long unbroken word, two that differ only at the end |
| Numbers | 0, 1, a negative, seven digits, missing |
| Lists | None, one, two, hundreds |
| Images | Missing, very wide, very tall, transparent, white on white |
| Language | The longest language you ship, a right-to-left one, one without spaces between words |
| Viewing | 320 px wide, text at 200%, landscape phone with the keyboard open |

**Text that grows.** Translation expands short strings most. A button of six letters can double or triple, while a paragraph may grow by around a third. So buttons, tabs, table headers and menu items break first.

- Let controls grow with their text, and let text wrap. Fixed widths and heights around text are the usual cause of clipping.
- Do not build sentences from pieces: "Delete" + count + "items" fails where word order, gender or plural forms differ. Use whole phrases with placeholders and the language's plural rules.
- Do not shrink the font until it fits. It makes the longest language the least readable.
- Ask for a shorter translation where space is truly fixed, and give translators the context and the limit.
- The format of dates, numbers and amounts follows the person's locale. The currency itself belongs to the amount and does not change with locale. A currency code avoids ambiguity when several share a symbol.

**Cutting text.** Truncate when the start is enough to recognise the item and the full text is easy to reach, not only by hover. Do not truncate amounts, error messages, warnings, or what a confirmation is about. If items share a beginning, as in "2025-Q3-report-final" and "2025-Q3-report-draft", cut the middle. Two rows that look identical cause wrong clicks.

**Right-to-left.** Mirror layout, order, and arrows that mean forward or back. Do not mirror clocks, media controls, logos or numbers. Mixed content, such as an English product code in an Arabic sentence, needs its direction isolated or punctuation will jump.

**Narrow screens.** Start from the smallest one when you can: it forces a choice about what the page is for and what comes first, keeps weight down, and makes larger screens an enhancement. Do not merely stack everything, and do not ship a stripped copy.

- People expect to finish the same tasks. Moving a rare function is fine. Removing it without a route is not, unless it truly cannot work there.
- Large headings and gaps shrink more than body text. Scaling everything in proportion leaves text too small or headings too big.
- Nothing may depend on hover. Put frequent actions within comfortable reach of the thumb, away from system gesture areas. The time to hit a target grows with distance and shrinks with size (Fitts's law), so keep the next action near the last input; with a pointer, the edge of the display is easy to hit, but the edge of a browser page is not.
- With the keyboard open, much of the height is gone. Check that the field, its error and the next action can still be seen, and that a fixed footer does not cover them.
- Base layout changes on the room the content has, not on device names. The same component may sit in a wide page and a narrow panel.

**Design past the happy path.** Put the unusual and the vulnerable user into the first version, and talk to them, since usage figures do not show who was harmed or why.

**Images from users.** Assume the next upload is the awkward one: tall where you expected wide, mostly white, or transparent. Try each everywhere it appears. Rows should still line up, the subject, such as a face, should survive any crop, and the picture's boundary should still show against the page in each theme. Choose the frame's ratio and crop rule to meet that, and add a tint or a hairline where the boundary is lost. Cropping is wrong when the edges matter, as with documents, evidence, products or medical images. Fit those whole. For a missing portrait use initials or a neutral mark, not a broken frame.

**Text over a photo** has no fixed contrast. Put a solid or strongly tinted panel behind it, or darken the image enough for the brightest picture anyone may upload. If you cannot control the picture, place the text beside it.

**Icons and screenshots.** Check each at the size it ships. If strokes look clumsy or text cannot be read, the artwork does not suit the space: use a version made for that size, change the space, or show only the part that makes the point.

Verify by loading the hard set and looking for clipping, overlap, two-way scrolling and rows that cannot be told apart. A pseudo-translation that lengthens each string and adds accents finds most problems before translators start. From code alone, search for fixed heights and widths, no-wrap rules and joined strings around text, and report them as likely, not confirmed, breaks.
