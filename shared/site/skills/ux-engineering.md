## What it does

When people fail at a screen, this skill has your agent fix the screen instead of blaming the people. Your design tokens, stated policy and the law outrank its defaults.

It covers flows, forms, errors, risky actions, hierarchy and accessibility.

## When to reach for it

Use it when the trouble is what a person sees, understands or can do.

| What you have | Reach for |
| --- | --- |
| People abandon a form halfway | This skill |
| Someone clicks the wrong row and deletes a record | This skill |
| A page that "looks busy" or "feels off" | This skill |
| A list that shows an older answer after saving | [Frontend engineering](skill:frontend-engineering) |
| A field that loses focus while you type | [Frontend engineering](skill:frontend-engineering) |
| Doubt about whether the feature should exist | [Product engineering](skill:product-engineering) |

Frontend engineering owns the component code.

## How it works

1. It finds the step that fails: finding, operating, noticing or understanding.
2. It opens the matching reference. A review also covers states, the accessibility floor and the main action.
3. It walks through the task as a first-time user, then again with only a keyboard, after a failure and on returning later.
4. It answers with the failure, the smallest fix and what would change its mind, and says what is unchecked.

References are opened one case at a time ([how skills load](doc:how-skills-load)).

## What it will tell you

- **Offer undo instead of "Are you sure?"** - ask for confirmation when the action cannot really be put back, triggers something that cannot, or a rule requires it. See [risky actions](ref:risky-actions).
- **Leave the submit button enabled and check on submit** - block the button when the person cannot clear the obstacle in this form, or while a request is in flight. See [form errors](ref:form-errors).
- **Fix the control rather than adding a tour** - if the idea itself is new, put a short explanation beside the decision. See [a failing screen](ref:failing-screen).
- **Make leaving about as easy as joining** - an extra step is fine when it protects the person, such as a warning about lost data. See [defaults and pressure](ref:defaults-and-pressure).

## Get the most from it

Give the user, the failing screen or code and your accessibility target. Without a target, the skill has the agent assume WCAG 2.2 level AA, a web standard, and say so ([accessibility floor](ref:accessibility-floor)).

```text
Users give up on step three of our sign-up form. Why, and what is the smallest fix?
Review this delete flow. Do we need a confirmation dialog?
This dashboard looks busy. What should stand out?
```

If it stays closed, [ask for it in your instructions](doc:install#tell-your-agent-to-use-them).

## Common questions

**Where does it stop and frontend engineering start?**

This skill settles what people observe, such as where focus goes when a dialog closes. Component structure and client state are frontend work.

**Who covers accessible markup?**

This skill, for names, headings, keyboard reach and focus. Frontend engineering excludes it.

**Can it tell me my design is accessible?**

No. Contrast can be computed, focus order needs a person at a keyboard, and only disabled people can show they can finish the task.

**What if our design system says otherwise?**

Follow your system. If one of its colours misses your contrast target and its owner must decide, the agent is to show the computed ratio and a passing option.

## It's working if

- The diagnosis names the step that fails before proposing a change.
- Error messages say what to do next, and what was typed is kept unless a security or payment rule forbids it.
- The fix is smaller than a redesign where a small one will do.
- Computed checks are reported apart from those tried by hand.

## Where it fits

It sits between deciding what to build and building the interface.

```text
product-engineering → ux-engineering → frontend-engineering → quality-engineering
```

[Product engineering](skill:product-engineering) settles who is served; [quality engineering](skill:quality-engineering) later decides what to test.
