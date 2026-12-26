# Do we need a framework, gateway or agent loop?

Begin with one call through a small module owned by the project. It accepts the task's inputs, returns a typed result, and keeps provider formats, model name, timeouts and prompt assembly inside. That boundary makes tests and model changes cheap. Avoid designing a universal interface for every provider: features differ, and the lowest common form hides what you need.

**Add a part when its problem appears.** The first six rows go by complaint: cost and delay, then wrong or incomplete results, then control.

| Part | Evidence that justifies it | New failure to own |
| --- | --- | --- |
| Answer cache | Real repeat rate and safe reuse | Wrong, stale or leaked answers |
| Router | Measured slices where a cheaper model passes | Misrouting |
| Context building | Failures caused by absent facts | Wrong or stale context |
| Agent loop | The next step depends on discoveries | Loops, partial effects, cost |
| Input or output guard | A named harmful output, with test cases | False refusals, delay |
| Gateway | Several applications need common access, spend limits, audit or fallback | A shared outage and bottleneck |
| Orchestration framework | You are rebuilding its durable state, retries or tracing | Hidden prompts, upgrades, lock-in |
| Several agents | Separate permissions or parallel work | Lost context, conflicting actions |

For each proposed part, name the current failing metric, the simplest alternative, and the result that would remove it again. "We will need it later" is acceptable only when adding it later is demonstrably harder.

**When the default reverses**

- The organization already runs a gateway: use it from the first call. Going around it to stay simple loses spending limits, approved data handling and audit. Ask how to bypass only for a capability it cannot support.
- The repository already uses a framework: keep it for this task. Expose the rendered prompt, model settings and usage through its hooks. Replacing it needs separate evidence, not irritation during a debugging session.
- Long-running work with human approvals must survive restarts: durable workflow machinery may be right early. Hand-written state in memory is the riskier shortcut.
- A regulated launch requires content controls: the guard is part of the first version.

**Judge a framework with your hardest case, not its demo.** In a short trial, check whether you can see and alter the exact request, call the provider directly for one unsupported feature, run without the network in tests, cancel midway, resume after a crash, attribute cost, and upgrade without prompt text changing. Pin its version and run the evaluation set on upgrades, because a minor release can change a hidden prompt.

**Fallback between models is a product decision.** A second provider can keep the service up while returning a different format, weaker refusals or worse answers. Evaluate the fallback on the same set, confirm that data may be sent there, and reduce scope where it does not meet the bar. Switching provider halfway through a tool-using run can repeat effects, so resume from recorded state.

**Containing the model boundary.** Domain code should not depend on raw provider messages. Convert to project types at the module edge and validate there. Keep prompts near the module with a revision, and let a test stub replace the module. Nothing more elaborate is required for one caller.

**Verify.** In a test environment, disable the proposed part and run the evaluation set and the operational test it was meant to improve. If nothing gets worse, remove it. A guard, spending limit or audit control guards against events the set may not contain, so test it with those events before judging it. For the module boundary, count the files touched to try another model. If a trial needs edits throughout the application, details are leaking.
