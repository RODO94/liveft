# Spacing and responsive layout

## Spacing scale

Default, in px: 4, 8, 12, 16, 24, 32, 48, 64.

- **SPC-01 SHOULD** Use only values from the scale, through tokens.
- **SPC-02 SHOULD** Make space inside a group smaller than space between groups. Aim for double.
- **SPC-03 SHOULD** Let the parent set gaps. Do not put outer margins on components.
- **SPC-04 SHOULD** Offer density as a setting, not as one-off tweaks.

## Responsive

- **RSP-01 SHOULD** Start with the smallest screen. Add columns when the content has room.
- **RSP-02 SHOULD** Break where the content breaks, not at device names. Prefer container queries for components.
- **RSP-03 MUST** Work at 320 CSS px wide without sideways page scrolling. Data tables may scroll inside their own container.
- **RSP-04 MUST** Keep all content and functions on small screens. Rearrange, do not remove.
- **RSP-05 MUST** Never disable zoom.
- **RSP-06 SHOULD** Put frequent actions within thumb reach on phones, and respect safe areas.
- **RSP-07 SHOULD** Use `rem` for text, so user font settings work.
- **RSP-08 MUST** Survive text 200% larger and labels 40% longer without clipping.

See also: `naming/tokens.md`, `data/tables.md`
