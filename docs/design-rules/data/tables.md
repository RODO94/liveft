# Tables

For comparing items across attributes. If users only pick an item to open, use a list.

## Structure

- **TBL-01 MUST** Use `<table>`, `<th scope>` and `<caption>`. Never use a table for layout.
- **TBL-02 SHOULD** Put the identifying column first and make it the link to the item.
- **TBL-03 SHOULD** Left-align text. Right-align numbers and use tabular figures. Align each header with its column.
- **TBL-04 SHOULD** Put the unit in the header, not in every cell.
- **TBL-05 SHOULD** Show only the columns needed for the main task. Offer the rest through column settings or the detail view.
- **TBL-06 SHOULD** Separate rows with space or a light line. Avoid full grids.
- **TBL-07 SHOULD** Keep the header visible while long tables scroll.

## Interaction

- **TBL-08 MUST** Make sortable headers contain a `<button>`, and set `aria-sort` on the sorted `<th>`.
- **TBL-09 SHOULD** Choose a useful default sort and show it.
- **TBL-10 SHOULD** Show at most 2 row actions. Put the others in a menu.
- **TBL-11 MUST** Never make row actions appear only on hover.
- **TBL-12 SHOULD** When rows are selected, show the count and bulk actions together near the table.
- **TBL-13 MUST** Make clear whether "select all" means this page or every result.
- **TBL-14 SHOULD** Paginate when users need to find or return to a position. Show the total.

## Small screens

- **TBL-15 SHOULD** If users compare rows, keep the table, pin the first column and scroll sideways inside a focusable, labelled container.
- **TBL-16 SHOULD** If users look up one item, turn each row into a card with labelled values.

## Good / bad

- Good: `Cost (£)` header, values `1,250` and `980` right-aligned
- Bad: centred values `£1,250.00` and `£980`

## Check

- [ ] Tested with the longest value, a missing value and 0 rows.
- [ ] Missing values are distinct from zero.

See also: `data/filters.md`, `data/states.md`
