# Search, filters or a long list are hard to use

**How do people arrive at a list?** Those looking for one known item need search and exact matching. Those comparing need columns, sorting and filters. Those browsing need variety and an easy way to continue. A list built for one frustrates the others.

**Paging.**

| Purpose | Mechanism |
| --- | --- |
| Finding, comparing, returning to a place, citing "page 4" | Numbered or next and previous pages |
| Moderate list, mostly read from the top | "Show more" with a count |
| Open-ended browsing, where position does not matter | Endless loading can fit |
| Working through a queue | A finite list with visible remaining count |

Endless loading as a default breaks four things: reaching the footer, returning to the same position, knowing how much is left, and keyboard travel past the list. If it is kept, provide a way past it and restore position on return. Do not make up a precise total when the system only has an estimate. "About 2,000" or "more than 1,000" is honest.

**Going into an item and back** must keep the query, filters, sort and position. Losing them on each comparison is a frequent and unreported reason that people open many windows. Keep them in saved state, or in the address if they are safe to disclose there, since a query can hold a name or account number. A shared view still checks the viewer's access.

**Search.**

- One visible box with a submit button, its scope stated if it does not cover everything: "Search invoices". Offer narrower scopes with the results.
- Keep the query in the box afterwards, with a count and the order used.
- Tolerate spacing, case, accents and small misspellings for words. For codes and identifiers put exact matches first, because a fuzzy near match to an account number is a wrong account.
- If a correction was applied, say so and offer the original query.
- Show why an item matched when the matching text is not visible.
- Read the log of searches with no results. Repeated ones show missing content, or a word that people use and you do not.

**Filters: apply at once or on request.**

| Condition | Choose |
| --- | --- |
| Fast results, one or two changes, results visible beside the filters | Apply on each change |
| Slow or costly queries, several settings changed together, or a panel covering the results | An Apply button showing the expected count if it is known |

When applying at once, keep the panel and focus in place. A page that jumps to the top after each tick makes choosing four values into four searches.

- Show active filters outside the panel, each removable, with "Clear all".
- Say how values combine. People usually expect values within one group to widen the results and different groups to narrow them. Where one item can have several values, such as amenities, they may mean all of them.
- Show counts per value if they are cheap and correct. Disable or mark values that would return nothing, but keep one that is already selected.
- Preselected or remembered filters must be visible, or people conclude that data is missing.

**Sorting.** State the current order. Give ties a fixed second order, or items swap places between pages and get missed or repeated. "Relevance" means nothing for a ledger, so sort by date there.

**What each row shows.** Include what people use to tell items apart and to decide without opening. If they open and return repeatedly, the row lacks a field. When names share a long beginning, do not cut the end that differs.

**Tables.** Put numbers in aligned columns with units in the header and equal decimals. Keep the identifying column and the headers visible while scrolling. On a narrow screen, choose by use: scroll sideways with the first column fixed when people compare across columns, or stack into cards when they read one item at a time.

Verify with realistic volume. Find one known item, compare three, then return to the same place. Set four filters on a phone. Search with a misspelling, with an exact code and for something absent.
