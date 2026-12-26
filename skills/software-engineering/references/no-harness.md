# The code will not run in a test

**Name the obstacle first,** because the two kinds need different edits. Either the code cannot run apart from its surroundings, or it runs and you cannot see what it did.

**Look for a substitution point that already exists:** an interface, a protected method, a configuration entry, a module or link step you can swap, a local database, a fake the dependency's owner ships. Using one needs no production edit.

**Otherwise open one with the smallest mechanical edit.**

| Obstacle | Smallest opening |
| --- | --- |
| Constructor opens a connection or client | Add a constructor or parameter that accepts it. The old form builds it and delegates |
| One bad call inside a method | Move the call into its own method and override that in a test subclass |
| Direct clock, random or environment read | Pass the value, or a function returning it, with today's source as default |
| Global or singleton | Pass it in. If too many places read it, add a test-only setter and restore the old value after each test |
| Free function in a procedural language | Swap it at link time, call through a function pointer, or define it out in the preprocessor |
| Final or sealed third-party class | A thin wrapper exposing the calls you use |
| Argument that is painful to build | Pass the two fields the code reads, or a null if this path never touches it |
| Takes a filename or path | Accept the reader or stream instead. The old form opens it and delegates |
| Result vanishes into a screen, file or remote call | Split computing from sending and assert on the computed value, or send to a recording fake |

These edits land before any test protects them. Keep them to added parameters, extracted calls and wider visibility, copy signatures instead of retyping, and change no logic. Loosening private access for the sake of a test is a fair trade in legacy code. Record it so it can be tightened later.

**It also pays in speed.** Where each change waits on a long build or a slow start, extracting an interface at the expensive dependency shortens the loop for later work, at the price of one more layer to read. Do it where changes recur.

**Traps in this step.**

- *Ownership.* A class that created its connection also closes it. Once a caller supplies it, the class may close a connection that others still use, or free it twice. Decide who releases it for each constructor.
- *Defaults.* Some languages evaluate a default argument once, when the function is defined. A default clock value then freezes at startup. Default to the function, not its result.
- *Overriding a method that a constructor calls.* In C++ the base version runs. In Java and C# the override can run before the subclass has set its fields. Extract from an ordinary method, or pass the object in.
- *Shared setters.* A test that replaces a global leaks into tests running in parallel.
- *A fake that is too kind.* If the real call can fail, return partial data or preserve order, a fake that does otherwise lets broken code pass.

**If the code runs only against production,** do not make that your harness. Capture the query and, with access you have been granted, a scrubbed sample of its result, and feed the sample to the code that groups or formats it. Keep a separate check on the query itself, since a fake result set says nothing about whether the SQL is right.

A seam that needs a large fixture is also a finding about the design: the unit depends on too much.

**When to choose a coarser check.** If opening a seam means editing dozens of lines blind, run the whole program on sample files or in a container first, with outward connections blocked or pointed at disposable targets, since a container alone does not stop it reaching real services. It is slower and vaguer, but it covers the seam edits themselves. Move closer afterwards.

Verify that production callers compile and behave unchanged through the old constructor or signature, that the seam diff contains no altered condition or value, that one test reaches the code with the substitute in place, and that each resource is released exactly once in both paths.
