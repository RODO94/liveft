# Naming colours and tokens

## Two layers

| Layer | Named by | Example | Used by |
|---|---|---|---|
| Base | Plain family + number | `blue-600`, `gray-100` | Semantic tokens only |
| Semantic | Purpose | `color-text-danger` | Components |

Changing a theme means repointing semantic tokens. Components do not change.

## Rules

- **TOK-01 MUST** Use semantic tokens in components, never base tokens or raw values.
- **TOK-02 SHOULD** Use plain colour words: `blue`, not `ocean`.
- **TOK-03 SHOULD** Number base colours 50 to 900 by contrast with the background. A higher number means more contrast, in light and dark themes.
- **TOK-04 MUST** Keep values, dates and versions out of names: no `blue-3b82f6`, no `new-blue`.
- **TOK-05 SHOULD** Order semantic names: category, role, meaning, state. Skip parts that do not apply.
- **TOK-06 SHOULD** Use t-shirt sizes: `xs sm md lg xl 2xl`.
- **TOK-07 SHOULD** Add a semantic token only when a purpose repeats.
- **TOK-08 SHOULD** Keep chart colours in their own group: `color-data-1`.

## Semantic starter set

```
color-bg-page        color-text-default   color-border-default
color-bg-surface     color-text-muted     color-border-focus
color-bg-action      color-text-on-action color-border-danger
color-bg-action-hover color-text-danger   color-data-1
space-sm             radius-md            duration-fast
```

## Good / bad

- Good: `color-text-danger` points to `red-700`
- Bad: `red-text`, which lies as soon as danger turns orange

See also: `naming/components.md`
