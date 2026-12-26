# Where does fetching live, and why do two screens disagree about the same record?

One module per backend record owns how it is fetched, parsed, cached, changed and refreshed. It sits below the features. When checkout and the order list each write their own `useOrder`, they pick different cache keys, and a save in one leaves the other showing the old total.

```ts
// resources/orders/keys.ts   imports nothing, so any resource may use it
export type OrderFilter = { status?: string; page: number };
export const orderKeys = {
  all: ['orders'] as const,
  list: (filter: OrderFilter) => ['orders', 'list', filter] as const,
  detail: (id: string) => ['orders', 'detail', id] as const,
};

// resources/orders/orders.ts
export async function fetchOrder(id: string, signal?: AbortSignal) {
  return parseOrder(await transport.get(`/orders/${encodeURIComponent(id)}`, { signal }));
}
export async function cancelOrder(id: string) {
  const order = parseOrder(await transport.post(`/orders/${encodeURIComponent(id)}/cancel`));
  return { order, stale: [orderKeys.all, stockKeys.all] };
}
```

Wrap these in whatever query cache, route loader or server read the project has. Features call `useOrder(id)` and `useCancelOrder()`. They do not see URLs, keys or wire shapes.

## Rules

- **The fetch primitive is allowed only in the transport module, and transport and the cache hook only in `resources`,** by a lint rule on the import or the global. This one rule prevents most disagreements between screens.
- **Every input is in the key,** including the filter, the locale and the account or tenant if one session can switch.
- **Parse at the edge.** Turn the response into the shape the screens use, once. A cast makes a changed field crash somewhere far away.
- **A write names what it makes stale,** in the same file as the write. Cancelling an order changes stock as well, so it imports the key file of `stock`. Key files import nothing, so this cannot create a cycle.
- **Optimistic changes live here too.** Undo only this write's own effect. Restoring a whole snapshot also erases a later edit that succeeded. Two writes to one record can answer in the wrong order, so send edits to one record one after the other, or have the server refuse a write based on an old version and keep the refused draft. A server version also tells you which response is out of date, but not which edit the user meant to win.
- **Need a slice?** Derive it from the cached record with a selector. A list and a detail endpoint are two reads under one key root, and one write makes both stale. Do not add a third shape for one screen.

One freshness rule for each record: how old it may be, and what refreshes it. A price at the point of payment is read again whatever the cache says.

## When a feature already fetches it privately

The dashboard needs invoices, and `useInvoice` sits inside billing. Adding a new invoice module beside it makes the second copy this page is about.

1. Search for the record's URL and cache key before writing any fetch.
2. Move the existing fetch, type and key into the shared module, then add what the new screen needs there.
3. Point the first feature at it and delete its private copy, in the same change. It touches another team's import line and is worth it, so say so.

Do this when you add a reader, or when the two copies caused the fault. An unrelated fix leaves the fetch where it is. If you may not touch that feature, use its existing key and shape in the shared module and name the leftover copy in your answer.

## Who owns it

The team that owns the backend record, or the feature that writes it most. Others may add a read. A change to parsing, keys or invalidation goes through the owner.

## When this is wrong

- **A generated client from an API schema** already owns fetching and types. Keep the resource module for keys, parsing of loose fields and invalidation.
- **A graph API with a normalized cache:** records have identity there, so features may declare the fields they need beside the component. Writes still say what they touch.
- **Server components** read on the server without a browser cache. The module stays, marked server-only, and returns only the fields the screen needs.
- **An app with one feature:** a folder inside the feature is enough. Move it down when a second feature reads the record.

**Verify.** Open the list, a detail view and a total that show one record. Change it in one place: all three agree without a reload, also when the refetch is slow. Search features and `ui` for the fetch primitive, transport and the cache hook and find none. Sign out and in as someone else: no earlier record appears.
