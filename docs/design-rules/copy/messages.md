# Messages: errors, warnings, success, empty

## Formula

- **Error**: what happened, then how to fix it.
- **Warning**: what will happen, then the choice.
- **Success**: what is now true. Add the next step only if there is one.
- **Empty**: what belongs here, then how to add it.

## Rules

- **MSG-01 MUST** Say how to recover, or that the user can do nothing yet.
- **MSG-02 MUST** Never blame the user. Avoid "valid", "invalid", "forbidden", "illegal" and "you forgot".
- **MSG-03 SHOULD** Be specific: name the field, file or limit.
- **MSG-04 MUST** State what is lost, and whether it can be undone, before destructive actions.
- **MSG-05 SHOULD** Hide raw codes and stack traces. Give a reference if support needs one.
- **MSG-06 SHOULD** Do not joke in errors, or use "oops", "sorry" or "please".
- **MSG-07 SHOULD** Reuse the field's own label: "Enter your phone number", not "This field is required".
- **MSG-08 SHOULD** Use identical wording beside the field and in the error summary.

## Good / bad

| Good | Bad |
|---|---|
| Enter a date after 1 Jan 2026 | Invalid date |
| We could not save your notes. They are still here. Try again. | Something went wrong! |
| Delete "Week 12"? Its 8 meals will be deleted. You cannot undo this. | Are you sure? |

See also: `components/errors.md`, `data/states.md`
