# Gatecrash

Learn GATE CSE as a voyage. Every subject is an island with picture lessons, solved examples, puzzles, questions and a final exam.

It is a plain website with no build step. To run it on your computer, start a small server in this folder and open http://localhost:8747

```
python3 -m http.server 8747
```

Open so far: **Programming & Data Structures** (the Stackyard), **Algorithms** (the Speedway), **Computer Organisation** (the Steamworks), **Operating Systems** (the Grand Hotel), **Computer Networks** (Signal Point), **Databases** (the Great Library), **Compiler Design** (the Translator's Tower), **Theory of Computation** (the Robot Theatre), **Discrete Mathematics** (the Standing Stones), **Engineering Mathematics** (the Observatory) and **Digital Logic** (Lantern Town).

## Once a year

Everything that changes with the exam year is in `js/config.js`:

- `exams`: add the new exam with its first day and website. The countdown always uses the next date. If there is no date left, it goes away by itself.
- `syllabus`: which official syllabus the topics were last checked against.
- `papers`: which years the marks chart covers. The marks themselves (`yrs`) are in `js/world.js`.

## Switch on sign-in (free)

Until you do this, progress is saved only in each person's own browser. You need a Google account.

1. Go to https://console.firebase.google.com and create a project on the free Spark plan.
2. **Authentication > Sign-in method**: switch on **Google** and **Email/Password**.
3. **Authentication > Settings > Authorized domains**: add the domain your site runs on, for example `yourname.github.io`. Add `localhost` too if you want to test on your computer.
4. **Firestore Database**: create a database in production mode. Open **Rules**, paste in all of `firestore.rules`, and publish.
5. **Project settings > Your apps**: add a web app. Copy its `apiKey`, `authDomain`, `projectId` and `appId` into `firebase` in `js/config.js`.

These four values are meant to be public. The rules from step 4 are what protect people's data, so do not skip that step.

The free plan has daily limits. Check the current numbers at https://firebase.google.com/pricing

## Light a lamp (giving)

The page `#lamp` lets people send any amount, from ₹1, by UPI. Set the UPI ID in `giving.upi` in `js/config.js`.

The page promises that every gift passed on is listed there. So each time you hand money over, add a line to `giving.passedOn` and keep the receipt:

```js
{ date: '2027-03-14', place: 'Name of the home, city', amount: 1200, note: 'What it paid for' }
```

## Files

- `js/config.js`: settings
- `js/core.js`: saved progress, XP, study timer, sound, confetti, sync
- `js/world.js`: the 11 subjects, their topics, marks per year, map art
- `js/lesson.js`: island page, topic page, quizzes, final exam, certificate
- `js/account.js`: sign-in and crew list. `js/lamp.js`: giving page and QR code
- `js/app.js`: top bar, home page, page addresses

Each island has three files:

- `<id>.js`: lessons, solved examples, questions (`GC.content.<id> = { topics, bossQs }`)
- `<id>-theme.js`: its scene, its boss and its wording (`GC.content.<id>.theme`)
- `<id>-play.js`: its toys (`GC.toys`) and puzzles (`GC.play`, which call `win()`)

## Add an island

Write those three files, set `open: true` for the subject in `js/world.js`, add the scripts to `index.html`, and put its colours in `css/style.css` under `[data-isle=<id>]`.

Question and topic ids must be unique across all islands and must never change, because saved progress uses them. New CSS class names must not clash with the ones already there.
