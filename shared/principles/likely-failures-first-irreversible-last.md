---
id: likely-failures-first-irreversible-last
title: Put likely failures first and irreversible steps last
owner: delivery-planning
status: reviewed
sources:
  - general engineering practice, not checked against a primary source
---
Schedule the steps most likely to fail at the start, when abandoning the plan costs least, and the steps hardest to reverse at the end, after every check that could cancel them. Give each irreversible step an undo path or an explicit note that none exists. If the plan cannot learn what it needs without such a step, first look for a reversible experiment that teaches the same thing. Otherwise take the step early only with explicit authorization and every precondition met, and record why.
