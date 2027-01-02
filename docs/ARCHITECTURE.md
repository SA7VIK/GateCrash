# How Gatecrash is built, and what is weak about it

State: December 2026. Numbers are measured unless they are marked as an estimate.

## 1. What it has to do

- Teach the whole GATE CSE syllabus: 12 subjects, 103 topics, 2,781 questions, 103 puzzles, 716 revision cards, mock tests and real papers.
- Work on a phone and a laptop, by day and night, without internet once it was opened, and without an account.
- Cost nothing to run, and be looked after by one person. That rules out a server of our own.

## 2. The parts

```
 GitHub Pages (files only)                      visitor's browser
 ┌───────────────────────┐   first visit   ┌──────────────────────────────────────┐
 │ index.html            │ ──────────────> │ sw.js keeps a copy for offline use   │
 │ css/  12 files        │                 │                                      │
 │ js/   app, 37 files   │                 │ window.GC                            │
 │ js/subjects/  60      │                 │  content   lessons, questions        │
 │ js/cards/     4       │                 │  core.js   progress <─> localStorage │
 └───────────────────────┘                 │  ui.js     windows, keys, sound      │
                                           │  pages     island, lesson, desk, …   │
 GitHub Actions                            └──────────────┬───────────────────────┘
 ┌───────────────────────┐                                │ only when signed in
 │ reminders (switched   │        Firebase, free plan     v
 │   off until set up)   │ <───── progress/<uid>   one JSON text per person, private
 │ feedback tally        │ <───── feedback/<uid>   votes and flags, private
 └───────────────────────┘        crew/<uid>       one public line for the leaderboard
                                  reminders/<id>   one per device
```

**What happens when a question is answered.** `quiz.js` reads the answer, `GC.answer` in `core.js` changes the state and `GC.earn` looks for a new rank. `GC.save` writes the whole state to localStorage at once. When signed in, at most once a minute, it reads the online copy, joins both and writes the result, so two devices never wipe each other. XP is never stored; it is always worked out from what was done.

**Addresses.** Everything after `#`: `#os` an island, `#os-vm` a topic, `#os-boss` its exam. `route()` in `app.js` picks the page and draws it anew.

## 3. What was wrong, and what was done about it

| Flaw | Why it hurt | Now |
| --- | --- | --- |
| One style file of 4,712 selectors, grown layer over layer | In a walk through every page 951 selectors matched nothing, and 934 settings always lost against a later one. Every change risked another page | Out: the 223 selectors that nothing can produce any more and all settings that never decide anything. The other 728 stay, they are for rare moments. 320 KB became 285 KB, in 12 files by page |
| 95 scripts in one folder; `core.js` and `lesson.js` each held several unrelated things | Nobody could tell content from program | Content in `js/subjects/<id>/` and `js/cards/`, the program in `js/`, the two big scripts split by task |
| Names on `GC` can be missing or set twice without an error | A lost name only shows when somebody opens that page | `tests/names.mjs` finds missing, double and unused names in 2 seconds |
| 11 of the 12 programs that check the answers had stopped running, and nobody noticed | A wrong answer key could have gone online | Moved into the project, repaired, part of the tests |
| No way to prove that a clean-up changed nothing | So nobody cleaned up | `tests/compare.mjs` compares every element of about 680 pages, 1,340 more with `--deep`, and with `--moments` what comes after papers and sets, the empty site and every island untouched and cleared. The first clean-up was compared without those moments and lost some colours in them; `tests/run.mjs moments` now also checks that every word there can be read |
| The vote counter did not know the questions of sets 2 and 3 | 824 questions showed up as bare codes | It reads the same list as the site |

## 4. Decisions and their price

| Decision | What it gives | What it costs |
| --- | --- | --- |
| Plain scripts, no build | Edit, push, done. Nothing to update or to break | Shared names, load order matters, no minifying |
| Three kinds of question sets: simple words, more practice, exam wording | Learning needs simple words, but the exam has long, formal ones. Measured in two official papers: 43 to 47 words for a question, against 25 in ours, and 11 to 24 questions with several right options in a paper, against 4 or 5 in our old mock test | Every exam-level question needs a solution, a version in plain words and a check by a program |
| Lessons and questions are loaded on the first visit, puzzles and reasons when a subject opens | Every page opens at once, search and XP know all questions | About 1.05 MB compressed before the first use, and a puzzle on a slow line can be a moment late |
| The offline helper fetches the rest in the background | Everything works without internet, also what nobody has opened | The first visit still moves 1.3 MB in all, only not before the page is ready |
| The whole progress as one JSON text | One write per save, merging in one place, no migrations | Each save sends all of it: 228 KB at the very most (every question answered, a year of daily use) |
| Merging in the browser | No server | The rules can check shape and size, not whether the XP was earned: a determined student can cheat on the leaderboard |
| Chests, coins and XP are worked out, not saved: only the number of opened chests and the list of bought things are | They cannot drift, and two devices agree without a server | The contents of a chest and the prices must not change later, or somebody's purse changes with them |
| Ten mistakes a day, and a ship that shows skipped study days | In a simulation (40 new questions a day, 70 % right at the first try, 80 % when they come back) about 60 mistakes are due every day and 180 after a week away. Damage by number would sink the most diligent. Ten are possible, trying is enough, days off do not count | The rest of the book is not repeated by itself. The ten are the ones worth most marks |
| Pages drawn as text (`innerHTML`) | Short code, fast | Every text from a person must go through `GC.esc` or be set as text |
| Each laptop page fits one window | Calm, no scrolling | Needs many special cases by window size, hence `tests/run.mjs fit` |

## 5. How far it carries

- **Visitors without an account**: as many as GitHub Pages serves. Nothing depends on their number.
- **Signed-in students** (estimate): a busy minute is one read and two writes. With a free plan of about 20,000 writes a day that is some 160 hours of study a day, for example 80 students for two hours each. Check the current limits before relying on it. The first thing to do then is to send the leaderboard line every five minutes instead of every minute, which saves about 40 % of the writes.
- **Leaderboard**: 50 lines per race, fetched at most every five minutes, plus a count. Its cost does not grow with the number of people.
- **Size of a save**: the rules allow 400,000 characters. The largest possible today is 228,000, and `days` grows by about 11,000 a year.
- **When something fails**: without internet everything works and is sent later. When Firebase is down the site goes on in this browser. A write that fails is tried again with the next change.

## 6. Still weak

1. **Weight of the first visit.** Measured on a slow phone line (1.6 Mbit/s) the map is ready after 6.4 s; before the puzzles and reasons were taken out it was 7.8 s. What is left is mostly lessons (470 KB) and question sets (155 KB, and 77 KB in exam wording; their solutions come later, with the reasons). The search, the XP and the mock test need the questions, so the next step would be to split each lesson file into questions and pages.
2. **Widths.** The styles ask for the window in 46 different ways, among them 620, 700, 900, 999, 1000, 1099 and 1100 px. Two would be enough for most of them. Worth doing file by file whenever a page is touched anyway.
3. **`pages.css`** still holds the first form of pages that later files change again. New rules belong into the file of the page.
4. **Two kinds of online copy.** `core.js` can still talk to Claude's own storage (`GC.initCloud`), from the time when the site ran there. It does nothing on GitHub Pages.
5. **Sets 2 and 3.** Their answers were worked out by programs when they were written, but most of those programs are not in `tests/answers/`. The checks print the numbers they do not work out again.
6. **Tests run by hand.** A GitHub Action that runs `tests/run.mjs` on every push would catch what is forgotten.

## 7. When to think again

- More than about 80 students a day with an account: fewer writes first, then a paid plan with a spending limit.
- A second person who writes code: real modules (`import`) instead of `GC`, one subject at a time.
- A leaderboard with something to win: the XP would have to be worked out on a server.
