# DTO Big Christmas Quiz

A live phone quiz for the DTO Christmas social: 20 questions in 5 rounds, speed scoring, a fastest-finger bonus, a top-20 main screen and a talking Santa host.

| Who | Link |
|---|---|
| Host (laptop on the big screen) | `…/dto-christmas-quiz/?host` |
| Players (phones) | scan the QR code on the main screen, or `…/dto-christmas-quiz/?join=CODE` |
| View-only big screen (optional second computer) | `…/dto-christmas-quiz/?screen=CODE` |
| Rehearsal on one computer, nothing shared | `…/dto-christmas-quiz/?host&local=1` |

## Scoring
- Correct answers score 700–1,000 points: the faster, the more.
- Song order: 250 per song in the right place. Estimate: 1,000 exact, 500 within 10, 250 within 25.
- Fastest finger: +250 to the single quickest fully correct answer on each question.
- Times come from the database server clock, not the phones.

## How it works
- Static site (GitHub Pages) + Google Cloud Firestore (free Spark plan). Players never sign in.
- The host laptop is the game controller: keep its tab open and the laptop awake.
- `firestore.rules` must be pasted into Firebase → Firestore → Rules and published.

## Files
- `index.html` page and styles · `app.js` phones, main screen, host controls · `engine.js` questions and scoring
- `backends.js` Firestore and rehearsal backends · `config.js` Firebase settings and Santa's lines · `firestore.rules` database security rules

## After the event
Delete the Firebase project (Project settings → General → Delete project) and this repository.
