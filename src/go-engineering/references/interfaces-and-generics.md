# Do you need an interface, a type parameter or just the concrete type?

Use the concrete type until a consumer needs substitution, a narrower view or shared behavior. Then declare a small interface in the consuming package, and keep returning concrete types. Interfaces are satisfied implicitly, so the producer does not change.

```go
// package report
type orderReader interface {
	Order(ctx context.Context, id string) (Order, error)
}

func Summarize(ctx context.Context, r orderReader, id string) (string, error) {
	o, err := r.Order(ctx, id)
	if err != nil {
		return "", err
	}
	return o.Title, nil
}
```

The producer exports the interface when several implementations exist and callers are meant to choose, as with `io.Reader`. Mocking alone does not justify a wide one. Accept `io.Reader` where you would have taken a file name, and the function works on any source and tests without a filesystem. Follow the repository where it has settled on another layout; moving interfaces around is churn without a consumer that gains.

## Typed nil

An interface holds a type and a value. A nil `*T` stored in one is not a nil interface, so `x == nil` is false and a method call reaches a nil receiver. Return a literal `nil`, not a nil pointer variable.

## Methods

Use a pointer receiver if any method modifies the value or the type must not be copied, and then for every method. A plain `T` value does not satisfy an interface whose methods have pointer receivers. Where natural, make a method safe on nil, such as `Len` on an empty tree; do not hide a programming error where it is not.

Embedding promotes fields and methods; it is not inheritance. The inner type's methods call its own methods, never an "override" on the outer one. It can also publish what you did not mean to, such as `Lock` from an embedded mutex, so use a named field unless callers should see it. `type B A` makes a new type without A's declared methods, though methods promoted from embedded fields remain.

## Generics

Use type parameters for containers, algorithms repeated across types and functions that return values of the caller's type. If all you do is call a method, take an interface. The constraint decides the operators: `comparable` for `==`, type sets with `~` to include named types. Generic code is not automatically faster; measure.

In existing code, replacing `any` with a type parameter or an interface is worth it where callers assert types back. Changing an exported signature breaks callers, so add beside and migrate in a published module.

## `any` and escape hatches

`any` tells the reader and compiler nothing. Use the two-result assertion unless a panic is intended, and give a type switch a `default` when new types may appear. `reflect` trades compile checks for generality, `unsafe` gives up compatibility guarantees, and cgo complicates builds and cross-compilation and costs time per call. Use each only for a need the ordinary language cannot meet, behind a small interface.

**Verify.** `var _ Iface = (*T)(nil)` compiles for each intended implementation, the consumer's test uses a few-line stub, and the success path compares equal to nil.
