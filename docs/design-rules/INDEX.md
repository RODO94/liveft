# Design rules: index

Start here for any UI work. This file only routes; the rules live in the modules.

## How to load

1. Read `core.md`. Always.
2. Match your task to the table. Read only those modules, normally 1 to 3.
3. Follow a module's "See also" links only if the task needs them.
4. Before finishing, run the "Check" list in each module you read.

## Levels

- **MUST**: breaking it blocks someone or misleads them. No exceptions without the owner's approval.
- **SHOULD**: the default. Deviate only with a stated reason.

Cite rules by ID in code reviews and commits, e.g. "fixes TBL-03".

If rules conflict: app override (`overrides.md`, if present), then MUST, then the more specific module, then `core.md`. An override cannot relax a MUST without the owner's approval.

## Modules

| If you are... | Read |
|---|---|
| Choosing how to show data | `data/choosing.md` |
| Building a table | `data/tables.md` |
| Adding filters, search or sort | `data/filters.md` |
| Building a dashboard or metric | `data/dashboards.md` |
| Handling loading, empty or failed data | `data/states.md` |
| Writing labels, buttons or any UI text | `copy/labels.md` |
| Writing help, onboarding or longer text | `copy/content.md` |
| Writing errors, warnings or empty states | `copy/messages.md` |
| Unsure which component fits | `components/choosing.md` |
| Building an action menu | `components/menus.md` |
| Building an accordion or show/hide | `components/accordions.md` |
| Building a dropdown, select or combobox | `components/selects.md` |
| Building inputs or a form | `components/inputs.md` |
| Validating input or showing errors | `components/errors.md` |
| Building a dialog or drawer | `components/dialogs.md` |
| Adding any `role` or `aria-*` | `aria/basics.md` |
| Handling keyboard or focus | `aria/keyboard.md` |
| Announcing changes without a page load | `aria/live-regions.md` |
| Structuring or building navigation | `navigation/navigation.md` |
| Adding tabs | `navigation/tabs.md` |
| Animating anything | `motion/motion.md` |
| Arranging a screen | `layout/hierarchy.md` |
| Setting spacing, or adapting to screen size | `layout/spacing-and-responsive.md` |
| Naming a component, prop or variant | `naming/components.md` |
| Naming a colour, size or token | `naming/tokens.md` |
