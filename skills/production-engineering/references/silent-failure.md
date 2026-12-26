# It was broken and nothing alerted

A failure that stops events arriving, or turns them into something excluded, makes the graph calmer than usual.

## Find which silence it was

| What failed | What the graphs showed | Cover |
| --- | --- | --- |
| Name record, certificate, routing or a client release | Zero errors, because no requests arrived | Floor on successful outcomes, probe from outside |
| Authorization rejects everyone | Server errors at zero, client errors up | Watch the share of rejections and how many distinct callers get them |
| Page returns success with an empty or error body | Success rate at 100% | Check content in a probe, count completed business outcomes |
| Fast failures | Latency improved | Count failed requests as bad. Report latency of successes separately |
| Job never started | No failure recorded | Age of the last successful completion |
| One customer or region fully down | Totals barely moved | Break down by segment, count segments failing |
| The metrics pipeline died | No data, read as healthy | Missing data is its own alert |

## Set a floor on successes

Count finished user outcomes, such as orders placed, not requests received. Compare with the same hour in recent weeks. A drop to 40% of the usual for ten minutes is an untested starting point. Tune it against known quiet days, holidays and past incidents.

A ratio alone is not enough. Zero successes out of zero attempts has no ratio, and many systems draw that as fine or as nothing.

Where volume is low or bursty the floor is noise. Then rely on probes, and on the time since the last success against how long a gap normally gets.

## Use a probe and know its limits

Run a synthetic request along a real path, from outside the network, in more than one location. Check the result, not only the status. Agree it with the service's owner, use a marked test account whose effects are excluded from billing and reports, and make the probe clean up after itself.

A failed probe is evidence of a fault but does not prove one. The probe has its own network, credentials and expiry dates. Page when consecutive runs fail from most locations and real successes have dropped or are too few to tell, or when one failure coincides with a drop in real successes. If only the probe fails while real users succeed at the normal rate, open a ticket for the probe. If only one location fails, suspect the route from there, and check whether real users in that region are affected before dismissing it.

A probe covers the single path it walks. Passing it does not show that other customers, data or features work.

## Do not excuse whole classes

Client-class errors are often left out of alerts because one broken client can generate thousands. Leaving them all out hides your own mistakes: a bad permission change looks like user error. Keep them out of the simple error alert and add one on spread, such as distinct callers rejected well above normal. One caller with a million rejections is often their bug, unless a change of yours started it. Ten thousand callers with a few each is probably yours. Either pattern can also be someone probing, or a stolen credential in use, so tell the security owner when neither bug explains it.

An unusual lack of errors is a hint too. A service that always has a few and suddenly has none may have stopped doing the work.

## Watch the watcher

Send a constant test alert through the whole route to an independent service that complains when it stops arriving. Keep that service off the infrastructure it guards. Check what the rule language does with no data, since the default is often to stay quiet.

**Verify.** In a test environment run four faults separately: block incoming traffic, reject every caller, return success with an empty body, and stop the metrics agent. Each raises an alert within the promised time. Then break only the probe: the result is a ticket, not a page.
