/* Algorithms, the exam way: see dl.cjs for the form */
const rules = {
  /* growth */
  loop: ['Counting a loop', 'i · k or i / k: log_{k} n rounds,   i · i: log log n,   i + k: n / k', 'Loops inside each other: multiply if the inner one does not depend on i, otherwise add up.'],
  grow: ['Order of growth', '1, log n, √n, n, n log n, n^{2}, 2^{n}, n!', 'Any power of log n is slower than any power of n. Powers with n above: take the log of both.'],
  bigo: ['O, Ω, Θ', 'f = O(g): f ≤ c · g.   Ω: ≥.   Θ: both.   o: f / g → 0', 'A constant factor does not count, a constant factor in the exponent does.'],
  geo: ['Geometric sum', '1 + 2 + 4 + … + 2^{k} = 2^{k + 1} − 1', 'The largest term decides the order.'],
  harm: ['Harmonic sum', 'n/1 + n/2 + … + n/n = Θ(n log n)', ''],
  stackm: ['Memory of a recursion', 'deepest number of open calls', ''],
  /* sorting and searching */
  bsearch: ['Binary search', 'at most ⌊log_{2} n⌋ + 1 looks', 'Levels hold 1, 2, 4, 8, … elements.'],
  invs: ['Inversions', 'moves of insertion sort = swaps of bubble sort = inversions', 'Pairs that stand in the wrong order, at most n(n − 1)/2. Insertion sort: Θ(n + d).'],
  sorts: ['The sorts', 'merge and heap: always n log n.   Quick: n log n, worst n^{2}.   Insertion: n to n^{2}.   Selection: n^{2}', 'Stable: insertion, bubble, merge. Extra memory n: merge.'],
  quick: ['Quicksort', 'a part with m elements: m − 1 comparisons', 'Worst: n(n − 1)/2, if the pivot is always at an end.'],
  merg: ['Merging', 'lists of m and n: at most m + n − 1 comparisons', 'Merge sort: T(n) = T(⌊n/2⌋) + T(⌈n/2⌉) + n − 1.'],
  lower: ['Lower limit for comparisons', '⌈log_{2} (number of possible orders)⌉', 'All orders of n things: n!.'],
  minmax: ['Smallest and largest', 'both: ⌈3n/2⌉ − 2.   Largest and second: n + ⌈log_{2} n⌉ − 2', ''],
  radix: ['Radix sort', 'd digits in base b: d · (n + b)', 'Numbers below n^{2} in base n: 2 digits, so Θ(n).'],
  /* hashing */
  probe: ['Probing', 'linear: h, h + 1, h + 2, …   quadratic: h, h + 1, h + 4, h + 9, …   all mod m', 'A search stops at an empty slot or after the key.'],
  dhash: ['Double hashing', 'slot i = (h1 + i · h2) mod m', ''],
  load: ['Load factor', 'α = keys / slots', 'Chaining: a failed search reads α keys. Open addressing: 1 / (1 − α) slots, and α ≤ 1.'],
  order: ['Which order of insertion?', 'a key that is not at home: all slots between home and its place were full before', ''],
  delm: ['Deleting', 'mark the slot, never make it empty', 'A search walks past a mark, an insertion may use it.'],
  hexp: ['Expected number of slots', 'slots · P(one slot has the property)', 'Each key hits a given slot with 1/m.'],
  /* recurrences */
  master: ['Master theorem for T(n) = a · T(n/b) + f(n)', 'compare f with n^{log_{b} a}: the larger one wins,   equal: · log n', 'f = that · log^{k} n: one log more.'],
  tree: ['Parts of different size', 'parts together < n: Θ(n).   Parts together = n: Θ(n log n)', 'If each level costs c · n with n work on top.'],
  unroll: ['Write it out', 'T(1), T(2), T(4), … one after the other', 'T(n − 1) + f(n): the sum of all f.'],
  subm: ['Roots', 'set m = log n', 'T(√n) becomes S(m/2).'],
  /* greedy */
  inter: ['Most jobs in one room', 'sort by end, take every one that fits', 'Rooms needed = most jobs at the same moment. End = start does not clash.'],
  ratio: ['Cut knapsack', 'best value per weight first, cut the last one', 'Without cutting: try the sets (or a table). Greedy may fail.'],
  huff: ['Huffman', 'join the two smallest again and again', 'All bits = sum of the joins. Average = sum for frequencies that add up to 1.'],
  dead: ['Jobs with deadlines', 'best pay first, each on its latest free day', ''],
  merge2: ['Merging files two at a time', 'always the two shortest', 'With p + q − 1 comparisons: sum of the joins − number of joins.'],
  coins: ['Greedy with coins', 'safe if each coin divides the next one', 'Otherwise look for an amount that is better with two equal coins.'],
  prefix: ['Prefix code', 'no code is the beginning of another one', ''],
  /* dynamic programming */
  stairs: ['Counting ways', 'ways(n) = sum of the ways to all places just before it', 'Grid with a right and b up steps: C(a + b, a).'],
  lcs: ['Longest common subsequence', 'equal letters: diagonal + 1,   different: max(above, left)', ''],
  chain: ['Matrix chain', 'm(i, j) = min over k of m(i, k) + m(k + 1, j) + p_{i−1} · p_{k} · p_{j}', '(p × q) · (q × r) costs p · q · r.'],
  knap: ['0/1 knapsack', 'K(i, w) = max(K(i − 1, w), v_{i} + K(i − 1, w − w_{i}))', 'Time and boxes n · W. One row is enough if you go from large w to small.'],
  noadj: ['No two neighbours', 'S(i) = max(S(i − 1), S(i − 2) + a_{i})', ''],
  dpgen: ['Dynamic programming', 'best = min or max over the last decision', 'Subset sums: a total j works if j or j − v worked before.'],
  obst: ['Best search tree', 'C(i, j) = sum of the frequencies i to j + min over the root of C(left) + C(right)', ''],
  /* walks through graphs */
  bfs: ['BFS', 'queue: level after level', 'First seen, first served. Without weights it finds the shortest ways. Θ(V + E).'],
  dfs: ['DFS', 'stack: always deeper if a neighbour is new', 'Back edge = cycle. Undirected: only tree and back edges. Θ(V + E).'],
  edges: ['Kinds of edges u → v in DFS', 'v new: tree.   v open: back.   v finished, below u: forward.   Otherwise: cross', ''],
  topo: ['Topological orders', 'fixed places first, then count, free ones last', 'A free thing among n others has n + 1 gaps. Terms needed = longest chain.'],
  scc: ['Strong components', 'groups in which everybody reaches everybody', 'Shrink them to points. Edges to add: max(sources, sinks).'],
  cutv: ['Bridges and cut vertices', 'bridge: lies on no cycle.   Cut vertex: the rest falls apart', ''],
  /* spanning trees */
  krus: ['Kruskal', 'edges from light to heavy, skip those that close a circle', 'V − 1 edges. Time O(E log E).'],
  prim: ['Prim', 'the lightest edge that leads out of the tree so far', ''],
  cutr: ['Two rules for the MST', 'lightest edge across a cut: in.   Heaviest edge of a circle: out', 'Edge (u, v) is in some MST exactly if no path u to v has only lighter edges.'],
  mstn: ['How many MSTs?', 'weight by weight: count the choices among equal edges, then multiply', ''],
  shift: ['All weights + c', 'MST: the same tree, + (V − 1) · c.   Shortest paths may change', 'All weights · c: nothing changes. Paths with more edges get + c more often.'],
  /* shortest paths */
  dijk: ['Dijkstra', 'lock the nearest town, then relax its roads', 'd(v) = min(d(v), d(u) + w). Not with negative roads. Heap: (V + E) log V.'],
  bell: ['Bellman–Ford', 'V − 1 rounds over all edges', 'Time V · E. After k rounds all ways with at most k edges are right. Negative edges are allowed.'],
  floyd: ['Floyd–Warshall', 'd(i, j) = min(d(i, j), d(i, k) + d(k, j))', 'k is the outer loop. Time V^{3}.'],
  dag: ['Shortest ways without cycles', 'relax in topological order, once', 'Θ(V + E), negative weights allowed.'],
  cntp: ['Number of shortest ways', 'add the numbers of all towns before it that lie on a shortest way', ''],
};
const how = {
  /* growth */
  'al-as1': ['loop', `i = 1, 2, 4, …: log_{2} n rounds
**Θ(log n)**`],
  'al-as2': ['loop', `100, 50, 25, 12, 6, 3, 1
**6** rounds`],
  'al-as3': ['loop geo', `Inner loop 1 + 2 + 4 + … + n < 2n
**Θ(n)**`],
  'al-as4': ['bigo', `n^{2} ≤ n^{3}: **n² = O(n³)**
2^{n + 1} = 2 · 2^{n}: **2^(n+1) = O(2^n)**
2^{2n} = 2^{n} · 2^{n}: the factor is not constant`],
  'al-as5': ['loop harm', `⌈12 / i⌉ for i = 1 to 12
12 + 6 + 4 + 3 + 3 + 2 + 2 + 2 + 2 + 2 + 2 + 1 = **41**`],
  'al-as6': ['grow', `Logs: f₁: n, f₂: (log n)^{2}, f₃: √n · log n
**f₂, f₃, f₁**`],
  'al-as7': ['loop', `The value, not the time: n/2 rounds · log n rounds · n/2 each
**Θ(n² log n)**`],
  'al-as-m1': ['loop', `100, 33, 11, 3, 1, then 0
**5** rounds`],
  'al-as-m2': ['bigo', `n / (n log n) → 0: **n = o(n log n)**
Logs differ by a factor: **log₂ n = Θ(log₁₀ n)**
log(n!) = Θ(n log n), and n^{2} / n^{2} = 1 does not go to 0`],
  'al-as-m3': ['loop', `⌊√i⌋ rounds: 1–3: 1, 4–8: 2, 9–15: 3, 16: 4
3 · 1 + 5 · 2 + 7 · 3 + 4 = **38**`],
  'al-as-m4': ['stackm', `n + 1 calls wait for each other
**Θ(n)**`],
  'al-as-g1': ['grow', `100 · n · log_{2} n < n^{2}: 100 · log_{2} n < n
512: 900 > 512. 1024: 1000 < 1024
n = **1024**`],
  'al-as-g2': ['loop', `2, 4, 16, 256, then 65536 is not below n
**4** rounds`],
  'al-as-g3': ['grow', `log f = log log n · log n, log g = log n · log log n
**Neither: f and g are the same function**`],
  'al-as-g4': ['grow', `n doubled: time · 4 = 2^{2}
**Θ(n²)**`],
  'algo-asym-x1': ['grow bigo', `(log n)^{2} against √n: **n^{log n} = O(2^{√n})**
log n · log log n against 2 · log n: the first is larger
2^{2n} = (2^{n})^{2}: no
**log(n!) = Θ(n log n)**`],
  'algo-asym-x2': ['loop geo', `k: 1000, 333, 111, 37, 12, 4, 1: 7 rounds
i and j: 1 + 2 + 4 + … + 512 = 1023
1023 · 7 = **7161**`],
  'algo-asym-x3': ['bigo', `max ≤ f + g ≤ 2 · max: **f + g = Θ(max(f, g))**
f ≤ c · g: log f ≤ log c + log g: **log f = O(log g)**, because g ≥ 2
In the exponent a constant factor does count`],
  'algo-asym-x4': ['harm loop', `P: n/1 + n/2 + … + n/n
Q: i · i: log log n rounds, each with log n
**P: Θ(n log n), Q: Θ(log n · log log n)**`],
  'algo-asym-x5': ['geo', `Copies at the sizes 1, 2, 4, …, 64: 127
100 + 127 = **227**`],
  'algo-asym-x6': ['bigo', `W is the largest: an upper limit for W holds **for every input**
A lower limit for W holds for **at least one input**
B is the smallest: a lower limit for B holds **for every input**
Mean ≤ worst: **A(n) = O(W(n))**`],
  /* sorting */
  'al-so1': ['bsearch', `⌊log_{2} 1000⌋ + 1 = **10**`],
  'al-so2': ['sorts', `No inversions: Θ(n + 0)
**Insertion sort**`],
  'al-so3': ['invs', `5: 4 smaller behind it, 4: 2
4 + 2 = **6**`],
  'al-so4': ['sorts', `**Merge sort** and **insertion sort**. Heap and quick jump over equal ones`],
  'al-so5': ['quick', `10 · 9 / 2 = **45**`],
  'al-so6': ['sorts', `**Θ(n²), Θ(n log n), Θ(n²)**`],
  'al-so7': ['minmax', `3 · 100 / 2 − 2 = **148**`],
  'al-so-m1': ['invs', `6: 4, 2: 1, 5: 2
4 + 1 + 2 = **7**`],
  'al-so-m2': ['merg', `1 + 1: 4 times 1. 2 + 2: 2 times 3. 4 + 4: 7
4 · 1 + 2 · 3 + 7 = **17**`],
  'al-so-m3': ['radix', `d = 2, b = n: 2 · (n + n)
**Radix sort, using base n**`],
  'al-so-m4': ['sorts', `1 ↔ 5: 1, 4, 3, 2, 5. 2 ↔ 4: 1, 2, 3, 4, 5
**2** swaps`],
  'al-so-g1': ['bsearch', `⌊log_{2} 1023⌋ + 1 = 9 + 1 = **10**`],
  'al-so-g2': ['sorts', `Equal account numbers must keep their order: stable
**Merge sort**`],
  'al-so-g3': ['quick', `5 papers: 4. Then {1, 2}: 1 and {4, 5}: 1
4 + 1 + 1 = **6**`],
  'al-so-g4': ['lower', `5! = 120, and 2^{6} = 64 < 120 ≤ 2^{7}
⌈log_{2} 120⌉ = **7**`],
  'algo-sort-x1': ['quick', `8 elements, pivot 4: 7. Result 1, 3, 2 | 4 | 5, 8, 7, 6
1, 3, 2: 2. 5, 8, 7, 6, pivot 6: 3. 7, 8: 1
7 + 2 + 3 + 1 = **13**`],
  'algo-sort-x2': ['invs', `Only numbers less than 2k apart can be in the wrong order: **inversions O(nk)**
So **insertion sort O(nk)**
The smallest is among the first k + 1: **heap of k + 1: O(n log k)**
Selection sort always needs n^{2}`],
  'algo-sort-x3': ['merg', `T(2) = 1, T(3) = 3, T(4) = 5
T(6) = 3 + 3 + 5 = 11, T(7) = 3 + 5 + 6 = 14
T(13) = 11 + 14 + 12 = **37**`],
  'algo-sort-x4': ['sorts', `**Bubble, 2 passes**: 8 and 9 at the end. **Selection, 2 passes**: 1 and 2 in front
**Insertion, 2 steps**: the first three are sorted, the rest is untouched
Quicksort, pivot 4: swaps 7 ↔ 3, 7 ↔ 1, 9 ↔ 2, 7 ↔ 4: 3, 1, 2, 4, 8, 9, 6, 7`],
  'algo-sort-x5': ['lower', `12! / 6^{4} = 369600 possible orders
2^{18} = 262144 < 369600 ≤ 2^{19}: **19**`],
  'algo-sort-x6': ['bsearch', `Levels: 1, 2, 4 and the last 5
(1 · 1 + 2 · 2 + 4 · 3 + 5 · 4) / 12 = 37 / 12 = **3.08**`],
  /* hashing */
  'al-ha1': ['probe', `75 − 6 · 11 = **9**`],
  'al-ha2': ['load', `200 / 40 = **5**`],
  'al-ha3': ['probe', `14: 5. 23: 5, 6. 5: 5, 6, 7. 32: 5 … 8
15: 6, 7, 8, 0: slot **0**`],
  'al-ha4': ['probe', `5: 5. 15: 6. 25: 5, 6, 9
35: 5, 6, 9 are full, 5 + 9 = 14: slot **4**`],
  'al-ha5': ['load delm', `**Chaining: α may be above 1**, **open addressing: never**
All keys in one chain: **Θ(n)**
An empty slot would stop later searches too early`],
  'al-ha6': ['order', `52 (home 2) stands in 5: 42, 23, 34 came before. 33 (home 3) stands in 7: all came before
**46, 34, 42, 23, 52, 33**`],
  'al-ha7': ['hexp', `Each key must go to one of the other 97 slots
**(97 × 97 × 97) / 100³**`],
  'al-ha-m1': ['load', `Rest 3: 10, 17, 24, 3, 31. Rest 4: 11
**5**`],
  'al-ha-m2': ['dhash', `14: 3. 25: 3, then 3 + 5 = 8
102: 3, 8, then 3 + 2 · 5 = 13: slot **2**`],
  'al-ha-m3': ['load', `1 / (1 − 0.8) = **5**`],
  'al-ha-m4': ['load probe', `**Chaining: α above 1**
Linear probing builds long runs: **primary clustering**`],
  'al-ha-g1': ['probe', `26: 0, 39: 1, 13: 2, 40: 3, 14: 4
52: 0, 1, 2, 3, 4 are full, 5 is empty: **6** slots`],
  'al-ha-g2': ['load', `k mod 100 sees only the last two digits
**Use a prime table size that is not close to a power of 10**`],
  'al-ha-g3': ['load', `2000 / 500 = **4**`],
  'al-ha-g4': ['delm probe', `31: 1, 41: 2, 51: 3. 41 becomes a mark
61: slot 1 is full, slot 2 is marked and may be used: **2**`],
  'algo-hash-x1': ['dhash', `27: 5. 18: 7. 29: 7, 6. 28: 6, 4. 39: 6, 5, 4, 3. 13: 2. 16: 5, 1
1 + 1 + 2 + 2 + 4 + 1 + 2 = **13**`],
  'algo-hash-x2': ['order', `41 in 2: after 31. 52 in 3: after 41. 24 in 6: after 14 and 25. 35 in 7: after 25 and 24
**31, 41, 52, 14, 25, 24, 35** and **14, 25, 24, 31, 41, 35, 52** keep all that`],
  'algo-hash-x3': ['hexp', `One slot with exactly one key: 10 · 1/20 · (19/20)^{9} = 0.315
20 · 0.315 = **6.3**`],
  'algo-hash-x4': ['delm probe', `10: 3, 17: 4, 24: 5, 5: 6, 12: 0. Then slot 4 is marked
24: 3, 4, 5: **3 slots**. 3: first usable place: **slot 4**
Empty slot 4: the search for 24 would stop there: **it would fail**
19: 5, 6, 0, 1: 4 slots`],
  'algo-hash-x5': ['probe', `i^{2} mod 11: 0, 1, 4, 9, 5, 3, then the same again
(11 + 1) / 2 = **6**`],
  'algo-hash-x6': ['load', `**Open addressing: α ≤ 1**. **Chaining: α may be above 1**
1 + α + α^{2} + … = **1 / (1 − α)**
Primary clustering belongs to linear probing`],
  /* recurrences */
  'al-dc1': ['master', `a = 1, b = 2: n^{0} = 1 = f: equal
**Θ(log n)**`],
  'al-dc2': ['unroll', `T(2) = 4, T(4) = 12
T(8) = 2 · 12 + 8 = **32**`],
  'al-dc3': ['master', `n^{log_{2} 4} = n^{2} = f: equal
**Θ(n² log n)**`],
  'al-dc4': ['subm master', `S(m) = 2 · S(m/2) + m = Θ(m log m), m = log n
**Θ(log n × log log n)**`],
  'al-dc5': ['merg', `5 + 7 − 1 = **11**`],
  'al-dc6': ['master tree', `**2T(n/2) + n**: equal. **T(n/3) + T(2n/3) + n**: parts together n
**T(n − 1) + log n** = log(n!)
4T(n/2) + n: n^{2} wins`],
  'al-dc7': ['tree', `1/2 + 2/5 = 9/10 < 1
**T(n) = Θ(n)**`],
  'al-dc-m1': ['master', `n^{log_{2} 7} = n^{2.81} against n^{2}
**Θ(n^(log₂ 7))**`],
  'al-dc-m2': ['unroll', `n + (n − 1) + … + 1 = n(n + 1)/2
**Θ(n²)**`],
  'al-dc-m3': ['unroll', `T(3) = 4, T(9) = 13
T(27) = 3 · 13 + 1 = **40**`],
  'al-dc-m4': ['master', `n^{log_{2} 2} = n, and f = n · log n: one log more
**Θ(n log² n)**`],
  'al-dc-g1': ['master', `81, 27, 9, 3, 1
log_{3} 81 = **4**`],
  'al-dc-g2': ['master', `T(n) = 3T(n/2) + n: n^{1.58} against n
**Θ(n^(log₂ 3))**`],
  'al-dc-g3': ['minmax', `T(4) = 4, T(8) = 10, T(16) = 22
3 · 16 / 2 − 2 = **22**`],
  'al-dc-g4': ['invs', `Smaller ones behind each: 4: 3, 8: 6, 2: 1, 6: 3, 1: 0, 7: 2, 3: 0
3 + 6 + 1 + 3 + 2 = **15**`],
  'algo-dc-x1': ['master tree subm', `2T(n/2) + n log n = Θ(n · log^{2} n): the given one is too small
**T(n/2) + T(n/4) + n**: 3/4 < 1: Θ(n)
**√n · T(√n) + n**: n on each of log log n levels
**4T(n/2) + n^{2}**: equal: Θ(n^{2} log n)`],
  'algo-dc-x2': ['unroll', `T(2) = 5, T(4) = 19, T(8) = 65
T(16) = 3 · 65 + 16 = **211**`],
  'algo-dc-x3': ['unroll', `C(3) = 3, C(5) = 6, C(6) = 8, C(11) = 6 + 8 + 2 = 16
C(22) = 16 + 16 + 2 = **34**`],
  'algo-dc-x4': ['master', `log_{3} k < log_{2} 7 = 2.807
k < 3^{2.807} = 21.85: **21**`],
  'algo-dc-x5': ['invs', `Larger left, smaller right: 8: 4 (7, 2, 5, 4), 3: 1 (2), 6: 3 (2, 5, 4), 1: 0
4 + 1 + 3 = **8**`],
  'algo-dc-x6': ['tree', `**g = 5**: 1/5 + 7/10 = 9/10 < 1: Θ(n). **g = 7**: 1/7 + 5/7 = 6/7 < 1: Θ(n)
g = 3: 1/3 + 2/3 = 1: n log n
Random pivot: worst case n^{2}`],
  /* greedy */
  'al-gr1': ['inter', `**The one that finishes first**`],
  'al-gr2': ['ratio', `Per kg: 10, 8, 5. 5 kg of the first, 5 kg of the second
50 + 5 · 8 = **90**`],
  'al-gr3': ['huff', `2 + 3 = 5, 5 + 5 = 10, 10 + 10 = 20
5 + 10 + 20 = **35**`],
  'al-gr4': ['inter', `(1, 3), (4, 7), (8, 10), (11, 14)
**4**`],
  'al-gr5': ['ratio', `**Fractional knapsack**, **minimum spanning tree**, **Huffman coding**
0/1 knapsack needs a table`],
  'al-gr6': ['huff', `0.08 + 0.17 = 0.25, 0.19 + 0.22 = 0.41, 0.25 + 0.34 = 0.59, then 1
0.25 + 0.41 + 0.59 + 1 = 2.25
100 · 2.25 = **225**`],
  'al-gr7': ['ratio', `Greedy: (2, 24), (4, 20): 44. Best: (10, 60): 60
60 − 44 = **16**`],
  'al-gr8': ['dead', `20 on day 2, 15 on day 1, 10 has no day, 5 on day 3
20 + 15 + 5 = **40**`],
  'al-gr9': ['merge2', `44, 65, 94, 159: sum 20 + 24 = 44, 30 + 35 = 65, 44 + 50 = 94, 65 + 94 = 159
44 + 65 + 94 + 159 − 4 = **358**`],
  'al-gr10': ['prefix', `0 begins 01, 1 begins 10, 0 begins 00
**{0, 10, 110, 111}**`],
  'al-gr-m1': ['coins', `10 + 1 + 1 + 1 + 1: **5** coins (7 + 7 would be 2)`],
  'al-gr-m2': ['inter', `Between 3 and 4 run (1, 4), (2, 5), (3, 6)
**3**`],
  'al-gr-m3': ['huff', `Each join takes the old tree and one new letter: 2, 4, 7, 12, 20, 33
6 joins: **6** bits`],
  'al-gr-m4': ['inter', `Shortest first: 2, 3, 6, 8: ends 2, 5, 11, 19
2 + 5 + 11 + 19 = **37**`],
  'al-gr-g1': ['ratio', `Per tonne: petrol 8, diesel 6, oil 5, kerosene 3
48 + 60 + 4 · 5 = **128**`],
  'al-gr-g2': ['dead', `100 on day 2, 27 on day 1, 15 on day 3
100 + 27 + 15 = **142**`],
  'al-gr-g3': ['inter', `Shortest: (4, 7) blocks both. By end: (1, 5), (6, 10)
**1 by the rule, 2 at best**`],
  'al-gr-g4': ['merge2', `30, 60, 100
30 + 60 + 100 = **190**`],
  'algo-greedy-x1': ['huff', `8 + 9 = 17, 12 + 14 = 26, 17 + 17 = 34, 26 + 34 = 60, 60 + 40 = 100
17 + 26 + 34 + 60 + 100 = 237
237 / 100 = **2.37**`],
  'algo-greedy-x2': ['dead', `J2 100: day 1. J1 60: day 2. J6 45: day 4. J4 40: no day. J7 30: day 3
100 + 60 + 45 + 30 = **235**`],
  'algo-greedy-x3': ['coins', `**{1, 3, 9, 27}**: each divides the next
**{1, 5, 10, 25}**: 20 = 10 + 10 and 30 = 25 + 5 work
{1, 6, 10}: 12 = 6 + 6. {1, 4, 6, 9}: 8 = 4 + 4`],
  'algo-greedy-x4': ['ratio', `F: 60 + 110 + 13/18 · 72 = 222
Z: 72 + 110 = 182 (18 + 25 = 43 kg)
222 − 182 = **40**`],
  'algo-greedy-x5': ['merge2', `10 + 20 = 30, 25 + 30 = 55, 30 + 50 = 80, 55 + 80 = 135
30 + 55 + 80 + 135 − 4 = **296**`],
  'algo-greedy-x6': ['huff', `**The two rarest are siblings on the lowest level**
**Above 2/5: a code of 1 bit**. **All below 1/3: no code of 1 bit**
Each join adds one letter only: **n − 1 bits**`],
  /* dynamic programming */
  'al-dp1': ['stairs', `1, 1, 2, 3, 5, 8, 13
5 + 8 = **13**`],
  'al-dp2': ['dpgen', `10 = 5 + 5: **2** (greedy takes 8 + 1 + 1)`],
  'al-dp3': ['lcs', `Fill the table, rows RACECAR, columns CARRACE
R A C E stands in both words in this order, and nothing longer does
**4**`],
  'al-dp4': ['knap', `3 + 4: 7 kg, 80. 3 + 5: 8 kg, 90. 4 + 5: too heavy
30 + 60 = **90**`],
  'al-dp5': ['knap', `n rows, W columns
**Θ(nW)**`],
  'al-dp6': ['lcs', `x = 4, and there are y = 3 words: qprr, pqrr, qpqr
4 + 10 · 3 = **34**`],
  'al-dp7': ['chain', `A₂A₃: 5 · 20 · 10 = 1000. Times A₄: 5 · 10 · 5 = 250. A₁ times it: 10 · 5 · 5 = 250
1000 + 250 + 250 = **1500**`],
  'al-dp-m1': ['stairs', `4 right, 3 up
C(7, 3) = **35**`],
  'al-dp-m2': ['dpgen', `3, 5, 7, 8, 9, 10, 12, 14, 15, 16, 17, 19, 21, 24
**14**`],
  'al-dp-m3': ['chain', `(AB)C: 10 · 30 · 5 + 10 · 5 · 60 = 4500. A(BC): 27000
**4500**`],
  'al-dp-m4': ['dpgen', `**Longest common subsequence**: a table over two words
**Floyd–Warshall**: a table for each k`],
  'al-dp-g1': ['dpgen', `r(1) = 1, r(2) = 5, r(3) = 8
r(4) = max(9, 1 + 8, 5 + 5) = **10**`],
  'al-dp-g2': ['lcs', `Fill the table, for example C, G, C
**3**`],
  'al-dp-g3': ['noadj', `6, 7, 7, 37, 37, 39, 41
37 + 4 = **41**`],
  'al-dp-g4': ['knap', `Stove + kit: 7 kg, 90. Rope + kit: 9 kg, 80. Stove + rope: 10 kg, 70
40 + 50 = **90**`],
  'algo-dp-x1': ['lcs', `The last box of the table: x = 3
Go back every way that keeps the 3: ABA, BAB, BCB: y = 3
10 · 3 + 3 = **33**`],
  'algo-dp-x2': ['chain', `m(2, 3) = 2000, then times A_{4}: 5 · 10 · 25 = 1250, then A_{1}: 20 · 5 · 25 = 2500
2000 + 1250 + 2500 = **5750**`],
  'algo-dp-x3': ['dpgen', `Without v_{i}: M(i − 1, j). With it: one more, the rest from i − 1: 1 + M(i − 1, j − v_{i})
**M(i, j) = min( M(i − 1, j), 1 + M(i − 1, j − v_i) )**`],
  'algo-dp-x4': ['noadj', `7, 7, 16, 19, 20, 25, 30, 30
**30**`],
  'algo-dp-x5': ['knap', `P goes down: smaller w are still old: **each item at most once**
Q goes up: smaller w are already new: **any number of times**
One row: **Θ(W) memory**
Time n · W grows with the value of W, not with its length: not polynomial`],
  'algo-dp-x6': ['obst', `Pairs: C(1, 2) = 6 + 1 = 7, C(2, 3) = 4 + 1 = 5, C(3, 4) = 9 + 3 = 12
C(1, 3) = 9 + min(5, 5 + 3, 7) = 14, C(2, 4) = 10 + min(12, 1 + 6, 5) = 15
C(1, 4) = 15 + min(15, 5 + 12, 7 + 6, 14) = **28**`],
  /* walks */
  'al-tr1': ['bfs', `**A queue**`],
  'al-tr2': ['dfs', `**Θ(V + E)**`],
  'al-tr3': ['topo', `A first, B and C in any order, D: 2. E into 4 gaps
2 · 4 = **8**`],
  'al-tr4': ['dfs', `From B the new neighbour D must come next
**A, B, C, D, E**`],
  'al-tr5': ['dfs', `15 − (10 − 1) = **6**`],
  'al-tr6': ['dfs bfs', `**Cycle exactly if there is a back edge**
**Undirected: no cross edges**
**A DAG has a vertex without an incoming edge**
BFS counts edges, not weights`],
  'al-tr7': ['bfs', `1 + 2 + 4 + 8 + 16 = **31**`],
  'al-tr-m1': ['bfs', `{1, 2, 3}, {4, 5}, {6, 7, 8}, {9}, {10}
**5**`],
  'al-tr-m2': ['bfs', `Two colours work exactly without an odd circle
**A circle of 5 vertices**`],
  'al-tr-m3': ['scc', `{A, B, C}, {D, E}, {F}
**3**`],
  'al-tr-m4': ['edges', `A, B, D, then C. D is finished and not below C
**A cross edge**`],
  'al-tr-g1': ['topo', `Longest chain: B, E, D, F
**4** terms`],
  'al-tr-g2': ['bfs', `Level 1: Ben, Chen. Level 2: Dev, Eli, Fay
**3**`],
  'al-tr-g3': ['cutv', `C, D and F hold parts together
**3**`],
  'al-tr-g4': ['topo', `P, Q in any order, R, S: 2. T into 5 gaps
2 · 5 = **10**`],
  'algo-trav-x1': ['bfs', `b first: b hands out d, e before c hands out f: **a, b, c, e, d, f, g, h**
c first: e, f before d: **a, c, b, e, f, d, g, h**`],
  'algo-trav-x2': ['topo', `F last, E last among A to E. B first: 3 orders, A first: 2 orders: 5
G into 6 gaps: 5 · 6 = **30**`],
  'algo-trav-x3': ['edges', `Run: A, B, C, E, F, then D
**B → E**: E is finished and below B: forward
**D → F**: F is finished in another branch: cross
**C → A**: A is open: the only back edge. D → E is a cross edge, too`],
  'algo-trav-x4': ['scc', `{A, B, C}, {D, E, F}, {G, H}, {I}
Sources: {G, H}, {I}. Sink: {D, E, F}
max(2, 1) = **2**`],
  'algo-trav-x5': ['dfs bfs', `All four are right: **no cross edges in undirected DFS**, **cycle = back edge**, **BFS levels differ by at most 1**, **O(V + E)**`],
  'algo-trav-x6': ['cutv', `On no cycle: cd, dg, gh: **three bridges**
Without c, d or g it falls apart: **three articulation points** (h is an end, not one)
ah closes a circle through all three: **no bridge left**`],
  /* spanning trees */
  'al-ms1': ['krus', `25 − 1 = **24**`],
  'al-ms2': ['krus', `BD 1, AC 2, CB 3, DE 4
1 + 2 + 3 + 4 = **10**`],
  'al-ms3': ['mstn', `AB is in. Two of the three edges with 2: C(3, 2) = **3**`],
  'al-ms4': ['cutr', `**The lightest edge is in**. All different: **exactly one MST**
The heaviest may be a bridge, and single ways may be long`],
  'al-ms5': ['prim', `From A: AB 3. From {A, B}: BC 4. From {A, B, C}: CD 2
**AB, BC, CD**`],
  'al-ms6': ['shift', `500 + 99 · 5 = **995**`],
  'al-ms7': ['cutr', `1 and 2 are always in. 3 may close a triangle, then 4 is needed
1 + 2 + 4 = **7**`],
  'al-ms-m1': ['krus', `AB, BC in, AC out, CD in, BD out, DE in: 4 edges for 5 dots
**6** looked at`],
  'al-ms-m2': ['krus', `Sorting decides: **O(E log E)**`],
  'al-ms-m3': ['krus', `Vertex 1 to all others: 3 + 4 + 5 + 6 = **18**`],
  'al-ms-m4': ['cutr', `**Strictly heaviest in a circle: in no MST**
**Lighter than all others: in every MST**
Equal weights: **Prim and Kruskal may differ**`],
  'al-ms-g1': ['krus', `BC 2, AC 3, (AB out), BD 5, DE 6
2 + 3 + 5 + 6 = **16**`],
  'al-ms-g2': ['cutr', `The closed road leaves two parts: a cut
**Remove the road, and add the cheapest road that joins the two pieces**`],
  'al-ms-g3': ['cutr', `Circle 4, 9, 6, 3: the 9 goes
40 − 9 + 3 = **34**`],
  'al-ms-g4': ['mstn', `Three of the four sides: C(4, 3) = **4**`],
  'algo-mst-x1': ['krus', `Points 1, 4, 9, …, 64 on a line: join neighbours
64 − 1 = **63**`],
  'algo-mst-x2': ['cutr shift', `Two edges close no circle: **the second lightest is in**
The order of the weights stays: **+ 10 changes nothing**
The third one may close a triangle`],
  'algo-mst-x3': ['mstn', `2: ab. 3: ac or bc: 2 choices. 4: cd. 5: ef (bd closes a circle). 6: ce or de: 2 choices
2 · 2 = **4**`],
  'algo-mst-x4': ['prim', `ab 2, then ac or bc 3, cd 4, ce or de 6, ef 5
**ab, bc, cd, de, ef** and **ab, ac, cd, ce, ef**`],
  'algo-mst-x5': ['cutr', `The other way a – b – c has the largest edge 5
ac is in some MST as long as x ≤ 5: **5**`],
  'algo-mst-x6': ['cutr', `Circle 5, 17, 23, 9 and the new 11: the 23 goes
99 − 23 + 11 = **87**`],
  /* shortest paths */
  'al-sp1': ['bfs', `Fewest edges = shortest
**BFS**`],
  'al-sp2': ['dijk', `A–C 2, C–B 1, B–D 5, D–F 6
2 + 1 + 5 + 6 = **14**`],
  'al-sp3': ['dijk', `**Θ((V + E) log V)**`],
  'al-sp4': ['bell', `8 − 1 = **7**`],
  'al-sp5': ['shift bell', `**Bellman–Ford: fine without a negative cycle**
**Doubling changes nothing**, + 3 may
**Dijkstra can fail with negative edges**`],
  'al-sp6': ['bell', `V · E = n · n(n − 1)/2
**Θ(n³)**`],
  'al-sp7': ['shift', `Every tree has V − 1 edges, paths have different numbers
**P only**`],
  'al-sp-m1': ['floyd', `min(10, 2 + 3) = **5**`],
  'al-sp-m2': ['dag', `A 2, B min(6, 2 − 3) = −1, C min(2 + 4, −1 + 1) = 0
T = min(0 + 2, −1 + 7) = **2**`],
  'al-sp-m3': ['dijk', `**When some edge has a negative weight**`],
  'al-sp-m4': ['dijk', `C 1, B 1 + 2 = 3, D 3 + 5 = 8
E = 8 + 3 = **11**`],
  'al-sp-g1': ['floyd', `50^{3} = **125000**`],
  'al-sp-g2': ['bell', `Negative edges, no negative loop
**Bellman–Ford**`],
  'al-sp-g3': ['shift', `17 · 2 = **34**`],
  'al-sp-g4': ['dijk', `Start with A and E at 0: B 3, D 5, C min(3 + 4, 5 + 2) = 7, F 7
**7**`],
  'algo-sp-x1': ['dijk', `Locked: A 3, B 5. Then B → A would give 5 − 4 = 1: too late
Computed: A 3, C 7, D 8. True: A 1, C 5, D 6
**A, C, D**`],
  'algo-sp-x2': ['bell', `Pass 1: A 4, C 9, D 11. Pass 2: D 8, B 6, E 13. Pass 3: E 8 + 2 = 10
Pass 4: no change: **4**`],
  'algo-sp-x3': ['floyd', `k = 1: (2,4) 16, (3,2) 7, (4,2) 8. k = 2: (1,3) 5, (4,3) 9
k = 3: (1,4) min(9, 5 + 2) = 7, (2,1) min(7, 1 + 3) = 4, (2,4) min(16, 1 + 2) = 3
**3** entries change`],
  'algo-sp-x4': ['shift dag', `**Times a constant: nothing changes**
**Without cycles: O(V + E)**, also with negative weights
+ c hits ways with many edges harder. Different weights can still have equal sums`],
  'algo-sp-x5': ['cntp dijk', `Distance (ways): A 2 (1), B 2 (1), C 5 (1 + 1 = 2), D 6 (1 + 2 = 3)
T 10: from C and from D: 2 + 3 = **5**`],
  'algo-sp-x6': ['bell', `At most 3 edges: S T 12, S C T 8, S A B T 1 + 1 + 5 = 7
S B C T: 4 + 1 + 1 = **6**`],
  /* island exam */
  'al-alb1': ['order', `42, 23, 34 before 52, all before 33
3! = 6 orders with 52 behind, 46 into 5 gaps
6 · 5 = **30**`],
  'al-alb2': ['master', `n^{0} = 1 against n: n wins
**Θ(n)**`],
  'al-alb3': ['minmax', `8 + 3 − 2 = **9**`],
  'al-alb4': ['huff', `1 + 1 = 2, 1 + 1 = 2, 1 + 2 = 3, 2 + 3 = 5
2 + 2 + 3 + 5 = **12**`],
  'al-alb5': ['chain', `(AB)C: 2 · 10 · 3 + 2 · 3 · 8 = 108. A(BC): 240 + 160 = 400
**108**`],
  'al-alb6': ['sorts', `**Insertion sort**, **heapsort**, **selection sort**. Merge sort needs n more`],
  'al-alb7': ['mstn', `3 of 5 edges, without the 2 triangles
C(5, 3) − 2 = **8**`],
  'al-alb8': ['grow', `Divide by n: √n, n/log n, (log n)^{2}, n^{0.1}
**n(log n)²**`],
};
module.exports = { rules, how };
