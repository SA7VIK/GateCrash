# Gatecrash

Learn GATE CSE as a voyage. Every subject is an island with picture lessons, solved examples, puzzles, questions and a final exam.

It is a plain website with no build step. To run it on your computer, start a small server in this folder and open http://localhost:8747

```
python3 -m http.server 8747
```

Open so far: **Programming & Data Structures** (the Stackyard), **Algorithms** (the Speedway), **Computer Organisation** (the Steamworks), **Operating Systems** (the Grand Hotel), **Computer Networks** (Signal Point), **Databases** (the Great Library), **Compiler Design** (the Translator's Tower), **Theory of Computation** (the Robot Theatre), **Discrete Mathematics** (the Standing Stones), **Engineering Mathematics** (the Observatory), **Digital Logic** (Lantern Town) and **General Aptitude** (the Bazaar), which is 15 marks in every paper.

**Quick revision** (`#revise`) has 716 formula cards for all twelve islands. You can flip them, fill the gap, race the clock, or see (and print) them all on one page. Cards you know rest for 1, 3, 7, 16 and then 35 days. Cards you miss come back sooner.

**Mock test** (`#mock`) is a full paper like the real one: 65 questions (10 aptitude, 55 computer science) in 3 hours, or a half paper in 90 minutes. It has a question panel, mark for review, an on-screen calculator, a review that shows where the time went, and GATE's marking: a wrong choose-one answer loses a third of its marks (two thirds for a 2-mark question), the others lose nothing. Questions you have not seen come first.

**Build a set** (`#drill`) mixes questions from any subjects by topic, kind and source (previous years only, for example), with or without a clock.

**Mistake book** (`#mistakes`) collects every question answered wrong, from lessons, exams and mock tests, and every right one the student says was a guess. Each comes back after 1, then 3, then 7 days. Three right in a row and it is beaten.

**I'm stuck** (or `H`) is for a question the student cannot answer. It opens three steps beside the question: the lesson pages that teach it, a clue, and the solution. The solution costs one of five hearts a day, or nothing once the student has worked on the question for a fair time. A question solved this way does not count as right. It goes into the mistake book and comes back the next day, and it counts once the student solves it alone. Three right in a row, or a question beaten in the mistake book, wins a heart back.

**The daily repair** (`#mistakes-fix`) brings the mistake book to life: ten mistakes a day, the ones worth most marks, keep the ship whole. Study days on which the book was skipped show on the ship: a patch after one, a leak after three (new treasure chests stay shut), and after five it leans to one side, and a repair is offered before a new topic. Nothing is ever locked or taken away, days without study do not count, trying is enough, and one repair makes everything good.

**Three jobs a day** hang on a board in the harbour and pay coins: the repair (25), five questions in exam wording and five from the weakest started topic (15 each). An answer counts wherever it is given, and trying is enough.

**The harbour** (`#harbour`) makes XP worth collecting for longer: sixteen ships up to 75,000 XP, a treasure chest every 500 XP, a shop where the coins buy sails, flags, hats and company for the map, and a cabinet with 24 finds from the history of computing. It is only for looks. XP is never spent.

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

## For whoever works on the code

- `CLAUDE.md`: where everything is, how to add a lesson, question, puzzle or card, and the traps
- `docs/ARCHITECTURE.md`: how the site is built, why, and what is weak about it
- `tests/`: `node tests/run.mjs` uses the whole site in a hidden Chrome and works the answers out again; `node tests/compare.mjs` shows what a change did to every page
- `tools/stamp.py`: run it after every change to a script or style. It gives each link in `index.html` a stamp, so that a visitor never runs an old file next to a new one. Installed once as a git hook, it runs by itself: `cp tools/pre-commit .git/hooks/pre-commit`

Two things that are not switched on by themselves:

- **Daily reminders**: follow `tools/reminders/README.md`
- **Flagged questions and "Did this help?" votes**: run the **Feedback tally** workflow in the Actions tab to see them counted, worst first. The pages of a workflow are public, so the notes that students write to a flag are left out there. They are in the Firebase console, or in a run on your own computer (`cd tools/feedback && node tally.mjs`). It needs the same `FIREBASE_SERVICE_ACCOUNT` secret as the reminders

Each year, the links and the year of the official GATE mock test go into `OM` at the top of `js/omock.js`.
