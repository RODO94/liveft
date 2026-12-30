# Filters, search and sort

Users must always know what is applied, what it did and how to undo it.

## Choosing the control

| Filter type | Control |
|---|---|
| 2 to 5 options, pick one | Segmented control or radios |
| 6 or 7 options, pick one | Select |
| 8 or more options, pick one | Searchable combobox |
| Up to 7 options, pick several | Checkboxes |
| 8 or more options, pick several | Searchable checkbox list |
| On or off | Single checkbox or toggle |
| Date or number range | Common presets plus custom range |

## Rules

- **FLT-01 MUST** Show active filters without opening anything, and let users remove each one.
- **FLT-02 SHOULD** Show the result count and update it with every change.
- **FLT-03 SHOULD** Offer "Clear all" once 2 or more filters are active.
- **FLT-04 SHOULD** Keep the 2 to 4 most used filters visible. Put others under "More filters" with a count of those active.
- **FLT-05 SHOULD** Apply instantly when results are fast. Use an "Apply" button when they are slow, or when a panel covers the results.
- **FLT-06 MUST** Use one apply behaviour across a view. Never mix instant and "Apply".
- **FLT-07 SHOULD** Match any value within a filter, and all filters together.
- **FLT-08 SHOULD** Show counts beside options, and disable options that give 0 results rather than removing them.
- **FLT-09 SHOULD** Store filters, sort and page in the URL. Never put personal data there.
- **FLT-10 MUST** Return to page 1 when filters change.
- **FLT-11 MUST** Announce the new count to screen readers.
- **FLT-12 SHOULD** Keep sort visually separate from filters.
- **FLT-13 MUST** Put all filters above the table or view, never in column headers. Headers are for sorting only.

## Good / bad

- Good: "24 of 310 homes", then removable chips `Borough: Hackney` and `2+ bedrooms`, then "Clear all"
- Bad: a funnel icon with a dot

## Check

- [ ] Zero results names the filters and offers a way out.
- [ ] Back and refresh keep the filtered view.

See also: `data/states.md`, `aria/live-regions.md`
