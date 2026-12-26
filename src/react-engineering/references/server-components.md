# Server components: what runs where, what may cross, and what is exposed?

Keep components on the server by default and mark the smallest interactive leaf as client. Read the installed framework's documentation for caching and routing, since those differ and change between versions.

## Where the client begins

`'use client'` marks a module **and everything it imports** as client code. Put it on a page and the page's whole tree of imports is in the bundle. Put it on the button.

A client component can still show server output, if it receives it instead of importing it:

```tsx
// page.tsx, server
<Collapsible title="History">
  <OrderHistory orderId={id} />   {/* stays on the server */}
</Collapsible>
```

The marker is needed only where server code meets client code, not in every file below it. If a whole region shares fast-changing state, one wider client region is simpler than many leaves passing messages.

## What crosses is public

Props from server to client are written into the response. Anyone can read them, shown or not.

- **Pass picked fields, never the record.** `<Profile user={user} />` ships the password hash, the internal notes and whatever column is added next year. A narrower type does not help, since types remove nothing. Build the object: `{ name: user.name, avatarUrl: user.avatarUrl }`.
- Plain values, arrays, plain objects, dates, maps, sets, promises, elements and server functions can cross. Ordinary functions and class instances cannot.
- Mark data access and secret-reading modules as server-only in the way the framework offers, so that a client import fails the build. Convention alone does not survive a refactor.

## Server functions are public endpoints

A function marked `'use server'` can be called by anyone with any arguments, whatever the button that triggers it shows.

Inside each one, in this order: find out who is calling, parse the arguments, check that this caller may do this to this record, act, return only what the screen needs. A check in the page, the layout or the disabled button protects nothing. Do not capture secrets in an inline server function, because captured values may travel through the browser.

Use them for changes. They are not meant for reading data: read in a server component, or through the data layer on the client.

## Reading data

- Read where it is needed, through the resource module, which checks access itself. Two pages that reach the same record then get the same check.
- **Awaits in a row are a waterfall.** Start independent reads together, and start slow ones before awaiting quick ones.
- Put a `Suspense` boundary around the slow region so the rest is sent first. Group what is misleading apart.
- Deduplicate within one request with the framework's or React's per-request cache. A module-level cache outlives the request, so per-user data in it reaches other users.
- A cached page or fragment must not contain one user's data. Know what your framework caches by default, for the installed version.
- After a change, refresh by the same record names the reads use.

## First render differs from the server's

Client components also render on the server for the first load, so the browser's first render must match: no stored values, viewport size, "now" or random ids in it. Pass the server's value down, use `useId` for ids, or draw the same placeholder on both sides and fill it afterwards. `suppressHydrationWarning` covers one element only, and React does not patch the text, so a wrong greeting stays wrong.

## When not to use them

An application behind a login with a separate backend, long sessions and little first-load pressure gains little and takes on a second runtime. Stay in the browser.

**Verify.** Search the page's response for a field that should not be there. Call each server function directly, signed out and as another user: it refuses. Import a server-only module from a client file: the build fails. Compare the route's script size before and after moving the marker.
