/* Digital Logic, the exam way: rules: { key: [name, formula, what the letters mean] }, how: { question: ['keys', `one thought per line, **answer**`] } */
const rules = {
  /* Boolean algebra */
  series: ['Switches', 'in a row = AND, side by side = OR', 'In a row both must be on. Side by side one is enough.'],
  rows: ['Rows of a truth table', '2^{n} rows for n inputs', 'Every input doubles the number of rows.'],
  demorgan: ['De Morgan', '(A + B)′ = A′B′   and   (AB)′ = A′ + B′', 'Break the bar, change the sign.'],
  laws: ['Laws with 0 and 1', 'A + 1 = 1,  A · 0 = 0,  A + A = A,  A + A′ = 1,  A · A′ = 0', 'A + 0 and A · 1 change nothing.'],
  absorb: ['Absorption', 'A + AB = A   and   A + A′B = A + B', 'Look for a term that contains another one, or its opposite.'],
  consensus: ['Consensus', 'AB + A′C + BC = AB + A′C', 'A is plain in one term and barred in the other. The product of their partners, BC, can go. With brackets: (A + B)(A′ + C) = AC + A′B.'],
  dist: ['Share out', 'A + BC = (A + B)(A + C)   and   A(B + C) = AB + AC', ''],
  xor: ['XOR and XNOR', 'A ⊕ B = A′B + AB′   and   A ⊙ B = AB + A′B′', 'XOR: the two are different. XNOR: they are equal.'],
  xorlaws: ['Counting with XOR', 'A ⊕ A = 0,  A ⊕ 0 = A,  A ⊕ 1 = A′', 'The order does not matter. One bar on an input turns the result round, two bars cancel.'],
  parity: ['XOR of n letters', '1 for an odd number of 1s → 2^{n − 1} minterms', 'No two of these minterms are neighbours, so nothing can be grouped.'],
  minmax: ['Minterms and maxterms', 'F = Σm(rows with 1) = ΠM(rows with 0)', 'In a minterm 0 is written with a bar. In a maxterm 1 is written with a bar.'],
  nfun: ['Number of functions', 'k free rows → 2^{k} functions', 'All functions of n letters: 2^{n} free rows, so 2^{2^{n}}.'],
  selfdual: ['Self-dual functions', '2^{2^{n − 1}} of n letters', 'A row and its opposite row must give opposite values, so only half of the rows are free.'],
  complete: ['Functionally complete', 'it can make NOT, and AND or OR', 'It fails if every gate keeps 0 (all inputs 0 give 0), or keeps 1, or never falls when an input rises, or is only XOR.'],
  nand: ['Gates with 2 inputs, only NAND', 'NOT 1,  AND 2,  OR 3,  XOR 4,  XNOR 5', 'Only NOR: NOT 1, OR 2, AND 3, XNOR 4, XOR 5.'],
  twolevel: ['From a formula to one kind of gate', 'sum of products → NAND–NAND,   product of sums → NOR–NOR', 'Each bracket or product is one gate, and one more gate joins them.'],
  tryit: ['Test with values', 'put 0, then 1, for one letter and compare both sides', 'One row that differs is enough to throw an option out.'],
  /* maps */
  neighbour: ['Neighbours in a map', 'their numbers differ in exactly one bit', 'So their difference is 1, 2, 4, 8 …'],
  group: ['A group in the map', '2^{k} fields → n − k letters are left', 'Write only letters that stay the same: always 0 gives a bar, always 1 gives none.'],
  sop: ['Shortest sum of products', 'group the 1s, as large as possible: 1, 2, 4, 8 …', 'First the groups that a lonely 1 needs (essential), then as few others as possible. A × may help, but needs no cover.'],
  pos: ['Shortest product of sums', 'group the 0s, as large as possible', 'In a bracket, always 0 gives the plain letter, always 1 gives the barred letter.'],
  lists: ['Gates on lists of minterms', 'AND = in both,  OR = in at least one,  XOR = in exactly one', ''],
  /* table method */
  prime: ['Prime implicant', 'a group that no larger correct group contains', 'Let every group grow until it cannot.'],
  essential: ['Essential prime implicant', 'the only prime that covers some real 1', 'Look for a 1 with a single cross. A × does not count.'],
  join: ['Joining in the table', 'same dashes, and exactly one other place differs', 'This place becomes a dash.'],
  hazard: ['No flicker (static hazard)', 'every two neighbouring 1s share a group', 'For XA + X′B add the product of the partners: AB.'],
  /* multiplexers and decoders */
  mux2: ['2-to-1 multiplexer', 'Y = S′ · I_{0} + S · I_{1}', 'The select line comes in with a bar for input 0 and without a bar for input 1, and is multiplied by what stands at this input.'],
  mux4: ['4-to-1 multiplexer', 'Y = A′B′I_{0} + A′B I_{1} + AB′I_{2} + AB I_{3}', 'A is the high select line. Each input is multiplied by its own minterm of the select lines.'],
  sel: ['Select lines', 'k = ⌈log_{2} N⌉ for N inputs', 'k lines can name 2^{k} things.'],
  muxtree: ['A large MUX from m-to-1 parts', '(N − 1) / (m − 1) parts for N inputs', 'The same as N/m + N/m² + … + 1. It also counts demultiplexers.'],
  muxfun: ['A function of n letters', '2^{n − 1}-to-1 MUX and one NOT', 'n − 1 letters select. Each input gets 0, 1, the last letter x or x′.'],
  dec: ['Decoder', 'n inputs → 2^{n} outputs, output i is the minterm m_{i}', 'An OR of some outputs is the sum of these minterms.'],
  dectree: ['A large decoder from 3-to-8 parts', 'outputs / 8, and then the parts for their enables', ''],
  full3: ['Full adder as minterms', 'Sum = Σm(1, 2, 4, 7),   Carry = Σm(3, 5, 6, 7)', 'Sum: odd number of 1s. Carry: at least two 1s.'],
  prio: ['Priority encoder', 'the output is the number of the highest active input', ''],
  /* adders */
  half: ['Half adder', 'Sum = A ⊕ B,   Carry = AB', ''],
  full: ['Full adder', 'S = A ⊕ B ⊕ C,   C_{out} = AB + C(A ⊕ B)', ''],
  late: ['Delay of a gate', 'ready = latest input + delay of the gate', ''],
  ripple: ['Ripple-carry adder, n bits', 'T = (n − 1) · t_{carry} + t_{sum}', 'The last column waits for the carries of all columns before it.'],
  look: ['Carry look-ahead', 'C_{i + 1} = G_{i} + P_{i}C_{i}   with G = AB, P = A ⊕ B', 'Written out, C_{k} has k products with a P and one single G.'],
  lookT: ['Delay of a look-ahead adder', 'T = t_{P} + t_{AND} + t_{OR} + t_{XOR}', 'First P and G, then all carries at once in two levels, then the sums.'],
  addsub: ['Adder and subtractor', 'S = A + (B ⊕ M) + M', 'M = 0 adds. M = 1 turns B round and adds 1: A − B.'],
  over: ['Overflow in two’s complement', 'V = C_{n} ⊕ C_{n − 1}', 'Or: two numbers with the same sign give a result with the other sign. n bits hold −2^{n − 1} to 2^{n − 1} − 1.'],
  booth: ['Booth', 'operations = places where two neighbouring bits differ', 'First write a 0 behind the multiplier.'],
  bcdadd: ['Adding in BCD', 'digit sum above 9 → add 6 (0110) and carry 1', ''],
  array: ['Array multiplier, m × n bits', 'm · n AND gates', 'The longest way goes through about m + n cells.'],
  /* flip-flops */
  dff: ['D flip-flop', 'Q⁺ = D', 'It looks at D only at the edge of the clock.'],
  tff: ['T flip-flop', 'Q⁺ = T ⊕ Q', 'T = 1 turns Q round, T = 0 keeps it.'],
  jk: ['JK flip-flop', 'Q⁺ = JQ′ + K′Q', 'J = K = 1 turns Q round.'],
  sr: ['SR flip-flop', 'Q⁺ = S + R′Q   with SR = 0', 'S = R = 1 is forbidden.'],
  texc: ['What a T flip-flop needs', 'T = Q ⊕ Q⁺', 'T is 1 exactly where the bit changes.'],
  jkexc: ['What a JK flip-flop needs', '0→0: 0×,  0→1: 1×,  1→0: ×1,  1→1: ×0', 'Written as JK. One of the two never matters.'],
  nextst: ['Next state of a circuit', 'put the old Q values into all inputs, then change all at once', ''],
  clk: ['Clock period', 'T ≥ t_{clk→Q} + t_{logic, slowest} + t_{setup},   f = 1 / T', 'Hold time does not count here. 1 / (1 ns) = 1000 MHz.'],
  nandl: ['NAND latch', 'a 0 at any input forces the output to 1', 'S and R are active at 0. S = R = 0 is forbidden.'],
  norl: ['NOR latch', 'a 1 at any input forces the output to 0', 'S and R are active at 1. S = R = 1 is forbidden.'],
  toggle: ['A flip-flop that toggles', 'f_{out} = f_{clock} / 2', 'D = Q′, T = 1 or J = K = 1.'],
  race: ['Race around', 'J = K = 1, and the clock is high longer than the delay', 'Cure: master-slave or edge-triggered.'],
  /* counters and machines */
  states: ['Flip-flops and states', 'n flip-flops → 2^{n} states,   k states → ⌈log_{2} k⌉ flip-flops', ''],
  ring: ['Ring and Johnson counter', 'ring: n states,   Johnson: 2n states', 'With n flip-flops. 2^{n} − 2n patterns of a Johnson counter are never used.'],
  rip: ['Ripple counter', 'T ≥ n · t_{FF} + t_{read},   f = 1 / T', 'In the worst case the change runs through all n flip-flops.'],
  divide: ['A counter divides the frequency', 'f_{out} = f_{in} / number of states', 'In a row, multiply the numbers of states.'],
  detect: ['Finding a word of n letters', 'Mealy: n states,   Moore: n + 1 states', 'A state is the longest end of the input that is a beginning of the word.'],
  merge: ['Fewest states', 'states with equal rows become one', 'Equal outputs, and next states that are equal or already merged.'],
  /* numbers */
  base: ['Value in base b', '(d_{2}d_{1}d_{0})_{b} = d_{2}b² + d_{1}b + d_{0}', 'Every digit must be smaller than b.'],
  twos: ['Value in two’s complement', 'first bit counts −2^{n − 1}, all others as usual', '−x: turn all bits round and add 1.'],
  range: ['Range with n bits', 'two’s complement: −2^{n − 1} to 2^{n − 1} − 1', 'Sign and size, one’s complement: −(2^{n − 1} − 1) to 2^{n − 1} − 1, with two zeros.'],
  extend: ['More bits for the same number', 'copy the sign bit to the front', ''],
  hex: ['Hex, octal and binary', '1 hex digit = 4 bits,   1 octal digit = 3 bits', 'Group from the point, or from the right end.'],
  gray: ['Gray code', 'to Gray: g_{i} = b_{i + 1} ⊕ b_{i},   back: b_{i} = b_{i + 1} ⊕ g_{i}', 'The first bit stays as it is.'],
  bcd: ['Codes for decimal digits', 'BCD: each digit in 4 bits,   excess-3: digit + 3', 'BCD uses only 10 of the 16 patterns.'],
  shift: ['Shifting', 'left by k: · 2^{k},   right by k: / 2^{k}, rounded down', 'To the right, the sign bit is copied.'],
  point: ['Places behind the point', '1/2, 1/4, 1/8, 1/16 …', 'With f places a number fits if 2^{f} times the number is whole.'],
  parbit: ['Parity bit', 'odd parity: all 1s together are an odd number', ''],
  /* floats */
  single: ['IEEE single, normal number', '(−1)^{s} · 1.f · 2^{E − 127}', '1 sign bit, 8 bits for E, 23 bits for f. Cut the 32 bits at 1 | 8 | 23.'],
  gap: ['Gap between neighbours', '2^{e − f}', 'e: real exponent, f: number of fraction bits. Single: 2^{e − 23}.'],
  whole: ['Whole numbers in a float', 'exact up to 2^{f + 1}', 'f fraction bits and the hidden 1. Single: 2^{24}.'],
  special: ['Reserved exponents', 'E = 0: zero and tiny numbers,   E all 1s: infinity (f = 0) or NaN', 'So normal numbers use E = 1 to 254.'],
  largest: ['Largest number of a format', '(2 − 2^{−f}) · 2^{E − bias}   with E = 11…10', 'f: number of fraction bits, all of them 1.'],
  tiny: ['Smallest positive number', '2^{−f} · 2^{1 − bias}', 'A denormal: E = 0, and only the last of the f fraction bits is 1.'],
  align: ['Adding floats', 'make the exponents equal, add, bring back to 1.f', 'The smaller number is shifted to the right.'],
  rnd: ['Rounding', 'every single step is rounded, so the order matters', ''],
};
const how = {
  /* ---- Boolean algebra ---- */
  'dl-bo1': ['series', `Both switches stand in a row: A · B
A · B = 1 only for A = 1 and B = 1: **when both are on**`],
  'dl-bo2': ['rows', `n = 5
2^{5} = **32** rows`],
  'dl-bo3': ['demorgan', `Break the bar over A + B and turn + into ·
(A + B)′ = **A′B′**`],
  'dl-bo4': ['laws', `a and a′ are never 1 together
So a · a′ = 0, not 1: **a · a′ = 1 is no law**`],
  'dl-bo5': ['xor xorlaws', `Rows PQ = 00, 01, 10, 11: P′ + Q = 1, 1, 0, 1 and P′Q = 0, 1, 0, 0
F = XOR of both = 1, 0, 0, 1
F is 1 for equal letters: **P ⊙ Q**
One bar turns XOR into XNOR: **P′ ⊕ Q** is the same`],
  'dl-bo6': ['tryit', `X is the majority: if two inputs are equal, they decide
a = b: X(a, b, anything) = a, and this is X(a, b, c): right
a ≠ b: X(a, b, y) = y, with y = X(a, b, c): right. So **the second line** holds
X(a, c, c) = c, so the third line is X(a, X(a, b, c), c) = X(a, b, c): **right, too**`],
  'dl-bo7': ['laws', `x + 1 = 1, not x: **wrong**
x · x = x, not 0: **wrong**
x · 1 = x and x + x′ = 1 are laws`],
  'dl-bo8': ['tryit', `XOR can be moved around freely, but + and ⊕ cannot be mixed
x = 0, y = 1, z = 1: (x + y) ⊕ z = 1 ⊕ 1 = 0
x ⊕ (y + z) = 0 ⊕ 1 = 1: different, so **(x + y) ⊕ z = x ⊕ (y + z)** is not always true`],
  'dl-bo9': ['xorlaws', `Left: P ⊕ P′ = 1, and 1 ⊕ Q = Q′
Right: P ⊙ P′ = 0, and 0 ⊙ Q′ = (0 ⊕ Q′)′ = Q
Q′ is not Q: **the last line is wrong**`],
  'dl-bo10': ['xorlaws', `XOR both sides with x_{2} ⊕ x_{4}: x_{1} ⊕ x_{3} = x_{2} ⊕ x_{4}
Two bars cancel: x_{1}′ ⊕ x_{3}′ = x_{1} ⊕ x_{3}, and the same on the right
So **x_{1}′ ⊕ x_{3}′ = x_{2}′ ⊕ x_{4}′**`],
  'dl-bo11': ['xorlaws', `x # 0 = x, x # 1 = x′, x # x = 0: these are the rules of XOR
x ⊕ y = **xy′ + x′y**`],
  'dl-bo12': ['demorgan tryit', `X′ + Y′ = (XY)′, so # is NAND
Swap the inputs: (QR)′ = (RQ)′, S2 is true
P = Q = 0, R = 1: (P # Q) # R = 1 # 1 = 0, but P # (Q # R) = 0 # 1 = 1, S1 is false
**Only S2**`],
  'dl-bo13': ['minmax', `P′ = 1: rows 0, 1, 2, 3. QR = 1: rows 3, 7
F = Σm(0, 1, 2, 3, 7): S2
The rows with 0: ΠM(4, 5, 6): S3
**Only S2 and S3**`],
  'dl-bo14': ['complete', `g = X′Y(Z + Z′) + XY = X′Y + XY = Y: only a wire, not complete
f(0, 0, 0) = 1 and f(1, 1, 1) = 0: f can make NOT
f is no XOR and not self-dual either, so **only f** is complete`],
  'dl-bo15': ['xorlaws', `Write all letters in one row: 1, P, P, Q, P, Q, Q, 0
P three times → P. Q three times → Q
F = 1 ⊕ P ⊕ Q = **(P ⊕ Q)′**`],
  'dl-bo16': ['selfdual', `2^{n} rows form 2^{n} / 2 = 2^{n − 1} pairs
Each pair has 2 choices: **2 to the power 2^{n − 1}**`],
  'dl-bo17': ['xorlaws', `One bar turns XOR into XNOR: x ⊕ y′ and x′ ⊕ y are XNOR
Two bars cancel: **x′ ⊕ y′** = x ⊕ y, the XOR`],
  'dl-bo18': ['minmax', `PQ = 11-: rows 6, 7
QR′ = -10: rows 2, 6
PR′ = 1-0: rows 4, 6
Together: **m_{2} + m_{4} + m_{6} + m_{7}**`],
  'dl-bo19': ['twolevel dist', `AB + C = (A + C)(B + C): two brackets
One NOR for each bracket: 2
One NOR to join them: 2 + 1 = **3**`],
  'dl-bo20': ['dist laws', `Middle: PQ′ + PR = P(Q′ + R), so P must be 1
P = 1: P′R′ = 0, and the last bracket is Q′
(1)(Q′ + R)(Q′) = Q′, so F = **PQ′**`],
  'dl-bo21': ['xorlaws', `X ∗ Y is XNOR, so Z = X ⊕ Y ⊕ 1
Move letters over: X = Y ⊕ Z ⊕ 1 = Y ∗ Z: P is true. In the same way Q
X ∗ Y ∗ Z = Z ∗ Z = 1: R is true
**All three**`],
  'dl-bo22': ['nfun', `The table has 2^{n} rows
Each row is 0 or 1: **2 to the power 2^{n}**`],
  'dl-bo23': ['minmax', `x′y′, x′y, xy are the rows 00, 01, 11. Only 10 gives 0
Maxterm of row 10: **x′ + y**`],
  'dl-bo24': ['absorb demorgan', `f(A, B) = A′ + B
Inside: f(x + y, y) = (x + y)′ + y = x′y′ + y = x′ + y
Outside: (x′ + y)′ + z = **xy′ + z**`],
  'dl-bo25': ['absorb consensus', `A + A′B = **A + B**: absorption
AB + A′C + BC = **AB + A′C**: consensus
(A ⊕ B)C = **AC ⊕ BC**: AND shares out over XOR`],
  'dl-bo26': ['nand', `XOR from plain A and B
**4** NAND gates`],
  'dl-bo-m1': ['consensus', `A is plain in AB and barred in A′C. Partners: B and C
Their product BC can go: **AB + A′C**`],
  'dl-bo-m2': ['nfun', `2^{3} = 8 rows, and 2 of them are fixed
8 − 2 = 6 free rows
2^{6} = **64**`],
  'dl-bo-m3': ['complete', `**NAND**: (AA)′ = A′, and two NANDs make AND
**OR and NOT**: De Morgan gives AND
**XOR, AND and 1**: A ⊕ 1 = A′
AND and OR alone never make NOT`],
  'dl-bo-m4': ['dist', `(A + B)(A + C) = A + BC
A = 1: 4 rows. A = 0 and BC = 1: 1 row
4 + 1 = **5**`],
  'dl-bo-g1': ['dist', `The chief must say yes: A. One more: B + C
A(B + C) = **AB + AC**`],
  'dl-bo-g2': ['parity', `n = 4: 2^{3} = 8 minterms
Nothing can be grouped: **8** products`],
  'dl-bo-g3': ['nand demorgan', `A + B = (A′ · B′)′
A′ and B′: 1 NAND each. Then one NAND of both
2 + 1 = **3**`],
  'dl-bo-g4': ['complete', `x ∘ 1 = x′: NOT
(x ∘ 1) ∘ y = (x′)′y = xy: AND. So it is complete with the 1
Alone: 0 ∘ 0 = 0, so it always keeps 0 and never makes NOT
**Every function, if the constant 1 is also given**`],
  'dl-bool-x1': ['consensus xor tryit', `**AB + A′C + BC = AB + A′C**: consensus
A ⊕ B ⊕ AB = A′B + AB′ + AB = **A + B**
(A + B)(A′ + C) = **AC + A′B**: consensus with brackets
Every other option fails for one row`],
  'dl-bool-x2': ['selfdual', `n = 4: 2^{3} = 8 pairs of rows
The pair of 0000 is fixed: 8 − 1 = 7 pairs are free
2^{7} = **128**`],
  'dl-bool-x3': ['complete', `x → 0 = x′ + 0 = x′: NOT
x′ → y = x + y: OR. So **{→, 0}** is complete
AND with OR never falls when an input rises: no NOT
XOR with constants makes only XOR sums: no AND`],
  'dl-bool-x4': ['twolevel nand', `f = ((A′B)′ · C′)′: a NAND of (A′B)′ and C′
C′: 1 gate. A′: 1 gate. (A′B)′: 1 gate. The last NAND: 1 gate
1 + 1 + 1 + 1 = **4**`],
  'dl-bool-x5': ['parity', `w ⊕ x ⊕ y ⊕ z: 2^{3} = 8 rows
wxyz: only 1111, an even number of 1s, so it is a new row
8 + 1 = **9**`],
  /* ---- maps ---- */
  'dl-km1': ['neighbour', `0 = 0000 and 1 = 0001, 4 = 0100, 8 = 1000: one bit each
3 = 0011: two bits, so **3** is no neighbour`],
  'dl-km2': ['group', `4 = 2^{2} fields, so k = 2
n − k = 4 − 2 = **2** letters`],
  'dl-km3': ['group', `A group has 2^{k} fields: 1, 2, 4, 8, 16
**6** is no power of 2`],
  'dl-km4': ['group', `0–3 = 00--, 8–11 = 10--
A, C and D change. B is always 0: **B′**`],
  'dl-km5': ['sop', `0, 4, 8, 12 = --00: b_{1}′b_{0}′
0, 2, 8, 10 = -0-0: b_{2}′b_{0}′
11 pairs with 10 = 101-: b_{3}b_{2}′b_{1}
**b_{1}′b_{0}′ + b_{2}′b_{0}′ + b_{3}b_{2}′b_{1}**`],
  'dl-km6': ['minmax sop', `The zeros are 0, 1, 2, 4: F = **ΠM(0, 1, 2, 4)**
Pairs with 7: 3 → YZ, 5 → XZ, 6 → XY
F = **XY + YZ + XZ**`],
  'dl-km7': ['sop', `f(w, 0, 0, z) = 1: x′y′
f(w, 1, y, z) = wz + y: gives wz and xy
The fields 2 and 3 are free, f(1, x, 1, z) = x + z fits
f = x′y′ + xy + wz: 2 + 2 + 2 = **6** letters`],
  'dl-km8': ['demorgan absorb', `F′ = X′Y′Z′ + XY′ + YZ′: **the last one**
The ones are 0, 2, 4, 5, 6: **XY′ + Z′**
Share out: **(X + Z′)(Y′ + Z′)**`],
  'dl-km9': ['twolevel xor', `In all fields x = z: f = xz + x′z′ = x ⊙ z
As product of sums: (x + z′)(x′ + z): two brackets
2 + 1 = **3** NOR gates`],
  'dl-km10': ['pos', `Zeros: 4, 9, 12, 13, 14. Free: 5, 6, 11, 15
9, 11, 13, 15 = 1--1: (w′ + z′)
4, 6, 12, 14 = -1-0: (x′ + z)
**(w′ + z′)(x′ + z)**`],
  'dl-km11': ['demorgan', `F′ = 1 needs every product of F to be 0
D′ = 0: D = 1. A = 0 makes A′C or A′C′D a 1, so A = 1
AB′ = 0: B = 1. AC′D = 0: C = 1
Only ABCD = 1111: **1** minterm`],
  'dl-km12': ['sop', `0, 2, 8, 10 = -0-0: Q′S′
5, 7, 13, 15 = -1-1: QS
**Q′S′ + QS**`],
  'dl-km13': ['absorb', `F = Q(P + P′R + P′R′S)
P + P′R = P + R, and R + R′S = R + S
F = Q(P + R + S) = **PQ + QR + QS**`],
  'dl-km14': ['dist', `(P + Q′ + R′)(P + Q′ + R) = P + Q′
(P + Q′)(P + Q + R′) = P + Q′(Q + R′)
Q′Q = 0: **P + Q′R′**`],
  'dl-km15': ['lists', `f = (f_{1} and f_{2}) or f_{3}
8 is in f, but not in f_{3}: f_{2} must have 8
4, 5, 7 are in f_{1}, but not in f: f_{2} must not have them
6 is in f_{3} anyway: it may be there. **Σm(6, 8)**`],
  'dl-km16': ['group', `1, 3, 9, 11 = -0-1: x′z
4, 6, 12, 14 = -1-0: xz′
f = x′z + xz′: only x and z count: **two**`],
  'dl-km17': ['minmax', `A product may only cover 0, 4, 5, 7, 8, 9, 13, 15
w′y = 0-1-: rows 2, 3, 6, 7. Row 2 is not in the list
So **x′y′z′ + wx′y′ + w′y** is not f`],
  'dl-km18': ['minmax', `BC′D′ = -100: 4, 12
A′C′D = 0-01: 1, 5
AB′D = 10-1: 9, 11
Together 1, 4, 5, 9, 11, 12: **BC′D′ + A′C′D + AB′D**`],
  'dl-km19': ['sop', `1 pairs only with 5, 6 with 7, 11 with 15, 12 with 13
These four pairs cover all ones, the group of four is not needed
4 pairs of 3 letters: 4 · 3 = **12**`],
  'dl-km20': ['sop', `1, 5 = -01: B′C. 2, 6 = -10: BC′. Both needed
7 is left: with 6 it is AB, with 5 it is AC
**B′C + BC′ + AB** or **B′C + BC′ + AC**`],
  'dl-km-m1': ['sop', `0, 2, 8, 10 = -0-0: B′D′
5, 7, 13, 15 = -1-1: BD
2 + 2 = **4** letters`],
  'dl-km-m2': ['group', `0, 2, 8, 10 = -0-0: the four corners
B = 0 and D = 0 in all: **B′D′**`],
  'dl-km-m3': ['pos', `Zeros: 4, 5, 6
4, 5 = 10-: (A′ + B). 4, 6 = 1-0: (A′ + C)
**(A′ + B)(A′ + C)**`],
  'dl-km-m4': ['sop', `3, 7, 11, 15 = --11: CD
1 is left. With the free 0, 2 and with 3: 00--: A′B′
2 + 2 = **4** letters`],
  'dl-km-g1': ['sop', `Ones: 2, 3, 5, 7. Free: 10 to 15
2, 3, 10, 11 = -01-: B′C
5, 7, 13, 15 = -1-1: BD
**B′C + BD**`],
  'dl-km-g2': ['sop', `Ones: 0, 2, 6, 8. Free: 10 to 15
0, 2, 8, 10 = -0-0: B′D′
2, 6, 10, 14 = --10: CD′
**B′D′ + CD′**`],
  'dl-km-g3': ['sop', `Ones: 7, 11, 13, 14, 15. Each of the first four pairs only with 15
BCD, ACD, ABD, ABC
4 · 3 = **12** letters`],
  'dl-km-g4': ['sop', `AB is larger: A = 1, C = 0: AC′
Both high bits 1: B = 1, D = 0: ABD′. Both 0: BC′D′
2 + 3 + 3 = **8** letters`],
  'dl-map-x1': ['prime essential', `Fours: B′C′ (0, 1, 8, 9), B′D′ (0, 2, 8, 10), CD′ (2, 6, 10, 14)
Pairs: A′C′D (1, 5), A′BD (5, 7), A′BC (6, 7). So p = 6
9 lies only in B′C′, 14 only in CD′. So e = 2
10 · 6 + 2 = **62**`],
  'dl-map-x2': ['sop pos', `4, 5, 12, 13: BC′. 1, 3, 9, 11: B′D. **f = BC′ + B′D**
Zeros: 0, 2, 8, 10 → (B + D). 6, 14, 15 and the free 7 → (B′ + C′)
**f = (B + D)(B′ + C′)**
A stands in no term: **f does not depend on A**`],
  'dl-map-x3': ['sop', `The ones form a ring of pairs: 0–1–5–7–6–2–0
Three pairs cover all six: take every second one
There are two ways to start: **2**`],
  'dl-map-x4': ['sop', `12 pairs only with 8: AC′D′
5, 7 = 01-1: A′BD, or 5 with 7, 13, 15 is not allowed (13 is 0)
2, 3 = 001-: A′B′C
3 + 3 + 3 = **9** letters`],
  /* ---- table method ---- */
  'dl-pi2': ['join', `0110, 1001: four bits differ
0-10, 01-0: the dashes differ. 0011, 0101: two bits differ
**0-10 and 1-10**: same dash, one bit differs`],
  'dl-pi3': ['prime', `1 = 001, 3 = 011, 6 = 110, 7 = 111
Pairs: 1–3 (A′C), 3–7 (BC), 6–7 (AB). No group of four
**3** prime implicants`],
  'dl-pi4': ['essential sop', `1, 3, 5, 7: P′S. 4, 5, 12, 13: QR′. Both essential
2, 10, 14 are left
2–3 and 10–14: **P′S + QR′ + P′Q′R + PRS′**
2–10 and 12–14: **P′S + QR′ + PQS′ + Q′RS′**`],
  'dl-pi5': ['essential', `0: only Q′S′ (0, 2, 8, 10)
5: only P′QS (5, 7)
9: only PQ′ (8, 9, 10, 11)
**3** essential primes`],
  'dl-pi6': ['prime', `0, 2, 4, 6 = 0--0: w′z′
5 pairs only with 4: w′xy′. 10 pairs only with 2: x′yz′
**3** prime implicants`],
  'dl-pi7': ['hazard', `Neighbouring ones: 5–7, 5–13, 7–15, 13–15, 12–13, 11–15
5, 7, 13, 15 make xz. 12, 13 make wxy′. 11, 15 make wyz
With the pairs of xz written out: **wxy′, wyz, wxz, w′xz, xy′z, xyz**`],
  'dl-pi8': ['essential', `Ones: a′c (1, 3), ac′ (4, 6), b′c (1, 5), ab′ (4, 5)
3 lies only in a′c, 6 only in ac′
**a′c and ac′**`],
  'dl-pi9': ['sop', `Ring of pairs: 0–1–5–7–6–2–0
Cover six fields with three pairs: every second pair
**2** ways`],
  'dl-pi10': ['prime', `5, 7, 13, 15: BD
Pairs: 1–5, 6–7, 11–15, 12–13
1 + 4 = **5**`],
  'dl-pi11': ['essential', `1, 6, 11 and 12 have a single neighbour each
Their pairs are essential: **4**. BD is not: all its fields are covered already`],
  'dl-pi12': ['hazard', `f = AB′ + BC: B is barred in one and plain in the other
Partners: A and C. Add **AC**`],
  'dl-pi13': ['essential', `A group that can grow loses a letter: **only primes** in a shortest answer
An essential prime is the only cover of some 1: **it is in every shortest answer**
A ring of pairs (0, 1, 2, 5, 6, 7) has **no essential prime**`],
  'dl-pi14': ['join', `Count the 1s: 0 → 0. 1, 2, 8 → 1. 9, 10 → 2. 15 → 4
Different counts: 0, 1, 2, 4: **4** groups`],
  'dl-pi-m1': ['prime', `Fours: 0, 1, 8, 9 (B′C′), 0, 2, 8, 10 (B′D′), 2, 6, 10, 14 (CD′)
Pairs that fit into no four: 5–7, 6–7, 1–5
3 + 3 = **6**`],
  'dl-pi-m2': ['essential', `9: only in B′C′. 14: only in CD′
All other fields lie in two primes or more: **2**`],
  'dl-pi-m3': ['join', `-01- and -11-: same dashes, only the second place differs
It becomes a dash: **--1-**`],
  'dl-pi-m4': ['essential prime', `The only cover of a 1 must be used: **in every shortest sum**
Groups grow for free: **only primes** are used
A ring of pairs has **no essential prime**`],
  'dl-pi-g1': ['essential', `Primes: B′D, A′BC′, ABC, A′C′D, ACD
B′D (3 or 11), A′BC′ (4), ABC (14) are essential and cover all ones
A′C′D and ACD can go: **2**`],
  'dl-pi-g2': ['essential sop', `0–1 (A′B′C′) and 10–14 (ACD′) are essential
5, 7, 15 are left. Pairs: 1–5, 5–7, 7–15, 14–15
Two pairs that cover them: 1–5 with 7–15, 5–7 with 7–15, 5–7 with 14–15
**3**`],
  'dl-pi-g3': ['hazard', `f = A′C′ + AB: partners C′ and B
Add **BC′**`],
  'dl-pi-g4': ['join', `3, 5, 6, 9, 10, 12 have two 1s, 15 has four
Two numbers can only be joined if their counts differ by 1
**0** pairs`],
  'dl-tab-x1': ['join', `Difference 1: 0–1, 10–11, 14–15: 3 pairs
Difference 2: 0–2, 8–10: 2 pairs
Difference 4: 10–14, 11–15: 2 pairs. Difference 8: 0–8, 2–10: 2 pairs
3 + 2 + 2 + 2 = **9**`],
  'dl-tab-x2': ['essential', `2: only P1. 7: only P2. 13: only P5. **P1, P2, P5 are essential**
11 is left: P3 or P4. So 3 + 1 = **4 terms**
Two choices: **two minimal sums**`],
  'dl-tab-x3': ['group', `n − k = 2 letters are left of n = 5, so k = 3
2^{3} = **8** minterms`],
  /* ---- multiplexers ---- */
  'dl-mu1': ['sel', `N = 8
log_{2} 8 = **3**`],
  'dl-mu2': ['dec', `n = 4
2^{4} = **16**`],
  'dl-mu3': ['mux2', `S = A, I_{0} = 0, I_{1} = B
Y = A′ · 0 + A · B = **AB**`],
  'dl-mu4': ['mux2', `M1 = A′ · X_{1} + A · X_{2} = A′ · 1 + A · 1 = 1
M2 = B′ · X_{3} + B · X_{4} = B′ · 0 + B · 0 = 0
Y = C′ · M1 + C · M2 = C′ · 1 + C · 0 = C′
Y = 1 for C = 0. A and B are free: 2 · 2 = **4**`],
  'dl-mu5': ['mux2', `S = clock, I_{0} = Q (the output), I_{1} = D
Q = clock′ · Q + clock · D
Clock 1: Q follows D. Clock 0: Q stays. This is a **D latch**, because no edge is needed`],
  'dl-mu6': ['dec', `1 KB = 1024 bytes = 2^{10}, so m = 10
n = 2^{10} = 1024
m + n = 10 + 1024 = **1034**`],
  'dl-mu7': ['sel', `N = 32 registers
log_{2} 32 = **5**`],
  'dl-mu8': ['lists', `AND of f_{1} and f_{2}: in both: 2, 8, 14
XOR with f_{3} = 2, 7, 11, 14: in exactly one: 7, 8, 11
**Σm(7, 8, 11)**`],
  'dl-mu9': ['mux4', `I_{0} = 0, I_{1} = 1, I_{2} = R, I_{3} = R′
F = P′Q′ · 0 + P′Q · 1 + PQ′ · R + PQ · R′ = P′Q + PQ′R + PQR′
P′Q contains P′QR′, and P′QR′ + PQR′ = QR′
F = **P′Q + QR′ + PQ′R**`],
  'dl-mu10': ['mux2', `y = x′ · b + x · a
One input selects between two others: **Multiplexer**`],
  'dl-mu11': ['prio', `D_{3} = 1 gives 11, whatever the others are
The highest 1 wins: **Priority encoder**`],
  'dl-mu12': ['mux4', `I_{0} = R, I_{1} = R′, I_{2} = R′, I_{3} = R
f = P′Q′R + P′QR′ + PQ′R′ + PQR
Rows with an odd number of 1s: **P ⊕ Q ⊕ R**`],
  'dl-mu13': ['muxfun', `n − 1 letters go to the select lines
The last letter gives 0, 1, x or x′ at the inputs
**2^{n − 1}-to-1**`],
  'dl-mu14': ['dectree', `64 / 8 = 8 decoders for the outputs
8 enables: 8 / 8 = 1 more decoder
8 + 1 = **9**`],
  'dl-mu15': ['mux2', `Z = T: output = T′ · X + T · Y
T = 0: T + R = R, so X = R. T = 1: T + R = 1, so Y = 1
**R to X, 1 to Y, T to Z**`],
  'dl-mu16': ['muxtree', `N = 64, m = 4
64/4 + 16/4 + 4/4 = 16 + 4 + 1 = 21
Or (64 − 1) / (4 − 1) = 63 / 3 = **21**`],
  'dl-mu17': ['mux2', `First: A′ · B + A · B′ = A ⊕ B
Second: S = A ⊕ B, I_{0} = C, I_{1} = 0: Y = (A ⊕ B)′ · C
Y = 1: **C = 1 and A = B**`],
  'dl-mu18': ['full3', `Carry: 011, 101, 110, 111 = **lines 3, 5, 6, 7**
Sum: 001, 010, 100, 111 = **lines 1, 2, 4, 7**`],
  'dl-mu-m1': ['mux4', `f = A′B′ · C + A′B · C′ + AB′ · C′ + AB · C
Minterms 1, 2, 4, 7: an odd number of 1s
f = **A ⊕ B ⊕ C**`],
  'dl-mu-m2': ['muxtree', `N = 16, m = 2
(16 − 1) / (2 − 1) = **15**`],
  'dl-mu-m3': ['dec', `Σm(0, 3, 5, 6) = 000, 011, 101, 110
An even number of 1s: the opposite of XOR
**(A ⊕ B ⊕ C)′**`],
  'dl-mu-m4': ['muxfun', `Pairs of rows (D = 0, D = 1): input 0: 0, 1 → D
1: 2, 3 → D. 2: 4, 5 → D′. 3: 6, 7 → 0. 4: 8, 9 → 0. 5: 10, 11 → D. 6, 7 → 1
D stands at the inputs 0, 1 and 5: **3**`],
  'dl-mu-g1': ['hex dec', `0x9A3 = 1001 1010 0011
A₁₁A₁₀ = 10
10 in binary is chip **2**`],
  'dl-mu-g2': ['prio', `Active: 2, 5, 6
The highest one: **6**`],
  'dl-mu-g3': ['mux4', `f = A′B′ · 1 + A′B · C + AB′ · 0 + AB · C′
A′B′: 2 rows. A′BC: 1 row. ABC′: 1 row
2 + 1 + 1 = **4**`],
  'dl-mu-g4': ['mux2', `A ⊕ B = A′ · B + A · B′: one MUX with S = A, I_{0} = B, I_{1} = B′
B′ = B′ · 1 + B · 0: one more MUX with S = B, I_{0} = 1, I_{1} = 0
1 + 1 = **2**`],
  'dl-mux-x1': ['mux4', `f = A′B′ · C + A′B · 1 + AB′ · C′ + AB · 0
Rows: A′B′C = 1, A′B = 2, 3, AB′C′ = 4: **Σm(1, 2, 3, 4)**
A = 0: B + C. A = 1: (B + C)′. So **A ⊕ (B + C)**
B + B′C = B + C gives **A′B + A′C + AB′C′**`],
  'dl-mux-x2': ['dectree', `64 / 8 = 8 decoders for the outputs
1 more for the 8 enables: 8 + 1 = **9**`],
  'dl-mux-x3': ['full3 demorgan', `O_{i} = m_{i}′. A NAND of some outputs is the OR of these minterms
**Sum = NAND(O_{1}, O_{2}, O_{4}, O_{7})**, **Carry = NAND(O_{3}, O_{5}, O_{6}, O_{7})**
AND of the other outputs = “none of these rows”: **Sum = AND(O_{0}, O_{3}, O_{5}, O_{6})**`],
  'dl-mux-x4': ['mux2', `g = C′ · A + C · B
f = D′ · g + D · A′
D = 1: f = A′, so A = 0, B and C free: 2 · 2 = 4
D = 0: f = g. C = 0: A = 1, B free: 2. C = 1: B = 1, A free: 2
4 + 2 + 2 = **8**`],
  /* ---- adders ---- */
  'dl-ad1': ['full', `S = 1 ⊕ 1 ⊕ 1 = 1
C_{out} = 1 · 1 + 1 · 0 = 1
**sum 1, carry 1** (1 + 1 + 1 = 3 = 11 in binary)`],
  'dl-ad2': ['half', `Sum = A ⊕ B, carry = AB
**XOR and AND**`],
  'dl-ad3': ['late', `Latest input: 7 ns. Gate: 2 ns
7 + 2 = **9** ns`],
  'dl-ad4': ['booth', `Q with a 0 behind it: 1010 0100 1010 1010 | 0
1→0→1→0: 3 changes. 0→0: none. 0→1→0: 2. 0→1→0→1→0→1→0→1→0: 8
3 + 2 + 8 = **13**`],
  'dl-ad5': ['ripple', `A = 0000 0001. The carry must start in the first column: B ends in 1
It must pass all others. There A = 0, so B = 1 everywhere
B = 1111 1111 = **−1**`],
  'dl-ad6': ['look', `C_{1}: 1 AND. C_{2}: 2. C_{3}: 3. C_{4}: 4
1 + 2 + 3 + 4 = 10 ANDs, and one OR for each carry: 4
**10 and 4**`],
  'dl-ad7': ['lookT', `XOR from AND and OR: 2 levels
P: 2, carries: 1 + 1 = 2, sum: 2
2 + 2 + 2 = **6**`],
  'dl-ad8': ['sop', `Ones: 5, 6, 7, 8, 9. Free: 10 to 15
8 to 15: A. 5, 7, 13, 15: BD. 6, 7, 14, 15: BC
A + BD + BC = A + B(C + D): OR, AND, OR = **3** gates`],
  'dl-ad9': ['array', `The n² cells work side by side
The longest way: about n + n = 2n cells. **Θ(n)**`],
  'dl-ad10': ['lookT', `t_{P} = 3, AND = 1, OR = 1, sum XOR = 3
3 + 1 + 1 + 3 = **8** ns`],
  'dl-ad11': ['booth', `1010 1010 | 0
Changes: 1→0→1→0→1→0→1→0 is 7, and 0→0 is none
**7**`],
  'dl-ad12': ['array', `m = n = 6
6 · 6 = **36**`],
  'dl-ad13': ['full', `A = B = 1: C_{out} = 1 + … = 1, **whatever comes in**
A = B = 0: C_{out} = 0, **the carry dies**
A ≠ B: C_{out} = 0 + C · 1 = C, **carry out = carry in**`],
  'dl-ad-m1': ['addsub', `M = 1: B ⊕ 1 = B′
S = A + B′ + 1 = **A − B**`],
  'dl-ad-m2': ['over', `Overflow: only one of the two carries is 1
**XOR of the carry into and out of the last column**`],
  'dl-ad-m3': ['twos', `0110 + 0101 = 1011
−8 + 0 + 2 + 1 = **−5**
(6 + 5 = 11 does not fit into −8 to 7: overflow)`],
  'dl-ad-m4': ['ripple', `n = 12, t_{carry} = 4, t_{sum} = 5
11 · 4 + 5 = 44 + 5 = **49** ns`],
  'dl-ad-g1': ['addsub over', `S = 0011 + 1010 + 1 = 1110 (3 − 5 = −2)
−2 fits into −8 to 7: V = 0
**1110 and V = 0**`],
  'dl-ad-g2': ['look', `C_{4} = G_{3} + P_{3}G_{2} + P_{3}P_{2}G_{1} + P_{3}P_{2}P_{1}G_{0} + P_{3}P_{2}P_{1}P_{0}C_{0}
4 products and one single G: 4 + 1 = **5** inputs`],
  'dl-ad-g3': ['booth', `0111 0111 | 0
Changes: 0→1, 1→0, 0→1, 1→0: **4**`],
  'dl-ad-g4': ['bcdadd', `7 + 8 = 15 > 9: correct, carry 1
5 + 6 + 1 = 12 > 9: correct, carry 1
4 + 3 + 1 = 8: fine
**2** corrections`],
  'dl-add-x1': ['ripple late', `A ⊕ B in all columns at once: 20 ns
Each column passes the carry through AND and OR: 10 + 10 = 20 ns
Carry into the last column: 20 + 7 · 20 = 160 ns
Last sum, one XOR: 160 + 20 = **180** ns`],
  'dl-add-x2': ['look', `C_{k} has k products and one single G: k + 1 terms
2 + 3 + 4 + 5 = **14**`],
  'dl-add-x3': ['addsub over', `M = 1: S = A + B′ + 1 = **A − B**
Without signs: A + (15 − B) + 1 = 16 + (A − B), so **C_{4} = 1 means A ≥ B**
V = **C_{4} ⊕ C_{3}**, for adding and subtracting
0011 − 0101 = 3 − 5 = −2 = 1110, not 0010`],
  'dl-add-x4': ['bcdadd', `6 + 8 = 14: correct, carry 1
9 + 5 + 1 = 15: correct, carry 1
7 + 7 + 1 = 15: correct, carry 1
4 + 2 + 1 = 7: fine. **3** stages`],
  /* ---- flip-flops ---- */
  'dl-ff1': ['dff', `Edge-triggered: **only when the clock changes in one direction**
A latch would look the whole time while the clock is 1`],
  'dl-ff2': ['tff', `T = 1, Q = 1
Q⁺ = 1 ⊕ 1 = **0**`],
  'dl-ff3': ['sr', `SR: S = R = 1 is forbidden
JK turns round for 1, 1. D and T have one input only
**D, T and JK**`],
  'dl-ff4': ['dff sop', `D = next value. Rows PQ_{1}Q_{0}: up 00→01→10→11→11, down 00→00, 01→00, 10→01, 11→10
D_{1} = 1 for 001, 010, 011, 111: **P′Q_{1} + P′Q_{0} + Q_{1}Q_{0}**
D_{0} = 1 for 000, 010, 011, 110: **P′Q_{1} + P′Q_{0}′ + Q_{1}Q_{0}′**`],
  'dl-ff5': ['texc', `00 → 01 → 10 → 11 → 11
Q_{1} changes only at 01: **T_{1} = Q_{1}′Q_{0}**
Q_{0} changes at 00, 01, 10, not at 11: **T_{0} = Q_{1}′ + Q_{0}′**`],
  'dl-ff6': ['tff dff', `Q_{1}⁺ = Q_{0} ⊕ Q_{1}, Q_{0}⁺ = Q_{1}
Q_{1}Q_{0}: 11 → 01 → 10 → 11 → 01
After edge 3 and 4: **11 and 01**`],
  'dl-ff7': ['tff dff', `J = K makes a T flip-flop: Q_{JK}⁺ = Q_{JK} ⊕ Q_{D}, and Q_{D}⁺ = Q_{JK}
(Q_{D}, Q_{JK}): (1, 0) → (0, 1) → (1, 1) → (1, 0) → …
Q_{JK}: **0110110…**`],
  'dl-ff8': ['texc', `Q_{2}Q_{1}: 00 → 10 → 11 → 01 → 00
Q_{1} changes at 10 and at 01, not at 00 and 11
T = 1 for different letters: **Q_{1} ⊕ Q_{2}**`],
  'dl-ff9': ['nandl', `S = 0 forces Q = 1
R = 0 forces Q′ = 1
**Q = 1, Q′ = 1**`],
  'dl-ff10': ['clk', `T = 3 + 15 + 2 = 20 ns
f = 1000 / 20 = **50** MHz`],
  'dl-ff11': ['jk', `J = X, K = X′, so K′ = X
Q⁺ = XQ′ + XQ = X
**Like a D flip-flop with D = X**`],
  'dl-ff12': ['toggle', `D = Q′: it turns round at every edge
10 MHz / 2 = **5 MHz**`],
  'dl-ff13': ['jk tff', `J = K = T: TQ′ + T′Q = T ⊕ Q: **right**
T = Q ⊕ Q⁺ with Q⁺ = JQ′ + K′Q gives **T = JQ′ + KQ**
T = D ⊕ Q: Q⁺ = D ⊕ Q ⊕ Q = D: **right**`],
  'dl-ff14': ['jkexc', `4 changes, one × in each
4 · 1 = **4**`],
  'dl-ff-m1': ['race', `The output runs back to the input while the clock is still high
**J = K = 1 and the clock stays high longer than the delay**`],
  'dl-ff-m2': ['race', `Clock high: the master takes over. Clock falls: the slave shows it
Q changes **when the clock falls**`],
  'dl-ff-m3': ['sr', `S = Q′, R = Q, so R′ = Q′
Q⁺ = Q′ + Q′Q = Q′
**It turns Q round on every edge**`],
  'dl-ff-m4': ['clk', `The slowest path counts: 7 ns
T = 1 + 7 + 2 = 10 ns
f = 1000 / 10 = **100** MHz`],
  'dl-ff-g1': ['toggle', `J = K = 1: one turn for each pulse, 10 turns
Every second turn goes from 0 to 1: 10 / 2 = **5**`],
  'dl-ff-g2': ['tff', `T: 1, 0, 1, 1, 0, 1
Q from 0: 1, 1, 0, 1, 1, 0
Q = 1 after **4** edges`],
  'dl-ff-g3': ['race', `50 ns / 10 ns = 5 turns while the clock is high
**About five turns, and the end value is random**`],
  'dl-ff-g4': ['jkexc', `4 steps · 2 flip-flops = 8 changes
One × in each: **8**`],
  'dl-ff-x1': ['jk tff dff', `**J = K = T**: TQ′ + T′Q = T ⊕ Q
**D = T ⊕ Q**: Q⁺ = T ⊕ Q
**J = D, K = D′**: DQ′ + DQ = D
**Level-triggered with J = K = 1**: race around`],
  'dl-ff-x2': ['nextst', `D_{2} = Q_{1} ⊕ Q_{0}, D_{1} = Q_{2}, D_{0} = Q_{1}
100 → 010 → 101 → 110 → 111 → 011 → 001 → 100
**7** pulses`],
  'dl-ff-x3': ['clk', `Take the slowest values: 4 + 7 + 1.5 = 12.5 ns
f = 1000 / 12.5 = **80** MHz`],
  'dl-ff-x4': ['norl', `S = 1 forces P = 0. Then Q = (0 + 0)′ = 1: **right**
S = R = 0: each gate turns the other one round, **the state stays**
S = R = 1 forces both to 0, not 1
Both inputs fall at once: a race, **the end cannot be told**`],
  /* ---- counters ---- */
  'dl-ct1': ['states', `n = 5
2^{5} = **32**`],
  'dl-ct3': ['ring', `n = 5
2 · 5 = **10** states`],
  'dl-ct4': ['divide', `The last output has one period in 2^{4} = 16 clocks
T_{clock} = 64 / 16 = 4 µs
f = 1000 / 4 = **250** kHz`],
  'dl-ct5': ['states', `The two 0s are different states, and so on: 8 states
log_{2} 8 = **3** flip-flops`],
  'dl-ct6': ['ring', `Shift to the right, the inverted last bit comes in at the left
0000, 1000, 1100, 1110, 1111, 0111, 0011, 0001, 0000
**0, 8, 12, 14, 15, 7, 3, 1, 0**`],
  'dl-ct7': ['dec ring', `The counter shows 0, 1, 2, …, and the decoder turns on this one line
One single 1 walks through k lines: **a k-bit ring counter**`],
  'dl-ct8': ['states', `k = 258. 2^{8} = 256 is too small, 2^{9} = 512 is enough
**9** flip-flops`],
  'dl-ct9': ['nextst', `D_{P} = R, D_{Q} = (P + R)′, D_{R} = QR′
PQR: 000 → 010 → 011 → 100 → 000
**4** states`],
  'dl-ct10': ['nextst', `P = 0, Q = 1, R = 0
D_{P} = R = 0, D_{Q} = (0 + 0)′ = 1, D_{R} = 1 · 1 = 1
PQR = **011**`],
  'dl-ct11': ['merge', `Remember z − n: −1, 0 or 1: 3 states
Two end states, one for 10 and one for 01: 2
3 + 2 = **5**`],
  'dl-ct12': ['nextst', `D_{2} = Q_{1}, D_{1} = Q_{0}, D_{0} = Q_{2} ⊕ Q_{1}
001 → 010 → 101 → 011 → 111 → 110 → 100 → 001
**7** states`],
  'dl-ct13': ['rip', `n = 6, t_{FF} = 5
6 · 5 = **30** ns`],
  'dl-ct14': ['ring', `n = 4: 2^{4} = 16 patterns, 2 · 4 = 8 are used
16 − 8 = **8**`],
  'dl-ct15': ['detect', `1101 has n = 4 letters
States: nothing, 1, 11, 110: **4**`],
  'dl-ct-m1': ['merge', `B and C have equal rows: one state
D and E: same outputs, A for 0, themselves for 1: one state
A, BC, DE: **3**`],
  'dl-ct-m2': ['ring', `n = 6: 2^{6} = 64 patterns, 2 · 6 = 12 are used
64 − 12 = **52**`],
  'dl-ct-m3': ['states', `Reset at 10 = 1010: the 1s stand at Q₃ and Q₁
No number from 0 to 9 has both: **Q₃ and Q₁** are enough`],
  'dl-ct-m4': ['merge', `Remember only the number of 1s mod 3: 0, 1 or 2
**3** states`],
  'dl-ct-g1': ['nextst', `D₂ = Q₁, D₁ = Q₀, D₀ = (Q₂ + Q₁)′
000 → 001 → 011 → 110 → 100 → 000
**5** states`],
  'dl-ct-g2': ['merge', `S3 and S4: equal rows, one state
Then S1 and S2 both go to this state: one state, too
S0, S12, S34: **3**`],
  'dl-ct-g3': ['rip', `T = 4 · 10 = 40 ns
f = 1000 / 40 = **25** MHz`],
  'dl-ct-g4': ['ring states', `Ring: n = 10. Johnson: 2n = 10, so n = 5
Binary: 2^{4} = 16 is enough for 10: n = 4
**10, 5 and 4**`],
  'dl-cnt-x1': ['rip', `T = 10 · 12 + 30 = 150 ns
f = 1000 / 150 = **6.67** MHz`],
  'dl-cnt-x2': ['ring', `n = 5: 2^{5} − 2 · 5 = 32 − 10 = **22**`],
  'dl-cnt-x3': ['detect', `1101: n = 4. **Mealy 4 states**, **Moore 5 states**
After 1101 the last 1 is the beginning of the next word
1101101011011: the word ends at the places 4, 7 and 12: **three times**`],
  'dl-cnt-x4': ['divide ring', `Johnson with 4 flip-flops: 2 · 4 = 8 states
4800 kHz / (10 · 12 · 8) = 4800 / 960 = **5** kHz`],
  'dl-cnt-x5': ['jk nextst', `J = x and K = x′ means: take over x. A⁺ = B, B⁺ = A′
AB: 00 → 01 → 11 → 10 → 00: 4 states
6 mod 4 = 2: after 2 pulses 11 = **3**`],
  /* ---- numbers ---- */
  'dl-nu1': ['base', `1 · 8 + 0 · 4 + 1 · 2 + 1 · 1
8 + 2 + 1 = **11**`],
  'dl-nu2': ['twos', `n = 4: the first bit counts −2^{3} = −8
1000 = **−8**`],
  'dl-nu3': ['hex', `1101 = 8 + 4 + 1 = 13
13 is **D**`],
  'dl-nu4': ['over twos', `N_{1} = −5, N_{2} = −3, N_{3} = −6, N_{4} = −7. Range −8 to 7
**N_{2} + N_{3}** = −3 − 6 = −9: overflow
**N_{1} + N_{4}** = −5 − 7 = −12: overflow
N_{1} + N_{2} = −8 and N_{3} − N_{4} = 1 fit`],
  'dl-nu5': ['range', `7 bits for the size: −127 to 127. X = −52, Y = 76
**X − Y** = −52 − 76 = −128: overflow
**−X + Y** = 52 + 76 = 128: overflow
X + Y = 24 fits`],
  'dl-nu6': ['extend', `1010 begins with 1, so put 1s in front
8 bits: **1111 1010**
16 bits: **1111 1111 1111 1010**`],
  'dl-nu7': ['base', `224_{5} = 2 · 25 + 2 · 5 + 4 = 64
**64_{10}** = 64, **100_{8}** = 64, **121_{7}** = 49 + 14 + 1 = 64
50_{16} = 80: no`],
  'dl-nu8': ['over twos', `5 bits: −16 to 15. A = 10, B = −16 + 8 + 2 = −6
A + B = 4, B − A = −16, 2 · B = −12 fit
**A − B** = 10 + 6 = 16: too large`],
  'dl-nu9': ['base', `132_{4} = 16 + 3 · 4 + 2 = 30
30 = 1 · 25 + 1 · 5 + 0
x = **110**`],
  'dl-nu10': ['over twos', `Range −8 to 7
−5 − 2 = −7, 3 + 4 = 7, −7 − 1 = −8: all fit
1100 + 1010 = −4 − 6 = −10: overflow. **1100 and 1010**`],
  'dl-nu11': ['base', `Bytes h and l: (256h + l) − (256l + h) = 255 · (h − l)
255 · (h − l) = 255, so h − l = 1
0x66 − 0x65 = 1: **0x6665**. 0x01 − 0x00 = 1: **0x0100**`],
  'dl-nu12': ['point', `0.1101 = 0.5 + 0.25 + 0.0625 = 0.8125
x = 1, y = 2: 1 + 2 = **3**`],
  'dl-nu13': ['range', `Largest size: 2^{n − 1} − 1. X − Y can be twice as large
Twice as large needs one more bit: **n + 1**`],
  'dl-nu14': ['twos', `28 = 0000 0000 0001 1100
Turn round: 1111 1111 1110 0011
Add 1: **1111 1111 1110 0100**`],
  'dl-nu15': ['hex', `BCA9 = 1011 1100 1010 1001
In threes from the right: 1 011 110 010 101 001
**136251**`],
  'dl-nu16': ['point', `All bits 0: 0
All bits 1: one step 2^{−f} below 2^{i}
**0 to 2^{i} − 2^{−f}**`],
  'dl-nu17': ['range', `Two’s complement: 2^{16} numbers
Sign and size: +0 and −0 are the same: 2^{16} − 1 numbers
X − Y = **1**`],
  'dl-nu18': ['twos', `Turn round: 0000 0000 0000 1010 = 10
Add 1: 10 + 1 = 11
Value: **−11**`],
  'dl-nu19': ['base', `4x + 3 = 8y + 3, so x = 2y
Digits: 4 < x and y < 8, so y = 3, 4, 5, 6, 7
**5** solutions`],
  'dl-nu20': ['base', `123_{5} = 25 + 2 · 5 + 3 = 38 = x · y + 8, so x · y = 30
Digits: y > 8 and y > x
(1, 30), (2, 15), (3, 10): **3** solutions`],
  'dl-nu21': ['base', `(3r² + r + 2) / (2r) = r + 3 + 1/r
3r² + r + 2 = 2r² + 6r + 2, so r² = 5r
r = **5**`],
  'dl-nu22': ['shift hex', `8 = 2^{3}: shift left by 3
1111 1000 0111 1011 → 1100 0011 1101 1000
= **C3D8**`],
  'dl-nu23': ['hex', `1217_{8} = 001 010 001 111
In fours: 0010 1000 1111 = 28F
**028F_{16}**`],
  'dl-nu24': ['base', `121_{r} = r² + 2r + 1 = (r + 1)²
11_{r} = r + 1: always equal
The digit 2 must exist: **every base larger than 2**`],
  'dl-nu25': ['twos', `A = −6, B = 10: −6 · 10 = −60
60 = 0011 1100, turned round 1100 0011, plus 1
**1100 0100**`],
  'dl-nu26': ['base', `7x + 3 = 5y + 4
x = 8: 7 · 8 + 3 = 59. y = 11: 5 · 11 + 4 = 59
**8 and 11**`],
  'dl-nu27': ['twos', `1111 1011 = −5
1110 0111 = −128 + 64 + 32 + 7 = −25: divisible by 5
−28, −41, −37 are not. **1110 0111**`],
  'dl-nu28': ['gray', `1011 0110 ⊕ 0101 1011 (shifted right by 1)
= 1110 1101
128 + 64 + 32 + 8 + 4 + 1 = **237**`],
  'dl-nu29': ['point', `Multiply by 2^{4} = 16
0.3125 · 16 = 5: whole, so **0.3125** fits
0.0625 · 16 = 1: whole, so **0.0625** fits
0.1 · 16 = 1.6: not whole`],
  'dl-nu-m1': ['bcd', `5 = 0101, 9 = 1001
**0101 1001**`],
  'dl-nu-m2': ['bcd', `7 + 3 = 10
10 = **1010**`],
  'dl-nu-m3': ['range', `n = 8, one’s complement
−(2^{7} − 1) = **−127**`],
  'dl-nu-m4': ['parbit', `1011001 has 4 ones
4 is even, odd is wanted: add **1**`],
  'dl-nu-g1': ['bcd', `Valid: 10 · 10 · 10 · 10 = 10000
All: 2^{16} = 65536
65536 − 10000 = **55536**`],
  'dl-nu-g2': ['shift', `Right by 2: divide by 4, rounded down
−13 / 4 = −3.25, rounded down: **−4**`],
  'dl-nu-g3': ['base', `(2b + 5) + (b + 6) = 4b + 3
3b + 11 = 4b + 3
b = 11 − 3 = **8**`],
  'dl-nu-g4': ['gray', `Gray 1101: first bit 1
1 ⊕ 1 = 0, then 0 ⊕ 0 = 0, then 0 ⊕ 1 = 1: binary 1001
8 + 1 = **9**`],
  'dl-num-x1': ['base', `(b² + 2b + 3) + (2b² + 3b + 4) = 4b² + b + 2
3b² + 5b + 7 = 4b² + b + 2, so b² − 4b − 5 = 0
(b − 5)(b + 1) = 0: b = **5**`],
  'dl-num-x2': ['twos range', `1100 0000 = −128 + 64 = **−64**
−128 exists in two’s complement, but sign and size ends at −127: **right**
Copy the sign bit: 1011 → **1111 1011**
One’s complement has +0 and −0: **two zeros**`],
  'dl-num-x3': ['gray', `45 = 101101
101101 ⊕ 010110 = 111011
32 + 16 + 8 + 2 + 1 = **59**`],
  'dl-num-x4': ['twos point', `1011.0110: −8 + 2 + 1 = −5
Behind the point: 0.25 + 0.125 = 0.375
−5 + 0.375 = **−4.625**`],
  /* ---- floats ---- */
  'dl-fl1': ['single', `e = E − 127
130 − 127 = **3**`],
  'dl-fl2': ['single', `32 − 1 − 8 = **23** bits`],
  'dl-fl3': ['single', `A normal number always begins with 1.
What is always the same need not be stored: **always 1, so we save a bit**`],
  'dl-fl4': ['single', `C271 = 1 | 1000 0100 | 1110 001…
E = 132, e = 132 − 127 = 5
1.1110001 · 2^{5} = 111100.01 = 60.25, sign 1: **−60.25**`],
  'dl-fl5': ['single align', `X: E = 107, 1.1. Y: E = 105, 1.01
Shift Y by 107 − 105 = 2 places: 0.0101
1.1000 + 0.0101 = 1.1101, E = 107
0 | 0110 1011 | 1101… = **0x35E80000**`],
  'dl-fl6': ['single', `X = −1.001 · 2^{3} = −9. Y = 1.1 · 2^{2} = 6. Z = 1.1 · 2^{3} = 12
**4(X + Y) + Z** = 4 · (−3) + 12 = 0
**2Y − Z** = 12 − 12 = 0
**4X + 3Z** = −36 + 36 = 0`],
  'dl-fl7': ['single', `P = 1 | 1000 0011 | 0… = −2^{4} = −16
Times −16: other sign, E + 4, the fraction stays
Q: E = 126, now 126 + 4 = 130 = 1000 0010
1 | 1000 0010 | 1011100… = **0xC15C2EF4**`],
  'dl-fl8': ['single', `A = −1.1 · 2^{3} = −12. B = 1.001 · 2^{5} = 36. C = 12
A + B = −12 + 36 = 24, but C = 12
**C = A + B** is wrong`],
  'dl-fl9': ['special', `E = 0 is reserved, so the smallest is E = 1
Smallest fraction: 0
**E = 0000 0001, f = 0…00**`],
  'dl-fl10': ['single', `E = 1000 0001 = 129, e = 129 − 127 = 2
1.1111 · 2^{2} = 111.11 = 7.75
Sign 1: **−7.75**`],
  'dl-fl11': ['single', `R1 = 1.01 · 2^{5} = 40. R2 = −1.01 · 2^{3} = −10
40 / (−10) = −4 = −1.0 · 2^{2}, E = 2 + 127 = 129
1 | 1000 0001 | 0… = **0xC0800000**`],
  'dl-fl12': ['single', `E = 0111 1100 = 124, e = 124 − 127 = −3
1.1101101 ≈ 1.85
1.85 / 8 ≈ 0.23: **2.27 × 10^{−1}** is closest`],
  'dl-fl13': ['single', `14.25 = 1110.01 = 1.11001 · 2^{3}
E = 3 + 127 = 130 = 1000 0010, sign 1
1 | 1000 0010 | 11001… = **0xC1640000**`],
  'dl-fl14': ['single', `0.5 = 1.0 · 2^{−1}
Behind the point only zeros, e = −1
**Fraction 000…0, real exponent −1**`],
  'dl-fl15': ['special', `E = 0 and f = 0: the pattern kept for zero
**The special value +0**`],
  'dl-fl16': ['rnd', `113 − 111 = 2, then 2 + 7.51 = 9.51
−111 + 7.51 = −103.49, rounded to −103. 113 − 103 = 10.0
**9.51 and 10.0**`],
  'dl-fl17': ['gap', `f = 9. Largest e: 62 − 31 = 31 (63 is reserved)
2^{31 − 9} = **2^{22}**`],
  'dl-fl18': ['whole rnd', `X: A + B = 0, then 0 + 1 = 1.0
Y: 2 · 10^{30} is far above 2^{24}, so A + 1 = A. Then A + B = 0.0
**1.0 and 0.0**`],
  'dl-fl19': ['whole point', `**0.375** = 0.011: exact
**−2^{100}** = −1.0 · 2^{100}: exact
2^{24} + 1 needs 25 bits, and 0.1 never ends in binary`],
  'dl-fl20': ['largest', `E = 1110 = 14, e = 14 − 7 = 7, f = 3 bits
1.111 = 1.875
1.875 · 2^{7} = 1.875 · 128 = **240**`],
  'dl-fl-m1': ['single', `C0A8 = 1 | 1000 0001 | 0101…
E = 129, e = 129 − 127 = 2
1.0101 · 2^{2} = 101.01 = 5.25, sign 1: **−5.25**`],
  'dl-fl-m2': ['special', `Sign 0, E all 1s, f = 0
0 | 1111 1111 | 000… = 0111 1111 1000 0000 … = **0x7F800000**`],
  'dl-fl-m3': ['tiny', `f = 23 bits, bias 127
2^{−23} · 2^{−126} = 2^{−149}
k = **149**`],
  'dl-fl-m4': ['single', `1 to 2: always 1.f · 2^{0}, only f is free
23 bits: 2^{23} numbers, k = **23**`],
  'dl-fl-g1': ['point rnd', `0.1 · 2^{f} is never whole, so 0.1 is stored with a small error
Ten rounded additions: **the small errors add up**`],
  'dl-fl-g2': ['tiny', `f = 3 bits, bias 7
2^{−3} · 2^{−6} = 2^{−9}
k = **9**`],
  'dl-fl-g3': ['gap whole', `At 2^{24}: gap 2^{24 − 23} = 2
2^{24} + 1 lies in the middle and is rounded to the even neighbour
**16777216** stays`],
  'dl-fl-g4': ['single', `BF40 = 1 | 0111 1110 | 100…
E = 126, e = 126 − 127 = −1
1.1 · 2^{−1} = 0.11 = 0.75, sign 1: **−0.75**`],
  'dl-flo-x1': ['single', `13.625 = 1101.101 = 1.101101 · 2^{3}
E = 3 + 127 = 130 = 1000 0010: 2 ones
Fraction 101101: 4 ones. Sign: 1 one
1 + 2 + 4 = **7**`],
  'dl-flo-x2': ['single', `C136 = 1 | 1000 0010 | 011011…
E = 130, e = 130 − 127 = 3
1.011011 · 2^{3} = 1011.011 = 11.375, sign 1: **−11.375**`],
  'dl-flo-x3': ['special', `E = 0, f = 0: **+0 and −0**, and they count as equal
E all 1s, f = 0: **infinity**
E all 1s, f not 0: NaN, **not even equal to itself**`],
  'dl-flo-x4': ['whole', `f = 23: exact up to 2^{24} = 16777216
The next one fails: 16777216 + 1 = **16777217**`],
  'dl-flo-x5': ['largest', `E = 11110 = 30, e = 30 − 15 = 15, f = 6 bits
2 − 2^{−6} = 1.984375
1.984375 · 2^{15} = 1.984375 · 32768 = **65024**`],
  /* ---- island exam ---- */
  'dl-b1': ['parity', `n = 4
2^{3} = **8** minterms`],
  'dl-b2': ['sop', `0, 1, 4, 5 = 0-0-: A′C′
0, 2, 8, 10 = -0-0: B′D′ (2 is free)
**A′C′ + B′D′**`],
  'dl-b3': ['muxtree', `N = 16, m = 2
(16 − 1) / (2 − 1) = **15**`],
  'dl-b4': ['nextst', `D_{1} = Q_{1} ⊕ Q_{0}, D_{0} = Q_{0}′
00 → 01 → 10 → 11 → 00: **4 states, 0, 1, 2, 3**
Q_{0} turns at every edge, Q_{1} at every second: **half the frequency**`],
  'dl-b5': ['twos', `1001 1100 = −128 + 16 + 8 + 4 = −100
1110 0111 = −128 + 64 + 32 + 4 + 2 + 1 = −25
−100 − 25 = **−125**`],
  'dl-b6': ['single', `4134 = 0 | 1000 0010 | 01101…
E = 130, e = 130 − 127 = 3
1.01101 · 2^{3} = 1011.01 = **11.25**`],
  'dl-b7': ['consensus', `(A + B)(A′ + C) = AA′ + AC + A′B + BC
AA′ = 0, and BC can go (consensus)
**AC + A′B**`],
  'dl-b8': ['clk', `T = 1 + 3 · 2 + 1 = 8 ns
f = 1000 / 8 = **125** MHz`],
};
module.exports = { rules, how };
