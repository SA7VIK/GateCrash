/* Discrete Mathematics, the exam way: see dl.cjs for the form */
const rules = {
  /* propositional logic */
  arrow: ['The arrow', 'p → q = ¬p ∨ q = ¬q → ¬p', 'False only for p true, q false. So ¬(p → q) = p ∧ ¬q. The converse q → p is a different sentence.'],
  words: ['Words into arrows', '“if p, then q”, “p only if q”, “q if p”: p → q', ''],
  morgan: ['De Morgan', '¬(p ∧ q) = ¬p ∨ ¬q,   ¬(p ∨ q) = ¬p ∧ ¬q', ''],
  taut: ['Is X → Y a tautology?', 'make Y false and see if X can still be true', 'If it can: no tautology. If never: a tautology. True in some row: satisfiable.'],
  join2: ['Arrows with and, or', '(p ∨ q) → r = (p → r) ∧ (q → r),   p → (q → r) = (p ∧ q) → r', 'In front of the arrow “or” becomes “and”.'],
  rows: ['Truth tables', 'n letters: 2^{n} rows,   2^{2^{n}} different formulas', 'In a chain p → q → r … all letters after the first true one are true.'],
  iff: ['Equivalence', 'p ↔ q = (p → q) ∧ (q → p): both the same', 'Exclusive or is the opposite: p and q differ.'],
  /* predicate logic */
  quantw: ['All and some', 'all A are B: ∀x (A → B),   some A is B: ∃x (A ∧ B)', 'Only A are B: ∀x (B → A). No A is B: ¬∃x (A ∧ B).'],
  quantn: ['“Not” in front of a quantifier', '¬∀x P = ∃x ¬P,   ¬∃x P = ∀x ¬P', 'And then ¬(A → B) = A ∧ ¬B.'],
  quanto: ['Order of quantifiers', '∃y ∀x R implies ∀x ∃y R, not the other way', '∃y ∀x: one y for all. ∀x ∃y: each x has its own y.'],
  quantd: ['Splitting quantifiers', '∀ goes through ∧,   ∃ goes through ∨', 'The mixed pairs hold one way: ∀P ∨ ∀Q → ∀(P ∨ Q), and ∃(P ∧ Q) → ∃P ∧ ∃Q.'],
  world: ['True or false in a world', 'look for a counterexample in a world with 2 or 3 things', '∀ over nothing is true, ∃ over nothing is false.'],
  /* sets and relations */
  subs: ['Subsets and functions', '2^{n} subsets,   n^{m} functions from m things to n', 'One-to-one: n · (n − 1) · …, m factors.'],
  rels: ['Counting relations on n things', 'all 2^{n^{2}},   reflexive 2^{n^{2} − n},   symmetric 2^{n(n + 1)/2}', 'Reflexive and symmetric: 2^{n(n − 1)/2}. Fixed fields give no choice, mirror pairs one.'],
  props: ['Properties of relations', 'reflexive: aRa.   Symmetric: both ways.   Antisymmetric: never both ways.   Transitive: aRb, bRc gives aRc', 'Equivalence: reflexive, symmetric, transitive. Partial order: antisymmetric instead.'],
  part: ['Equivalence relations', 'one for each way to split the set into classes', 'Bell numbers: 1, 2, 5, 15, 52.'],
  onto: ['Onto functions, m things to n', 'n^{m} − C(n, 1) · (n − 1)^{m} + C(n, 2) · (n − 2)^{m} − …', ''],
  compo: ['Composition g(f(x))', 'one-to-one: then f is.   Onto: then g is', 'f comes first and g comes last.'],
  ctb: ['Countable', 'you can put all into one numbered list', 'Yes: ℤ, ℚ, pairs, finite words, finite subsets. No: ℝ, all subsets of ℕ, all functions ℕ → {0, 1}.'],
  incl: ['Inclusion and exclusion', '|A ∪ B ∪ C| = singles − pairs + all three', 'Two sets: |A| + |B| − |A ∩ B|.'],
  /* orders */
  latt: ['Lattice', 'every pair has a join (smallest above) and a meet (largest below)', 'With “divides”: join = lcm, meet = gcd.'],
  hasse: ['Hasse picture', 'only direct steps', 'Divisors: one line for each “times one prime”. Maximal: nothing above it.'],
  chain: ['Chains and antichains', 'divisors: longest chain = number of primes with repetition + 1', 'Subsets of n things: chain n + 1, antichain C(n, ⌊n/2⌋), longest chains n!.'],
  topo: ['Total orders that fit', 'first what has nothing below it, then count case by case', 'Two things without a rule between them: both orders.'],
  bool: ['Distributive and complemented', 'Boolean: both.   Divisors of n: Boolean if no prime is in n twice', 'Distributive: at most one complement. Divisor lattices are always distributive.'],
  /* groups */
  group: ['Group', 'closed, associative, neutral element, inverses', 'Without inverses: monoid. Commutative is not required.'],
  lagr: ['Lagrange', 'the size of a subgroup divides the size of the group', 'Prime size: cyclic. Order of an element divides the size, too.'],
  ordk: ['Order of k in ℤ_{n}', 'n / gcd(n, k)', 'In ℤ_{n} × ℤ_{m}: the lcm of both orders.'],
  gens: ['Cyclic group with n elements', 'generators: φ(n),   subgroups: number of divisors of n', 'φ(n) = n · (1 − 1/p) for every prime p in n.'],
  selfi: ['When all x · x = e', 'x is its own inverse, so xy = (xy)^{−1} = yx: commutative', ''],
  ferm: ['Fermat', 'a^{p − 1} leaves the rest 1 when divided by the prime p', 'Divide the exponent by p − 1 and keep the rest.'],
  perm: ['Order of a permutation', 'lcm of the lengths of its cycles', 'στ: first τ, then σ.'],
  /* graphs */
  hand: ['Sum of degrees', '2 · edges', 'So the number of odd degrees is even. Tree: n − 1 edges. Forest with k parts: n − k.'],
  euler: ['Euler’s formula', 'v − e + f = 2', 'Connected and planar. The outside is a face. Edges: 2e = sum of the face lengths.'],
  planar: ['Planar graphs', 'e ≤ 3v − 6,   without triangles e ≤ 2v − 4', 'K_{5} and K_{3,3} are not planar.'],
  circ: ['Euler walks', 'circuit: connected and all degrees even.   Walk: exactly two odd', 'Hamilton is about dots: each one once.'],
  compl: ['Complete graphs', 'K_{n}: n(n − 1)/2 edges,   K_{a,b}: a · b edges', 'Bipartite with n dots: at most ⌊n^{2}/4⌋ edges. Hamilton cycles of K_{n}: (n − 1)!/2.'],
  disc: ['Not connected', 'at most (n − 1)(n − 2)/2 edges', 'One dot alone, the others full. One more edge forces it to be connected.'],
  seq: ['Havel and Hakimi', 'take the largest d away, subtract 1 from the next d numbers', 'Below 0 or too few: impossible. All 0: possible. Two dots always have the same degree.'],
  span: ['Spanning trees of a graph with a circle', 'take one edge out of each circle', 'K_{n}: n^{n − 2}.'],
  /* matching and colouring */
  chrom: ['Colours for the dots', 'K_{n}: n,   no odd cycle: 2,   odd cycle: 3,   planar: at most 4', 'At least the largest clique, at most largest degree + 1. A hub to all needs its own colour.'],
  indep: ['Independent set and covers', 'α + β = n,   largest matching + smallest edge cover = n', 'α: independent set, β: vertex cover. The second one without lonely dots.'],
  pmat: ['Perfect matchings', 'K_{2n}: 1 · 3 · 5 · … · (2n − 1),   K_{n,n}: n!', ''],
  ecol: ['Colours for the edges', 'K_{n}: n − 1 for even n,   n for odd n', 'Edges = games, colours = days: at most ⌊n/2⌋ games a day.'],
  poly: ['Colourings of a cycle with k colours', '(k − 1)^{n} + (−1)^{n} · (k − 1)', ''],
  /* counting */
  prod: ['Basic counting', 'steps one after the other: multiply,   cases: add', 'In a row: n!. Equal things: divide by their n!. Round table: (n − 1)!.'],
  choose: ['Choose r of n', 'C(n, r) = n! / (r! · (n − r)!)', ''],
  stars: ['Equal things into k boxes', 'C(n + k − 1, k − 1)', 'x_{1} + … + x_{k} = n with x ≥ 0. At least a in each box: put them in first.'],
  pige: ['Pigeonhole', 'n boxes: with n · (t − 1) + 1 things one box has t', ''],
  derang: ['Nobody at the right place', 'D_{n} = (n − 1) · (D_{n−1} + D_{n−2}):   0, 1, 2, 9, 44, 265', ''],
  gaps: ['No two next to each other', 'place the others first, then choose gaps: C(others + 1, k)', ''],
  divs: ['Number of divisors', 'n = p^{a} · q^{b}: (a + 1) · (b + 1)', ''],
  /* recurrences */
  step: ['Small index', 'just work it out step by step', ''],
  chare: ['Characteristic equation', 'a_{n} = p · a_{n−1} + q · a_{n−2}: r^{2} = p · r + q', 'Two roots: A · r^{n} + B · s^{n}. Double root: (A + B · n) · r^{n}. A and B from the first values.'],
  last: ['Words and tilings', 'look at the last sign: one term for each way to end', ''],
  gf: ['Generating functions', '1/(1 − x): 1, 1, 1, …   1/(1 − x)^{2}: 1, 2, 3, …   1/(1 − x)^{k}: C(n + k − 1, n)', 'x/(1 − x)^{2}: 0, 1, 2, 3, … Times x shifts by one place.'],
  sums: ['Sums', '1 + r + … + r^{n} = (r^{n + 1} − 1) / (r − 1)', '1 + 2 + … + n = n(n + 1)/2,  1² + … + n² = n(n + 1)(2n + 1)/6.'],
  binom: ['Binomial theorem', '(1 + x)^{n} = Σ C(n, k) · x^{k}', ''],
};
const how = {
  /* propositional logic */
  'dm-pr1': ['arrow', `**p true, q false**`],
  'dm-pr2': ['arrow', `Turn round and “not” twice: **¬q → ¬p**`],
  'dm-pr3': ['rows', `2^{5} = **32**`],
  'dm-pr4': ['taut', `S1: q false: then ¬p ∧ p is needed: never true: tautology
S2: q true, p true: back is false, front is true: no tautology
**S1 is a tautology, S2 is not**`],
  'dm-pr5': ['join2', `(P ∧ Q) → (Q → R) = (P ∧ Q ∧ Q) → R = (P ∧ Q) → R
**Left and right part are equivalent**, so S = X → X: **a tautology**`],
  'dm-pr6': ['arrow', `¬p → ¬q is the contrapositive of q → p (II) = ¬q ∨ p (III)
**Only II and III**`],
  'dm-pr7': ['words', `“not raining and pleasant”: ¬p ∧ r
“not pleasant only if raining and cold”: ¬r → (p ∧ q)
**(¬p ∧ r) ∧ (¬r → (p ∧ q))**`],
  'dm-pr8': ['arrow', `A prime is never a square: ¬r ∨ ¬s is always true
So p → q must be false: in 8 to 12 and not composite: **11**`],
  'dm-pr9': ['taut', `P ∧ (P → Q) means P = Q = true
Q, true, P ∨ Q, ¬Q ∨ P are true then, false is not
**4**`],
  'dm-pr10': ['iff', `(¬p ∧ q) ∨ (p ∧ ¬q) is true when p and q differ
**(¬p ∧ q) ∨ (p ∧ ¬q)**`],
  'dm-pr11': ['arrow', `corrupt → not elected, turned round: elected → not corrupt
kind → elected → not corrupt
**Whoever is kind is not known to be corrupt**`],
  'dm-pr12': ['iff', `r true: exactly one of p, q: ¬(p ↔ q) ∧ r
r false: both: p ∧ q ∧ ¬r
**(¬(p ↔ q) ∧ r) ∨ (p ∧ q ∧ ¬r)**`],
  'dm-pr13': ['taut', `a = b = c = false: a ↔ c is true, ¬b is true, a ∧ c is false
**(a ↔ c) → (¬b → (a ∧ c))**`],
  'dm-pr14': ['arrow', `P □ Q = P ∨ ¬Q
Put ¬Q for Q: P ∨ Q
**P □ ¬Q**`],
  'dm-pr15': ['morgan', `I is false only for P = F, Q = T. II = P ∨ ¬Q: the same
III misses only this row: the same. IV has it and misses FF
**Only I, II and III**`],
  'dm-pr16': ['join2', `A = T, B = C = F
P1: left true, right false. P2: left false, right true (B → C)
**Neither is a tautology**`],
  'dm-pr17': ['join2', `X = (P → R) ∧ (Q → R), Y = (P → R) ∨ (Q → R)
Both gives at least one: **X → Y**`],
  'dm-pr18': ['taut', `P = Q = T, R = F: front true, back false: not valid
R = T: back true: satisfiable
**satisfiable, but not valid**`],
  'dm-pr19': ['arrow', `F1 = ¬P ∨ ¬P = ¬P: true for P = F
F2 = ¬P ∨ P: always true
**F1 is satisfiable, F2 is valid**`],
  'dm-pr20': ['arrow', `q false and p → q true: **p is false**
So **¬p ∨ r is true**, and both are false: **p ↔ q is true**`],
  'dm-pr-m1': ['arrow', `**¬q → ¬p**`],
  'dm-pr-m2': ['rows', `After the first true letter all are true: FFF, FFT, FTT, TTT
**4**`],
  'dm-pr-m3': ['arrow', `p = T, q = F: false. p = F: true
**Contingent**`],
  'dm-pr-m4': ['words', `“p only if q” is p → q
**e → t**`],
  'dm-pr-g1': ['arrow', `b → k, and ¬k: ¬b
**The butler did not do it**`],
  'dm-pr-g2': ['rows', `Exactly one: 3, all three: 1
3 + 1 = **4**`],
  'dm-pr-g3': ['arrow', `study → pass → party: **if she studies, she parties**
No party: **no pass**, so **no study**`],
  'dm-pr-g4': ['morgan', `¬(t ∧ h) = ¬t ∨ ¬h, and t is true
¬h: **He is not hungry**`],
  'dm-prop-x1': ['taut', `Make the back false and look at the front
**((p → q) ∧ (q → r)) → (p → r)**: the chain
**((p → q) → p) → p**: p false makes p → q true, so the front is false
**(p → (q ∨ r)) → …**: p true, q = r = false makes the front false
**((p ∨ q) → r) → …**: or becomes and`],
  'dm-prop-x2': ['rows', `Chain p → q → r → s: FFFF, FFFT, FFTT, FTTT, TTTT
s = F: t is free: 2. s = T: t = F: 4
2 + 4 = **6**`],
  'dm-prop-x3': ['arrow', `¬a: d → b ∨ a becomes d → b, and b → l
d → l: **down, then saved**. Turned round: **not saved, then not down**`],
  'dm-prop-x4': ['rows taut', `Only p = T, q = F can make it false, so φ must be false there
The other 3 rows are free: 2^{3} = **8**`],
  'dm-prop-x5': ['iff', `A ↔ ¬B: exactly one of them is a knight: **different kinds**
C ↔ (A ∨ B): true: **C is a knight**
So **exactly two of the three**`],
  /* predicate logic */
  'dm-pd1': ['quantw', `**∀x (Cat(x) → Black(x))**`],
  'dm-pd2': ['quantn', `**∀x ¬P(x)**`],
  'dm-pd3': ['quanto', `**∀x ∀y Q(x, y)**: Q is always true
**∃y ∀x (P(x) → Q(x, y))**: one y for all is even more`],
  'dm-pd4': ['quantd', `∀x (p(x) → W) = ∀x (¬p(x) ∨ W) = ¬∃x p(x) ∨ W = ∃x p(x) → W
**∀x (p(x) → W) ↔ (∀x p(x) → W)**`],
  'dm-pd5': ['quanto quantn', `I: each x has a y, so some pair exists. II needs one y for all, III a partner for each y
IV = ∀x ∃y R(x, y) = F
**Only I and IV**`],
  'dm-pd6': ['quantd', `Numbers, p even, q odd: each is one of them, but not all even or all odd
**∀x (p(x) ∨ q(x)) → (∀x p(x) ∨ ∀x q(x))**`],
  'dm-pd7': ['world', `Keep only the things for s, t, u: what holds for all still holds
**It is true in some world with at most 3 things**`],
  'dm-pd8': ['quantn', `¬∀x (glitters → gold) = ∃x ¬(glitters → gold)
**∃x (glitters(x) ∧ ¬gold(x))**`],
  'dm-pd9': ['quantn', `¬∀d (Rainy → Cold)
**∃d (Rainy(d) ∧ ¬Cold(d))**`],
  'dm-pd10': ['quantw', `**¬∃x (F(x) ∧ P(x))**`],
  'dm-pd11': ['quantw', `Some A is B: ∧
**∃x (real(x) ∧ rational(x))**`],
  'dm-pd12': ['quantw', `x ≠ 1, and every y that divides x is x or 1
**x is a prime number**`],
  'dm-pd13': ['quantn', `∀x ∃y ∃t ¬F = ¬∃x ∀y ∀t F
**No one can fool everyone all the time**`],
  'dm-pd14': ['quantw', `An ornament is gold or silver, never both
**∀x ((G(x) ∨ S(x)) → P(x))**`],
  'dm-pd15': ['quantn', `¬∀x P(x) = ∃x ¬P(x)
**I and IV**`],
  'dm-pd16': ['quantn', `“Not every” = some graph is not connected
This one says that none is: **∀x (Graph(x) → ¬Connected(x))**`],
  'dm-pd17': ['quantw words', `An animal is a tiger or a lion: ∨. “attack if …”: (hungry ∨ threatened) → attacks
**∀x [(tiger(x) ∨ lion(x)) → ((hungry(x) ∨ threatened(x)) → attacks(x))]**`],
  'dm-pd18': ['quantw', `Every: →. Some: ∧
**∀x [teacher(x) → ∃y [student(y) ∧ likes(y, x)]]**`],
  'dm-pd19': ['quanto world', `**∃y ∀x R → ∀x ∃y R** and **∀x P → ∃x P**
**∃x (P(x) → ∀y P(y))**: if all have P, take anyone. If not, take one without P: the front is false`],
  'dm-pd-m1': ['quantw', `**∃x (Cat(x) ∧ Black(x))**`],
  'dm-pd-m2': ['quantn', `¬∀x ∃y P = ∃x ¬∃y P
**∃x ∀y ¬P(x, y)**`],
  'dm-pd-m3': ['world', `A: nothing is larger than 3: false. B: y = 3: true
**Only B**`],
  'dm-pd-m4': ['quantw', `Only A are B: B → A
**∀x (Vote(x) → Student(x))**`],
  'dm-pd-g1': ['quanto', `I: A loves B, B loves A: each has one. II: nobody is loved by all
**Only I**`],
  'dm-pd-g2': ['quantn', `¬∃s ∀e F(s, e) = ∀s ¬∀e F(s, e)
**∀s ∃e ¬F(s, e)**`],
  'dm-pd-g3': ['arrow world', `x must be even: 2 has 4 above it, 4 has none
**1**`],
  'dm-pd-g4': ['quantd', `∃(P ∧ Q) → ∃P ∧ ∃Q holds, the way back does not
**Only teacher 1**`],
  'dm-pred-x1': ['quantw quanto', `One course for all: ∃y first. “a course that”: ∧. “every student”: →
**∃y (C(y) ∧ ∀x (S(x) → T(x, y)))**
C(y) has no x, so it may stand inside: **∃y ∀x (C(y) ∧ (S(x) → T(x, y)))**`],
  'dm-pred-x2': ['world quantd', `**∀x (P ∨ Q) → (∀x P ∨ ∃x Q)**: if not all have P, one without P has Q
**∃x (P(x) → ∀y P(y))**: take one without P, or anyone if all have it
The others fail in a world with two things`],
  'dm-pred-x3': ['quantn', `¬∀x (P → …) = **∃x (P(x) ∧ ¬∃y (Q(y) ∧ R(x, y)))**
¬∃y (Q ∧ R) = ∀y (Q → ¬R): **∃x (P(x) ∧ ∀y (Q(y) → ¬R(x, y)))**
P has no y, and → without the arrow: **∃x ∀y (P(x) ∧ (¬Q(y) ∨ ¬R(x, y)))**`],
  'dm-pred-x4': ['world', `Each point needs an arrow that does not come back
**Integers with <**: x + 1. **The ring of three**: 0 → 1 → 2 → 0
{0, 1} with ≠: every arrow comes back. ≤ on {0, 1, 2}: 2 has no larger one`],
  'dm-pred-x5': ['quanto', `**∀x ∃y (x + y = 0)**: y = −x
**∃y ∀x (x + y = x)**: y = 0 for all
Third: x = 1 is needed, but 1 + y = 0 for y = −1. Fourth: nothing lies between 1 and 2`],
  /* sets and relations */
  'dm-st1': ['subs', `2^{6} = **64**`],
  'dm-st2': ['props', `**an equivalence relation**`],
  'dm-st3': ['subs', `|A| = |B| = n, and |A ∪ B| = n^{2} lies between n and 2n
n ≤ n^{2} ≤ 2n: n = 1 or 2
**2**`],
  'dm-st4': ['part', `A class = all x with the same f(x)
Every b is reached: **onto**. Different classes, different values: **one-to-one**
So **a bijection**`],
  'dm-st5': ['props', `aRb and bRb give bRa: symmetric
aRb, bRc give cRa, and so aRc: transitive
**Reflexive and circular implies equivalence**`],
  'dm-st6': ['subs', `Each element: in both, only in B, or in none
3^{10} = **59049**`],
  'dm-st7': ['rels', `2^{6} / 2^{9} = **0.125**`],
  'dm-st8': ['ctb', `P: pairs. Q: two numbers f(0), f(1): pairs. S: finite subsets
R: endless 0-1 rows: not countable
**Only P, Q and S**`],
  'dm-st9': ['part', `1 → 6 → 3 → 8 → 4 → 2 → 1: one circle. 5 → 10 → 5: the other
Each number ends in one of them: **2**`],
  'dm-st10': ['props', `a ≤ a: reflexive
(2, 2) R (3, 1) and (3, 1) R (1, 1), but not (2, 2) R (1, 1)
**P is true, Q is false**`],
  'dm-st11': ['subs', `Elements of P are subsets of A: ∅ ∈ P, {5, {6}} ∈ P. ∅ ⊆ everything
IV: 5 itself is not in P
**Only I, II and III**`],
  'dm-st12': ['subs', `0 to 10: 11 numbers
2^{11} = **2048**`],
  'dm-st13': ['props', `a R a is forbidden. Common divisor: both ways. 2 R 6, 6 R 3, but not 2 R 3
**symmetric, but not reflexive and not transitive**`],
  'dm-st14': ['subs', `20 · 19 / 20^{2} = **0.95**`],
  'dm-st15': ['props', `p + r = q + s. For itself: p = q is needed: not reflexive
Swap the pairs: the same: symmetric
**not reflexive, but symmetric**`],
  'dm-st16': ['subs', `|S| = 2^{16}, N = 2^{2^{16}}
Two logarithms: **16**`],
  'dm-st17': ['subs', `Forwards two points can meet: f(1) = f(2), A = {1}, B = {2} breaks the others
Backwards nothing is lost
**f⁻¹(S ∩ T) = f⁻¹(S) ∩ f⁻¹(T) for all S, T ⊆ Y**`],
  'dm-st18': ['rels', `n^{2} − n = 25 − 5 = 20
**2^20**`],
  'dm-st19': ['props', `(x, y) without (y, x): not symmetric. (x, z) and (z, x): not antisymmetric
**neither symmetric nor antisymmetric**`],
  'dm-st20': ['part', `One class: n · n. All alone: only (a, a)
**n² and n**`],
  'dm-st21': ['compo', `f comes last
**f must be onto, g need not be**`],
  'dm-st22': ['part', `Classes: 4: 1. 3 + 1: 4. 2 + 2: 3. 2 + 1 + 1: 6. 1 + 1 + 1 + 1: 1
1 + 4 + 3 + 6 + 1 = **15**`],
  'dm-st-m1': ['incl', `10 + 15 − 4 = **21**`],
  'dm-st-m2': ['subs', `5 · 4 · 3 = **60**`],
  'dm-st-m3': ['rels', `Diagonal fixed, 3 mirror pairs
2^{3} = **8**`],
  'dm-st-m4': ['props', `Reflexive, transitive, (1,2) without (2,1): antisymmetric
**A partial order**`],
  'dm-st-g1': ['onto', `3^{5} − 3 · 2^{5} + 3 · 1 = **150**`],
  'dm-st-g2': ['ctb', `Finite words: **Python programs**. **Pairs of whole numbers**: along the diagonals
Real numbers and all subsets of ℕ: no list holds them`],
  'dm-st-g3': ['part', `Rests by 4: 0, 1, 2, 3: **4**`],
  'dm-st-g4': ['props', `From 1: 3, from 2: 2, from 3: 1
3 + 2 + 1 = **6**`],
  'dm-set-x1': ['rels choose', `4 fields on the diagonal (1 pair each), 6 twins (2 pairs each): d + 2t = 6
d = 4, t = 1: 1 · 6. d = 2, t = 2: 6 · 15. d = 0, t = 3: 1 · 20
6 + 90 + 20 = **116**`],
  'dm-set-x2': ['props', `**R ∩ S** keeps all three properties, **R^{−1}** = R
R ∪ S may miss transitivity. Its **transitive closure** repairs that`],
  'dm-set-x3': ['part', `Classes with at least 2: 5, or 2 + 3
1 + C(5, 2) = **11**`],
  'dm-set-x4': ['onto', `All onto: 3^{5} − 3 · 2^{5} + 3 = 150
f(1) = f(2): like 4 things: 3^{4} − 3 · 2^{4} + 3 = 36
150 − 36 = **114**`],
  'dm-set-x5': ['compo', `**g ∘ f injective: f is**. **g ∘ f surjective: g is**
f onto B: every b is an f(a), so two b with the same g would give two a: **g is injective**`],
  /* orders */
  'dm-po1': ['props', `**reflexive, antisymmetric, transitive**`],
  'dm-po2': ['latt', `lcm(4, 10) = **20**`],
  'dm-po3': ['hasse', `No multiple in the set: 6, 7, 8, 9, 10
**5**`],
  'dm-po4': ['latt', `a below all, e above all, b ≤ c, d beside them
d with b or c: join e, meet a. Nothing is missing: **0**`],
  'dm-po5': ['latt bool', `All ways: 5^{3} = 125
It fails only if x, y, z are the three different middle ones: 3! = 6
(125 − 6) / 125 = 0.952: **1/5 < P < 1**`],
  'dm-po6': ['latt', `{1,2} and {1,3,5} have only {1} in common, and it is missing
With {1} every pair has a meet: **{1}**`],
  'dm-po7': ['props', `0 → 1 → 2: transitive adds 0 → 2, reflexive adds (x, x)
**{ (x, y) : y ≥ x }**`],
  'dm-po8': ['topo', `x first, y last, the n in the middle are free
**n!**`],
  'dm-po9': ['hasse', `2–6, 3–6, 6–12, 12–24
**4**`],
  'dm-po10': ['bool', `**30** = 2 · 3 · 5 and **35** = 5 · 7: every prime once
12 = 2 · 2 · 3 and 18 = 2 · 3 · 3 have a prime twice`],
  'dm-po11': ['topo', `a first. b first: then c, then d, e in any order: 2. c first: b, d, e with b before d: 3
2 + 3 = **5**`],
  'dm-po12': ['chain', `C(4, 2) = **6**`],
  'dm-po13': ['latt bool', `**Finite: the join of all is the greatest**
**Total order: of two, one is join, the other meet**
**Distributive: at most one complement**`],
  'dm-po-m1': ['hasse', `1–2, 1–3, 2–6, 3–6, 3–9, 6–18, 9–18
**7**`],
  'dm-po-m2': ['latt', `gcd(18, 24) = **6**`],
  'dm-po-m3': ['latt', `2 and 3 have no common multiple inside
**{ 1, 2, 3 }**`],
  'dm-po-m4': ['chain', `72 = 2 · 2 · 2 · 3 · 3: 5 primes
5 + 1 = **6**`],
  'dm-po-g1': ['topo', `a first, then 4! = 24. b before d: half. c before e: half again
24 / 4 = **6**`],
  'dm-po-g2': ['hasse', `No multiple inside: 8, 12, 18
**3**`],
  'dm-po-g3': ['bool', `30 / 6 = **5**`],
  'dm-po-g4': ['bool', `24 = 2^{3} · 3: 2 is in it more than once: 2 has no complement
**Distributive, but not complemented**`],
  'dm-pos-x1': ['hasse', `60 = 2^{2} · 3 · 5: exponents (0–2, 0–1, 0–1)
Steps with 2: 2 · 2 · 2 = 8. With 3: 3 · 2 = 6. With 5: 3 · 2 = 6
8 + 6 + 6 = **20**`],
  'dm-pos-x2': ['latt bool', `**a ∨ (a ∧ b) = a**: always
**Finite: join of all, meet of all**
**Distributive: at most one complement**
Distributive itself is extra: the diamond and the pentagon are not`],
  'dm-pos-x3': ['chain', `c = 4 + 1 = 5, w = C(4, 2) = 6, m = 4! = 24
5 + 6 + 24 = **35**`],
  'dm-pos-x4': ['topo', `e last. a and b before c, b before d
b first: a, c, d with a before c: 3. a first: b, then c, d: 2
3 + 2 = **5**`],
  'dm-pos-x5': ['latt', `**Divisors of 36**: lcm and gcd. **Finite subsets of ℕ**: ∪ and ∩ stay finite
{1, 2, 3, 4, 6, 9}: 4 and 6 have no common multiple inside
{2, 3, 6, …}: 2 and 3 have no common divisor inside`],
  /* groups */
  'dm-gp1': ['group', `**a * b = b * a**`],
  'dm-gp2': ['ordk', `12 / gcd(12, 8) = 12 / 4 = **3**`],
  'dm-gp3': ['ordk', `x + x = 0: ℤ_{2}: 2, ℤ_{3}: 1, ℤ_{4}: 2
2 · 1 · 2 = **4**`],
  'dm-gp4': ['group', `Neutral: ∅. A Δ A = ∅: **A is its own inverse**
Associative and closed: **a group**`],
  'dm-gp5': ['selfi', `(xy)^{2} = x^{2}y^{2}: xyxy = xxyy, so yx = xy: **commutative**
x^{2} = 1: **commutative**. 2 elements: cyclic: **commutative**`],
  'dm-gp6': ['lagr', `|H| = 2 or 3: prime: cyclic. G can be S_{3}
**G may not be cyclic, but H is always cyclic**`],
  'dm-gp7': ['lagr', `Divisors of 35: 1, 5, 7, 35
**7**`],
  'dm-gp8': ['group props', `R_{1}: g = e, then g^{−1}, then the product: an equivalence
R_{2}: a R_{2} a needs a = a^{−1}: not reflexive
**Only R_1**`],
  'dm-gp9': ['lagr', `84 / 2 = **42**`],
  'dm-gp10': ['lagr', `1, 3, 5, 15: at least 4, not 15
**5**`],
  'dm-gp11': ['selfi', `x^{2} = y^{2} = e and (xy)^{2} = e: xy = yx
e, x, y, xy: **4**`],
  'dm-gp12': ['group', `(1 ⊕ 1) ⊕ 2 = 2^{2} + 2^{2} = 8, but 1 ⊕ (1 ⊕ 2) = 1 + 5^{2} = 26
**commutative, but not associative**`],
  'dm-gp13': ['gens', `a is neutral. b · b = a: order 2
c: c, b, d, a. d: d, b, c, a
**c and d**`],
  'dm-gp14': ['group', `3 · 7 = 21 = 2 · 10 + 1: 3 has the inverse 7
**3 has no inverse**`],
  'dm-gp15': ['group', `4 · 4 = 16 = 15 + 1. 7 · 13 = 91 = 6 · 15 + 1
**4 and 13**`],
  'dm-gp16': ['gens', `a · a = b, a · b = c, a · c = e: c = a^{3}
c · a = e, c · b = a^{5} = a, c · c = a^{6} = b
**c e a b**`],
  'dm-gp17': ['group', `Associative, neutral: the empty word. No word has an inverse
**a monoid, but not a group**`],
  'dm-gp20': ['ferm', `3^{4} leaves 1. 51 = 4 · 12 + 3
3^{3} = 27 = 5 · 5 + 2: **2**`],
  'dm-gp18': ['gens', `36 = 2^{2} · 3^{2}
36 · 1/2 · 2/3 = **12**`],
  'dm-gp19': ['gens divs', `24 = 2^{3} · 3
(3 + 1) · (1 + 1) = **8**`],
  'dm-gp-m1': ['ordk', `15 / gcd(15, 6) = 15 / 3 = **5**`],
  'dm-gp-m2': ['gens', `20 · 1/2 · 4/5 = **8**`],
  'dm-gp-m3': ['group', `3 · 5 = 15 = 2 · 7 + 1
**5**`],
  'dm-gp-m4': ['group', `ℕ: no negatives. ℤ with ×: 2 has no inverse. {0, 1} with ×: 0 has none
**ℤ with +**`],
  'dm-gp-g1': ['ordk', `12 / gcd(12, k) = 4: gcd = 3: k = 3, 9
**2**`],
  'dm-gp-g2': ['gens', `φ(6) = 6 · 1/2 · 2/3 = **2**`],
  'dm-gp-g3': ['group', `Closed, associative, neutral 0. max(x, 5) = 0 is impossible: no inverse
**A monoid, but not a group**`],
  'dm-gp-g4': ['selfi', `Only e has order 1
8 − 1 = **7**`],
  'dm-grp-x1': ['ordk', `lcm = 12: order 4 in ℤ_{4} (2 elements) with order 3 or 6 in ℤ_{6} (2 + 2)
2 · 4 = **8**`],
  'dm-grp-x2': ['group', `**{1, 3, 5, 7} mod 8**: each is its own inverse
**a + b − 1**: neutral 1, inverse 2 − a
**{2, 4, 6, 8} mod 10**: neutral 6`],
  'dm-grp-x3': ['gens divs', `72 = 2^{3} · 3^{2}: s = 4 · 3 = 12
g = 72 · 1/2 · 2/3 = 24
12 + 24 = **36**`],
  'dm-grp-x4': ['selfi lagr', `**a^{2} = e for all: abelian**
Prime order: an element ≠ e has the order p: **cyclic**`],
  'dm-grp-x5': ['perm', `1 → 5 → 6, 6 → 3 → 4, 4 → 4 → 1: cycle of 3
2 → 6 → 5, 5 → 1 → 2: cycle of 2. 3 stays
lcm(3, 2) = **6**`],
  /* graphs */
  'dm-gr1': ['hand', `2 · 12 = **24**`],
  'dm-gr2': ['circ', `**All degrees are even**`],
  'dm-gr3': ['disc', `9 · 8 / 2 = **36**`],
  'dm-gr4': ['compl', `A^{3} counts walks of 3 steps back home
Each triangle: 3 starts · 2 directions = 6
**trace(A³) / 6**`],
  'dm-gr5': ['euler', `8 − e + 5 = 2
e = **11**`],
  'dm-gr6': ['compl', `Fix the start, forget the direction
**(n − 1)! / 2**`],
  'dm-gr7': ['compl', `99 neighbouring pairs: y = 99. Bubble sort reaches every order: z = 1
99 + 10 · 1 = **109**`],
  'dm-gr8': ['hand', `2 · (10 − 1) = **18**`],
  'dm-gr9': ['planar', `All faces are triangles: e = 3v − 6
3 · 10 − 6 = **24**`],
  'dm-gr10': ['hand', `On a cycle there is always the other way round
**A bridge cannot be part of a simple cycle**`],
  'dm-gr11': ['compl', `n(n − 1)/2 edges, half each: n(n − 1)/4 must be whole
n or n − 1 is divisible by 4
**n leaves the rest 0 or 1 when divided by 4**`],
  'dm-gr12': ['prod', `Sideways 12 · 11, up 12 · 11, diagonal 2 · 11 · 11
132 + 132 + 242 = **506**`],
  'dm-gr13': ['seq', `3, 3, 3, 1, 0, 0: take 3: 2, 2, 0, 0, 0
Take 2: 1, −1: impossible
**3, 3, 3, 1, 0, 0**`],
  'dm-gr14': ['compl', `6 · 6 = **36**`],
  'dm-gr15': ['compl', `n edges = half of n(n − 1)/2: n − 1 = 4
n = **5**`],
  'dm-gr16': ['hand', `Each tree has one edge less than dots
**n − k**`],
  'dm-gr17': ['euler hand', `2e ≥ 3n: e ≥ 3n/2
f = e − n + 2 ≥ n/2 + 2
**In every drawing there are at least n / 2 + 2 faces**`],
  'dm-gr18': ['choose', `C(8, 3) · (1/2)^{3} = 56 / 8 = **7**`],
  'dm-gr19': ['euler', `f = 2 − 10 + 15 = 7, one is the outside
7 − 1 = **6**`],
  'dm-gr20': ['seq', `IV: 8 dots, so no degree 8
II: take 6: 5, 5, 5, 2, 2, 1, 2. Take 5: 4, 4, 1, 1, 1, 1. Take 4: 3, 0, 0, 0, 1: 3 needs three neighbours
**II and IV**`],
  'dm-gr21': ['seq', `Degrees 1 to n − 1: n − 1 values for n dots
**At least two dots have the same degree**`],
  'dm-gr22': ['circ', `K_{90}: degree 89, odd. k-regular: may fall into parts
Complement of C_{25}: 24 − 2 = 22, even and connected
**The complement of a cycle with 25 dots**`],
  'dm-gr23': ['subs', `Sets with fewer than 2 elements can never share two: ∅ and n singles
**n + 1**`],
  'dm-gr24': ['euler', `13 − 19 + f = 2
f = **8**`],
  'dm-gr25': ['hand', `It stood alone: k − 1. It was the middle of a star: all others fall apart: n − 1
**k − 1 and n − 1**`],
  'dm-gr-m1': ['compl', `8 · 7 / 2 = **28**`],
  'dm-gr-m2': ['hand', `15 + 1 = **16**`],
  'dm-gr-m3': ['euler', `f = 2 − 6 + 9 = **5**`],
  'dm-gr-m4': ['circ', `Degree n − 1 must be even
**For odd n**`],
  'dm-gr-g1': ['hand', `9 · 3 = 27 is odd, but the sum is 2 · edges
**No**`],
  'dm-gr-g2': ['disc', `9 · 8 / 2 + 1 = **37**`],
  'dm-gr-g3': ['circ', `Exactly two odd degrees: 3 and 3
**A walk, but it ends at another crossing**`],
  'dm-gr-g4': ['hand', `Dots: 3 · 10 + 1 = 31, bosses 10
31 − 10 = **21**`],
  'dm-gr-x1': ['hand', `4x + 3 · (12 − x) = 40
x = 40 − 36 = **4**`],
  'dm-gr-x2': ['circ', `**K_{7}**: degree 6, every ring is possible. **Q_{4}**: degree 4, a Gray code is the ring
K_{4,6}: degrees even, but the sides 4 and 6 differ: no Hamilton cycle
K_{3,3}: degree 3: no Euler circuit`],
  'dm-gr-x3': ['euler', `p faces with 5 edges, h with 6: 2E = 5p + 6h = 3V, F = p + h
6V − 6E + 6F = 12: 2 · (5p + 6h) − 3 · (5p + 6h) + 6p + 6h = p
p = **12**`],
  'dm-gr-x4': ['span', `Common edge out: a circle of 4 + 3 = 7 edges: 7 ways
Common edge in: one out of 4 and one out of 3: 4 · 3 = 12
7 + 12 = **19**`],
  'dm-gr-x5': ['seq chrom', `**Two dots have the same degree**: degree 0 and n − 1 exclude each other
Not connected: two dots of different parts are neighbours in the complement: **connected**
**Bipartite exactly if there is no odd cycle**`],
  /* matching and colouring */
  'dm-mc1': ['chrom', `**6**`],
  'dm-mc2': ['indep', `**No two of its edges have a common dot**`],
  'dm-mc3': ['chrom', `**4**`],
  'dm-mc4': ['chrom', `No odd cycle, at least one edge: **2**`],
  'dm-mc5': ['hand', `Two trees: each has at most k − 1 edges on k dots, and each crosses every cut
But both may pass through the same dot
**Between every two dots there are 2 paths without a common inner dot**`],
  'dm-mc6': ['indep', `20 − 8 = **12**`],
  'dm-mc7': ['pmat', `5 · 3 · 1 = **15**`],
  'dm-mc8': ['chrom', `n even: 2, n odd: 3, and n − 2⌊n/2⌋ is the rest by 2
**n − 2⌊n / 2⌋ + 2**`],
  'dm-mc9': ['chrom', `Ring of 8: 2 colours. Hub: 1 more
2 + 1 = **3**`],
  'dm-mc10': ['pmat', `4! = **24**`],
  'dm-mc11': ['indep', `11 − 4 = **7**`],
  'dm-mc12': ['indep chrom', `**α + β = n** and **χ ≥ largest clique**
Each colour is used at most α times: **χ · α ≥ n**
χ = largest clique fails for the ring of 5: 3 and 2`],
  'dm-mc13': ['ecol', `Games 9 · 8 / 2 = 36, at most 4 a day
36 / 4 = **9**`],
  'dm-mc-m1': ['chrom', `Odd: **3**`],
  'dm-mc-m2': ['indep', `The smaller side decides: **3**`],
  'dm-mc-m3': ['indep', `10 − 4 = **6**`],
  'dm-mc-m4': ['ecol', `6 · 5 / 2 = 15 edges, 3 of each colour
15 / 3 = **5**`],
  'dm-mc-g1': ['chrom', `A, B, X: a triangle: at least 3. A with C, B, and X, Y, Z: enough
**3**`],
  'dm-mc-g2': ['indep', `S1 and S2 want only P1: one gets nothing
4 − 1 = **3**`],
  'dm-mc-g3': ['indep', `A row of 7 dots: α = 4 (1, 3, 5, 7)
7 − 4 = **3**`],
  'dm-mc-g4': ['indep', `Ring of 5: ⌊5 / 2⌋ = 2, and the sixth friend
2 + 1 = **3**`],
  'dm-mc-x1': ['chrom', `Cycle of 5: 3 colours. u and v see all and each other: 2 more
3 + 2 = **5**`],
  'dm-mc-x2': ['poly', `3^{5} − 3 = **240**`],
  'dm-mc-x3': ['derang', `a_{i} may not go to b_{i}: derangements of 4
(4 − 1) · (2 + 1) = **9**`],
  'dm-mc-x4': ['indep', `**α + β = n**
**Bipartite, all degrees d**: d · |S| edges need at least |S| partners (Hall)
**A tree has at most one**: a leaf has no choice, take it away and go on`],
  'dm-mc-x5': ['indep', `ρ: ⌈7 / 2⌉ + 4 / 2 = 6. α: ⌊7 / 2⌋ + 1 = 4
10 · 6 + 4 = **64**`],
  /* counting */
  'dm-cn1': ['prod', `5! = **120**`],
  'dm-cn2': ['choose', `C(10, 2) = **45**`],
  'dm-cn3': ['prod', `Only sizes matter: 6, 5+1, 4+2, 3+3, 4+1+1, 3+2+1, 2+2+2
**7**`],
  'dm-cn4': ['incl', `4 jobs are free, only the middle computer could stay empty
3^{4} − 2^{4} = **65**`],
  'dm-cn5': ['derang', `Both L go to two of the places 2, 4, 5: C(3, 2) = 3 ways
I, A, C take the other three. Only one of them finds its old place there: 3! − 2! = 4
3 · 4 = **12**`],
  'dm-cn6': ['incl', `⌊500 / d⌋: 166 + 100 + 71 − 33 − 23 − 14 + 4 = **271**`],
  'dm-cn7': ['stars', `Only how many 1s, 2s, 3s: a + b + c = 4
C(4 + 2, 2) = **15**`],
  'dm-cn8': ['divs', `2014 = 2 · 19 · 53
2 · 2 · 2 = **8**`],
  'dm-cn9': ['last', `Ends in 1 or in 2: a(n) = a(n − 1) + a(n − 2)
1, 2, 3, 5, 8, 13, 21, 34, 55, 89: **89**`],
  'dm-cn10': ['stars', `Blue and red on their own, then multiply
**C(n + b − 1, b) · C(n + r − 1, r)**`],
  'dm-cn11': ['choose', `20 steps, 10 of them up
**C(20, 10)**`],
  'dm-cn12': ['choose', `Through the step: C(8, 4) to (4, 4), then from (5, 4): 5 right, 6 up: C(11, 5)
**C(20, 10) − C(8, 4) · C(11, 5)**`],
  'dm-cn13': ['pige', `Boxes: 3 · 5 = 15
15 + 1 = 16: **16**`],
  'dm-cn14': ['prod', `Each couple: nobody, wife alone, both
**3^n**`],
  'dm-cn15': ['stars', `Put k into each bag: m − kn are left
**C(m − kn + n − 1, n − 1)**`],
  'dm-cn16': ['pige', `4 suits, t = 3: 4 · 2 + 1 = 9
**9**`],
  'dm-cn17': ['gaps', `n zeros leave n + 1 gaps
**C(n + 1, k)**`],
  'dm-cn18': ['prod', `The first girl takes 0 to 10, 0 to 15, 0 to 14
11 · 16 · 15 = 2640: **2640**`],
  'dm-cn19': ['stars', `1 for each first: 9 are left
C(9 + 2, 2) = **55**`],
  'dm-cn20': ['derang', `5 · (44 + 9) = **265**`],
  'dm-cn-m1': ['prod', `Two E, two T
6! / (2! · 2!) = **180**`],
  'dm-cn-m2': ['choose', `C(7, 3) = **35**`],
  'dm-cn-m3': ['stars', `C(10 + 2, 2) = **66**`],
  'dm-cn-m4': ['prod', `(4 − 1)! = **6**`],
  'dm-cn-g1': ['prod', `All minus those without a 7
10^{4} − 9^{4} = **3439**`],
  'dm-cn-g2': ['pige', `3 colours, t = 2
3 · 1 + 1 = **4**`],
  'dm-cn-g3': ['incl', `50 + 33 + 20 − 16 − 10 − 6 + 3 = 74
100 − 74 = **26**`],
  'dm-cn-g4': ['choose', `2, 3 or 4 women
C(5, 2) · C(6, 2) + C(5, 3) · 6 + C(5, 4) = 150 + 60 + 5 = **215**`],
  'dm-cnt-x1': ['gaps', `M, S S S S, P P: 7! / (4! · 2!) = 105, and 8 gaps for 4 I
105 · C(8, 4) = **7350**`],
  'dm-cnt-x2': ['stars incl', `y = x − 1: sum 16, each at most 6. Too large: take 7 away
C(19, 3) − 4 · C(12, 3) + 6 · C(5, 3)
969 − 880 + 60 = **149**`],
  'dm-cnt-x3': ['derang choose', `C(6, 2) · D_{4} = 15 · 9 = **135**`],
  'dm-cnt-x4': ['pige', `25 pairs with the sum 51
25 + 1 = **26**`],
  'dm-cnt-x5': ['binom', `x = 2: **Σ 2^k · C(n, k) = 3^n**. x = −1: 0
Derivative at x = 1: **Σ k · C(n, k) = n · 2^{n − 1}**
Choose n of n boys and n girls: **Σ C(n, k)^{2} = C(2n, n)**`],
  /* recurrences */
  'dm-rc1': ['step', `1, 2, 3, 5, 8, 13: **13**`],
  'dm-rc2': ['gf', `**1, 1, 1, 1, …**`],
  'dm-rc3': ['chare', `r^{2} = r + 1: r = (1 ± √5) / 2
A = B = 1: n = 1 gives 1, n = 2 gives 3: fits
**((1 + √5) / 2)^n + ((1 − √5) / 2)^n**`],
  'dm-rc4': ['gf', `1 everywhere: 1/(1 − x). Odd places also n: x + 3x^{3} + 5x^{5} + …
= x(1 + x^{2}) / (1 − x^{2})^{2}
**x(1 + x²) / (1 − x²)² + 1 / (1 − x)**`],
  'dm-rc5': ['gf', `2n: 2x/(1 − x)^{2}. 3: 3/(1 − x) = (3 − 3x)/(1 − x)^{2}
**(3 − x) / (1 − x)²**`],
  'dm-rc6': ['gf', `1/(1 − z)^{3}: 1, 3, 6, 10. Times (1 + z): each plus the one before
a(3) = 10 + 6 = 16, a(0) = 1
16 − 1 = **15**`],
  'dm-rc7': ['last', `Ends in 0: a(n − 1). Ends in 01: a(n − 2)
**a(n) = a(n − 1) + a(n − 2)**`],
  'dm-rc8': ['sums', `Sum of 6k^{2} + 2k = n(n + 1)(2n + 1) + n(n + 1) = 2n(n + 1)^{2}
2 · 99 · 100^{2} = 198 · 10^{4}
K = **198**`],
  'dm-rc9': ['gf', `x^{9} / (1 − x)^{3}: in front of x^{3}
C(3 + 2, 2) = **10**`],
  'dm-rc10': ['last', `Ends in 0: a(n − 1). Ends in 01: a(n − 2). Ends in 11: all 2^{n − 2} words
**a(n) = a(n − 2) + a(n − 1) + 2^n − 2**`],
  'dm-rc11': ['last', `x(n) = x(n − 1) + x(n − 2): 2, 3, 5, 8, 13
**13**`],
  'dm-rc12': ['gf', `1, 2, 3, …: **i + 1**`],
  'dm-rc13': ['sums', `3^{k} + … + 3 + 1 with r = 3
**(3^k + 1 − 1) / 2**`],
  'dm-rc14': ['chare', `r^{2} − 5r + 6 = 0: 2 and 3. A + B = 2, 2A + 3B = 5: A = B = 1
2^{6} + 3^{6} = **793**`],
  'dm-rc15': ['chare', `r^{2} − 4r + 4 = 0: 2 twice: (A + Bn) · 2^{n}. A = 1, B = 2
(1 + 10) · 2^{5} = **352**`],
  'dm-rc16': ['prod', `Two 5s: 1 way. One 5: 0 to 2 twos: 3. No 5: 0 to 5 twos: 6
1 + 3 + 6 = **10**`],
  'dm-rc17': ['chare', `r^{2} − 3r + 2 = 0: 1 and 2: A + B · 2^{n}
**7**, **2^n** and **5 · 2^n − 3** have this form`],
  'dm-rc-m1': ['step', `0, 1, 3, 7, 15, 31
2^{5} − 1 = **31**`],
  'dm-rc-m2': ['step', `2 · 3^{4} = **162**`],
  'dm-rc-m3': ['chare', `r^{2} − 6r + 9 = 0: 3 twice
**(A + Bn) · 3^n**`],
  'dm-rc-m4': ['gf', `C(3 + 2, 3) = **10**`],
  'dm-rc-g1': ['last', `One standing tile or two lying ones: t(n) = t(n − 1) + t(n − 2)
1, 2, 3, 5, 8, 13: **13**`],
  'dm-rc-g2': ['step', `5, 7, 11, 19, 35
2 · 19 − 3 = **35**`],
  'dm-rc-g3': ['last', `s(n) = s(n − 1) + s(n − 2) + s(n − 3): 1, 1, 2, 4, 7, 13, 24, 44, 81
13 + 24 + 44 = **81**`],
  'dm-rc-g4': ['gf', `Bananas 0, 2, 4: cherry 0 or 1: 3 · 2. Bananas 6: no cherry: 1
6 + 1 = **7**`],
  'dm-rec-x1': ['step', `1, 4, 14, 46, 146
5 · 146 − 6 · 46 = **454**`],
  'dm-rec-x2': ['gf', `x^{6} · (1 + 2x + x^{2}) / (1 − x)^{3}: in front of x^{4}
C(6, 2) + 2 · C(5, 2) + C(4, 2)
15 + 20 + 6 = **41**`],
  'dm-rec-x3': ['last', `Ends in 1 or 2: 2 · a(n − 1). Ends in 0: 1 or 2 before it: 2 · a(n − 2)
1, 3, 8, 22, 60, 164, then 2 · (164 + 60) = **448**`],
  'dm-rec-x4': ['chare', `r^{2} − 4r + 4 = 0: 2 twice: (A + Bn) · 2^{n}
**2^n**, **n · 2^n** and **(3 − 5n) · 2^n** fit, n^{2} · 2^{n} does not`],
  'dm-rec-x5': ['gf step', `a_{0} = 1, a_{1} = 1 + 2 = 3, a_{n} = a_{n−1} + 2 · a_{n−2}
1, 3, 5, 11, 21, 43, then 43 + 2 · 21 = **85**`],
  /* island exam */
  'dm-b1': ['rels', `Diagonal fixed, (16 − 4) / 2 = 6 mirror pairs
2^{6} = **64**`],
  'dm-b2': ['hand euler', `e = 12 · 5 / 2 = 30
f = 2 − 12 + 30 = **20**`],
  'dm-b3': ['quantd', `**∀ goes through ∧**, both ways
**∀P ∨ ∀Q → ∀(P ∨ Q)**, only this way
∃ does not go through ∧`],
  'dm-b4': ['ordk', `b = 1, 5 (order 6): a free: 2 · 2 = 4. b = 2, 4 (order 3): a = 1: 2
4 + 2 = **6**`],
  'dm-b5': ['onto', `3^{5} − 3 · 2^{5} + 3 = **150**`],
  'dm-b6': ['planar', `K_{3,3} has no triangle: at most 2 · 6 − 4 = 8 edges, but it has 9
**K_3,3**`],
  'dm-b7': ['incl', `50 + 33 + 20 − 16 − 10 − 6 + 3 = 74
100 − 74 = **26**`],
  'dm-b8': ['chare', `r^{2} = r + 2: 2 and −1. A + B = 0, 2A − B = 1: A = 1/3, B = −1/3
**(2^n − (−1)^n) / 3**`],
};
module.exports = { rules, how };
