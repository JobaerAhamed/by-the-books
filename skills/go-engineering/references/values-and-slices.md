# Why did this slice, map or value change, or fail to change?

Arguments are copied, but a slice, map or pointer copy still points at the same data. State who owns mutable data across a call: by default the caller keeps it, so a function that stores a slice or map copies it, and a method that returns internal state returns a clone.

```go
func (r *Registry) SetTags(tags []string) { r.tags = slices.Clone(tags) }
func (r *Registry) Tags() []string        { return slices.Clone(r.tags) }
```

`slices.Clone` and `maps.Clone` are shallow. Where ownership transfers instead, say so in the doc comment, and the caller stops touching it. Copying matters most where another goroutine can read the data.

Pass values unless the function must mutate, the type must not be copied (it holds a lock), measurement shows the copy costs something, or absence has meaning. Values show where data moves and can avoid the heap allocation a pointer causes.

## Aliasing

- A subslice shares its array. `append(s[:2], x)` overwrites `s[2]` when capacity allows. Cap with `s[:2:2]` or copy.
- Appending inside a function does not lengthen the caller's slice. Return the result.
- A short subslice or substring keeps the whole buffer alive. Keep a copy (`slices.Clone`, `strings.Clone`).
- `slices.Delete` (Go 1.22) zeroes the vacated tail. After hand-written removal of pointers, clear it yourself.

## Nil, empty, copy, compare

- A nil slice has length zero and accepts `append`; prefer `var s []T` and test `len(s) == 0`, since `s == nil` misses empty non-nil slices. JSON can encode the two differently.
- A nil map reads as empty and panics on write.
- `v, ok := m[k]` separates a missing key from a stored zero. `map[K]struct{}` serves as a set.
- `copy` moves the shorter length, so copying into a nil slice does nothing.
- `==` between interface values holding the same non-comparable type, such as a slice, panics. Use `slices.Equal`, `maps.Equal` or a method. `reflect.DeepEqual` is slow and treats nil and empty as different.
- When you know the count, pass it as capacity: `make([]T, 0, n)` for a slice, `make(map[K]V, n)` for a map. `make([]T, n)` followed by `append` leaves `n` zeros in front.

## Loops

- The range value is a copy. Assign through the index.
- A slice's length is fixed when `range` starts, and ranging over an array value reads a copy.
- Map order is unspecified; sort keys where output or hashing needs order. A key added during iteration may or may not be visited.
- `break` in `switch` or `select` leaves only that statement. Label the loop.
- From Go 1.22, variables declared by a `for` loop are new each iteration, in modules whose `go` line says 1.22 or later. Older modules share one, so closures and goroutines see the last value.
- `defer` runs at function return, not iteration end, and its arguments are evaluated at the `defer` line. Move the body into a function.

## Strings and numbers

`len` counts bytes, `s[i]` is a byte, and `range` yields code points at byte offsets. Convert to `[]rune` to index by code point; one visible character may take several. `TrimLeft` and `TrimRight` take a set of characters; `TrimPrefix` and `TrimSuffix` remove an exact affix. Build strings in loops with `strings.Builder`, and stay in `[]byte` with `bytes` when data arrives and leaves as bytes.

Integers wrap silently at run time, and conversions truncate silently, so check where it matters. A leading zero means octal; write `0o17`. Compare floats with a tolerance. A bare integer as a `time.Duration` is nanoseconds; write `5 * time.Second`. Elapsed time between two `time.Now` readings in one process ignores wall clock changes.

## Designing the type

Make the zero value work, or fail clearly. A named type stops units mixing. Use `iota` only for values that never leave the process, because inserting a line renumbers the rest; write stored or sent values explicitly, and reserve zero for "unset". Named results start at zero, so an early bare `return` can return something unintended. A closure that mutates captured variables hides data flow and needs synchronization across goroutines.

In existing code, adding a defensive clone is safe unless some caller relies on seeing later changes. Look for that first.

**Verify.** Mutate the argument after the call and the returned value after reading, and check the object is unchanged. Test nil, empty, one element and non-ASCII input, and run map-order-independent assertions repeatedly.
