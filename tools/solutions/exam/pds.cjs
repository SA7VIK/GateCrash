/* Programming and Data Structures, the exam way: see dl.cjs for the form */
const rules = {
  /* C and pointers */
  star: ['Pointers', 'p = &x: *p is x.   a[i] = *(a + i) = i[a]', 'p + 1 goes one whole box further, as large as what p points to.'],
  copy: ['C passes copies', 'a pointer parameter is a copy: *p = … changes the caller, p = … does not', 'To change a pointer of the caller you need the address of this pointer. Arrays go as an address, structs are copied completely.'],
  stat: ['static', 'set once, keeps its value between calls', 'A local name hides a global one with the same name.'],
  lazy: ['&& and ||', '0 && …: the rest is not done.   1 || …: the rest is not done', 'i++ gives the old value.'],
  divc: ['Division in C', 'cut off towards 0,   a = (a / b) · b + a % b', 'The rest has the sign of a. switch falls through until a break.'],
  str: ['Strings', 'strlen counts up to the first \\0,   sizeof(array) counts all boxes, \\0 included', 'sizeof(pointer) is the size of an address.'],
  decl: ['Reading declarations', 'int (*p)[3]: one pointer to a row of 3.   int *q[3]: 3 pointers', 'Start at the name. [ ] binds more tightly than *.'],
  trace: ['Follow the program', 'one line for each round or call', ''],
  /* recursion */
  calls: ['Number of calls', 'C(n) = 1 + the calls of all inner ones', 'Two halves: 2n − 1. Plain fib: 1, 1, 3, 5, 9, 15, 25, 41.'],
  below: ['Values of a recursion', 'fill a table from the smallest case up', ''],
  depth: ['Stack space', 'largest number of calls that are open at the same time', 'Time follows all calls, space follows the depth.'],
  hanoi: ['Tower of Hanoi', '2^{n} − 1 moves', ''],
  fpow: ['Fast power', 'x^{n} = (x^{n/2})^{2}, for odd n once more · x', 'About log_{2} n calls.'],
  fibw: ['Steps of 1 and 2', 'ways(n) = ways(n − 1) + ways(n − 2)', '1, 1, 2, 3, 5, 8, 13, 21, 34.'],
  /* arrays */
  addr1: ['Address of a[i]', 'base + (i − first index) · w', 'w: bytes of one box. Number of boxes: last − first + 1 in each direction, multiplied.'],
  rowm: ['Row by row', 'base + ((i − i0) · columns + (j − j0)) · w', 'Three indices: the last one moves fastest.'],
  colm: ['Column by column', 'base + ((j − j0) · rows + (i − i0)) · w', 'Three indices: the first one moves fastest.'],
  tri: ['Packed matrices', 'count the boxes kept before it', 'Lower triangle: 1 + 2 + … + (i − 1) = i(i − 1)/2 before row i. Three diagonals: row 1 has 2, the others 3.'],
  arow: ['int a[m][n]', 'a + 1: one row further.   *a + 1: one box further', 'a[i][j] = *(*(a + i) + j) = *(a[i] + j).'],
  part: ['Two fingers', 'i from the left, j from the right, swap what stands wrong', 'j − i only gets smaller: O(n). The order of equal kinds is lost.'],
  /* stacks and queues */
  lifo: ['Stack', 'last in, first out', 'Impossible output: large, later small, later one between them.'],
  catal: ['Catalan numbers', 'C(2n, n) / (n + 1): 1, 2, 5, 14, 42, 132', 'Output orders of a stack, shapes of binary trees, search trees with n keys.'],
  post: ['Postfix with a stack', 'pop b, then pop a, push a op b', 'Prefix: read from the right, or split into operator and two parts.'],
  infix: ['Infix to postfix', 'before pushing an operator, pop all of higher or equal rank', 'Not for ^, which goes from right to left. “(” waits for “)”.'],
  ring: ['Circular queue with n boxes', 'full: (rear + 1) mod n = front.   Empty: rear = front', 'Items: (rear − front) mod n, if rear is the next free box. + 1, if rear is the last item.'],
  twost: ['Queue from two stacks', 'each item: push, pop, push, pop: at most 4 steps', 'Pour over only when the second stack is empty.'],
  /* lists */
  link: ['Inserting into a list', 'first n->next = p->next, then p->next = n', 'Never overwrite p->next before its old value is saved.'],
  before: ['What is possible in O(1)?', 'singly linked: never reach the node before', 'Trick: copy the next node and remove that one. Doubly linked: both neighbours are known.'],
  tortoise: ['Slow and fast', 'fast at the end: slow in the middle', 'With a loop of c nodes after m nodes: they meet at the first multiple of c that is ≥ m.'],
  joseph: ['Counting out', 'J(1) = 0,   J(n) = (J(n − 1) + k) mod n', 'Counting from 1: add 1.'],
  /* trees */
  nodes: ['Nodes of a tree', 'edges = nodes − 1 = sum of all children', 'Binary: leaves = nodes with two children + 1. All inner nodes with k children: leaves = (k − 1) · i + 1.'],
  height: ['Height (root = 0)', 'at most 2^{h + 1} − 1 nodes,   at least ⌊log_{2} n⌋ high', ''],
  heapi: ['Tree in an array', 'from 1: children 2i, 2i + 1, parent ⌊i/2⌋.   From 0: 2i + 1, 2i + 2, parent ⌊(i − 1)/2⌋', 'k children from 0: k · i + 1 …, parent ⌊(i − 1)/k⌋.'],
  walks: ['Walks', 'pre: N L R.   in: L N R.   post: L R N', 'Rebuild: pre or post gives the root, inorder splits left and right. Without inorder it is not always unique.'],
  /* search trees */
  bst: ['Search tree', 'left smaller, right larger: inorder is sorted', 'So preorder alone fixes the tree. Comparisons for a key = depth + 1.'],
  path: ['Is this a search path for x?', 'keys below x must rise, keys above x must fall', ''],
  orders: ['Orders that give the same search tree', 'C(n − 1, size of L) · ways(L) · ways(R)', 'A stick: each key is the smallest or largest of the rest: 2^{n − 1}.'],
  bdel: ['Deleting a node with two children', 'put the inorder successor there: right once, then left to the end', 'Or the predecessor: left once, then right.'],
  avl: ['AVL tree', 'fewest nodes: N(h) = N(h − 1) + N(h − 2) + 1:   1, 2, 4, 7, 12, 20, 33, 54', 'Same direction twice: one rotation. Zigzag: two.'],
  /* heaps */
  heap: ['Heap', 'insert at the end and rise,   delete: last one to the top and sink', 'Sinking: change places with the larger child (max-heap). Each O(log n).'],
  hbuild: ['Building a heap', 'sink from the last parent ⌊n/2⌋ up to 1: O(n)', 'Leaves: ⌈n/2⌉.'],
  hpos: ['Where can a key stand in a heap?', 'k-th smallest in a min-heap: depth at most k − 1', 'The largest is a leaf. Searching costs Θ(n).'],
  hcount: ['Number of heaps', 'H(n) = C(n − 1, size of L) · H(L) · H(R)', ''],
  /* graphs */
  hand: ['Degrees', 'sum = 2 · edges', 'So the number of odd degrees is even. Forest: trees = nodes − edges.'],
  maxe: ['Most edges', 'n(n − 1)/2,   directed n(n − 1)', 'Not connected: one alone: (n − 1)(n − 2)/2. With k parts: one large one of n − k + 1.'],
  store: ['Storing a graph', 'matrix: n^{2}, edge test O(1).   Lists: n + e', 'Undirected: each edge stands twice.'],
  awalk: ['Powers of the matrix', 'A^{k}[i][j] = number of walks with k edges from i to j', 'A^{2}[i][i] = degree of i.'],
  havel: ['Havel and Hakimi', 'take the largest d away, subtract 1 from the next d', 'Below 0, or d ≥ n: impossible.'],
};
const how = {
  /* C and pointers */
  'pt1': ['star', `*p is x: x = 4 · 2 = 8, then 8 + 1
**9**`],
  'pt2': ['star', `p points to 4. *(p + 2) = 8, p[1] = 6
8 + 6 = **14**`],
  'pt3': ['copy', `p = q changes only the copy. *p = 9 writes into j
**3 9**`],
  'pt4': ['stat', `The calls give 2, 4, 8
2 + 4 + 8 = **14**`],
  'pt5': ['star arow', `**a + 2**, **2 + a** and **&a[0] + 2**: two ints further
&a + 2 jumps over two whole arrays`],
  'pt6': ['star', `p[3] − p[1] = E − A = 69 − 65 = 4
Text from place 4 on: **2011**`],
  'pt7': ['star str', `2[p] = T, 6[p] = I: 11 − 1 = 10
From place 10: “17”: **2**`],
  'pt-m1': ['lazy', `Line 1: 0 && …: i = 1, j stays 0. Line 2: 1 || …: i = 2, j stays 0, k = 0 + 2
2 + 0 + 2 = **4**`],
  'pt-m2': ['divc', `−7 / 2 = −3.5 → −3
Rest: −7 − 2 · (−3) = −1
**-3 -1**`],
  'pt-m3': ['divc', `Jump to case 2, fall into case 3, break
2 + 3 = **5**`],
  'pt-m4': ['str', `P O R T \\0: **sizeof(s) is 5**
From O: **strlen(p + 1) is 3**. p + 4 is the **\\0**
sizeof(p) is 8: an address`],
  'pt-g1': ['copy', `Only the copies a and b change places: *a is w[2] = 2 + 10 = 12
5 + 8 + 12 = **25**`],
  'pt-g2': ['stat copy', `t = 5 + 1 = 6, and then rise(20) = 21 is added
The global tide is still 5
6 + 21 + 5 = **32**`],
  'pt-g3': ['star', `*p is "BRIG": its first letter B, and two further I
*(p + 1) + 3: "CUTTER" from place 3: TER
**BITER**`],
  'pt-g4': ['part', `Nobody walks past the heaviest crate, 9, at index 5
**5**`],
  'pds-pointers-x1': ['arow star', `p points to row 1, q to a[1][1] = 6
*(*(p + 1) + 2) = a[2][2] = 11, (*p)[1] = 6, *(q − 2) = 4, q[3] = 9
11 + 6 − 4 + 9 = **22**`],
  'pds-pointers-x2': ['copy', `t = 3. *p = q: r points to y now. q = &t: only the copy. t = 3 + 5 = 8
What *p points to is y: 10 + 8 = 18
100 · 3 + 18 + 18 = **336**`],
  'pds-pointers-x3': ['decl arow', `p: a pointer, 8 bytes. *p: 3 · 4 = 12 bytes
**p + 1 and a[1]: the same address**. **sizeof(q)** = 3 · 8 = 24
Rows lie side by side: **r + 3 == &a[2][0]**`],
  'pds-pointers-x4': ['str', `sizeof: G A T E \\0 C S E \\0 = 9. strlen(s) = 4, strlen(t) = 3
10 · 9 + 4 + 3 = **97**`],
  'pds-pointers-x5': ['stat trace', `n & (n − 1) removes the lowest 1: c = 3, 2, 8
s: 1 · 2 + 3 = 5, 5 · 2 + 2 = 12, 12 · 2 + 8 = 32
5 + 12 + 32 = **49**`],
  'pds-pointers-x6': ['copy', `b.v is a copy: x.v[0] stays 7
b.p leads to d: **d[1] = 60**. a leads to e: **e[2] = 70**
With &x nothing is copied: **then 50**`],
  /* recursion */
  'rc1': ['depth', `**Calls pile up until the stack runs out of space**`],
  'rc2': ['below', `Sum of the digits
7 + 2 + 0 + 2 = **11**`],
  'rc3': ['below', `p(1): 1. p(2): 1 2 1. p(3): p(2), 3, p(2)
**1213121**`],
  'rc4': ['calls', `1, 1, 3, 5, 9, 15
1 + 15 + 9 = **25**`],
  'rc5': ['hanoi', `2^{6} − 1 = **63**`],
  'rc6': ['below', `Binary digits of 513 = 512 + 1: two ones
**2**`],
  'rc7': ['calls', `b = 81, 27, 9, 3
**4** calls`],
  'rc-m1': ['fpow calls', `n = 13, 6, 3, 1, 0
**5** calls`],
  'rc-m2': ['below', `g(1) = 1, g(2) = 1 + 3 = 4, g(3) = 4 + 5 = 9
**n²**`],
  'rc-m3': ['calls', `(89,55), (55,34), (34,21), (21,13), (13,8), (8,5), (5,3), (3,2), (2,1), (1,0)
**10**`],
  'rc-m4': ['calls depth', `C(n) = 1 + 2 · C(n − 1) = 2^{n + 1} − 1. Open at once: n + 1
**Θ(2ⁿ) time, Θ(n) space**`],
  'rc-g1': ['calls', `2 · 64 − 1 = **127**`],
  'rc-g2': ['trace', `Down: 3 2 1, up: 1 2 3
**321123**`],
  'rc-g3': ['stat', `There is one s: 2, 4, 8. f(1) = 8, and on the way back three times + 8
8 + 3 · 8 = **32**`],
  'rc-g4': ['fibw', `1, 1, 2, 3, 5, 8, 13, 21
8 + 13 = **21**`],
  'pds-recursion-x1': ['stat trace', `f(8): + 2, f(6): + 2, f(4): + 2 (r = 4 now), f(2) = f(1) + 4, f(1) = f(0) + 4, f(0) = 1
1 + 4 + 4 + 2 + 2 + 2 = **15**`],
  'pds-recursion-x2': ['calls', `F(n) = 1 + F(n − 1) + G(n − 2), and G is equal to F: 1, 1, 3, 5, 9, 15, 25
1 + 25 + 15 = **41**`],
  'pds-recursion-x3': ['fpow', `n = 100, 50, 25, 12, 6, 3, 1, 0
Even (100, 50, 12, 6): 4 · 1. Odd (25, 3, 1): 3 · 2
4 + 6 = 10: **x^n and 10 multiplications**`],
  'pds-recursion-x4': ['below', `D(n) = D(n − 1) + 1 + D(n − 2): 0, 1, 2, 4, 7, 12
12 + 1 + 7 = **20**`],
  'pds-recursion-x5': ['calls depth', `n leaves and n − 1 inner calls: **2n − 1 calls**
One branch at a time: **k + 1 open calls**
n on each of k levels: **value n · k**`],
  'pds-recursion-x6': ['trace', `|3 − 8| = 5, |1 − 9| = 8: |5 − 8| = 3
|4 − 7| = 3, and 2: |3 − 2| = 1
3 − 1 = **2**`],
  /* arrays */
  'ar1': ['addr1', `2000 + 7 · 4 = **2028**`],
  'ar2': ['addr1', `100 + (12 − 5) · 2 = **114**`],
  'ar3': ['rowm', `1000 + (2 · 6 + 3) · 4 = **1060**`],
  'ar4': ['colm', `1000 + (3 · 4 + 2) · 4 = **1056**`],
  'ar5': ['arow', `***(*(a + 1) + 2)**, ***(a[1] + 2)**, **(*(a + 1))[2]**
The last one is row 2, column 1`],
  'ar6': ['tri', `Before row 5: 1 + 2 + 3 + 4 = 10, in row 5: 2
200 + 10 + 2 = **212**`],
  'ar7': ['rowm', `100 + 15(i − 1) + (j − 1) = 15i + j + 84
**15i + j + 84**`],
  'ar-m1': ['rowm', `1 · 3 · 4 + 2 · 4 + 3 = 23
1000 + 23 · 4 = **1092**`],
  'ar-m2': ['addr1', `(4 + 3 + 1) · (6 − 2 + 1) = 8 · 5 = **40**`],
  'ar-m3': ['tri', `Row 1: 6, row 2: 5, so U[3][3] is at 11
11 + 2 = **13**`],
  'ar-m4': ['arow', `a + 1: a row: 2000 + 4 · 4 = 2016. *a + 1: an int: 2004
**2016 and 2004**`],
  'ar-g1': ['tri', `Row 1: 2, rows 2 to 5: 4 · 3: T[6][5] is at 14
14 + 2 = **16**`],
  'ar-g2': ['colm', `4000 + (2 · 20 + 4) · 2 = **4088**`],
  'ar-g3': ['rowm', `From [3][4] to [5][10]: 2 · 15 + 6 = 36 boxes
1352 + 36 · 4 = **1496**`],
  'ar-g4': ['rowm colm', `Rows: 100 + 2 · 8 + 4 = 120. Columns: 100 + 4 · 8 + 2 = 134
**Column-major**`],
  'pds-arrays-x1': ['colm', `Sizes 5, 4, 10. Distances 3, 2, 7
3 + 2 · 5 + 7 · 5 · 4 = 153
1000 + 153 · 4 = **1612**`],
  'pds-arrays-x2': ['tri', `Before row i: 2 + 3 · (i − 2) = 3i − 4. Row 28: 3 · 28 − 4 = 80, row 29: 83
Place 83 is the third one of row 28: columns 27, 28, 29
10 · 28 + 29 = **309**`],
  'pds-arrays-x3': ['trace', `Turn the first 3: 7, 1, 4. Turn the rest: 5, 8, 2, 9, 3. Turn all: 3, 9, 2, 8, 5, 4, 1, 7
100 · 3 + 10 · 5 + 7 = **357**`],
  'pds-arrays-x4': ['trace', `cur: best block that ends here: go on, or start anew. best: the largest so far
**The largest sum of a non-empty block of consecutive elements**`],
  'pds-arrays-x5': ['addr1', `Ordinary: 100 · 50 · 4 = 20000. Sparse: 4t + 2t + 101 · 4 = 6t + 404
6t < 19596: t < 3266: **3265**`],
  'pds-arrays-x6': ['part', `Left finger stops at odd, right one at even, then swap: **even before odd**
j − i gets smaller each time: **O(n)**
3, 8, 5, 6: 3 ↔ 6: **6, 8, 5, 3**. The order of the even ones may change`],
  /* stacks and queues */
  'st1': ['lifo', `C out, D in and out, then **B**`],
  'st2': ['lifo', `3 first: 1 and 2 are inside, 2 on top
**3 1 2**`],
  'st3': ['post', `5 + 3 = 8, 8 − 2 = 6
8 · 6 = **48**`],
  'st4': ['ring', `rear is the last item: (2 − 6) mod 8 + 1
4 + 1 = **5**`],
  'st5': ['catal', `C(8, 4) / 5 = 70 / 5 = **14**`],
  'st6': ['post', `2^{3} = 8, 8 / 8 = 1, then 2 · 3 = 6
**6, 1**`],
  'st7': ['ring', `Start: REAR = FRONT = 0 and empty. One box stays free
**Full: (REAR + 1) mod n = FRONT. Empty: REAR = FRONT**`],
  'st-m1': ['post', `Last job in front: *, then + a b, then − c d
*** + a b − c d**`],
  'st-m2': ['post', `4 · (2 + 3) − 8 / 2 = **16**`],
  'st-m3': ['twost', `First remove pours 3. Two more from the second stack, then it is empty: pours 4 and 5
3 + 2 = **5**`],
  'st-m4': ['lifo', `Each closing one must fit the top
**{ [ ] ( ) }** and **( ) [ ] { }**`],
  'st-g1': ['lifo', `1, 2, 3: three inside. Later 1, 4, 5: three again
**3**`],
  'st-g2': ['ring', `8 boxes hold 7. 5 − 3 = 2 wait, 5 of the next 6 fit: 7
7 − 2 = 5: **One job is turned away, and 5 wait at the end**`],
  'st-g3': ['post', `2 + 3 = 5, 6 − 5 = 1. 8 / 2 = 4, 3 + 4 = 7, 1 · 7 = 7
7^{2} = **49**, then 3 on top`],
  'st-g4': ['lifo', `Newest out at one end, oldest out at the other
**A double-ended queue (deque)**`],
  'pds-stacks-x1': ['post', `3^{2} = 9, 7 − 9 = −2, 4 + 5 = 9
−2 · 9 = −18, 6 / 2 = 3
−18 − 3 = **−21**`],
  'pds-stacks-x2': ['lifo', `Look for large, small, middle. 1, 5, 4, 6, 2, 3: 5, 2, 3: impossible
**3, 2, 5, 6, 4, 1**, **2, 4, 3, 6, 5, 1** and **4, 5, 3, 2, 6, 1** have none`],
  'pds-stacks-x3': ['infix', `+ * ( − ^ ^: the second ^ does not remove the first
**6** symbols`],
  'pds-stacks-x4': ['twost', `7 items pushed: 7. Poured over: 4 + 3 items, 2 steps each: 14. Taken out: 6
7 + 14 + 6 = **27**`],
  'pds-stacks-x5': ['ring', `rear = next free box: (2 − 6) mod 8 = **4 elements**
4 deletions: front = (6 + 4) mod 8 = 2 = rear: **empty**
One box stays free: **at most 7**. So after 3 insertions it is full`],
  'pds-stacks-x6': ['lifo', `r[i] = the first larger number to the right, or −1
4: 5, 5: 10, 2: 10, 10: −1, 8: −1, 3: −1
5 + 10 + 10 − 1 − 1 − 1 = **22**`],
  /* lists */
  'll1': ['link', `**n->next = p->next; p->next = n**`],
  'll2': ['trace', `p visits 1, 3, 5
1 + 3 + 5 = **9**`],
  'll3': ['before', `The node before the last one must change
**Delete the last node**`],
  'll4': ['trace', `Down: 1, 3, 5, up: 5, 3, 1
**135531**`],
  'll5': ['before', `Both neighbours are known: **Delete x**, **add before x**, **add after x**
Finding the last node needs a walk`],
  'll6': ['before', `From the rear the front is one step away
**Rear node**`],
  'll7': ['link', `p is the last, q the one before. Cut, hang the old front behind p, then change head
**q->next = NULL; p->next = head; head = p**`],
  'll-m1': ['trace', `10 → 30 → 40 → 50, p at 30, 50 is cut off
10 + 30 + 40 = **80**`],
  'll-m2': ['tortoise', `fast 1, 3, 5, 7, slow 1, 2, 3, 4
**4**`],
  'll-m3': ['trace', `Each comparison places one node: **at most m + n − 1**
Each node once: **O(m + n)**. No new nodes are needed`],
  'll-m4': ['trace', `Nodes 4 to 10
10 − 4 + 1 = **7**`],
  'll-g1': ['trace', `2 1 4 3 6 5 7
The fifth: **6**`],
  'll-g2': ['link', `On B. E is hung behind B, C and D are dropped
**Nothing: C and D were cut off when E was opened**`],
  'll-g3': ['joseph', `k = 3: J = 0, 1, 1, 0, 3, 0, 3
3 + 1 = **4**`],
  'll-g4': ['before', `**Copy the next node's data into x, then unlink the next node**`],
  'pds-lists-x1': ['trace', `9 − 4 = 5, 5 − 3 = 2, then 2 < 6: go on. 6 − 2 = 4, 4 < 5: go on. 5 − 1 = 4
2 → 4 → 4: **244**`],
  'pds-lists-x2': ['link', `p->next must be used or saved before it changes
**A, C and D** do so
B changes it at once: the rest of the list is lost, and n points to itself`],
  'pds-lists-x3': ['trace', `Turn round 1 2 3, then 4 5 6, then 7 8, and hook them together
**3 → 2 → 1 → 6 → 5 → 4 → 8 → 7**`],
  'pds-lists-x4': ['before', `**Insert behind the last**: last->next. **Join**: last->next = first of the other
**Remove the value of a middle node**: copy the next one and remove that
Removing the last node needs the one before: Θ(n)`],
  'pds-lists-x5': ['tortoise', `m = 9, c = 7: multiples of 7: 7 (too early), 14
**14**`],
  'pds-lists-x6': ['joseph', `Every third goes: 3, 6, 9, 2, 7, 1, 8, 5, 10
**4** is left`],
  /* trees */
  'tr1': ['height', `2^{3 + 1} − 1 = **15**`],
  'tr2': ['walks', `Left of A: D B E, then A, then right: C F (C has no left child)
**D B E A C F**`],
  'tr3': ['heapi', `⌊13 / 2⌋ = **6**`],
  'tr4': ['walks', `Root A, left D B E (root B), right F C (root C)
D E B, F C, A
**D E B F C A**`],
  'tr5': ['nodes', `k = 3, i = 10
(3 − 1) · 10 + 1 = **21**`],
  'tr6': ['catal', `C(6, 3) / 4 = 20 / 4 = 5
**5**`],
  'tr7': ['nodes', `20 − 1 = **19**`],
  'tr-m1': ['height', `⌊log_{2} 50⌋ = **5**`],
  'tr-m2': ['walks', `Without inorder a single child may be left or right
**Preorder and postorder**`],
  'tr-m3': ['nodes', `i + (i + 1) = 31: i = 15
15 + 1 = **16**`],
  'tr-m4': ['infix', `(a + (b · c)) − d: the last job is the root
**−**`],
  'tr-g1': ['nodes', `Teams are leaves, matches are nodes with two children
50 − 1 = **49**`],
  'tr-g2': ['nodes', `40 = (4 − 1) · i + 1
(40 − 1) / 3 = **13**`],
  'tr-g3': ['walks', `A chain A, B, C: each lower node left or right
2 · 2 = **4**`],
  'tr-g4': ['height', `⌊log_{2} 345⌋ = **8**`],
  'pds-trees-x1': ['walks', `Root A. Left: B with D and E (G, H). Right: C with F, and F with I
Preorder A B D …: **third is D**
Leaves D, G, H, I: **4**. A–B–E–G: **height 3**. C has only one child`],
  'pds-trees-x2': ['nodes', `One node with two children, two with one child
Put the two on 3 lines (above, left arm, right arm): C(4, 2) = 6, each left or right: 4
6 · 4 = **24**`],
  'pds-trees-x3': ['walks', `N L R = L N R: L is empty: **no left child**
Reverse of L R N is N R L: L or R is empty: **no node with two children**
**Inorder with level order is enough**, preorder with postorder is not`],
  'pds-trees-x4': ['nodes', `Children: 5 · 1 + 6 · 2 + 10 · 3 = 47, so 48 nodes
48 − 21 = **27**`],
  'pds-trees-x5': ['height', `a and b: longest ways down. a + b: longest way through t. m: the best below
**The number of edges on a longest path between any two nodes of the tree**`],
  'pds-trees-x6': ['heapi', `Always to the right: 1, 3, 7, …: 2^{k} − 1
2^{10} − 1 = **1023**`],
  /* search trees */
  'bs1': ['bst', `**Inorder**`],
  'bs2': ['bst', `50 → 20 → 30 → 25 → 27: 4 edges
**4**`],
  'bs3': ['path', `Below 43: 30, 25 falls
**80, 30, 60, 25, 43**`],
  'bs4': ['catal', `C(8, 4) / 5 = **14**`],
  'bs5': ['bdel', `**The largest node in its left subtree** or **the smallest node in its right subtree**`],
  'bs6': ['bst', `Inorder = sorted
**9, 10, 15, 22, 23, 25, 27, 29, 40, 50, 60, 95**`],
  'bs7': ['orders', `A stick: each time the smallest or the largest of the rest
2^{6} = **64**`],
  'bs-m1': ['bst', `30: 15 (10, 20), 45 (40 (35), 50)
Leaves 10, 20, 35, 50: **4**`],
  'bs-m2': ['bst walks', `8, left: 3, 1, 6, 4, 7, right: 10, 14, 13
**8 3 1 6 4 7 10 14 13**`],
  'bs-m3': ['avl', `1, 2, 4, 7, 12, 20
20 + 12 + 1 = **33**`],
  'bs-m4': ['bdel', `Successor: 70, then left: 60. It moves to the root
**60, 30, 20, 40, 70, 80**`],
  'bs-g1': ['bst', `Depths: 0: 1, 1: 2, 2: 4, 3: 2 keys
1 · 1 + 2 · 2 + 4 · 3 + 2 · 4 = **25**`],
  'bs-g2': ['bst', `First key = root, smaller ones left, larger ones right, and so on
**They are always the same tree**`],
  'bs-g3': ['avl', `30: root 20. 50: 40 above 30 and 50. 25: below 30: 20 leans right, 40 leans left: zigzag
30 moves up: **30**`],
  'bs-g4': ['bst', `Sorted input gives a stick
**100**`],
  'pds-bst-x1': ['orders', `5 first. Left {3, 1, 4}: 2 orders, right {8, 9}: 1
C(5, 2) · 2 · 1 = **20**`],
  'pds-bst-x2': ['path', `**10, 95, 20, 80, 30, 70, 60**: 10 20 30 rise, 95 80 70 fall
**99, 1, 98, 3, 97, 60**: 1 3 rise, 99 98 97 fall
Second: 90, 85, 88 does not fall. Third: 50, 55, 52 does not rise`],
  'pds-bst-x3': ['avl', `30: 1. 28: zigzag at 30: 2. 27: zigzag at 20: 2. 5: 10 above 5 and 20: 1. The others: 0
1 + 2 + 2 + 1 = **6**`],
  'pds-bst-x4': ['avl', `N(6) = 33 ≤ 50 < N(7) = 54
**6**`],
  'pds-bst-x5': ['bdel', `Successor of 50: 60: **the root**. Its right child takes its place: **65 is left of 70**
Predecessor: 30, 40, 45: **45**
The left side is untouched, so the height stays 3`],
  'pds-bst-x6': ['catal', `Left {1, 2}: 2 shapes. Right {4, 5, 6} and 7 as a new leaf at the far right: 5 shapes
2 · 5 = **10**`],
  /* heaps */
  'hp1': ['heapi', `Each parent ≥ its children: 20: 15, 18. 15: 9, 12. 18: 17
**20, 15, 18, 9, 12, 17**`],
  'hp2': ['heapi', `2 · 4 + 2 = **10**`],
  'hp3': ['heap', `Index 7, parent 3 (10): swap. Parent 1 (30): swap. Parent 0 (40): stop
**2**`],
  'hp4': ['hbuild', `**O(n)**`],
  'hp5': ['hpos', `It is one of the ⌈n/2⌉ leaves
**Θ(n)**`],
  'hp6': ['hcount', `H(3) = 2
C(6, 3) · 2 · 2 = **80**`],
  'hp7': ['heap', `12 to the top, ↔ 16: 16, 14, 12, 13, 10, 8
8 to the top, ↔ 14, ↔ 13
**14, 13, 12, 8, 10**`],
  'hp-m1': ['heapi', `3 · 4 + 1 = **13**`],
  'hp-m2': ['hbuild', `3 ↔ 7: 1. 2 ↔ 5: 1. 1 ↔ 7, ↔ 6: 2
1 + 1 + 2 = **4**`],
  'hp-m3': ['heap', `**In place, O(1) extra space**. n times O(log n): **O(n log n)**
Long jumps: not stable. Always n log n, also if sorted`],
  'hp-m4': ['hpos', `Depth 1 or 2, never the root
2 + 4 = **6**`],
  'hp-g1': ['heap', `70, 60, 20, 30, 50. Take 70: 50 to the top, ↔ 60: 60, 50, 20, 30
**50**`],
  'hp-g2': ['heap', `The heap holds k items, n times in and out
**O(n log k)**`],
  'hp-g3': ['heapi heap', `Index 10: parent ⌊9 / 3⌋ = 3 (60): swap. Parent 0 (90): swap
At index 3: **90**`],
  'hp-g4': ['hpos', `A leaf: ⌈31 / 2⌉ = **16**`],
  'pds-heaps-x1': ['hbuild', `i = 4: 1 ↔ 7: 1. i = 3: 2 ↔ 8: 1. i = 2: 9 stays. i = 1: 3 ↔ 9, ↔ 7, ↔ 6: 3
1 + 1 + 0 + 3 = **5**`],
  'pds-heaps-x2': ['heap', `7 to the root, ↔ 4: **4, 5, 7, 9, 6, 8**: one swap
3 behind the last, ↔ 7, ↔ 4: **3, 5, 4, 9, 6, 8, 7**: two swaps`],
  'pds-heaps-x3': ['hcount', `1 at the top, 2 and 3 below it: 2 ways. 4, 5, 6 on the leaves: 3! ways
2 · 6 = **12**`],
  'pds-heaps-x4': ['hpos', `Second: depth 1: **A[2] or A[3]**
Third: depth 1 or 2: **2 to 7**
Fourth: depth up to 3: **A[15] is possible**
Largest: a leaf: **A[8] to A[15]**`],
  'pds-heaps-x5': ['heapi', `Last index 999: parent ⌊998 / 4⌋ = 249
Indices 0 to 249: **250**`],
  'pds-heaps-x6': ['heap hbuild', `Decrease and rise: **O(log n)**
Put both into one array and build: **O(n)**
Searching, or finding the largest: Θ(n)`],
  /* graphs */
  'gr1': ['hand', `2 · 12 = **24**`],
  'gr2': ['store', `**Θ(V + E)**`],
  'gr3': ['maxe', `8 · 7 / 2 = **28**`],
  'gr4': ['store', `**Symmetric**: each edge stands twice. No loops: **the diagonal is 0**
**Row sum = degree**. Space is always V^{2}`],
  'gr5': ['maxe', `6 · 5 / 2 + 1 = **16**`],
  'gr6': ['awalk', `From 2 to 4 with two steps: over 1, over 3
**2**`],
  'gr7': ['havel', `IV: degree 8 with 8 vertices. II: 6 away: 5, 5, 5, 2, 2, 2, 1, 5 away: 4, 4, 1, 1, 1, 1, 4 away: 3, 1, 0, 0, 0: 3 needs three others
**II and IV**`],
  'gr-m1': ['maxe', `6 · 5 = **30**`],
  'gr-m2': ['hand', `9 · 4 / 2 = **18**`],
  'gr-m3': ['havel', `**3, 3, 3, 3**: K_{4}. **2, 2, 2, 2, 2**: a ring
3, 3, 3, 1: take 3: 2, 2, 0: impossible. An odd sum is impossible, too`],
  'gr-m4': ['hand', `20 − 14 = **6**`],
  'gr-g1': ['hand', `25 odd numbers give an odd sum, but 2 · edges is even
**No: the number of people with an odd count must be even**`],
  'gr-g2': ['awalk', `A^{2}[3][3] = degree of 3: **5**`],
  'gr-g3': ['store', `1000 · 4 + 2 · 3000 · 8 = **52000**`],
  'gr-g4': ['hand', `5 rows · 4 + 5 columns · 4 = **40**`],
  'pds-graphs-x1': ['maxe', `4 single ones and one part with 16
16 · 15 / 2 = **120**`],
  'pds-graphs-x2': ['havel', `**5, 4, 3, 2, 2, 2**: 3 2 1 1 1, then 1 0 0 1, then 0 0 0
**3, 3, 3, 3, 2**: 2 2 2 2, then 1 1 2, then 0 0
6 among 6 vertices, and 5, 5, …, 1: impossible`],
  'pds-graphs-x3': ['awalk', `u – x – y – v, neighbours different. x = v: 4 ways for y
x one of 3 others: 3 ways for y: 9
4 + 9 = **13**`],
  'pds-graphs-x4': ['store', `Matrix: **edge test O(1)**, **all edges O(V^{2})**
Lists: **memory V + E**, and one walk through all lists gives **all in-degrees: O(V + E)**`],
  'pds-graphs-x5': ['hand', `4n ≤ 2 · 25 = 50
⌊50 / 4⌋ = **12**`],
  'pds-graphs-x6': ['trace', `1–2, 3–4, 2–4, 5–6 join. 1–3: same set: c = 1. 6–7 joins. 5–7: c = 2
Sets {1, 2, 3, 4}, {5, 6, 7}, {8}: s = 3
10 · 2 + 3 = **23**`],
  /* island exam */
  'bx1': ['star', `p at 9, p[−2] = 5
9 − 5 = **4**`],
  'bx2': ['below', `1, 1, 3, 5, 9
9 + 5 + 1 = **15**`],
  'bx3': ['twost', `Turned round twice is the right order again
**2**`],
  'bx4': ['bst walks', `50: 30 (20, 40), 70 (60, 80)
**20, 40, 30, 60, 80, 70, 50**`],
  'bx5': ['heap', `35 to the top, ↔ 45, ↔ 40
**45, 30, 40, 10, 20, 35**`],
  'bx6': ['rowm', `500 + 3 · 20 + 7 = **567**`],
  'bx7': ['store', `2 · 15 = **30**`],
  'bx8': ['hbuild', `⌈100 / 2⌉ = **50**`],
};
module.exports = { rules, how };
