/* Theory of Computation, the exam way: see dl.cjs for the form */
const rules = {
  /* finite automata */
  count: ['States of a DFA', 'one state for each thing that must be remembered', 'Then merge states that behave alike, and add a trap if words can be lost.'],
  modk: ['Counting modulo k', 'k states', 'Two counters at once: k · m pairs, then merge what behaves alike.'],
  subset: ['NFA → DFA', 'a DFA state is a set of NFA states: at most 2^{n}', 'After each letter add what ε reaches. Yes, if one state of the set says yes.'],
  compl: ['Complement of a DFA', 'swap yes and no: the same number of states', 'Only with a complete DFA, never with an NFA.'],
  fromend: ['n-th letter from the end is a', 'DFA 2^{n} states,   NFA n + 1', ''],
  factor: ['Words that contain a pattern of n letters', 'n + 1 states: how much of it has just been seen', ''],
  product: ['Two DFAs together', 'pairs of states: at most m · n', 'For ∪, ∩, −.'],
  merge: ['Smallest DFA', 'merge states that no word can tell apart', 'First yes from no (or by outputs), then split as long as two go to different groups. Classes of Myhill and Nerode.'],
  out: ['Output machines', 'Moore: n + 1 outputs,   Mealy: n outputs', ''],
  /* regular expressions */
  read: ['Reading an expression', '+: or.   Side by side: one after the other.   *: any number, also none', ''],
  star: ['Stars', '(a + b)* = (a*b*)* = (b*a)*b*,   (ab)*a = a(ba)*', '∅* = ε* = ε,  ∅ · r = ∅.'],
  arden: ['Arden', 'X = P · X + Q gives X = P* · Q', 'If P does not make ε.'],
  testw: ['Are two expressions equal?', 'look for the shortest word that only one of them makes', ''],
  cword: ['Counting words', 'f(n) = one term for each last piece', 'No two a side by side: f(n) = f(n − 1) + f(n − 2).'],
  /* regular or not */
  regt: ['Regular?', 'finite memory is enough', 'Yes: rests, bounded differences, finite sets. No: comparing two numbers without limit, growing gaps (primes, squares).'],
  shrink: ['w and w^{R} with a free part', 'let w be one letter and let the free part take the rest', 'Works if the free part stands between them or on both sides.'],
  closr: ['Regular languages are closed under', '∪ ∩ − complement · * reverse, images', 'Not regular: L ∩ regular is not regular. Subsets and endless unions can be anything.'],
  pumpr: ['Pumping lemma', 'w = xyz, |xy| ≤ p, |y| ≥ 1: all x y^{i} z in L', 'Every regular language has it, so it only proves “not regular”. p can be the number of states.'],
  /* grammars */
  deriv: ['What does a grammar make?', 'say what each variable stands for, from the inside out', 'S → aSb: pairs around. S → aS: one after the other.'],
  cnf: ['Chomsky normal form', 'word of length n: 2n − 1 steps', 'n − 1 times A → BC, n times A → a. Height h: at most 2^{h − 1} letters.'],
  ambg: ['Ambiguous', 'one word with two parse trees', 'Count the trees: for each operator or cut at the top multiply left and right.'],
  catl: ['S → SS | a', 'trees: Catalan numbers 1, 1, 2, 5, 14, 42', 'Also the balanced bracket words with n pairs.'],
  eps: ['Removing ε-rules', 'write every version with and without the variables that can vanish', 'Equal versions count once, and A → ε goes.'],
  /* push-down */
  pile: ['One stack', 'push for one block, pop for the other: one comparison', 'Nested or side by side: yes. Crossing or three equal numbers: no.'],
  det: ['Deterministic PDA', 'no guessing: each move is forced', 'wcw^{R} yes, ww^{R} no. Closed under complement and ∩ regular, not under ∪ and ∩.'],
  power: ['Who is stronger?', 'DFA = NFA,   DPDA < NPDA,   TM = NTM', 'Two stacks or a queue: Turing machine. A stack with a limit: finite automaton.'],
  /* context-free or not */
  cfcl: ['Context-free languages are closed under', '∪ · * reverse, images, and ∩ with regular', 'Not under ∩ and complement.'],
  diff: ['“Not equal” is easy', 'guess the place, or compare once: context-free', 'So the complement of a^{n}b^{n}c^{n} and of ww is context-free.'],
  one: ['One letter only', 'context-free = regular', ''],
  order: ['From small to large', 'regular, DCFL, context-free, context-sensitive, recursive, RE', ''],
  /* Turing machines */
  rec: ['Recursive and RE', 'recursive: always stops.   RE: says yes in the end, may run for ever on no', 'L and its complement both RE: L is recursive.'],
  clos: ['Closed under', 'recursive: everything, complement too.   RE: ∪ ∩ · *, not complement', 'RE − recursive is RE. Recursive − RE need not be.'],
  sim: ['Follow the machine', 'one line for each round', ''],
  models: ['Variants', 'more tapes, guessing, two stacks: the same power', 'Only the cells of the input: context-sensitive. Never left: regular.'],
  enumr: ['Printing machines', 'in order of length: recursive.   In any order: RE', ''],
  /* undecidable */
  rice: ['Rice', 'every non-trivial question about L(M) is undecidable', 'Trivial: true for all or for none. Questions about the text of M or about a fixed number of steps are decidable.'],
  steps: ['A limit of k steps', 'just run it: decidable', 'In k steps M sees at most k letters, so finitely many words are enough.'],
  reduc: ['A ≤ B', 'B easy: A easy.   A hard: B hard', 'Easy: decidable or RE. The same for both complements.'],
  halt: ['Halting problem', 'undecidable, but RE', 'So its complement is not RE.'],
  cfgq: ['Questions about grammars', 'decidable: member, empty, finite.   Undecidable: all words, equal, ambiguous, regular', 'For DFA and NFA everything is decidable.'],
  cntb: ['Countable', 'machines, grammars, finite words and sets', 'Uncountable: all languages, all subsets of an infinite set.'],
  pcp: ['Dominoes of Post', 'top and bottom must have equally many of each letter', 'With one letter only the lengths count: decidable.'],
};
const how = {
  /* finite automata */
  'toc-fa1': ['count', `**For each letter exactly one arrow goes out**`],
  'toc-fa2': ['modk', `**5** rests`],
  'toc-fa3': ['factor', `3 + 1 = **4**`],
  'toc-fa4': ['modk', `Number of a modulo 6: yes for 2 and 4
No two rests behave alike: **6**`],
  'toc-fa5': ['count', `0, 1 or 2 ones at the end, and the trap
3 + 1 = **4**`],
  'toc-fa6': ['count', `0, 1, 2 letters: 3. After the a: 0, 1, 2, 3 more: 4. Trap: 1
3 + 4 + 1 = **8**`],
  'toc-fa7': ['count', `Remember the rearrangement so far
5! = **120**`],
  'toc-fa8': ['modk', `n rests, and ε has the rest 0 but is not in L: a start of its own
**n + 1**`],
  'toc-fa9': ['modk', `3 · 5 = **15**`],
  'toc-fa10': ['modk', `6 · 8 = **48**`],
  'toc-fa11': ['count', `Start, last letter 0 or 1 (no), 00 or 11 (yes)
1 + 2 + 2 = **5**`],
  'toc-fa12': ['subset', `**k ≤ 2^n**`],
  'toc-fa13': ['count', `The longest word has n letters: a way of n + 1 states
**n + 1**`],
  'toc-fa14': ['compl', `**all words that are not in L**`],
  'toc-fa15': ['count', `Product modulo 7: 1 to 6, never 0
**6**`],
  'toc-fa16': ['merge', `By outputs: {A, B, C, E}, {D, H}, {F}, {G}
With 0: A, C go to F, B, E go to D: split
{A, C}, {B, E}, {D, H}, {F}, {G}: **5**`],
  'toc-fa17': ['subset', `**A DFA is an NFA**. **One way to a yes state is enough**
At most 2^{6} = 64 states, and ε-arrows can be removed`],
  'toc-fa-m1': ['count', `Start, trap (begins with b), last letter a, last letter b
**4**`],
  'toc-fa-m2': ['subset', `Start: 1, 2, 3. With a: 5 and 4. ε from 4: 1, 2, 3
**5**`],
  'toc-fa-m3': ['out', `**n + 1**`],
  'toc-fa-m4': ['modk merge', `2 · 2 pairs, but odd with last a or last b behave alike
4 − 1 = **3**`],
  'toc-fa-g1': ['modk', `Total modulo 5: **5**`],
  'toc-fa-g2': ['factor', `Nothing, 1, 10, 101
3 + 1 = **4**`],
  'toc-fa-g3': ['merge', `0 and 2 behave alike, 1 and 3 behave alike
**2**`],
  'toc-fa-g4': ['count', `Ends in 00: none, one, two or more 0s at the end
**3**`],
  'toc-fa-x1': ['merge product', `L₁ ends in 00 or is 0…0: 3 states
With even length: 6 pairs, two times two behave alike: 4. The union: 4, too: **equal**
L₁ backwards begins with 00: nothing, 0, yes, trap: 4 > 3: **smaller**`],
  'toc-fa-x2': ['modk', `|w| = n_{a} + n_{b}. Add both: 2n_{a} ≡ 2 (mod 4): n_{a} is odd
Length modulo 4 and n_{a} modulo 2
4 · 2 = **8**`],
  'toc-fa-x3': ['subset merge', `Start A = {0, 2} (yes). With a: B = all four (yes), with b: C = {3}
C with a: D = {1, 3}, D with a: E = {1, 2, 3} (yes), C and D with b: ∅
A, B, E go to a yes set with a and to C with b: one state
ABE, C, D, ∅: **4**`],
  'toc-fa-x4': ['count', `All: 2^{4} · 4 = 64
Empty: 16 (no yes state) + 4 (q₁ never reached) = 20. Only {ε}: 1
64 − 20 − 1 = **43**`],
  'toc-fa-x5': ['compl subset', `**Complement: the same n states**. A DFA is an NFA: **at most n**
Swapping an NFA is wrong, and an NFA may be much smaller`],
  'toc-fa-x6': ['merge', `One more 0 doubles the rest. Two or more letters: only the rest modulo 3 counts
Multiples of 3: 0 says yes, 6 after one 0, 3 and 9 after two: 3 groups. Rest 1, rest 2: 2 groups
3 + 2 = **5**`],
  'toc-fa-x7': ['fromend merge', `Only the last three letters count, with 0s in front of short words
ε = 000: **yes**. 0110 ends in 110: **yes**. 10 = 010, not 110
2^{3} = 8 classes, not 7`],
  'toc-fa-x8': ['product subset', `**∩: at most m · n**
L₁L₂: an ε-arrow from the first to the second: **m + n for an NFA**
A union can be Σ*: 1 state. A DFA for L₁L₂ may need far more`],
  /* regular expressions */
  'toc-re1': ['read', `a*, then b, then one letter: aa · b · a
**aaba**`],
  'toc-re2': ['star', `**Exactly one word, the empty word**`],
  'toc-re3': ['read', `Two free letters before ab
2^{2} = **4**`],
  'toc-re4': ['read', `L₁: an odd number of a
Length 1 to 4: 2^{0} + 2^{1} + 2^{2} + 2^{3} = **15**`],
  'toc-re5': ['read', `All: 63. r: 1 + 5 + 5 = 11. s: 5 + 5 words, 0 and 1 again in r
New in s: 01*, 10* with length 2 to 5: 4 + 4 = 8
63 − 11 − 8 = **44**`],
  'toc-re6': ['read', `00 … 11 or 11 … 00, anything around and between
**(0+1)*(00(0+1)*11 + 11(0+1)*00)(0+1)***`],
  'toc-re7': ['read testw', `1s in pairs, 0s everywhere. The others miss 0 or 110 or make an odd number
**0*(10*10*)***`],
  'toc-re8': ['read', `**All words with at least two 0s**`],
  'toc-re9': ['star', `0*(10*)* makes every word, and so does
**(1*0)*1***`],
  'toc-re10': ['star', `∅ · L₂* = ∅, ∅* = { ε }
**{ ε }**`],
  'toc-re11': ['testw', `Length 0 to 2 all work. bab does not
**3**`],
  'toc-re12': ['read', `**abaabaaabaa** = ab · aa · baa · ab · aa
**aaaabaaaa** = aa · aa · baa · aa. **baaaaabaa** = baa · aa · ab · aa`],
  'toc-re13': ['fromend', `n = 2: 2^{2} = **4**`],
  'toc-re14': ['count', `At least one letter: nothing read, something read
**2**`],
  'toc-re15': ['factor', `Nothing, 1, 10
2 + 1 = **3**`],
  'toc-re16': ['factor compl', `Contains 0011: 4 + 1 = 5, the complement has as many
**5**`],
  'toc-re17': ['count', `Lengths 3a + 5b: 0, 3, 5, 6, 8, 9, …: all from 8 on
States 0 to 8: **9**`],
  'toc-re18': ['read testw', `Rest 0, with 1 to rest 1, with 0 to rest 2, loops in between
**(0 + 1(01*0)*1)***, **(0 + 11 + 10(1 + 00)*01)***, **(0*(1(01*0)*1)*)***
The last one makes 11100 = 28`],
  'toc-re19': ['fromend', `n = 3: 2^{3} = **8**`],
  'toc-re-m1': ['star', `**(a*b*)***`],
  'toc-re-m2': ['read', `0, 1, 2 or 3 letters a
**4**`],
  'toc-re-m3': ['arden', `P = a, Q = b
**a*b**`],
  'toc-re-m4': ['cword', `Last piece b or aa: 1, 1, 2, 3, 5, 8, 13
5 + 8 = **13**`],
  'toc-re-g1': ['read', `An x before a y, or a y before an x
**(x + y)*x(x + y)*y(x + y)* + (x + y)*y(x + y)*x(x + y)***`],
  'toc-re-g2': ['cword', `Without bb: 1, 2, 3, 5, 8, 13, 21
8 + 13 = **21**`],
  'toc-re-g3': ['fromend', `n = 4: 2^{4} = **16**`],
  'toc-re-g4': ['read', `Every word with an a has a first a
**They are the same: both are all words with at least one a**`],
  'toc-re-x1': ['cword', `Last piece of 2 letters (2 kinds) or 3 letters: c(n) = 2 · c(n − 2) + c(n − 3)
1, 0, 2, 1, 4, 4, 9, 12, 22
2 · 12 + 9 = **33**`],
  'toc-re-x2': ['testw star', `r = a, s = b. **(a*b)* = (a + b)*b + ε**: empty or ends in b
**(ab)*a = a(ba)***. **ab + b = (a + ε)b**
a*(ba)* never makes bb`],
  'toc-re-x3': ['read', `Alternating words: pairs, perhaps one letter in front, one behind
**(0 + ε)(10)*(1 + ε)** and **(1 + ε)(01)*(0 + ε)**`],
  'toc-re-x4': ['count', `Last two letters: none is 0, last is 0, the one before is 0, both are 0. And found
4 + 1 = **5**`],
  'toc-re-x5': ['merge', `Every a needs a b at once
After b nothing is owed: **L**. After a: **b(ab + b)***. After aa: **∅**
So three sets, not four`],
  'toc-re-x6': ['star', `a∅ = ∅, (ε + ∅)* = ε, so ε · b* = b*
**(ε + a∅)* b***`],
  'toc-re-x7': ['testw', `Length up to 3 works: aba = ab · a, bab = b · ab
abab = (ab)², abba: after bb no a can follow an a: not in L
**4**`],
  'toc-re-x8': ['read', `P: each b stands behind an a. Q: each b stands before an a: **Q is P backwards**
No bb, begins and ends with a: **aba is in both**
P without Q: **ends with b**. b itself is in neither`],
  /* regular or not */
  'toc-rg1': ['regt', `n and m have nothing to do with each other: a*b*
**a^nb^m with n, m ≥ 0**`],
  'toc-rg2': ['pumpr', `**To show that a language is not regular**`],
  'toc-rg3': ['regt', `Finite: **Yes, always**`],
  'toc-rg4': ['closr', `I: a^{n}b^{n} and its complement give Σ*. II: { ab }, { aabb }, …
**Neither is true**`],
  'toc-rg5': ['closr', `L = Σ* gives the palindromes of even length
**{ w w^R : w is in L }**`],
  'toc-rg6': ['pumpr', `b^{10} is the shortest b-word and cannot be pumped: p > 10
**24**`],
  'toc-rg7': ['regt', `S1: a^{n}b^{n}. S2: (ab)*
**Only S2**`],
  'toc-rg8': ['closr compl', `I: an NFA can get stuck. II: A = ∅: A ∩ B = ∅
**Only II is true**`],
  'toc-rg9': ['shrink regt', `L_1: first letter = last letter. L_2 compares. L_3 = a*b*c*
**Only L_1 and L_3**`],
  'toc-rg10': ['regt', `011 opens a block of 1s, 110 closes it: difference at most 1. 000 and 111 can pile up
**L_1 is regular, L_2 is not**`],
  'toc-rg11': ['regt', `Number of b modulo 3: 3 states
**The words over { a, b } with 3k + 1 letters b, for some k ≥ 0, are a regular language**`],
  'toc-rg12': ['closr', `L_1 = 0*1*0* is regular, so its complement is regular
**The complement of L_1 is context-free but not regular**`],
  'toc-rg13': ['closr', `P = p*q*, Q = p^{n}q^{n} breaks the others
**Σ* − P**`],
  'toc-rg14': ['regt', `**Every finite subset of a language that is not regular is regular**`],
  'toc-rg15': ['shrink', `x in the middle: first letter = last letter
**{ w x w^R : x, w not empty }**`],
  'toc-rg16': ['cntb regt', `An infinite language has uncountably many subsets, but there are only countably many machines. Finite: regular
**Both are true**`],
  'toc-rg17': ['shrink', `L_1: begins and ends with a. L_2: first = last letter, at least 3 letters
Both **regular**, so both **context-free**, and **the mixed statement** holds, too`],
  'toc-rg18': ['regt', `S1: an even number of 0s. S2: the last block is the sum of two
**Only S1**`],
  'toc-rg19': ['regt', `**n ≤ 1000**: finite. **i + j even**: rests. **Difference at most 2**: 5 states and a trap`],
  'toc-rg-m1': ['regt', `Squares: the gaps grow
**{ a^(n²) : n ≥ 0 }**`],
  'toc-rg-m2': ['closr', `a^{n}b^{n} becomes 2n zeros
**{ 0²ⁿ : n ≥ 0 }, which is regular**`],
  'toc-rg-m3': ['pumpr', `**Every regular language has it**. **Finite: p longer than the longest word**
**p = number of states**. Some languages that are not regular have it, too`],
  'toc-rg-m4': ['product', `Contains ab: 3. Even length: 2
3 · 2 = **6**`],
  'toc-rg-g1': ['regt', `Depth 0, 1, 2, 3 and a trap
**Yes: a DFA can count from 0 to 3 and needs only a few states**`],
  'toc-rg-g2': ['closr', `L regular would give L ∩ a*b* = aⁿbⁿ regular
**L is not regular, because regular languages are closed under intersection and aⁿbⁿ is not regular**`],
  'toc-rg-g3': ['modk', `Rest modulo 5, new rest = 2r + b
**5**`],
  'toc-rg-g4': ['regt', `All lengths except 1. Primes, squares and powers of two have growing gaps
**Words whose length can be written as 2i + 3j with i, j ≥ 0**`],
  'toc-reg-x1': ['regt', `**First halves**: run the DFA, and count backwards from the yes states
**xx ∈ L**: remember where x leads from every state. **Rotations**: guess the state in the middle
xx with x ∈ L compares two halves: not regular`],
  'toc-reg-x2': ['regt', `**i − j divisible by 3**: i modulo 3. **i · j even**: both parities
A fixed difference needs i itself: not regular`],
  'toc-reg-x3': ['shrink', `**xww^{R}y**: a double letter in the middle: Σ⁺(aa + bb)Σ⁺
**xwwy**: every long word contains a square: only finitely many are missing
wxw and ww^{R}x must compare without limit`],
  'toc-reg-x4': ['pumpr', `bab (length 3) cannot be pumped: it is the only word with b in front
aab*: the b can be pumped from length 3 on, but p > 3
p = **4**`],
  'toc-reg-x5': ['closr', `**Complement of N**: otherwise N would be regular
**R finite**: N = (R ∪ N) minus finitely many words
An infinite R can swallow N: Σ* ∪ N = Σ*`],
  'toc-reg-x6': ['regt', `U: every i except 1. V: divisible by all primes: only 0. W: primes
**Only U and V are regular**`],
  'toc-reg-x7': ['merge modk', `Only a so far: 3 rests. After the first b: 3 rests. a after b: trap
3 + 3 + 1 = **7**`],
  'toc-reg-x8': ['regt', `Take one word away: still infinite and regular
**Every infinite regular language has a proper subset that is infinite and regular**`],
  /* grammars */
  'toc-cf1': ['deriv', `One a in front, one b behind, n times
**a^nb^n with n ≥ 0**`],
  'toc-cf2': ['cnf', `2 · 8 − 1 = **15**`],
  'toc-cf3': ['ambg', `**If a word has two different parse trees**`],
  'toc-cf4': ['cnf', `n = 90
2 · 90 − 1 = **179**`],
  'toc-cf5': ['deriv', `X: a*(a + b)b*. S puts more a in front and b behind
**a*(a+b)b***`],
  'toc-cf6': ['deriv', `n times ab on the left, n times cT on the right, each T with its own number of b
**(ab)^n cb^m1 cb^m2 … cb^mn**`],
  'toc-cf7': ['deriv', `X: at least one a. Y: a^{n}b^{n}
**a^mb^n with m > n, n ≥ 0**`],
  'toc-cf8': ['deriv', `No rule brings more b than a. babba has 3 b and 2 a
**babba**`],
  'toc-cf9': ['deriv', `G1: a^{n}c^{m}b^{n}, G2: b^{n}c^{m}a^{n}. Both: n = 0: c*
**Not finite, but regular**`],
  'toc-cf10': ['deriv', `Write a or b, or stop
**All words over { a, b }**`],
  'toc-cf11': ['deriv', `G1: a*, then at least one b. G2: begins with a or b: not empty
**{ a^mb^n : m ≥ 0 and n > 0 } and { a^mb^n : m > 0 or n > 0 }**`],
  'toc-cf12': ['deriv', `The same letter on both sides, one letter in the middle
**All palindromes of odd length**`],
  'toc-cf13': ['deriv', `S: as many a as b. Only aabbab has 3 and 3
**aabbab**`],
  'toc-cf14': ['ambg', `S → aB, B → aBB: bbab = b · bab or bba · b
**2**`],
  'toc-cf15': ['ambg det', `S → SS, S → ε: I. aabb is missing: not II. (ab + ba)* is regular: III
**Only I and III**`],
  'toc-cf16': ['modk', `Each a: S → A → B → S. b changes nothing
**N_a(w) = 3k for some k ≥ 0**`],
  'toc-cf17': ['catl', `5 letters, 4 splits
5 + 2 + 2 + 5 = **14**`],
  'toc-cf18': ['deriv regt', `**S → aS | bS | ε**: all words. **S → aSa | a**: an odd number of a
**S → SS | a | b**: all words except ε`],
  'toc-cf-m1': ['deriv', `4 times S → aSb, once S → ε
4 + 1 = **5**`],
  'toc-cf-m2': ['ambg', `a + a + a: either + can be at the top
**S → S + S | a**`],
  'toc-cf-m3': ['ambg', `+ at the top: 1 · 1. * at the top: 1 · 1
1 + 1 = **2**`],
  'toc-cf-m4': ['deriv', `a^{n}b^{m} with n ≤ m ≤ 2n
**aabbb**: 2 ≤ 3 ≤ 4. **abb**: 1 ≤ 2 ≤ 2`],
  'toc-cf-g1': ['ambg', `**The grammar is ambiguous: an else can belong to either if**`],
  'toc-cf-g2': ['deriv', `E → E + T, E → T, T → F, F → n, T → T * F, T → F, F → n, F → n
**8** steps`],
  'toc-cf-g3': ['deriv', `The same letter outside, one letter or nothing in the middle
**S → aSa | bSb | a | b | ε**`],
  'toc-cf-g4': ['catl', `3 pairs
C(6, 3) / 4 = **5**`],
  'toc-cfg-x1': ['ambg', `Two of the three a own a b. Which one is alone?
First, second or third: each gives one tree: **3**`],
  'toc-cfg-x2': ['deriv ambg', `Equal letters are peeled off, two different ones must come: **w ≠ w^{R}**
The outermost different pair decides: one tree: **unambiguous**
The palindromes are not regular, so the rest is not regular`],
  'toc-cfg-x3': ['eps', `S → A B A C: ABAC, BAC, AAC, ABC, AC, BC, C: 7 (AC twice)
A: aA, a. B: bB, b. C: c
7 + 2 + 2 + 1 = **12**`],
  'toc-cfg-x4': ['ambg det', `One run for each word gives one tree: **regular: always unambiguous**, **DCFL: too**
One ambiguous grammar says nothing about the language, and nobody can decide ambiguity`],
  'toc-cfg-x5': ['deriv', `Even length 2k: always an even number of 1s: 1 + 2 + 4 + 8 = 15
Odd length 2k + 1: the middle must be 0: 1 + 2 + 4 + 8 = 15
15 + 15 = **30**`],
  'toc-cfg-x6': ['deriv', `A: aⁿbⁿ with n ≥ 1. S: a row of A, each with its own n
**{ aⁿ¹bⁿ¹aⁿ²bⁿ² … aⁿᵏbⁿᵏ : k ≥ 0 and every nᵢ ≥ 1 }**`],
  'toc-cfg-x7': ['cnf', `Steps 2 · 16 − 1 = **31**, all trees with **31 inner nodes**
2^{h − 1} ≥ 16: **h ≥ 5**. A stick: **h ≤ 16**`],
  'toc-cfg-x8': ['ambg', `5 trees: 9 − (4 − 3 − 1) = 9, 9 − (4 − (3 − 1)) = 7
(9 − 4) − (3 − 1) = 3, ((9 − 4) − 3) − 1 = 1, (9 − (4 − 3)) − 1 = 7
9, 7, 3, 1: **4** values`],
  /* push-down */
  'toc-pd1': ['pile', `**A stack**`],
  'toc-pd2': ['pile', `4 − 1 = **3**`],
  'toc-pd3': ['det', `Nothing marks the middle
**w w^R, w over { a, b }**`],
  'toc-pd4': ['det', `A DFA is a PDA that never uses its stack
**Any regular language**`],
  'toc-pd5': ['power', `**Deterministic and nondeterministic push-down automaton**`],
  'toc-pd6': ['det', `The 2 marks the middle
**recursive, and a deterministic context-free language**`],
  'toc-pd7': ['power', `**D_f = N_f and D_p ⊂ N_p**`],
  'toc-pd8': ['det', `# marks the middle. ww is not context-free at all
**L_2 is a deterministic context-free language**`],
  'toc-pd9': ['power', `**Every nondeterministic PDA can be turned into an equivalent deterministic PDA**`],
  'toc-pd10': ['det', `Say yes while reading a, and push: no guess: I. But a top-down parser must see past all a: III
**Only I and III**`],
  'toc-pd11': ['det', `ww^{R}: guess. w#w^{R}: marked. ww: not context-free
**Only L_2**`],
  'toc-pd12': ['power', `Finitely many piles: state and pile together
**regular**`],
  'toc-pd13': ['pile', `2 a and 4 b, never below empty: aabbbb, ababbb, abbabb
**3**`],
  'toc-pd14': ['det', `**aⁿb²ⁿ**, **w c w^{R}**, **as many a as b**: each move is forced
aⁿbⁿ or aⁿb²ⁿ needs a guess at the first b`],
  'toc-pd-m1': ['pile', `4 − 2 = **2**`],
  'toc-pd-m2': ['power', `**They accept exactly the same languages**`],
  'toc-pd-m3': ['det', `**{ w wᴿ : w over { a, b } }**`],
  'toc-pd-m4': ['power', `**As strong as a Turing machine**`],
  'toc-pd-g1': ['det', `Push the opening tag, compare with the closing one
**A deterministic PDA**`],
  'toc-pd-g2': ['pile', `4 a and 2 b: aaaabb, aaabab, aabaab
**3**`],
  'toc-pd-g3': ['power', `**As strong as a Turing machine**`],
  'toc-pd-g4': ['det', `Compare a with b, or b with c? Decide at the first a
**It is context-free, but only a guessing PDA can accept it**`],
  'toc-pda-x1': ['pile', `Every b takes an X: m ≤ n. X may also be thrown away: m < n is fine. At least one b
**{ aⁿbᵐ : n ≥ m ≥ 1 }**`],
  'toc-pda-x2': ['det', `**D₁ ∩ R**, **D₁ − R** = D₁ ∩ complement of R, **Σ* − D₁**
Two stacks would be needed for ∩ of two of them, a guess for ∪`],
  'toc-pda-x3': ['power', `Contents: 1 + 2 + 4 + 8 = 15
4 · 15 = **60**`],
  'toc-pda-x4': ['det', `**aᵐbⁿ with m ≠ n** and **n_{a} ≠ n_{b}**: one comparison, no guess
i ≠ j or j ≠ k: its complement would give aⁿbⁿcⁿ`],
  'toc-pda-x5': ['pile', `One kind of plate is only a number. Here the order of w counts
**{ wcw^R : w ∈ {a, b}* }**`],
  'toc-pda-x6': ['power det', `**Nondeterministic: both ways are equal**
**aⁿbⁿ, n ≥ 1**: stop when it is empty
Empty: no move is left, so **no word is the beginning of another**`],
  'toc-pda-x7': ['catl', `k pairs of a and b, c anywhere: C(5, 2k) · Catalan(k)
1 · 1 + 10 · 1 + 5 · 2 = **21**`],
  'toc-pda-x8': ['pile', `**j = i + k**: aⁱbⁱ · bᵏcᵏ
**k = i + j**: push for a and b, pop for c`],
  /* context-free or not */
  'toc-cl1': ['pile', `**a^nb^nc^n**`],
  'toc-cl2': ['cfcl', `**intersection**`],
  'toc-cl3': ['pile diff', `False: **neither L_1 nor L_2**: L_2 compares once
False: **L_2 ∩ L_3 = aⁿbⁿcⁿ** is not context-free
False: **the complement of ww is context-free**`],
  'toc-cl4': ['cfcl closr', `**Second**: the complement of a union of complements is L_1 ∩ L_2
**Third**: L_2 and its complement together are Σ*. **Fourth**: both parts together are L_2
The first needs the complement of L_2`],
  'toc-cl5': ['cfcl', `L_1 − L_2 = L_1 ∩ complement of L_2
**L_1 − L_2**`],
  'toc-cl6': ['pile', `**w w^{R} x x^{R}**: side by side. **w x x^{R} w^{R}**: nested. **w x w^{R}**: even regular (w empty)
w x w^{R} x^{R}: crossing`],
  'toc-cl7': ['shrink diff', `L_1: x is one letter: the last letter appears before. L_2: guess the place where they differ
**L_1 is regular and L_2 is context-free**`],
  'toc-cl8': ['pile', `w … w^{R} and aⁿ … bⁿ cross
**{ w a^n w^R b^n : n ≥ 0 }**`],
  'toc-cl9': ['pile', `I: m + p = n + q: push and pop. II: side by side. III: three equal. IV: a product
**Only I and II**`],
  'toc-cl10': ['cfcl', `∪ yes, ∩ = aⁿbⁿcⁿ
**Only I**`],
  'toc-cl11': ['cfcl', `III: L_1 ∩ complement of R
**I and III**`],
  'toc-cl12': ['pile one', `a^{p}: one letter, not regular: not context-free. L_2: one comparison. L_3: three. L_4: no guess
**Only III and IV**`],
  'toc-cl13': ['pile', `L_1: push a and b, pop c. L_2: a = b as well: a second comparison
**L_1 is context-free, L_2 is not**`],
  'toc-cl14': ['pile', `L_1 nested, L_2 crossing, L_3 one comparison
**Only L_1 and L_3**`],
  'toc-cl15': ['pile', `L_3: three equal numbers
**All three are context-free**`],
  'toc-cl16': ['pile', `Each compares i with j once
**All of them are context-free**`],
  'toc-cl17': ['pile', `L_1: push the first 0s, pop for the 1s, pop for the last 0s: works
L_2, L_3: after the 1s the pile is empty, and the last block must still be compared
**Only L_2 and L_3**`],
  'toc-cl18': ['cfcl', `L_1 ∩ L_2 = aⁿbⁿcⁿ
**L_1 ∩ L_2 is context-free**`],
  'toc-cl19': ['pile', `Push for a and b, pop for c
**context-free, but not regular**`],
  'toc-cl20': ['cfcl', `**L ∩ R**, **L · R**, **L written backwards**
R − L needs the complement of L`],
  'toc-cl-m1': ['one', `One letter: context-free would be regular
**{ a^(n²) : n ≥ 0 }**`],
  'toc-cl-m2': ['cfcl', `**Always context-free**`],
  'toc-cl-m3': ['diff cfcl', `**n ≠ m**: one comparison. **i = j or j = k**: a union of two
ww crosses, aⁿbⁿcⁿ has three equal numbers`],
  'toc-cl-m4': ['diff', `Odd length, or two halves that differ somewhere
**It is context-free**`],
  'toc-cl-g1': ['pile order', `aⁿbⁿcⁿ: not context-free, but a machine can cross off and always stops
**Recursive (decidable), but not context-free**`],
  'toc-cl-g2': ['pile', `a = b and b = c
**{ aⁿbⁿcⁿ }, which is not context-free**`],
  'toc-cl-g3': ['one', `Lengths 2, 5, 8, …: aa(aaa)*
**Regular**`],
  'toc-cl-g4': ['pile', `L₁ nested, L₂ crossing
**Only L₁**`],
  'toc-cfl-x1': ['cfcl diff', `**L₁L₂**: closed. **R − L₁**: a b with i ≠ j
**R − (L₁ ∩ L₂)**: i ≠ j or j ≠ k: a union
L₁ ∩ L₂ = aⁿbⁿcⁿ`],
  'toc-cfl-x2': ['pile', `**i + k = j + l**: push and pop (with a sign). **i = l and j = k**: nested
i = k and j = l: crossing`],
  'toc-cfl-x3': ['deriv', `Lengths 3p + 5q: missing 1, 2, 4, 7
**4**`],
  'toc-cfl-x4': ['cfcl order', `Membership of both can be decided (CYK), but aⁿbⁿcⁿ is such a ∩
**necessarily recursive, but possibly not context-free**`],
  'toc-cfl-x5': ['cfcl diff', `L ∩ a*b*c* = aⁿbⁿcⁿ: S1 is false
Outside L: n_{a} ≠ n_{b} or n_{b} ≠ n_{c}: a union: S2 is true
**S1 is false and S2 is true**`],
  'toc-cfl-x6': ['cfcl', `**Beginnings**: read x, then guess y. **h(L)**: change the letters in the grammar
**Backwards**: turn all right sides round
ww must compare in the same order: not always`],
  'toc-cfl-x7': ['pile diff', `**x^{R} inside y**: the stack gives x back in reverse. **x ≠ y**: guess the place
**|x| = |y|**: only count
x itself inside y: wrong order for a stack`],
  'toc-cfl-x8': ['cnf', `No variable twice on a way: at most 5 variables: 2^{5 − 1} = 16 letters
16 + 1 = **17**`],
  /* Turing machines */
  'toc-tm1': ['rec', `**It may run for ever**`],
  'toc-tm2': ['models', `**exactly the same languages**`],
  'toc-tm3': ['sim', `10111 + 1 = 11000
**2**`],
  'toc-tm4': ['rec', `**M accepts all words of L and rejects all words that are not in L**`],
  'toc-tm5': ['rec order', `**Both RE: recursive**. **Context-free is recursive, so its complement, too**
**Regular ∩ regular is regular, so DCFL**
Σ* is RE, and every language is a subset of it`],
  'toc-tm6': ['clos', `**closed under intersection**`],
  'toc-tm7': ['clos cfcl', `I: recursive, so RE. II: both recursive. III: regular ∩ context-free. IV needs the complement of L_2
**Only I, II and III**`],
  'toc-tm8': ['clos', `I: context-free is recursive. II would make L_2 recursive. III: no. IV: recursive ∪ RE
**Only I and IV**`],
  'toc-tm9': ['order', `NP is decidable: try all certificates. So II is false
**Only I and III**`],
  'toc-tm10': ['rec', `Both RE makes both recursive
**Both are recursively enumerable, but not recursive**`],
  'toc-tm11': ['clos', `RE is not closed under complement
**Only 2**`],
  'toc-tm12': ['clos', `L_1 − L_3 needs the complement of L_3
**L_1 − L_3 is recursively enumerable**`],
  'toc-tm13': ['one regt', `Growing gaps: not regular, and with one letter not context-free. Testing divisors works
**It is neither regular nor context-free, but a Turing machine accepts it**`],
  'toc-tm14': ['rec', `**recursive**`],
  'toc-tm15': ['clos', `L_1 = Σ*: L_3 ∩ Σ* = L_3
**L_3 ∩ L_1 is recursive**`],
  'toc-tm16': ['clos', `The complement of L_1 is recursive
Complement of L_2 RE, and L_2 RE: then L_2 would be recursive
**The complement of L_1 is recursive, and that of L_2 is not recursively enumerable**`],
  'toc-tm17': ['enumr', `A longer word appears: w never comes
**Recursive, always**`],
  'toc-tm18': ['sim', `0: write 1, right, blank, left, read 1, right, … between two fields
**It stops for no word of (0+1)^+**`],
  'toc-tm19': ['cntb', `Σ* is RE, and all languages are its subsets
**Every subset of a recursively enumerable set is recursive**`],
  'toc-tm20': ['sim', `1st and 3rd become 0, 2nd and 4th stay
4 − 2 = **2**`],
  'toc-tm-m1': ['sim', `3 + 1 + 2 − 1 = **5**`],
  'toc-tm-m2': ['clos', `Swap yes and no: **Recursive**`],
  'toc-tm-m3': ['models', `**Two piles**, **several tapes**, **guessing**: the same power
One pile is weaker`],
  'toc-tm-m4': ['models', `**The context-sensitive languages**`],
  'toc-tm-g1': ['sim', `q: 0 → 1. q: 1 → 0, to r. r: 1 stays, to q. q: 0 → 1. q: 1 → 0, to r. r: 0 and 0 stay
The tape: 1 0 1 1 0 0 0
**3**`],
  'toc-tm-g2': ['enumr', `Shortest first: wait for a longer one
**It is recursive: you can decide for any code whether it is valid**`],
  'toc-tm-g3': ['rec', `Run both side by side: one must say yes
**A program that always stops and decides L**`],
  'toc-tm-g4': ['models pile', `Three equal numbers: no PDA. Crossing off needs no more room
**A Turing machine that may only use the cells of its input**`],
  'toc-tm-x1': ['sim', `Each round: mark a 0, go right, mark a 1, go back. Two rounds, then the check over the Ys
Round 1: 5, round 2: 5, check and stop: 3
5 + 5 + 3 = **13**`],
  'toc-tm-x2': ['clos', `L₂ − L₁ = L₂ ∩ complement of L₁: **RE**
Σ* − L₂ RE would make L₂ recursive: **not RE**`],
  'toc-tm-x3': ['models', `**Only the input cells**: finitely many situations: recursive
**Never left**: a finite automaton: regular
**Each cell once**: copy the tape further right: all RE. **Tape endless on both sides**: all RE`],
  'toc-tm-x4': ['enumr', `S1: a longer word appears, so w never comes: decide
S2: every RE language has such a printer (skip what was printed before)
**Only S1 is true**`],
  'toc-tm-x5': ['cntb', `**Context-free languages**: grammars. **Finite languages**: lists. **{0, 1} → ℕ**: pairs
All languages over {a}: endlessly many yes or no: uncountable`],
  'toc-tm-x6': ['reduc rec', `**A not RE: B not RE**. **The same translation works for both complements**
A RE and A ≤ complement of A: then the complement of A ≤ A is RE, too: **A is recursive**
B regular says only that A is recursive`],
  'toc-tm-x7': ['sim', `One round: over n fields, write Y, back: 2n + 1 moves, but the first field is left behind
n rounds: n · (2n + 1) = 2n² + n
**XⁿYⁿ and 2n² + n moves**`],
  'toc-tm-x8': ['models', `state · place · contents: 5 · 4 · 3^{4} = **1620**`],
  /* undecidable */
  'toc-un1': ['halt', `**undecidable, but recursively enumerable**`],
  'toc-un2': ['rice', `Count the states in the text of M
**Does M have more than 5 states?**`],
  'toc-un3': ['reduc', `**A is decidable**`],
  'toc-un4': ['rice steps', `**Equal languages**, **regular**, **all words**: about L(M)
1073 steps: decidable`],
  'toc-un5': ['steps', `In 2021 steps only 2021 letters are seen: finitely many words
**Both are decidable**`],
  'toc-un6': ['rice steps', `L_2: run 100 steps: decidable. The others ask about L(M)
**Only L_1, L_3 and L_4**`],
  'toc-un7': ['cntb', `**S_3 and S_4**`],
  'toc-un8': ['cfgq rice', `I: like halting. II: Rice. III: undecidable. IV: always yes
**Only I, II and III are undecidable**`],
  'toc-un9': ['cfgq halt', `I and II are decidable. III: all words? IV: membership for a Turing machine
**Only III and IV**`],
  'toc-un10': ['cfgq halt', `I: product automaton. II: CYK. III: equal? IV: Turing machine
**Only III and IV**`],
  'toc-un11': ['reduc', `Complement of Y is not RE, and W is harder: not RE. Z is easier than a recursive one
**W is not recursively enumerable, and Z is recursive**`],
  'toc-un12': ['steps rice', `L_1, L_2: 2016 steps: finitely many beginnings. L_3: about L(M)
**L_1 and L_2 are recursive, L_3 is not**`],
  'toc-un13': ['reduc', `Hardness goes from A to B, not back
**If B is not recursively enumerable, then A is not recursively enumerable**`],
  'toc-un14': ['rice rec', `About L(M): undecidable. Finitely many words in turns: a yes is seen
**undecidable, but recursively enumerable**`],
  'toc-un15': ['cntb', `**Σ* is countable and 2^Σ* is uncountable**`],
  'toc-un16': ['cfgq', `**Is a given context-free grammar ambiguous?**`],
  'toc-un17': ['cfgq rice', `1: empty: decidable. 2: all words: no. 3: Rice: no. 4: automata: decidable
**Only 2 and 3**`],
  'toc-un18': ['cfgq clos', `3 and 4: the answer is always yes. 1: like halting. 2: undecidable
**3 and 4**`],
  'toc-un19': ['cfgq', `1: look for a loop in the DFA. 4: look at the rules. 2 and 3: undecidable
**1 and 4**`],
  'toc-un20': ['cfgq', `**Is a given context-free grammar ambiguous?**`],
  'toc-un21': ['reduc', `**P_3 is undecidable if P_2 can be reduced to P_3**`],
  'toc-un22': ['halt', `Run M and watch: a yes is seen, a no perhaps never
**X is undecidable, but partially decidable (RE)**`],
  'toc-un23': ['rec', `L is Σ* or ∅: in both cases a machine exists
**L is recursive**`],
  'toc-un24': ['rec halt', `**At least one word**: try all in turns. **Stops on the empty tape**: run it
No word, or stops on every word: nobody can ever be sure`],
  'toc-un-m1': ['rice', `**Is L(M) finite?**`],
  'toc-un-m2': ['cfgq', `**DFA empty**, **member of a CFG**, **two DFAs equal**
Stopping on the empty tape is the halting problem`],
  'toc-un-m3': ['pcp', `Only the lengths count
**It becomes decidable**`],
  'toc-un-m4': ['halt rec', `H is RE and not recursive
**Not recursively enumerable**`],
  'toc-un-g1': ['rice', `What a program does, not its text
**Impossible: it would solve an undecidable problem**`],
  'toc-un-g2': ['steps', `**Yes: just run it for 10⁹ steps**`],
  'toc-un-g3': ['halt', `“Never returns” = does not stop
**The promise is impossible to keep for all programs**`],
  'toc-un-g4': ['pcp', `Kind 1, then kind 2: a · ab = aab, aa · b = aab
**2**`],
  'toc-und-x1': ['steps rice', `**Ever left?** Until then it is a finite automaton. **Ever writes?** Until then only the state changes
In both cases a limit of steps is known. **481 states**: read the text
Every state entered: like halting`],
  'toc-und-x2': ['rec', `A yes must have a finite proof that a search finds
**L(M) ≠ ∅**: one accepted word. **L(M₁) ∩ L(M₂) ≠ ∅**: one word and two runs
“Accepts nothing” has no finite proof. “Does not accept its own text” contradicts itself`],
  'toc-und-x3': ['rice', `Trivial, because always true: **L(M) is RE**
**An even number of states**: add a useless state`],
  'toc-und-x4': ['regt', `n sevens in a row contain n − 1: L is 1* or finite
**L is regular**`],
  'toc-und-x5': ['pcp', `Count the 1s: x₁ = x₃. Count the 0s: x₂ = 3 · x₃
1 + 3 + 1 = 5, and 2, 2, 2, 3, 1 works: **5**`],
  'toc-und-x6': ['cfgq cfcl', `**L(G) ∩ L(D) = ∅**: context-free, empty?
**L(G) ⊆ L(D)**: L(G) ∩ complement of L(D) is empty?
Two grammars, or all words: undecidable`],
  'toc-und-x7': ['reduc rec', `HALT ≤ X: **X is not recursive**. X is RE, so **the complement of X is not RE**
Y ≤ complement of X, so complement of Y ≤ X: **the complement of Y is RE**
Y itself can be easy`],
  'toc-und-x8': ['steps halt', `P1: run k steps. P2: does M stop at all?
**P1 is decidable, and P2 is undecidable but recursively enumerable**`],
  /* island exam */
  'toc-b1': ['modk', `2 · 3 = **6**`],
  'toc-b2': ['cword', `Words without aa: 1, 2, 3, 5, 8, 13
5 + 8 = **13**`],
  'toc-b3': ['pile', `**i = l and j = k**: nested. **i = j and k = l**: side by side
i = k and j = l: crossing`],
  'toc-b4': ['cnf', `2 · 12 − 1 = **23**`],
  'toc-b5': ['halt rec', `**not recursively enumerable**`],
  'toc-b6': ['cfgq steps', `**DFA = Σ***: is a no state reached? **CFG finite**: does a variable make itself?
**100 steps**: run it. About L(M): Rice`],
  'toc-b7': ['count', `Start, last b (yes), last a, trap after aa
**4**`],
  'toc-b8': ['diff', `a^{i}b^{j} with i ≠ j
**Context-free, but not regular**`],
};
module.exports = { rules, how };
