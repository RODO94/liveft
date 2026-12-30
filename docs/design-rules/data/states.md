# Data states

Design all of these before calling a data view finished.

| State | Show |
|---|---|
| Loading | Animated skeleton for known layouts; otherwise a purposeful animation with text. See `motion/motion.md` |
| Empty, first use | What will appear here, plus the action that creates it |
| Empty, no matches | What was searched, plus "Clear filters" |
| Error | What failed, what is safe, plus "Try again" |
| Partial | The data that loaded, with the gap labelled |
| Stale | The data, with its age |

## Rules

- **STA-01 MUST** Distinguish "none exist", "none match" and "failed to load".
- **STA-02 SHOULD** Show no indicator for waits under about 300 ms, to avoid flicker.
- **STA-03 SHOULD** For waits over about 10 seconds, show real progress or the current stage.
- **STA-04 SHOULD** Keep old data visible while refreshing.
- **STA-05 SHOULD** Reserve space so content does not jump when it arrives.
- **STA-06 MUST** Never show 0 when the value is unknown.

See also: `motion/motion.md`, `copy/messages.md`, `aria/live-regions.md`
