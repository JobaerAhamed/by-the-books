# A screen looks flat, busy, or everything competes for attention

**Rank before styling.** Write down what the person needs to see or do first, second and third here. If the team cannot agree on that list, styling will not settle it. Prominence follows that order, not the heading level, the data type or which team owns the block.

**Make the main thing stand out by quieting the rest.** Emphasis is relative. If four things are loud, a fifth louder one makes five. Work in this order, stopping when the ranking reads:

1. Remove what nobody needs here.
2. Lower the neighbours: a lighter fill, regular weight, a quieter but still readable colour.
3. Raise the main item's weight or contrast.
4. Increase size last. Size takes space from everything else.

One element that differs from its neighbours is noticed and remembered (the von Restorff effect). Several unusual ones are a pattern, and none is noticed. Something styled like an advertisement or a banner tends to be skipped, however important it is.

**Buttons.** One filled primary action per context is a good default, where a context is a page, a card or a dialog. Give secondary actions an outline or a light fill, and minor ones plain text that still reads as clickable. Exceptions:

- Two equally likely, equally valid choices, such as "Accept" and "Decline" on an invitation, get equal weight. Making one louder is steering.
- Repeated cards each have their own action, and twenty filled buttons in a grid shout. Use a quieter style and let the card be the unit.
- A read-only or monitoring screen may have no primary action. Do not invent one.
- A destructive action is loud where it is the step's main action, usually the confirmation. Elsewhere keep it quiet but findable. Hiding "Cancel plan" to keep people is a different act from calming it.

**Labels and values.** Next to a value, the field name is usually the quieter one. Often it can go, or merge: "Renews 4 May". Reverse this where people scan for the name, as in a specification sheet, or where a value without its name could be misread. A bare 120 beside a bare 80 needs labels more than elegance.

**Boxes.** Borders, fills and shadows are the strongest grouping tool and the noisiest. A box inside a box inside a box draws more attention to the frames than to the content. Try removing the innermost first and let space do the grouping. Keep a container when the region is clickable or movable as a unit, scrolls separately, or sits among unrelated regions. A dense table often needs rules or alternating rows.

**Colour** works as emphasis while it is scarce. If brand colour marks interactive things, keep it off decoration, or people click what does nothing. Keep status colours for status. A dashboard with everything green and red has no alarm left.

**Things that look alike should act alike.** A badge styled as a button gets clicked. A clickable row with no cue does not. Give each interactive element a signifier that does not depend on hover: an affordance the person cannot see might as well not exist.

**Links in dense screens.** When most of a view is clickable, colouring every link turns it into noise. Weight or an underline can mark them more quietly. Keep a cue that is visible without a pointer, because hover does not exist on touch and is found by chance with a mouse. A link inside running text needs more than a slight colour difference. The rule above reverses, with a cue on hover alone, only in a trained, pointer-driven tool where the clickable column is an established convention and keyboard focus shows it too.

**Balance.** A solid icon beside thin text outweighs it. Soften the icon or strengthen the text. Align items of different text size on their baseline.

**Making a page look more trustworthy or modern** is a legitimate aim. People judge credibility quickly by appearance, and tolerate small flaws in attractive products. It does not repair a failing task, and it can hide one in testing. Do both, and measure the task separately. Judge more than the first reaction to the look: also how it feels to operate and what the person thinks of it afterwards. A handsome screen that frustrates in use loses the last two.

**A visible difference between versions is not a goal in itself.** If the request is "calm it down without a rebrand", keep the palette and components and change ranking and containers.

Verify by blurring a screenshot until text is unreadable. The most prominent area should be what you ranked first, and the groups should still separate. Then count filled buttons, accent colours and nested frames. From code alone, list which elements carry the strongest styles and compare with the ranking. Leave the visual judgement to someone who can see the page.
