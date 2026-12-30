# Design rules

Small UI rules, shared by every app. Plain markdown, so any person, agent or model can use them.

## How it works

```
AGENTS.md (your app)   "for UI work, read INDEX.md"
   -> INDEX.md         routes by task
      -> core.md       11 principles, always read
      -> one module    e.g. data/filters.md
```

## Add to an app

1. Copy this folder to `docs/design-rules/`, or add it as a git submodule or subtree.
2. Paste this into the app's `AGENTS.md`:

```md
## UI work
Before creating or changing any UI, read `docs/design-rules/INDEX.md`
and follow its loading steps. Do not read every module.
Cite rule IDs when you deviate or fix a violation.
```

3. If a tool reads a different file, make that file point to `AGENTS.md`. Do not copy the rules.
4. Optional: add `overrides.md` in this folder for app-specific choices, listing the rule IDs they change.

## Write a rule

- One testable instruction per rule. If you cannot check it, it belongs in the introduction.
- Never reuse or renumber an ID. Retire it instead.
- Keep modules under 60 lines. Split by task when they grow.
- Add every new module to `INDEX.md`.

## Sources

- component.gallery (component names)
- Adobe Design, "Naming colors in design systems"
- goodpractices.design (naming)
- GOV.UK writing guidelines and Design System (copy and error messages)
- W3C ARIA Authoring Practices Guide and WCAG 2.2

Numeric thresholds in SHOULD rules are working defaults. Change them when your own testing disagrees.
