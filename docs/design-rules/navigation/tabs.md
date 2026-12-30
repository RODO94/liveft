# Tabs

For switching between peer views of the same thing.

## Rules

- **TAB-01 SHOULD** Use 2 to 6 tabs with labels of 1 or 2 words.
- **TAB-02 SHOULD** Do not use tabs if users must compare content across them, or follow them in order.
- **TAB-03 SHOULD** Keep them on one row. If they overflow, scroll with a visible cut-off or use a select.
- **TAB-04 SHOULD** Put the most used tab first and select it by default.
- **TAB-05 SHOULD** Show counts if they help users choose: "Open (12)".
- **TAB-06 SHOULD** Store the selected tab in the URL.
- **TAB-07 MUST** Keep unsaved input when switching.
- **TAB-08 SHOULD** Do not nest tabs.
- **TAB-09 MUST** If a tab is not selected, never let it hide an error silently. Mark it.

## Accessibility

- `role="tablist"` with a name; `role="tab" aria-selected aria-controls`; `role="tabpanel" aria-labelledby`
- One Tab stop for the list. Arrows move between tabs.
- Activate on focus only if panels show instantly. Otherwise wait for Enter or Space.
- **TAB-10 MUST** If each "tab" loads a different page, use navigation links instead.

See also: `navigation/navigation.md`, `components/accordions.md`
