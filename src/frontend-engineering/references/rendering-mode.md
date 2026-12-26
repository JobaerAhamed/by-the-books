# Should this route render on the server, at build time or in the browser

Decide per route. Keep the framework's current mode unless the route's needs differ, and do not convert an app to fix a slowness nobody has located.

| Route | Default | Changes when |
| --- | --- | --- |
| Public, same for everyone, changes rarely | Build it ahead | Too many pages to build, or edits must appear faster than a deploy: regenerate on demand or render behind a shared cache |
| Public, changes often | Server render, cached for a short time | Every request must be fresh: no shared cache, and first byte now depends on the data |
| Public with a small personal part, such as a cart count | Shared page, personal part filled in by the browser or a separate request | The personal part is the main content |
| Personal main content where first view speed or link previews matter | Server render per request, streaming slow parts | The server cannot get the data faster than the client could |
| Signed-in tool, long sessions, no indexing | Browser render from a static shell | First view is still too slow after fixing script and requests, or the network is slow and the chain is long |

Ask what the complaint is. Server rendering improves when content is **seen**. It does not by itself reduce the script that interactive controls need before they are **usable**, and may add to it, because the same data arrives as markup and again as serialized state. If the complaint is "4 s until I can click", find where the 4 s go first.

It can help a signed-in app when a long request chain moves next to the database, or on very slow devices. That is a measured reason, for that route.

## Reduce what the browser takes over

If most of the page never changes after load, send the script only for the parts that do. Islands, server-only components and partial hydration are ways to do it. The boundary matters: one provider at the top marked as interactive can drag everything under it into the bundle. Put the boundary at the leaf. Everything crossing to the browser is serialized and visible to the user, so pass the fields shown and not the whole record.

## Hazards that come with a server

- **State shared between requests.** A store or cache created at module level lives as long as the server process and serves every user. If it holds user or session data, one person's session can appear in another's page. Create anything that holds such data per request. Only data identical for everyone may be shared. Browser-only code hides this mistake, since there each user has their own process. Test it with two users at once.
- **A shared cache holding a personal page.** If markup depends on a cookie or header, mark the response private (or no-store when it must not stay on the device) or keep the personal part out. Varying the cache by the full cookie gives a separate copy per visitor and nearly no hits.
- **Streaming commits early.** Once the first bytes leave, the status and headers are fixed. A late "not found" or redirect cannot change them, so resolve existence and access before starting the stream. A late error needs a fallback inside the page.
- **Browser-only globals** at module level crash the server. Guard at the point of use, not by branching the first render.
- **Running cost and failure.** Pages now fail when the server or its data source fails. Set a timeout and decide what is served then.
- **Cold starts and distance.** Moving rendering to the edge helps when the data is there too, or the page needs none.

## Changing mode

Move one representative route, measure the phases before and after on the same profile, then decide on the rest. Check the libraries on that route: some touch the document on import or have no server output. Keep the old path available until field data is in.

**Verify.** View the raw document: the content you wanted early is in it, and no private field is. Compare seen and usable times separately on a mid-range phone profile. On a test setup, request the page at the same moment as two different test users, and as a signed-out visitor straight after a signed-in one. Nobody sees another person's data.
