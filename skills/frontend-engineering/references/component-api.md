# A shared component needs one more flag, or many callers depend on it

One caller with a special need can often compose around it. Generalize when a second real caller has the same need. Two similar-looking uses with different reasons to change are better as two components.

## Choose the opening by who owns the varying part

| Varying part | Mechanism |
| --- | --- |
| The caller has finished UI to place in a fixed spot | A content slot |
| The caller's UI needs data the component holds: the row, the open state, the active index | A slot that receives values, such as a render callback or scoped slot |
| A finite, named difference in look or behaviour | One variant property with a closed set of values |
| Order, presence and markup of the parts all differ | Composable sub-parts sharing state inside |
| Only behaviour is shared and markup never is | A headless function or hook |

Booleans multiply. `compact`, `bordered`, `inline` and `danger` allow 16 looks, of which perhaps five were ever designed. If two flags contradict each other they are one variant. If a flag names a caller (`isCheckout`, `inCard`), the caller's knowledge has leaked in.

Sub-parts are the most flexible and the hardest to use correctly. They suit menus, dialogs and tabs. For an application component used in one place they are ceremony.

## Pass what it uses

Prefer the values it reads over a whole record: `name` and `avatarUrl` let the component serve a team as well as a user, and unrelated changes do not reach it. Pass the record when the component is about that record and reads most of it. Six separate fields that always travel together are worse. For actions, report what happened (`onSelect(id)`) and let the caller decide. A long parameter list is a prompt to look for two jobs, not proof.

## Who owns a live value

- **Controlled:** the caller holds the value and gets change requests. Needed when other UI must read or veto it.
- **Uncontrolled:** the component holds it and takes a starting value. Simpler for an isolated field, and correct for a draft. Ignoring later changes to a starting value is the contract, not a bug, if the name says so (`initialValue`, `defaultOpen`, or whatever the project uses).
- **The bug** is the mismatch: a property named `value` that is read once, or an effect that copies later values over what the user typed.

Supporting both is worth it for primitives. Do not switch mode during the component's life, for example by passing nothing first and a value after loading.

When the caller must reset an uncontrolled draft, give it an explicit way: a new identity for the instance or a reset action.

## Changing something with many callers

A default that changes by one pixel changes every screen. Before editing:

1. Count callers and look at how they use it, including wrappers and style overrides that reach inside it.
2. Add the new behaviour as opt-in, with today's output unchanged. If the old default is simply wrong, change it as its own piece of work with its own review.
3. Compare rendered output for the affected variants before and after. An unrelated component that differs means the change reached too far or should apply there too. Ask its owner.
4. Remove the old path only when no caller uses it. Consumers in other repositories need a versioned release and a note they can act on.

Reverse the opt-in rule for a security or accessibility defect. Fixing all callers at once is the point there.

## Third-party components

Wrap one when it appears in many places and you add defaults, theming or restrictions, or when replacing it is plausible. The wrapper exposes your vocabulary. Passing every vendor property through leaves you as coupled as before with an extra layer. A library used once needs no wrapper.

**Verify.** Write the call for the new case and for the most common old case. Neither should need a comment to explain a flag. List the combinations the API allows and check each is a design someone wants. Render existing callers before and after and expect no difference outside the opted-in one.
