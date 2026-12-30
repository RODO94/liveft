# Keyboard and focus

## Rules

- **KEY-01 MUST** Make everything clickable also work by keyboard.
- **KEY-02 MUST** Show a clear focus indicator, with at least 3:1 contrast. Never remove an outline without replacing it.
- **KEY-03 MUST** Keep focus order the same as reading order. Never use a positive `tabindex`.
- **KEY-04 MUST** Never trap focus, except in a modal that Escape closes.
- **KEY-05 MUST** Do not let sticky headers or footers cover the focused item.
- **KEY-06 MUST** When focused content is removed, move focus somewhere logical.
- **KEY-07 SHOULD** Use Tab to move between widgets, and arrow keys within one.
- **KEY-08 MUST** Provide a skip link when content repeats before the main area.
- **KEY-09 MUST** Give every drag action a click or tap alternative.
- **KEY-10 SHOULD** In a single-page app, move focus to the new page's heading after navigation, and update the document title.

## Expected keys

| Widget | Keys |
|---|---|
| Button | Enter, Space |
| Link | Enter |
| Accordion | Enter, Space |
| Menu | Arrows, Home, End, Escape |
| Tabs | Arrows, Home, End |
| Radio group | Arrows |
| Combobox | Down, Up, Enter, Escape |
| Dialog | Tab stays inside, Escape closes |

See also: `aria/basics.md`
