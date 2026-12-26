# Model calls cost too much or take too long

**Find the dominant part first.** Per request type, record input, reused input and output tokens, number of calls, retries, queueing, retrieval and tool time, time to first token and time per output token. A rough model is: wait before the first token + output tokens x time per token + everything outside the model. A 900-token answer is not fixed by trimming the prompt.

Two common surprises:

- History is resent each turn. Twenty turns adding 500 tokens each send about 105,000 input tokens in total, not 10,000.
- A failed answer retried twice is three calls. Improving first-attempt success may save more than a cheaper model.

**Levers, safest first**

| Lever | Helps | Can the answer change? |
| --- | --- | --- |
| Remove duplicate calls, cap runaway loops | Both | Not if they were redundant |
| Reuse a stable prompt prefix | Input cost, first token | Not if the prompt text is unchanged. Yes if you reorder it to gain the prefix |
| Deferred batch processing | Cost, for work that can wait | Not intended to, but results arrive later |
| Run independent steps in parallel | Latency | No, if truly independent |
| Stream the response | Perceived wait only | No, but text appears before final checks |
| Shorter output or context | Both | Yes |
| Smaller, compressed or tuned model, routing | Both | Yes |

Score the affected slice before and after any "yes".

**Prefix reuse** needs an identical beginning. A value that changes on every request, such as a timestamp, destroys it when placed in the first line. A user name there stops different users sharing it. Put fixed instructions, tools and shared documents first, and variable content last. Moving text is a prompt edit, so score it before release, and keep a short repeat of the decisive rule at the end if the task needs one. Keep serialization order stable. Check the provider's minimum length, lifetime and write price: if writing costs extra and the prefix is seldom reused before expiry, the bill rises. Confirm with the reported reused-token count, not with the request layout.

**Streaming and safety.** If a check must see the full answer (a private detail, an unsupported dosage), do not stream it unfiltered. Buffer, or stream only progress. Otherwise the check runs after the harm.

**Routing to a cheaper model**

1. Score the small model by request type. Route a slice only where it meets the bar.
2. Choose a signal that predicts difficulty. Word count does not: "Can I take this with warfarin?" is short.
3. Score the router separately. Sending a hard question to the small model and an easy one to the large model have different costs.
4. Default uncertain cases to the stronger path, and record the route with each result.

A cascade tries the small model first and escalates when a check fails. If the small call costs 20% of the large one and 30% escalate, the average is 50% of the large cost, and escalated users wait for both. It works only if the check catches bad small-model answers. The small model's own statement of confidence is a weak check until tested.

**Duplicate requests for the slow tail.** If a few calls stall at random while the typical call is fine, send a second copy after a delay near the slow percentile, take the first valid reply and cancel the other. If failures were independent, a 1% failure rate would become about 0.01%. They often are not: an oversized prompt is slow twice, and a second copy sent into an overloaded or rate-limited service makes it worse. Use this only for calls without side effects, cap the share that may be duplicated, and count the extra tokens, since a cancelled call may still be billed. Treat it as cover while the cause is being found.

**Serving your own model.** Separate time spent reading the prompt from time spent generating, and queueing from both. Reading the prompt is usually limited by compute and generating by memory bandwidth, so faster arithmetic shortens the first wait and may barely move tokens per second. Batching raises throughput and may lengthen individual waits. Compression (quantization) reduces memory and can cost some languages and mathematical reasoning more than an average shows, so score those slices separately. Test under real concurrency and prompt lengths. Keep model files on local or nearby storage instead of downloading them at each start, or every restart and scale-out waits on the transfer before serving anything.

**Report distributions.** A cache can halve the average while the slowest users see no change. A run that makes ten independent calls meets a 1-in-100 slow call about one time in ten. Give median and tail by request type, cost per accepted result, and quality on affected cases.

**When not to optimize.** If a month's spend is less than a day of the work, set a spending alarm and leave it. If latency is dominated by a slow lookup, fix that and leave the model alone.

**Verify.** Replay the same representative requests before and after, including cold caches. Show the predicted dominant component fell by roughly the amount expected, and that the affected slice still meets its bar.
