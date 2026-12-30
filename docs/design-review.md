# Design review, 30 December 2026

Work through these in order. Tick each one when it is done and checked.
Rule IDs refer to `docs/design-rules/`. Liveft's own rules are in `docs/design-rules/overrides.md`.

**How it was tested:** items 1, 2 and 5 to 11 were tested on commit `447765e1` with made-up data. Items 3 and 4 were also seen on the live site, and item 12 was seen only there, after `e791562a`. Start from the latest `main`, and check an item still happens before you fix it.

## Fix first

- [x] **1. Offer Undo after logging from a lift's page** (LIV-L5)
  - Now: the message only offers "Close". The "Log a lift" route does have Undo.
  - Where: `client/src/pages/Lifts/components/LiftNotice.tsx`, `logRecord` in `client/src/store/liftStore.ts`
  - Done when: Undo removes the set just logged, and the message can still be closed.

- [x] **2. Make the phone's Back button go back one step** (NAV-08, NAV-13)
  - Now: Back from weight and reps goes to all lifts and loses what was typed. Reloading also returns to "Which lift?".
  - Where: `client/src/pages/Log/Log.tsx` keeps the step in component state only.
  - Done when: Back goes from weight and reps to "Which lift?", and Forward returns with the typed values. After logging, Back must not offer to log the same set again.

- [x] **3. Stop quarter weights wrapping** (LIV-W1)
  - Now: "100.25 kg" takes two lines in the recent list. With 4 max tiles at 390px wide, "152.25 kg" wraps and touches the border.
  - Where: `RecentLifts.module.css` (`.weight` is 72px wide), `MaxByReps.module.css`
  - Done when: "152.25 kg" stays on one line in both places at 320, 360 and 390px, with space inside the tile. Fewer tiles per row is fine. Do not shrink the text (LAY-13).

- [x] **4. Replace the chart when there is only one month of data**
  - Now: "Is your max going up?" sits above a single dot, which does not answer it.
  - Where: `client/src/pages/Lifts/components/ProgressChart.tsx`
  - Done when: with fewer than 2 months, it shows a line such as "Log a set in another month to see your progress".

- [x] **5. Make large text work** (RSP-07, RSP-08)
  - Now: body text stays at 16px when the browser's text size grows, but headings grow. At 200%, lines overlap on "Which lift?" and spill out of the max tiles.
  - Where: `font-size: 16px` on `body` in `client/src/index.css`, fixed pixel `line-height` in `PickLift.module.css` and `MaxByReps.module.css`
  - Done when: at 200% text size and 390px wide, nothing overlaps or is cut off on any screen.

- [x] **6. Put the gold border around the whole message** (LIV-A2, LIV-A4)
  - Now: on the logged screen, it surrounds the details but not the tick or "New 5-rep max". An ordinary set's details are also indented for no reason.
  - Where: `client/src/pages/Log/components/LoggedStep.tsx`
  - Done when: the border holds the tick, heading and details for a new max and a new lift. An ordinary set has no border (LIV-A5) and lines up on the left.

## Then improve

- [x] **7. Show that something is happening on slow connections** (CORE-03, STA-02)
  - Now: with a 1.5 second delay, tapping a lift or "Log a lift" shows nothing until the page loads. "Who is lifting?" looks empty while it loads.
  - Where: `client/src/routes/lift.$liftId.tsx`, `log.tsx` (no `pendingComponent`, unlike `home.tsx`), `Who.tsx` (loading text is visually hidden)

- [x] **8. Say when a target date has passed**
  - Now: a target dated 1 December 2026 still says "20 kg to go by 1 Dec 2026".
  - Where: `summariseTarget` in `client/src/pages/Home/summariseLifts.ts`, `TargetSection.tsx`

- [x] **9. Make the max message true for every rep count it names**
  - Now: "New max for 1, 3 and 5 reps: 152.5 kg. Up 32.5 kg on your last best." The 32.5 kg is only right for 5 reps.
  - Where: `logRecord` in `liftStore.ts`, `describeCelebration` in `client/src/lifts/liftMaths.ts`

- [x] **10. Keep the scroll position when returning to all lifts** (NAV-13)
  - Now: the browser's Back button returns to the top of the list.

- [x] **11. Move focus to the heading on each new page** (KEY-10)
  - Now: the log steps do this. "Who is lifting?", all lifts and a lift's page do not.
  - Where: `StepHeading` in `client/src/pages/Log/components/StepLayout.tsx` already has the behaviour to reuse.

- [x] **12. Make "Delete {lift}" look different from "Set a target"** (LAY-11)
  - Now: both are the same outlined button. Deleting a lift cannot be undone (LIV-L7).
  - Where: `client/src/pages/Lifts/Lifts.tsx`
  - Done when: it reads as a destructive action, keeps 4.5:1 contrast on the blue gradient, and does not rely on colour alone (CORE-02).

- [x] **13. Limit the content width on wide screens** (RSP-02)
  - Now: at 1280px, the slider, lists and buttons stretch right across.

## Later

- [ ] **14. Thin out chart labels before there are 8 months of data**
  - Now: weights overlap from the 8th month, and month names by about 16 months. Label the first, latest and highest points, and limit the months shown.
  - Where: `ProgressChart.tsx`

## Not design, but worth doing

- [ ] **Add `jsdom` to the client's dev dependencies.** `client/vitest.config.ts` uses it, but no `package.json` lists it, so the client tests fail after a fresh install.
- [ ] **Confirm the last step in `server/scripts/README.md` has run.** It makes an owner required for every lift. Ask Rory before touching the live database.

## Keep as it is

- Errors that say what to do and keep what was typed.
- Failed loads that say nothing was deleted and offer "Try again".
- Text contrast on the gradients.
- No border for an ordinary set.
