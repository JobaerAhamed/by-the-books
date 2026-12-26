# The script bundle is too large, or a lazy chunk fails to load

## Before splitting

Open the bundle report and look for waste, because removing code beats deferring it. Common finds: a whole UI or CSS framework for a few components, two versions of one library, a whole library imported for one function, every locale of a date library, polyfills for browsers you do not support, test or admin code reached through a re-exporting index file, and one static import of a module that is loaded lazily elsewhere, which pulls it back into the main chunk.

Check that script is the problem. If the first-party script is 40 KB and third parties run for seconds, splitting does nothing.

## Where to cut

1. **By route.** Few surprises and usually the largest gain. A visitor to one screen stops paying for the others.
2. **By heavy feature behind an action:** editor, chart, map, export, scanner. Load on the click or just before it.
3. **By visibility,** for heavy content far down the page, with its space reserved.
4. **By language,** so each user gets one set of translations. Load it before the first text appears, or keys flash.

Stop there unless the report shows another large block. Small chunks compress worse, each needs a request and scheduling, and a chunk that imports another can create a chain the browser finds one step at a time. A few dozen for a first view is a sign to merge. An app that fits its budget in one file needs no splitting.

Use the framework's own mechanism first, such as `React.lazy`, Vue's async components or Angular's `@defer`, because lazy parts complicate server rendering. An intersection observer can trigger loading by visibility where the framework has nothing for it.

**Do not defer what everyone needs right after the first paint.** The user sees a spinner and waits for a second round trip. Splitting a dialog that opens on most visits is the same mistake.

**Shared code.** Group rarely changing dependencies so an app change does not invalidate them. One giant vendor file reverses that: any upgrade re-downloads everything and each route pays for libraries only another uses.

## Keep code and data from queueing

A lazy view that starts its request after its code arrives waits twice. Start both on the navigation. Prefetch the chunk on hover, focus or touch start, and skip it when the user asked to save data. Prefetching every route at start puts the original cost back, only later.

Keep a transition from replacing the whole page with a fallback: put the loading boundary around the part that changes.

## A chunk that will not load

Lazy loading adds a failure in the middle of a session.

The release case: a user opened the app on Monday. Tuesday's deploy replaced `editor.a1.js` with `editor.b2.js` and deleted the old one. The open tab asks for `a1` and gets a 404, or worse the HTML fallback page with status 200, which fails as a script error.

- **Server side, the real fix:** keep previous releases' files for as long as tabs live, days and not minutes, except a file withdrawn for a security reason. Upload new files before publishing the document that names them. Serve the document so it is always revalidated and hashed files as immutable. Do not answer missing script paths with the app's HTML. On a rolling deploy make sure either version of the document can fetch its files from any server.
- **Client side, the safety net:** catch the failed import, retry once for a network blip, then offer a reload. A retry of the same address may still fail at once from a cached error response or a browser that remembers the failure, and a framework's lazy wrapper may keep the rejection, as React's does, so retry inside the loader function. **Save or protect unsaved work before reloading.** If you reload automatically, allow it once per session or release, or a missing file becomes an endless loop.
- Offline and blocked requests look the same. Say "could not load" and not "new version".

An old tab may also talk to a new API. Keeping files alive does not solve that, so contracts still need to tolerate the older client.

**Verify.** In a production build, load the entry route with an empty cache: only its own code and shared chunks arrive. Count requests in the longest chain. Then, in a local or staging environment, keep a tab open, deploy a new build, and open a route that tab has not visited. It works, or it offers a reload without losing typed text. Point a chunk at a 404 and confirm there is no reload loop.
