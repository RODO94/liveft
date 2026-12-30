# Liveft

A lift tracker. The React app is in `client/` and the API is in `server/`.

## UI work

Before creating or changing any UI:

1. Read `docs/design-rules/INDEX.md` and follow its loading steps. Do not read every module.
2. Read `docs/design-rules/overrides.md` for the decisions specific to this app.
3. Cite rule IDs when you deviate from a rule or fix a violation.

## Designs

https://claude.ai/artifact/Uj4SQubBAYRjfCf6ms7yEX (private to the owner)

Each screen is one file in that canvas. Use them for layout, wording and behaviour, not as production code. The numbers are made up.

| Screen | File |
|---|---|
| Sign in, wrong password, choose person | `SignIn`, `SignInWrong`, `Who` |
| All lifts, loading, empty, failed | `Home`, `HomeLoading`, `HomeEmpty`, `HomeFailed` |
| One lift, after deleting its only record, failed | `Main`, `Empty`, `Failed` |
| Log a lift: choose, weight and reps, logged | `Log`, `LogSet`, `LogDone` |
| New lift, new lift that already exists | `LogNew`, `LogMatch` |

File names end in `.dc.html`.
