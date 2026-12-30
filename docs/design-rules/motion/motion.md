# Motion

Every animation needs one of these jobs. If it has none, remove it.

- **Explain**: where something came from, or what changed
- **Respond**: the UI felt that touch, click or drag
- **Give depth**: what sits above or behind what
- **Show progress**: work is happening during a wait

## Timing

| Use | Duration | Easing |
|---|---|---|
| Press, toggle | 100 to 150 ms | ease-out |
| Hover | About 200 ms | ease-in-out |
| Menu, tooltip, accordion | 150 to 200 ms | ease-out |
| Dialog, drawer | 200 to 300 ms | ease-out |
| Page change | 400 to 500 ms | ease-in-out |
| Celebration | Border within 1.5 seconds, glow settled within 2.5 | ease-in-out |
| Leaving the screen | About 75% of entering | ease-in |

## Rules

- **MOT-01 MUST** Respect `prefers-reduced-motion`. Replace movement with a fade or an instant change.
- **MOT-02 MUST** Never make users wait for an animation before acting.
- **MOT-03 MUST** Let users pause anything that moves by itself for over 5 seconds beside other content.
- **MOT-04 MUST** Never flash more than 3 times a second.
- **MOT-05 SHOULD** Animate `transform` and `opacity`. Avoid animating size or position properties.
- **MOT-06 SHOULD** Move things from and to where they belong. A menu grows from its button.
- **MOT-07 SHOULD** Animate one thing at a time.
- **MOT-08 SHOULD** Do not animate transitions people trigger many times a day, or by keyboard. Brief press feedback is fine, and so are page changes made by touch or mouse (MOT-17).
- **MOT-09 SHOULD** Take durations and easings from tokens.

## Pages, hover and celebration

- **MOT-17 SHOULD** Keep the old page in place while the new one eases over it. Never fade through a blank screen: it looks like a flash.
- **MOT-18 SHOULD** Make hover gentle: a soft ring, a brighter border or a small nudge. Only where the device can hover.
- **MOT-19 SHOULD** Celebrate only real achievements, with a border or glow that plays once and settles. Say it in words too.

## Waiting

- **MOT-10 SHOULD** Use a purposeful animation instead of a spinner: a moving skeleton, a filling bar, or steps completing.
- **MOT-11 MUST** Pair it with text saying what is happening. Motion alone is not a status.
- **MOT-12 MUST** Never fake progress. If the amount is unknown, show activity or stages, not a percentage.
- **MOT-13 SHOULD** Loop calmly, and stop as soon as the content is ready.

## Response and depth

- **MOT-14 SHOULD** Respond to every press within 100 ms.
- **MOT-15 SHOULD** Make dragged and swiped items follow the finger, and settle when released.
- **MOT-16 SHOULD** Show layers with small, consistent changes in shadow, scale or position. Higher layers get more.

```css
@media (prefers-reduced-motion: reduce) {
  .drawer { transition: opacity 100ms linear; transform: none; }
}
```

See also: `data/states.md`, `naming/tokens.md`
