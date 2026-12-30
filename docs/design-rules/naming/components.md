# Naming components

## Pattern

General to specific: **Component / Purpose / Variant / State**

`Button / Secondary / Compact / Disabled` becomes `<Button purpose="secondary" size="sm" disabled>`

## Rules

- **NAM-01 SHOULD** Use the common industry name. Check component.gallery before inventing one.
- **NAM-02 MUST** Use one name in design, code and conversation.
- **NAM-03 SHOULD** Name by function, not looks: `Alert`, not `YellowBox`.
- **NAM-04 SHOULD** Name by role, not current content: `PageHeader`, not `RecipesHeader`, if it is reusable.
- **NAM-05 SHOULD** Use the same prop for the same idea everywhere: `size`, `purpose`, `disabled`.
- **NAM-06 SHOULD** Name events by what happened: `onSelect`, `onDismiss`.
- **NAM-07 SHOULD** Avoid `new`, `v2`, `custom` and project code names.
- **NAM-08 MUST** Never use "dropdown" as a name. Say Menu, Select or Combobox.

## House names

| Use | Not | Meaning |
|---|---|---|
| Accordion | Collapse, Expander | Headings that show or hide content |
| Alert | Banner, Callout | Important inline message |
| Badge | Tag, Pill | Small static status |
| Chip | Tag, Token | Small removable item, such as an active filter |
| Combobox | Autocomplete | Type to find a value |
| Dialog | Modal, Popup | Overlay that blocks the page |
| Drawer | Sheet, Tray | Panel from a screen edge |
| Menu | Dropdown | Button-triggered actions |
| Select | Dropdown | Choose one value |
| Steps | Stepper, Tracker | Progress through stages |
| NumberStepper | Counter | Plus and minus input |
| Toast | Snackbar | Brief message that disappears |
| Toggle | Switch | Immediate on or off |

See also: `naming/tokens.md`, `components/choosing.md`
