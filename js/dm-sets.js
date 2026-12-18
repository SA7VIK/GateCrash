/* Discrete Mathematics: a page for the one syllabus idea that had none (countable and uncountable sets),
   and two more question sets per topic. Set 2 asks new kinds of questions on the same ideas.
   Set 3 is GATE-style: a small story first, and the idea to use is only hinted.
   Every answer was computed by a program: truth tables, brute force over relations, orders, colourings and matchings, and counting. */
{
const { C, T, fig, arr } = GC, { up, lo } = GC.dmKit;
const P = GC.content.dm.topics, topic = id => P.find(t => t.id === id);
const page = (id, after, card) => { const t = topic(id), i = t.cards.findIndex(c => c.h === after); t.cards.splice(i < 0 ? t.cards.length : i + 1, 0, card); };
const q = (id, t, m, d, text, o, a, e, y) => ({ id: 'dm-' + id, t, m, d, q: text, o, a, e, y });
const say = (x, y, t, o) => T(x, y, t, { s: 16, w: 600, ...o });
const Z = n => lo('ℤ', n);

/* ------------------------------------------------------------------ new page */
const walk = [[1, 1], [1, 2], [2, 1], [3, 1], [2, 2], [1, 3], [1, 4], [2, 3], [3, 2], [4, 1]], at = ([a, b]) => [40 + (b - 1) * 62, 30 + (a - 1) * 44];
page('dm-set', 'Repairing a relation: closures', { n: 'c1', h: 'Endless, but can you count it?',
  b: `<p>An endless set is <b>countable</b> if you can put all its elements in one list: a first, a second, a third, … so that each element gets its place after some time. In other words: there is a bijection with ℕ.</p><ul><li><b>Countable</b>: ℕ, all whole numbers ℤ (0, 1, −1, 2, −2, …), all pairs of numbers (walk along the diagonals), all fractions, all finite words over an alphabet, all finite subsets of ℕ, all programs.</li><li><b>Not countable</b>: the real numbers, even those between 0 and 1. All subsets of ℕ. All endless 0-1 rows, which is the same as all functions from ℕ to { 0, 1 }. All languages over an alphabet.</li></ul><p>Why can the endless 0-1 rows not be listed? Suppose someone gives you a list. Build a new row: its first bit differs from row 1, its second bit from row 2, and so on. This row is in no place of the list. This is the <b>diagonal trick</b>.</p><p>Countably many countable sets together are still countable. Finite pieces (words, programs, finite subsets) are countable. Endless choices (rows, subsets, real numbers) are not.</p><p class="key">There are only countably many programs, but uncountably many languages. So most languages have no program at all.</p>`,
  fig: fig(440, 230, 'All pairs of numbers in a grid, listed by walking along the diagonals: (1,1), (1,2), (2,1), (3,1), (2,2), …', `${walk.slice(1).map((p, i) => { const [x1, y1] = at(walk[i]), [x2, y2] = at(p); return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${C.red}" stroke-width="2" opacity=".6"/>`; }).join('')}${[1, 2, 3, 4].map(a => [1, 2, 3, 4].map(b => { const [x, y] = at([a, b]); const i = walk.findIndex(p => p[0] === a && p[1] === b); return `<circle cx="${x}" cy="${y}" r="17" fill="${i < 0 ? '#fff' : C.yel}" stroke="${C.navy}" stroke-width="2"/>${T(x, y + 5, i < 0 ? '' : i + 1, { s: 14 })}`; }).join('')).join('')}${say(330, 60, 'row a, column b')}${say(330, 84, 'is the pair (a, b)')}${say(330, 130, 'walk the diagonals:')}${say(330, 154, 'every pair gets')}${say(330, 178, 'its number')}${say(140, 218, '… and so on, forever')}`) });
topic('dm-set').worked.push({ q: 'Which of these sets are countable? (a) all C programs, (b) all languages over { 0, 1 }, (c) all pairs of integers, ℤ × ℤ.',
  steps: ['(a) A program is a finite word. List them by length, and inside one length like a dictionary: countable.', '(b) A language is any subset of the endless set of words. Subsets of an endless countable set: the diagonal trick shows they cannot be listed.', '(c) List ℤ as 0, 1, −1, 2, −2, …, then walk the diagonals of the grid of pairs: countable.'], ans: '(a) and (c) are countable, (b) is not.' });

/* ------------------------------------------------------------------ question sets */
const S2 = { h: 'Set 2', sub: 'More practice', note: 'New kinds of questions on the same ideas. They do not change whether the topic is cleared, but each right answer earns XP and a wrong one goes to your mistake book.' };
const S3 = { h: 'Set 3', sub: 'GATE-style stories', note: 'Longer questions, the way GATE writes them: a small story, and you must first see which idea it is really about. Read slowly and find what is being asked.' };
const SETS = {
'dm-prop': [
  [q('pr-m1', 'mcq', 1, 'easy', 'Which one is the contrapositive of p → q, and so means the same?', ['¬q → ¬p', 'q → p', '¬p → ¬q', 'p ∧ ¬q'], 0, 'Turn it round and negate both: ¬q → ¬p. The other two arrows are the converse and the inverse, and they mean something else.'),
   q('pr-m2', 'nat', 1, 'easy', 'In how many of the 8 rows is (p → q) ∧ (q → r) true?', 0, 4, 'Both arrows hold when the true letters form a top part of the chain p, q, r: FFF, FFT, FTT, TTT. 4 rows.'),
   q('pr-m3', 'mcq', 1, 'easy', 'What is p → (p ∧ q)?', ['Contingent', 'A tautology', 'A contradiction', 'The same as q'], 0, 'With p true and q false it is false. With p false it is true. So it is sometimes true, sometimes false. Its partner (p ∧ q) → p is a tautology.'),
   q('pr-m4', 'mcq', 1, 'hard', '“You may enter only if you have a ticket.” e: you enter, t: you have a ticket. Which formula?', ['e → t', 't → e', 'e ↔ t', 't ∧ e'], 0, '“p only if q” means p → q: entering needs a ticket. A ticket alone does not force you to enter.')],
  [q('pr-g1', 'mcq', 1, 'easy', '<p>A detective knows: “If the butler did it, the knife is bloody.” The lab says the knife is clean.</p><p>What follows?</p>', ['The butler did not do it', 'The butler did it', 'Nothing about the butler', 'Someone else did it'], 0, 'p → q and ¬q give ¬p (modus tollens). Who did it instead does not follow.'),
   q('pr-g2', 'nat', 2, 'hard', '<p>A safe has three sensors p, q, r. The alarm rings when exactly one sensor fires, or when all three fire.</p><p>In how many of the 8 cases does it ring?</p>', 0, 4, 'Exactly one: 3 cases. All three: 1 case. This is p ⊕ q ⊕ r, true when an odd number is true: 4.'),
   q('pr-g3', 'msq', 2, 'hard', '<p>Asha says: “If I study, I pass. If I pass, I party.” Later you learn that she did not party.</p><p>What follows for sure? Choose all that apply.</p>', ['She did not pass', 'She did not study', 'If she studies, she parties', 'If she parties, she studied'], [0, 1, 2], 'No party, so no pass, so no study. The chain gives study → party. The last one is the converse, and it does not follow.'),
   q('pr-g4', 'mcq', 1, 'hard', '<p>Ravi says: “It is not true that I am tired and hungry.” And he is tired.</p><p>What do you know?</p>', ['He is not hungry', 'He is hungry', 'Nothing about hunger', 'He is lying'], 0, '¬(t ∧ h) = ¬t ∨ ¬h. With t true, ¬h must hold.')],
],
'dm-pred': [
  [q('pd-m1', 'mcq', 1, 'easy', '“Some cats are black.” Which formula is right?', ['∃x (Cat(x) ∧ Black(x))', '∃x (Cat(x) → Black(x))', '∀x (Cat(x) ∧ Black(x))', '∀x (Cat(x) → Black(x))'], 0, '“Some” goes with “and”. With an arrow, anything that is not a cat would make it true.'),
   q('pd-m2', 'mcq', 1, 'easy', 'What is the opposite of ∀x ∃y P(x, y)?', ['∃x ∀y ¬P(x, y)', '∀x ∃y ¬P(x, y)', '∃x ∃y ¬P(x, y)', '¬∃x ∀y P(x, y)'], 0, 'Each sign the “not” passes turns over: ∀ becomes ∃, ∃ becomes ∀.'),
   q('pd-m3', 'mcq', 2, 'hard', 'The world is { 1, 2, 3 }. A: ∀x ∃y (x &lt; y). B: ∃y ∀x (x ≤ y). Which are true?', ['Only B', 'Only A', 'Both', 'Neither'], 0, 'A fails for x = 3: nothing is bigger. B is true with y = 3.'),
   q('pd-m4', 'mcq', 1, 'hard', '“Only students can vote.” Which formula is right?', ['∀x (Vote(x) → Student(x))', '∀x (Student(x) → Vote(x))', '∃x (Student(x) ∧ Vote(x))', '∀x (Student(x) ∧ Vote(x))'], 0, '“Only students” means: whoever votes is a student. Not every student must vote.')],
  [q('pd-g1', 'mcq', 2, 'hard', '<p>A club has two members, A and B. A loves B and B loves A, and nobody loves himself.</p><p>Which sentences are true? I: ∀x ∃y L(x, y). II: ∃y ∀x L(x, y).</p>', ['Only I', 'Only II', 'Both', 'Neither'], 0, 'I: everybody loves somebody, yes. II: someone is loved by everybody, including himself: no.'),
   q('pd-g2', 'mcq', 2, 'hard', '<p>The headmaster announces: “No student failed every exam.” F(s, e): s failed e.</p><p>Which formula says the same?</p>', ['∀s ∃e ¬F(s, e)', '∃s ∀e ¬F(s, e)', '∀s ∀e ¬F(s, e)', '¬∀s ∃e F(s, e)'], 0, '¬∃s ∀e F(s, e). Move the “not” inside: ∀s ∃e ¬F(s, e). Every student passed at least one exam.'),
   q('pd-g3', 'nat', 2, 'hard', '<p>The world is { 1, 2, 3, 4 }, and E(x) means: x is even. A student tests E(x) → ∃y (y &gt; x ∧ E(y)) for each x.</p><p>For how many x is it false?</p>', 0, 1, 'It is false only when x is even and no even number lies above it. That happens for x = 4 only.'),
   q('pd-g4', 'mcq', 2, 'hard', '<p>Teacher 1: “Some student is tall and fast, so some student is tall and some student is fast.” Teacher 2: “Some student is tall and some student is fast, so some student is tall and fast.”</p><p>Who reasons correctly?</p>', ['Only teacher 1', 'Only teacher 2', 'Both', 'Neither'], 0, '∃x (P ∧ Q) → ∃x P ∧ ∃x Q is valid. The way back fails: the tall one and the fast one may be different students.')],
],
'dm-set': [
  [q('st-m1', 'nat', 1, 'easy', '|A| = 10, |B| = 15 and |A ∩ B| = 4. What is |A ∪ B|?', 0, 21, '10 + 15 − 4 = 21. The common ones were counted twice.'),
   q('st-m2', 'nat', 1, 'easy', 'How many one-to-one functions are there from a set with 3 elements to a set with 5 elements?', 0, 60, '5 · 4 · 3 = 60.'),
   q('st-m3', 'nat', 2, 'hard', 'How many relations on { 1, 2, 3 } are reflexive and symmetric?', 0, 8, 'The 3 diagonal fields must be in. The other 6 fields come in 3 mirror pairs, each in or out together: 2³ = 8.'),
   q('st-m4', 'mcq', 2, 'hard', 'R = { (1,1), (2,2), (3,3), (1,2) } on { 1, 2, 3 }. What is R?', ['A partial order', 'An equivalence relation', 'Both', 'Neither'], 0, 'Reflexive, antisymmetric and transitive: a partial order. It is not symmetric, because (2, 1) is missing.')],
  [q('st-g1', 'nat', 2, 'hard', '<p>5 students go into 3 rooms, and no room may stay empty.</p><p>In how many ways?</p>', 0, 150, 'Onto functions from 5 to 3: 3⁵ − 3 · 2⁵ + 3 · 1⁵ = 243 − 96 + 3 = 150.'),
   q('st-g2', 'msq', 2, 'hard', '<p>A librarian wants to put each kind of thing into one endless numbered list.</p><p>For which sets is that possible? Choose all that apply.</p>', ['All Python programs', 'All real numbers between 0 and 1', 'All pairs of whole numbers', 'All subsets of ℕ'], [0, 2], 'Programs are finite words, and pairs can be walked along the diagonals: countable. The real numbers and the subsets of ℕ are not: the diagonal trick.'),
   q('st-g3', 'nat', 1, 'easy', '<p>On a 4-hour clock, the numbers 1 to 12 are grouped: a and b belong together if they show the same time, that is a mod 4 = b mod 4.</p><p>How many groups are there?</p>', 0, 4, 'An equivalence relation. One class for each rest: 0, 1, 2, 3.'),
   q('st-g4', 'nat', 2, 'hard', '<p>Flights go 1 → 2, 2 → 3 and 3 → 4. An app adds a direct flight a → b whenever you can get from a to b with changes.</p><p>How many flights are there then?</p>', 0, 6, 'The transitive closure: 1→2, 1→3, 1→4, 2→3, 2→4, 3→4.')],
],
'dm-pos': [
  [q('po-m1', 'nat', 1, 'easy', 'How many lines does the Hasse picture of the divisors of 18 have, with “divides”?', 0, 7, 'Divisors 1, 2, 3, 6, 9, 18. Lines: 1–2, 1–3, 2–6, 3–6, 3–9, 6–18, 9–18.'),
   q('po-m2', 'nat', 1, 'easy', 'In the lattice of divisors of 72 with “divides”, what is the meet of 18 and 24?', 0, 6, 'The meet is the largest common divisor: gcd(18, 24) = 6.'),
   q('po-m3', 'mcq', 1, 'hard', 'Which of these, with “divides”, is not a lattice?', ['{ 1, 2, 3 }', '{ 1, 2, 3, 6 }', '{ 1, 2, 4, 8 }', 'All divisors of 30'], 0, '2 and 3 have no common element above them in { 1, 2, 3 }. Adding 6 repairs it.'),
   q('po-m4', 'nat', 2, 'hard', 'How many elements does the longest chain in the divisors of 72 have?', 0, 6, '72 = 2³ · 3². Add one prime at a time: 1, 2, 4, 8, 24, 72. 3 + 2 steps, so 6 elements.')],
  [q('po-g1', 'nat', 2, 'hard', '<p>Five jobs a, b, c, d, e. a must come before b and c. b must come before d, and c before e.</p><p>In how many orders can they all be done one after the other?</p>', 0, 6, 'a is first. Then b, c, d, e with b before d and c before e: 4! / (2 · 2) = 6.'),
   q('po-g2', 'nat', 1, 'easy', '<p>{ 2, 3, 4, 6, 8, 12, 18 } is ordered by “divides”.</p><p>How many maximal elements are there?</p>', 0, 3, '8, 12 and 18 divide nothing else in the set. There is no greatest element.'),
   q('po-g3', 'nat', 1, 'easy', '<p>In the divisors of 30, every element has a partner: their meet is 1 and their join is 30.</p><p>What is the partner of 6?</p>', 0, 5, 'gcd(6, 5) = 1 and lcm(6, 5) = 30.'),
   q('po-g4', 'mcq', 2, 'hard', '<p>A student checks the divisors of 24 with “divides”.</p><p>What does she find?</p>', ['Distributive, but not complemented', 'Complemented, but not distributive', 'Both: a Boolean lattice', 'Neither'], 0, 'Every divisor lattice is distributive. But 2 has no partner: a number c with gcd(2, c) = 1 must be 1 or 3, and their lcm with 2 is never 24.')],
],
'dm-grp': [
  [q('gp-m1', 'nat', 1, 'easy', `What is the order of 6 in ${Z(15)}?`, 0, 5, '15 / gcd(15, 6) = 15 / 3 = 5. Indeed 6 · 5 = 30 = 0.'),
   q('gp-m2', 'nat', 1, 'easy', `How many generators has ${Z(20)}?`, 0, 8, 'The k with gcd(k, 20) = 1: 1, 3, 7, 9, 11, 13, 17, 19.'),
   q('gp-m3', 'nat', 1, 'easy', 'In { 1, …, 6 } with multiplication modulo 7, what is the inverse of 3?', 0, 5, '3 · 5 = 15 = 1 modulo 7.'),
   q('gp-m4', 'mcq', 1, 'easy', 'Which one is a group?', ['ℤ with +', 'ℕ = { 0, 1, 2, … } with +', 'ℤ with ×', '{ 0, 1 } with × modulo 2'], 0, 'In ℕ nobody has a negative. In ℤ with × only 1 and −1 have an inverse. 0 has no inverse in the last one.')],
  [q('gp-g1', 'nat', 2, 'hard', `<p>A clock has 12 hours. The hand jumps k hours each time and must come back to 12 after exactly 4 jumps, not earlier.</p><p>For how many k from 0 to 11 is this true?</p>`, 0, 2, `k must have order 4 in ${Z(12)}: 12 / gcd(12, k) = 4, so gcd = 3. k = 3 or 9.`),
   q('gp-g2', 'nat', 2, 'hard', '<p>{ 1, 2, 4, 5, 7, 8 } with multiplication modulo 9 is a group of 6 elements. It turns out to be cyclic.</p><p>How many of its elements generate it?</p>', 0, 2, 'A cyclic group of 6 has φ(6) = 2 generators. Here they are 2 and 5: the powers of 2 are 2, 4, 8, 7, 5, 1.'),
   q('gp-g3', 'mcq', 2, 'hard', '<p>On { 0, 1, …, 9 } the rule is x * y = max(x, y).</p><p>What is it?</p>', ['A monoid, but not a group', 'A group', 'A semigroup without identity', 'Not even a semigroup'], 0, 'max is associative, and 0 is the identity. But max(9, y) is never 0, so 9 has no inverse.'),
   q('gp-g4', 'nat', 2, 'hard', '<p>In a group with 8 elements, x * x = e holds for every x.</p><p>How many elements have order 2?</p>', 0, 7, 'Every element except e has order 2. (Such a group is abelian.)')],
],
'dm-gr': [
  [q('gr-m1', 'nat', 1, 'easy', `How many edges has ${lo('K', 8)}?`, 0, 28, '8 · 7 / 2 = 28.'),
   q('gr-m2', 'nat', 1, 'easy', 'A tree has 15 edges. How many dots?', 0, 16, 'A tree with n dots has n − 1 edges.'),
   q('gr-m3', 'nat', 1, 'easy', 'A connected planar graph has 6 dots and 9 edges. How many faces?', 0, 5, 'Euler: n − e + f = 2. 6 − 9 + f = 2, so f = 5.'),
   q('gr-m4', 'mcq', 1, 'hard', `For which n ≥ 3 has ${lo('K', 'n')} an Euler circuit?`, ['For odd n', 'For even n', 'For all n', 'For no n'], 0, 'Every degree is n − 1. It must be even, so n is odd.')],
  [q('gr-g1', 'mcq', 1, 'easy', '<p>9 people are at a party. Can each of them shake hands with exactly 3 others?</p>', ['No', 'Yes', 'Only if one person leaves', 'It depends on who knows whom'], 0, 'The degrees would add up to 27, an odd number. But every handshake adds 2.'),
   q('gr-g2', 'nat', 2, 'hard', '<p>A state has 10 towns and builds roads between them, at most one per pair. The planner wants to be sure that the network is connected, however the roads are placed.</p><p>How many roads are needed at least?</p>', 0, 37, 'With (n − 1)(n − 2) / 2 = 36 roads it can still fall apart: 9 towns fully joined, one alone. 37 force it to be connected.'),
   q('gr-g3', 'mcq', 2, 'hard', '<p>A postman’s map has 5 crossings with the degrees 2, 4, 3, 3 and 2, and it is connected. He wants to walk every street once.</p><p>What is possible?</p>', ['A walk, but it ends at another crossing', 'A round trip back to the start', 'Neither', 'Both'], 0, 'Exactly two odd degrees: an Euler path from one odd crossing to the other, but no circuit.'),
   q('gr-g4', 'nat', 2, 'hard', '<p>In a company tree every boss has exactly 3 direct helpers. There are 10 bosses.</p><p>How many workers have no helper?</p>', 0, 21, 'In a tree where every inner dot has k children: leaves = (k − 1) · inner + 1 = 2 · 10 + 1 = 21.')],
],
'dm-mc': [
  [q('mc-m1', 'nat', 1, 'easy', `What is the chromatic number of the cycle ${lo('C', 9)}?`, 0, 3, 'An odd cycle needs 3 colours.'),
   q('mc-m2', 'nat', 1, 'easy', `How many edges has the largest matching of ${lo('K', '3,5')}?`, 0, 3, 'Every edge uses one of the 3 dots on the small side.'),
   q('mc-m3', 'nat', 1, 'hard', 'A graph has 10 dots, and its largest independent set has 4 dots. How many dots has its smallest vertex cover?', 0, 6, 'The dots outside an independent set cover every edge, and the other way round: α + β = n.'),
   q('mc-m4', 'nat', 2, 'hard', `How many colours are needed for the edges of ${lo('K', 6)}?`, 0, 5, 'With an even number of dots, n − 1 colours are enough: like rounds of a tournament.')],
  [q('mc-g1', 'nat', 2, 'hard', '<p>Six exams: A, B and C clash with each of X, Y and Z, because students take both. A and B also clash.</p><p>How many time slots are needed?</p>', 0, 3, 'Without the A–B clash it is bipartite: 2 slots. A, B and X form a triangle, so 3 are needed, and 3 are enough.'),
   q('mc-g2', 'nat', 2, 'hard', '<p>Four students want projects. S1 and S2 accept only P1. S3 accepts P2 or P3. S4 accepts P3 or P4.</p><p>How many students can get a project at most?</p>', 0, 3, 'Hall: { S1, S2 } want only one project, so not both can get one. S1, S3, S4 can: P1, P2, P3 or P4.'),
   q('mc-g3', 'nat', 1, 'easy', '<p>7 rooms in a row are joined by 6 doors. A guard in a room watches its doors.</p><p>How many guards are needed so that every door is watched?</p>', 0, 3, 'A smallest vertex cover of a path with 7 dots: rooms 2, 4 and 6.'),
   q('mc-g4', 'nat', 2, 'hard', '<p>Five friends sit in a ring, and each one quarrels with both neighbours. A sixth friend quarrels with nobody.</p><p>How many of them can you invite at most, with no quarrel at the party?</p>', 0, 3, 'An odd ring of 5 allows 2 people. The peaceful friend comes too: 3.')],
],
'dm-cnt': [
  [q('cn-m1', 'nat', 1, 'easy', 'In how many orders can the letters of LETTER be written?', 0, 180, '6! / (2! · 2!) = 180: two E and two T.'),
   q('cn-m2', 'nat', 1, 'easy', 'In how many ways can a committee of 3 be chosen from 7 people?', 0, 35, 'C(7, 3) = 35.'),
   q('cn-m3', 'nat', 1, 'hard', 'How many solutions with whole numbers ≥ 0 has x + y + z = 10?', 0, 66, 'Stars and bars: 10 stars, 2 bars. C(12, 2) = 66.'),
   q('cn-m4', 'nat', 1, 'easy', 'In how many ways can 4 people sit at a round table, if only who sits next to whom counts?', 0, 6, '(4 − 1)! = 6.')],
  [q('cn-g1', 'nat', 2, 'hard', '<p>A PIN has 4 digits. A bank wants every PIN to contain at least one 7.</p><p>How many PINs are allowed?</p>', 0, 3439, 'All PINs minus those without a 7: 10⁴ − 9⁴ = 10000 − 6561 = 3439.'),
   q('cn-g2', 'nat', 1, 'easy', '<p>A drawer holds 5 red, 5 blue and 5 green socks. It is dark.</p><p>How many socks must you take to be sure of two of the same colour?</p>', 0, 4, 'Three colours are the holes. With 4 socks two must share a colour.'),
   q('cn-g3', 'nat', 2, 'hard', '<p>A raffle draws numbers from 1 to 100, but numbers divisible by 2, 3 or 5 are thrown out.</p><p>How many numbers are left?</p>', 0, 26, 'Divisible by 2, 3 or 5: 50 + 33 + 20 − 16 − 10 − 6 + 3 = 74. 100 − 74 = 26.'),
   q('cn-g4', 'nat', 2, 'hard', '<p>A committee of 4 is chosen from 6 men and 5 women, with at least 2 women.</p><p>In how many ways?</p>', 0, 215, '2 women: 10 · 15 = 150. 3 women: 10 · 6 = 60. 4 women: 5. Together 215.')],
],
'dm-rec': [
  [q('rc-m1', 'nat', 1, 'easy', 'a(0) = 0 and a(n) = 2a(n − 1) + 1. What is a(5)?', 0, 31, '0, 1, 3, 7, 15, 31. In general 2ⁿ − 1.'),
   q('rc-m2', 'nat', 1, 'easy', 'a(0) = 2 and a(n) = 3a(n − 1). What is a(4)?', 0, 162, `a(n) = 2 · 3ⁿ. 2 · 81 = 162.`),
   q('rc-m3', 'mcq', 2, 'hard', 'Which form solves a(n) = 6a(n − 1) − 9a(n − 2)?', [`(A + Bn) · ${up('3', 'n')}`, `A · ${up('3', 'n')} + B · ${up('(−3)', 'n')}`, `A · ${up('3', 'n')}`, `A · ${up('6', 'n')} + B · ${up('9', 'n')}`], 0, 'r² = 6r − 9 gives (r − 3)² = 0: a double root. Then an extra n comes in.'),
   q('rc-m4', 'nat', 1, 'hard', 'What number stands in front of x³ in 1 / (1 − x)³?', 0, 10, 'The number in front of xⁿ is C(n + 2, 2). For n = 3: C(5, 2) = 10.')],
  [q('rc-g1', 'nat', 2, 'hard', '<p>A 2 × 6 floor is covered with 2 × 1 tiles, which may lie either way.</p><p>In how many ways?</p>', 0, 13, 'Look at the end: one standing tile, or two lying ones. t(n) = t(n − 1) + t(n − 2), with t(1) = 1, t(2) = 2: 1, 2, 3, 5, 8, 13.'),
   q('rc-g2', 'nat', 1, 'easy', '<p>A dish starts with 5 cells. Every hour all cells split in two, and then 3 cells die.</p><p>How many cells are there after 4 hours?</p>', 0, 35, 'a(n) = 2a(n − 1) − 3: 5, 7, 11, 19, 35.'),
   q('rc-g3', 'nat', 2, 'hard', '<p>A child climbs 8 stairs, with 1, 2 or 3 steps at a time.</p><p>In how many ways?</p>', 0, 81, 's(n) = s(n − 1) + s(n − 2) + s(n − 3), with s(0) = 1, s(1) = 1, s(2) = 2: 1, 1, 2, 4, 7, 13, 24, 44, 81.'),
   q('rc-g4', 'nat', 2, 'hard', '<p>You pick 6 fruits: any number of apples, an even number of bananas, and at most one cherry.</p><p>In how many ways? (Fruits of one kind look the same.)</p>', 0, 7, `Multiply (1 + x + x² + …)(1 + x² + x⁴ + …)(1 + x) and read x⁶. Count directly: bananas 0, 2, 4 or 6, cherry 0 or 1, apples fill the rest. Bananas 6 leaves no room for a cherry: 4 · 2 − 1 = 7.`)],
] };
for (const [id, [m, g]] of Object.entries(SETS)) topic(id).sets = [{ ...S2, qs: m }, { ...S3, qs: g }];
}
