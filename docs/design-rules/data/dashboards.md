# Dashboards

A dashboard answers a few known questions quickly. It is not a home for every chart.

## Before building

Write the 3 to 5 questions it answers, and what the user does with each answer. Cut anything that answers none.

## Rules

- **DSH-01 SHOULD** Order content: headline numbers, then trends, then detail.
- **DSH-02 SHOULD** Put the most important item top left (top right for right-to-left languages).
- **DSH-03 SHOULD** Show at most 5 headline numbers.
- **DSH-04 MUST** Give each headline number a comparison: a target, a previous period or a normal range.
- **DSH-05 MUST** Say whether a change is good or bad in words or an icon. "Up" is not always good.
- **DSH-06 SHOULD** Use one date range for the whole view. Label any exception on the item itself.
- **DSH-07 MUST** Use the same colour for the same thing in every chart.
- **DSH-08 SHOULD** Let users go from a number to the rows behind it.
- **DSH-09 SHOULD** Load and fail each panel independently.
- **DSH-10 SHOULD** Avoid gauges, 3D and decorative charts.

## Good / bad

- Good: "Open repairs: 48, 12 above target" linking to those repairs
- Bad: "48" in a dial

## Check

- [ ] The main answer is clear within 5 seconds.
- [ ] Each panel maps to a written question.

See also: `data/choosing.md`, `layout/hierarchy.md`
