# Which questions a form should ask, and which answers it should accept

**Make each question earn its place.** Find who uses the answer and what they do with it.

1. Nobody uses it: remove it. "Might be useful" is nobody.
2. Used later, or for some people: ask then, or ask them.
3. Derivable from what is known: derive it, and show it when a wrong guess would matter.
4. Already given: reuse it.
5. Used now: keep it, and say why if it looks intrusive. "Phone, so the driver can reach you" gets better answers than "Phone".

Law, payment, fulfilment and safety can require a field that adds friction. Find the rule's owner before removing it. A dropped field may also feed a report or an integration, so check its consumers. When a needed answer is one people may not know, offer "I don't know" with a route onward. Otherwise they invent one, and the data looks complete.

**Who holds the complexity.** Some effort cannot be removed, only moved (Tesler's law). Move it to the system: look up an address from a postcode, detect the card type, offer the billing address again. Keep a manual route for when the lookup is wrong or down.

**Asking for an account first.** Let people get value before demanding registration: guest checkout, a trial with sample data, an offer to save at the end. Require an account up front when the task needs identity, as with shared private data, regulated purchases or anything that must be recovered later.

Signing in through another provider or by an emailed link or device credential can cut effort, and each adds its own confusion: people forget which provider they used, lack access to the mailbox on this device or cannot recover a lost device. Treat them as options to try with your users, keep another route and a recovery path, and follow the project's security owner on which are acceptable.

**Accepting input.** People type spaces in card numbers and dashes in phone numbers. Rejecting what the system could safely clean makes them do its work, so be liberal in what you accept (Postel's law), within a limit. Cleaning is safe only when the field's rules say both forms mean the same thing.

| Field | Safe by default | Not safe |
| --- | --- | --- |
| Phone, card number, bank code | Drop spaces and separators | Guess a missing country code without showing it |
| Search | Ignore case and outer spaces, tolerate accents | Replace the query without saying so |
| Email | Trim outer spaces | Lowercase or rewrite the part before the @ unless the system already treats those forms as the same |
| Password or passphrase | Keep exactly as typed | Trim, change case, or cut to a length limit without saying so |
| Codes, keys, external identifiers | Trim outer spaces if the issuer never uses them | Change case, drop leading zeros or dashes unless the issuer defines them as equal |
| Names | Keep as typed, with accents, apostrophes, spaces and a single letter | Capitalise, strip accents, require two parts |
| Dates | Accept separators and single digits in a stated order | Interpret 03/04/2025 when the order is unknown |
| Amounts | Remove a currency symbol that matches the field's stated currency | Guess whether 1.234 is one or one thousand |

When two readings are plausible, show the interpretation, "3 April 2025", and let the person confirm or correct it. Better still, ask in a form that cannot be ambiguous. When a cleaned value is shown back, printed or used to identify someone, show the stored form, masked where it is sensitive, and never show back a password or card security code.

**An unusual answer is not an error.** Block what cannot be processed. For what is merely unlikely, such as a 104-year-old or an order of 500, ask "Is this right?" and accept it. A hard limit locks out the real exception, who then has no route at all.

**Structure fits real people.** One full-name field suits most uses. Split it only when a downstream system needs parts. Do not require a postcode, a state or a surname from people whose country or culture has none.

Verify with a table of fields, each with its consumer and what breaks without it. Then submit a password containing spaces, a case-sensitive code, a one-word and an accented name, a phone number with dashes and an ambiguous date. Confirm that what is stored means what was typed.
