# Shaping a new API or resource from what callers need to do

**Say what is broken and what success looks like.** One or two sentences each, with success stated as caller behavior, such as a partner completing a booking without contacting support. Settle protocol and shape arguments against it.

**Start with tasks, not tables.** Write three to five things a caller must accomplish, one real sequence of requests for each, and a short list of what the API will not do. A surface copied from the database turns every internal rename into a breaking change, and exposes columns nobody meant to publish. Test it: could you change the storage without a caller noticing?

**Look for consistency before elegance.** Reuse the names, paging, errors and identifiers of neighbouring endpoints. A caller who has learned one should guess the next.

Give each resource the standard methods its tasks need (get, list, create, update, delete), in the same form everywhere, so that learning a new one costs nothing. A calculation or other stateless call that fits no noun can stay a plain remote call. Callers build on what they can see of your internals, and you must then keep it, so expose only what the tasks need.

**Pick the level.** Count calls per task. If showing one list needs a call per row, a thousand rows cost a thousand and one calls, so add a filtered or combined read. If one call does everything through a mode parameter, the complexity has only moved into its arguments. If your own next feature could be built on it, the level is about right. The common case should be easy and the unusual one still possible. When an existing call is too heavy, add a narrower method, a bulk form or a filter beside it instead of changing it. Sending a whole structure where the receiver needs one field (stamp coupling) makes unrelated changes break it.

## Resource decisions that are hard to reverse

**Nest only for true ownership.** Nesting says the child is deleted with the parent, inherits its access and never moves. Boats change marinas, so the marina is a field on the boat. Putting it in the path changes the identity on every move, and every saved link breaks.

**Model only needed relationships.** Each has a long-term cost: deleting one much-followed account may touch millions of records. Needing a "move" operation often means the hierarchy or the identifier was wrong.

**Reference or embed.** Reference shared data by ID, because an embedded copy goes stale and leaves unclear where to change it. Embed small, bounded data that has no life of its own. If callers always fetch both, allow an explicit expansion. Keep the ID field and the object field separate.

**Split a part out** when it is much larger, more restricted or far more often written than the rest: medical notes on an appointment, the current bid on an auction lot. You gain separate permissions and lose a single atomic update.

**A relationship with facts** such as a role or a join date is its own record, and a duplicate pair is a conflict. A plain link can be add and remove on one side.

**Variants.** Use one resource with a type field if callers list the variants together and operate on them the same way. Use separate ones if behavior differs. An operation taking any unrelated type grows special cases.

**Dangling references.** Say what happens to references when the target is deleted: refused, cleared or left pointing at nothing. Do not promise integrity across services that nobody enforces. Tell callers they may meet a missing target.

## Before others build on it

1. Write the contract with examples, including one failure and one repeat, and note rejected alternatives.
2. Have someone from the calling side complete a task against fixed example responses. Ask what they had to guess. A sign-off is not feedback. For a public API, build alongside a few real partners before general release, more than one because some will drop out.
3. Check what is returned field by field. Return a chosen list, never the whole internal object.
4. Know the owner and list the endpoint where the organization tracks them, including preview ones, which tend to stay reachable.

**Leave room, not features.** Return objects, keep enumerations open and inputs optional. Do not add parameters for imagined needs, since each has to be supported and is hard to withdraw.

**Lighter path.** An endpoint for one screen in the same repository can be shaped for that screen, as long as nobody else can reach it. Before widening access, come back to this page.

Verify by timing a newcomer from the documentation to a first correct call, then rename one internal column on a branch: no contract test should change.
