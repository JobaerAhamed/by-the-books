# Should we build this on a low-code or no-code tool?

**The early speed is real and unevenly spread.** Forms, tables, simple approvals and dashboards appear in days. The remaining requirements are often the ones the tool did not foresee, and they can take longer than everything before them or be impossible. Judge the tool on those, not on the first demonstration.

**Before choosing, try the hardest three requirements** on the actual tool and plan: typically an unusual rule, an integration without a ready connector, and permissions finer than whole tables. A failure here is cheap now and expensive after people depend on the rest.

**Check the lock-in:**

- Can data be exported complete, with attachments and history? Can the logic be exported at all, or only rewritten?
- Price at the expected number of users, records and runs, and a year of growth.
- Limits on records, request rates and run time, read from the current terms.
- Changes reviewed, tested away from live data and rolled back.
- Who sees what, sign-in through the organisation's directory, audit records, where data is held.
- Who maintains it when its author leaves.

**Fits well:** internal work with few users and simple rules, a process still being discovered, a stand-in that tests demand before a build, or anything with a known end date.

**Fits poorly:** the thing customers pay you for, heavy concurrent use, intricate rules that change often, strict performance or offline needs, or obligations the vendor cannot evidence.

**Agree the exit at the start.** Name what would trigger moving off (a requirement it cannot meet, a user count, a yearly cost) and keep data definitions written down outside the tool. A pilot with no trigger tends to become permanent by default.

**Already on one and stuck.** Separate the part it does well from the part that fights it. Moving one hard piece into ordinary code behind an interface can cost less than replacing everything.

**Verify.** The three hard cases have run with realistic data and accounts, an export has been opened and read, and the owner has seen the price at projected volume beside the estimate for building it.
