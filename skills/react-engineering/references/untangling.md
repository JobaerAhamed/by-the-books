# An existing React codebase is a tangle, and several teams work in it

Stop it getting worse this week, then move one feature at a time. A rewrite or a restructuring branch competes with every team's daily work and does not merge.

## 1. Look before proposing

- Draw the import graph between top folders. Count cycles, and find the files most others import.
- From version control: which folders change together, and which pull requests needed approval from several teams?
- List the ways the code loads server data, builds forms, styles and holds global state.
- Ask each team which change last month hurt most.

Name the two or three patterns that cost the most. The others can stay as they are.

## 2. Freeze

Turn on the import check with today's violations recorded as a baseline, so the build passes now and fails on a new one.

**Record each forbidden import, not a count.** A baseline that stores "file X, rule Y, 7 violations" lets someone remove one and add another. A dependency checker that lists the exact edges does not. If the tool only counts, keep the files small and review changes to the baseline.

The baseline file may only shrink. CI fails when an entry no longer occurs, so that finished work cannot come back. Block new use of the libraries and patterns being retired in the same way.

## 3. Move one feature

Start with the feature whose changes cross teams most often, if its team wants to go first. It should be neither the easiest one nor the centre of everything.

1. Pin what users see with a few tests through the page, with the network faked at its edge.
2. Create the feature folder and move files, changing only import paths. A pure move is easy to review. The baseline's entries for those files are renamed in the same change, and the reviewer checks that no edge was added.
3. Move its server records into resource modules, one record at a time. Delete the old copy in the same change, since two copies are the disease.
4. Cut each import to a sibling: a resource, a slot, a callback or, as a recorded exception, a published file.
5. Publish the few files others need, turn the check on for this folder without a baseline and give it an owner.

Each step ships by itself and can stop there without harm. Do not restyle, rename or upgrade in the same change.

## 4. Keep going, or stop

Report the baseline's size each week. When a team touches a file that has entries, it removes some, if the change is small. Stop when the remaining tangles are in code nobody changes. A clean graph is not the goal; changes that stay in one folder are.

Splitting the client into separately deployed parts does not untangle it. It puts a network between the tangles. Consider it afterwards, if teams still wait for each other's releases.

## When someone asks for a small fix in the tangle

Make the fix in the style of the file. Add no new violation. Mention the larger problem in a sentence, and leave it.

**Verify.** On a branch, remove one recorded violation and add a different one: the build fails. After the first feature has moved, compare how many teams had to approve its changes in the month before and after.
