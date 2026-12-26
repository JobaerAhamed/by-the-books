# Should a team adopt coding assistants, and what can it expect?

## Check the ground first

Teams tend to gain more when parts are loosely coupled, interfaces are clear, feedback from build and tests is fast and a team can change and release without waiting on others. Where these are missing, faster writing piles work into review and integration. Repair the slowest of these alongside the pilot. The limit on learning is now often how fast people can understand and check changes, not how fast they are written. Who gains most is disputed and varies by task, but someone unfamiliar with the subject is likelier to accept output that looks complete and fails under real use.

Expect the most help with boilerplate, tests, documentation and contained refactoring, and the least with deciding where a system should be split, which still needs someone who understands the domain.

## Read claims with care

- Claims of large gains often come from new code without legacy constraints. On established systems, do not budget for a gain until your own data shows one. A 2025 randomised trial by METR of 16 experienced developers on their own mature open-source projects found tasks took about 19 percent longer with early-2025 tools, although the developers believed they had been faster. A 2026 follow-up leaned towards a speedup with newer tools. Its intervals included no change and its authors called the data unreliable, partly because people unwilling to work without assistants stayed out.
- Self-reports and vendor figures are leads. The 2024 DORA report, a survey of about 39,000 people, estimated that each 25 percent rise in adoption went with about 7 percent worse delivery stability and 1.5 percent lower throughput. The 2025 report, with about 5,000 people, linked adoption to higher throughput, still with more instability. Both are correlations from what respondents reported about their own work, so check the latest report and measure your own.
- A poorly received first pilot is not the last word. It may say more about setup, training or the tasks chosen than about the idea, so find out which before deciding.
- Speed is one possible benefit. Also look for shelved work that is now worth doing, handoffs that can go and alternatives cheap enough to build. Quality does not improve by itself.

## Pilot

Use real tasks on an ordinary team, with a baseline and a result that would stop it. Include stability, rework and review waiting beside output. Waiting for tools to stop changing forgoes practice that carries over, and a wide mandate before guardrails exist spreads the faults. A small reversible trial avoids both.

Before the trial starts, have the owners of the data, code and environments approve what may be sent to the service and what an agent can reach, and list which actions need a person. Ownership of generated code, possible reproduction of licensed material, disclosure and bias need the organisation's legal and policy owners. Treat suspiciously familiar output as something to check before merging.

## Ways of working

Working step by step with one assistant suits unfamiliar or risky work. Handing goals to several agents in parallel suits separable work with runnable checks, and is bounded by how much you can review. People move between the two by task. Assistants also help with research, comparing options, searching history and data, and design discussion, if tasks stay small and progress is tracked.

The quick run of small rewards can pull people into long unbroken sessions and into accepting one more change. Agree checkpoints and stopping times.

**Verify.** At the end of the pilot, show delivery and stability against the baseline, what reviewers report, what stops, and the decision to adopt, adjust or end.
