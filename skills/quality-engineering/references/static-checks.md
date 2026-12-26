# Adding a linter, type check or static analyzer as a quality gate

Static checks find whole classes of defects without running the program. They cannot say that the behavior is what was wanted, so they add to tests rather than replace them. Configuring the pipeline itself is separate work: the questions here are what to enforce and whether people will heed it.

**Choose rules that serve a stated purpose.** Turn on checks for mistakes the project has made or cannot afford, and record why, so that a rule can be dropped when the reason goes. For style, one consistent answer matters more than which one: let a formatter settle it. Leave judgment calls to review.

**Trust decides whether it works.** Watch which findings people act on. Tune or remove a rule whose findings are mostly ignored, after checking that they are not serious defects being put off. Make each finding either fail the check or stay silent, because a wall of warnings hides the new one. Show findings on changed lines, at review or in the editor, with a suggested fix where possible.

**Introducing it to existing code.** Do not reformat or fix everything in the same change as other work. Read the existing findings for anything dangerous now, such as a live secret or an injection, and get those handled. Report a secret privately so that it can be revoked, and do not use it to find out whether it is live. Record a baseline and block only new findings, or enable one rule at a time and clean it up separately. Read automatic fixes before committing, since some change behavior. A suppression names the rule and the reason on the line concerned.

**Layer imperfect checks.** Editor, pre-merge and scheduled runs, tests and review each miss different things. Put the fast reliable ones earliest. Start with a few valuable, easily automated rules and grow from there, with the checks presented as help to the authors and not as a way of scoring them.

**Verify.** Introduce one violation that each enforced rule should catch and confirm that the gate fails, then remove it. Confirm that the tool actually looked at the intended files.
