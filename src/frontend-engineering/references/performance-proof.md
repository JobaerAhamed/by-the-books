# Is it really faster, and how do we keep it that way

## Which evidence answers which question

| Question | Evidence | It cannot tell you |
| --- | --- | --- |
| Why is this slow? | A profile or trace of one run | How many users feel it |
| Did this change help? | Repeated synthetic runs, same device profile, network and place, before and after | What real devices do |
| Does it matter, and to whom? | Real-user timings, split by device, network, region and page | The cause |

A score from an audit tool combines several metrics from one simulated run. A page can score 98 and be slow for real visitors: other devices, signed-in state, a consent banner, third parties that the test never triggered, long sessions, interactions nobody simulated. When lab and field disagree, field decides whether there is a problem and lab helps to reproduce it. Make the lab look more like the affected segment.

Treat an audit's suggestions as hypotheses. "Unused script: 120 KB" may be code needed one click later.

## Comparing honestly

- One run is noise. Take at least five each way and compare medians and spread. Alternate the builds if the machine is busy.
- Use the production build, empty cache and warm cache separately, and the same data.
- Name the statistic. An average hides the slow group. The three core web vitals are LCP (largest paint), INP (interaction to next paint) and CLS (layout shift). They are conventionally judged at the 75th percentile, with commonly used "good" limits of 2.5 s for the largest paint, 200 ms for interaction and 0.1 for layout shift. A look at the 95th shows who is left behind. With few samples per segment a high percentile is unstable, and the higher the percentile the more it needs, so show the sample count.
- Field data mixes the change with traffic. If a faster page starts to work for people on slow phones, they join the sample and the percentile can get worse. Compare within a segment, or split traffic between versions at the same time.
- Field data takes time to arrive, and some public sets average over weeks. Do not judge a release the next morning by one.

Say what was measured: metric, percentile, segment, build, conditions. If nothing was measured, say the improvement is expected and name the check.

Before launch there is no field data. Use throttled profiles and label the result.

## A budget that holds

Write it as number, metric, tool and conditions: "compressed script for the entry route at most 170 KB, from the production build report" or "largest paint under 2.5 s, median of five on the phone profile". "Should be fast" cannot fail.

1. Start from today's value if you are over the target, and ratchet down. A gate that fails on day one is switched off in week two.
2. Gate on what is stable. Byte size of a route is repeatable and can block a merge. Timings on shared build machines vary, so warn on them, or fail only on a large change over several runs.
3. Budget third-party cost and images too, not only your own script. Those are where growth usually hides.
4. Treat it as a ledger. A change over the limit removes something, or records who accepted the increase, why and until when.
5. Put the number where work happens: a comment on the change with the difference and the largest contributor.

Slow drift passes every single change. Keep a graph of the main pages over time, mark releases and new third parties on it, and review it on a schedule.

If there is no automated stage, record the budget in the repository and check it at release. Do not introduce a new service to hold one number unless asked. Internal tools on known hardware need a coarse size check at most.

Some slowness is bought on purpose, such as a large image or a second font weight. Where design and speed pull apart, a split test settles it better than opinion, and the result can go either way.

Time to first byte alone says little about what a person sees, so pair it with when content first renders.

A passing budget is not proof that users are happy. A slow interaction or a long request chain costs no bytes. Recheck the choice of metric when complaints and numbers disagree.

**Verify.** Add a large dependency on a branch: the check fails and names it. Remove it and the check passes twice in a row without changes. For a claimed improvement, someone else can repeat your runs from the written conditions and get a difference in the same direction.
