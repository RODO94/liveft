# Choosing a data display

Start from the question the user is asking, not the shape of the data.

| The user asks | Use |
|---|---|
| What is the value now? | Single number with context |
| Which of these is biggest? | Sorted horizontal bars |
| How has it changed? | Line chart |
| What are the exact values? | Table |
| How do items compare on several attributes? | Table |
| Which item do I want to open? | List or cards |
| What share is each part? | Bars, or one stacked bar for 2 to 4 parts |
| Are two measures related? | Scatter plot |

## Rules

- **DATA-01 MUST** Give every number a unit and a time period.
- **DATA-02 MUST** Start bar chart axes at zero.
- **DATA-03 MUST** Offer chart data as text or a table too.
- **DATA-04 SHOULD** Title a chart with its finding when the data is fixed, and with its question when the data is live.
- **DATA-05 SHOULD** Label lines and bars directly instead of using a legend.
- **DATA-06 SHOULD** Highlight one series and mute the others.
- **DATA-07 SHOULD** Round to the precision the decision needs.
- **DATA-08 SHOULD** Show the source and last-updated time where trust matters.
- **DATA-09 MUST** Run time left to right, oldest to newest. Keep the same month in different years separate.
- **DATA-10 MUST** Say how values are combined: heaviest, total, average or latest.

## Good / bad

- Good: "£4.2m spent, Apr to Jun 2026, up 12% on the previous quarter"
- Bad: "4,213,882.41"

See also: `data/tables.md`, `data/dashboards.md`
