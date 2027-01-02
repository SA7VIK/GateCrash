/* General Aptitude, the exam way: see dl.cjs for the form. Pure vocabulary (ga-w3, ga-w8, ga-b11) has none */
const rules = {
  /* words */
  verb: ['Which verb form?', 'find the real subject: one or many', '“Either … or”, “neither … nor”: the nearer one. “Each”, “one of the …”, “the number of …”: one.'],
  tense: ['Which tense?', 'since or for, still true: has been.   Earlier of two past things: had.   Complete by a future day: will have', '“Yesterday”: simple past.'],
  cond: ['If sentences', 'real: if + present, will.   Unreal past: if + had, would have.   Unreal now: would', ''],
  prep: ['Fixed partners', 'senior, junior, prior, superior: to.   Hardly: when.   No sooner: than', ''],
  twin: ['Words that look alike', 'affect: verb, effect: noun.   Principal: person, principle: rule.   Complement: complete, compliment: praise', ''],
  rel: ['Pairs of words', 'say the relation in one sentence, then use the same sentence', 'Odd one out: find the property that three share.'],
  /* reading */
  must: ['What follows from a text?', 'only what must be true', '“Could be true” and stronger words (all, always) are not enough.'],
  mainp: ['Main point', 'the one option that covers the whole text', 'Often it comes after “yet”, “but”, “what is less known”.'],
  argu: ['Arguments', 'find the hidden step between reason and conclusion', 'Strengthen: prove this step. Weaken: another cause.'],
  ordr: ['Order of sentences', 'first the one that names people and things; “this, so, now, they” point back', ''],
  /* percent and ratio */
  pct: ['Percent', 'change = (new − old) / old,   new = old · (1 ± p/100)', 'Changes one after the other: multiply the factors. Take 100 as the start.'],
  ratio: ['Ratios', 'one part = whole / sum of the parts', 'Two ratios with a common b: make b equal.'],
  avg: ['Average', 'total = average · number', 'Work with totals, then divide.'],
  inte: ['Interest', 'compound: P · (1 + r/100)^{t},   simple: P · r · t / 100', 'The same for anything that grows by a fixed percent.'],
  speed: ['Speed', 'way = speed · time,   km/h / 3.6 = m/s', 'Same way there and back: 2ab / (a + b). Trains: both lengths, towards each other + , same direction −.'],
  work: ['Work together', 'add the parts done in one hour: 1/a + 1/b', 'A leak counts with minus.'],
  mix: ['Replacing in a mixture', 'what is left = amount · (1 − part taken out)^{n}', 'Adding water: the milk stays the same.'],
  /* numbers */
  pow: ['Powers and logarithms', 'a^{m} · a^{n} = a^{m + n},   log(x^{n}) = n · log x,   log x + log y = log(xy)', 'Digits of N: ⌊log_{10} N⌋ + 1.'],
  cyc: ['Last digits and rests of powers', 'write the pattern, take the exponent modulo its length', '2: 2 4 8 6. 3: 3 9 7 1. 7: 7 9 3 1.'],
  divi: ['Divisors', 'n = p^{a} · q^{b}: (a + 1)(b + 1)', 'LCM: highest powers. Prime p in n!: ⌊n/p⌋ + ⌊n/p^{2}⌋ + …'],
  serie: ['Number series', 'look at the differences, then at the quotients', 'Squares, n(n + 1), factorials.'],
  rest: ['Rests', 'rest always one below the divisor: n + 1 is a common multiple', ''],
  days: ['Weekdays', 'each year + 1 day, each leap day in between + 1', 'Then modulo 7.'],
  /* counting */
  prod: ['Counting', 'one after the other: multiply,   cases: add', 'Row: n!. Equal letters: divide. Round table: (n − 1)!. Start with the place that has a condition.'],
  choose: ['Choosing', 'C(n, r) = n! / (r! · (n − r)!)', 'At least one: all − none.'],
  prob: ['Chance', 'good / all,   at least one: 1 − none', 'One after the other: multiply. Without putting back: one fewer.'],
  sets: ['Groups that overlap', '|A or B| = |A| + |B| − |both|', 'Three: singles − pairs + all three.'],
  stat: ['Median and spread', 'median: sort, take the middle.   Variance: mean of (x − mean)^{2}', '+ c changes no spread, · k makes the standard deviation k times as large.'],
  /* shapes */
  area: ['Areas', 'triangle b · h / 2,   trapezium (a + b) / 2 · h,   circle πr^{2},   square d^{2} / 2', 'Right triangle: a^{2} + b^{2} = c^{2}.'],
  vol: ['Volumes', 'box abc,   cylinder πr^{2}h,   cone a third of it,   ball 4/3 · πr^{3}', 'Melting keeps the volume.'],
  scale: ['Everything k times as long', 'area k^{2},   volume k^{3}', ''],
  poly: ['Polygons with n sides', 'angle sum (n − 2) · 180°,   diagonals n(n − 3) / 2', ''],
  clock: ['Clock', 'angle = |30h − 5.5m|', 'Above 180°: take 360° − it. In a mirror: 11:60 − what you see.'],
  cube: ['Painted cube, n cubes along an edge', '3 faces: 8,   2: 12(n − 2),   1: 6(n − 2)^{2},   0: (n − 2)^{3}', ''],
  /* tables */
  tab: ['Tables and charts', 'write out the numbers you need, then divide by the right whole', 'Pie: 1% = 3.6°.'],
  /* logic */
  venn: ['All, some, no', 'draw circles and try to break the conclusion', 'It follows only if no drawing breaks it.'],
  contra: ['If P then Q', 'always also true: if not Q, then not P', '“P only if Q” is P → Q.'],
  seat: ['Seats and orders', 'put in the fixed ones first, then try the few cases left', 'Place from the right: total + 1 − place.'],
  liar: ['Who tells the truth?', 'try each case and keep the one without a contradiction', ''],
  fam: ['Family', 'read from the end and replace step by step', ''],
  code: ['Codes', 'compare letter by letter: same step, or opposite letters (sum 27)', ''],
  walk: ['Walking', 'add up east − west and north − south, then √(x^{2} + y^{2})', ''],
  /* space */
  fold: ['Folding and punching', 'k folds: 2^{k} layers = holes for each punch', ''],
  mirr: ['Mirror, water, turn', 'mirror: left and right.   Water: up and down.   90° clockwise: (x, y) → (y, −x)', 'Against the clock: (−y, x).'],
  dice: ['Dice', 'opposite faces never stand side by side', 'Normal die: opposite faces make 7, all six 21. Net: in a row of four every second one is opposite.'],
  cnts: ['Counting figures', 'rectangles: choose 2 lines and 2 lines', 'Squares in an n × n grid: 1² + 2² + … + n².'],
};
const how = {
  /* words */
  'ga-w1': ['tense', `Started in 2018 and still true
**has been living**`],
  'ga-w2': ['verb', `The nearer one: the students
**were**`],
  'ga-w4': ['twin', `After “will” comes a verb
**affect**`],
  'ga-w5': ['rel', `A library is the place where books are kept
**Gallery**`],
  'ga-w6': ['prep', `**He is senior to me.**`],
  'ga-w7': ['tense', `The train left first: had already left
**Part 3**`],
  'ga-w9': ['cond verb', `**If it rains, we will stay home.** **Each of them has a pen.**
“I have seen him yesterday” needs the simple past`],
  'ga-w10': ['twin', `The head of the school, then a rule
**principal, principle**`],
  'ga-w-m1': ['rel', `Three have strings
**Flute**`],
  'ga-w-m2': ['verb', `The nearer one: her assistants
**have**`],
  'ga-w-m3': ['prep', `**to**`],
  'ga-w-m4': ['twin', `The scarf completes the dress, then praise
**complements, compliment**`],
  'ga-w-g1': ['verb', `“One of the engineers”: was invited
**Part 2**`],
  'ga-w-g2': ['rel', `A thermometer measures the temperature, an odometer the way
**Distance**`],
  'ga-w-g3': ['rel', `Three speak openly
**Evasive**`],
  'ga-w-g4': ['tense', `Complete by next March
**will have worked**`],
  'ga-words-x1': ['rel', `“Although”: a contrast: changes were wanted, but nothing was changed
**proposed / unaltered**`],
  'ga-words-x2': ['rel', `Drought is a lack of rain
**anonymity : name**`],
  'ga-words-x3': ['verb tense', `“The number of …”: has. Since: has fallen
**The number of accidents has fallen since the new lights were installed.**`],
  'ga-words-x4': ['cond', `Last month: had checked, would have noticed. Now: would not be
**had checked / would have noticed / would not be**`],
  /* reading */
  'ga-r1': ['ordr', `R names Rani. First (P), a week later (S), by summer (Q)
**RPSQ**`],
  'ga-r2': ['must', `Passed gives a prize, no prize: not passed. She may not have taken it at all
**Meena did not pass the test**`],
  'ga-r3': ['must', `Some became all, “said” became a fact
**No, it is far stronger than the passage**`],
  'ga-r4': ['mainp', `Covers all three sentences
**Honey lasts because germs cannot grow without water**`],
  'ga-r5': ['argu', `“Faster” is a reason only for somebody in a hurry
**The listener wants to arrive quickly**`],
  'ga-r6': ['ordr', `“This” points back to a cause
**Right after the sentence that gives the cause**`],
  'ga-r7': ['must venn', `Members play chess, some of them tennis, too. Arun need not be a member
**Some chess players play tennis**`],
  'ga-r8': ['ordr', `R names the trains, P the past, S sums up, Q looks ahead
**RPSQ**`],
  'ga-r-m1': ['must', `A parrot is a bird, and it lives in this zoo
**Mithu cannot fly**`],
  'ga-r-m2': ['argu', `Another cause at the same time
**In the same month, speed cameras were put up on every main street**`],
  'ga-r-m3': ['ordr', `Problem R, change Q, “Now” S, “This is why” P
**RQSP**`],
  'ga-r-m4': ['mainp', `The good they do, and “Yet”
**City trees do a lot of good, yet they are being cut**`],
  'ga-r-g1': ['argu', `No travel, no time to save
**Many students spend real time travelling to the exam hall**`],
  'ga-r-g2': ['argu', `The weak step: staying longer leads to buying more
**Customers who stayed longer ordered more on average**`],
  'ga-r-g3': ['must', `Used the pool: a member. Only some members use the gym
**Ravi uses the gym**`],
  'ga-r-g4': ['ordr', `Problem Q, “So” R, the people came S, the next morning P
**QRSP**`],
  'ga-read-x1': ['ordr', `Q habit, S explains the shallow roots, P “This habit, however”, R today
**Q, S, P, R**`],
  'ga-read-x2': ['must', `The text names what was not recorded: other causes are possible
**The survey leaves open whether the meetings are the reason for the better results**`],
  'ga-read-x3': ['argu', `Another reason for more visitors, at the same time
**A large hotel was opened next to the museum in the same week in which Sunday entry became free**`],
  'ga-read-x4': ['mainp', `After “What is less well known”: the tick proves that somebody was there, not that somebody looked
**A formally completed inspection is no proof that the bridge was examined with care**`],
  /* percent and ratio */
  'ga-p1': ['pct', `240 · 15 / 100 = **36**`],
  'ga-p2': ['pct', `1.2 · 0.8 = 0.96
96 − 100 = **−4**`],
  'ga-p3': ['pct', `B = 100, A = 125
25 / 125 = 0.2: **20%**`],
  'ga-p4': ['pct', `Sold for 1200 · 0.75 = 900
900 / 1.2 = **750**`],
  'ga-p5': ['ratio', `1800 / 9 = 200
5 · 200 = **1000**`],
  'ga-p6': ['ratio', `b = 12: a : b : c = 8 : 12 : 15, together 35
3500 / 35 · 15 = **1500**`],
  'ga-p7': ['avg', `Total + 40
50 + 40 / 40 = **51**`],
  'ga-p8': ['inte', `10000 · 1.1^{2} = 12100
12100 − 10000 = **2100**`],
  'ga-p9': ['speed', `2 · 30 · 60 / (30 + 60) = **40**`],
  'ga-p10': ['inte', `1000 · 1.1^{3} = **1331**`],
  'ga-p-m1': ['pct', `0.8 · 0.9 = 0.72
100 − 72 = **28**`],
  'ga-p-m2': ['pct', `B = 100, A = 80
20 / 80 · 100 = **25**`],
  'ga-p-m3': ['ratio mix', `Milk 30, water 10. The milk stays
30 − 10 = **20**`],
  'ga-p-m4': ['inte', `Compound: 5000 · 1.2^{2} − 5000 = 2200. Simple: 5000 · 0.2 · 2 = 2000
2200 − 2000 = **200**`],
  'ga-p-g1': ['pct', `1.4 · 0.75 = 1.05
105 − 100 = **5**`],
  'ga-p-g2': ['pct', `Valid: 20000 · 0.9 = 18000. 55% − 45% = 10%
18000 · 0.1 = **1800**`],
  'ga-p-g3': ['avg', `31 · 51 − 30 · 50 = **81**`],
  'ga-p-g4': ['pct', `1 / 1.25 = 0.8
100 − 80 = **20**`],
  'ga-pct-x1': ['pct', `1.2 · c = 1.08: c = 1.08 / 1.2 = 0.9
100 − 90 = **10**`],
  'ga-pct-x2': ['mix', `One tenth goes each time
50 · 0.9^{3} = **36.45**`],
  'ga-pct-x3': ['work', `36 parts: A 3, B 2 a day. 7 pairs of days: 35 parts
A does the last part in 1/3 day
14 + 1/3 = **14.33**`],
  'ga-pct-x4': ['speed', `(72 − 54) / 3.6 = 5 m/s
(150 + 210) / 5 = **72**`],
  /* numbers */
  'ga-n1': ['pow', `2^{5 + 3 − 6} = **4**`],
  'ga-n2': ['pow', `2^{6} = 64: **6**`],
  'ga-n3': ['cyc', `7, 9, 3, 1. 2026 = 4 · 506 + 2: the second
**9**`],
  'ga-n4': ['serie', `6^{2} = **36**`],
  'ga-n5': ['serie', `Differences 4, 6, 8, 10, 12
30 + 12 = **42**`],
  'ga-n6': ['divi', `360 = 2^{3} · 3^{2} · 5
4 · 3 · 2 = **24**`],
  'ga-n7': ['divi', `12 = 2^{2} · 3, 18 = 2 · 3^{2}
2^{2} · 3^{2} = **36**`],
  'ga-n8': ['work', `1/10 + 1/15 = 5/30 = 1/6
**6** days`],
  'ga-n9': ['pow', `9 · 4 / 6 = 6
**6**`],
  'ga-n10': ['pow', `100 · 0.3010 = 30.1
30 + 1 = **31**`],
  'ga-n11': ['cyc', `2^{3} = 8 leaves 1. 10 = 3 · 3 + 1
**2**`],
  'ga-n-m1': ['cyc', `3, 9, 7, 1. 47 = 4 · 11 + 3: the third
**7**`],
  'ga-n-m2': ['serie', `Quotients 2, 3, 4, 5, 6
120 · 6 = **720**`],
  'ga-n-m3': ['divi', `720 = 2^{4} · 3^{2} · 5
5 · 3 · 2 = **30**`],
  'ga-n-m4': ['pow', `3^{4} = 81, 2^{−3} = 0.125
4 − 3 = **1**`],
  'ga-n-g1': ['days', `10 years, leap days 1952 and 1956: 12 days = 7 + 5
Thursday + 5: **Tuesday**`],
  'ga-n-g2': ['work', `1/6 − 1/9 = 1/18
**18** hours`],
  'ga-n-g3': ['speed', `(50 + 40) / 3.6 = 25 m/s
(120 + 180) / 25 = **12**`],
  'ga-n-g4': ['cyc', `7 leaves 2: 2, 4, 3, 1. 100 = 4 · 25
**1**`],
  'ga-num-x1': ['cyc', `Last two digits: 07, 49, 43, 01. 2026 = 4 · 506 + 2: the second
**49**`],
  'ga-num-x2': ['divi', `12 = 2^{2} · 3. In 50!: 3: 16 + 5 + 1 = 22. 2: 25 + 12 + 6 + 3 + 1 = 47, as pairs 23
The smaller one: **22**`],
  'ga-num-x3': ['pow', `L = log_{2} x: L + L/2 + L/4 = 7L/4 = 21/4: L = 3
2^{3} = **8**`],
  'ga-num-x4': ['rest', `n + 1 is a multiple of 60: n = 59, 119, …
119 = 7 · 17: **119**`],
  /* counting */
  'ga-c1': ['prod', `4 · 3 · 2 = **24**`],
  'ga-c2': ['prod', `5! = **120**`],
  'ga-c3': ['choose', `C(10, 2) = **45**`],
  'ga-c4': ['prod', `3 A, 2 N
6! / (3! · 2!) = **60**`],
  'ga-c5': ['prob', `6 of 36
**1/6**`],
  'ga-c6': ['prob', `1 − 0.5^{3} = **0.875**`],
  'ga-c7': ['choose', `C(6, 2) · C(4, 2) = 15 · 6 = **90**`],
  'ga-c8': ['stat', `1, 3, 5, 7, 8, 9
(5 + 7) / 2 = **6**`],
  'ga-c9': ['prob', `3/5 · 2/4 = 6/20
**3/10**`],
  'ga-c10': ['avg', `5 · 6 − (2 + 4 + 6 + 8) = **10**`],
  'ga-c-m1': ['sets', `50 + 40 + 30 − 15 − 10 − 12 + 5 = 88
100 − 88 = **12**`],
  'ga-c-m2': ['stat', `Mean 40 / 4 = 10
(25 + 1 + 1 + 25) / 4 = **13**`],
  'ga-c-m3': ['prod', `(6 − 1)! = **120**`],
  'ga-c-m4': ['prob', `Both odd: 1/2 · 1/2 = 1/4
1 − 1/4 = **0.75**`],
  'ga-c-g1': ['sets', `At least one: 200 − 30 = 170
120 + 90 − 170 = **40**`],
  'ga-c-g2': ['prod', `9 · 9 · 8 · 7 = **4536**`],
  'ga-c-g3': ['stat', `2 · 4 = **8**`],
  'ga-c-g4': ['choose', `(C(8, 3) − C(5, 3)) / C(8, 3) = 46 / 56 = **0.821**`],
  'ga-count-x1': ['prod', `Last digit 0: 9 · 8 · 7 = 504. Last digit 2, 4, 6, 8: 4 · 8 · 8 · 7 = 1792
504 + 1792 = **2296**`],
  'ga-count-x2': ['choose', `2, 3 or 4 women
C(4, 2) · C(6, 3) + C(4, 3) · C(6, 2) + C(4, 4) · 6 = 120 + 60 + 6 = **186**`],
  'ga-count-x3': ['choose', `5 · 4 · 3 / C(12, 3) = 60 / 220 = **0.273**`],
  'ga-count-x4': ['prod', `All: (6 − 1)! = 120. A and B as one: 4! · 2 = 48
120 − 48 = **72**`],
  /* shapes */
  'ga-s1': ['area', `10 · 6 / 2 = **30**`],
  'ga-s2': ['area', `√(36 + 64) = **10**`],
  'ga-s3': ['clock', `30 · 3 − 5.5 · 40 = −130
**130**`],
  'ga-s4': ['poly', `(8 − 2) · 180 / 8 = **135**`],
  'ga-s5': ['cube', `n = 5: 6 · 3^{2} = **54**`],
  'ga-s6': ['scale', `k = 2: 2^{2} = 4: **4**`],
  'ga-s7': ['scale', `k = 6 / 2 = 3
3^{3} = **27**`],
  'ga-s8': ['vol', `22/7 · 7^{2} · 10 = **1540**`],
  'ga-s9': ['area', `10^{2} / 2 = **50**`],
  'ga-s-m1': ['area', `(8 + 12) / 2 · 5 = **50**`],
  'ga-s-m2': ['poly', `10 · 7 / 2 = **35**`],
  'ga-s-m3': ['vol', `22/7 · 3^{2} · 7 / 3 = **66**`],
  'ga-s-m4': ['clock', `30 · 9 − 5.5 · 20 = **160**`],
  'ga-s-g1': ['area', `(20 + 4) · (15 + 4) − 20 · 15 = **156**`],
  'ga-s-g2': ['vol', `2 · 1.5 · 1 = 3 m³ = 3000 litres
3000 / 50 = **60**`],
  'ga-s-g3': ['cube', `(n − 2)^{3} = 27: n = 5
12 · 3 = **36**`],
  'ga-s-g4': ['scale', `k^{2} = 2.25: k = 1.5
8 · 1.5 = **12**`],
  'ga-shape-x1': ['area', `R^{2} − r^{2} = 3^{2} (half a side)
Area = π · 9 = **28.27**`],
  'ga-shape-x2': ['cube', `n = 5: 8 + 12 · 3 = **44**`],
  'ga-shape-x3': ['vol', `4/3 · 6^{3} = 288 = 4^{2} · h
288 / 16 = **18**`],
  'ga-shape-x4': ['area', `a + b = 30 − 13 = 17, a^{2} + b^{2} = 13^{2} = 169
2ab = 17^{2} − 169 = 120
120 / 4 = **30**`],
  /* tables */
  'ga-d1': ['tab', `40 + 50 + 45 + 60 + 75 = **270**`],
  'ga-d2': ['pct tab', `(75 − 45) / 45 · 100 = **66.67**`],
  'ga-d3': ['avg', `270 / 5 = **54**`],
  'ga-d4': ['tab', `20 · 3.6 = **72**`],
  'ga-d5': ['tab', `30% − 20% = 10%
60000 · 0.1 = **6000**`],
  'ga-d6': ['tab', `150 / 50 = **3**`],
  'ga-d7': ['tab', `P 120 / 260 = 0.46, Q 90 / 250 = 0.36, R 150 / 300 = 0.5
**R**`],
  'ga-d8': ['tab', `Rises 5, 5, 15, 45, 70
**May and June**`],
  'ga-d9': ['tab', `(80 + 110 + 70) / 810 · 100 = **32.1**`],
  'ga-d10': ['tab', `40, 50, 45, 60, 75: **one fall**
75 / 40 = 1.875: **more than 1.8 times**. 60 − 45 = 15 and 75 − 60 = 15: **equal**`],
  'ga-d-m1': ['tab', `140 / (190 + 260 + 140) · 100 = **23.73**`],
  'ga-d-m2': ['tab', `15 · 3.6 = **54**`],
  'ga-d-m3': ['pct', `(135 − 150) / 150 · 100 = **−10**`],
  'ga-d-m4': ['avg', `(200 + 210 + 240 + 260) / 4 = **227.5**`],
  'ga-d-g1': ['pct', `20 / 80 = 25%, 30 / 100 = 30%, 10 / 130 = 7.7%
**2**`],
  'ga-d-g2': ['pct', `Saved 100 − 35 − 25 − 15 − 10 = 15%. 2400 / 48000 = 5%
15 − 5 = **10**`],
  'ga-d-g3': ['pct', `A 70 / 120 = 58%, B 60 / 200 = 30%, C 60 / 80 = 75%
**C**`],
  'ga-d-g4': ['pct', `260 · 260 / 240 = **281.67**`],
  'ga-data-x1': ['pct tab', `2022: 50 · 520 = 26000. 2024: 60 · 620 = 37200
(37200 − 26000) / 26000 · 100 = **43.1**`],
  'ga-data-x2': ['tab', `Exported: 8, 15, 18, 15: **most in 2023**
Revenue: 50 · 520 = 26000, 45 · 600 = 27000: **higher in 2023**`],
  'ga-data-x3': ['avg', `All: (40 · 62 + 60 · 72) / 100 = 68
73g + 63 · (100 − g) = 6800: 10g = 500
g = **50**`],
  'ga-data-x4': ['tab pct', `Savings 360 − 90 − 108 − 54 − 36 = 72
New: 360 · 1.1 − 126 − 162 · 1.1 = 91.8
(91.8 − 72) / 72 · 100 = **27.5**`],
  /* logic */
  'ga-l1': ['venn', `The red tools may lie outside the pens. Pens are tools
**Only II follows**`],
  'ga-l2': ['contra', `Not cancelled, so no rain
**It did not rain**`],
  'ga-l3': ['seat', `R 5, Q 4. P is not 3. P on 1 puts T and S side by side: P 2, T 1, S 3
**S**`],
  'ga-l4': ['fam', `The only daughter of my mother = Riya
**Mother**`],
  'ga-l5': ['walk', `South 10 − 5 = 5, east 12
√(5^{2} + 12^{2}) = **13**`],
  'ga-l6': ['code', `Each letter + 1
**EPH**`],
  'ga-l7': ['liar', `B true: A and C lie, and C’s sentence is false: fits. B lies: A and C true, but C says that A lies: no
**Only B**`],
  'ga-l8': ['serie', `3^{3} = 27
4^{3} = **64**`],
  'ga-l9': ['contra', `**If the road is not wet, it did not rain**`],
  'ga-l-m1': ['venn', `The dogs are pets and no cats: I. Other pets may be cats: not II
**Only I follows**`],
  'ga-l-m2': ['fam', `C is the mother of both, D her father. Nothing says if B is a boy
**Grandchild, but we cannot tell if a boy or a girl**`],
  'ga-l-m3': ['code', `Opposite letters: N → M, A → Z, V → E, Y → B
**MZEB**`],
  'ga-l-m4': ['walk', `East 10 − 4 = 6, north 6 − 2 = 4
√(6^{2} + 4^{2}) = **7.21**`],
  'ga-l-g1': ['seat', `A opposite D. Beside A: B and F (not E). Beside D: C and E. F not next to C: F next to E
B next to C: opposite B is **E**`],
  'ga-l-g2': ['liar', `C did it: A, B, C lie, only D is right. Any other child: two or more are right
**C**`],
  'ga-l-g3': ['contra', `Enter → pass
**Asha has a pass**`],
  'ga-l-g4': ['seat', `Mina: 40 + 1 − 7 = 34
34 − 12 − 1 = **21**`],
  'ga-logic-x1': ['venn', `Accountants are no dreamers, so no poets. Some of them are musicians
**Some musicians are not poets**`],
  'ga-logic-x2': ['seat', `C 1, F 2, B 3: A, D on 4, 5 leaves E at the end: no. A 5, D 6, E 4: fits
C 6, F 5, B 4: A, D, E on 1 to 3: A or E at the end: no
D sits on **6**`],
  'ga-logic-x3': ['contra', `(snow or wind) → no run. Runs → no snow and no strong wind
**If the railway runs, then it does not snow** and **then the wind is not stronger than 60 km/h**`],
  'ga-logic-x4': ['seat', `S > T > R > P > Q
**T is the second oldest**`],
  /* space */
  'ga-x1': ['mirr', `The line goes to the right, the round part stays below
**d**`],
  'ga-x2': ['mirr', `90 + 180 − 90 = 180°: half a turn
**South**`],
  'ga-x3': ['fold', `2^{2} = **4**`],
  'ga-x4': ['fold', `2^{3} = **8**`],
  'ga-x5': ['dice', `1 stays on top, 3 came from the right to the front: the back face 5 is on the right now
Opposite 2: **5**`],
  'ga-x6': ['cnts', `Any 2 of the 5 lines from the top
C(5, 2) = **10**`],
  'ga-x7': ['mirr', `Up and down change places
**W**`],
  'ga-x8': ['mirr', `(x, y) → (y, −x)
**(1, −2)**`],
  'ga-x9': ['clock', `11:60 − 3:15
**8:45**`],
  'ga-x10': ['dice', `1, 2, 3, 4 in a row: 1–3, 2–4. Left: 5 and 6
**6**`],
  'ga-x-m1': ['clock', `11:60 − 4:20
**7:40**`],
  'ga-x-m2': ['mirr', `(x, y) → (−y, x)
**(2, 3)**`],
  'ga-x-m3': ['fold', `2^{4} · 2 = **32**`],
  'ga-x-m4': ['cnts', `9 + 4 + 1 = **14**`],
  'ga-x-g1': ['cnts', `3 lines across, 4 lines down
C(3, 2) · C(4, 2) = **18**`],
  'ga-x-g2': ['dice', `21 − (1 + 2 + 3) = **15**`],
  'ga-x-g3': ['mirr', `Up and down change places, the line stays left
**p**`],
  'ga-x-g4': ['cube', `The middle cube and the middles of 6 faces
27 − 1 − 6 = **20**`],
  'ga-space-x1': ['clock', `11:60 − 4:20
**7:40**`],
  'ga-space-x2': ['fold', `3 folds: 2^{3} = **8**`],
  'ga-space-x3': ['dice', `Top 1, west 4, east 3, south 2, north 5, bottom 6
East: top 4, east 1, west 6, bottom 3. North: top 2, north 4, south 3, bottom 5. East: the west face 6 comes up
**6**`],
  'ga-space-x4': ['mirr', `The same backwards, and every letter the same left and right: T, O, O, T
**TOOT**`],
  /* island exam */
  'ga-b1': ['prep', `**when**`],
  'ga-b2': ['pct', `Cost: 9900 / 1.1 = 9000 and 9900 / 0.9 = 11000
20000 − 19800 = **200**`],
  'ga-b3': ['serie', `120 · 6 = **720**`],
  'ga-b4': ['prod', `(4 − 1)! = 6: **6**`],
  'ga-b5': ['work', `1/6 − 1/12 = 1/12
**12** hours`],
  'ga-b6': ['rel', `Three are fruits
**Carrot**`],
  'ga-b7': ['avg', `(3 · 160 + 2 · 150) / 5 = **156**`],
  'ga-b8': ['venn', `Cats may be pets, too. All dogs are pets: II
**Only II follows**`],
  'ga-b9': ['speed', `200 / 10 = 20 m/s
20 · 3.6 = **72**`],
  'ga-b10': ['fold', `2^{1} = 2: **2**`],
  'ga-b12': ['area', `l + w = 14, l^{2} + w^{2} = 100
(14^{2} − 100) / 2 = **48**`],
};
module.exports = { rules, how };
