# Adding, changing or reusing a feature switch

A switch separates installing code from exposing it. It also adds a second code path, a remote dependency and a way to change production with no deploy. Add one when that separation is needed. A small change that an ordinary deploy can revert in minutes does not need it.

## Settle what kind it is

| Kind | Lifetime | If the switch source is unreachable |
| --- | --- | --- |
| Release | Days or weeks, then deleted | Last known value, else the old path |
| Experiment | Until the result is read | Control group, and exclude those users from the analysis |
| Operational kill switch | Permanent | Last known value, stored locally so a restart keeps it |
| Permission or paid entitlement | Permanent | Deny access that protects data or privilege, unless a recent decision is within a stated lifetime. For a paid feature the product owner may choose to keep the last known value |

Record an owner and, for the temporary kinds, a removal condition where the flag is defined. Give the evaluation a short time limit. A flag lookup that can block startup makes the flag service a hard dependency of everything.

## Hazards worth designing for

**Reused names.** Someone turns an old name on for a new feature. One instance still runs last year's build, or a saved targeting rule still lists a test tenant at 100%, and the retired behaviour comes back in production. Create a new name even when the old flag is at zero everywhere you can see.

**The value changes mid-operation.** A request reads the flag as on when pricing and off when charging. Evaluate once at the start of the unit of work and pass the decision along. When work continues in a queue, put choices that must stay consistent, such as a price or variant, in the job payload, and have the worker check current access and kill switches.

**Off is not an undo.** Records created while the flag was on remain. The old path has to read them. Test on, then off, with data left behind.

**The off path rots.** After three weeks at 100%, nobody has run the old branch. Either keep testing both paths or stop counting it as a fallback and remove it.

**Percentages that wobble.** Assign by a stable hash of user or tenant and flag name, so that widening from 5% to 10% keeps the first 5%. Hashing per request flips a user between experiences. Omitting the flag name puts the same people first in every experiment.

**A flag set globally in one click.** Flipping to 100% is a release. Use the same slices and halt conditions. A kill switch being used to stop harm is the exception.

**Combinations.** Test the current production state, the intended next state, and any pair known to touch the same data. Testing every combination is not feasible and rarely informative.

## Make it visible

Put active flag values on the request or job telemetry, and flag changes on the same timeline as deploys. Otherwise the investigation asks "what was deployed?" and finds nothing, because the change was a flag.

## Finish

Once the removal condition is met, remove the flag check, the losing branch and its tests in one change. Delete the flag's configuration only when no running instance or rollback build still reads it. If the source system allows, archive the name so that it cannot be created again. Kill switches stay: document what each disables and exercise it on a schedule, in a test environment or an approved window, because one that has never been used is a guess.

**Verify.** In a test environment, start an instance with the switch source unreachable: it starts within its normal time and shows the documented default. Turn the flag on, create data, turn it off and use that data through the old path.
