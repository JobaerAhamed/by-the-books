# How should modules, checks and builds be set up?

Keep one module per repository, run the standard tools in CI, and raise the `go` line on purpose.

## Modules

A module is the unit of versioning. Add a second only when parts must be versioned separately, since each needs its own tags and upgrades. `go.work` develops several together; `replace` takes effect only in the main module, so consumers never see yours.

The build picks the lowest version that satisfies every requirement, so an upstream release changes nothing until you upgrade. Major version two or higher is normally in the import path (`/v2`). Commit `go.mod` and `go.sum`, run `go mod tidy` and read what moved; `go mod tidy -diff` fails CI on drift. A bad release can be marked with `retract` but not removed from proxies, so treat anything tagged as public for good.

Before any command resolves a private module, set `GOPRIVATE` so its path does not reach public proxies and checksum services. `GONOPROXY` and `GONOSUMDB` override it when set, so check they cover the path too.

## The go line

The `go` line sets the minimum toolchain and selects language features and runtime defaults, such as loop variable scope and container-aware CPU settings. Raising it is a behavior change: do it in its own change and test it. A major Go release is supported until two newer ones exist, so stay current; the compatibility promise means a newer toolchain seldom breaks source. In a library, a higher line forces consumers up, so raise it only for something you use.

## Checks

```sh
test -z "$(gofmt -l .)"
go vet ./...
go test -race -shuffle=on ./...
govulncheck ./...
```

`go vet` catches copied locks, lost cancel functions and `WaitGroup` misuse among others. `govulncheck` (module `golang.org/x/vuln`) reports whether vulnerable functions are reachable from your code. Add a static analyzer and the project's lint configuration. Run them in CI or a pre-commit hook. Exported names get doc comments in full sentences.

When adding a linter to existing code, fail only on new findings and pay down the rest by package. `go fix -diff ./...` (Go 1.26) previews modernizations; apply them separately from behavior changes.

## Builds

- `go generate` runs only when invoked. Commit its output and fail CI when regenerating changes it.
- Pin build tools with `go.mod` `tool` directives (Go 1.24) and run them with `go tool`.
- Build tags (`//go:build`) select files, so compile and test each combination you ship.
- Cross-compile with `GOOS` and `GOARCH`. cgo needs a matching C toolchain and is off by default when cross-compiling, which can change behavior.
- `go:embed` puts files in the binary.
- `go version -m <binary>` shows the module versions and settings inside it.

## Dependencies

Start with the standard library: `net/http`, `encoding/json`, `log/slog`, `time`, `slices` and `maps` cover much of a service. Add a dependency for a need they do not meet, and count what it brings with it.

**Verify.** From a fresh clone, with `GOWORK=off` if consumers will not have the workspace, the build, tests and checks pass, `go mod tidy -diff` is empty and regeneration changes nothing.
