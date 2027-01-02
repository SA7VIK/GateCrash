/* Compiler Design, the exam way: see dl.cjs for the form */
const rules = {
  /* lexer */
  tok: ['Counting tokens', 'names, keywords, numbers, strings, each sign and bracket: 1 each', 'Nothing for spaces and comments. ++, !=, +=, -> are one token.'],
  bite: ['Longest match', 'take the longest piece that fits a pattern, on a tie the first pattern', 'The lexer never looks back for another split.'],
  phase: ['Who finds what?', 'lexer: signs that fit no token.   Parser: wrong order.   Semantic analysis: types, names not declared', 'Lexer → tokens, parser → tree, then types, intermediate code, optimiser, code.'],
  front: ['Front end and back end', 'front: depends on the language.   Back: depends on the machine', 'With one middle language: m + n parts instead of m · n.'],
  symt: ['Symbol table', 'facts about names, used in all phases', ''],
  dfa: ['States of the DFA', 'one state for each thing that must be remembered', 'Complete: one more for “lost”.'],
  /* LL */
  amb: ['Ambiguous', 'one sentence, two parse trees', 'Then it is neither LL(1) nor LR(1).'],
  deep: ['Strength and side of an operator', 'deeper in the grammar: stronger.   A → A op B: from the left.   A → B op A: from the right', ''],
  first: ['FIRST', 'what can stand at the beginning,   ε if all can vanish', 'FIRST(AB): FIRST(A), and if A can vanish also FIRST(B).'],
  follow: ['FOLLOW(B), for A → α B β', 'FIRST(β) without ε,   and FOLLOW(A) if β can vanish', '$ is in FOLLOW of the start. ε is never in a FOLLOW.'],
  table: ['LL(1) table', 'A → α goes under FIRST(α), and under FOLLOW(A) if α can vanish', 'Two rules in one cell: not LL(1).'],
  ll1: ['LL(1)?', 'A → α | β: FIRST(α) and FIRST(β) have nothing in common,   if β can vanish: nor FIRST(α) and FOLLOW(A)', 'Never with left recursion, a common beginning or two trees.'],
  lrec: ['Removing left recursion', 'A → A α | β becomes A → β A′, A′ → α A′ | ε', 'Hidden: put the rules into each other first. Common beginning: left factoring.'],
  stackl: ['Stack of an LL(1) parser', 'rule: right side onto the stack, leftmost on top.   Token on top: match', ''],
  /* LR */
  shred: ['Moves of a bottom-up parser', 'shifts = tokens,   reductions = inner nodes of the tree', 'It makes a rightmost derivation backwards.'],
  handle: ['Handle', 'the right side that is reduced next, with its rule and place', 'A viable prefix never goes beyond the handle.'],
  items: ['Items', 'goto: move the dot over the sign,   closure: dot before B: add all rules of B', 'A rule with n signs has n + 1 items.'],
  power: ['Power of the parsers', 'LR(0) < SLR(1) < LALR(1) < LR(1)', 'States: LR(0) = SLR = LALR ≤ LR(1). LL(1) is inside LR(1).'],
  reduce: ['When is A → α reduced?', 'LR(0): always.   SLR: on FOLLOW(A).   LALR, LR(1): on the look-ahead of the item', 'Shift and reduce, or two reductions, on one token: conflict.'],
  merge: ['From LR(1) to LALR(1)', 'merge states with the same items', 'This can create reduce/reduce conflicts, never new shift/reduce ones.'],
  /* translation */
  attr: ['Attributes', 'synthesized: from the children.   Inherited: from the parent or brothers', ''],
  lattr: ['L-attributed', 'an inherited one uses only the parent and brothers on the left', 'Synthesized ones are always fine. One walk from left to right is enough.'],
  bupr: ['Actions of a bottom-up parser', 'done at each reduction: children first, from left to right', ''],
  walk: ['Actions inside the rules', 'walk through the tree from left to right, do each action as you pass it', ''],
  calc: ['Value of an expression', 'set the brackets as the grammar says, then work it out with the actions', ''],
  depg: ['Dependency graph', 'an attribute can be worked out when all arrows into it are done', ''],
  /* run time */
  rec: ['Activation record', 'one for each running call, on the stack', 'At once: the longest chain of calls. In all: every call.'],
  links: ['Two links', 'control link: who called me.   Access link: where I am written', 'From depth n to depth m: n − m access links.'],
  scope: ['Scope', 'static: look at the program text.   Dynamic: look at the chain of calls', ''],
  param: ['Passing arguments', 'value: copy.   Reference: the same box.   Copy-restore: copy, back at the end.   Name: the text, new each time', ''],
  heapn: ['Who needs the heap?', 'what outlives its call, or grows while the program runs', 'Recursion needs only the stack. Only static memory: no recursion, no sizes from the keyboard.'],
  align: ['Offsets', 'each variable at the next multiple of its type', 'Arrays: the type of one element.'],
  /* intermediate code */
  postf: ['Postfix', 'first both inputs, then the sign', ''],
  ssa: ['SSA', 'every assignment gets a new name,   each use the newest one', 'Names = assignments + values that come in. Each operator writes one temporary.'],
  dag: ['DAG', 'the same operator with the same children: the same node', 'After an assignment the name means the new node. Without algebra b + a is not a + b.'],
  quad: ['Forms of three-address code', 'quadruple: op, two inputs, result.   Triple: the result is the number of the line', 'Indirect triples: an extra list with the order.'],
  sethi: ['Fewest registers for a tree', 'leaf 1.   Children x ≠ y: the larger one.   x = y: x + 1', 'If inputs must be loaded. A constant inside the instruction needs none.'],
  addr: ['Address of A[i][j]', 'by rows: base + (i · columns + j) · w.   By columns: base + (j · rows + i) · w', ''],
  backp: ['Backpatching', 'a || b: true holes of both, false holes of b.   a && b: false holes of both, true holes of b', 'Each comparison: one conditional jump and one goto.'],
  /* optimisation */
  blocks: ['Basic blocks', 'leaders: first line, jump targets, lines after a jump', 'Edges: each jump target, and the next block if the line can fall through.'],
  optn: ['Names of optimisations', 'folding: 3 · 7 → 21.   Strength: 4 · i → + 4.   Invariant: move before the loop.   Dead: never read', 'Peephole: only a few neighbouring lines.'],
  waysf: ['Ways through a flow graph', 'one after the other: multiply', ''],
  /* data flow */
  live: ['Live variables, backwards', 'in = use ∪ (out − def)', 'out = union of the in sets of all followers. Never read: dead code.'],
  regs: ['Registers needed', 'most variables that are live at the same time', 'The register of an input that ends here can take the result.'],
  reach: ['Reaching definitions, forwards', 'out = gen ∪ (in − kill)', 'in = union over all ways. A new write to x kills the others.'],
  avail: ['Available expressions, forwards', 'done on every way, and no input changed since', 'in = intersection over all ways.'],
  flowk: ['Four analyses', 'forwards: reaching (∪), available (∩).   Backwards: live (∪), very busy (∩)', ''],
  constp: ['Constant propagation', 'x is constant only if every way brings the same number', ''],
};
const how = {
  /* lexer */
  'cd-lx1': ['tok', `The text itself is the lexeme, its kind the token
**A lexeme of the token “identifier”**`],
  'cd-lx2': ['tok', `x = y + 25 ;
**6**`],
  'cd-lx3': ['tok', `printf ( string , i , & i ) ;
10 tokens: **10**`],
  'cd-lx4': ['dfa', `Words are regular expressions
**A finite automaton**`],
  'cd-lx5': ['phase', `**Lexical analysis**`],
  'cd-lx6': ['symt', `**In the symbol table**`],
  'cd-lx7': ['phase', `Types need the tree, so they come after parsing
**Types are checked before parsing**`],
  'cd-lx8': ['bite', `bbaacabc: T1 bba (3), T2 bb (2), T3 bbaac (5): T3
abc is left: T1 a, T2 ab, T3 abc: T3
**T3 T3**`],
  'cd-lx9': ['phase', `Lexer: token. Parser: parse tree. Intermediate code: syntax tree. Optimiser: constant folding
**P-2, Q-3, R-1, S-4**`],
  'cd-lx10': ['phase', `S1: the string never ends: lexer. S3: text into an int pointer: types
**S1 has a lexical error and S3 a semantic error**`],
  'cd-lx11': ['front', `S3 is wrong: the back end sees only the middle language
**Only S1 and S2**`],
  'cd-lx12': ['phase', `“name name ;” has the right form, but the type Integer is unknown
**Semantic analysis**`],
  'cd-lx13': ['symt', `**It is not needed any more after parsing**`],
  'cd-lx14': ['tok bite', `if ( x >= 10 ) y = x -- 1 ;
**12**`],
  'cd-lx-m1': ['tok', `int a [ 10 ] =: 6. { 1 , 2 } ;: 6
6 + 6 = **12**`],
  'cd-lx-m2': ['bite', `The name fits 4 letters, the keyword only 2
**One name: if8x**`],
  'cd-lx-m3': ['phase', `**A string that is never closed** and **a sign that no pattern accepts**
whlie is a good name, and a missing ; is the parser’s job`],
  'cd-lx-m4': ['bite', `x ++ ++ + y
**5**`],
  'cd-lx-g1': ['tok', `printf ( string , a [ i ] ++ ) ;
**11**`],
  'cd-lx-g2': ['bite', `aa: THICK. b: THIN. ab: PAIR (2 letters beat 1). ab: PAIR
**THICK THIN PAIR PAIR**`],
  'cd-lx-g3': ['phase', `Lexer: a normal name. Parser: whlie(x < 3) is a call, then ; must come
**The parser: after the call whlie(x < 3) it expects a semicolon, but finds x**`],
  'cd-lx-g4': ['tok', `The comment ends at the first */
x = 1 ; y = 2 ; * /: 4 + 4 + 2 = **10**`],
  'cd-lex-x1': ['tok bite', `for ( int i = 0 ;: 7. i < 10 ;: 4. i ++ ): 3. a [ i ]: 4. += b -> x * 3.5e-2 ;: 7
7 + 4 + 3 + 4 + 7 = **25**`],
  'cd-lex-x2': ['bite', `**aabbcbb**: aabbc by P2, then bb by P3
**abbab**: abb by P1, then ab by P1. **bbab**: bb by P3, ab by P1
aab: P1 takes only a, so two tokens`],
  'cd-lex-x3': ['phase', `Not declared: **semantic**. Missing semicolon: **syntax**. A strange character: **lexical**`],
  'cd-lex-x4': ['dfa', `Nothing, /, inside, inside after *, done, lost
**6**`],
  /* LL */
  'cd-ll1': ['amb', `**If some sentence has two different parse trees**`],
  'cd-ll2': ['deep', `T → T * F lies below E → E + T
a + b * c = a + (b * c): the sign ***** is calculated first`],
  'cd-ll3': ['follow', `Behind Q: R S. FIRST(R) = w, R can vanish: FIRST(S) = y
**{ w, y }**`],
  'cd-ll4': ['follow', `Behind B: D: d. D can vanish: FOLLOW(A) = a
**a** and **d**`],
  'cd-ll5': ['first follow', `S begins with a or b, or is empty: FIRST = { a, b, ε } for all
FOLLOW(A): b and, if S is empty, a. B also stands at the end: FOLLOW(S) = { a, b, $ }
**FIRST(A) = FIRST(B) = { a, b, ε }, FOLLOW(A) = { a, b }, FOLLOW(B) = { a, b, $ }**`],
  'cd-ll6': ['table', `S → aAbB under a, S → bAaB under b, S → ε under FOLLOW(S) = { a, b, $ }
B → S can vanish: under $ as well
**E1: S → aAbB and S → ε. E2: S → bAaB and S → ε. E3: B → S**`],
  'cd-ll7': ['ll1', `Some languages have no LL(1) grammar at all
**None of these**`],
  'cd-ll8': ['table', `S' → e S under e. S' → ε under FOLLOW(S'), and there e is, too
**S' → e S and S' → ε**`],
  'cd-ll9': ['lrec', `1: A → Aa. 3: S → Aa, A → Sc. 4: B → Ae, A → Bd
**S → Ab | Bb | c, A → Bd | ε, B → e**`],
  'cd-ll10': ['lrec', `E → E − T | T: E → TX, X → −TX | ε. T → T + F | F: T → FY, Y → +FY | ε
**E → TX, X → −TX | ε, T → FY, Y → +FY | ε, F → (E) | id**`],
  'cd-ll11': ['deep', `$ lies deeper. (b $ c) $ d leans left, a # (… # …) leans right
**$ is stronger and goes from the left; # goes from the right**`],
  'cd-ll12': ['calc', `+ first: 5 + 1 = 6. − from the right: 6 − 7 = −1, 2 + 1 = 3
3 · 3 = **9**`],
  'cd-ll13': ['deep', `T → T * U: from the left. P → Q + P: from the right
**+ from the right, * from the left**`],
  'cd-ll14': ['first follow', `**A → ε: put ε into FIRST(A)**
**Put $ into FOLLOW(S)**. $ is in no FIRST, ε in no FOLLOW`],
  'cd-ll15': ['table', `FIRST(AaAb) has c, FIRST(BbBa) has d
b follows A, a follows B: there both vanish
**(1) S → AaAb, (2) S → BbBa, (3) A → ε, (4) B → ε**`],
  'cd-ll16': ['follow', `Behind A: B C: b, c, and both can vanish: $
**3**`],
  'cd-ll-m1': ['ll1', `**S → a S | b**: a and b. **S → a S b | ε**: a against FOLLOW = { b, $ }
aS | a: the same beginning. A → a | ε with a behind A: a twice`],
  'cd-ll-m2': ['first', `All can vanish: a, b, c, d, ε
**5**`],
  'cd-ll-m3': ['lrec', `Put A into S: S → S c a | d a | b
**S → d a S1 | b S1, S1 → c a S1 | ε**`],
  'cd-ll-m4': ['lrec', `**The grammar is left recursive: E() calls E() before reading any token**`],
  'cd-ll-g1': ['lrec', `Both rules begin with id
**Left factoring: S → id S1, S1 → := E | ( L )**`],
  'cd-ll-g2': ['table', `S: ( and a. L: ( and a. M: , and )
2 + 2 + 2 = **6**`],
  'cd-ll-g3': ['stackl', `S $, ( L ) $, L ) $, S M ) $, a M ) $, match a
**M ) $**`],
  'cd-ll-g4': ['ll1', `1 token: go in both. 2 tokens: go home, go back
**2**`],
  'cd-ll-x1': ['first follow', `**FIRST(S)** = FIRST(A) = **{ a, c, d }**
S ends A → aS, and behind A can stand e: **e is in FOLLOW(S)**
d is never behind A. B → ε also falls under a: not LL(1)`],
  'cd-ll-x2': ['table', `Filled: E 2, X 3, T 2, Y 4, F 2 = 13
5 · 6 − 13 = **17**`],
  'cd-ll-x3': ['ll1', `**S → ( S ) S | ε**: ( against FOLLOW = { ), $ }
**S → AaAb | BbBa**: begins with a or b
aSb | ab: the same beginning. Sa | b: left recursion`],
  'cd-ll-x4': ['lrec', `E 1, E′ 3, T 1, T′ 3, F 3
1 + 3 + 1 + 3 + 3 = **11**`],
  'cd-ll-x5': ['stackl', `At + : + T X $ (4). At * : * F Y X $
**5**`],
  /* LR */
  'cd-lr1': ['shred', `**Replace the right side of a rule on top of the stack by its left side**`],
  'cd-lr2': ['shred', `**Rightmost in reverse**`],
  'cd-lr3': ['shred', `**Shift-reduce parser** and **LR parser**. Predictive and LL(1) work from the top`],
  'cd-lr4': ['handle', `**The rule used in the next reduction, with the place of its right side**`],
  'cd-lr5': ['handle', `n → E, E + n → E, E × n → E
**n, E + n and E × n**`],
  'cd-lr6': ['shred', `d → S: 1. b → B: 3. a S B → S: 3
1 + 3 + 3 = **7**`],
  'cd-lr7': ['shred', `Every reduction makes the row at least one sign shorter: from n to 1
**n − 1**`],
  'cd-lr8': ['items', `S → S + • R, R → • R * P, R → • P, P → • ( S ), P → • id
**5**`],
  'cd-lr9': ['items', `S → < • L >, L → • L , S, L → • S, S → • < L >, S → • id
**5**`],
  'cd-lr10': ['items', `S → < • S > and all 7 rules of S
1 + 7 = **8**`],
  'cd-lr11': ['power', `Both use the LR(0) rooms
**n₁ is always equal to n₂**`],
  'cd-lr12': ['power', `SLR = LALR = 6. LR(1): inside the brackets ), outside $: more
**n₁ = n₃ < n₂**`],
  'cd-lr13': ['merge', `Merging never makes a new shift/reduce conflict
**If the LR(1) parser for G has shift-reduce conflicts**`],
  'cd-lr14': ['merge', `The same items: they are merged. Only shifts inside: no conflict. goto(c) leads to rooms that are merged, too
**1, 2, 3 and 4**`],
  'cd-lr15': ['power amb', `SLR(1): one tree only, but not every such grammar is SLR(1). S2: CYK takes n^{3}
**Both**`],
  'cd-lr16': ['power', `Merging can bring reduce/reduce conflicts. The table is needed in all phases
**LR(1) parsing is enough for every deterministic context-free language**`],
  'cd-lr17': ['amb', `c: S → F → c and S → H → c: two trees
**None**`],
  'cd-lr18': ['ll1 power', `a, b, c begin the three rules: LL(1), and so LR(1)
**It is LL(1) and LR(1)**`],
  'cd-lr19': ['items', `Start, S' → S •, S → C • C, C → c • C, C → d •, S → C C •, C → c C •
**7**`],
  'cd-lr-m1': ['items', `S' → S: 2, S → A A: 3, A → a A: 3, A → b: 2
2 + 3 + 3 + 2 = **10**`],
  'cd-lr-m2': ['reduce', `E → T • + E and E → T •: LR(0) has a conflict
SLR reduces on FOLLOW(E) = { $ } only
**SLR(1)**`],
  'cd-lr-m3': ['merge power', `LR(0): 7. Three rooms appear twice (c/d and $): C → c • C, C → d •, C → c C •
7 + 3 = **10**`],
  'cd-lr-m4': ['power', `**SLR(1) is LALR(1), too**
**LR(0) is SLR(1), too**`],
  'cd-lr-g1': ['shred', `Shifts 5. Reductions: id: F, T, E. id: F, T. id: F. Then T * F, E + T
5 + 8 = **13**`],
  'cd-lr-g2': ['reduce', `After d: A → d • and S → d • c. FOLLOW(A) = { a, c }: SLR has a conflict on c
In this room A is followed by a only: no conflict
**LALR(1) and CLR(1), but not SLR(1)**`],
  'cd-lr-g3': ['merge', `After d: A on a, B on c. After b d: A on c, B on a. Merged: both on a and c
**CLR(1), but not LALR(1)**`],
  'cd-lr-g4': ['items', `Start, V •, [, n, [ L, V in the list, [ L ], L ,, L , V
**9**`],
  'cd-lr-x1': ['reduce items', `S → L • = R and R → L •: = is in FOLLOW(R): not SLR(1)
At the beginning R is followed by $ only: **LALR(1)**
Rooms: **10 states**`],
  'cd-lr-x2': ['merge', `After a c: A on d, B on e. After b c: A on e, B on d: **LR(1) works**
Merged: both on d and e: **a reduce/reduce conflict**
Only these two rooms are merged: **one state more**`],
  'cd-lr-x3': ['shred', `5 shifts. F → id 3, T → F 2, E → T 1, T → T * F 1, E → E + T 1
5 + 8 = **13**`],
  'cd-lr-x4': ['reduce', `After E + E and after E * E: on + and on * both moves fit
2 · 2 = **4**`],
  'cd-lr-x5': ['handle', `On the stack a a S b: **the handle is a S b**
**a a S b** ends with the handle, **a a a** can stand on the stack
a a S b b goes beyond the handle`],
  /* translation */
  'cd-sd1': ['attr', `From E1 and T, the children
**Synthesized**`],
  'cd-sd2': ['lattr', `**From the parent and from brothers on the left**`],
  'cd-sd3': ['calc', `10 is 2. 011 from the right: 1: 0.5. 1: (1 + 0.5) / 2 = 0.75. 0: 0.75 / 2 = 0.375
2 + 0.375 = **2.375**`],
  'cd-sd4': ['deep calc', `% is deeper: 10 / 5 = 2, 8 / 2 / 2 = 2
20 · 2 · 2 = **80**`],
  'cd-sd5': ['bupr', `S → a: 2. A → S b: 3. S → a A: 1
**2 3 1**`],
  'cd-sd6': ['lattr', `Rule 2: X.i uses Y.s, a brother on the right
**Only rule 1**`],
  'cd-sd7': ['lattr', `From T over to L, then down the list
**X1 = L, X2 = T, X3 = L1, X4 = L**`],
  'cd-sd8': ['walk deep', `+ is deeper here: 2 * (3 + 4)
**2 3 4 + ***`],
  'cd-sd9': ['deep calc', `& (plus) is deeper: 3 + 5 = 8, 6 + 4 = 10
2 · 8 · 10 = 160: **160**`],
  'cd-sd10': ['walk', `9, then 5 +, then 2 +
**9 5 + 2 +**`],
  'cd-sd11': ['calc', `D: 5 + 5 − 5 = 5. H: 50 − 10 = 40. T: −5. U: 5
5 + 40 − 5 + 5 = **45**`],
  'cd-sd12': ['lattr', `L-attributed is made for one walk from left to right, so this false one counts: **cannot always be filled by a depth-first walk**
In a bottom-up parser some inherited values come too late: false, too: **every L-attributed definition on an LR(1) grammar**`],
  'cd-sd13': ['lattr bupr', `Left to right, so only left brothers and the parent are known
**Only if the definition is L-attributed**`],
  'cd-sd14': ['deep', `X → X ⊕ Y: left. Y → Z * Y: right
**⊕ from the left, * from the right**`],
  'cd-sd15': ['dag', `a, b, c, a + b, its square, (a + b) · c, the sum
3 + 4 = **7**`],
  'cd-sd16': ['lattr', `**B.i = A.i**: the parent. **C.i = B.s**: left brother. **A.s**: synthesized
B.i = C.s takes from the right`],
  'cd-sd-m1': ['deep calc', `6 · 2 = 12, 1 · 3 = 3. # from the right
12 − (5 − 3) = **10**`],
  'cd-sd-m2': ['walk', `+ first, then * a b, then c
**+ * a b c**`],
  'cd-sd-m3': ['depg', `b needs a and c, d needs b
**a, c, b, d**`],
  'cd-sd-m4': ['calc', `E → E + T: E, E, +, T. Left: T, F, a. Right: T, F, b, then *, F, c
4 + 3 + 6 = **13**`],
  'cd-sd-g1': ['calc', `()(()): max(1, 2) = 2
2 + 1 = **3**`],
  'cd-sd-g2': ['lattr', `D stands right of C
**C.i = D.s**`],
  'cd-sd-g3': ['bupr', `x z y: 4, 1. x: 2. A → S S: 3. The outer S: 1
**4 1 2 3 1**`],
  'cd-sd-g4': ['calc', `3 · 5 · 4 = **60**`],
  'cd-sdt-x1': ['deep calc', `^ from the right: 3 · 4 + 1 = 13, 2 · 13 + 1 = 27
~ from the left: 20 − 27 = −7
−7 − 5 = **−12**`],
  'cd-sdt-x2': ['lattr', `**First**: parent, left brother, synthesized. **Third**: only synthesized
B.i = C.s takes from the right. C.i = A.s: A is finished only at the end`],
  'cd-sdt-x3': ['bupr', `From the inside out: c 3, a 1, b 2, b 2, a 1
**31221**`],
  'cd-sdt-x4': ['align', `a 0–3, c 8–15, d 16–18, b from 20
20 + 5 · 4 = **40**`],
  /* run time */
  'cd-rn1': ['rec', `**Each call gets its own tray on the stack**`],
  'cd-rn2': ['links', `**The tray of the function that called me**`],
  'cd-rn3': ['links', `A1 and A2 are written in Main, A21 in A2
**A1 to Main, A2 to Main, A21 to A2, the second A1 to Main**`],
  'cd-rn4': ['heapn', `**It has data structures that are made while the program runs**`],
  'cd-rn5': ['heapn', `**It can have a compiler that gives out memory at run time**`],
  'cd-rn6': ['symt heapn', `P: all phases use it. Q: the stack is enough. R: semantic analysis
**None of them**`],
  'cd-rn7': ['rec', `Pointers build lists, records serve recursion, repeat is a loop, coercion changes a type
**a-q, b-r, c-s, d-p**`],
  'cd-rn8': ['scope', `f is called by g, where x = 20
20 + 1 = **21**`],
  'cd-rn9': ['rec', `One chain: f(6), f(5), …, f(1)
**6**`],
  'cd-rn10': ['param', `p = 4 + 7 = 11, q = 11 − 7 = 4, p = 11 − 4 = 7, p = 7 + 1 = 8
8 · 10 + 4 = **84**`],
  'cd-rn11': ['links', `5 − 2 = **3**`],
  'cd-rn12': ['heapn', `**Recursion** and **arrays whose size is read from the keyboard**`],
  'cd-rn-m1': ['param', `x is the text A[i], and i is 1 by then
6 + 6 = **12**`],
  'cd-rn-m2': ['scope', `Static: always the global 1. Dynamic: from q: 2, from main: 1
**Static: 1 1. Dynamic: 2 1**`],
  'cd-rn-m3': ['rec', `1 + 2 + 4 + 8 + 16 = **31**`],
  'cd-rn-m4': ['heapn', `**A list that keeps growing** and **an inner function that outlives the outer one**`],
  'cd-rn-g1': ['param', `a = 5, b = 1 + 5 = 6. Back: x = 5, then x = 6
**6**`],
  'cd-rn-g2': ['links', `R → Q → P → Main
**4**`],
  'cd-rn-g3': ['rec', `n = 100, 50, 25, 12, 6, 3, 1, 0
**8**`],
  'cd-rn-g4': ['scope', `From g: 5 · 2 + 5 = 15. From main: 3 · 2 = 6
15 + 6 = **21**`],
  'cd-run-x1': ['rec', `f(5), f(4), f(3), f(2), f(1): 5. Over g it is never longer
5 + 1 = **6**`],
  'cd-run-x2': ['param', `**Value: 20, 30**. **Reference**: a[1] + 5: **25, 30**
**Name**: a[i] with i = 2: a[2] + 5: **20, 35**`],
  'cd-run-x3': ['scope', `**Static: 3 3 3**: show is written in main
**Dynamic: 3 7 3**: the second time q has called it`],
  'cd-run-x4': ['links', `**Access link: the surrounding procedure**. **Control link: the caller**
**Display: a fixed number of accesses**
What outlives its call must go to the heap`],
  /* intermediate code */
  'cd-ir1': ['postf', `b c *, then a … +
**a b c * +**`],
  'cd-ir2': ['ssa', `Signs: *, *, +, −
**4**`],
  'cd-ir3': ['front', `**It makes it easier to use the same machine-independent optimiser in other compilers**`],
  'cd-ir4': ['symt', `It holds facts about names, not the program
**Symbol table**`],
  'cd-ir5': ['ssa', `5 assignments, and u, t, v, w, z come in
5 + 5 = **10**`],
  'cd-ir6': ['ssa', `Each name once, each use the newest one
**p3 = a − b, q4 = p3 * c, p4 = u * v, q5 = p4 + q4**`],
  'cd-ir7': ['ssa', `/, +, +, *, −, *, /, +
**8**`],
  'cd-ir8': ['quad', `Line 2 is minus line 1, so line 1 is s[i]: =[] s i
Line 3 is the product of lines 0 and 2. Line 6 is the place x[i]: []= x i
**(1) =[] s i, (3) * (0) (2), (6) []= x i**`],
  'cd-ir9': ['addr', `k: 4 bytes: int. j: 32 / 4 = 8 cells. i: 1024 / 32 = 32 rows
**int X[32][32][8]**`],
  'cd-ir10': ['backp', `**For both**`],
  'cd-ir11': ['sethi', `b + c: 2, / 3 and + d: 2. Left side a − 1: 1. 2 ≠ 1: the larger one
**2**`],
  'cd-ir12': ['addr', `1000 + (3 · 20 + 5) · 4 = **1260**`],
  'cd-ir13': ['sethi', `a + b: 2, c + d: 2: equal: 3. With e (1): 3
**3**`],
  'cd-ir14': ['quad', `**Quadruples can be moved**. **Triples are named by their line**
**Indirect triples keep the order in an extra list**. Triples need less space, not more`],
  'cd-ir-m1': ['addr', `1000 + (5 · 10 + 3) · 4 = **1212**`],
  'cd-ir-m2': ['postf', `a b +, c d −, then *, then e /
**a b + c d − * e /**`],
  'cd-ir-m3': ['ssa', `5 assignments, a, b, c come in
5 + 3 = **8**`],
  'cd-ir-m4': ['sethi', `a * b: 2. d + e: 2, with c (1): 2. Equal: 3
**3**`],
  'cd-ir-g1': ['addr', `i: 4 bytes: the next cell. j: 24 / 4 = 6 cells
**It is stored column by column, and each column has 6 cells**`],
  'cd-ir-g2': ['backp', `c < d && e < f: true 1, false 2. a < b || …: true 1 + 1, false 2
**truelist 2, falselist 2**`],
  'cd-ir-g3': ['dag ssa', `5 signs, a + b twice
5 − 1 = **4**`],
  'cd-ir-g4': ['quad', `**Indirect triples**`],
  'cd-ir-x1': ['dag', `a * b, c − d, their product, +, (c − d) / e, −
8 − 2 = **6**`],
  'cd-ir-x2': ['ssa', `Read only: a, b, c, u, v. Assigned: 5
5 + 5 = **10**`],
  'cd-ir-x3': ['backp', `3 comparisons, and a goto over the else part
3 · 2 + 1 = **7**`],
  'cd-ir-x4': ['quad dag', `**Quadruple: the result has its own field**. **Triple: the position of the line**
**A tree with shared parts is a DAG**`],
  /* optimisation */
  'cd-op1': ['optn', `**Constant folding**`],
  'cd-op2': ['optn', `4 * 5 → 20 is constant folding
**x = 4 * 5 becoming x = 20 is an example of common subexpression elimination**`],
  'cd-op3': ['front', `**They make the compiler easier to port to other machines**`],
  'cd-op4': ['optn', `4*j twice, 4*j by adding 4, 5*i before the inner loop. Every line has an effect
**There is dead code to remove**`],
  'cd-op5': ['optn', `Before the loop: x + 3, then two more +: 3 additions, 2 reads. Each of 100 rounds: p, q, i: 3
3 + 100 · 3 = 303: **303 and 2**`],
  'cd-op6': ['dag', `b, c, 1, b + c, … + 1, (e + f)
**6**`],
  'cd-op7': ['dag', `e = d − b = the new c, a = e + b = the new d
3 leaves and 3 nodes +, each with 2 edges
**6 and 6**`],
  'cd-op8': ['blocks', `Leaders 1, 2, 3, 10: 4 blocks, 4 + 2 = 6 nodes
In a row 5 edges (with ENTRY and EXIT), back 2
5 + 2 = 7: **6 and 7**`],
  'cd-op9': ['blocks', `Leaders 1, 3, 4, 10, 11, 13, 15
**7**`],
  'cd-op10': ['regs', `After c = 20: a, b, c: 3. Later c, e, f or b, f: at most 3
**3**`],
  'cd-op11': ['regs', `Before x = c * c: a, c, d, e
**4**`],
  'cd-op12': ['blocks', `A switch can have many followers
**The largest number of followers of a block depends on the program**`],
  'cd-op13': ['waysf', `2^{10} = **1024**`],
  'cd-op14': ['dag', `b, c, d, a = b + c, a − d (now b), e = b + c with the new b
f = a − d is the same as b: **6**`],
  'cd-op-m1': ['blocks', `Leaders 1, 3, 4, 6, 7, 9
**6**`],
  'cd-op-m2': ['dag', `a, b, a + b, b + a, x * y, z − w
**6**`],
  'cd-op-m3': ['optn', `**Loop-invariant code motion**`],
  'cd-op-m4': ['optn', `**A load after a store**, **a jump to a jump**, **add 1 → inc**: a few neighbouring lines
Moving code out of a loop needs the whole loop`],
  'cd-op-g1': ['blocks', `Leaders 1, 3, 5, 7, 9: 5 blocks + 2 = 7 nodes
Edges 6 between the blocks, 2 with ENTRY and EXIT: 8
**7 nodes and 8 edges**`],
  'cd-op-g2': ['dag', `q = p, s = r: a, b, c, a * b, + c, r * r
**6**`],
  'cd-op-g3': ['optn', `4 * i grows by 4: p grows by 4. i < n becomes p < base + 4n
**p = base; e = base + 4 * n; while (p < e) { *p = 0; p = p + 4; }**`],
  'cd-op-g4': ['waysf', `2^{5} · 3 = **96**`],
  'cd-opt-x1': ['blocks', `Leaders 1, 3, 4, 6, 9, 12: b = 6
Edges 1 + 2 + 2 + 1 + 1 = 7
10 · 6 + 7 = **67**`],
  'cd-opt-x2': ['sethi', `(a + b) · (c + d): 2, 2 → 3. (e + f) · (g − h): 3, / k: 3
Equal: 3 + 1 = **4**`],
  'cd-opt-x3': ['dag', `p = r = x + y. q = y = p − z. s = p * q = r * y = t
**3**`],
  'cd-opt-x4': ['optn', `**y = x: use x, as long as nobody changes both**
**4 * i as a variable that grows by 4**
a[i] and a[j] can be the same box. b / c before the loop could divide by 0`],
  /* data flow */
  'cd-fl1': ['live', `**Backward, against the program**`],
  'cd-fl2': ['constp', `3 and 4 differ
**Nothing: x is not a constant here**`],
  'cd-fl3': ['regs', `**For choosing registers**`],
  'cd-fl4': ['live', `B2: r, u (B4 also needs v, but B2 writes it). B3: s, u, and v, r for B4
In both: **r, u**`],
  'cd-fl5': ['live', `The same place in the program
**OUT(S1) = IN(S2)**`],
  'cd-fl6': ['flowk', `**Reaching definitions**, **available expressions**, **constant propagation**
Live variables flow backwards`],
  'cd-fl7': ['avail', `**Because the sum must have been done on every way, otherwise its value could be missing**`],
  'cd-fl8': ['live', `Before 5: w, a. Before 4: u, v, a. Before 3: u, t, c, a. Before 2: t, c, a
**4**`],
  'cd-fl9': ['reach', `Over B2: d2, d3 (kills d1). Over B3: d1, d4, d5 (kills d2)
2 + 3 = **5**`],
  'cd-fl10': ['live', `Line 5 reads p from line 3. s is never read: **line 4**. Then q: **line 2**. Then the first p: **line 1**`],
  'cd-fl11': ['live', `B2 reads s, i, k. Later m, and s
**4**`],
  'cd-fl12': ['avail', `B2 works it out after writing a. Over B3 the value of B1 is still good
**Yes, it was worked out on both ways and nothing has changed since**`],
  'cd-fl-m1': ['live', `Before 5: v, u. 4: a, t, u. 3: u, d, t. 2: t, c, d. 1: a, b, c, d
**4**`],
  'cd-fl-m2': ['live', `**Live variables**`],
  'cd-fl-m3': ['reach', `d3 kills d1. y: d2 at once, d4 after a round
d2, d3, d4: **3**`],
  'cd-fl-m4': ['constp', `**a** = 2. **c** = 2 + 3 = 5 and 5: the same. **e** = 5 · 2 = 10
d is 1 or 2, so f is unknown`],
  'cd-fl-g1': ['regs', `{a, b}, {a, b, p}, {b, p, q}, {p, q, r}, {q, s}, {b, s}, {x}
**3**`],
  'cd-fl-g2': ['avail', `From B1 yes, from the end of B2 no: a = a + 1 came after it
**No: on the way back from B2, a has just changed**`],
  'cd-fl-g3': ['live', `B1 writes i and s first. a and b are read later
**2**`],
  'cd-fl-g4': ['live', `7 goes, then 3 (c), then 2 (its b is overwritten), then 1
**4**`],
  'cd-flow-x1': ['live', `B4: a, c. B3: b, c, n. B2: a, b, n. B1 writes a and b: **only n**
**Entry of B3: b, c, n**. After B3 comes B2: **a is live**
B2 writes c first, so c is dead at its entry`],
  'cd-flow-x2': ['reach', `From B1: d1, d2, d3. From B4: d5, d6, d7 (d7 kills d4)
3 + 3 = **6**`],
  'cd-flow-x3': ['regs', `Live: a b c d, t1 c d, t1 t2 c d, t1 t3 c d, a t1 d, e d
**4**`],
  'cd-flow-x4': ['flowk', `All four are right: **live: backwards, ∪**, **reaching: forwards, ∪**, **available: forwards, ∩**, **very busy: backwards, ∩**`],
  'cd-flow-x5': ['avail', `B2 works out a + b after writing a: **available at its exit**
Over B3 the value of B1 still holds: **available in B4**
The value is in y on one way and in x on the other, so w = x is wrong`],
  /* island exam */
  'cd-b1': ['tok bite', `while ( * p ++ != 0 ): 8. n += 1 ;: 4
8 + 4 = **12**`],
  'cd-b2': ['ll1', `**S → a S | b** and **S → a S b | ε**: a against FOLLOW = { b, $ }
Left recursion and a common beginning never work`],
  'cd-b3': ['items', `Start, S' → S •, S → a • S b, S → c •, S → a S • b, S → a S b •
**6**`],
  'cd-b4': ['deep calc', `^ means times and is deeper: 2 · 3 = 6, 1 · 2 = 2
6 − 2 = **4**`],
  'cd-b5': ['power merge', `**LL(1) is inside LR(1)**. **LALR(1) and SLR(1): the same states**
**Merging can create reduce/reduce conflicts**`],
  'cd-b6': ['dag', `a, b, a * b (x = y), x + y (now a), new a * b, z + y
**6**`],
  'cd-b7': ['live', `Before 4: a, y. 3: y, d. 2: x, c, d. 1: a, b, c, d
**4**`],
  'cd-b8': ['param', `a = 4 + 3 = 7, x = 4 · 10 = 40, a = 7 + 40 = 47, and a goes back into x
**47**`],
};
module.exports = { rules, how };
