# It has to be "fast", "simple" or "secure": what does that commit us to?

Turn each vague quality word into the few properties it implies, give each a threshold and a way to measure it, and rank them. Keep the list short and name the qualities you are deliberately not optimizing, because an unranked list cannot settle a trade-off. An exploratory prototype built only to learn can skip targets if that is stated.

**Ask what goes wrong today.** "The old one is slow" may mean the scan takes three seconds, the login takes a minute each shift, or people walk back because the list is in the wrong order. Only the first is about response time. Find the moment that annoys people, how often it occurs and what it costs.

**Turn the word into something seen by a person.**

| Word | Could mean | A testable form |
| --- | --- | --- |
| Fast | Response, time to finish the task, time until data is current | From scan to confirmation: 95% under 1 second on the handset in use, in the cold store |
| Simple | Learned quickly, or few steps for an expert | A new picker completes ten picks unaided within 15 minutes of starting |
| Secure | Who must be kept from what | A picker cannot open another site's orders, tested with a test account holding that role |
| Reliable | Available, or never loses work | A pick recorded without network appears within a minute of reconnecting, once |
| Scalable | A specific growth | Works at the December peak plus half, with the same number of staff |
| Quick to market | Small first release, or cheap later change | A first site live by May; a new label format takes days, not a release |

Every measure needs four parts: what is measured, for whom and on what, the threshold, and how it will be checked. An average hides the people who suffer, so prefer "nine of ten" or "95%". For a total safety or permission rule, a pass or fail check fits better than a percentage.

**Where the number comes from.** In order of preference: what the present way achieves; what the surrounding work requires (the conveyor moves every four seconds); what an agreement states; a proposal by you. Mark the last as proposed, with who must confirm. Do not let a figure slip in from general habit: three seconds may be fine for a report and unbearable for a scan repeated 800 times a shift. That repetition is a cost you can state, since 800 scans at two extra seconds is about 27 minutes per person per shift.

**Rank them by inventing a collision.** "If a confirmation screen prevents wrong picks but adds a second to each, which wins?" Owners who say everything is important will answer that. Keep three or so at the top. Say in writing what is not being pursued: "no attempt at offline maps; setup may be slow". Without that line, each reviewer adds a favourite, and a design that reaches for every quality does none of them well. Look at the ranking again once the system runs at real scale.

**Beware the measure that is easy to reach and misses the point.** Fewer steps on a screen that is harder to read, or a response time met by showing a spinner immediately. Pair speed with errors, and ease with completed tasks.

**Exceptions.** A prototype meant to answer a question may carry no targets, if that is said. A legal or contractual minimum is a floor beneath the ranking and does not compete in it. Where the owner cannot give a figure and the present way was never measured, the first piece of work is a morning with a stopwatch.

**A device or stack you do not know.** Ask what the slowest real situation is (gloves, a dim display, a shared terminal, a link that drops) and set the threshold there. Measuring on a developer's machine answers a different question.

**Verify.** Give the list to someone who will build it and someone who will accept it. Each independently judges one sample result as pass or fail. If they disagree, the statement is still a word. Check that the present system has been measured in the same way, or that the gap is noted.
