# Images, fonts, styles or third-party scripts hold up the page

Sort each resource into "needed for the first view" and "everything else". Keep the first group short and unblocked. Judge images and fonts mainly by bytes and priority, scripts mainly by main-thread time. A 40 KB script that runs for 600 ms can hurt more than a 200 KB image.

Font weights, photo treatments and layout fix much of this cost at design time, so agree a budget while the mockup is open.

## The main image

- In the markup, with width and height, high fetch priority, and not lazy. Marking all images lazy is a frequent cause of a slow main image, since the browser waits for layout before asking for it.
- One file per slot size. Offer several widths (`srcset`) and state how wide the slot is (`sizes`), and use `picture` where the format or crop differs. If the stated width is wrong, the browser picks the wrong file, so check what a phone downloads.
- Pick the format by content. Photos: AVIF or WebP, with JPEG as the fallback. Icons, logos and line art: SVG. Flat graphics, screenshots and anything needing exact pixels: PNG or lossless WebP. A photo with transparency: AVIF or lossy WebP. Animation: a muted video, which is usually far smaller than GIF. Then try a few quality settings and compare by eye and by bytes: fewer colours and less noise compress better. Automate this in the upload or build step, because manual export stops within weeks.
- Hiding an image with CSS does not reliably stop its download. Offer a different source per viewport, or do not render it.

Images below the first view: lazy, with reserved space. Where the wait cannot be removed, placeholders in the final layout's shape make it read as shorter without moving anything. For a carousel, load the first slide.

## Requests and inline assets

Fewer requests help, and each new origin adds connection setup before the first byte. Before adding an image, ask whether a gradient, a border or an inline SVG does it. Inlining as a data address or markup saves a request but cannot be cached on its own, is resent with every page and grows what blocks rendering, so keep it to small pieces used once.

## Fonts

Text can be shown before the font arrives. Choose what happens then. Swapping shows text at once and may shift it. Using the fallback for the whole visit when the font is late avoids the shift. Hiding text delays reading. Match the fallback's metrics to reduce movement.

Load the weights the first view uses, in one modern format, subset to the scripts you support. Check that a subset keeps accented names and currency signs. A variable font replaces several files but is not smaller than one. Preload one or two files at most: a preload that competes with the main image slows the thing people came for.

## Styles

Stylesheets block painting. Keep the ones for this view, and split or defer the rest. Inlining first-view rules saves a round trip and is sent again on every document, so it suits landing pages more than apps. Importing one stylesheet from another creates a chain. If you defer styles, make sure content does not flash unstyled.

Merging images into sprites and everything into one file mostly costs caching on multiplexed protocols.

## Third-party scripts

For each, write the owner, the purpose, the main-thread time measured in a trace with and without it, and what breaks if it is removed. A script nobody owns is a candidate for removal, after asking.

| Kind | Default loading |
| --- | --- |
| Analytics | After the first view. Check that early events are queued and not lost |
| Chat, video, maps, social | A light placeholder that loads the real one on interaction |
| Tag manager | Not blocking, and review what it injects. It lets others add cost without a code review |
| A/B test that changes the first view | Decide the variant on the server or edge. A script that hides the page until it runs makes every visitor wait, and a blank page if it fails |
| Consent, bot check, critical feature detection | May have to run first. Keep it small, first-party where possible, with a time limit |

Do not defer consent or a fraud check for speed without its owner. Legal or security needs outrank the metric, and the job is then to make it small. Whether the third party can be trusted with the page is a separate security review.

A deferred script that inserts a banner at the top still shifts the page, so reserve its space. A blocking script from another host can hang the page when that host is down. Test this by blocking the host.

Warm up connections to one or two origins the first view needs. Unused ones waste the time they were meant to save.

**Verify.** On a small viewport with an empty cache, list everything fetched before the main content paints and justify each. Block all third-party hosts and load again: content appears, and the difference in time is their cost. Check that analytics counts and consent behaviour are unchanged after the move.
