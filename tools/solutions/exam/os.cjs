/* Operating Systems, the exam way: see dl.cjs for the form */
const rules = {
  fork: ['n forks in a row', '2^{n} processes,   2^{n} − 1 children', 'Every process that exists at this moment makes one copy.'],
  forkif: ['fork in a condition', 'child gets 0 (false), parent gets a number above 0 (true)', '&& stops at the first 0. || stops at the first value that is not 0.'],
  forkmem: ['Memory after fork', 'same virtual addresses, own copies', 'Copy-on-write: the frame is copied at the first write. A buffer that is not written yet is copied, too.'],
  share: ['Threads of one process', 'share code, globals, heap, files;   own: stack, registers, program counter', ''],
  ult: ['User-level threads', 'the OS sees one thread: one blocks, all block, one core only', 'Kernel threads are scheduled one by one.'],
  states: ['States of a process', 'ready → running → ready or waiting,   waiting → ready', 'Never straight from waiting to running.'],
  zombie: ['Zombies', 'children that ended − calls of wait()', ''],
  syscall: ['System call', 'needed for everything outside your own memory', 'A change to kernel mode is no change of process.'],
  sched: ['Schedulers', 'long-term: who comes into memory,   short-term: who gets the CPU', ''],
  inherit: ['Priority inversion', 'H waits for the lock of L, and M runs before L', 'With inheritance, L runs with the priority of H until it gives the lock back.'],
  cpus: ['Processes on c CPUs', 'running = min(c, not blocked),   ready = the rest', ''],
  /* communication */
  ipc: ['Ways to talk', 'shared memory: no kernel after the set-up;   pipe, queue, socket: one system call each time', 'A pipe goes one way, keeps the order, and is a stream of bytes.'],
  eof: ['End of a pipe', 'read gives 0 only if all write ends are closed', 'fork copies the ends: the reader must close its own write end.'],
  cap: ['Mailbox with n places', 'the sender waits if n messages lie in it', 'n = 0: both must meet.'],
  ring: ['Circular buffer', 'items = (in − out) mod N,   full: (in + 1) mod N = out', 'With in and out only, one place stays empty. With a count all N are used. in moves (number of puts) mod N.'],
  /* synchronisation */
  sem: ['Semaphore', 'value = start − waits + signals', 'Below zero: −k means k processes sleep. Not below zero: waits that get through ≤ start + signals.'],
  order: ['Order of two waits', 'first wait for the place or the item, then for the lock', 'Whoever holds the lock and sleeps, stops all others.'],
  race: ['Race: lost updates', 'the last write wins, with the old value it has read', 'Smallest: read early, write last. Largest: lose the subtractions.'],
  lock: ['Three promises of a lock', 'mutual exclusion,  progress,  bounded waiting', 'Spinlock: the first two. Strict turns: no progress.'],
  monitor: ['Monitor', 'one active process;   wait frees it;   a signal to nobody is lost', 'Mesa: test again with while after waking.'],
  rw: ['Readers and writers with readcount', 'first reader locks wrt, last reader frees it', 'New readers walk in, writers may starve.'],
  tokens: ['Counting tokens', 'prints of this process ≤ start + tokens it has been given', 'Check every beginning of the string.'],
  /* deadlock */
  dl: ['Never a deadlock', 'copies ≥ sum of (need_{i} − 1) + 1', 'n processes with the same need k: n · (k − 1) + 1.'],
  four: ['A deadlock needs all four', 'mutual exclusion, hold and wait, no preemption, circular wait', 'Prevention breaks one. Avoidance (banker) knows the maximum. Detection looks later.'],
  bank: ['Banker', 'need = max − has.  Find one with need ≤ free, then free = free + has', 'Safe if all can finish. For a request: pretend to grant it, then test.'],
  rag: ['Resource graph', 'one copy each: circle = deadlock;   several copies: reduce the graph', 'Who waits for a stuck process is stuck, too.'],
  starve: ['Starvation', 'others are always served first', 'Cure: aging.'],
  /* CPU scheduling */
  times: ['Times of a process', 'turnaround = finish − arrival,   waiting = turnaround − burst', 'Response = first start − arrival.'],
  srtf: ['SJF and SRTF', 'the shortest (remaining) burst next', 'SRTF decides again at every arrival. Best average waiting time.'],
  rr: ['Round robin', 'the queue: a newcomer joins before the one whose quantum ends', 'n always ready: back after (n − 1) · q + n · s, with switch time s.'],
  hrrn: ['HRRN', 'ratio = (waiting + burst) / burst, the largest next', ''],
  guess: ['Guess of the next burst', 'new = α · real + (1 − α) · old guess', ''],
  util: ['Use of the CPU', 'busy time / whole time', 'With switches: work / (work + switches).'],
  rules: ['Which rule does what', 'FCFS: convoy,  SJF and SRTF: best average, may starve,  RR: fair', 'RR with a huge quantum is FCFS.'],
  /* disk */
  head: ['Head movement', 'add the ways between the turning points', 'LOOK turns at the last request, SCAN at the edge, C-LOOK and C-SCAN jump back and serve one way only.'],
  sstf: ['SSTF', 'the nearest request next', 'Not always the shortest way, and far requests may starve.'],
  disk: ['Time of a disk access', 'seek + 1/2 turn + transfer', 'One turn = 60000 / rpm ms. Transfer = turn · sectors / sectors per track.'],
  geo: ['Numbers on a disk', 'block = (cylinder · surfaces + surface) · sectors + sector', 'Cylinder = ⌊block / (surfaces · sectors)⌋. Capacity: multiply all.'],
  /* memory */
  page: ['Address', 'page number | offset,   offset = log_{2}(page size) bits', 'Physical address = frame · page size + offset.'],
  pt: ['Page table', 'pages · size of an entry,   pages = 2^{address bits − offset bits}', 'Inverted table: one entry for each frame. Entry: bits of the frame number + helper bits.'],
  levels: ['Several levels', 'bits per level = log_{2}(page size / entry),   levels = ⌈page number bits / bits per level⌉', 'Count the tables: one for each piece that is touched, on every level.'],
  tlb: ['Average time with a TLB', 'T = t + m + (1 − h) · k · m', 't: TLB, m: memory, k: levels of the page table. Add the page faults: p · fault time.'],
  fault: ['Page faults', 'write down the frames, step by step', 'FIFO: oldest out. LRU: longest not used out. Optimal: used latest in future out.'],
  belady: ['Belady', 'only FIFO can have more faults with more frames', 'LRU and Optimal hold with n + 1 frames all that they hold with n.'],
  frag: ['Waste', 'paging: internal only;   segments, contiguous: external', 'Internal: half a page for each process, on average.'],
  seg: ['Segmentation', 'offset < limit, then base + offset', ''],
  holes: ['Placing in holes', 'first fit: first one,  best fit: smallest that fits,  worst fit: largest', ''],
  thrash: ['Thrashing', 'working sets together > frames', 'Few CPU, much disk: run fewer processes. Working set: different pages in the last Δ references.'],
  arrp: ['Arrays and pages', 'elements per page = page size / element size', 'Against the order of storing, each step may touch another page.'],
  /* files */
  inode: ['Largest file of an i-node', '(direct + P + P² + P³) · block size', 'P = block size / size of a pointer.'],
  reach: ['Blocks to read', 'block number = ⌊byte / block size⌋, then 1 per indirect level, 1 for the data', 'Direct: 0 more, single: 1, double: 2, triple: 3.'],
  fat: ['FAT and bitmap', 'FAT: blocks · entry,   bitmap: blocks / 8 bytes', ''],
  alloc: ['Kinds of allocation', 'contiguous: start + k,   linked: follow the chain,   indexed: look it up', 'Contiguous has external fragmentation. A linked block loses the room of its pointer.'],
  path: ['Walking a path', 'for each name: block of the directory, then its i-node', ''],
  links: ['Links', 'hard link: same i-node, count + 1;   soft link: a file with a path, count stays', 'The data goes when the count is 0.'],
};
const how = {
  'os-pr1': ['share', `Own for each thread: **The stack**`],
  'os-pr2': ['fork', `2^{4} = **16**`],
  'os-pr3': ['fork', `2^{3} − 1 = **7**`],
  'os-pr4': ['fork', `i = 0, 2, 4, 6, 8: 5 forks
2^{5} − 1 = **31**`],
  'os-pr5': ['share', `**Both the heap and global variables**`],
  'os-pr6': ['states', `**Running to ready** (time is over), **running to waiting** (disk)
**Waiting to ready** (disk is done), never straight to running`],
  'os-pr7': ['forkif', `First child: 0, stops. Parent forks again: second child: 0, stops
Only the parent enters the if: third child
1 + 3 = **4**`],
  'os-pr8': ['ult', `The OS knows one thread, and it blocks
**The whole process waits**`],
  'os-pr-m1': ['zombie', `Ended, and nobody has called wait()
**A zombie**`],
  'os-pr-m2': ['fork', `After round 1: 2 processes print, then 4, then 8
2 + 4 + 8 = **14**`],
  'os-pr-m3': ['syscall', `Files, processes and devices belong to the system: **file, new process, keyboard**
Sorting your own array needs none`],
  'os-pr-m4': ['sched', `Number of processes in memory: **The long-term scheduler**`],
  'os-pr-g1': ['zombie', `50 / 10 = 5 calls of wait()
50 − 5 = **45**`],
  'os-pr-g2': ['forkif', `Parent: first value not 0, so || is true at once: enters, forks: 2 processes
Child: 0, so it forks: itself (not 0) enters and forks: 2, and its child (0) does not enter: 1
2 + 2 + 1 = **5**`],
  'os-pr-g3': ['ult', `The OS sees one thread: one core
**1**`],
  'os-pr-g4': ['forkmem', `Same virtual address, other frame
**Each process has its own page table, so the same virtual address leads to different frames**`],
  'os-proc-x1': ['forkif', `Child K: one more fork: 2 processes print A and C: 2 · 2 = 4
Parent: first fork of the || gives not 0: prints B and C: 2
Child of it: 0, forks again: not 0 prints B, C: 2, and its child prints only C: 1
4 + 2 + 2 + 1 = **9**`],
  'os-proc-x2': ['forkmem', `The buffer is copied by fork, so each process ends with A, B and C in it
2 forks: 2^{2} = 4 processes
4 · 3 = **12**`],
  'os-proc-x3': ['cpus', `All 15 blocked: **nobody runs**
None blocked: 4 run, 15 − 4 = **11 ready at most**
9 blocked: 6 left, 4 run, 6 − 4 = **2 ready**
At least 4 not blocked: **exactly 4 run**`],
  'os-proc-x4': ['ult', `U: one blocks, all block: 3 · (4 + 6 + 2) = 36 ms
K: CPU 0–4, 4–8, 8–12. I/O of T1 until 10, T2 until 14, T3 until 18
T1 12–14, T2 14–16, T3 18–20: end at 20
36 − 20 = **16** ms`],
  'os-proc-x5': ['forkif', `Child 0 prints 0, child 1 prints 1, and both exit: any order
The parent waits for both, then P: **01P** or **10P**`],
  'os-proc-x6': ['share syscall', `Kernel threads of one process share the page table: **no new page table register**
User threads are switched by the library: **without kernel mode**`],
  'os-proc-x7': ['forkmem', `**Same address** in both lines
x = x + 10 is a write: copy-on-write gives the child **its own frame**
The parent waits: **the child prints first**`],
  /* communication */
  'os-ip1': ['ipc', `No system call and no copy for each message: **Shared memory**`],
  'os-ip2': ['cap', `n = 0: both must meet
**It waits until the receiver takes the message**`],
  'os-ip3': ['ring', `(2 − 6) mod 10 = −4 + 10 = **6**`],
  'os-ip4': ['ipc', `**One direction**, **bytes in their order**
The ends are handed on by fork: **related processes**`],
  'os-ip5': ['order', `The consumer takes s first and then sleeps on n
The producer needs s before it can signal n
**Deadlock happens if the consumer gets s while the buffer is empty**`],
  'os-ip6': ['cap', `The receiver takes messages at 1, 5, 9, …: number k at 4k − 3
3 places: message 10 goes in when message 7 is taken
4 · 7 − 3 = **25**`],
  'os-ip7': ['ipc', `**Message queue, pipe, socket**: one system call each time
Shared memory: only the set-up`],
  'os-ip-m1': ['ipc', `A stream: 3 + 2 = 5 bytes wait, 4 are asked for
min(5, 4) = **4**`],
  'os-ip-m2': ['order', `Full: the cook holds mutex and sleeps on empty
**When the counter is full: the cook sleeps while holding mutex, and the waiter can never get in**`],
  'os-ip-m3': ['ring', `4 + 3 = 7 puts
7 mod 5 = **2**`],
  'os-ip-m4': ['eof', `No write end is open
**It gives back 0, which means end of file**`],
  'os-ip-g1': ['cap', `Message 1 at 2, the receiver works until 2 + 5 = 7
Message 2 at 7, until 12. Message 3 is ready at 7 + 2 = 9 and waits
Handed over at **12**`],
  'os-ip-g2': ['ipc', `4 pairs of neighbours, 2 directions each
4 · 2 = **8**`],
  'os-ip-g3': ['ring', `After N puts in = N mod N = 0 = out: looks empty
**in is back at out, so the consumer thinks the buffer is empty and waits, although it is full**`],
  'os-ip-g4': ['cap', `The logger takes at 1, 4, 7, 10. Ready times of the sensor: 1, 2, 3, 4, then 5
Reading 5 waits from 5 to 7: 2 ms. Reading 6 is ready at 8 and waits until 10: 2 ms
2 + 2 = **4** ms`],
  'os-ipc-x1': ['ipc', `Message passing: 2 · 2 + 2 · 4 · 0.5 = 8 µs each
Shared memory: 4 · 0.5 + 1 = 3 µs each, and 100 once
100 + 3n < 8n, so n > 100 / 5 = 20
**21**`],
  'os-ipc-x2': ['eof', `The child still has its own write end open: read never gives 0
**The child reads all 10 and then blocks for ever**, and **the parent waits for ever**
**If the child closes fd[1] first, both end**`],
  'os-ipc-x3': ['cap', `After write k: 600k − 400(k − 1) = 200k + 400 bytes
200k + 400 ≤ 4096, so k ≤ 18.48
Write 18 fits, write **19** blocks`],
  'os-ipc-x4': ['cap', `Direct: you name the process: **exactly two**
Mailbox: many may share it: **more than two**
n places: **the sender waits only if n messages lie there**`],
  'os-ipc-x5': ['cap four', `All four send first: a circle
**P_{0} receives first**: the circle is open
**Capacity one**: every send goes through at once
**P_{0} and P_{2} receive first**: each sender has a receiver`],
  'os-ipc-x6': ['ring', `Full at (in + 1) mod N = out: **never more than N − 1 items**
in has one writer, out has one writer: **nothing lost, nothing twice**
Two producers can read the same in: **an item can be overwritten**
A shared count has two writers: then a lock is needed`],
  /* synchronisation */
  'os-sy1': ['sem', `Exactly one may get in: start value **1**`],
  'os-sy2': ['sem', `4 − 9 + 3 = −2
**2** sleep`],
  'os-sy3': ['sem', `Waits that get through: S + 12. One stays blocked: S + 12 < 20
S < 8: **7**`],
  'os-sy4': ['race', `S = 2: two processes at a time
W reads 0. Y and Z run completely: their −4 will be lost
W writes 0 + 1 = 1. X makes 1 + 1 = **2**`],
  'os-sy5': ['tokens', `P0 prints: S0 = 1 gives one print
Then P1 and P2 each give one more token, and P0 uses them: 3, or 2 if both signals fall together
**At least twice**`],
  'os-sy6': ['lock', `One gets the old value 0: **mutual exclusion**
If it is free, somebody gets it: **progress**
Nobody counts how often you lose: no bounded waiting`],
  'os-sy7': ['lock', `Both set their flag, then both see the flag of the other
**Both can wait for ever**`],
  'os-sy8': ['race', `A reads 0. B does 2 rounds. A writes 1
B reads 1 for its last round. A does its other 2 rounds
B writes 1 + 1 = **2**`],
  'os-sy-m1': ['race', `A then B: (1 + 1) · 2 = 4. B then A: 1 · 2 + 1 = 3
Both read 1: 2 or 2
Values 2, 3, 4: **3**`],
  'os-sy-m2': ['monitor', `A condition has no counter: **Nothing: the signal is lost**`],
  'os-sy-m3': ['rw', `readcount is 3, so R4 walks past wrt
**R4 walks straight in, and W waits until all four readers have left**`],
  'os-sy-m4': ['monitor', `**One active process**, **wait frees the monitor**
**Mesa: test again in a while loop**`],
  'os-sy-g1': ['race', `Both read 1000. ATM 2 writes last: the 300 are lost
1000 + 500 = **1500**`],
  'os-sy-g2': ['tokens', `Ones ≤ 1 + zeros, zeros ≤ 1 + ones, at every place
1100: after two places 2 ones and 0 zeros: 2 > 1
**1100**`],
  'os-sy-g3': ['rw sem', `First reader: 1 − 1 = 0
Two writers: 0 − 2 = **−2**`],
  'os-sy-g4': ['lock', `P0 must wait for P1, which does not even want to enter
**Progress**`],
  'os-sync-x1': ['race', `P stores twice. Ask: what does Q load, and who stores last?
Q alone before, between, after P: 6, 8, 10
Q loads 1 and stores 2 between: 2 + 2 = 4. Q loads 1 and stores last: 2
Q’s store is wiped out by P: 5
2, 4, 5, 6, 8, 10: **6** values`],
  'os-sync-x2': ['tokens', `a = 2. x takes one of a and gives b. y takes b and gives c. z takes two c and gives two a
So y ≤ x, z ≤ y / 2, x ≤ 2 + 2z, at every place
**xxyyzxx** and **xyxyzxy** keep all three`],
  'os-sync-x3': ['lock', `P_{0}: turn = 1, stops. P_{1}: turn = 0, flag[1] = true, sees flag[0] = false: enters
P_{0}: flag[0] = true, turn is 0, not 1: enters: **both are inside**
P_{1} not interested: flag[1] = false: **P_{0} gets in**`],
  'os-sync-x4': ['lock', `Each number is given only once: **mutual exclusion**
serving goes up by 1: **in the order of fetch_and_add**
Only the one inside runs leave, so it need not be atomic
while loop: **a waiting process uses CPU time**`],
  'os-sync-x5': ['sem', `2 tokens at the start. Each faulty process takes 1 and gives 2
To stay inside, a process keeps its token: after both faulty ones have left: 2 + 2 = 4 tokens
Only the 3 correct ones are left to enter: **3**`],
  'os-sync-x6': ['four', `A deadlock needs a full circle: all five hold one fork and wait for the next
**Four at the table**: one fork is left over. **One takes the right fork first**: the circle is broken
**Both forks in one critical section**: one picks up at a time, the eaters put theirs back
**A sixth fork**: if all five hold a left fork, one of them can eat with it and then gives back`],
  'os-sync-x7': ['inherit', `Without: L 0–2, H 2–3 blocks, M 3–8, L 8–11 (rest 3 of the lock), H 11–14
With: L 0–2, H 2–3, L 3–6 with the priority of H, H 6–9
14 − 9 = **5** ms`],
  'os-sync-x8': ['monitor', `Mesa: between signal and waking, another consumer may take the item
**The code can remove an item from an empty buffer. Replacing "if" by "while" corrects it**`],
  /* deadlock */
  'os-dl1': ['four', `Only rising numbers: no circle can close
**Circular wait**`],
  'os-dl2': ['dl', `5 · (2 − 1) + 1 = **6**`],
  'os-dl3': ['dl', `3 · (K − 1) + 1 ≤ 4
K − 1 ≤ 1: K = **2**`],
  'os-dl4': ['dl', `3 · (3 − 1) + 1 = **7**`],
  'os-dl5': ['bank', `Need: P0 (8, 4, 2), P1 (3, 0, 0), P2 (1, 2, 2)
REQ1: free (3, 2, 0): P1 finishes: (6, 4, 0). P0 needs 8 X, P2 needs 2 Z: unsafe
REQ2: free (1, 2, 2): P1 needs 1 X: then (6, 4, 2), P2: (8, 5, 3), P0: safe
**Only REQ2**`],
  'os-dl6': ['bank', `Need: 9 − 3 = 6, 4 − 2 = 2, 7 − 2 = 5
Free 2: P2, then 4: nobody. Free 3: P2, 3 + 2 = 5: P3, 5 + 2 = 7: P1
**3**`],
  'os-dl7': ['rag bank', `Unsafe means only: it may go wrong: **not always a deadlock**
One copy each: **circle = deadlock**
Deadlock: nobody can finish: **always unsafe**`],
  'os-dl-m1': ['dl', `n · (3 − 1) + 1 ≤ 10
n ≤ 4.5: **4**`],
  'os-dl-m2': ['four', `The maximum must be known: **Avoidance with the banker's algorithm**`],
  'os-dl-m3': ['four', `Hold and wait is broken if you wait with empty hands
**Ask for all at the start**, or **give all back before you ask for more**`],
  'os-dl-m4': ['bank', `Need: 2, 2, 3. Free 2: P1 or P2 first
P1 (free 3): P2, P3 or P3, P2: 2. P2 (free 4): P1, P3 or P3, P1: 2
2 + 2 = **4**`],
  'os-dl-g1': ['bank', `Need: P0 (3, 2, 1), P1 (1, 1, 1), P2 (2, 2, 0), P3 (0, 1, 2)
**P1 asks (1, 0, 1)**: free (1, 1, 0), P1 needs (0, 1, 0): finishes: safe
**P0 asks (1, 0, 0)**: free (1, 1, 1): P1 finishes, then the others: safe
More than the need, or nobody can finish: refused`],
  'os-dl-g2': ['starve', `The others move on, one waits for ever: **Starvation**`],
  'os-dl-g3': ['rag', `Circle: P1, P2, P3. P4 waits for P1: stuck, too
P6 finishes, then P5
3 + 1 = **4**`],
  'os-dl-g4': ['dl', `(1 − 1) + (2 − 1) + (3 − 1) + (4 − 1) + 1 = **7**`],
  'os-dead-x1': ['bank', `Need: P0 (1, 1, 1), P1 (3, 2, 1), P2 (0, 1, 3), P3 (2, 3, 3). Free (2, 1, 2)
**P1 (1, 0, 0)**: free (1, 1, 2): P0, then (2, 1, 3): P2, then (4, 3, 4): P1, P3: safe
**P0 (1, 1, 1)**: P0 has all and gives back: (3, 1, 3): P2, then the others: safe
P1 (0, 1, 0): free (2, 0, 2): everybody needs R2: unsafe
P3 (0, 0, 1): P0 finishes, free (3, 1, 2): nobody can go on: unsafe`],
  'os-dead-x2': ['bank', `Need: 3, 3, 5, 2. Free 3: only P3 can be stopped
All orders: 4! = 24. P3 first: 3! = 6 fail
P3 second: after P1 or P4 free 5: fine. After P2 free 4: 2! = 2 fail
24 − 6 − 2 = **16**`],
  'os-dead-x3': ['bank', `Free (0, 1, 0): P2 (0, 1, 0) → (1, 1, 0). P4 (1, 1, 0) → (2, 1, 0)
P0 needs R3, P1 needs 2 R2, P3 needs R3: **three are deadlocked**
One more R3: (2, 1, 1): P0 → (2, 3, 1), P1, P3: **resolved**`],
  'os-dead-x4': ['rag', `P1 → R2 → P3 → R1 → P1: **a circle**
P2 asks for nothing and gives its R1 back: no deadlock
P2 asks for R3, which P1 holds: all three wait: **deadlock**
One copy each: **circle = deadlock**`],
  'os-dead-x5': ['rag', `Arrow X → Y: a thread asks for Y while it holds X
**AB, BC, CA**: A → B → C → A: a circle
DAB, DBA: both begin with D, so only one is inside: no deadlock. AB, BC, AC: no circle
**ABC, CB**: B → C and C → B: a circle`],
  'os-dead-x6': ['four', `**All at once at the start: no hold and wait**
**Only increasing numbers: no circular wait**`],
  'os-dead-x7': ['bank', `Need: P0 (2, 2, 0), P1 (2, 1, 2), P2 (1, 0, 3), P3 (3, 2, 1). Free (1, 1, x)
One R1 is free: only P2 can begin, and it needs 3 R3: x ≥ 3
Then (2, 2, 3): P0 → (3, 2, 5), P1 → (5, 2, 6), P3: safe
**3**`],
  /* CPU scheduling */
  'os-cp1': ['rules', `One long job in front, all short ones behind it
**FCFS**`],
  'os-cp2': ['times', `Turnaround: 15 − 2 = 13
13 − 6 = **7**`],
  'os-cp3': ['srtf times', `A 0–3, B 3–5, A 5–8, C 8–12, E 12–15, D 15–21
Turnaround: 8, 5 − 3 = 2, 12 − 5 = 7, 21 − 7 = 14, 15 − 10 = 5
(8 + 2 + 7 + 14 + 5) / 5 = **7.2** ms`],
  'os-cp4': ['srtf times', `P1 0–3, P2 3–6, P4 6–8, P1 8–12, P3 12–17
Waiting: 12 − 0 − 7 = 5, 0, 17 − 5 − 5 = 7, 0
(5 + 0 + 7 + 0) / 4 = **3** ms`],
  'os-cp5': ['rr', `FCFS: in the order of arrival
RR: P1, P2, P1, P3, P2, P1, P3, P2, P2: P1 ends at 11, P3 at 13, P2 at 16
**FCFS: P1, P2, P3. RR: P1, P3, P2**`],
  'os-cp6': ['srtf times', `FCFS waits: 0, 10, 12, 15: 37 / 4 = 9.25
SJF 1, 2, 3, 10 waits: 0, 1, 3, 6: 10 / 4 = 2.5
9.25 − 2.5 = **6.75**`],
  'os-cp7': ['starve rules', `**SRTF**: new short jobs always go first
**Priority without aging**: new important jobs always go first`],
  'os-cp8': ['rr', `(6 − 1) · 5 + 6 · 1 = 25 + 6 = **31** ms`],
  'os-cp-m1': ['hrrn times', `A 0–4. At 4: B (3 + 8) / 8 = 1.375, C (2 + 3) / 3 = 1.67: C 4–7
At 7: B (6 + 8) / 8 = 1.75, D (2 + 2) / 2 = 2: D 7–9, B 9–17
Waiting: A 0, B 8, C 2, D 2
(0 + 8 + 2 + 2) / 4 = **3**`],
  'os-cp-m2': ['guess', `0.5 · 8 + 0.5 · 12 = 10
0.5 · 4 + 0.5 · 10 = 7
0.5 · 10 + 0.5 · 7 = **8.5**`],
  'os-cp-m3': ['rr times', `First starts: 0, 4, 7, 11, 13 (B needs 3, D needs 2)
(0 + 4 + 7 + 11 + 13) / 5 = **7** ms`],
  'os-cp-m4': ['rules', `**SRTF: smallest average waiting time**
**RR with a huge quantum: FCFS**`],
  'os-cp-g1': ['srtf util', `I/O, CPU, I/O: A 3, 5, 2. B 6, 10, 4. C 12, 20, 8
CPU: idle 0–3, A 3–8, B 8–18, C 18–38, then I/O of C until 46
Idle: 3 + 8 = 11
11 / 46 = **23.9** percent`],
  'os-cp-g2': ['times', `A 0–2, B 2–5, D 5–7, C 7–11, A 11–15
Turnaround: 15, 5 − 2 = 3, 11 − 3 = 8, 7 − 5 = 2
(15 + 3 + 8 + 2) / 4 = **7**`],
  'os-cp-g3': ['rr', `A 0–2, B 2–4, A 4–6, C 6–8, B 8–9
B ends at **9**`],
  'os-cp-g4': ['rules', `Unknown lengths, short ones fast, nobody starves
**A multilevel feedback queue with aging**`],
  'os-cpu-x1': ['srtf rr times', `SRTF: A 0–1, B 1–5, D 5–6, C 6–8, E 8–11, A 11–17. Waits (10 + 0 + 3 + 1 + 2) / 5 = **3.2 ms**
SJF: A 0–7, D, C, E 10–13, B 13–17: B ends after E
RR: A, B, A, C, D, B, E, A, E, A: ends 17, 11, 8, 9, 16: (17 + 10 + 5 + 5 + 10) / 5 = 9.4
FCFS: ends 7, 11, 13, 14, 17: (7 + 10 + 10 + 10 + 11) / 5 = 9.6: **RR is smaller**
First turns in RR at 0, 2, 6, 8, 11: (0 + 1 + 3 + 4 + 5) / 5 = **2.6 ms**`],
  'os-cpu-x2': ['rr times', `A 0–4 (Q0), A 4–5 (Q1), B 5–9 (Q0), A 9–14 (Q1, 6 of its 8 used), C 14–17
A 17–19: the rest of its quantum, then Q2 with 5 left. B 19–24. A 24–29
Turnaround: A 29, B 24 − 5 = 19, C 17 − 14 = 3
(29 + 19 + 3) / 3 = **17** ms`],
  'os-cpu-x3': ['util', `CPU: P1 0–4, P2 4–6, P3 6–9. Device: P1 4–10, P2 10–15, P3 15–19
CPU again: P1 10–12, P2 15–18, P3 19–20
Busy: 4 + 2 + 3 + 2 + 3 + 1 = 15 of 20
15 / 20 = **75** percent`],
  'os-cpu-x4': ['util', `One cycle: 5 · (2 + 0.5) + 10 + 0.5 = 23 ms
Work: 5 · 2 + 10 = 20 ms
20 / 23 = **86.96** percent`],
  'os-cpu-x5': ['rr', `5q + 6 · 2 ≤ 100
q ≤ 88 / 5 = **17.6** ms`],
  'os-cpu-x6': ['rules srtf', `All there at the start: **SJF has the smallest average**
Quantum larger than all bursts: **RR = FCFS**
SRTF decides at each arrival: **preempted several times**`],
  'os-cpu-x7': ['srtf times', `x between 6 and 9: order 6, x, 9: waits 0, 6, 6 + x: (12 + x) / 3 = 7
x = **9**
x ≤ 6 would give 7.5: does not fit`],
  /* disk */
  'os-di1': ['sstf', `Near requests keep coming: **SSTF**`],
  'os-di2': ['disk', `One turn: 60000 / 12000 = 5 ms
5 / 2 = **2.5** ms`],
  'os-di3': ['sstf', `100 (0 away), 105 (5), 110 (5). From 110: 90 is 20 away, 135 is 25 away
90 comes after **3** requests`],
  'os-di4': ['head', `Up to 191, jump to 10, up to 47
(191 − 63) + (191 − 10) + (47 − 10) = 128 + 181 + 37 = **346**`],
  'os-di5': ['head', `SCAN goes down to 0, LOOK only to 14
Saved: 2 · 14 = **28**`],
  'os-di6': ['head', `One direction only, the same way for every place
**C-SCAN**`],
  'os-di7': ['disk', `One sector: 4 + 5 + 10 / 50 = 9.2 ms
20 · 9.2 = **184** ms`],
  'os-di-m1': ['geo', `12 surfaces · 4096 · 256 · 512 = 12 · 2^{29} bytes
12 · 2^{29} / 2^{30} = **6** GB`],
  'os-di-m2': ['geo', `(7 · 6 + 4) · 64 + 21
46 · 64 + 21 = **2965**`],
  'os-di-m3': ['head', `Down to 0: 60. Up to 150: 150
60 + 150 = **210**`],
  'os-di-m4': ['disk', `One turn: 60000 / 6000 = 10 ms, 500 · 512 = 256000 bytes
256000 · 100 = 25600000 bytes per second
= **25.6** MB`],
  'os-di-g1': ['head sstf', `FCFS: 50 + 102 + 56 + 76 + 117 + 62 + 34 = 497
SSTF 74, 61, 33, 18, 95, 120, 150: 4 + 13 + 28 + 15 + 77 + 25 + 30 = 192
497 − 192 = **305**`],
  'os-di-g2': ['head', `Up to the edge: 99 − 40 = 59. Jump: 99. Up to 35: 35
59 + 99 + 35 = **193**`],
  'os-di-g3': ['disk', `One sector: 10 / 200 = 0.05 ms. In 3.2 ms 3.2 / 0.05 = 64 sectors pass: 31 to 94
Sector 80 is gone: wait for the next turn. From the end of 30 to the end of 80: 50 sectors + one turn
50 · 0.05 + 10 = **12.5** ms`],
  'os-di-g4': ['sstf head', `SSTF: 120, 70, 50, 180: 20 + 50 + 20 + 130 = 220
Best: 70, 50, 120, 180: 30 + 20 + 70 + 60 = 180
220 − 180 = **40**`],
  'os-disk-x1': ['head sstf', `SSTF: 82 is 3 away: **82 first**
LOOK: (170 − 85) + (170 − 12) = 243. SCAN: (199 − 85) + (199 − 12) = 301
301 − 243 = **58 more**
C-LOOK: 85 + 158 + (82 − 12) = **313**`],
  'os-disk-x2': ['disk', `One turn: 60000 / 6000 = 10 ms, half: 5 ms
Track 1: 5 + 5 + 10 = 20. Track 2: 1 + 5 + 10 = 16. Track 3 (50 sectors): 1 + 5 + 5 = 11
20 + 16 + 11 = **47** ms`],
  'os-disk-x3': ['head sstf', `LOOK: 70 at 20, 90 at 40 (60 and 100 have come), 100 at 50, then 60, 30, 20
**Order 70, 90, 100, 60, 30, 20**
(100 − 50) + (100 − 20) = **130 cylinders**
SSTF takes the nearest each time: **the same order**`],
  'os-disk-x4': ['disk', `One sector: 10 / 100 = 0.1 ms
1.3 / 0.1 = **13** sectors`],
  'os-disk-x5': ['geo', `One cylinder: 16 · 64 = 1024 blocks
⌊123456 / 1024⌋ = 120
⌊199700 / 1024⌋ = 195
195 − 120 = **75**`],
  'os-disk-x6': ['head sstf', `**C-SCAN: more even waiting times than SCAN**
SSTF looks one step ahead only, so it is not always the shortest`],
  /* memory */
  'os-vm1': ['page', `8 KB = 2^{13} bytes: **13** bits`],
  'os-vm2': ['frag', `Any page fits into any frame: **Only internal fragmentation**`],
  'os-vm3': ['pt', `Offset 14, pages 2^{40 − 14} = 2^{26}
Entry: 48 / 8 = 6 bytes
6 · 2^{26} / 2^{20} = **384** MB`],
  'os-vm4': ['tlb', `p · fault time = 10^{7} / 10^{6} = 10 ns
20 + 10 = **30** ns`],
  'os-vm5': ['tlb', `Hit: 20 + 100 = 120. Miss: 20 + 2 · 100 = 220
One fault: 5000 + 0.2 · 5000 = 6000
0.95 · 120 + 0.05 · (220 + 0.1 · 6000) = 114 + 41 = **155** ns`],
  'os-vm6': ['fault', `First round: 100 faults, the last 4 pages stay
Backwards these 4 come first: 4 hits, 96 faults
100 + 96 = **196**`],
  'os-vm7': ['fault', `F for a fault: 7F 2F 7 3F 2 5F 3 4F 6F 7F 7 1F 5F 6 1
4 throws out 7, 6 throws out 2, 7 throws out 5, 1 throws out 3, 5 throws out 4
**9** faults`],
  'os-vm8': ['levels', `One table: 4096 / 4 = 1024 entries: 10 bits
Outer table 1, inner table for the first page 1, for the last page 1
3 · 4 = **12** KB`],
  'os-vm9': ['belady', `**LRU** and **Optimal** hold with more frames all they held before`],
  'os-vm10': ['holes', `Best fit: 212 → 300, 417 → 500, 112 → 200, 426 → 600: all placed
First fit: 212 → 500, 417 → 600: 426 finds nothing. Worst fit the same
**Best fit**`],
  'os-vm-m1': ['pt', `Frames: 2^{30 − 12} = 2^{18}
2^{18} · 8 / 2^{20} = **2** MB`],
  'os-vm-m2': ['fault', `LRU: F F F h F F F F F F F F: 11
Optimal: F F F h F F h h F F h h: 7
11 − 7 = **4**`],
  'os-vm-m3': ['seg', `530 < 600: allowed
1400 + 530 = **1930**`],
  'os-vm-m4': ['pt', `Frames: 2^{26 − 12} = 2^{14}: 14 bits
14 + 1 + 1 + 2 = **18** bits`],
  'os-vm-g1': ['arrp', `One row: 64 · 4 = 256 bytes, 512 / 256 = 2 rows per page
100 / 2 = 50 pages, and each column touches all of them
All must stay: **50** frames`],
  'os-vm-g2': ['tlb', `10 + 100 + (1 − h) · 100 ≤ 130
(1 − h) · 100 ≤ 20, so h ≥ 0.8
**80** percent`],
  'os-vm-g3': ['thrash', `Little CPU, much disk: thrashing
**Run fewer processes at once**`],
  'os-vm-g4': ['levels', `One inner table covers 1024 · 4 KB = 4 MB
3 MB to 13 MB touches the pieces 0, 4, 8, 12: 4 inner tables, 1 outer
5 · 4 = **20** KB`],
  'os-vm-x1': ['levels', `4096 / 8 = 512 entries. Last level covers 2 MB, middle level 1 GB
Last level: 3 MB → 2, 6 MB → 3, last 8 KB → 1: 2 + 3 + 1 = 6
Middle: three different GB: 3. Top: 1
6 + 3 + 1 = **10**`],
  'os-vm-x2': ['tlb', `5 + 80 + 0.1 · 3 · 80 = 109 ns
One fault: 0.6 · 4 + 0.4 · 8 = 5.6 ms = 5600000 ns
5600000 / 100000 = 56 ns
109 + 56 = **165** ns`],
  'os-vm-x3': ['fault', `FIFO: hits at the second 3, the second 2, the last 5: 13 − 3 = **10 faults**
LRU: 5 hits: 13 − 5 = 8. Clock: 4 hits: 13 − 4 = 9: **LRU has fewer than clock**
Optimal: 13 − 6 = **7**, and nobody is better`],
  'os-vm-x4': ['thrash', `Window of the last 4 references
Time 10: 4, 3, 4, 4, 4 → last four 3, 4, 4, 4: **{3, 4}**
Time 11: 4, 4, 4, 1: **{1, 4}**
Time 5: 2, 1, 3, 4: **4 is the largest size**`],
  'os-vm-x5': ['pt frag', `Entries · page size: **TLB reach doubles**
Half as many pages: **page table halves**
Half a page per process: **more internal fragmentation**`],
  'os-vm-x6': ['arrp', `One row 256 bytes, 2 rows per page: 32 pages per array
A and C row by row: 32 + 32 = 64 faults
B down the columns: 32 pages for 16 frames: every new page misses: 64 · 32 = 2048
64 + 2048 = **2112**`],
  'os-vm-x7': ['page seg', `0x5388 = 01 | 01 0011 1000 1000: segment 1, offset 0x1388 = 5000 < 9000
5000 = 4 · 1024 + 904: page 4, place 904
Page 4 → frame 19
19 · 1024 + 904 = **20360**`],
  'os-vm-x8': ['belady', `**LRU with n frames ⊆ LRU with n + 1 frames**
Optimal is the best: **F_{OPT}(n) ≤ F_{LRU}(n)**`],
  /* files */
  'os-fi1': ['fat', `Blocks: 2^{30 − 12} = 2^{18}
2^{18} / 8 = 2^{15} bytes
2^{15} / 1024 = **32** KB`],
  'os-fi2': ['alloc', `The whole chain must be read: **Linked**`],
  'os-fi3': ['inode', `P = 128 / 8 = 16
8 + 16 + 16² = 280 blocks
280 · 128 / 1024 = **35** KB`],
  'os-fi4': ['inode', `P = 4096 / 4 = 1024
(12 + 1024 + 1024²) · 4096 = 4299210752 bytes
4299210752 / 2^{30} ≈ 4.004: **4** GB`],
  'os-fi5': ['fat', `Blocks: 100 · 10^{6} / 10^{3} = 10^{5}
Table: 4 · 10^{5} bytes = 0.4 · 10^{6}
100 − 0.4 = **99.6**`],
  'os-fi6': ['alloc frag', `Any free block will do: linked and indexed
**II and III only**`],
  'os-fi7': ['reach', `Block ⌊300000 / 1024⌋ = 292
Direct 0–11, single 12–267, so double: 2 pointer blocks
2 + 1 = **3**`],
  'os-fi8': ['links', `**Hard link: same i-node**, **data stays while the count is above 0**
**Soft link: holds a path**`],
  'os-fi-m1': ['inode', `2 MB = 2048 blocks, P = 1024 / 4 = 256
2048 − 10 − 256 = 1782 left for the double part: ⌈1782 / 256⌉ = 7
Single 1, double 1, below it 7: 1 + 1 + 7 = **9**`],
  'os-fi-m2': ['alloc', `512 − 4 = 508 bytes of data per block
⌈10000 / 508⌉ = **20**`],
  'os-fi-m3': ['alloc', `**Contiguous**: start + k
**FAT in memory**: the chain is followed in memory
**Index block in memory**: look it up`],
  'os-fi-m4': ['path', `/ block, usr i-node, usr block, lib i-node, lib block, x.so i-node
**6** reads`],
  'os-fi-g1': ['inode', `P = 2048 / 8 = 256
12 + 256 + 256² = 65804 blocks
65804 · 2 / 1024 = **128.52** MB`],
  'os-fi-g2': ['fat', `Blocks: 2^{31 − 12} = 2^{19}: 19 bits need 3 bytes
2^{19} · 3 / 1024 = **1536** KB`],
  'os-fi-g3': ['reach', `Block ⌊70000000 / 1024⌋ = 68359
12 + 256 + 65536 = 65804 blocks up to double: so triple
3 + 1 = **4**`],
  'os-fi-g4': ['links', `a: 1, b: 2, soft link c: still 2, d: 3, rm a: 2
**2**`],
  'os-file-x1': ['inode', `3 MB / 4 KB = 768 data blocks, P = 4096 / 8 = 512
12 direct, 512 single (1 index block), left 768 − 524 = 244: double: 1 + 1 index blocks
768 + 1 + 2 = **771**`],
  'os-file-x2': ['fat', `5000 = 4 · 1024 + 904: file block 4, place 904
Chain: 5 → 9 → 2 → 12 → 7: disk block 7
7 · 1024 + 904 = **8072**`],
  'os-file-x3': ['path reach', `/ block 1, home i-node 1, home blocks 2, ana i-node 1, ana block 1, data.bin i-node 1: 7
⌊50000 / 4096⌋ = 12: beyond 10 direct ones: single: 1 pointer block + 1 data block
7 + 2 = **9**`],
  'os-file-x4': ['links', `a, b: i-node 1 (“one”). c: path “a”. d: a copy
rm a: count 1. New a: a new i-node with “two”
**b gives “one”**, **c gives “two”**, **the count of b’s i-node is 1**`],
  'os-file-x5': ['alloc', `Contiguous, at the beginning: move 60 blocks, each 1 read and 1 write: 2 · 60 + 1 = **121**
Linked, after block 20: read 20 blocks, write the new one and block 20 again: 20 + 2 = **22**
Indexed: only the new block: **1**
Removing the last linked block: read up to block 59, then write it: 60`],
  'os-file-x6': ['fat', `Bitmap: 65536 / 8 / 1024 = 8 blocks
List block: 1024 / 2 − 1 = 511 numbers
Fewer than 8 blocks: 7 · 511 = **3577**`],
  /* island exam */
  'os-b1': ['fork', `2^{4} = **16** lines`],
  'os-b2': ['sem', `Process 10 never waits and keeps adding tokens
So all 9 others can enter, and process 10 itself: 9 + 1 = **10**`],
  'os-b3': ['dl', `(3 − 1) + (5 − 1) + (2 − 1) + (4 − 1) + 1 = **11**`],
  'os-b4': ['srtf times', `P1 0–6, P2 6–8, P4 8–11, P3 11–19
Waiting: 0, 6 − 1 = 5, 8 − 3 = 5, 11 − 2 = 9
(0 + 5 + 5 + 9) / 4 = **4.75**`],
  'os-b5': ['tlb', `5 + 50 + 0.1 · 50 = **60** ns`],
  'os-b6': ['inode', `P = 2048 / 4 = 512
512² · 2 KB = 524288 KB = **512 MB**`],
  'os-b7': ['share', `Own for each thread: **program counter** and **registers**
Shared: page table and open files`],
  'os-b8': ['levels', `One table: 4096 / 8 = 512 = 2^{9} entries
Page number: 48 − 12 = 36 bits
36 / 9 = **4** levels`],
};
module.exports = { rules, how };
