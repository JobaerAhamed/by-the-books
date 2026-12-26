# A helper container runs beside the application

Open this when manifests show more than one container per instance, or when one is proposed to add behaviour to an application.

## When a helper is the right tool

| Need | Helper does | Instead of |
| --- | --- | --- |
| A renderer reads fonts from a local directory | Keeps that directory in sync with a font registry | Adding a registry client to the renderer |
| A diagnostics endpoint has no access control | Checks client certificates before forwarding requests to localhost | Adding certificate handling to the application |
| A third-party image exposes metrics, logs or health in its own format | Translates to what the tooling expects | Maintaining a patched copy of the image |
| Many services in several languages need the same function | Provides it once | Writing one library per language |

A helper for outgoing traffic (an ambassador) lets the application call localhost while the helper finds the right shard or backend, or sends a share of requests to a trial version. Split by a hash of a stable key, so one person stays on one version. When many teams need the same logic for long, a shared service is easier to change than a helper in every instance. Where one copy per machine is enough, as for collecting logs, run one agent per machine.

A library can still win when the extra hop costs too much or when only one language is involved.

Separate containers can carry separate resource limits, so a misbehaving helper need not starve the application. That holds only if the limits are set.

## What goes wrong

- **The plain port stays open.** A helper that adds encryption or authentication protects nothing if the application still listens on a reachable address. Bind it to localhost and confirm from outside the instance.
- **It shares the instance's fate.** A helper in the request path that dies takes the service with it. Decide whether readiness should reflect it.
- **Order.** The application may start before the helper is ready, or the helper may stop first while requests still drain. Use the platform's native ordering for helpers where the version has it, and otherwise handle it explicitly.
- **Jobs that never finish.** A long-running helper beside a batch job keeps the job from completing unless the platform knows it is a helper.
- **Capacity.** Its memory and processor use, times the instance count, belongs in the sizing.

## Making one reusable

Whoever reuses the helper depends on how it behaves from outside, not on its code. Everything it reads, listens on, calls and writes is its interface. Changing a name, a unit, a default or a format there breaks users, sometimes with nothing reporting an error: a log helper that switches its output from one line per event to indented JSON can leave the collector beside it splitting every event into fragments.

Let users set parameters without rebuilding the image, through environment variables or mounted files. Supply defaults where safe, and refuse to start when a required value is missing. Write the ports and variables down in the image. Pin the version, and roll out a new one like any release.

**Verify.** In a test environment kill the helper, delay its start and terminate the instance under load. State what users see in each case.
