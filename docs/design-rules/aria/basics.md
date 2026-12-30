# ARIA basics

ARIA changes what assistive technology announces. It adds no behaviour. Wrong ARIA is worse than none.

## Decide in this order

1. Does a native element do this? Use it and stop.
2. Is it a known pattern? Follow the W3C ARIA Authoring Practices Guide pattern in full.
3. Neither? Simplify the design.

## Rules

- **ARIA-01 MUST** Add a role only if you also build its expected keyboard behaviour.
- **ARIA-02 MUST** Give every control a name, from visible text where possible.
- **ARIA-03 MUST** Include the visible text in the accessible name, so voice control works.
- **ARIA-04 MUST** Keep state attributes in sync with what is on screen.
- **ARIA-05 MUST** Never put `aria-hidden="true"` on anything focusable or containing it.
- **ARIA-06 MUST** Do not override native meaning, such as `role="navigation"` on a `<ul>`.
- **ARIA-07 SHOULD** Do not repeat native roles: no `<button role="button">`.
- **ARIA-08 SHOULD** Do not put `aria-label` on a plain `<div>` or `<span>`.

## Which attribute

| Need | Use |
|---|---|
| Name from visible text elsewhere | `aria-labelledby` |
| Name with no visible text | `aria-label` |
| Extra help or an error | `aria-describedby` |
| Open or closed | `aria-expanded` on the trigger |
| Pressed toggle button | `aria-pressed` |
| Current page or step | `aria-current="page"` or `"step"` |
| Selected tab or option | `aria-selected` |
| Invalid field | `aria-invalid` |
| Decorative icon | `aria-hidden="true"` |

## Check

- [ ] An automated checker passes.
- [ ] A real screen reader announces name, role and state correctly.

See also: `aria/keyboard.md`, `aria/live-regions.md`
