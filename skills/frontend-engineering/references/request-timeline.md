# A screen waits for one request after another

Draw the timeline before changing code. For each request write when it started, when it ended and what it was waiting for. A wait has one of three causes.

| It started late because | Test | Fix |
| --- | --- | --- |
| It needs a value from the previous response | The URL or body contains that value | Keep the order, or get the value earlier |
| Its component did not exist yet | It needs nothing from the parent's data, but the parent rendered a spinner until it had some | Start it from the route or page |
| Its code had not arrived | A script download ends just before it | Start code and data together |

Example: `/me` takes 400 ms, then a page renders and asks for notifications (400 ms) and projects (800 ms). The screen is complete at 1,200 ms. Notifications needed nothing from `/me`, so they can start at 0. Projects need the organization id from it and still start at 400. If the organization id is already in the URL or the session, projects can start at 0 too and the total drops to 800. A cache does not change any of this on a first visit: it removes duplicate requests and does not start any earlier.

## Restructure

1. **Start at the highest point that knows the inputs**, usually the route. Components below read the result by key or receive the pending work. Keep the declaration of what a component needs beside it if the project has a pattern for hoisting it.
2. **Do not make regions wait for each other.** Awaiting everything together turns three waits into one the size of the slowest. Let each region render on its own data, unless a partial view would mislead, such as a total beside an unfinished list, or would make the layout jump repeatedly. Then group those regions.
3. **Give one failure its own region.** A combined wait that rejects on the first failure discards the successes.
4. **Cut the dependency itself.** An id already in the URL, a session value embedded in the document, or a server-side join removes a round trip. When the chain is long and the network slow, one server call that gathers the data beats parallel client calls. Designing that endpoint belongs to whoever owns the API, so bring them the timeline.
5. **Prefetch on intent** for the likely next screen, skipping when the user asked to save data. It costs server load, so do not prefetch every link in a long list, and only prefetch reads with no side effect.

## When parallel is wrong

- Requests that set state on each other: refreshing a token, then using it. Share one refresh between callers. Ten requests each refreshing can invalidate one another.
- A gate whose failure makes the rest pointless or forbidden, such as an entitlement check on an expensive report. The server must enforce it either way.
- Dozens of requests at once. Browsers allow about six connections per host on HTTP/1.1, so extra ones queue, and critical data may sit behind trivia. On newer protocols they share bandwidth and server capacity. Start what the first view needs and hold the rest until it shows.
- A list where each row fetches its own detail. Running fifty in parallel is still fifty requests. Ask for a batch or an expanded list.

## Server-rendered pages

The same waterfall can sit on the server, where it shows as a long first byte. Trace it there. It is cheaper near the database, but sequential awaits still add up. Check too that the client does not request again what the server already sent, which happens when the first client state is not seeded from it.

**Verify.** In a production build with network throttling and an empty cache, first-view requests with no dependency start without waiting for one another, no identical request is sent twice for one view, and useful content appears before the slowest request ends unless the regions were grouped on purpose. Compare the longest chain before and after, not the number of requests.
