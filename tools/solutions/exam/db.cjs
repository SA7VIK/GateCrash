/* Databases, the exam way: see dl.cjs for the form */
const rules = {
  tables: ['How many tables?', 'entity 1,  weak entity 1,  M : N 1,  multivalued attribute 1,  1 : N and 1 : 1 none', '1 : N: the N side keeps the key. 1 : 1: the side that must take part keeps it. Both must take part: one table for both.'],
  keyer: ['Keys of tables from an ER drawing', 'weak entity: owner’s key + partial key,   M : N: both keys,   N : 1: key of the N side', 'Composite: one column for each part. Derived: not stored.'],
  links: ['Counting the links', 'n_{A} · min_{A} ≤ links ≤ n_{A} · max_{A}, and the same for B', 'The pair (min, max) next to an entity says how often each of its members takes part.'],
  part: ['Taking part', 'many-to-one: at most one partner,   total: at least one', 'A weak entity always takes part totally in its identifying relationship.'],
  /* keys */
  closure: ['Closure X⁺', 'start with X, add the right side of every rule whose left side is inside', 'X → Y follows if Y ⊆ X⁺. X is a superkey if X⁺ is everything.'],
  keys: ['Finding all keys', 'what never stands on a right side is in every key', 'Then add one more attribute at a time and work out the closure.'],
  supers: ['Number of superkeys', '2^{n − k} for a key with k of n attributes', 'Two keys: 2^{n − |K1|} + 2^{n − |K2|} − 2^{n − |K1 ∪ K2|}.'],
  cover: ['Minimal cover', 'split right sides, drop useless left letters, drop rules that follow', ''],
  fdrow: ['Rules in given rows', 'X → Y is broken by two rows with the same X and different Y', 'Rows can only break a rule, never prove it.'],
  refint: ['Foreign keys', 'every value exists in the other table, or is NULL', 'CASCADE: the rows that point there go, too. SET NULL: they stay. A primary key is never NULL.'],
  /* relational algebra */
  algebra: ['Machines of the algebra', 'σ: rows,  π: columns without doubles,  ×: all pairs,  −: in the first only', ''],
  join: ['Size of a join', 'for each value: (rows in R) · (rows in S)', 'If the common column is a key of S: at most one partner for each row of R.'],
  outer: ['Outer join', 'join + rows without a partner', 'Left: lonely rows of R. Full: lonely rows of both.'],
  div: ['Division R ÷ S', 'those who are paired with every row of S', 'Empty S: everybody. Same as π(R) − π((π(R) × S) − R), or NOT EXISTS twice.'],
  maxtrick: ['Largest value without MAX', 'all − those smaller than some other one', 'Done twice: the second largest. k copies of a table: “at least k different ones”.'],
  pi: ['What may be moved', 'σ through ∪, −, ⋈;   π only through ∪', 'π forgets columns, so it fails with − and ∩.'],
  /* calculus */
  quant: ['For all and there is', '∀x P = ¬∃x ¬P,   P ⇒ Q = ¬P ∨ Q', 'With ∀ use ⇒, with ∃ use ∧. ∀ goes with ∧, ∃ goes with ∨. ∀ over nothing is true.'],
  safe: ['Safe', 'every free variable gets its values from a table, in every branch of an “or”', 'Safe tuple and domain calculus = relational algebra.'],
  /* SQL */
  sqlord: ['Order of work in SQL', 'FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY', 'WHERE sieves rows, HAVING sieves groups. SELECT keeps doubles, DISTINCT does not.'],
  nulls: ['NULL', 'every comparison with NULL is unknown, and only true passes', 'COUNT(*) counts rows, COUNT(x), SUM and AVG leave NULL out. NOT IN with a NULL in the list is never true.'],
  allany: ['ALL and ANY', 'empty list: > ALL is true, > ANY is false', '≥ ALL finds the largest.'],
  corr: ['Inner query that looks outside', 'work it out once for each row outside', ''],
  onwhere: ['ON or WHERE', 'ON decides about partners, WHERE throws rows away', 'In a LEFT JOIN rows without a partner stay with NULL.'],
  setsql: ['Sets in SQL', 'UNION, INTERSECT, EXCEPT drop doubles,   UNION ALL keeps them', 'IN only asks yes or no: each row comes once.'],
  /* normal forms */
  nf: ['Normal forms, for every rule X → A', 'BCNF: X is a superkey.   3NF: or A is prime.   2NF: no non-prime A hangs on a part of a key', 'Prime: part of some candidate key.'],
  lossless: ['Cut without loss', 'the common columns are a key of one of the two parts', 'More parts: join them step by step.'],
  synth: ['3NF recipe', 'one table for each left side of the minimal cover, and one with a key if none has it', 'Always lossless, and all rules are kept. BCNF may lose a rule.'],
  /* files */
  bf: ['Blocks of a file', 'rows per block = ⌊block / row⌋,   blocks = ⌈rows / rows per block⌉', 'Spanned: ⌈all bytes / block⌉.'],
  index: ['Size of an index', 'dense: one line for each row,   sparse: one line for each block', 'Primary: key, file sorted by it, sparse. Clustering: one line for each different value. Secondary: dense.'],
  multi: ['Multilevel index', 'divide by the lines per block, round up, until 1 is left', 'Reads = number of levels + 1 for the data block.'],
  bins: ['Binary search', '⌈log_{2} b⌉ reads for b blocks', 'With exact counting: the smallest k with 2^{k} − 1 ≥ b.'],
  org: ['Which file?', 'heap: fast insert and full read,   sorted: ranges,   hash: one value,   clustered index: ranges', ''],
  /* trees */
  bpin: ['Inner node of a B+ tree', 'p · P + (p − 1) · K ≤ block', 'p: children, P: block pointer, K: key. Keys = p − 1.'],
  bpleaf: ['Leaf of a B+ tree', 'n · (K + R) + P ≤ block', 'R: pointer to the row, P: pointer to the next leaf.'],
  bt: ['Node of a B tree', 'p · P + (p − 1) · (K + R) ≤ block', ''],
  fill: ['Filling of a tree of order p', 'children from ⌈p / 2⌉ to p, keys one fewer', 'The root has at least 2 children. Only the root may be emptier.'],
  most: ['Most and fewest keys of a B tree', 'most: p^{h} − 1,   fewest: 1 key in the root, then ⌈p / 2⌉ − 1 in each node', 'Nodes at least: 1, 2, 2q, 2q² … with q = ⌈p / 2⌉.'],
  bplus: ['B+ tree', 'row pointers only in the leaves, leaves are linked, all on one level', 'So it is flatter than a B tree and good for ranges. It grows at the root.'],
  /* transactions */
  conf: ['Conflict', 'same item, two transactions, at least one write', ''],
  graph: ['Conflict serializable', 'arrow T_{i} → T_{j} for each conflict, no circle', 'The serial orders are those that follow all arrows.'],
  nsched: ['Number of schedules', '(a + b)! / (a! · b!)', 'a and b: steps of the two transactions.'],
  recov: ['Recoverable and stricter', 'recoverable: commit after the one you read from.  Cascadeless: read only committed values.  Strict: write over committed ones only, too', ''],
  lock2: ['Two-phase locking', 'after the first unlock no new lock', 'Serializable, but deadlock is possible. Strict: keep exclusive locks until the commit.'],
  stamp: ['Timestamp ordering', 'read: TS ≥ WTS.   write: TS ≥ RTS and TS ≥ WTS, else roll back', 'Thomas: if only TS < WTS, skip the write. No deadlock.'],
  wait: ['Wait-die and wound-wait', 'the name says what the older one does, then the younger one', 'Wait-die: old waits, young dies. Wound-wait: old wounds, young waits.'],
  log: ['After a crash', 'commit in the log: redo.   No commit: undo, from the end backwards', 'Committed before the checkpoint: nothing to do.'],
  acid: ['ACID', 'all or nothing, consistent, isolated, durable', 'Durable: what is committed survives a crash.'],
};
const how = {
  /* ER */
  'db-er1': ['tables', `1 : N, the N side is Book
**In the table Book**`],
  'db-er2': ['keyer', `**The key of its owner together with its partial key**`],
  'db-er3': ['keyer', `One box of a table holds one value
So wrong: **In a row of a relational table, an attribute can have more than one value**`],
  'db-er4': ['tables', `E1, E2, E3: 3. M : N: 1. 1 : N: none
3 + 1 = **4**`],
  'db-er5': ['part tables', `A needs room for one partner only: many-to-one from A to B
No empty boxes: every A has a partner
**R is many-to-one from A to B, and A takes part totally**`],
  'db-er6': ['part', `Many-to-one: at most one. Total: at least one
**Each member of A is joined to exactly one member of B**`],
  'db-er7': ['part', `Without an owner it has no key
**The weak entity set must take part totally in the identifying relationship**`],
  'db-er8': ['links', `Links at most: 60 · 3 = 180
Each reader needs at least 2: 180 / 2 = **90**`],
  'db-er9': ['tables keyer', `**Multivalued: its own table**
**Derived: need not be stored**
**Weak entity: contains the key of its owner**`],
  'db-er-m1': ['tables', `A, B, C: 3. 1 : 1: none. N : M: 1. Multivalued: 1
3 + 1 + 1 = **5**`],
  'db-er-m2': ['tables', `1 : N of Employee with itself: the N side keeps the key
**A column manager in Employee that is a foreign key into Employee itself**`],
  'db-er-m3': ['keyer', `One column for each part
**Three columns: street, city and pin**`],
  'db-er-m4': ['keyer', `M : N: both keys. Room: (hid, rno), Guest: gid
2 + 1 = **3**`],
  'db-er-g1': ['links', `Links at least: 40 · 5 = 200
Each patient takes at most 3: ⌈200 / 3⌉ = **67**`],
  'db-er-g2': ['tables', `Department, Employee, Project: 3. Skills (multivalued): 1
Works on (M : N): 1. Dependent (weak): 1
3 + 1 + 1 + 1 = **6**`],
  'db-er-g3': ['tables', `The side that must take part keeps the key: Passport
**Two tables: Passport holds the key of Person**`],
  'db-er-g4': ['tables', `Country and capital, 1 : 1, both must take part: 1
River: 1. Flows through (M : N): 1
1 + 1 + 1 = **3**`],
  'db-er-x1': ['tables', `Hospital, Doctor (with hid), Ward (weak, with its head), Patient: 4
Phones of a doctor (multivalued): 1. Treats (M : N): 1
Admission: some patients have none, so in Patient it would be NULL: own table: 1
4 + 1 + 1 + 1 = **7**`],
  'db-er-x2': ['links', `From B: 12 · 1 ≤ k ≤ 12 · 3: 12 to 36 links
From A: 2|A| ≤ k ≤ 5|A|: |A| ≤ 36 / 2 = 18 and |A| ≥ 12 / 5 = 2.4
A pair only once: |A| = 3 to 18
18 − 3 + 1 = **16**`],
  'db-er-x3': ['keyer part', `The many side decides: **{e} is the key**
Some E do not take part: **merged into E, f and d may be NULL**`],
  'db-er-x4': ['keyer part', `**Total in the identifying relationship**
**The partial key works only inside one owner**
**It can own another weak entity**: the key grows
Total and disjoint: every object is in one subclass: **the superclass needs no table**`],
  'db-er-x5': ['keys supers', `ab → c, bc → a, abc → d. Keys: ab and bc
Supersets in 4 attributes: 2^{2} + 2^{2} − 2^{1}
4 + 4 − 2 = **6**`],
  /* keys */
  'db-ky1': ['refint', `**A primary key**`],
  'db-ky2': ['fdrow', `**Rows with the same X have the same Y**`],
  'db-ky3': ['keys supers', `Never on a right side: A, B. AB⁺ = ABCDE: the only key
2^{5 − 2} = **8**`],
  'db-ky4': ['supers', `k = 1, n = 4
2^{4 − 1} = **8**`],
  'db-ky5': ['keys', `D is in every key. D⁺ = D
A → B → F → E → A: each gives the others, and CH → G
AD, BD, ED, FD: **4**`],
  'db-ky6': ['keys closure', `Never on a right side: E, F, H
EFH⁺: G, IJ, KL, M, N: everything
**EFH**`],
  'db-ky7': ['keys closure', `E and H are in every key. EH⁺ = EHC
Add A, B or D: each gives the rest (A → B, BC → D, D → A)
**AEH, BEH and DEH**`],
  'db-ky8': ['closure', `P⁺ = PQR: **P → R**
PS⁺ = PSQRT: **PS → T** and **PS → Q**
R⁺ = R: R → T does not follow`],
  'db-ky9': ['refint', `Row 3 of T1 goes. In T2 the row (8, 3) becomes (8, NULL) and stays
No row of T2 goes, so nothing more falls in T1: **0**`],
  'db-ky10': ['refint', `Loan points to Reader and to Book: S1 is false
Employee.manager points to Employee: S2 is false
**Both are false**`],
  'db-ky11': ['supers', `X has k of 4 attributes, Y is any part of the others but not empty
k = 1: 4 · 7 = 28. k = 2: 6 · 3 = 18. k = 3: 4 · 1 = 4
28 + 18 + 4 = **50**`],
  'db-ky12': ['supers', `2^{6 − 1} + 2^{6 − 2} − 2^{6 − 3}
32 + 16 − 8 = **40**`],
  'db-ky-m1': ['closure', `BD → C → E → F
BDCEF: **5**`],
  'db-ky-m2': ['closure', `A⁺ = ABCD: **A → D**
B⁺ = BCD: **BD → C**. A gives B: **AC → B**
D⁺ = D: nothing leads back`],
  'db-ky-m3': ['keys', `D is in every key. A → B → C → A
AD, BD, CD: **3**`],
  'db-ky-m4': ['cover', `Split: A → B, A → C, B → C, AB → D
AB → D: A gives B: A → D. A → C follows
A → B, B → C, A → D: **3**`],
  'db-ky-g1': ['keys supers', `Keys: (student, course) and (student, teacher), 2 of 4 attributes
2^{2} + 2^{2} − 2^{1}
4 + 4 − 2 = **6**`],
  'db-ky-g2': ['refint', `2 goes, then 4 (points to 2), 5 (to 4), 9 (to 5)
9 − 4 = **5**`],
  'db-ky-g3': ['fdrow', `B = x: C = 5 and 6. C = 5: B = x and y. A = 1: C = 5 and 6
A = 1 always with x: **A → B**`],
  'db-ky-g4': ['closure', `A⁺ = ABCD: A → C and AB → D follow
B⁺ = BCD: B → D follows. D⁺ = D: D → A does not
**3**`],
  'db-key-x1': ['keys', `C and E are in every key. CE⁺ = CE
ACE: F, B, D. BCE: D, A, F. DCE: A, F, B. FCE: B, D, A
**4** keys`],
  'db-key-x2': ['cover closure', `Equivalent if each rule of one follows from the other, in both directions
**{ A → B, BC → D, D → AB, C → E }**: D → A → B, fine
**{ A → B, BC → A, AC → D, D → A, C → E }**: BC → A, then AC → D; and back
The others miss a rule or have one too many`],
  'db-key-x3': ['keys supers', `B and D are in every key. Add one of A, C, E, F: each gives all
Supersets of BD with at least one of the other 4
2^{4} − 1 = **15**`],
  'db-key-x4': ['refint', `A: 1 goes. CASCADE: 11 and 12 of B go. SET NULL: 21 and 22 of C stay with NULL
**C still has five rows**, and 21, 22, 25 have NULL: **three**
Without ON DELETE in C, rows 21 and 22 would point nowhere: **the whole statement is rejected**`],
  'db-key-x5': ['fdrow', `**A → B**: 1 with x, 2 with y, 3 with y
**C → D**: 5 with p, 6 with q, 7 with p
**BC → A**: (x, 5), (y, 5), (x, 6), (y, 6), (y, 7) all differ
D → C: p with 5 and 7: broken`],
  'db-key-x6': ['closure', `X → Y gives WX → WY, and WY → Z
**If X → Y and WY → Z, then WX → Z**
A left side may not be taken apart`],
  /* algebra */
  'db-ra1': ['algebra', `Columns: **Project π**`],
  'db-ra2': ['algebra', `6 · 4 = **24**`],
  'db-ra3': ['join', `R is the key of r2: each row of r1 finds at most one partner
**2000**`],
  'db-ra4': ['algebra join', `A ∪ B: 3 + 4 − 2 = 5 rows, C has 2 rows
A.Id > 40: 98 and 99, with both rows of C: 2 · 2 = 4
C.Id < 15: the row 10, with all others: 3
4 + 3 = **7**`],
  'db-ra5': ['refint algebra', `Every B value exists as a C value: π_{B}(r1) ⊆ π_{C}(r2)
**π B (r1) − π C (r2) is empty**`],
  'db-ra6': ['outer', `A = 1 in both: (1, 5, 7)
Lonely: (3, 7, NULL) and (4, NULL, 9)
**(1, 5, 7), (3, 7, NULL), (4, NULL, 9)**`],
  'db-ra7': ['algebra', `P(A > 10) = 10/15 = 2/3, P(B = 18) = 1/20
P(or) = 1 − 1/3 · 19/20 = 41/60
1200 · 41/60 = **820**`],
  'db-ra8': ['maxtrick', `Three different persons side by side: three copies of the table
3 − 1 = **2** products`],
  'db-ra9': ['div', `SA takes CA, CB, CC
All three: SA, SC, SD, SF: **4**`],
  'db-ra10': ['outer join', `B = 2: 2 · 2 = 4. B = 4: 1 · 1 = 1
Lonely: (5, 6) of R and (3, 1) of S: 2
4 + 1 + 2 = **7**`],
  'db-ra11': ['pi', `**π through ∪** and **σ through −** are allowed
**R ∩ S = R − (R − S)**
π through − or ∩ is not`],
  'db-ra-m1': ['algebra', `σ: Ravi, Mina, Joe, Kim. π: IT, IT, HR, IT
Without doubles: **2**`],
  'db-ra-m2': ['maxtrick', `Smaller than some other one: 2, 3, 5
What is left: **7**`],
  'db-ra-m3': ['outer', `3 · 1 + 1 · 2 + 1 · 1 = **6**`],
  'db-ra-m4': ['join', `Common: B and C, kept once
3 + 3 − 2 = **4**`],
  'db-ra-g1': ['maxtrick', `X = all but the largest: 50, 60, 40
The same again: the largest of X: **60**`],
  'db-ra-g2': ['div', `The list is empty: every pilot comes out
Ana, Ben, Cy, Dev: **4**`],
  'db-ra-g3': ['outer join', `Each order has one customer: 500 rows
At most 120 − 1 = 119 customers have no order
500 + 119 = **619**`],
  'db-ra-g4': ['div', `“Every book by Rao”: divide by his books
**π rid, bid (Loan) ÷ π bid (σ author = Rao (Book))**`],
  'db-ra-x1': ['pi', `The join keeps whole rows of R: **(R ⋈ T) − (S ⋈ T) = (R − S) ⋈ T**
A is only in R: **σ_{A=1}(R) ⋈ T = σ_{A=1}(R ⋈ T)**
π with − or ∩ fails: (1, 2) and (1, 3) look the same after π_{A}`],
  'db-ra-x2': ['algebra', `π_{A}(R): 1, 2, 3, 4. π_{B}(S): 10, 20, 30: 4 · 3 = 12 pairs
All 5 rows of R are among them
12 − 5 = **7**`],
  'db-ra-x3': ['outer join', `Each row of R has one partner: 100 rows
Lonely rows of S: at most 50 − 1 = 49
100 + 49 = **149**`],
  'db-ra-x4': ['div', `**Takes ÷ K**
Written out: **π_{sid}(Takes) − π_{sid}((π_{sid}(Takes) × K) − Takes)**`],
  'db-ra-x5': ['maxtrick', `P: at least two. Q: at least three. P − Q: exactly two
All − exactly two = **exactly one value of cid, or at least three**`],
  'db-ra-x6': ['div', `s is empty: “for every u” asks for nothing
π_{A}(r) = 1, 2, 3, 4: **4**`],
  /* calculus */
  'db-tc1': ['quant', `**There is at least one**`],
  'db-tc2': ['quant', `¬P ∨ Q is false for P = 1, Q = 0 only
**Only when P is true and Q is false**`],
  'db-tc3': ['safe', `**I, II and III**`],
  'db-tc4': ['quant', `∀t P(t) = ¬∃t ¬P(t): that is III
**III only**`],
  'db-tc5': ['quant', `¬A ∨ ¬B ∨ C = (A ∧ B) ⇒ C
Whoever has e as boss is male
**Employees who have no female employee directly under them**`],
  'db-tc6': ['quant', `p is a player, and there is a team with the same tid that is called MI
**{ p.pname | players(p) ∧ ∃t (teams(t) ∧ p.tid = t.tid ∧ t.tname = “MI”) }**`],
  'db-tc7': ['quant', `No b is larger: the largest b = 6
Rows 2 and 3: **2**`],
  'db-tc8': ['safe', `**R(t) ∧ ¬S(t)** and **R(t) ∧ ∃s (…)**: t comes from R
¬R(t) alone, or an “or” with no table, is endless`],
  'db-tc-m1': ['quant', `¬∃x (P ∧ Q) = ∀x ¬(P ∧ Q) = ∀x (¬P ∨ ¬Q)
**∀x (P(x) ⇒ ¬Q(x))**`],
  'db-tc-m2': ['quant', `a values: 1 to 5. b values: 2, 3, 5, 2, 9
9 is no a: 5 − 1 = **4**`],
  'db-tc-m3': ['quant', `With ∀ use ⇒
**{ t | Emp(t) ∧ ∀s ((Emp(s) ∧ s.dept = 5) ⇒ t.sal > s.sal) }**`],
  'db-tc-m4': ['quant', `b values: 2, 3, 5, 9. a values that are no b: 1 and 4
**2**`],
  'db-tc-g1': ['quant', `Nobody is older: age 61: Ann and Cid
**2**`],
  'db-tc-g2': ['quant', `∀ over no exam is true for everybody
**30**`],
  'db-tc-g3': ['quant div', `∀b (List ⇒ ∃l …) = ¬∃b (List ∧ ¬∃l …)
NOT EXISTS twice: **NOT EXISTS (SELECT * FROM List b WHERE NOT EXISTS (SELECT * FROM Loan l WHERE l.rid = r.rid AND l.book = b.book))**`],
  'db-tc-g4': ['div', `All of dal, rice, roti: Ana and Cy (more does not hurt)
**2**`],
  'db-tc-x1': ['quant', `All red boats: **∀b (red(b) ⇒ ∃r m(r, s, b))**
The same with two nots: **¬∃b (red(b) ∧ ¬∃r m(r, s, b))**
∀ with ∧ asks too much, and ∃r before ∀b means one booking for all`],
  'db-tc-x2': ['safe', `**∃y P(x, y) ∧ ¬S(x)**: x comes from P
**P(x, y) ∨ (R(x) ∧ S(y))**: both branches give x and y
R(x) ∨ S(y): in the first branch y has no table`],
  'db-tc-x3': ['quant', `Best b for each a: 1: 7. 2: 7. 3: 9. 4: 5. 5: 9
The same b in another group: 7 (in 1 and 2), 9 (in 3 and 5), 5 (4 with 1 and 3)
All five stay: **5**`],
  'db-tc-x4': ['quant', `Some i with name n and salary s, and everybody with another name earns less than s
**Every name such that some employee with this name earns more than every employee with a different name**`],
  'db-tc-x5': ['quant', `**∀ goes with ∧**: ∀(P ∧ Q) = ∀P ∧ ∀Q
¬∀(P ⇒ Q) = ∃¬(¬P ∨ Q) = **∃(P ∧ ¬Q)**
∀ with ∨ and ∃ with ∧ hold in one direction only`],
  /* SQL */
  'db-sq1': ['sqlord', `Groups are sieved by **HAVING**`],
  'db-sq2': ['nulls', `4, 4, 7: **3**`],
  'db-sq3': ['sqlord', `Columns, with doubles
**project (π), but SELECT keeps double rows**`],
  'db-sq4': ['allany', `No Arun in B: the list is empty
> ALL is true for all rows of A: **3**`],
  'db-sq5': ['setsql', `IN: each row of R once. The list needs no doubles
**SELECT R.* FROM R, (SELECT DISTINCT a FROM S) AS S1 WHERE R.a = S1.a**`],
  'db-sq6': ['corr', `X counts 1, 2, 3, …, and Y = 2 · Y + 1: 1, 3, 7, 15, …
Y = 2^{X} − 1
2^{7} − 1 = **127**`],
  'db-sq7': ['join', `Common column: Bank_Manager
Sunderajan: 2 · 2 = 4. Ramgopal: 1 · 1 = 1
4 + 1 = **5**`],
  'db-sq8': ['corr sqlord', `P4 costs 200 and 250: average 225
Cost above 225: 250, 250, 300, 250
**4** rows`],
  'db-sq9': ['outer', `**FULL OUTER JOIN** = join + lonely rows of both`],
  'db-sq10': ['sqlord', `Sums: Ajmer 20, Bikaner 40, Churu 30, Dungargarh 10
Average: (20 + 40 + 30 + 10) / 4 = 25
At least 25: **2**`],
  'db-sq11': ['allany', `The largest is ≥ all
**P1.capacity >= ALL (SELECT P2.capacity FROM Cinema P2)**`],
  'db-sq12': ['nulls', `x NOT IN (2, NULL) = x ≠ 2 and x ≠ NULL: unknown or false
**0** rows`],
  'db-sq-m1': ['sqlord nulls', `WHERE price > 18: Elk and Owl (NULL) go
A 2, B 1, C 2. HAVING ≥ 2: A and C
**2**`],
  'db-sq-m2': ['nulls', `Without NULL and doubles: 3, 5, 7: **3**`],
  'db-sq-m3': ['nulls', `SUM = 60, COUNT(*) = 4
60 / 4 = **15**`],
  'db-sq-m4': ['onwhere', `Asha finds B1 (2024). Ravi and Mina find nothing and stay with NULL
1 + 2 = **3**`],
  'db-sq-g1': ['corr', `d1: (30 + 50 + 70) / 3 = 50: C. d2: (40 + 60) / 2 = 50: E
d3: 90 is not above 90
**2**`],
  'db-sq-g2': ['div', `Intern counts to 3: S1 (3), S5 (3), but S3 has 4
Right: has C1, C2 and C3: S1 and S3
**Intern: S1, S5. Correct: S1, S3**`],
  'db-sq-g3': ['allany', `Nobody in d9: empty list: > ALL is true for all
**6**`],
  'db-sq-g4': ['join', `cats 2 · 3 = 6, funny 2 · 1 = 2, news 1 · 1 = 1
6 + 2 + 1 = **9**`],
  'db-sql-x1': ['nulls', `Q1: the list holds a NULL (Esha), so NOT IN is never true: **no row**
Q2: NOT EXISTS looks for a partner only: 40: **exactly one row**
Without Esha there is no NULL: both give 40: **the same rows**`],
  'db-sql-x2': ['onwhere', `The test on sal stands in ON: it only decides about partners
10: Bala, Farid: 2. 20: Chen: 1. 30: nobody: 1. 40: nobody: 1
2 + 1 + 1 + 1 = **5**`],
  'db-sql-x3': ['nulls corr', `Wanted: 2, 3, 6, 7. Dangerous: Devi (sal NULL) and Esha (dept NULL)
**sal = (SELECT MAX(sal) … same dept)**: for both the test is unknown: they stay out
**(dept, sal) IN (… MAX(sal) … GROUP BY dept)**: the same
NOT EXISTS, and LEFT JOIN with IS NULL: “nobody found” lets Devi and Esha in`],
  'db-sql-x4': ['nulls outer', `1: c = 1, 2, 1: 2 different. 2: c = 1, 2: 2
3: NULL finds no partner, 30 gives NULL: 0. 4: c = 1: 1
2 + 2 + 0 + 1 = **5**`],
  'db-sql-x5': ['corr nulls', `Different salaries above: 70: 0. 60: 1. 50: 2. 40: 3. NULL: 0 (nothing is above unknown)
At most 1: Bala, Chen, Farid, Gita, Devi
**5**`],
  'db-sql-x6': ['setsql', `UNION: 1, 2, 3: **3 rows**
UNION ALL: 4 + 3 = **7 rows**
IN: 1, 1, 2 of R: **3 rows**`],
  'db-sql-x7': ['nulls', `COUNT(*) over no rows gives **one row with 0**
AVG(x) = **SUM(x) / COUNT(x)**, not / COUNT(*)
SUM over no rows is NULL, not 0`],
  'db-sql-x8': ['corr', `All right sides use the old values of the row
(1, 2): b = 1 + 2 = 3. (3, 4): b = 3 + 4 = 7
3 + 7 = **10**`],
  /* normal forms */
  'db-nf1': ['nf', `**So that every fact is written only once**`],
  'db-nf2': ['nf', `B is a part of the key (A, B), C is not prime
**2NF** is broken`],
  'db-nf3': ['nf', `BCNF asks more than 3NF
**Every relation in BCNF is also in 3NF**`],
  'db-nf4': ['nf', `**in some candidate key**`],
  'db-nf5': ['nf', `(VOLUME, NUMBER) → YEAR: a part of the key: the old table is only 1NF
The new ones have no such rule: **2NF**`],
  'db-nf6': ['nf', `email → rollno: email is no key, but rollno is prime: 3NF, not BCNF
**Registration(rollno, courseid, email) with rollno, courseid → email and email → rollno**`],
  'db-nf7': ['lossless nf', `Z(Q, R, S): S → Q, and S is no key: not BCNF, (I) is false
Common: R, the key of Y: lossless. R → P in Y, the others in Z: kept
**Only II is true**`],
  'db-nf8': ['nf', `Not BCNF: X is no superkey. Still 3NF: A is prime
**R has a rule X → A where X is no superkey and A is prime**`],
  'db-nf9': ['lossless', `D1: PT → X, Q → Y, Y → ZW: each part joins over its key: lossless
D2: (T, X) shares no key with the others: T alone gives nothing
**Only D1 is lossless**`],
  'db-nf10': ['nf lossless', `Key: name. Both rules begin with it: **BCNF**
Common column name = key: **lossless**`],
  'db-nf11': ['nf', `A → B or B → A: the left side is a key then
**Every relation with only two attributes is in BCNF**`],
  'db-nf12': ['synth', `A → BC and D → E: 2 tables
Key AD is in none: 1 more
2 + 1 = **3**`],
  'db-nf-m1': ['keys nf', `Keys: AB and AC. C → B: C is no superkey, B is prime
**3NF**`],
  'db-nf-m2': ['lossless', `Common: C, the key of (C, D): lossless
A → B is in the first part, C → D in the second
**Lossless, and both rules are kept**`],
  'db-nf-m3': ['lossless', `Key: AD. A part must let A and D meet
**(A, B), (B, C), (D, E), (A, D)**`],
  'db-nf-m4': ['keys nf', `Keys: AB and BC. Prime: A, B, C
AB → C: superkey. C → A: prime. B → D and D → E break it
**2**`],
  'db-nf-g1': ['nf', `Key: (supplier, part). supplier → city: a part of the key
**1NF**`],
  'db-nf-g2': ['synth', `room → floor, floor → cleaner, (guest, date) → room, (room, date) → guest
(room, floor), (floor, cleaner), and twice the columns guest, date, room
**3** tables`],
  'db-nf-g3': ['lossless', `Key: (order, item). No part has both, and no rule leads there
**Lossy: no piece lets order and item meet, so the key (order, item) is never rebuilt**`],
  'db-nf-g4': ['closure', `In (B, C): C → A → B, so C → B. In (A, B): B → C → A, so B → A
Together C → B → A
**The student is wrong: C → B and B → A are kept in the pieces, and together they give C → A**`],
  'db-nf-x1': ['keys nf lossless', `A is in every key. **Keys: AB, AC, AD**
E is not prime and hangs on D, a part of the key AD: not even 2NF
ABC, CD, BD, DE: every rule has its table, and the key AB is in ABC: **lossless, all rules kept**`],
  'db-nf-x2': ['cover synth', `A → C follows from A → B → C. AD → E follows: A gives C, and CD → E
Cover: A → B, B → C, CD → E: 3 tables
Key AD is in none: 1 more: 3 + 1 = **4**`],
  'db-nf-x3': ['lossless', `**(A, C, D), (A, B), (C, E)**: A → B and C → E: each joins over a key
**(B, C, D), (A, D), (C, E)**: D → A and C → E
The others have a step whose common columns decide neither part`],
  'db-nf-x4': ['keys nf lossless', `Keys: AB and **AC** (C → B). All attributes are prime: 3NF
C → B: C is no superkey: **3NF, but not BCNF**
(A, C) and (B, C): common C → B: **lossless**, but AB → C is lost`],
  'db-nf-x5': ['keys', `B is in every key. AB → C → DE → F → A
Keys: AB, BC, BE, BF (D leads nowhere)
Prime: A, B, C, E, F: **5**`],
  'db-nf-x6': ['nf synth', `**Two attributes: always BCNF**
Keys of one attribute have no parts: **2NF**
**3NF: always lossless with all rules kept**. For BCNF that may fail`],
  /* files */
  'db-fi1': ['bf', `⌊512 / 60⌋ = **8**`],
  'db-fi2': ['index', `One line for each block: **Sparse**`],
  'db-fi3': ['index', `**Not a key, and the file is sorted by it**`],
  'db-fi4': ['index', `**The file has its rows in the same order as the lines of the index**`],
  'db-fi5': ['index multi', `Line: 6 + 10 = 16 bytes, 1024 / 16 = 64 per block. Secondary: dense
⌈16384 / 64⌉ = 256
⌈256 / 64⌉ = 4: **256 and 4**`],
  'db-fi6': ['index bf', `Line: 12 + 7 = 19 bytes, ⌊4096 / 19⌋ = 215 per block
⌈150000 / 215⌉ = **698**`],
  'db-fi7': ['bf index bins', `⌊1024 / 100⌋ = 10 rows per block: 25000 / 10 = 2500 blocks = lines
⌊1024 / 20⌋ = 51 lines per block: ⌈2500 / 51⌉ = 50 index blocks
⌈log_{2} 50⌉ = **6**`],
  'db-fi8': ['org', `Block after block, each once: **sorted file** and **heap file**`],
  'db-fi9': ['index', `Hash: no neighbours, so every key needs its line. Tree: sorted, so sparse is possible
**Both are true**`],
  'db-fi10': ['multi', `1000000 / 100 = 10000, 10000 / 100 = 100, 100 / 100 = 1: 3 levels
3 + 1 = **4**`],
  'db-fi-m1': ['bf', `⌊1024 / 120⌋ = 8
10000 / 8 = **1250**`],
  'db-fi-m2': ['bf', `Spanned: ⌈10000 · 120 / 1024⌉ = 1172
1250 − 1172 = **78**`],
  'db-fi-m3': ['bins', `⌈log_{2} 1250⌉ = **11**`],
  'db-fi-m4': ['index', `Clustering: one line for each different value: **50**`],
  'db-fi-g1': ['index multi', `2048 / 16 = 128 lines per block
⌈200000 / 128⌉ = 1563, ⌈1563 / 128⌉ = 13, ⌈13 / 128⌉ = 1
1563 + 13 + 1 = **1577**`],
  'db-fi-g2': ['org bf', `Side by side: 1000 / 20 = **50**`],
  'db-fi-g3': ['bf index multi', `⌊4096 / 250⌋ = 16: 60000 / 16 = 3750 blocks. 4096 / 16 = 256: ⌈3750 / 256⌉ = 15 index blocks
Version 1: ⌈log_{2} 15⌉ + 1 = 5. Version 2: 2 levels + 1 = 3
5 − 3 = **2**`],
  'db-fi-g4': ['org', `Many inserts, read as a whole
**A heap file with no index**`],
  'db-file-x1': ['index multi', `4096 / 16 = 256 lines per block
⌈500000 / 256⌉ = 1954, ⌈1954 / 256⌉ = 8, ⌈8 / 256⌉ = 1
1954 + 8 + 1 = **1963**`],
  'db-file-x2': ['org index', `Whole file: 25000 reads. Above the leaves always about 2 index blocks
Unclustered, 2% = 10000 records: 10000 + 10000 / 256 + 2 ≈ 10041: **fewer than the whole file**
Unclustered, 10% = 50000 records: twice the whole file
Clustered, 2%: 10000 / 20 = 500 blocks and about 42 of the index: **below 600**`],
  'db-file-x3': ['org', `0: 35, 5 | 30. 2: 12, 7 | 22, 17 | 42, 27. 4: 9, 14
Reads: 1 + 1 + 2, 1 + 1 + 2 + 2 + 3 + 3, 1 + 1
(4 + 12 + 2) / 11 = 18 / 11 = **1.64**`],
  'db-file-x4': ['index', `Sorted in one way only: **at most one clustering index**
**Sparse needs a sorted file**, so **an unsorted attribute needs a dense index**
**Several secondary indexes** are allowed`],
  'db-file-x5': ['bins', `File: ⌈log_{2} 25000⌉ = 15
Index: ⌈log_{2} 98⌉ + 1 = 8
15 − 8 = **7**`],
  /* trees */
  'db-bt1': ['bplus', `**Only in the leaves**`],
  'db-bt2': ['fill', `⌈7 / 2⌉ = 4 children
4 − 1 = **3** keys`],
  'db-bt3': ['fill', `5 keys: 6 children. ⌈6 / 2⌉ = 3 children
3 − 1 = **2** keys`],
  'db-bt4': ['bpleaf', `n · (9 + 7) + 6 ≤ 1024
n ≤ 1018 / 16 = 63.625
**63**`],
  'db-bt5': ['bpin', `8p + 12(p − 1) ≤ 1024, so 20p ≤ 1036
p = 51 children
51 − 1 = **50** keys`],
  'db-bt6': ['bplus', `**All paths from the root to a leaf have the same length**`],
  'db-bt7': ['bpin', `2p + 8(p − 1) ≤ 512
10p ≤ 520
p = **52**`],
  'db-bt8': ['bpin bpleaf multi', `Inner: 20p ≤ 4108: p = 205. Leaf: 20n + 8 ≤ 4096: n = 204
⌈1000000 / 204⌉ = 4902, ⌈4902 / 205⌉ = 24, then 1: 3 levels
3 + 1 = **4**`],
  'db-bt9': ['fill', `**Only the root**`],
  'db-bt10': ['most', `5^{3} − 1 = **124**`],
  'db-bt11': ['most', `q = ⌈6 / 2⌉ = 3. Nodes: 1, 2, 2 · 3 = 6
1 + (2 + 6) · 2 = **17**`],
  'db-bt-m1': ['bt', `6p + 18(p − 1) ≤ 512
24p ≤ 530: p = **22**`],
  'db-bt-m2': ['most', `q = ⌈5 / 2⌉ = 3. Nodes: 1, 2, 6, 18
1 + (2 + 6 + 18) · 2 = **53**`],
  'db-bt-m3': ['bplus', `A new root above all: **It grows by 1, and all leaves stay on one level**`],
  'db-bt-m4': ['multi', `1000000 / 100 = 10000 leaves, 10000 / 100 = 100, 100 / 100 = 1
**3** levels`],
  'db-bt-g1': ['bpin bpleaf multi', `Inner: 24p ≤ 4112: p = 171. Leaf: 24n + 8 ≤ 4096: n = 170
⌈10000000 / 170⌉ = 58824, ⌈58824 / 171⌉ = 344, ⌈344 / 171⌉ = 3, 1: 4 levels
4 + 1 = **5**`],
  'db-bt-g2': ['bplus', `1000 / 50 = 20 leaves. Way down: 2 blocks above the first leaf
2 + 20 = **22**`],
  'db-bt-g3': ['bplus', `More children per node, and linked leaves
**The B+ tree is usually flatter, and walks the leaf chain for ranges**`],
  'db-bt-g4': ['most', `10^{3} − 1 = 999: too few. 10^{4} − 1 = 9999: enough
**4**`],
  'db-tree-x1': ['bpin bpleaf multi', `Inner: 16p ≤ 1034: p = 64. Leaf: 18n + 6 ≤ 1024: n = 56
⌈100000 / 56⌉ = 1786, ⌈1786 / 64⌉ = 28, 1
1786 + 28 + 1 = **1815**`],
  'db-tree-x2': ['bplus', `Insert and write down the splits: the root splits when it would get a 4th key
**Three levels**, **only 35 in the root**
In a B+ tree a key that guides above stands in a leaf, too: **35 is in both**`],
  'db-tree-x3': ['fill', `Children at least: root 2, then 4 and 4: leaves 2 · 4 · 4 = 32
32 · 3 = **96** keys`],
  'db-tree-x4': ['bplus', `Root and inner node: 2. Leaves: ⌈500 / 56⌉ = 9. Data blocks: 500
2 + 9 + 500 = **511**`],
  'db-tree-x5': ['bplus bt', `No row pointers in inner nodes: **more children in the B+ tree**
B tree: **a search can end early**, and **every key stands once**`],
  'db-tree-x6': ['bplus', `Rising keys: only the last leaf grows. A split at 4, 6, 8, 10
Each split gives the root a key: 3, 5, 7, and the fourth one splits the root
Key **10**`],
  /* transactions */
  'db-tx1': ['conf', `**When they use the same item and at least one of them writes**`],
  'db-tx2': ['lock2', `**Taking a lock after one was given back**`],
  'db-tx3': ['acid', `**Deadlock freedom** is not in ACID`],
  'db-tx4': ['acid', `Survives a crash: **Durability**`],
  'db-tx5': ['conf', `No write: **Both only read X**`],
  'db-tx6': ['graph', `Options 1 to 3 have arrows in both directions between two transactions
Option 4: T2 → T3, T2 → T1, T3 → T1: no circle
**r2(x), w2(x), r3(x), r1(x), w1(x)**`],
  'db-tx7': ['stamp lock2', `Two-phase locking can end in a deadlock, stamps never wait
**II only**`],
  'db-tx8': ['graph', `x: T4 → T2, T3 → T2. y: T1 → T3, T1 → T4, T3 → T4
**T1, T3, T4, T2**`],
  'db-tx9': ['graph recov', `X: T1 → T3. Y: T1 → T2. Z: T2 → T3: no circle: P is true
T3 read X from T1, so it must not commit first: Q is false
**P is true, Q is false**`],
  'db-tx10': ['log', `T1 has a commit: redo lines 2 and 3. T2 has none: undo line 6
**Undo line 6 to set B to 10000, and redo lines 2 and 3**`],
  'db-tx11': ['nsched', `6! / (3! · 3!) = 720 / 36 = **20**`],
  'db-tx12': ['wait', `Wait-die: **T1, the older, waits**; **T2, the younger, is rolled back**
Wound-wait: **T2, the younger, waits**`],
  'db-tx-m1': ['graph', `x: T1 → T2, T2 → T3. y: T2 → T1, T2 → T3 (again), T1 → T3
Different ones: T1 → T2, T2 → T3, T2 → T1, T1 → T3: **4**`],
  'db-tx-m2': ['recov', `T2 reads x from T1, which has not committed: not cascadeless
commit 1 comes before commit 2: recoverable
**Recoverable, but not cascadeless**`],
  'db-tx-m3': ['stamp', `Write: TS = 10 < RTS = 12
**T is rolled back** (Thomas helps only against WTS)`],
  'db-tx-m4': ['log', `T1: commit before the checkpoint: nothing. T2: commit: redo
T3 and T4: no commit: undo: **2**`],
  'db-tx-g1': ['nsched graph', `All: 6! / (3! · 3!) = 20. Only B is shared
Bad: r2(B), w1(B), w2(B) in this order: w1(B) is the last step of T1, so r1, w1 stand before it
T2’s r2(B) among the first three places: 3 ways: 20 − 3 = **17**`],
  'db-tx-g2': ['lock2', `The first unlock is unlock(A). The next lock is **lock-X(C)**`],
  'db-tx-g3': ['log', `Redo T1: A = 80. Undo T2 from the end: A back to 80, B back to 50
A = **80**`],
  'db-tx-g4': ['stamp', `w1(x): RTS = 1, WTS = 2 > 1: only the write is too late
**T1 goes on, and its write of x is simply skipped**`],
  'db-txn-x1': ['graph recov', `x: T1 → T3. y: T2 → T1, T2 → T3: no circle: **conflict serializable**
Only one order: **T2, T1, T3**
T1 and T3 read y from T2 and commit after it: **recoverable**`],
  'db-txn-x2': ['nsched graph', `All: 5! / (3! · 2!) = 10. Conflicts: r2(x)–w1(x) and w2(y)–w1(y), both the same way
T1 → T2: w1(x) before r2(x), w1(y) before w2(y): 2 schedules
T2 → T1: r2(x) before w1(x), w2(y) before w1(y): 5
2 + 5 = **7**`],
  'db-txn-x3': ['graph', `x: T1 → T2, T1 → T3. y: T3 → T2. z: T1 → T4
T1 first, then T3 before T2, and T4 anywhere behind T1
**3** orders`],
  'db-txn-x4': ['lock2', `When an item changes hands, the giver must already hold all its locks
**r1(x), w2(x), w1(y)**: T1 takes y early, then frees x
**r1(x), w2(y), w1(y), w2(z)**: T2 takes z early, then frees y`],
  'db-txn-x5': ['stamp', `r3(x): RTS = 15. w2(x): 20: allowed, WTS = 20
w1(x): 10 < RTS 15: **T1 is rolled back**
w3(x): 15 ≥ RTS, but 15 < WTS 20: Thomas: **ignored, T3 goes on**
The last write is by **T2**`],
  'db-txn-x6': ['log', `Commit: T1, T3: redo. No commit: T2, T4: **undo**
A: redo T1: 20, undo T4: back to 20: **A = 20**
Nobody knows what reached the disk: **T3 must be redone**`],
  'db-txn-x7': ['graph', `r1(x) reads the start value, the last write is w3(x): the same as T1, T2, T3
**View serializable, equivalent to T1, T2, T3**
r1 before w2, w2 before w1: a circle: not conflict serializable`],
  'db-txn-x8': ['wait', `Waiting goes in one direction only: **no circle**
Wait-die: **the older waits**. Wound-wait: **the younger waits**
**Keep the old timestamp**, or it may die for ever`],
  /* island exam */
  'db-b1': ['keys', `C is in every key. A ↔ B, AC → DE
AC and BC: **2**`],
  'db-b2': ['keys nf', `Keys: AB and AD. D → B: D is no superkey, B is prime
**3NF**`],
  'db-b3': ['bpin', `6p + 10(p − 1) ≤ 2048
16p ≤ 2058: p = **128**`],
  'db-b4': ['corr', `A: average 30: Sun. B: average 45: Owl. C: average 35: nobody
**2**`],
  'db-b5': ['graph', `1: T1 → T2 and T2 → T1. 2: the same. 3: a circle
4: T1 → T2 on x and on y
**r1(x), w1(x), r2(x), r1(y), w2(y)**`],
  'db-b6': ['bf index', `⌊4096 / 200⌋ = 20: 50000 / 20 = 2500 blocks = lines
4096 / 16 = 256: ⌈2500 / 256⌉ = **10**`],
  'db-b7': ['join', `Each row of R has exactly one partner: **100**`],
  'db-b8': ['recov synth', `Reading only committed values: **cascadeless is recoverable, too**
**3NF: always lossless, all rules kept**`],
};
module.exports = { rules, how };
