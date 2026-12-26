# Merging generated or unfamiliar code

You own what ships, whoever typed it. Generated code tends to look complete and miss what the prompt did not mention, especially edge cases, integration and security. Read these first:

- Is ownership checked, or only login?
- Are statements and commands built from strings?
- Is a whole request body bound to a record?
- Do error paths continue to the action?
- Is certificate checking disabled, or is there a default secret?
- Does each imported package exist, and is it the one intended?
- Does the licence of any copied code or new package allow this use?

Also look for the patterns that survive a casual read: blocklists where an allowlist belongs, copied boilerplate, trust by default and a blurred line between what the client decides and what the server decides.

Check it against what was asked, not only that it runs: it may do part of the request, or the commonest version of it. Review it as untrusted input, as strictly as a colleague's change. Whoever merges it must be able to explain it. A change to sign-in, permissions or a security fix needs a reviewer who knows that area, whoever or whatever wrote it. Generated tests often confirm what the code does, so write the refusal tests from the requirement. When an agent changed many files, also check that no test was deleted or weakened, and look for agents' other habits: unasked rewrites, complexity piled on to fix their own bug, features that quietly stopped working and documents that no longer match.

**Tools find patterns.** Scanners catch known flaws and common injection, and miss a missing ownership check or an abusable refund rule. Use both a scan and a reader.

A throwaway prototype or a script only you run can skip most of this, if it touches no real data and runs without credentials that matter. Harden or rewrite it before real users or data depend on it.

**Before running it,** remember that unreviewed code can act with whatever credentials the machine holds. Run it where there are none that matter, and read a proposed command before allowing it: one cleanup request can remove unmerged work for good.

**Verify** with refusal tests that fail when the check they cover is removed, trying the removal in a scratch copy.
