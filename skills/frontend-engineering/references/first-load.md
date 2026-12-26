# The first view takes too long to appear

"Slow" can sit in four phases that share no fix. Split the time to main content before touching anything. Main content is the largest thing the visitor came for, usually an image, heading or table.

| Phase | Ends when | Large because | Look at |
| --- | --- | --- | --- |
| First byte | The document starts arriving | Redirects, distance, server work, no caching of the document | Redirect chain, document cache headers, server timing |
| Discovery | The main resource starts downloading | Only script, a stylesheet or an API response reveals it, or it is marked lazy | Gap between document arrival and that request |
| Download | It has arrived | Too many bytes, low priority, crowded connection | Size, priority, what shares the line |
| Render delay | It is painted | Blocking styles or scripts, hidden body, client render, font wait | Long tasks and blocking requests before the paint |

Example. Main image painted at 4.8 s: first byte 1.9, discovery 1.4, download 0.6, render delay 0.9. Compressing the image can win at most 0.6. Removing the lazy flag and exposing the address in the markup attacks 1.4. Splitting the bundle helps the 0.9 only if the script blocks. None of it touches 1.9.

A blank screen is the worst state, so aim first at the critical rendering path: what the browser needs before it can paint anything.

On mobile networks the limit is latency more than bandwidth: on a weak or older connection a round trip can take several hundred milliseconds, and waking an idle radio adds more, up to a second or two on 3G. Count round trips, not only bytes.

Rank by size, then by what is cheap and safe. Two teams can work on different phases at once.

## Fixes by phase

**First byte.** Remove redirects, including the one from the bare domain or to a locale. Cache the document near users when it is the same for all, or send the shared shell early and stream the slow part. Serving from an edge location gains little if each request still travels to one distant database. If server time dominates, hand over the trace. Do not tune queries from the client side.

**Discovery.** Put the address of the main image in the initial markup. The browser scans raw HTML ahead of rendering, and cannot find what a script or stylesheet will ask for later. A preload hint is second best, for resources that must stay in CSS.

**Download.** Serve a size that fits the viewport. Raise the priority of the one main resource. Raising five raises none. Send text assets minified and compressed (Brotli or gzip), and check the response headers, since a new host or proxy often leaves it off.

**Render delay.** Cut or defer whatever blocks between arrival and paint. In a client-rendered app the text itself waits for script download, execution and the first data request, so the phases become: document, script, data. There shrink the entry script and start the data request without waiting for components, or render that route on the server.

## Not the first load

- **Usable late but visible early:** start-up script holds the thread. Treat it as an interaction problem.
- **Slow when moving between screens in the app:** no document is loaded. Look at request order and lazy chunks.
- **Slow on repeat visits only:** check caching. Files with a content hash in the name can be cached for a year as immutable. The document that names them must be revalidated, or users stay on an old release.
- **Content jumps:** reserve space for images, embeds, late banners and font swaps. It is a separate metric, though the same resources cause it.
- **Slow only for some users:** split by device, network, region, signed-in state and experiment before generalizing.

## No measurements available

Ask for a trace, or make one on a mid-range phone profile with a throttled network and an empty cache, on the production build. If you cannot run anything, read the document head and entry script and list what blocks, in order. Label that as reading and not measurement. A guess that points at "the bundle" is wrong often enough to cost a sprint.

**Verify.** Repeat the trace under identical settings, several times, and compare medians for the phase you worked on. Total time should fall by about what the phase lost. If it did not, the next phase expanded to fill the gap, such as an image that arrives earlier and then waits for a script. Confirm in field data by segment once released.
