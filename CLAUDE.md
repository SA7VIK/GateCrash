# Working on Gatecrash

A GATE CSE study site built as a sea map with twelve islands. Plain files, no build step, no packages. Pushing to `main` puts it online in about a minute.
What it does and how to set it up: `README.md`. Why it is built this way, and its weak spots: `docs/ARCHITECTURE.md`.

## Before every commit

```
python3 tools/stamp.py       # after any change to a script or style: new version stamps in index.html
node tests/run.mjs           # everything, about three minutes (the rare moments take longest). One part: node tests/run.mjs questions keys
node tests/compare.mjs       # after a clean-up: every page must look the same as in the last commit (or: compare.mjs origin/main)
node tests/compare.mjs --deep --only=dm-    # also every lesson page, only states whose name holds "dm-"
node tests/compare.mjs --moments            # also results, empty pages, untouched and cleared islands. Always after taking styles out
```

Tests need Node 22 and any Chrome. They use their own empty browser profile and never touch anybody's progress.
Read the staged diff for names, email addresses and paths of your own computer: the repository is public. No key or password goes into it; the four Firebase values in `js/config.js` are public by design.

## Where things are

All scripts share one object, `window.GC`. They are loaded in the order of `index.html`; each one is wrapped in `{ }` and takes what it needs with `const { $, fig } = GC`.

| Place | What |
| --- | --- |
| `js/core.js` | saved progress (`GC.state()`), XP, time, mistake book, merging and saving online. Draws nothing |
| `js/ui.js` | sound, confetti, messages, windows (`GC.dialog`), keys, puzzle rounds (`GC.rounds`), the frame of a question (`qz…`) |
| `js/later.js`, `js/kit.js` | fetching a subject's puzzles and reasons when they are needed (`GC.ready`, `GC.start`, `GC.withWhy`); what all toys and puzzles share |
| `js/config.js` | everything that changes with the exam year, sign-in, giving |
| `js/world.js` | the twelve subjects, their topics and marks per year, the map |
| `js/boats.js` | the sixteen ships, one per rank (`GC.ranks` in `core.js`), and the sails, flags and figures they can wear |
| `js/treasure.js`, `js/harbour.js` | a chest every 500 XP, coins, the 24 finds; the harbour (`#harbour`) with its shop, hats and what floats on the map |
| `js/jobs.js` | the three daily jobs for coins, their board in the harbour and the rounds of the two that are not the repair (`#job-exam`, `#job-weak`) |
| `js/repair.js` | the daily repair: ten mistakes a day, how worn the ship is, the stop before a new topic. The drawings of patch, leak and shine are in `boats.js` |
| `js/subjects/<id>/` | `lessons.js` (pages, examples, set 1, exam questions), `sets.js` (extra pages, set 2), `hall.js` (set 3: exam wording), `scene.js` (the drawing), `puzzles.js` (toys and puzzles), `why.js` (why each wrong option is wrong, and the solutions of set 3) |
| `js/tables.js` | the data of questions as the exam prints them: tables, relations, code line by line, systems of equations |
| `js/pictures.js` | the drawings of questions that need one: graphs, circuits, pipelines, networks, flow graphs, number formats, charts |
| `js/cards/` | revision cards, and their full questions with reasons |
| `js/island.js`, `lesson.js`, `quiz.js`, `boss.js` | the page of an island, of a topic, a list of questions, the final exam |
| `js/beasts.js` | the twelve creatures of the island exams: `GC.beast(id, 'hidden' / 'wild' / 'tame')` |
| `js/practice.js`, `drill.js`, `plan.js`, `mock.js`, `pyq.js`, `omock.js`, `review.js` | the desk, build a set, mistake book and study next, mock test, real papers, this year's official mock, the analysis after a paper |
| `js/revise.js`, `voyage.js`, `planner.js`, `crew.js`, `board.js`, `trophy.js` | revision, countdown, daily plan, mastery trials, leaderboard, prizes |
| `js/stuck.js`, `clue.js`, `exam.js`, `feedback.js` | help for a question, its clues, "What GATE asks here", "Did this help?" and the flag on a question |
| `js/account.js`, `backup.js`, `remind.js`, `install.js`, `sw.js` | sign-in and leaderboard data, copy as a file, reminders, installing, offline use |
| `js/app.js`, `menu.js`, `find.js`, `lamp.js`, `theme.js` | top bar, home, progress, addresses; profile menu; search; giving; night colours |

Ids: `pds algo coa os cn db cd toc dm em dl ga`. Topic `os-vm`, question `os-vm3`, page address `#os-vm`.

Styles are read in this order, and a later file wins over an earlier one: `base` `scenes` `cards` `night` `pages` `desk` `solution` `island` `practice` `revise` `progress` `harbour` `repair` `header` `home` `lamp`. Each starts with a line that says what it holds. Put a rule into the file of its page.

## Recipes

- **Lesson page**: `{ h, b, fig }`, or `toy` instead of `fig`, or `film: { h, alt, s: [[drawing, words], …] }`. A new page needs a short name `n` (`n: 'n2'`), unique in its topic, so that the read marks of older pages stay right.
- **Question**: `q(id, type, marks, level, text, options, answer, explanation, year)`, type `mcq`, `msq` or `nat`. Work the answer out with a program and add it to `tests/answers/<id>.cjs`.
- **Picture of a question**: one line in `js/pictures.js`, only if the student would have to draw it first or the real exam had a drawing. None where drawing it is the task, or where the words are enough, and it never shows more than the words say. `net` takes points and edges (`'A>B 3, B-C 2'`), `machine` the states and arrows of an automaton. `node tests/run.mjs pictures` compares both with the words, the table or the δ list. A worked example is `toc-fa:w1`, counted from 0. A table that the real exam gave stays a table. `{ now: … }` puts it in place of a long list, `{ cut: 'from ⋯ to', now: … }` in place of these words. Helpers for more kinds: `stages` (pipeline), `road` (machines along a cable), `fields` (bits of a format), `flow` and `fork` (flow graphs), `ent` (ER), `MUX`, `carry`, `bars`, `lines`, `pie`. Lines outside a shape are `currentColor`, for the night.
- **Data of a question**: three things with two numbers each, a list of probabilities, the rows of a relation, a program or a log never stay in a sentence. Write the full sentence in the file of the subject, and in `js/tables.js` which part of it makes room: `id: ['first words ⋯ last words', 'new words ¤', tab('Item|Weight|Value / 1|5 kg|50')]`. `tests/answers/tables.cjs` compares every number with the sentence, and finds lists of pairs that are still in one. The style is `.q .facts` in `css/base.css`.
- **A question stands alone.** Never “the same map” or “the same file” of the question before: in a mixed set that one is missing.
- **Practice sets**: set 1 (`qs`, simple words) teaches and clears a topic. Set 2 is `GC.sets({ topic: [[…], […]] })` in `sets.js`. Set 3 is worded like the real exam: `GC.hall({ topic: [[short id, type, marks, words, options, right ones]] })` in `hall.js`, for a number `[id, 'nat', marks, words, answer, tolerance]`. Its solution comes later, at the end of `why.js`: `GC.solve({ id: [how to work it out, the question in plain words, reasons] })`. The plain words are also the clue, so they must not give the answer away.
- **Longer solution** of a question outside set 3: `tools/solutions/`. Three to five steps, one line to remember, and a drawing or table only where it helps. Then `node tools/solutions/build.cjs` and the stamp. Until that file is loaded the short `e` of the question stands, and the clue still comes from `e`. Never copied from other sites: GATE Overflow and the coaching institutes forbid it.
- **The exam way** of a solution: `tools/solutions/exam/<subject>.cjs`. One rule from the list at the top (name, formula, what the letters mean), then the numbers line by line, one thought each, the answer in `**…**`. Short, as you would write it in the exam hall. `node tests/answers/ways.cjs dl` works every line out again. The longer solution stays, folded under “Why it works”. A true minus is `−`, a pattern of bits has `-`.
- **A solved question** is a sheet with two sides (`.turned`, `.sol`; `GC.qSolved` and `GC.qMini` in `js/review.js`, `css/solution.css`): the solution large at the left, the question small at the right, the switch in the line of the marks. S turns it.
- **Exam wording**: formal, long, complete ("Let … denote", "Which of the following statements is/are TRUE?"), two or more ideas, a trap that a careless reader falls into. A third or more with several right options, sometimes one, sometimes all four. Own questions only, never copied. Each one is worked out again in `tests/answers/<id>-hall.cjs`, or named there under `argued` if only an argument can settle it.
- **Original wording**: a previous-year question gets the button “See the original wording” when `from` of its paper in `js/pyq-keys.js` names it (`question id:number in the paper`). The text itself is cut out of the student's own copy of the official PDF, never stored in the repository. The papers are © of the GATE institutes: never put them into the repository. `GC.paperBox` takes in all files at once and recognises them. `at` holds the places of the questions in the scan of 2021, which has no text.
- **Ship**: one entry in `SHIPS` (`js/boats.js`) and one rank in `core.js`. The cloth is written as `{a}`, `{a2}`, `{b}` instead of a colour, so that every sail of the shop fits. White sails need a dark ground. A long rank name must fit the header on every width: `node tests/run.mjs bar`.
- **Header**: all of it in `css/header.css`, drawn by `GC.hud` in `js/app.js`. 64 px high (56 on phones), because every page counts on that. The porthole with the student's own ship is its one loud part; keep the rest quiet, and nothing in it moves by itself. `fitBar` looks what fits: first “of 24,000” goes, then the long porthole becomes a round one.
- **Something for the shop**: a drawing in `GC.cloths`, `GC.flags`, `GC.figures` (`boats.js`), `GC.hats` or `GC.seaArt` (`harbour.js`) and, with the same name and in the same order, a line in `GC.shop`. A piece for the sea also needs a place in each of the three layouts in `world.js`. Prices together stay below what 174 chests hold (about 10,400 coins). Only for looks: nothing in the shop may help with studying, and XP is never spent.
- **The daily repair**: counts for the mistake book come from `GC.mend()` (ten at most), never from `GC.missDue()`, which can be hundreds. Damage may delay something, but never take XP away and never lock a topic. New ways of answering must end in `GC.missAdd` or `missStep`, or the try does not count, and must call `GC.jobTried(id)` for the daily jobs.
- **A find**: two for each subject, a true story, checked before it is written. Which chest holds it: `AT` in `treasure.js`. What lies in a chest never changes afterwards, because only the number of opened chests is saved.
- **Mock test**: `MIX` in `js/mock.js` holds the share of each kind of question, counted in the official keys. Warm-ups never come.
- **Puzzle**: `GC.play.name = (el, win) => GC.rounds(el, 3, win, (round, done) => …)`. It draws no Next button of its own. Puzzles stay optional.
- **A deck of revision cards** (`#revise-os`): the table in `css/revise.css`, from `.rt` on. A card goes to the pile on the side of its button and its arrow key: once more at the left, known at the right.
- **A flag on a question** (`js/feedback.js`): the pennant in the line of the marks, `GC.flagBtn(q, full)`. It stays the last thing in that line, and it never shows while an exam is running. Saved as `s.fb['flag:' + id]` = `reasons|minutes|note`; a flag that was taken down keeps its time, so that it stays down on every device. When the student pastes the copied list, work through it question by question: check the answer with a program first, then the words.
- **Revision card**: a formula or a rule that questions need, no odd fact. One line in `js/cards/decks-*.js`: id, question, formula, memory hook, three wrong pieces. The part in «…» gets hidden, `^{ }` raises, `_{ }` lowers, `%{top//bottom}` is a fraction. The same id in `js/cards/questions.js` holds the full question and the reason.
- **Island scene**: `scene(L)` draws one `<li><a>` per topic with its title in `.ttl` inside a frame; `ground` is the strip at the foot; `after(app)` moves its things. `GC.runner` sends the doodle to the topic you point at, `GC.fitTitles` makes a long title smaller. The ship at the title (`.yd-back`) leads back to the sea; it must not make the title row higher. A new kind of frame must be added to `FRAME` in `js/island.js`.
- **Build a set**: `js/drill.js`. The crate shows one paper per question (`GC.setSlips`), in the colours of the subjects (`GC.cardCol`). Subjects and topics take turns in the same place, so that nothing below them moves.
- **Creature of an exam**: one entry in `js/beasts.js`, in a space of 200 x 220: what is behind the eyes, the eyes, what is before them, what hangs over the torn edge. Cute, never scary: large pupils, red cheeks, a small mouth. The box gives it about half its width, so thick lines and few things. `node tests/run.mjs creatures` checks that it is large enough and leaves the words alone.
- **New script or style**: a line in `index.html` without `?v=`, then `tools/stamp.py`. A `puzzles.js` or `why.js` goes into the list of `<link rel="later">` instead: it is fetched when its subject opens. Offline use and the tests read the list from there.
- **Moved files**: raise the number in `KEEP` in `sw.js`, so that old copies are thrown away.

## Traps

- **Safari is not Chrome, and the site is used in Safari.** It lays out a `<legend>` in a grid in its own way, and the whole of Build a set once stood in one narrow column there while every test passed. Name a group with a `<p>` and `role="group"`. After a new layout: `osascript -l JavaScript tests/safari.js <address> 1250 745 out.png` takes a picture with Safari's engine.
- **A paper in progress ends with `GC.endRun(key)`**, never with `delete`: the online copy still has it and would bring it back.
- **Names on `GC` collide without a word.** Two scripts once both set `GC.net`, and the later one won. `node tests/names.mjs` finds names that are missing, set twice or never used; it is part of every full test run.
- **Puzzles and reasons may not be there yet.** Start a toy with `GC.start(id, 'toys', name, el)`, never with `GC.toys[name]`, and write words that need `GC.notes` inside `GC.withWhy(q, () => …)`. Lessons, sets and scenes must not use anything a `puzzles.js` defines.
- **`GC.dlFx`, `GC.osData` and the like look unused.** The answer checks need them.
- **A style that decides nothing today may decide in a moment you did not look at.** A clean-up once took out the white words of the exam bar and the dark windows of an untouched hotel. Compare with `--moments` before you take one out.
- **Class names are shared by the whole site.** Look for a new one in `css/` and `js/` first; short ones such as `.x` or `.on` are taken.
- **Some class names are put together while the page runs** (`px-${…}`, `st-${…}`, `dk-${…}`). A search for the whole name does not find them.
- **Ids of topics, questions and cards never change.** Saved progress hangs on them.
- **`js/theme.js` owns `data-dusk` and `data-os`** and removes them again. The files with `data-night` in `index.html` get night colours by themselves; the others write their own with `html[data-theme=dark]`.
- **On a laptop the page never scrolls** on Home's windows, the islands, Practice, Revise, Progress and in questions. Only a part with `.rolls` or `.dk-roll` does. The body cuts off what is too big, so look, or run `tests/run.mjs fit`.
- **Widths that count**: up to 700 px is a phone (`GC.phone()`), from 1000 px the desk with two columns. Use these two before inventing another.
- **The text font Mukta has an empty ¬.** A font list that names it needs `Not` before it (`css/base.css`), or logic questions lose their “not” while the other font is loading. `node tests/run.mjs signs` draws every sign of every question.
- **Sound** can be stopped by the browser at any time. Play it only through `GC.sfx`.
- **Nicknames come from strangers.** Set them as text, never as HTML.

## Taste

Sea, ships and paper; lively, never crowded. Yellow with a thicker border is chosen, red is wrong and nothing else is red. Buttons stay where they are in every state. Simple English. No lesson page for its own sake, only for a real gap in the syllabus. Nothing copied from other courses.
