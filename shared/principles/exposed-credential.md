---
id: exposed-credential
title: Treat an exposed credential as compromised and contain it by risk
owner: security-engineering
status: reviewed
sources:
  - original judgment on containment urgency for exposed credentials
---

Treat an exposed access credential as compromised, even in a private place. Judge urgency by what it can do, who could reach it and what delay costs. With authority over it, revoke or restrict it at once if it is being misused. If it is public or high-impact, do the same, waiting only minutes and only for a replacement about to go live. Otherwise, if an outage now would do more harm, replace it and revoke it within a short, fixed window. Without authority, escalate immediately. Do not log in with it to see what it opens unless that check is authorized.
