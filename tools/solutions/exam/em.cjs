/* Engineering Mathematics, the exam way: see dl.cjs for the form */
const rules = {
  /* matrices */
  det2: ['Determinant 2 × 2', 'ad − bc for the rows (a b) and (c d)', 'Inverse: swap a and d, change the signs of b and c, divide by the determinant.'],
  detx: ['Determinant along a row or column', 'number · small determinant, signs + − + −', 'Take the row with the most zeros. Triangular: product of the diagonal.'],
  detop: ['Row steps and the determinant', 'swap: sign changes,   row · k: det · k,   row + other row: nothing', 'The same for columns. Two equal or dependent rows: det = 0.'],
  detk: ['Determinant of products', 'det(AB) = det A · det B,   det(kA) = k^{n} · det A', 'det(A^{−1}) = 1 / det A,  det(A^{T}) = det A,  det(adj A) = (det A)^{n − 1}. No rule for det(A + B).'],
  matmul: ['Product of matrices', '(m × n) · (n × p) = m × p,   row times column', 'In general AB ≠ BA, but trace(AB) = trace(BA).'],
  inv: ['Inverse', '(AB)^{−1} = B^{−1} · A^{−1}', 'It exists exactly if det A ≠ 0. The same order for (AB)^{T} = B^{T} · A^{T}.'],
  /* systems */
  rank: ['Rank', 'rows that are not 0 after elimination', 'rank(A + B) ≤ rank A + rank B, rank(AB) ≤ the smaller one.'],
  null: ['Rank and nullity', 'rank + nullity = number of columns', 'Nullity: unknowns you may choose freely in Ax = 0. More than 0: endlessly many solutions.'],
  solv: ['How many solutions has Ax = b?', 'rank A < rank (A | b): none.   Both = unknowns: one.   Both smaller: endless', ''],
  homo: ['Ax = 0 with a square A', 'det A ≠ 0: only x = 0.   det A = 0: endless', 'Dependent columns or rows: det A = 0.'],
  lu: ['A = LU', 'U: what elimination leaves,   L: the factors you used', 'L has ones on the diagonal (or U has them: then match place by place).'],
  space: ['Subspaces', 'contains 0, and sums and multiples stay inside', 'dim(V + W) = dim V + dim W − dim(V ∩ W). Dimension = free numbers − conditions.'],
  /* eigenvalues */
  eig2: ['Sum and product of the eigenvalues', 'sum = trace,   product = determinant', '2 × 2: λ^{2} − trace · λ + det = 0.'],
  eigp: ['Eigenvalues of a polynomial in A', 'A has λ: then p(A) has p(λ)', 'A^{k}: λ^{k}.  A^{−1}: 1/λ.  A + cI: λ + c. The eigenvectors stay.'],
  eigv: ['Eigenvector', 'A · v = λ · v,   so (A − λI) · v = 0', 'To test a vector: multiply, and see if a multiple comes out.'],
  tri: ['Triangular matrix', 'eigenvalues = diagonal', 'Blocks without connection: take each block alone.'],
  ones: ['Rank 1 and matrices full of ones', 'u · v^{T} has the eigenvalue v · u, the others are 0', 'n × n full of ones: n, and 0 for the rest.'],
  ch: ['Cayley–Hamilton', 'A^{2} − trace · A + det · I = 0', 'A solves its own equation.'],
  sym: ['Symmetric matrix', 'λ real, eigenvectors at right angles, always diagonalisable', 'Sum of the squares of all numbers = sum of all λ^{2}.'],
  diag: ['Diagonalisable', 'as many independent eigenvectors as rows', 'n different eigenvalues are enough. A double one needs two directions.'],
  /* limits */
  lhop: ['L’Hôpital, for 0/0 and ∞/∞', 'lim f / g = lim f′ / g′', 'Above and below on their own. Repeat while it is 0/0.'],
  small: ['For small u', 'sin u ≈ u,   e^{u} ≈ 1 + u + u^{2}/2,   ln(1 + u) ≈ u,   1 − cos u ≈ u^{2}/2', ''],
  elim: ['Limits with e', '(1 + a/n)^{n} → e^{a},   (1 + u)^{1/u} → e', 'In general take ln, find the limit, then e to this.'],
  big: ['For x → ∞', 'ln x is slower than x, x is slower than e^{x}', 'In a fraction only the highest powers count.'],
  cont: ['Continuous and differentiable', 'continuous: left = right = value,   differentiable: also left slope = right slope', 'Differentiable is always continuous. |x| has a corner at 0.'],
  deriv: ['Derivatives', '(f · g)′ = f′g + fg′,   f(g(x))′ = f′(g(x)) · g′(x)', 'f^{g} = e^{g · ln f}.'],
  /* extrema */
  ext: ['Extrema', 'f′ = 0,   f″ > 0: minimum,   f″ < 0: maximum', 'f″ = 0 says nothing: then look if f′ changes its sign.'],
  ends: ['Largest and smallest value on [a, b]', 'compare f where f′ = 0, at corners, and at both ends', ''],
  mvt: ['Mean value theorem', 'f′(c) = (f(b) − f(a)) / (b − a) for some c in between', 'Rolle: f(a) = f(b) gives f′(c) = 0. Intermediate values: a continuous f takes every value between f(a) and f(b).'],
  roots: ['How many real solutions?', 'between two extrema with different signs lies exactly one', 'f′ > 0 everywhere: at most one.'],
  /* integrals */
  powr: ['Basic integrals', '∫ x^{n} dx = x^{n + 1} / (n + 1)', '∫ 1/x = ln |x|,  ∫ sin x = −cos x,  ∫ cos x = sin x.'],
  subst: ['Substitution', 'u = g(x), du = g′(x) dx, and new limits', '∫ f′ / f = ln |f|.'],
  parts: ['By parts', '∫ u · v′ = u · v − ∫ u′ · v', 'Differentiate ln x or x^{n}, integrate the other.'],
  odd: ['Limits −a and a', 'odd f: 0,   even f: twice from 0 to a', 'Odd: x, x^{3}, sin x. Even: x^{2}, cos x, |x|.'],
  king: ['Turn round', '∫ f(x) = ∫ f(a + b − x) between a and b', 'From 0 to π/2: sin and cos change places. Add both versions.'],
  ftc: ['Derivative of an integral', 'd/dx ∫_{a}^{g(x)} f(t) dt = f(g(x)) · g′(x)', ''],
  absi: ['Area and absolute value', 'split where f = 0, and count each part as positive', 'Between two curves: ∫ (upper − lower).'],
  impr: ['Improper integrals of 1/x^{p}', 'from 1 to ∞: finite for p > 1,   from 0 to 1: finite for p < 1', 'p = 1 is infinite on both sides.'],
  /* probability */
  lap: ['Equally likely results', 'P = good results / all results', 'A condition makes the world smaller: count only inside it.'],
  orr: ['A or B', 'P(A) + P(B) − P(A and B)', 'Never together: P(A and B) = 0. Independent: P(A and B) = P(A) · P(B).'],
  cond: ['Conditional probability', 'P(A | B) = P(A and B) / P(B)', ''],
  bay: ['Bayes', 'P(A | B) = P(A) · P(B | A) / P(B)', 'P(B): add all ways that lead to B.'],
  total: ['All ways together', 'P(B) = P(A1) · P(B | A1) + P(A2) · P(B | A2) + …', ''],
  none: ['At least one', '1 − P(none)', 'n independent tries: 1 − (1 − p)^{n}.'],
  again: ['Games that start again', 'p = P(win at once) + P(back to the start) · p', 'So p = P(win) / (1 − P(back)).'],
  /* random variables */
  ev: ['Expectation', 'E(X) = sum of value · probability', 'E(X + Y) = E(X) + E(Y), always. Count things: sum of their probabilities.'],
  vari: ['Variance', 'Var(X) = E(X^{2}) − E(X)^{2},   Var(aX + b) = a^{2} · Var(X)', 'Independent: Var(X ± Y) = Var(X) + Var(Y). Otherwise + 2 · Cov(X, Y).'],
  dens: ['Density', 'P(a < X ≤ b) = ∫_{a}^{b} f(x) dx,   whole area = 1', 'E(X) = ∫ x · f(x) dx,  F(x) = P(X ≤ x).'],
  med: ['Median', 'sort, take the middle', 'Even number: the mean of the two middle ones.'],
  /* distributions */
  bin: ['Binomial', 'P(k) = C(n, k) · p^{k} · (1 − p)^{n − k}', 'Mean np, variance np(1 − p).'],
  poi: ['Poisson', 'P(k) = e^{−λ} · λ^{k} / k!', 'Mean = variance = λ. λ grows with the time. Sums of independent ones: add the λ.'],
  expo: ['Exponential', 'P(X > t) = e^{−λt}', 'Mean 1/λ = standard deviation. No memory: an old one is as good as new.'],
  uni: ['Uniform from a to b', 'P = length / (b − a)', 'Mean (a + b) / 2, variance (b − a)^{2} / 12.'],
  norm: ['Normal', 'z = (x − μ) / σ', 'Within 1, 2, 3 σ: 68%, 95%, 99.7%. Φ(−z) = 1 − Φ(z).'],
};
const how = {
  /* matrices */
  'em-ma1': ['det2', `3 · 4 − 1 · 2 = **10**`],
  'em-ma2': ['matmul', `(2 × 3) · (3 × 4)
**2 × 4**`],
  'em-ma3': ['detk', `n = 4, k = 2
2^{4} · 3 = **48**`],
  'em-ma4': ['detk', `L^{2} = L^{−1}, so L^{3} = I
M = L^{8} = L^{6} · L^{2} = L^{2} = N
M − N = 0: determinant **0**`],
  'em-ma5': ['detop inv', `Swap: **det B = −det A**
det A ≠ 0 gives det B ≠ 0: **B has an inverse, too**`],
  'em-ma6': ['detop', `Rows 1 and 3 are swapped: one swap
**det B = −det A**`],
  'em-ma7': ['matmul', `S1 also holds for m × n and n × m: both are the sum of all a_{ij} · b_{ji}
S2 is the case m = n
**Both are right**`],
  'em-ma8': ['inv', `Inverse = adj(X) / det X
**Both mean the same**`],
  'em-ma9': ['detop', `Both steps change nothing
Column 3 = 15 · column 1 (45 = 15 · 3, 105 = 15 · 7, 195 = 15 · 13)
**0**`],
  'em-ma10': ['detop', `Every row is a multiple of (1, 9, 5)
**0**`],
  'em-ma11': ['detop', `Adding a multiple of another column or row changes nothing
Columns x^{2} + x and x + 1: x + 1 becomes x, x^{2} + x becomes x^{2}: now x and x^{2} have changed places: sign −
**Column 2 becomes (x² + x, …) and column 3 becomes (x + 1, …)**`],
  'em-ma12': ['inv', `ABCD = I: A^{−1} = BCD, so BCD · A = I
B · (CDA) = I
**CDA**`],
  'em-ma13': ['inv', `S1: rows (1 0), (0 0) plus (0 0), (0 1) gives I
S2: I + (−I) = 0
**Both are true**`],
  'em-ma14': ['detx', `Row 1 has only the 2, column 1 of the rest only the 1
2 · 1 · (2 · 1 − 0 · 6) = **4**`],
  'em-ma15': ['detk', `**det(AB)** = 2 · (−3) = −6
**det(A^{−1}) = 1/2**
**det(−B)** = (−1)^{3} · (−3) = 3
det(A + B): no rule`],
  'em-ma16': ['detop', `Row 2 = 2 · row 1 for k = 4: det = 0
Only one k, because det is linear in k: **4**`],
  'em-ma-m1': ['detx', `Along row 1: 2 · (3 · 3 − 1 · 2) − 0 + 1 · (1 · 1 − 3 · 1)
2 · 7 − 2 = **12**`],
  'em-ma-m2': ['detk', `det(A^{−1}) = 1/9, n = 3
3^{3} · 1/9 = **3**`],
  'em-ma-m3': ['det2 inv', `**(2 4), (1 2)**: 2 · 2 − 4 · 1 = 0
**(0 0), (1 5)**: 0 · 5 − 0 · 1 = 0
(1 2), (3 4): 1 · 4 − 2 · 3 = −2: has one`],
  'em-ma-m4': ['matmul', `Row 2 times column 1: 3 · 2 + 4 · 1 = **10**`],
  'em-ma-g1': ['det2', `Areas grow by the determinant
3 · 2 − 1 · 1 = **5**`],
  'em-ma-g2': ['detop', `Swap: −6. Row · 4: −24. Row + row: the same
6 · (−1) · 4 = **−24**`],
  'em-ma-g3': ['det2', `det = 4 · 6 − 7 · 2 = 10
Top left: 6 / 10 = **0.6**`],
  'em-ma-g4': ['detx', `Triangular: 2 · (−1) · 3 · 5 = **−30**`],
  'em-mat-x1': ['detk inv', `**det(AB)** = det A · det B = **det(BA)**
det(A + B) has no rule, and (AB)^{−1} = B^{−1}A^{−1}
AB = 0 is possible with A, B ≠ 0: rows (1 0), (0 0) times (0 0), (0 1)`],
  'em-mat-x2': ['ones eigp', `A = 2I + J, J full of ones: eigenvalues 5, 0, 0, 0, 0
A: 7, 2, 2, 2, 2
7 · 2^{4} = **112**`],
  'em-mat-x3': ['detk', `det(2A) = 2^{3} · 3 = 24
det(adj M) = (det M)^{2}
24^{2} = **576**`],
  'em-mat-x4': ['detk inv', `**A^{T} = −A, n odd**: det A = (−1)^{n} · det A = −det A = 0
**A^{T}A = I**: (det A)^{2} = 1
(AA^{T})^{T} = AA^{T}: **symmetric**
AB of two symmetric ones need not be symmetric`],
  'em-mat-x5': ['rank null', `Row 2 − 2 · row 1, row 3 − row 1, row 4 − 3 · row 1: each is (0, 0, 0, 1)
r = 2, d = 4 − 2 = 2
10 · 2 + 2 = **22**`],
  /* systems */
  'em-sy1': ['solv', `Row 2 = 2 · row 1: rank 1 on both sides, 2 unknowns
**Endlessly many**`],
  'em-sy2': ['rank', `Row 2 = 3 · row 1
**1**`],
  'em-sy3': ['homo', `**Only x = 0**`],
  'em-sy4': ['solv', `det = 1 − k^{2} = 0 for k = 1 and k = −1
k = 1: x + y = 1 and x + y = −1: a contradiction
k = −1: both are x − y = 1: endless
**k = 1**`],
  'em-sy5': ['null', `rank ≤ n, so nullity ≥ m − n: **at least m − n independent solutions**
x = 0 is a solution: **at least n letters are 0**`],
  'em-sy6': ['lu', `Row 2 − row 1: (0, 2, 1 | 3). Row 3 − 2 · row 1: (0, −1, −1 | −1)
L_{32} = −1/2. Row 3: −1 + 1/2 = −1/2 = U_{33}, right side −1 + 3/2 = 1/2
x_{3} = −1, x_{2} = (3 + 1) / 2 = 2, x_{1} = 4 − 2 − 2 = 0
**−1/2, −1/2, 0**`],
  'em-sy7': ['null', `Nullity 1, 5 columns
5 − 1 = **4**`],
  'em-sy8': ['rank detk', `I: A = B = I gives n ≠ n^{2}: wrong. II and III always hold
IV: no rule for det(A + B)
**Only II and III**`],
  'em-sy9': ['solv', `b = a_{1} + … + a_{n}: x = (1, …, 1) is a solution
Dependent columns: nullity ≥ 1
**endlessly many solutions**`],
  'em-sy10': ['rank', `P + Q = (0 −1 −2), (8 9 10), (8 8 8)
Row 1 + row 2 = row 3
**2**`],
  'em-sy11': ['solv', `I: x + y + z = 1 and x + y + z = 2: none. II: the same equation many times: has one
III: x = 1, y = 1: yes
**Only III**`],
  'em-sy12': ['lu', `L = (2 0), (4 l), U = (1 u), (0 1)
2u = 2: u = 1. 4u + l = 9
l = 9 − 4 = **5**`],
  'em-sy13': ['homo', `det = −(p + q + r) · (p^{2} + q^{2} + r^{2} − pq − qr − rp) = 0
The second part is 0 only for p = q = r
**p + q + r = 0 or p = q = r**`],
  'em-sy14': ['solv', `Equation 2 − equation 1 = equation 4: three are left for 3 unknowns
det of 3 2 0, 4 0 7, 1 1 1: 3 · (0 − 7) − 2 · (4 − 7) = −15 ≠ 0
**1** solution`],
  'em-sy15': ['space', `V + W fits into 6 dimensions
4 + 4 − 6 = **2**`],
  'em-sy16': ['solv', `Row 2 − row 1: (0, 1, 1 | 1). Row 3 − row 1: (0, 3, α − 2 | 3)
Row 3 − 3 · row 2: (0, 0, α − 5 | 0)
One solution: α − 5 ≠ 0: **Every α except 5**`],
  'em-sy17': ['space', `3 letters, 1 condition: dimension 3 − 1 = 2
Both vectors lie in X and are no multiples of each other
**They are a basis of X**`],
  'em-sy18': ['homo solv', `x = u − v ≠ 0 and Fx = b − b = 0: det F = 0, endless solutions
Dependent rows need not be equal rows
**F has two equal rows**`],
  'em-sy19': ['solv', `Equation 1 + 2: 4y = 1: y = 1/4, x = 9/4
Equation 3: 9/4 + 3/4 = 3: fits
**Exactly one**`],
  'em-sy20': ['solv', `Column 3 = −4 · column 2: let u = y − 4z
4x + 3u = 5 and x + 2u = 7: x = −11/5, u = 23/5
α = 2x + u is one fixed number, and z stays free
**1**`],
  'em-sy-m1': ['rank', `Row 2 = 2 · row 1. Row 3 is no multiple of row 1
**2**`],
  'em-sy-m2': ['solv', `Left side: row 3 = row 1 + row 2. So must be the right side
k = 6 + 14 = **20**`],
  'em-sy-m3': ['homo detx', `det = 1 · (k − 0) − 1 · (0 − 1) = k + 1 = 0
k = **−1**`],
  'em-sy-m4': ['lu', `Factor: 6 / 2 = 3
5 − 3 · 1 = **2**`],
  'em-sy-g1': ['solv', `x + y + z = 10, 2x + y + 3z = 18, 2y + z = 13
Row 2 − 2 · row 1: −y + z = −2, so y = z + 2
2 · (z + 2) + z = 13: 3z = 9: z = **3**`],
  'em-sy-g2': ['rank', `(1, 1, 2) = first + second. (2, 1, 3) = 2 · first + second
**2**`],
  'em-sy-g3': ['null', `8 − 5 = **3**`],
  'em-sy-g4': ['solv', `Endless: row 2 = 2 · row 1
**k = 4, m = 6**`],
  'em-sys-x1': ['solv', `Row 2 − row 1: y + 2z = 3. Row 3 − row 1: 3y + (k − 1)z = 9
Minus 3 times: (k − 7)z = 0
k = **7**`],
  'em-sys-x2': ['null solv', `**m < n**: nullity ≥ n − m ≥ 1
u and v solve it: u + t · (v − u), too: **infinitely many**
**m = n, one solution**: rank = n: one for every b
Rank n alone promises at most one: with more equations b may not fit`],
  'em-sys-x3': ['lu', `Row 2 − 2 · row 1 = (0, 1, 5). Row 3 + row 1 = (0, 7, 6)
Row 3 − 7 · row 2: 6 − 35 = −29
l_{32} = 7, u_{33} = −29
7 − 29 = **−22**`],
  'em-sys-x4': ['space', `**x + 2y − z = 0**: a plane through 0
**(t, 2t, −t)**: a line through 0
x + y + z = 1 misses 0. xy = 0: (1, 0, 0) + (0, 1, 0) leaves it`],
  'em-sys-x5': ['space', `Diagonal 4, above it 6: 4 + 6 = 10 free numbers
One condition: 10 − 1 = **9**`],
  /* eigenvalues */
  'em-ei1': ['eig2', `7 + 2 = **9**`],
  'em-ei2': ['tri', `Diagonal: **2 and 5**`],
  'em-ei3': ['eigp', `3^{2} + 1 = **10**`],
  'em-ei4': ['ch', `Trace 0, det −5: A^{2} = 5I
A^{8} = (A^{2})^{4} = 5^{4} · I = **625 · I**`],
  'em-ei5': ['eig2', `Row 1 + row 3 = 2 · row 2: det = **0**`],
  'em-ei6': ['eigv', `Multiply each vector by the matrix and compare
**(−1, 1, 0, 1)**: 1 times itself
**(−1, 0, 2, 2)** gives (−3, 0, 6, 6): 3 times. **(0, 1, −3, 0)** gives (0, 3, −9, 0): 3 times
(1, 0, −1, 0) gives (−7, …, 12, …): no multiple`],
  'em-ei7': ['ones eigp', `J − I, J full of ones: 4 and 0
4 − 1 = **3**`],
  'em-ei8': ['eig2', `Rows 1, x, x^{2}, x^{3} with x = 2, 3, 4, 5: product of all differences
(1 · 2 · 3) · (1 · 2) · 1 = **12**`],
  'em-ei9': ['ones', `v · u = 1 · 1 + 1 · 2 = **3**`],
  'em-ei10': ['diag', `One direction only: two different λ would give two
So λ is repeated and there is no basis of eigenvectors. Nothing says λ = 0
**Only II and III**`],
  'em-ei11': ['sym', `Two eigenvalues ≠ 0 (rank 2): λ_{1}^{2} + λ_{2}^{2} = 50
The smaller square is at most 25: one in [−5, 5]: I holds
λ = 5 and 5 is possible: II can fail
**Only I**`],
  'em-ei12': ['eig2', `Sum 4, product −30. Others: sum 2, product −30 / 2 = −15
5 and −3: largest **5**`],
  'em-ei13': ['eig2', `The third is 2 − i
(2 + i) · (2 − i) = 4 + 1 = 5
5 · 3 = **15**`],
  'em-ei14': ['eig2 detk', `det A = 1 · 2 · 4 = 8
1 / 8 = **0.125**`],
  'em-ei15': ['eig2', `Trace: 1 + a = −1 + 7 = 6: a = 5
det: 1 · 5 − 4b = −7: b = 3
**a = 5, b = 3**`],
  'em-ei16': ['eig2', `Sum 5, product 4 · 1 − 5 · 2 = −6: 6 and −1
**6**`],
  'em-ei17': ['eigv', `A − I: −y + 2z = 0 and x + 2y = 0
z = 1: y = 2, x = −4
**(−4, 2, 1)**`],
  'em-ei18': ['sym', `At right angles: **0**`],
  'em-ei19': ['tri ones', `Rows 1 and 5: a 2 × 2 block of ones: 2. Rows 2, 3, 4: a 3 × 3 block of ones: 3
2 · 3 = **6**`],
  'em-ei20': ['eig2', `Product < 0: one factor must be negative
**If the trace is positive and the determinant is negative, one eigenvalue is negative**`],
  'em-ei21': ['ch eigp', `Trace 0, det −2: λ^{2} = 2, λ = ±√2
λ^{19} = 2^{9} · λ = ±512 · √2
**512√2 and −512√2**`],
  'em-ei22': ['eig2', `2 + y = 12: y = 10
2 · 10 − 3x = 32: x = −4
**x = −4, y = 10**`],
  'em-ei23': ['eigp', `(v, v) gives λ + 1, (v, −v) gives λ − 1
λ + 1: −4, −1, 2, 5. λ − 1: −6, −3, 0, 3
**2**`],
  'em-ei24': ['eig2', `Sum 7, product 2 · 5 − (−1) · (−4) = 6
**1 and 6**`],
  'em-ei-m1': ['eig2', `Sum 4, product 2 · 2 − 1 · 1 = 3: 3 and 1
**3**`],
  'em-ei-m2': ['eigp eig2', `1/λ + 2: 3, 2.5, 2.33
1 + 1/2 + 1/3 + 6 = **7.83**`],
  'em-ei-m3': ['tri', `**3, −1, 4**`],
  'em-ei-m4': ['eigv', `Row 1: 2 · 1 + 1 · k = 3 · 1
k = **1**`],
  'em-ei-g1': ['ones', `(1, 2, 3) times (1, 1, 1): 1 + 2 + 3 = **6**`],
  'em-ei-g2': ['ch', `Trace 5, det 1 · 4 − 2 · 3 = −2
A^{2} − 5A − 2I = 0
k = **2**`],
  'em-ei-g3': ['eig2', `Others: sum 6 − 1 = 5, product 6 / 1 = 6: 2 and 3
**3**`],
  'em-ei-g4': ['eigp eig2', `λ^{2} = λ: 0 or 1. Trace 3: 1, 1, 1, 0
A + I: 2, 2, 2, 1
2 · 2 · 2 · 1 = **8**`],
  'em-eig-x1': ['eigp eig2', `λ^{2} − 3: 1 − 3 = −2, 4 − 3 = 1, 16 − 3 = 13
(−2) · 1 · 13 = **−26**`],
  'em-eig-x2': ['eig2', `det A = product of all λ: **0 is an eigenvalue exactly if A is not invertible**
det(A^{T} − λI) = det(A − λI): **the same eigenvalues**
det(P^{−1}AP − λI) = det(A − λI): **the same eigenvalues**
λ + μ is right only if both have the same eigenvector`],
  'em-eig-x3': ['eig2 eigp', `Trace 7, det 4 · 3 − 1 · 2 = 10: λ = 5 and 2
5^{4} + 2^{4} = **641**`],
  'em-eig-x4': ['diag sym', `**(2, 1), (1, 2)**: symmetric
**(1, 1), (0, 2)**: two different λ, 1 and 2
(2, 1), (0, 2): λ = 2 twice, but only one direction
(0, −1), (1, 0): λ^{2} = −1: not real`],
  'em-eig-x5': ['ch', `Trace 5, det −2: A^{2} = 5A + 2I
A^{3} = 5A^{2} + 2A = 27A + 10I
27 + 10 = **37**`],
  /* limits */
  'em-li1': ['lhop', `(x − 2)(x + 2) / (x − 2) = x + 2
2 + 2 = **4**`],
  'em-li2': ['small', `sin(5x) ≈ 5x: 5x / x = **5**`],
  'em-li3': ['cont', `**f is continuous at a**`],
  'em-li4': ['cont', `x = x^{3} at −1, 0, 1: there the larger one changes
Slopes 1 and 3x^{2}: 3, 0, 3: a corner each time
**At −1, 0 and 1**`],
  'em-li5': ['small', `t = √x: 1 − e^{2t} ≈ −2t
t / (−2t) = **−0.5**`],
  'em-li6': ['lhop', `Above: 1 / √(2x + 22), at −3: 1 / √16. Below: 1
1 / 4 = **0.25**`],
  'em-li7': ['lhop', `4x^{3} / (4x − 5) at x = 3
108 / 7: **108/7**`],
  'em-li8': ['lhop', `(7x^{6} − 10x^{4}) / (3x^{2} − 6x) at x = 1
(7 − 10) / (3 − 6) = **1**`],
  'em-li9': ['small', `t = x − 4: sin t / t → **1**`],
  'em-li10': ['deriv', `f(x) + f(−x) = twice the even powers: x^{10} is there
g(x) − g(−x) = twice the odd powers of f′: 10 · x^{9}
**9**`],
  'em-li11': ['elim big', `ln: (ln x) / x → 0
e^{0} = **1**`],
  'em-li12': ['elim big', `ln: ln(1 + x^{2}) / e^{x} → 0
e^{0} = **1**`],
  'em-li13': ['deriv', `f′ = sin x + x · cos x, f″ = 2 · cos x − x · sin x
f″ + f = 2 · cos x, so 2 + t = 0
t = **−2**`],
  'em-li14': ['cont', `Left (3 + 3) / 3 = 2, right 3 − 1 = 2, value 2
**f = 2 for x = 3, x − 1 for x > 3, (x + 3)/3 for x < 3**`],
  'em-li15': ['elim', `(1 − 1/n)^{n} → e^{−1}, and this squared
**e^−2**`],
  'em-li16': ['big', `Divide by x: (1 − sin x / x) / (1 + cos x / x)
Both small parts go to 0: **1**`],
  'em-li17': ['cont', `No jump at 0, but slopes −1 and +1
**P is true, Q is false**`],
  'em-li18': ['small', `1 − cos 4x ≈ (4x)^{2} / 2 = 8x^{2}
**8**`],
  'em-li19': ['cont', `Continuous: 2a + b = 4. **a = 1, b = 2** fits
Slopes: a = 2 · 2 = 4, so b = 4 − 8 = −4: **differentiable**
**Exactly one pair**`],
  'em-li-m1': ['small', `e^{3x} − 1 ≈ 3x
**3**`],
  'em-li-m2': ['big', `3x^{2} / 5x^{2} = 3 / 5 = **0.6**`],
  'em-li-m3': ['cont', `Both sides go to 0 = f(2), slopes −1 and +1
**Continuous, but not differentiable**`],
  'em-li-m4': ['small', `ln(1 + 4x) ≈ 4x
4 / 2 = **2**`],
  'em-li-g1': ['ext', `s′ = 3t^{2} − 12t + 9 = 3 · (t − 1) · (t − 3) = 0
First at t = **1**`],
  'em-li-g2': ['small cont', `sin(3x) ≈ 3x
k = **3**`],
  'em-li-g3': ['elim', `(1 + 2x)^{1/x} → e^{2}
e^{2} = **7.39**`],
  'em-li-g4': ['lhop', `(1 − cos x) / 3x^{2}, then sin x / 6x, then cos x / 6
1 / 6 = **0.17**`],
  'em-lim-x1': ['small', `e^{2x} − 1 − 2x ≈ (2x)^{2} / 2 = 2x^{2}
1 − cos x ≈ x^{2} / 2
2 / (1/2) = **4**`],
  'em-lim-x2': ['elim', `Base 1 + 4 / (x + 1), exponent x + 2
ln → 4 · (x + 2) / (x + 1) → 4
e^{4} = **54.6**`],
  'em-lim-x3': ['cont', `**x · |x|**: slope |x| → 0. **|x|^{3}**: slope 0 from both sides
**cos |x|** = cos x
|sin x| has a corner at 0`],
  'em-lim-x4': ['cont', `Continuous: a + 3 = b + 5. Slopes: 2a = b
a + 3 = 2a + 5: a = −2, b = −4
−2 − 4 = **−6**`],
  'em-lim-x5': ['deriv', `x^{x} = e^{x · ln x}, so f′ = x^{x} · (ln x + 1)
4 · (1 + 0.693) = **6.77**`],
  /* extrema */
  'em-mx1': ['ext', `f″ = 5 > 0: **A minimum**`],
  'em-mx2': ['ext', `2x − 6 = 0
x = **3**`],
  'em-mx3': ['mvt', `(16 − 0) / (4 − 0) = 4 = 2c
c = **2**`],
  'em-mx4': ['ext', `f′ = 3 · (x + 11) · (x − 1): signs +, −, +
At −11 a **maximum**, at 1 a **minimum**`],
  'em-mx5': ['mvt', `f(3) ≤ f(−3) + 2 · 6
7 + 12 = **19**`],
  'em-mx6': ['ext', `I: −e^{−x} < 0. II: 2x − cos x is −1 at 0. III: above 0 for x > 0
**Only III**`],
  'em-mx7': ['mvt', `(f(1) − f(−1)) / 2 = (1 − (−1)) / 2 = 1
3x^{2} − 2x = 1: x = 1 (an end) or x = −1/3
**−1/3**`],
  'em-mx8': ['mvt', `g(y) = f(y) − f(y + 1): g(0) = −2, g(1) = 2
Continuous, so 0 in between
**There is a y in (0, 1) with f(y) = f(y + 1)**`],
  'em-mx9': ['mvt detop', `θ = π/6 and θ = π/3 make two rows equal: f = 0 at both ends
Rolle: f′ = 0 somewhere. f is not constant, so f′ ≠ 0 somewhere
**Both**`],
  'em-mx10': ['ends', `cos x = 0: π/2 a top, 3π/2 a minimum
At the left end the curve climbs: a minimum, too. At the right end it climbs: a maximum
**Two, at π/4 and 3π/2**`],
  'em-mx11': ['ext', `f′ = 12x · (x − 2)^{2}
Sign changes at 0 only, not at 2
**1**`],
  'em-mx12': ['ends', `4x − 2 = 0: x = 0.5: 5.5. Ends: f(0) = 6, f(2) = 10
**10**`],
  'em-mx13': ['ext', `1 − 9 / x^{2} = 0: x = 3
3 + 9 / 3 = **6**`],
  'em-mx14': ['mvt', `(6 − 0) / 2 = 3: **a c with f′(c) = 3**, but nobody says where
4 lies between 0 and 6: **a c with f(c) = 4**`],
  'em-mx15': ['ext deriv', `f′ = (x − 1)^{2} · (x + 2) · (5x + 4)
Sign changes at −2 and −4/5, not at 1
**2**`],
  'em-mx-m1': ['ext', `10 − 2x = 0: x = 5
5 · 5 = **25**`],
  'em-mx-m2': ['ends', `3x^{2} − 3 = 0: x = 1
f(0) = 0, f(1) = −2, f(2) = 2
**−2**`],
  'em-mx-m3': ['ext', `f″ = 0 says nothing. f′ = 4x^{3} goes from − to +
**A minimum**`],
  'em-mx-m4': ['mvt', `f(1) = 0 = f(3). 2x − 4 = 0
**2**`],
  'em-mx-g1': ['ext', `Area x · (40 − 2x), slope 40 − 4x = 0: x = 10
10 · 20 = **200**`],
  'em-mx-g2': ['ext', `V = x · (12 − 2x)^{2}, V′ = (12 − 2x) · (12 − 6x) = 0: x = 2
2 · 8^{2} = **128**`],
  'em-mx-g3': ['mvt', `150 / 2 = 75 km/h on average
**At some moment the speed was exactly 75 km/h**`],
  'em-mx-g4': ['roots', `f′ = 3x^{2} + 3 > 0: f only climbs, from −∞ to ∞
**1**`],
  'em-max-x1': ['ends', `6 · (x − 1) · (x − 2) = 0: x = 1 and 2
f(0) = 5, f(1) = 10, f(2) = 9, f(3) = 54 − 81 + 36 + 5 = 14
**14**`],
  'em-max-x2': ['ext', `**Maximum at c: f′(c) = 0**. **f′ = 0 and f″ > 0: minimum**
f′ = f″ = 0 decides nothing: x^{3} has none, x^{4} has a minimum
Local is not global: **a local maximum can lie below a local minimum**`],
  'em-max-x3': ['mvt', `(ln e − ln 1) / (e − 1) = 1 / (e − 1) = 1 / c
c = e − 1 = **1.72**`],
  'em-max-x4': ['ext', `A = 2x · (12 − x^{2}), A′ = 24 − 6x^{2} = 0: x = 2
4 · 8 = **32**`],
  'em-max-x5': ['roots', `5x^{4} − 5 = 0: x = ±1. f(−1) = −1 + 5 + 2 = 6, f(1) = 1 − 5 + 2 = −2
−∞ to 6, 6 to −2, −2 to ∞: one zero each
**3**`],
  /* integrals */
  'em-in1': ['powr', `x^{3} / 3 from 0 to 3
27 / 3 = **9**`],
  'em-in2': ['odd', `x^{3} is odd: **0**`],
  'em-in3': ['ftc', `Upper limit x: **cos(x²)**`],
  'em-in4': ['parts', `∫ t · ln t = t^{2}/2 · ln t − t^{2}/4, from 1 to x
x^{2}/2 · ln x − x^{2}/4 + 1/4 = 1/4: ln x = 1/2
**√e**`],
  'em-in5': ['odd', `4x^{2}y is odd in y, z^{3} is odd in z
**0**`],
  'em-in6': ['subst', `u = x^{2}: 1/2 · sin(u), u from 0 to π^{2}/16 = 0.617
0.5 · 0.578 = **0.29**`],
  'em-in7': ['deriv powr', `f′(1/2) = R · π/2 · cos(π/4) = √2: R = 4/π
∫ f = 2R/π + S = 2R/π: S = 0
**4/π and 0**`],
  'em-in8': ['subst', `u = 1/x, du = −dx / x^{2}: from π to π/2
∫ cos u from π/2 to π = sin π − sin(π/2)
0 − 1 = **−1**`],
  'em-in9': ['impr', `At 0 it is not defined and not bounded: I is wrong, II is right
p = 1/3 < 1: 3/2 on each side: finite: III is right
**Only II and III**`],
  'em-in10': ['absi parts', `∫ x · sin x = sin x − x · cos x
0 to π: π. π to 2π: −2π − π = −3π, counted as 3π
1 + 3 = **4**`],
  'em-in11': ['parts', `x^{2} · sin x + 2x · cos x − 2 · sin x, from 0 to π
0 − 2π − 0 = **−2π**`],
  'em-in12': ['subst', `e^{ix} / e^{−ix} = e^{2ix}
(e^{iπ} − 1) / 2i = −2 / 2i = i
**i**`],
  'em-in13': ['subst', `(cos x − sin x) / (cos x + sin x) = f′ / f
ln(cos x + sin x) from 0 to π/4 = ln √2
**½ ln 2**`],
  'em-in14': ['absi', `Zero at 1. 0 to 1: 1/3 − 1 = −2/3: counted 2/3. 1 to 2: 8/3 − 2 + 2/3 = 4/3
2/3 + 4/3 = **2**`],
  'em-in15': ['king', `I + I = ∫ 1 dx from 0 to π/2 = π/2
**π/4**`],
  'em-in-m1': ['powr', `x^{3} + x^{2} from 0 to 1
1 + 1 = **2**`],
  'em-in-m2': ['subst', `u = sin x, from 0 to 1: u^{2} / 2
1 / 2 = **0.5**`],
  'em-in-m3': ['parts', `x · ln x − x from 1 to e
(e − e) − (0 − 1) = **1**`],
  'em-in-m4': ['odd', `x^{3}: 0. x^{2}: 2 · 1/3
**2/3**`],
  'em-in-g1': ['powr', `3t^{2} from 0 to 4
3 · 16 = **48**`],
  'em-in-g2': ['absi', `∫ (x − x^{2}) from 0 to 1
1/2 − 1/3 = **0.17**`],
  'em-in-g3': ['ftc', `e^{x^{2}} · 2x at 1
2 · 2.718 = **5.44**`],
  'em-in-g4': ['absi', `Zero at t = 1: two triangles of 1/2
0.5 + 0.5 = **1**`],
  'em-int-x1': ['absi', `Zeros 1 and 2. F = x^{3}/3 − 3x^{2}/2 + 2x: 0, 5/6, 2/3, 3/2
5/6 + 1/6 + 5/6 = **1.83**`],
  'em-int-x2': ['king', `I + I = ∫ 1 dx from 0 to π/2 = π/2
π / 4 = **0.785**`],
  'em-int-x3': ['parts', `x^{2}/2 · ln x − x^{2}/4 from 1 to e
(e^{2} + 1) / 4 = **2.1**`],
  'em-int-x4': ['impr', `**1/x^{2} from 1**: p = 2 > 1. **1/√x from 0 to 1**: p = 1/2 < 1
**x · e^{−x}**: e^{−x} beats x, the value is 1
1/x from 1 to ∞: p = 1: infinite`],
  'em-int-x5': ['ftc', `F′ = √(9 + x^{2}) · 2x at 4
√25 · 8 = **40**`],
  /* probability */
  'em-ba1': ['lap', `(1,6), (2,5), (3,4), (4,3), (5,2), (6,1): 6 of 36
**1/6**`],
  'em-ba2': ['cond', `0.2 / 0.4 = **0.5**`],
  'em-ba3': ['none', `1 − (1/2)^{4}
**15/16**`],
  'em-ba4': ['lap', `9 red of 24 are left
9 / 24 = **0.375**`],
  'em-ba5': ['lap', `6! / 6^{6} = 720 / 46656
**5/324**`],
  'em-ba6': ['total', `Draw 2: r/(r + b) · (r + 1)/(r + b + 1) + b/(r + b) · r/(r + b + 1)
= r · (r + b + 1) / ((r + b) · (r + b + 1)): the same as draw 1
**r / (r + b)**`],
  'em-ba7': ['lap', `One a_{i} = 1: its random bit turns the sum over or not
**0.5**`],
  'em-ba8': ['lap', `First bit 0: 1 to 7 (7 numbers), first bit 1: 8 to 13 (6)
(7^{2} + 6^{2}) / 13^{2} = 85 / 169 = **0.503**`],
  'em-ba9': ['lap', `Tie 6/36 = 1/6, somebody wins 5/6
1/6 · 1/6 · 5/6 = **0.023**`],
  'em-ba10': ['bay', `Hot in Delhi: 0.2 · 0.4 + 0.5 · 0.1 + 0.3 · 0.01 = 0.133
0.08 / 0.133 = **0.6**`],
  'em-ba11': ['cond', `Both: 1/4 · 1/3 = 1/12. P(Q) = (1/12) / (1/2) = 1/6
Neither: 1 − 1/4 − 1/6 + 1/12 = 2/3
(2/3) / (5/6) = 4/5
**4/5**`],
  'em-ba12': ['total', `1/2 · 0.7 + 1/2 · 0.4 = **0.55**`],
  'em-ba13': ['again', `Y: 1/4, back to the start: 1/4
(1/4) / (1 − 1/4) = **0.33**`],
  'em-ba14': ['lap', `Two points below 24: 6, 6, 6, 4: 4 ways. 6, 6, 5, 5: C(4, 2) = 6
4 + 6 = **10**`],
  'em-ba15': ['lap', `(C(4, 3) · C(6, 1) + C(4, 4)) / C(10, 4) = (24 + 1) / 210
25 / 210 · 100 = **11.9**`],
  'em-ba16': ['orr', `P(A) + P(B) = 1: p · (1 − p) is largest at 1/2
0.5 · 0.5 = **0.25**`],
  'em-ba17': ['total', `6 at once: 1/6. 1: then 5, 6. 2: then 4 to 6. 3: then 3 to 6
1/6 + 1/6 · (2 + 3 + 4) / 6 = 15/36
**5/12**`],
  'em-ba18': ['lap', `Left: HH, HT, TH
**1/3**`],
  'em-ba19': ['lap', `10^{99} = 2^{99} · 5^{99}: 100 · 100 divisors
Both powers 96 to 99: 4 · 4 = 16
16 / 10000: **1/625**`],
  'em-ba20': ['total', `Faulty and right: p · q. Fine and wrong: (1 − p) · (1 − q)
**pq + (1 − p)(1 − q)**`],
  'em-ba21': ['lap', `Ten even numbers, each is first equally often
**1/10**`],
  'em-ba22': ['bay', `P: 1/3 · 2/5 = 4/30. Q: 2/3 · 3/4 = 15/30
4 / (4 + 15)
**4/19**`],
  'em-ba-m1': ['orr', `0.3 + 0.5 − 0.3 · 0.5 = **0.65**`],
  'em-ba-m2': ['orr', `(4 + 13 − 1) / 52 = **0.31**`],
  'em-ba-m3': ['orr', `P(A and B) = 0, but P(A) · P(B) > 0
**They are not independent**`],
  'em-ba-m4': ['lap', `Sum 8: (2,6), (3,5), (4,4), (5,3), (6,2). Both even: 3
3 / 5 = **0.6**`],
  'em-ba-g1': ['bay', `0.01 · 0.9 = 0.009. Healthy: 0.99 · 0.05 = 0.0495
0.009 / 0.0585 = **0.15**`],
  'em-ba-g2': ['bay', `M1: 0.6 · 0.02 = 0.012. M2: 0.4 · 0.05 = 0.02
0.02 / 0.032 = **0.625**`],
  'em-ba-g3': ['lap', `10 · 9 · 8 / 10^{3} = **0.72**`],
  'em-ba-g4': ['again', `Win 1/6, back to the start 5/6 · 5/6 = 25/36
(1/6) / (1 − 25/36) = 6/11 = **0.55**`],
  'em-bay-x1': ['bay', `A 0.3 · 0.02 = 0.006, B 0.5 · 0.03 = 0.015, C 0.2 · 0.05 = 0.01
0.01 / 0.031 = **0.323**`],
  'em-bay-x2': ['bay', `Ill: 0.01 · 0.95^{2} = 0.009025. Healthy: 0.99 · 0.04^{2} = 0.001584
0.009025 / 0.010609 = **0.85**`],
  'em-bay-x3': ['orr cond', `Each 1/2, each pair 1/4: **A, B independent** and **A, C independent**
Both odd: the sum is even: **P(C | A ∩ B) = 0**
All three together: 0 ≠ 1/8: not independent as three`],
  'em-bay-x4': ['cond', `At least 3: 20 + 15 + 6 + 1 = 42. Exactly 4: C(6, 4) = 15
15 / 42 = **0.357**`],
  'em-bay-x5': ['again', `A hits 1/3, both miss 2/3 · 3/4 = 1/2
(1/3) / (1 − 1/2) = **0.667**`],
  /* random variables */
  'em-rv1': ['ev', `(1 + 2 + 3 + 4 + 5 + 6) / 6 = **3.5**`],
  'em-rv2': ['med', `1, 3, 7, 9, 100: **7**`],
  'em-rv3': ['vari', `3^{2} · 4 = **36**`],
  'em-rv4': ['dens', `Cut u below 0.4: piece 1 − u. Above: piece u
∫_{0}^{0.4} (1 − u) du + ∫_{0.4}^{1} u du = 0.32 + 0.42
0.32 + 0.42 = **0.74**`],
  'em-rv5': ['ev', `y ≤ 1, so z = x · y ≤ x in every case
**mean of z ≤ mean of x**`],
  'em-rv6': ['ev', `A first: 0.8 · 10 + 0.8 · 0.5 · 20 = 16
B first: 0.5 · 20 + 0.5 · 0.8 · 10 = 14
**First A, then B: 16 marks**`],
  'em-rv7': ['dens', `∫_{a}^{1} 1/x^{2} dx = 1/a − 1 = 1
a = **0.5**`],
  'em-rv8': ['ev', `3 + 5 + 5 + 3 + 5 + 4 + 3 + 4 + 3 = 35
35 / 9 = **3.9**`],
  'em-rv9': ['uni', `The shorter piece is uniform from 0 to 1/2
(0 + 1/2) / 2 = **0.25**`],
  'em-rv10': ['dens', `F(−1) = P(X ≤ −1) = 0.5, F(1) = 1
**0.5 and 1**`],
  'em-rv11': ['vari', `The variance, a mean of squares
**R ≥ 0**`],
  'em-rv12': ['ev', `2^{i} is the smallest with the chance (1/2)^{i}: it adds 2^{i} · (1/2)^{i} = 1
i = 1 to n: **n**`],
  'em-rv13': ['ev', `1 toss, then each next one fits with 1/2: 2 more on average
1 + 2 = 3: **3**`],
  'em-rv14': ['dens', `**∫ from a to b of f(x) dx**`],
  'em-rv15': ['ev', `One question: 1/4 · 1 − 3/4 · 0.25 = 1/16
150 · 1000 / 16 = **9375**`],
  'em-rv16': ['ev', `All values below 5: the mean would be below 5
**X takes a value ≥ 5 somewhere**`],
  'em-rv17': ['ev', `Each number stands at its place with 1/50
50 · 1/50 = **1**`],
  'em-rv18': ['vari', `**Var(X + Y)** = 6^{2} + 8^{2} = 100, **Var(X − Y)** = 100
Standard deviation of X + Y: √100 = 10, not 14
Standard deviation of 2X: 2 · 6 = **12**`],
  'em-rv-m1': ['ev', `1 · 0.2 + 2 · 0.5 + 3 · 0.3 = **2.1**`],
  'em-rv-m2': ['vari', `E(X^{2}) = 1 · 0.2 + 4 · 0.5 + 9 · 0.3 = 4.9
4.9 − 2.1^{2} = **0.49**`],
  'em-rv-m3': ['med', `1, 4, 6, 10
(4 + 6) / 2 = **5**`],
  'em-rv-m4': ['dens', `Triangle: 2 · 2k / 2 = 2k = 1
k = **0.5**`],
  'em-rv-g1': ['ev', `100 · 0.05 + 500 · 0.01 − 10 = **0**`],
  'em-rv-g2': ['ev', `C(30, 2) = 435 pairs, each with 1/4
435 / 4 = **108.75**`],
  'em-rv-g3': ['vari', `+ 5 changes nothing, · 1.2 stretches
10 · 1.2 = **12**`],
  'em-rv-g4': ['dens', `x^{3} from 0.5 to 1
1 − 0.5^{3} = **0.875**`],
  'em-rv-x1': ['dens', `c · (4 − 8/3) = 1: c = 3/4
3/4 · (0.5^{2} − 0.5^{3} / 3) = **0.156**`],
  'em-rv-x2': ['vari', `2^{2} · 4 + 3^{2} · 9 = **97**`],
  'em-rv-x3': ['ev', `Each new number: chance 6/6, 5/6, … 1/6, waiting 6/6, 6/5, … 6/1
6 · (1 + 1/2 + 1/3 + 1/4 + 1/5 + 1/6) = **14.7**`],
  'em-rv-x4': ['ev vari', `**E[X + Y] = E[X] + E[Y]**, always
Uncorrelated: Cov = 0: **the variances may be added**
E[XY] = E[X] · E[Y] needs Cov = 0. Uncorrelated does not give independent`],
  'em-rv-x5': ['ev', `P(M = m) = (m^{2} − (m − 1)^{2}) / 36 = (2m − 1) / 36
(1 · 1 + 2 · 3 + 3 · 5 + 4 · 7 + 5 · 9 + 6 · 11) / 36 = **4.47**`],
  /* distributions */
  'em-ds1': ['bin', `60 · 1/6 = **10**`],
  'em-ds2': ['poi', `**7**`],
  'em-ds3': ['norm', `(60 − 50) / 5 = 2
Within 2 σ: **95%**`],
  'em-ds4': ['bin', `1000 · 0.4 · 0.6 = 240
√240 = **15.49**`],
  'em-ds5': ['expo', `t = 1/λ: e^{−1} = **0.37**`],
  'em-ds6': ['uni', `36Y^{2} − 36Y − 72 ≥ 0: (Y − 2) · (Y + 1) ≥ 0: Y ≥ 2
(6 − 2) / (6 − 1) = **0.8**`],
  'em-ds7': ['med norm', `X ≤ 0 with 1/2: there Y = 0. Otherwise Y > 0
**0**`],
  'em-ds8': ['poi vari', `E(X^{2}) = 5 + 5^{2} = 30
30 + 4 · 5 + 4 = **54**`],
  'em-ds9': ['poi', `e^{−3} · (1 + 3 + 9/2) = 17/2 · e^{−3}
**17 / (2e³)**`],
  'em-ds10': ['norm', `X: (−1 − 1) / 2 = −1. So 2 must be one σ above −1
2 − (−1) = 3: **3**`],
  'em-ds11': ['bin', `C(2n, n) · (1/2)^{2n}
**C(2n, n) / 4^n**`],
  'em-ds12': ['bin', `C(4, 2) / 2^{4} = 6 / 16
**3/8**`],
  'em-ds13': ['ev uni', `E(x^{2}) = 1/3, E(y^{2}) = 2^{2} / 3 = 4/3
1/3 + 4/3: **5/3**`],
  'em-ds14': ['bin', `1 − p = 2.4 / 4 = 0.6: p = 0.4
4 / 0.4 = **10**`],
  'em-ds15': ['expo', `Standard deviation = mean: **10 minutes**
No memory: **10 more**
e^{−2} = (e^{−1})^{2}: **P(X > 20) = P(X > 10)²**
Median: e^{−t/10} = 1/2: t = 10 · ln 2 = 6.93, not 10`],
  'em-ds16': ['poi', `λ = 2 + 3 = 5
**e^−5**`],
  'em-ds-m1': ['bin', `C(5, 2) / 2^{5} = 10 / 32 = **0.31**`],
  'em-ds-m2': ['uni', `(8 − 2)^{2} / 12 = **3**`],
  'em-ds-m3': ['expo', `λ = 1/2, t = 4
e^{−2} = **0.14**`],
  'em-ds-m4': ['poi', `**Poisson**: both λ`],
  'em-ds-g1': ['poi none', `30 seconds: λ = 2 · 0.5 = 1
1 − e^{−1} = **0.63**`],
  'em-ds-g2': ['norm', `(190 − 170) / 10 = 2 σ. Outside 5%, half of it above
5 / 2 = **2.5**`],
  'em-ds-g3': ['expo', `The 500 hours do not count: t = 1000, λ = 1/1000
e^{−1} = **0.37**`],
  'em-ds-g4': ['bin', `0.9^{10} + 10 · 0.1 · 0.9^{9} = **0.74**`],
  'em-dist-x1': ['poi none', `λ = 3 · 2/3 = 2
1 − e^{−2} · (1 + 2 + 2) = **0.323**`],
  'em-dist-x2': ['bin', `5 · 0.9^{4} · 0.1 + 0.9^{5} = **0.919**`],
  'em-dist-x3': ['expo', `The 4 years do not count: t = 8, mean 8
e^{−1} = **0.368**`],
  'em-dist-x4': ['norm', `σ = √16 = 4: z = (46 − 50) / 4 = −1 and (58 − 50) / 4 = 2
0.9772 − (1 − 0.8413) = **0.819**`],
  'em-dist-x5': ['poi expo bin', `**Poisson + Poisson: λ + μ**
P(min > t) = e^{−λt} · e^{−μt}: **rate λ + μ**
np(1 − p) < np for 0 < p < 1: **variance below the mean**
Exponential: median = ln 2 / λ, mean = 1/λ`],
  /* island exam */
  'em-b1': ['eigp eig2', `λ^{2} + 1: 2, 2, 5
2 · 2 · 5 = **20**`],
  'em-b2': ['solv', `Row 1 + row 3 = 2 · row 2, so 1 + a = 2 · 3
a = **5**`],
  'em-b3': ['small', `e^{x} − 1 − x ≈ x^{2} / 2
**1/2**`],
  'em-b4': ['ext', `f′ = 4x · (x − 2) · (x + 2), f″ = 12x^{2} − 16
0: −16: **maximum**. ±2: 32: **minimum**
f(±2) = 16 − 32 = −16: **the smallest value**`],
  'em-b5': ['absi', `Two triangles: 1 · 1 / 2 + 2 · 2 / 2 = **2.5**`],
  'em-b6': ['bay', `Two heads: 1/3 · 1. Fair: 2/3 · 1/4 = 1/6
(1/3) / (1/3 + 1/6)
**2/3**`],
  'em-b7': ['ev', `One box empty: (2/3)^{3} = 8/27
3 · 8/27 = **0.89**`],
  'em-b8': ['poi', `Half an hour: λ = 4 / 2 = 2
**e^−2**`],
};
module.exports = { rules, how };
