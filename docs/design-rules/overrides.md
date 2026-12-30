# Liveft decisions

Choices for this app only. They add to the shared rules and win over any SHOULD they conflict with.
This file is not in the shared `design-rules` folder. Keep it when you copy in a newer version.

## Main job

People open a lift to work out what weight to lift, or to log a set. Put those two first.
Most use is one-handed on a phone. Keep the main action fixed at the bottom of the screen.

## Weights

- **LIV-W1 MUST** Show and accept weights in steps of 0.25 kg: whole, .25, .5 or .75.
- **LIV-W2 MUST** Round calculated weights to the nearest 0.25 kg.
- **LIV-W3 MUST** If someone types another value, show an error. Never change their number silently.
- **LIV-W4 SHOULD** Move by 2.5 kg with the plus and minus buttons, and by 5% on the percentage slider.

## Maxes

- **LIV-M1 MUST** Keep a separate max for each number of reps.
- **LIV-M2 MUST** Count a set towards its own reps and every lower number. 145 kg for 5 also counts for 3.
- **LIV-M3 MUST** Calculate the suggested weight from the max for the chosen reps.
- **LIV-M4 MUST** Require reps when logging. Keep older records without reps in the history, but do not count them towards a rep max.
- **LIV-M5 SHOULD** Say when a set is a new max, before and after logging it.

## Targets

- **LIV-T1 MUST** Keep one target weight per lift. Do not split targets by reps.

## Logging

- **LIV-L1 SHOULD** Ask one thing per screen: which lift, then weight and reps, then confirmation.
- **LIV-L2 SHOULD** Fill in the last set for that lift, and offer "Log another set" afterwards.
- **LIV-L3 MUST** Check a new name against your own lifts, ignoring case. Offer the match instead. Lifts belong to one person, so another person's lift with the same name is not a match.
- **LIV-L4 MUST** Let people add lifts before logging them, so they can build a list first. Show "Not logged yet" until the first set. Never save a lift without a name and a main area (LIV-F1).
- **LIV-L5 MUST** Offer Undo after logging or deleting. One exception, approved by the owner: deleting a whole lift (LIV-L7).
- **LIV-L6 SHOULD** Add a search box to "Which lift?" at 8 or more lifts.
- **LIV-L7 MUST** Deleting a whole lift asks first and offers no Undo. Reason: it removes every set and the target with it, and restoring all of that is more than Undo can do safely. The dialog says exactly what is lost, with real counts, and that it cannot be undone (MSG-04): "Delete squat? Its 3 sets and your target will be deleted. You cannot undo this." Leave out the target when there is none. Focus starts on Cancel (DLG-11) and the confirm button reads "Delete squat" (DLG-04). On success go to all lifts with a notice. On failure keep the dialog open and say what failed.
- **LIV-L8 MUST** Lifts belong to one person. A person sees, logs to and deletes only their own lifts.

## The lift list

Designed for 20 or more lifts. "All lifts" and "Which lift?" use the same filters.

- **LIV-F1 MUST** Give each lift one main area: chest, back, shoulders, arms, legs or core.
- **LIV-F2 MUST** Store compound as a separate yes or no, not as an area. A squat is legs and compound.
- **LIV-F3 SHOULD** Show a "Filters" button above the list from 8 lifts. It shows and hides the chips, starts closed, and has `aria-expanded`.
- **LIV-F4 MUST** When filters are on and closed, say how many, "Filters (3)", and keep each one visible as a chip that removes it (FLT-01).
- **LIV-F5 SHOULD** Let people pick several areas. Areas add together: chest and arms shows lifts in either. "Compound only" then narrows the result, so put it on its own line.
- **LIV-F6 MUST** Make each chip a button with `aria-pressed`. A chosen chip turns white and gains a tick (CORE-02).
- **LIV-F7 SHOULD** Apply filters at once, and say the result: "9 of 20 lifts". If nothing matches, say why and offer "Show all 20 lifts".
- **LIV-F8 SHOULD** Keep filters in the URL, and carry them from "All lifts" to "Which lift?" and back (FLT-09, NAV-13).
- **LIV-F9 SHOULD** Show the most recent lift first, and lifts not logged yet last. Each row on "All lifts" has the name, area, date, heaviest set, and the target if there is one. Do not add a separate targets section.
- **LIV-F10 SHOULD** Let people add several lifts at once: tick them from a list grouped by area, or type a name and choose its area. Afterwards clear the filters, and show "2 lifts added" with Undo.
- **LIV-F11 SHOULD** Log one dumbbell, not the pair, and say so: "14 kg each".

## Workouts

- **LIV-K1 SHOULD** Log each set of a workout as an ordinary record the moment it is done, with Undo (LIV-L5). Keep the plan (sets, reps, percentage, rest) per lift, and start the next workout from it.
- **LIV-K2 MUST** Plan the weight as a percentage of the max for the planned reps (LIV-M3), and store the percentage, not the weight, so it follows the max. Above the most reps ever logged, estimate that max from the highest-rep max with the Epley formula, and say so: "You have not logged 10 reps yet. This is estimated from your 8-rep max of 95 kg." When no set has reps, ask for the weight instead.
- **LIV-K3 MUST** Keep rest time from the end time, not by counting ticks, so it stays right in the background. Keep the screen on during a workout where the browser allows it, and vibrate when a rest ends.
- **LIV-K4 SHOULD** Show "Rest over" full screen in white with dark red text, the one exception to LIV-V1, so it can be seen across the gym. Fade it in once (MOT-04), open the next set after 3 seconds, and offer a button to start at once (MOT-02).
- **LIV-K5 MUST** Keep a workout's progress on the device as it goes, and offer to carry on (CORE-04). Save it in `localStorage` for that person and lift: the plan, the logged sets with their record ids, the next set, and the rest as an end time or the time left when paused (LIV-K3). Offer "Carry on with set 2" with "Start again", on entry to the workout and on the lift page. Say what is done: "2 of 4 sets logged, 82.5 kg for 5 reps". Drop saved progress after 6 hours, when the workout is done, or when no set is logged. Drop any set whose record no longer exists and count again. A rest that ended while away goes straight to the next set, and a paused rest stays paused. Storage can fail, so the workout must run without it. Reason: the phone may reload the page when you switch apps mid-rest, and logged sets alone do not say which set or rest you were in.

## Look

- **LIV-V1 SHOULD** Keep the gradients: blue for sign-in and a single lift, red for all lifts and logging.
- **LIV-V2 MUST** Keep text at 4.5:1 on the brightest part of the gradient (see LAY-15).

| Use | Blue screens | Red screens |
|---|---|---|
| Gradient | `#3454BE`, `#15224C` at 55%, `#0C0C0C` | `#BE3455`, `#721F33` at 45%, `#0C0C0C` |
| Main text | `#FFFFFF` | `#FFFFFF` |
| Secondary text, control edges | `#DCE3F7` | `#FCE8ED` |
| Error text on the gradient | `#FFF0B8` | `#FFF0B8` |

- **LIV-V3 SHOULD** Leave charts off the all lifts screen for now. Say a target in words too: "10 kg to your 160 kg target".

## Motion

- **LIV-A1 SHOULD** Slide a new page in 16px as it fades over the old one. Going back, slide the top page away to show the one beneath.
- **LIV-A2 SHOULD** Mark a new max with a gold border that draws itself, glows, then settles. Say how much it went up: "Up 2.5 kg on your last best."
- **LIV-A3 SHOULD** On the lift screen, put the gold ring on that rep count and on the message. Clear it when the message closes.
- **LIV-A4 SHOULD** Mark the first set of a lift the same way in white: "This is your starting point."
- **LIV-A5 MUST** Give an ordinary set no border, so gold keeps its meaning.

| Token | Value |
|---|---|
| `duration-fast` (press) | 120 ms |
| `duration-hover` | 200 ms |
| `duration-panel`, `duration-panel-out` | 320 ms, 240 ms |
| `duration-page`, `duration-page-out` | 480 ms, 360 ms |
| `duration-celebrate` | 900 ms, starting after 320 ms |
| `ease-gentle` | `cubic-bezier(0.4, 0, 0.2, 1)` |
| `color-celebrate-max`, `color-celebrate-new` | `#FFD536`, `#FFFFFF` |
