# C, C++ or unsafe native code that handles outside data

Open this only when the repository contains C, C++, assembly, or unsafe or foreign-function blocks in another language. A mistake here can run the attacker's code, not merely return wrong data.

**Find where outside bytes meet a size.** Outside bytes include files, packets, arguments, environment values and anything a user stored. Images and other "data" formats are inputs to parsers and can carry an exploit.

| Pattern | Problem | Instead |
| --- | --- | --- |
| `gets`, `strcpy`, `strcat`, `sprintf`, `scanf("%s")` | no destination bound | a form that takes the size, such as `snprintf`, or a string type that owns its length |
| `strncpy` | may leave the result unterminated | copy with explicit length and terminator |
| `snprintf` result ignored | silent truncation changes a path or command | compare the returned length with the buffer and fail |
| `malloc(count * size)` | multiplication wraps, giving a short buffer | check before multiplying, or use an allocator that checks |
| signed length checked only against a maximum | a negative value converts to a huge one | unsigned sizes, check both ends and each narrowing conversion |
| `printf(user_text)` | the text is read as a format | `printf("%s", user_text)` |
| pointer used after free or after a container grew | memory reused under attacker influence | single ownership, scoped lifetimes |

Bound checks belong beside the copy, against the space that remains and not the total size.

**Leftover data.** An uninitialized buffer, padding in a struct sent over the wire, or a reused one read past the new content discloses what was there before: another user's request, keys. Initialize, and send only the written length. Clear secrets with a function the compiler will not optimize away.

**Make mistakes harder to exploit,** after fixing them: stack protector, fortified library calls (they need optimization enabled), position-independent executables, read-only relocations, non-executable data. These raise the cost and do not remove the bug.

**Find them.** Build tests with address and undefined-behavior sanitizers, fuzz each parser with them on, and treat compiler warnings on conversions and formats as work. A sanitizer sees only the paths that run.

**Contain what you cannot verify.** Run a large third-party decoder in a separate process with no network, no secrets and resource limits. For new parsers, a memory-safe language is the stronger control where the project allows one. Rewriting working code solely for this is a larger decision for the owner.

**Unsafe blocks and bindings** in safer languages owe the same checks at their boundary, since the language's guarantees rest on them.

**Verify** by feeding lengths of zero, the limit, one over, negative and near the integer maximum through the public entry, under sanitizers. Valid boundary values produce the specified result. Invalid or unrepresentable lengths are refused cleanly. No case produces a sanitizer finding, unintended truncation or out-of-bounds access.
