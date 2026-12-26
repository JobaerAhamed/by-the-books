# The failure happens sometimes and will not reproduce

**Thousands of clean local runs are information.** They suggest the trigger is something your setup lacks (concurrency, real latency, particular data, elapsed time, restarts, another job), though a rare enough failure looks the same. Running the same loop longer is weak. Vary one condition instead, in a disposable setup with outward effects stubbed. Do not move the clock, kill processes or add load on a shared or live system.

| Pattern | Suspect first | Way to raise the rate |
| --- | --- | --- |
| More often under load or on faster machines | Race, exhausted pool, timeout | Add workers. Insert a delay between the read and the write you suspect |
| At certain times or dates | Time zone, daylight saving, month end, expiry, overlap with another job | Set the clock, run both jobs together |
| After long uptime | Leak, counter overflow, stale connection or cache | Shrink limits so it arrives sooner |
| Depends on what ran before | Shared or leftover state | Shuffle order, record the order and seed |
| Particular customers or records | Data shape: size, encoding, null, duplicates | Replay those records, scrubbed |
| Around deploys or restarts | Interrupted work, mixed versions, repeated delivery | Kill the process between each pair of steps |

**A worked interleaving.** A nightly job writes a record, times out waiting for confirmation, and a retry wrapper runs it again. If the first attempt was slow and not dead, both now write. A late first attempt can overwrite the second with older values, or both append. Locally the write takes 2 ms and never times out, so 5,000 loops prove nothing about it. Hold the first attempt beyond the timeout and it may fail on the first try. If it does not, the wrapper has lost standing as a suspect, which you would never learn by rewriting it.

**If it still will not fail, instrument and wait.** Do not ship a speculative rewrite as a fix. It risks new faults, and a month of silence cannot distinguish luck from success. Choose what to record by asking which observation would separate the remaining hypotheses:

- an identifier per run and per attempt, start and end times, host and version
- a hash or version of the record before and after each write, with the writer's identity
- a cheap invariant check right after the write that preserves context at the moment of corruption, not weeks later when a report looks wrong

Leave out personal data and secrets, and cap the volume. Add detection and a way to restore the affected record meanwhile, so the next occurrence costs less. Say plainly that the cause is unproven.

Containment is reasonable when harm is serious, for example refusing to overwrite a newer record. Label it as containment and keep the instruments in place.

**Beware the observer.** Logging, breakpoints and debug builds change timing. A failure that vanishes when you add a log line has been moved, and the disappearance itself points toward timing. Record into memory and write out later when that happens.

**How many clean runs are enough?** With independent, representative runs and a fixed 5% failure rate, sixty clean runs happen by chance about 4.6% of the time, since `P(no failures) = (1 - p)^n`. Three divided by the failure rate is a useful guide to that level. It is evidence against the old rate, not proof of a fix, and correlated runs or changed conditions weaken it. A deterministic test that forces the bad ordering is worth more than any count.

An unreliable test in the suite is a related but separate matter: whether to quarantine or retry it is a test policy decision, while finding why the product misbehaves belongs here.

Verify that the forced condition fails on the old code and passes on the new, or, if it never reproduced, that the next occurrence will leave enough evidence to confirm or eliminate each named hypothesis.
