# Gatecrash

Learn GATE CSE as a voyage. Every subject is an island with picture lessons, solved examples, puzzles, questions and a final exam.

It is a plain website with no build step. To run it on your computer, start a small server in this folder and open http://localhost:8747

```
python3 -m http.server 8747
```

Open so far: **Programming & Data Structures** (the Stackyard), **Algorithms** (the Speedway), **Computer Organisation** (the Steamworks), **Operating Systems** (the Grand Hotel), **Computer Networks** (Signal Point), **Databases** (the Great Library), **Compiler Design** (the Translator's Tower), **Theory of Computation** (the Robot Theatre), **Discrete Mathematics** (the Standing Stones), **Engineering Mathematics** (the Observatory), **Digital Logic** (Lantern Town) and **General Aptitude** (the Bazaar), which is 15 marks in every paper.

**Quick revision** (`#revise`) has 498 formula cards for all twelve islands. You can flip them, fill the gap, race the clock, or see (and print) them all on one page. Cards you know rest for 1, 3, 7, 16 and then 35 days. Cards you miss come back sooner.

**Mock test** (`#mock`) is a full paper like the real one: 65 questions (10 aptitude, 55 computer science) in 3 hours, or a half paper in 90 minutes. It has a question panel, mark for review, an on-screen calculator, a review that shows where the time went, and GATE's marking: a wrong choose-one answer loses a third of its marks (two thirds for a 2-mark question), the others lose nothing. Questions you have not seen come first.

**Build a set** (`#drill`) mixes questions from any subjects by topic, kind and source (previous years only, for example), with or without a clock.

**Mistake book** (`#mistakes`) collects every question answered wrong, from lessons, exams and mock tests, and every right one the student says was a guess. Each comes back after 1, then 3, then 7 days. Three right in a row and it is beaten.

**I'm stuck** (or `H`) is for a question the student cannot answer. It opens three steps beside the question: the lesson pages that teach it, a clue, and the solution. The solution costs one of five hearts a day, or nothing once the student has worked on the question for a fair time. A question solved this way does not count as right. It goes into the mistake book and comes back the next day, and it counts once the student solves it alone. Three right in a row, or a question beaten in the mistake book, wins a heart back.

**Study next** (`#focus`) ranks every topic by the marks it is worth in a paper and how well you know it (pages read, right on first try, open mistakes). The home page shows the top topic, the mistake book and the mock test as today's plan.

The moon button in the top bar switches to night colours. Without a choice, the site follows the device.

It can be installed as an app. The **Install the app** button on the map (and in the footer) opens the browser's own install window, or shows short steps for iPhone, Android and computers. Once opened, the app also works without internet.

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
- `js/world.js`: the 12 subjects (11 computer science and General Aptitude), their topics, marks per year, map art
- `js/lesson.js`: island page, topic page, quizzes, final exam, certificate
- `js/stuck.js`: the "I'm stuck" steps and the hearts. `js/clue.js`: clues for questions whose explanation starts with the answer; every other question makes its own clue
- `js/revise.js`: quick revision. The hub (#revise) is a card table: twelve decks (`GC.landmark` draws the island on top), today's ten and one sample card. `js/cards-1.js` to `js/cards-3.js`: all the cards
- `js/cards-ask.js`: for every card the full question on the front and the reason on the back
- `js/plan.js`: mistake book and study next. `js/mock.js`: mock test and calculator
- `js/exam.js`: the box "What GATE asks here" at the end of every lesson
- `js/theme.js`: makes the night colours from the day colours in `css/style.css`
- `js/account.js`: sign-in, and fetching the leaderboard. `js/lamp.js`: giving page and QR code
- The home page is two windows: the map, then the day (`.hmx`): the countdown with your boat, today's list (after the fifth item a long day folds) and one quick question (`GC.quickOne` in `js/revise.js`) whose explanation takes the place of its choices, so nothing moves. Phones get a map with three islands in a row (`lay.tall` in `js/world.js`). The marks per subject open from the line under the title
- The lamp page (`js/lamp.js`) is one window too: the river behind, the words and the payment paper in front. The note on who gets the money always stands there, the details open in a window
- Every island has a doodle that comes to the topic you point at or tab to: `GC.runner` in `js/lesson.js` moves it (the sheep, the lamplighter, the library cat, the little dragon, the owl, the parrot), and the other scenes move their own thing (crane, car, spotlight, parcel, lift, light)
- Titles on the islands never leave their frame: `GC.fitTitles` sets a title a little smaller until nothing sticks out and nothing is covered. The frame decides its size, not the text
- The progress page (`progressPage` in `js/app.js`): figures in the header, one deck with a switch between the crew and the leaderboard (`GC.deck`), your ship on its way to the next one and the last five weeks. Scenes with a card beside them use `GC.pointAt`, so the card waits until the pointer rests
- `js/board.js`: the leaderboard as a boat race. Everybody has a lane and sails their own ship, in three races (XP, solved, time). Firebase sends the best 50 of a race, the number of people and your own place; the names of others are only ever set as text
- `js/practice.js`: the Practice overview (#practice), a captain's desk with six things and one card about the thing you point at, and the tabs shared by its pages. Those pages are sheets of paper on the same desk (`.dk-p`, `.dk-sheet` in `css/style.css`): the page stands still, and only a full sheet (`.dk-roll`) scrolls
- `js/find.js`: search (the magnifier, `/` or Ctrl/Cmd + K). It builds its list from the lessons, cards and questions by itself. Short forms and other names students type are in `ALSO` at the top
- `js/drill.js`: Build a set (#drill): practice across subjects by topic, kind of question and source, checked one by one or timed. Timed sets run on the paper screen of `js/mock.js`
- `js/backup.js`: saving a copy of the progress as a file, and bringing it back
- `js/omock.js`: the slot for this year's official GATE mock test (#pyq-mock27-1 and -2). Each year, update the links and year in `OM` at the top
- `js/remind.js`, `tools/reminders/`, `.github/workflows/reminders.yml`: the daily reminder. Switched off until you follow `tools/reminders/README.md`
- `js/feedback.js`: the "Did this help?" buttons under lesson pages, solved examples, puzzles and answer explanations. Votes of signed-in students go to `feedback/<uid>`; run the **Feedback tally** workflow (Actions tab) to see them counted, worst first. It reads them with the same `FIREBASE_SERVICE_ACCOUNT` secret as the reminders, and the rules in `firestore.rules` must be published again for votes to be saved
- `js/<id>-sets.js` (all twelve subjects): extra lesson pages and practice sets 2 and 3 for that subject
- `js/menu.js`: the profile menu (progress, plan, exam date, night colours, sound, install, account)
- `js/app.js`: top bar and its sections (Map, Practice, Revise, Progress), home page, progress page, page addresses
- `js/install.js`, `sw.js`, `manifest.webmanifest`, `icons/`: the installable app and offline use. `sw.js` reads its file list from `index.html`, so a new script needs nothing extra
- `tools/stamp.py`: adds `?v=<hash of the file>` to every script and stylesheet link in `index.html`, so a visitor never runs an old file next to a new one. Run `python3 tools/stamp.py` before each commit, or install the hook once with `cp tools/pre-commit .git/hooks/pre-commit` and it runs for you. Write new links without `?v=`; the script adds it

Each island has three files:

- `<id>.js`: lessons, solved examples, questions (`GC.content.<id> = { topics, bossQs }`)
- `<id>-theme.js`: its scene, its boss and its wording (`GC.content.<id>.theme`)
- `<id>-play.js`: its toys (`GC.toys`) and puzzles (`GC.play`, which call `win()`). Puzzles with rounds use `GC.rounds` from `js/core.js`: a solved round stays on the screen until the student presses Next round

## Add an island

Write those three files, set `open: true` for the subject in `js/world.js`, add the scripts to `index.html`, and put its colours in `css/style.css` under `[data-isle=<id>]`.

Question and topic ids must be unique across all islands and must never change, because saved progress uses them.

## Add a practice set

A topic can carry `sets: [{ h, sub, note, qs }]` next to its `qs`. Set 1 is always `qs` and decides whether the topic is cleared; extra sets only add XP and fill the mistake book. Put a subject's extra pages and sets in `<id>-sets.js`, loaded right after `<id>.js`, like `js/pds-sets.js`. New CSS class names must not clash with the ones already there.

## Pages with one job

Questions, solved examples, puzzles, lesson pages, flip cards and exams fill the window exactly, and their buttons stay at the bottom edge in every state, so nothing jumps. A new page of this kind needs its button row in `.qz-go`, `.pz-go`, `.pager` or `.mx-btns`.

On wide windows, questions, examples, exams and puzzles are a **desk**: the page never moves. The question, the explanation and the toy (`.rolls`) scroll on their own, only when they hold more than fits, and fade out where there is more. The mouse wheel and the up and down keys reach them from anywhere on the page. The rules are under "the desk" in `css/style.css` and `js/core.js`.

A puzzle does not draw its own Next button: `GC.rounds` lights up the one in the row. A puzzle without `GC.rounds` may draw `data-a="next"`, and the row's button stands in for it.

The ring around a focused button (`--ring`) is for people who use the Tab key. After a click there is none. A chosen thing is yellow with a thicker border. Red means wrong, so nothing else is red.

## An island page in one look

`GC.subjectPage` in `js/lesson.js` puts the whole island into one picture that fills the window. The scene names the topics, marks the ones GATE asks often with a star, and shows progress once there is some. The card beside it tells the rest about one topic: it follows the pointer and the Tab key. The keys 1 to 9 open a topic, Enter opens the one on the card.

A theme (`<id>-theme.js`) gives `scene(L)`, the drawing with one `<li><a>` per topic, and `ground`, the strip that runs along the foot of the window (street, sea, grass). `after(app)` moves the crane, the car or the lift. The sizes are in `css/style.css` under "an island in one look": tablets and up, wide windows, small laptops, phones. `--gh` is the height of the ground.

## Add a revision card

Each card is one line in `js/cards-*.js`: id, question, formula, memory hook, three wrong pieces. The part in «…» is the piece that gets hidden. `^{ }` raises, `_{ }` lowers, `%{top//bottom}` is a fraction. Two more fields can add sliders and say what the numbers give. The id starts with the topic, and it must never change. Add the same id to `js/cards-ask.js` with the full question and the reason.

## Add a lesson page

A page is `{ h, b, fig }`, or `toy` instead of `fig`, or `film: { h, alt, s: [[drawing, words], …] }` for a picture in steps. Give a new page a short name `n`, for example `n: 'n2'`, unique in its topic. Then the read marks of the older pages stay right.
