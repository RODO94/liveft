# Selects and comboboxes

"Dropdown" is ambiguous. Say **select** (choose a value), **combobox** (type to find a value) or **menu** (run an action).

## Rules

- **SEL-01 SHOULD** Show radios instead when there are 5 options or fewer and space allows.
- **SEL-02 SHOULD** Use native `<select>` for 6 or 7 options.
- **SEL-03 SHOULD** Use a searchable combobox for 8 or more options.
- **SEL-04 SHOULD** Order options by what users expect: frequency, sequence or alphabet.
- **SEL-05 SHOULD** Preselect only a safe and common choice. Otherwise start with "Select a borough".
- **SEL-06 MUST** Keep a visible label. The placeholder option is not a label.
- **SEL-07 MUST** Do not navigate or submit when the value changes, unless users are told first.
- **SEL-08 SHOULD** In a combobox, match anywhere in the text, tolerate case and accents, and say when nothing matches.

## Combobox accessibility

- Input: `role="combobox" aria-expanded aria-controls aria-autocomplete="list" aria-activedescendant`
- Popup: `role="listbox"`; children `role="option" aria-selected`
- Focus stays in the input. Down and Up move, Enter selects, Escape closes.
- **SEL-09 SHOULD** Use a tested library. A custom combobox is hard to get right.

See also: `components/inputs.md`, `aria/keyboard.md`
