# Errors appear for a few seconds at each deploy or restart

Something still sends work to an instance that has stopped, or sends it to one that has not finished starting. Find which end it is before changing anything.

| Symptom | Likely moment | Look at |
| --- | --- | --- |
| Connection refused or reset as old instances go | Stop: it closed before routing noticed | Order of shutdown steps |
| Resets on reused connections only | Stop: idle connection closed as a request was sent on it | Idle limits, connection close notice |
| Slow or failing first requests on new instances | Start: traffic arrived too early | The traffic check and warm-up |
| Errors for the whole rollout, not only at the edges | Both versions running together | Compatibility between versions |
| Lost jobs, duplicated messages | Stop: background work was killed | Tracking and redelivery of work |
| Cut off at exactly the same number of seconds | The platform's kill limit | Drain time against the grace period |

Match error timestamps to instance start and stop events. Without that, a fix is a guess.

## Stop in this order

1. Receive the termination signal. Confirm that the application gets it. A shell wrapper as the main process often swallows it, and the instance is killed at the end of the grace period with no drain.
2. Keep serving while routing catches up. Mark the instance as not wanting traffic if the balancer polls that. If the platform removes it by itself, wait out the propagation, which is commonly several seconds. Closing the listener at once is the classic cause of the ten-second burst.
3. Tell clients to stop reusing connections, and stop accepting new ones. Long-lived streams need a reconnect message, spread over time so that they do not all land on the next instance together.
4. Stop taking new items from queues. Finish items in hand, or return them for redelivery.
5. Finish requests in progress within a bound, then cancel the rest.
6. Close pools and flush telemetry, with a time limit. Exit.

Total the time: routing delay plus drain plus flush, less than the platform's kill limit with some margin. With 10 seconds of propagation and 20 of drain, a 30-second limit is already too short. If some requests legitimately last minutes, extend the limit or move them to resumable jobs.

## Background work needs the same care

Work started after the response was sent is invisible to a server's own drain. Track those tasks and wait for them, or put them in durable storage before answering. For work that has to survive a power loss, only the durable route helps, since no shutdown sequence runs then. For the same reason, make every handler safe if killed midway. Graceful shutdown reduces errors. It does not provide correctness.

## Idle connections

If the server closes idle connections after 60 seconds and the proxy reuses them for up to 75, the proxy sometimes sends on a connection that is just closing. This appears at random and more often at quiet times. Make the side that sends requests give up idle connections first.

## Start correctly

Open to traffic only once configuration has loaded, pools are ready and any warm-up needed for acceptable latency is done. Bring in a new instance before removing an old one if capacity is tight. If each new instance is slow for a minute, ramp its share where the balancer supports that.

Client retries can cover the remaining rare race for operations that are safe to repeat. They are a second layer, not a repair for a wrong order.

**Verify.** In a test environment, send steady traffic with reused connections and some slow requests, then replace every instance. No request fails and no background item is lost. Then stop an instance with a request that exceeds the drain limit, and see it cancelled cleanly before the kill.
