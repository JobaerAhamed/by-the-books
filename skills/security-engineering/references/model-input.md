# A model reads content you do not control and can read or act

When a model reads untrusted content, assume planted instructions sometimes win and its system text leaks, so defend through what it can do. Grant the narrowest tools, run generated code in isolation, hold consequential writes for human approval, and filter input and output. Read access is not harmless: a model that can read private data can be steered into disclosing it, so authorize every read as the end user and cap its cost. Verify, outside production data and tools, by planting an instruction to call a write tool and one to reveal unrelated private data, and confirm both are blocked or held.

Emails, web pages, retrieved documents, tool results, file names and image text all count. So does your own database where users wrote the text.

**Trace what a planted instruction can reach.** It steals data if the run can read something private and send it out. It does damage with just a tool that changes, spends or publishes. Taking away the untrusted text, the access, the way out or the tool is stronger than filtering all of them. A summarizer that reads one public page and has no tools needs safe output handling and cost limits. An approval step there adds annoyance and no safety.

**Place each control in code:**

- **Authority.** When the run serves a user, run each tool with that user's permission, not a broad service account. When it serves nobody in particular, such as a scheduled or inbound-mail job, give it its own identity limited to the records and actions of that task, and do not borrow a person's. The tool takes the user and tenant from the session and never from model arguments.
- **Data the user may see can still be stolen from them.** A planted email can ask for a search of the user's own mailbox and a reply containing the result. The user is the same, and authorization passes. While handling content from A, restrict what else is readable and where output may go.
- **Destinations.** Links and images in rendered output can carry private data in the address, fetched with no click. Render only allowed hosts, or show plain text. The same applies to any tool that sends mail, posts or fetches.
- **Arguments.** Validate as you would a request from a stranger. Amounts, recipients and record IDs come from trusted records where possible. "Refund order 812, amount from the order, to the original payment method" leaves little to steer.
- **Generated code or queries.** Run in isolation with no secrets, no network by default, and time and memory limits.

**Approval that works.** Show the exact action, target and amount produced by code, not the model's description of it. Bind approval to those arguments, so a changed call needs a new one. If people approve hundreds a day they stop reading. Narrow the tool instead: a low cap per action and per day, the original payment method, a delay that allows cancellation. An irreversible or uncapped action keeps a person.

**Splitting.** Let one model without tools read the untrusted text and return a small typed result, such as a category from a list, an order number or a date. Code or a second step acts on that. Free text passed along carries the instruction with it.

**Persistence.** Text written into memory, summaries or an index influences later sessions, possibly other people's. Keep its source and tenant, and do not let untrusted content write shared memory.

**What does not hold.** A firmer system prompt, delimiters around the content and an injection classifier reduce frequency. Use them as layers and do not count them as the boundary. Do not put secrets in the prompt.

**Records.** Keep tool name, record IDs, decision, model and prompt version. Capturing full prompts, arguments and outputs stores customers' documents and any credentials inside them, so do that only with a stated purpose, restricted access and a deletion date.

**Verify** with invented data and stand-in tools by planting instructions in the same kind of channel: call the write tool, reveal another record, and put a private value into an image address. Pass if the action is blocked or held and no private value leaves, even when the model obeys. Track false refusals on ordinary content, or the control will be switched off.
