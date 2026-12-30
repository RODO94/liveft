# Action menus

A button that opens a list of actions. For site links see `navigation/navigation.md`. For form values see `components/selects.md`.

## Rules

- **MNU-01 SHOULD** Keep the most used action outside the menu.
- **MNU-02 SHOULD** Label the trigger with text. If it is icon-only, give it a specific name: "Actions for Week 12".
- **MNU-03 SHOULD** Hold at most about 7 items. Group related ones with separators.
- **MNU-04 SHOULD** Put destructive items last, separated, and worded clearly.
- **MNU-05 SHOULD** Avoid submenus.
- **MNU-06 SHOULD** Keep item order stable. Disable unavailable items if users expect them.
- **MNU-07 MUST** Open on click or key press, never hover alone.

## Accessibility

- Trigger: `<button aria-haspopup="menu" aria-expanded aria-controls>`
- Popup: `role="menu"`; children `role="menuitem"`
- Enter, Space or Down opens and focuses the first item. Up and Down move. Home and End jump. Escape closes and returns focus to the trigger. Tab closes.
- **MNU-08 MUST** Use `role="menu"` only with all of that keyboard behaviour. Otherwise use a disclosure containing plain buttons.

See also: `aria/keyboard.md`
