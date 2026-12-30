# Choosing a component

| Need | Use | Not |
|---|---|---|
| Go somewhere | Link | Button |
| Do something | Button | Link |
| Several secondary actions | Menu | Select |
| Pick one of 2 to 5 | Radio group | Select |
| Pick one of 6 or 7 | Select | Radio group |
| Pick one of 8 or more | Searchable combobox | Select |
| Pick several | Checkbox group | Multi-select dropdown |
| Setting that applies at once | Toggle | Checkbox |
| Option applied on save | Checkbox | Toggle |
| Show or hide optional detail | Accordion | Tabs |
| Switch between peer views | Tabs | Accordion |
| Short task that must interrupt | Dialog | New page |
| Long or multi-step task | Page | Dialog |
| Confirm a small success | Toast | Dialog |
| Problem that needs action | Inline alert | Toast |
| Short extra hint | Visible help text | Tooltip |

## Rules

- **CMP-01 MUST** Use `<button>` for actions and `<a href>` for destinations.
- **CMP-02 MUST** Never put essential information or controls in a tooltip.
- **CMP-03 MUST** Never put an error or the only copy of an action in a toast that disappears.
- **CMP-04 SHOULD** Support every relevant state: default, hover, focus, active, disabled, loading, error.
- **CMP-05 SHOULD** Keep a button enabled and explain what is missing, rather than disabling it silently.
- **CMP-06 MUST** Make targets at least 24 by 24 CSS px. SHOULD be 44 by 44 for touch.

See also: `naming/components.md`
