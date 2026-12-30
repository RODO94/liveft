# Navigation

Users should always know where they are, where they can go and how to get back.

## Choosing

| Destinations | Small screen | Large screen |
|---|---|---|
| 2 to 5 | Bottom bar | Top bar |
| 6 or more, one level | Bottom bar for the top 4, plus "More" | Sidebar |
| Nested sections | Menu page or drawer | Sidebar with groups |

## Rules

- **NAV-01 SHOULD** Organise by user tasks, not by team or database structure.
- **NAV-02 SHOULD** Keep main destinations visible. Do not hide them behind a hamburger on large screens.
- **NAV-03 MUST** Mark the current page visually and with `aria-current="page"`.
- **NAV-04 MUST** Keep navigation in the same place and order on every page.
- **NAV-05 SHOULD** Pair icons with text labels.
- **NAV-06 SHOULD** Use at most 2 levels in the main navigation.
- **NAV-07 SHOULD** Match the link label to the heading of the page it opens.
- **NAV-08 MUST** Give each view worth returning to its own URL. Make Back work.
- **NAV-09 SHOULD** Use breadcrumbs from the third level down.
- **NAV-10 MUST** Never open a submenu on hover alone.
- **NAV-11 SHOULD** Keep account and settings separate from task destinations.

## Moving between pages

- **NAV-13 MUST** Always give a way back to where the user came from, with their filters, scroll position and input intact.
- **NAV-14 SHOULD** If there is no previous page in the app, such as after a shared link, send Back to the parent page.
- **NAV-15 MUST** Never move users without their action or a clear warning first.
- **NAV-16 MUST** When a redirect is unavoidable, say why on arrival: "Sign in to see your rota. We'll take you back after."
- **NAV-17 SHOULD** Make each control say where it leads. Mark links that leave the app or open a new tab.

## Accessibility

- Use `<nav aria-label="Main"><ul><li><a>`. Label each `<nav>` when there are several.
- **NAV-12 MUST** Do not use `role="menu"` for site links. For expanding sections, use a `<button aria-expanded>` that shows a list of links.

See also: `navigation/tabs.md`, `aria/keyboard.md`
