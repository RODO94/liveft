# Live regions

They announce changes that happen away from the user's focus.

| Message | Use |
|---|---|
| Saved, count changed, loaded | `role="status"` |
| Urgent error or time limit | `role="alert"` |
| Focus moves to the message | Neither; focus announces it |

## Rules

- **LIV-01 MUST** Announce results that appear without a page load or focus change.
- **LIV-02 SHOULD** Default to `role="status"`. Keep `role="alert"` for real urgency.
- **LIV-03 MUST** Render the status container empty first, then change its text. Containers added with their text may be missed.
- **LIV-04 SHOULD** Announce a short summary ("24 results"), never the whole list.
- **LIV-05 SHOULD** Wait for typing to pause (about 500 ms) before announcing.
- **LIV-06 SHOULD** Set `aria-busy="true"` on a region while it updates.

```html
<p role="status">24 homes match</p>
```

See also: `data/filters.md`, `components/errors.md`
