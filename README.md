# Gatecrash: GATE CSE 2027 study voyage

Open with: `python3 -m http.server 8747`

- `js/core.js`: saved progress, XP, study timer, sound, confetti, cloud sync
- `js/world.js`: the 11 subjects (official GATE 2027 topics, marks per year), map art, ships
- `js/lesson.js`: subject page, topic page, quiz engine, final exam, certificate
- `js/app.js`: top bar, home page, routing

Each island has three files:

- `<id>.js`: lessons, solved examples, questions (`GC.content.<id> = { topics, bossQs }`)
- `<id>-theme.js`: its scene, its boss and its wording (`GC.content.<id>.theme`)
- `<id>-play.js`: its toys (`GC.toys`) and puzzles (`GC.play`, which call `win()`)

Built so far: `pds` (the Stackyard) and `algo` (the Speedway).

To add a subject: write those three files, set `open: true` for it in `world.js`, add the scripts to `index.html`,
and put its colours in `style.css` under `[data-isle=<id>]`.

Keep question and topic ids unique across all subjects and never change them later: saved progress uses them.
New CSS class names must not clash with the ones already in `style.css`.
