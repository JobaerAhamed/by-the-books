# This code is slow

This is for program code. A slow database query, page load or overloaded service has evidence of its own to collect.

**Ask how fast is enough, and for what input.** "Under 200 ms at the 95th percentile for 10,000 rows" tells you when to stop. Without it, tuning ends when someone gets tired. If the owner cannot say, record today's number and the size it was measured at.

Efficiency is useful work for the resources spent, which is not the same as speed: a change can cut latency by using far more memory or cores. Say which one is being bought. Wasted compute costs money even when more hardware is available, and the usual win is leaner ordinary code, rarely a rewrite in another language.

**Measure before choosing the fix.** Guesses about hot spots are unreliable even from experts. Profile a realistic run and separate time computing from time waiting, because a CPU profile will show an idle program when the real cost is a remote call. Then bound the prize: making a part that takes 5% of the time free saves 5%. A part that takes 40% made ten times faster gives about 1.6 times overall.

The profiler can wait when the waste is plain from reading and the correction makes the code no worse, such as a query inside a loop or a list scanned for every element of another list. Fix it, but still time before and after.

**Estimate first.** Rough latencies and complexity analysis tell you whether a target is possible: memory is measured in nanoseconds, a local network round trip in fractions of a millisecond, a trip across continents near a hundred. At 0.5 ms each, a thousand sequential calls take 500 ms, so a 100 ms target needs fewer calls, not faster code.

**Work down this order,** because earlier steps win more and cost less clarity:

1. *Remove work.* Unused results, repeated parsing, loading whole records for a count.
2. *Repeat less.* Batch round trips, move invariant work out of loops, look up through an index or map. Going from every pair to a hash lookup changes 10,000 rows from 100 million comparisons to 10,000.
3. *Stream it* when memory is the limit, holding a window instead of the full set.
4. *Make each step cheaper.* Fewer allocations, presized buffers, compact layouts. These depend on runtime and version, so remembered tricks need measuring again.
5. *Move it, or run parts in parallel,* with the coordination that brings.
6. *Remember results.* A cache adds invalidation, staleness and memory growth, so it comes late and needs an answer for each.

Where no single step is enough, list what the usual input must do, make that route direct, and test once at entry for the rare cases, which are handled apart.

**Know where it hides.** The cost is the work per item times the number of items: a 3 ms call is invisible once and costs 30 seconds in a loop of 10,000. A test with 50 rows cannot show quadratic growth, so measure at two or three sizes and look at the ratio. When doubling the input quadruples the time, the algorithm is the problem and constant-factor tuning will not hold.

**Choose the benchmark level.** A microbenchmark is cheap and easiest to fool; a whole-program run takes longer and is closer to the truth; measuring in production is truest and riskiest.

**Benchmarks mislead.** The compiler may delete a result nobody uses. The first runs include warm-up, and caches from one version help the next. One run is noise. Compare old and new alternately on the same machine, repeat, and trust the ratio above the absolute number. A small benchmark can improve while the program does not, so finish with the original scenario.

**Keep the behavior.** An optimization is a change like any other. Pin the output first, with attention to what fast versions often alter: order of results, handling of duplicates, floating-point accumulation order, error on the first bad item versus the last, and memory at peak. If the faster version must differ, for example approximate or unordered, that is for the owner to accept.

**One change at a time, and undo the ones that do not pay.** A change with no measurable effect has cost readability for nothing, unless it also made the code simpler. Where a fast version is harder to read, leave a comment with the measured gain and the plain algorithm it replaces.

In hard real-time or tightly constrained systems, worst case matters more than average and needs attention from the start. Do not defer it to a tuning pass.

Verify with the original scenario at realistic size: before and after figures from the same setup with their spread, unchanged output on the pinned cases, and the target met or the remaining gap named.
