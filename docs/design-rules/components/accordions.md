# Accordions and show/hide

For optional detail that most users can skip.

## Rules

- **ACC-01 MUST** Never hide required fields, errors or key warnings in a closed section. Open any section that contains an error.
- **ACC-02 SHOULD** Avoid accordions when most users need most sections. Use headings and a longer page.
- **ACC-03 SHOULD** Let several sections stay open. Closing one automatically moves content and prevents comparison.
- **ACC-04 SHOULD** Make the heading say what is inside, so users can choose without opening it.
- **ACC-05 SHOULD** Make the whole header row clickable, with an icon that shows its state.
- **ACC-06 SHOULD** Do not nest accordions.
- **ACC-07 MUST** Do not put other controls inside the header button.

## Accessibility

- Prefer `<details><summary>`.
- Custom: a heading containing `<button aria-expanded aria-controls="panel-id">`.
- Enter and Space toggle. Closed content is hidden from everyone (`hidden`), not only visually.

## Good / bad

- Good: "Delivery costs and times"
- Bad: "More information"

See also: `motion/motion.md`
