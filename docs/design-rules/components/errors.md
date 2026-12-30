# Validation and error display

How errors behave. For wording, see `copy/messages.md`.

## Where to show it

| Problem with | Show |
|---|---|
| One field | Beside the field |
| Several fields | Summary at the top, plus each field |
| One panel | Inside that panel |
| Whole page or service | Page-level alert |

## Rules

- **ERR-01 SHOULD** Prevent errors first: constraints, examples, sensible defaults.
- **ERR-02 SHOULD** Validate when the user leaves a field, not on their first keystroke.
- **ERR-03 SHOULD** After an error shows, clear it as soon as the value is fixed.
- **ERR-04 MUST** Keep everything the user typed.
- **ERR-05 MUST** Mark errors with text, not only a red border.
- **ERR-06 MUST** Set `aria-invalid="true"` and link the message with `aria-describedby`.
- **ERR-07 MUST** On a failed submit, move focus to the summary, or to the first invalid field if there is no summary.
- **ERR-08 SHOULD** Link each summary item to its field.
- **ERR-09 MUST** Keep errors visible until they are fixed or dismissed.

## Example

```html
<label for="email">Email</label>
<p id="email-error">Enter an email with an @, like name@example.com</p>
<input id="email" type="email" aria-invalid="true" aria-describedby="email-error">
```

See also: `aria/live-regions.md`
