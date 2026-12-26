# Deciding what a service, pipeline or job may do

**New workload.** Give it its own identity and start with nothing. Add what a denial in a test environment proves is needed, limited to the named resource. Copying another service's role copies its history.

**Running workload with a broad role.** Cutting it from a guess causes an outage in the path nobody remembered.

1. Derive actual use from access logs, over a full business cycle where possible: month end, certificate renewal, restore. Confirm that the logs record the operations in question, since many platforms leave data reads out by default.
2. Add the rare paths logs cannot show: disaster recovery, failover, a yearly job. Ask the owner.
3. Apply the narrow role to a non-production copy, then, with approval from whoever runs the workload, to production, with an alert on denials and the old role ready to restore.
4. With the same approval, remove the old role once the cycle has passed. Leaving it "just in case" ends with it still attached.

If the broad role is on an internet-facing service or known to be compromised, cut the dangerous permissions now, with the approval of whoever runs it, and accept some breakage.

**Permissions that are really administrator rights:**

- Editing roles, or attaching a more powerful role to something you start.
- Changing the pipeline, its definition or its runner image. Whoever controls the deployment controls production.
- Creating workloads next to others, which can mount their secrets.
- Writing to a bucket or package registry that production later executes.
- Reading backups or snapshots of a restricted store.
- Listing secrets where the list returns values, as in Kubernetes.

A wildcard is worse than no policy in one respect: reviewers see a policy and stop looking.

**Database accounts.** The serving account reads and writes rows and does not change schema. If migrations run at application startup, splitting them out is a deployment change, so give the migration step its own identity and leave startup working until that exists. Reporting gets a read-only account limited to the views it needs. Where the application opens connections as the table owner, row-level policies may not apply.

**Pipelines.** Builds of code from outside contributors run with no secrets and no write token. Be careful with triggers that run in the trusted context and then check out the proposed code. Production deployment uses a credential tied to the protected branch and environment, preferably issued per run. Tests do not need the deployment credential, so keep them in separate jobs. Pin third-party steps to an immutable version.

**Humans and emergencies.** Standing administrator access gets used by whoever steals the laptop. Prefer elevation on request, with an expiry. Keep one tested emergency account outside the normal identity system, sealed and alarmed, or an identity outage locks you out of fixing it.

**Process account.** Run without root, with a read-only file system except for named directories. Production memory dumps contain keys and customer data, so disable them or treat them as secrets.

**When broad is fine.** Broad is fine in a throwaway environment that holds no real data and has no route to production. State that condition where the role is defined, since such environments gain real data later.

**Verify** by listing effective permissions, including those inherited from groups and defaults, and mapping each to a use. Then check refusals for a neighbor's secret, a schema change and a role change with the platform's policy simulator or dry run, or act as the workload in a non-production copy, because an attempt that succeeds in production does the damage. Run the rare paths once outside production.
