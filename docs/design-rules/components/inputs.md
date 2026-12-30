# Inputs and forms

## Rules

- **INP-01 MUST** Give every input a visible `<label for>`. A placeholder is never the label.
- **INP-02 SHOULD** Put labels above inputs, and help text between label and input.
- **INP-03 SHOULD** Ask only for what you need now.
- **INP-04 SHOULD** Use one column. Pair only short related fields, such as first and last date.
- **INP-05 SHOULD** Mark optional fields "(optional)". If most are optional, mark the required ones instead.
- **INP-06 SHOULD** Size the input to its expected answer.
- **INP-07 MUST** Set the right `type`, `inputmode` and `autocomplete`.
- **INP-08 SHOULD** Accept common formats (spaces in phone numbers, any case) and tidy them yourself.
- **INP-09 MUST** Allow pasting, including into password and code fields.
- **INP-10 MUST** Group related radios or checkboxes in `<fieldset>` with `<legend>`.
- **INP-11 SHOULD** Use `type="number"` only for quantities, not for IDs or codes.
- **INP-12 SHOULD** Use at least 16px text, to avoid zoom on focus in iOS.
- **INP-13 MUST** Give every slider a visible label and its current value, and plus and minus buttons for exact values.

## Example

```html
<label for="phone">Phone number (optional)</label>
<p id="phone-help">We only call about repairs.</p>
<input id="phone" type="tel" autocomplete="tel" aria-describedby="phone-help">
```

See also: `components/errors.md`, `components/selects.md`
