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
- **LIV-L4 MUST** Save a new lift only with its first set.
- **LIV-L5 MUST** Offer Undo after logging or deleting. One exception, approved by the owner: deleting a whole lift (LIV-L7).
- **LIV-L6 SHOULD** Add a search box to "Which lift?" at 8 or more lifts.
- **LIV-L7 MUST** Deleting a whole lift asks first and offers no Undo. Reason: it removes every set and the target with it, and restoring all of that is more than Undo can do safely. The dialog says exactly what is lost, with real counts, and that it cannot be undone (MSG-04): "Delete squat? Its 3 sets and your target will be deleted. You cannot undo this." Leave out the target when there is none. Focus starts on Cancel (DLG-11) and the confirm button reads "Delete squat" (DLG-04). On success go to all lifts with a notice. On failure keep the dialog open and say what failed.
- **LIV-L8 MUST** Lifts belong to one person. A person sees, logs to and deletes only their own lifts.

## Look

- **LIV-V1 SHOULD** Keep the gradients: blue for sign-in and a single lift, red for all lifts and logging.
- **LIV-V2 MUST** Keep text at 4.5:1 on the brightest part of the gradient (see LAY-15).

| Use | Blue screens | Red screens |
|---|---|---|
| Gradient | `#3454BE`, `#15224C` at 55%, `#0C0C0C` | `#BE3455`, `#721F33` at 45%, `#0C0C0C` |
| Main text | `#FFFFFF` | `#FFFFFF` |
| Secondary text, control edges | `#DCE3F7` | `#FCE8ED` |
| Error text on the gradient | `#FFF0B8` | `#FFF0B8` |

- **LIV-V3 SHOULD** Leave charts off the all lifts screen for now. Say the change in words: "Up 5 kg since October".

## Motion

- **LIV-A1 SHOULD** Slide a new page in 16px as it fades over the old one. Going back, slide the top page away to show the one beneath.
- **LIV-A2 SHOULD** Mark a new max with a gold border that draws itself, glows, then settles. Say how much it went up: "Up 2.5 kg on your last best."
- **LIV-A3 SHOULD** On the lift screen, put the gold ring on that rep count and on the message. Clear it when the message closes.
- **LIV-A4 SHOULD** Mark a new lift the same way in white: "This is your starting point."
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
