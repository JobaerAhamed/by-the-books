# People get lost, or pages and menus need names and structure

**Test any screen in isolation.** Many people arrive from a search result, an email or a shared link and never saw the home page. Open an inner page as they would and try two things without poking around. First, say what you are looking at: whose product, which part of it, which page. Second, leave on purpose: up a level, across to another area, or to a search for what you really wanted. Whatever you cannot do is a defect. Persistent navigation does most of this work: the product name linked to home, the main sections, search and a few utilities.

**Names.**

- Use the words people use. Take them from search logs, tickets and interviews. A label such as "Engagement Hub" makes each visitor stop and translate.
- Match the destination's title to the link that led there. If "Team access" opens a page titled "Principal management", people assume they went wrong and go back. When the title must stay for legal or domain reasons, change the link or show both terms.
- When novices and specialists share the screen, lead with the plain word and put the specialist one beside it: "Money owed to you (accounts receivable)". For a purely specialist audience the technical term is the plain one, so keep it.
- Watch for one word with two meanings across teams, such as "account" for a login and for a customer. Rename one in the interface.

**Structure.** Group by what people come to do or look for, not by which team or service owns it. Two signs of an ownership map: one task needs three sections, and items sit under a catch-all such as "More" or "General".

- Do not count clicks alone. A deeper path is fine when each choice along it is obvious, and a short one fails if people must guess. For a task repeated forty times a day, steps do count, so shorten that path.
- The limit on working memory is not a limit on menu length. People recognise items they can see. Recognition is far easier than recall, so put options, examples and cues on screen instead of expecting people to remember them. Twelve well-grouped items beat seven vague ones; "seven, plus or minus two" is about memory, not menus. Split a menu when its groups stop being predictable.
- Put an item in two places only when people look in both, and keep one canonical page.

**Choosing the form.**

| Situation | Start with |
| --- | --- |
| Two to five peer views of one object, switched often | Tabs |
| Many sections, or a list that will grow | A sidebar or list |
| Deep hierarchy reached from outside | Breadcrumbs as well as the main navigation |
| Phone, with three to five top destinations | Visible bottom or top bar, overflow for the rest |
| People arrive knowing a name or number | Search first, browsing second |

Tabs carry a promise that nothing is lost by switching. Do not use them for sequential steps, or let a switch silently discard edits.

**Where am I.** Mark the current item by more than colour. Keep position, filters and scroll when someone goes into a detail and back. If a view can be shared or returned to, it needs an address that restores it. In interfaces without persistent navigation, such as voice, chat or a terminal, state the current context in the prompt or status line and support one consistent way back.

**Renaming or moving something established** breaks learned routes, bookmarks and support articles. Keep redirects, keep the old word findable in search, and mention the move at the old place for a while. Weigh the gain against that cost before renaming for tidiness.

Verify by giving someone the top five tasks and only the menu labels, and asking where they would go first. Wrong first choices show which label or group to fix. From code, list each link's text beside its destination's title and report the pairs that differ.
