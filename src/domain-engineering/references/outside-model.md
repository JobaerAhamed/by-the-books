# A vendor's, legacy system's or another team's model reaches into yours

## How far should their model come in?

First draw a **context map** of the system as it runs today, not as planned: every model in play, who depends on whom and where translation happens. Team lines shape these boundaries even where no diagram shows it.

Then answer these questions for each model that reaches into yours, and stop at the first that settles it.

1. **Do you need the connection at all?** If you need little from the other side, or a manual step would do, do not integrate yet.
2. **Do you have rules of your own here?** If you only pass their data along with few rules, and their model is sound, use their terms.
3. **Can you influence them?** If you have rules and cannot influence their model, translate at the edge (**anticorruption layer**).
4. **What will they do for you?** A team that plans around your needs can agree a contract with you and run your checks against it. If both teams cooperate and need the same few concepts, they can share a small part that both review.

If the direction is the other way and many others consume your model, publish a form of it that is separate from your internal one.

Base the answers to 3 and 4 on what you have observed about the other side's cooperation, not on what was promised. If upstream has changed fields twice without notice, do not plan on joint reviews.

A project policy against mapping layers is a constraint, not a mistake to correct. The safeguards below still fit inside it.

## If you adopt their model

Keep one place that interprets their codes, and call it from everywhere. Three new carrier statuses should lead to one edit, not to seven switch statements with different default branches.

Adopting stops paying when workarounds collect: local flags beside their type, conditions on combinations of their codes, or a second supplier with a different shape. Consider translating then.

## If you translate

Express the capability in your terms: "authorise this amount", not a wrapper per vendor endpoint. An adapter that mirrors the vendor's methods and types with your prefix has the cost of a layer and none of the protection.

Translate meaning, not only names:

- **States.** Theirs may be finer, coarser or different. If `PROCESSED` covers both accepted and settled, your model must not claim settled.
- **Absence.** Missing, null, empty and zero can mean different things over there.
- **Identity.** Keep their identifier with its source. Do not make it your key.
- **Time and units.** Local time without a zone, amounts in minor units, dates as text.
- **Errors.** Separate refused, unavailable and unknown outcome. Your rules treat them differently.

Keep the original code or message with the translated result, within data-protection limits. When a mapping proves wrong, you can then reinterpret old items instead of guessing.

## Unknown values

New codes will arrive, whatever the documentation says. Decide in advance:

- Put that item in a visible unhandled state with the raw value, alert, and let other items continue.
- Do not map it to the nearest familiar state. `HELD_AT_CUSTOMS` treated as in transit is a delivery promise you cannot keep.
- If the value gates something irreversible, such as releasing goods, unknown means do not proceed.
- If the unknown rate jumps, suspect a changed contract and alert. If most items are unreadable or known codes may have changed meaning, pause processing of that feed while still receiving and keeping its messages.

After adding the mapping, process the waiting items again in source order, skipping state changes that a newer message has already superseded and effects already carried out. Otherwise they stay unhandled for ever.

## Two-way flow

When both systems can change a record, an update you send comes back as an incoming change. Without a way to recognise it you get loops, or an old echo overwrites a newer edit. Decide which side owns each field, and compare source versions where they exist.

## Replacing a legacy system behind the edge

The adapter lets you move one capability at a time. Move whole capabilities with their data ownership. Two systems both deciding a price is worse than either one alone.

## Verify

In a test environment, feed a status that does not exist, a missing field and an old message after a newer one. One item should be flagged, the rest should proceed, and newer data should stand. If you translate, search for their types outside the adapter and run your rule tests without their library installed.
