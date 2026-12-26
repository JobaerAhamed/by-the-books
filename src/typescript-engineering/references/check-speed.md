# Type checking, the build or the editor is slow

Measure before changing anything, and check the major version first. TypeScript 7 is a native compiler, typically many times faster on full builds, so on 6 or earlier the upgrade may beat every fix below.

## Before upgrading

- 7.0 removed the options 6 deprecated, such as `baseUrl` and the old `node` module resolution. Get a clean run on 6 first.
- Tools built on the old programmatic interface (lint rules, template type checkers, editor plugins, loaders) do not work against it unchanged. 7.1 has a new, different interface. Confirm each tool, or keep the 6 compiler beside it for them.
- Compare the two compilers' errors on the same commit before switching the merge check.

7 type-checks in parallel. `--checkers` (default 4, experimental) and `--builders` for referenced projects trade memory for time, and the two multiply, so lower them on a small CI machine.

## Find which part is slow

| Slow | Look at |
| --- | --- |
| Command-line check | `tsc --extendedDiagnostics` for files, types, instantiations and time per phase; `--generateTrace <dir>` for the expensive types |
| Editor | The language service log, very large files and types, how many files one project loads |
| Application build | Whether the bundler type-checks in line with transpiling |

A slow bundle is often not type checking at all.

## Fixes, cheapest first

| Finding | Response |
| --- | --- |
| Far more files than expected | `--explainFiles` says why each is there. Tighten `include` and `types`, exclude generated output, delete dead code |
| Build waits on the check | Transpile in the bundler and run `tsc --noEmit` as its own required step, with `isolatedModules` on |
| Everything rechecked each time | `incremental`, with its state file cached in CI |
| One large program | Project references along package boundaries that already exist, built with `tsc -b` |
| A few expensive types | Name intermediate types, annotate exported return types, use `interface extends` instead of repeated intersections, break up very large unions, bound recursion |
| Time in library declarations | `skipLibCheck`, which also stops checking your own `.d.ts` files |

An unused dependency costs check time only if its declarations are loaded, through an import or a `types` entry, or before 6.0 through automatic loading of global declaration packages.

For types, the trace points at the file and position. Change that one type and measure again. Simplifying by guesswork rarely moves the total.

Project references add build order, declaration output and configuration to maintain. For a small project `incremental` is enough.

## What not to do

Do not buy speed by turning off `strict`, replacing types with `any`, or dropping the check from the pipeline. That changes what the project guarantees and is the owner's decision. A check moved out of the build must still block the merge.

**Verify.** Time a clean and an incremental run before and after, on the same machine and more than once. Plant a type error in each package and confirm the merge check still reports it.
