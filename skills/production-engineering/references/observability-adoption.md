# Choosing, funding or rolling out observability tooling

## Name the loop to speed up

Two needs get mixed. Operating needs to know that users are harmed and where. Developing needs to see how a change behaves for real users. Pick the one that hurts, tie it to an outcome such as time to find a cause or releases reverted blind, and write down questions that cannot be answered today. Start from leadership agreement on that outcome, not from a feature list.

Signs the need is real: war rooms to correlate tools by hand, releases avoided on Fridays, and the same few people needed for every incident. Good tests are whether the owning team, or any two or three people, can explain a failure nobody has seen before, answer a question nobody planned for, and say whether the last deploy is healthy.

## Build or buy

It is a range: run open-source components, buy a hosted service, or write parts yourself. Decide mainly by where scarce engineering time should go. Free software costs operation, upgrades and storage. A home-built system costs that plus every feature. A bought one costs money, growth in the bill and difficulty leaving. Instrumenting through a neutral standard keeps leaving cheaper.

## Evaluate as an engineering decision

Name a sponsor, write success criteria before seeing demonstrations, and run a trial on real data, with the data owner's approval for where it goes and sensitive fields removed, and on a real past failure, with realistic volume and field counts. List who else depends on the old tool, such as alerts, audits and support. A migration ends when the old tool is switched off. Until then the team pays twice and checks both.

## Adopt from one place outward

Start with a team that feels the pain now, instrument one area fully and show a question answered that could not be before. Thin coverage everywhere persuades nobody. Secure both willing users and the authority to make it the default.

## Keep cost tied to use

A high bill often means a poor fit between the data and the questions, or data nobody reads. Review what is queried, assign cost to the producing team and set volume alerts. Cost rising with traffic while the questions answered stay the same is the signal to act.

For one small service, the existing logs plus a few user-facing metrics may be the whole answer.

**Verify.** After the trial, someone other than its champion answers the listed questions using stored data only, and the projected bill at full volume is written beside the budget.
