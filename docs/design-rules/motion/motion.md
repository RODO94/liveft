# Motion

Every animation needs one of these jobs. If it has none, remove it.

- **Explain**: where something came from, or what changed
- **Respond**: the UI felt that touch, click or drag
- **Give depth**: what sits above or behind what
- **Show progress**: work is happening during a wait

## Timing

| Use | Duration | Easing |
|---|---|---|
| Hover, press, toggle | 100 to 150 ms | ease-out |
| Menu, tooltip, accordion | 150 to 200 ms | ease-out |
| Dialog, drawer | 200 to 300 ms | ease-out |
| Leaving the screen | About 75% of entering | ease-in |

## Rules

- **MOT-01 MUST** Respect `prefers-reduced-motion`. Replace movement with a fade or an instant change.
- **MOT-02 MUST** Never make users wait for an animation before acting.
- **MOT-03 MUST** Let users pause anything that moves by itself for over 5 seconds beside other content.
- **MOT-04 MUST** Never flash more than 3 times a second.
- **MOT-05 SHOULD** Animate `transform` and `opacity`. Avoid animating size or position properties.
- **MOT-06 SHOULD** Move things from and to where they belong. A menu grows from its button.
- **MOT-07 SHOULD** Animate one thing at a time.
- **MOT-08 SHOULD** Do not animate transitions people trigger many times a day, or by keyboard. Brief press feedback is fine.
- **MOT-09 SHOULD** Take durations and easings from tokens.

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
