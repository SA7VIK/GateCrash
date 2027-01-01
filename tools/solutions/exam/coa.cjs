/* Computer Organization, the exam way: see dl.cjs for the form */
const rules = {
  modes: ['Addressing modes: the operand is', 'immediate: the number itself,  direct: M[A],  indirect: M[M[A]],  register indirect: M[R]', 'Indexed or base: M[R + A]. Auto-increment: M[R], then R moves on. Visits to memory: 0, 1, 2, 1, 1.'],
  pcrel: ['PC-relative jump', 'target = address of the next instruction + offset', 'If the offset counts instructions, multiply it by the length of one.'],
  field: ['Bits of a field', '⌈log_{2} k⌉ bits for k different things', 'What is left of the instruction is the immediate. n bits with a sign end at 2^{n − 1} − 1.'],
  expand: ['Expanding opcode', 'new patterns = spare patterns · 2^{freed bits}', 'Or: all bit patterns − the patterns used by the other kinds, divided by the patterns that one needs.'],
  stackm: ['Kinds of machines', 'stack: PUSH and POP name an address, ADD and MUL do not;   accumulator: one address each', 'A stack that grows down: PUSH lowers SP first.'],
  visits: ['Visits to memory', 'words of the instruction + visits of its operands', ''],
  endian: ['Byte order', 'big-endian: high byte first,   little-endian: low byte first', ''],
  time: ['CPU time', 'T = instructions · CPI / clock rate', 'CPI of a mix: sum of share · cycles. MIPS = clock rate in MHz / CPI.'],
  amdahl: ['Amdahl', 'speedup = 1 / ((1 − f) + f / s)', 'f: share of the old time that gets faster, s: how many times.'],
  /* ALU */
  sub: ['Subtract with an adder', 'A − B = A + B′ + 1', ''],
  ripple: ['Ripple-carry adder, n bits', 'T = (n − 1) · t_{carry} + t_{sum}', ''],
  flags: ['Flags', 'Z: result 0,  N: top bit 1,  C: carry out,  V = C_{in} ⊕ C_{out} of the sign column', 'C is for unsigned numbers, V for signed ones. Signed A < B after A − B: N ⊕ V = 1.'],
  look: ['Carry look-ahead', 'C_{i + 1} = G_{i} + P_{i}C_{i}', 'C_{k} written out has k + 1 terms.'],
  wrapn: ['n bits run over', 'real result − 2^{n}', 'Signed: −2^{n − 1} to 2^{n − 1} − 1. Unsigned: 0 to 2^{n} − 1.'],
  booth: ['Booth', 'operations = places where neighbouring bits differ', 'Write a 0 behind the multiplier. Ordinary method: number of 1s.'],
  bus: ['One bus', 'one value per step', 'R1 → Y,  R2 → ALU → Z,  Z → R3.'],
  /* control unit */
  fetch: ['Fetching an instruction', 'MAR ← PC;   MDR ← M[MAR], PC ← PC + 1;   IR ← MDR', ''],
  horiz: ['Horizontal microcode', '1 bit for each signal', 'Wide, no decoder, many signals at once.'],
  vert: ['Vertical microcode', '⌈log_{2}(k + 1)⌉ bits for a group of k signals', 'k + 1, if “none” must be possible. Otherwise ⌈log_{2} k⌉. Needs decoders.'],
  cmem: ['Control memory', 'address bits = ⌈log_{2}(all microinstructions)⌉', 'A shared fetch routine counts once.'],
  units: ['Control units', 'hardwired: fast, hard to change;   microprogrammed: slower, easy to change', ''],
  /* memory */
  hier: ['Average access time, one after the other', 'T = T_{1} + m_{1} · (T_{2} + m_{2} · T_{3})', 'm = 1 − hit rate of this level. Everybody pays level 1, only misses pay more.'],
  both: ['Average access time, both at once', 'T = h · T_{c} + (1 − h) · T_{m}', 'Also if the time of a miss is given as a whole.'],
  write: ['Write policies', 'write-through: every write goes to memory;   write-back: only a changed block that is replaced', 'Write-back needs a dirty bit, and memory may be old.'],
  refresh: ['Refresh of a DRAM', 'lost share = rows · t_{row} / refresh period', 'All chips refresh the same row together.'],
  chips: ['Memory from chips', 'number = (words / words of a chip) · (width / width of a chip)', 'Lines to every chip: log_{2}(words of a chip). Lines to the decoder: log_{2}(rows of chips).'],
  disk: ['Disk', 'T = seek + 1/2 turn + transfer', 'One turn = 60000 / rpm ms. Transfer = turn / sectors per track.'],
  size: ['Size of a disk', 'surfaces · tracks · sectors · bytes', 'Add the exponents of 2.'],
  inter: ['Interleaved banks', 'rounds · (address + bank time + words per round)', 'All banks search at the same time, the words come one after another.'],
  local: ['Locality', 'temporal: the same again soon,   spatial: the neighbours soon', 'Blocks use spatial, keeping them uses temporal locality.'],
  /* cache */
  addr: ['Address of a cache', 'tag | index | offset', 'offset = log_{2}(block size), index = log_{2}(sets), tag = the rest. Sets = cache / (block · ways).'],
  dirsz: ['Tag directory', 'lines · (tag + helper bits)', 'Helper bits for each set are added once per set.'],
  map: ['Where does a block go?', 'set = block number mod number of sets', 'Direct mapped: one line per set. Fully associative: one set.'],
  lru: ['Counting misses', 'write the blocks of each set, LRU throws out the one not used for the longest time', 'FIFO throws out the one that came first.'],
  array: ['Arrays in a cache', 'elements per block = block size / element size', 'In order: one miss per block. Addresses that differ by a multiple of cache / ways meet in the same set.'],
  three: ['Three kinds of misses', 'first visit: compulsory,   too little room: capacity,   wrong place: conflict', 'Compulsory = number of different blocks. Fully associative has no conflict misses.'],
  /* input and output */
  steal: ['DMA, cycle stealing', 'share = time of one transfer / time to collect it', ''],
  trips: ['DMA, number of starts', '⌈file / largest count⌉', 'An n-bit counter reaches 2^{n} − 1. Many books round this to 2^{n}.'],
  irq: ['CPU time for a device', 'share = events per second · time per event', 'With polling the CPU is busy the whole time of a transfer.'],
  prio: ['Interrupts', 'looked for after each instruction, the most urgent first', 'Daisy chain: nearest first. Vectored: the device sends a number for a table.'],
  dma: ['Ways of I/O', 'polling: the CPU asks,   interrupt: the device calls,   DMA: one interrupt for a whole block', 'Burst mode keeps the bus, cycle stealing takes one cycle at a time.'],
  /* pipeline */
  pipe: ['Pipeline, n instructions, k stages', 'cycles = k + n − 1 + stalls', 'Cycle time = slowest stage + latch.'],
  cpi: ['CPI with stalls', 'CPI = 1 + share · stalls', 'Add one product for each kind of trouble.'],
  speed: ['Speedup', 'old time per instruction / new time per instruction', 'Time per instruction = CPI · cycle time.'],
  haz: ['Hazards', 'structural: same hardware,   data: value not ready,   control: jump', 'RAW: read after write, the true one. WAR and WAW: only names, renaming removes them.'],
  fwd: ['Stalls for a value', 'no forwarding: ID waits for WB (2 stalls),   forwarding: only load-use (1 stall)', 'If WB writes in the first half and ID reads in the second half of a cycle.'],
};
const how = {
  'co-is1': ['modes', `The number itself stands in the instruction
**Immediate**`],
  'co-is2': ['field', `2^{6} = 64 is too small, 2^{7} = 128 is enough
**7** bits`],
  'co-is3': ['modes', `500(R1): M[500 + 20] = M[520] = 40
@500: M[M[500]] = M[700] = 900
40 + 900 = **940**`],
  'co-is4': ['field', `Opcode: 40 → 6 bits. Register: 24 → 5 bits, two of them
32 − 6 − 2 · 5 = **16** bits`],
  'co-is5': ['expand', `All patterns: 2^{16} = 65536
4 · 2^{12} + 8 · 2^{12} + 14 · 2^{10} = 16384 + 32768 + 14336 = 63488
Left: 65536 − 63488 = 2048, each needs 2^{6} = 64
2048 / 64 = **32**`],
  'co-is6': ['modes', `A[I]: start + index. *A++: read, then move on. *x: go to the address in x
**1 indexed, 2 auto-increment, 3 indirect**`],
  'co-is7': ['modes', `**Direct**: M[A], 1 visit. **Register indirect**: M[R], 1 visit
Immediate 0, memory indirect 2`],
  'co-is-m1': ['stackm', `LOAD A, MUL B, STORE T
LOAD C, MUL D, ADD T, STORE X
3 + 4 = **7**`],
  'co-is-m2': ['stackm', `The stack grows down: first make room, then write
**Auto-decrement: first lower SP, then write**`],
  'co-is-m3': ['expand', `Three addresses: 2^{4} = 16 patterns, 16 − 15 = 1 spare
Two: 1 · 2^{4} = 16, 16 − 14 = 2 spare
One: 2 · 2^{4} = **32**`],
  'co-is-m4': ['pcrel', `Next instruction: 1000 + 2 = 1002
1002 − 12 = **990**`],
  'co-is-g1': ['field', `Opcode 50 → 6 bits, registers 2 · 7 = 14 bits
32 − 6 − 14 = 12 bits
2^{11} − 1 = **2047**`],
  'co-is-g2': ['visits modes', `Instruction: 2 words, 2 visits
Memory indirect: 2 visits
2 + 2 = **4**`],
  'co-is-g3': ['modes', `Frame pointer = register, 12 = constant
**Base (displacement): register + constant**`],
  'co-is-g4': ['stackm', `After each step: 1, 2, 1, 2, 3, 2, 1, 2, 1
At most **3**`],
  'coa-isa-x1': ['expand', `Opcode of three addresses: 16 − 3 · 4 = 4 bits: 16 − 14 = 2 spare
Two: 2 · 16 = 32, 32 − 30 = 2 spare
One: 2 · 16 = 32, 32 − 31 = 1 spare
Zero: 1 · 16 = **16**`],
  'coa-isa-x2': ['pcrel', `Next instruction: 2048 + 4 = 2052
2000 − 2052 = −52 bytes
−52 / 4 = **−13** instructions`],
  'coa-isa-x3': ['modes', `Direct M[100] = 400. Memory indirect M[400] = **200**
Indexed M[100 + 200] = M[300] = **100**
Base M[100 + 300] = M[400] = 200. Register indirect M[200] = 500`],
  'coa-isa-x4': ['visits stackm', `PUSH and POP: 8 + 16 = 24 bits = 3 bytes, 5 of them. ADD, SUB, MUL: 1 byte
Instructions: 5 · 3 + 3 · 1 = 18
Data: A, B, C, D and X: 5 · 4 = 20
18 + 20 = **38** bytes`],
  'coa-isa-x5': ['endian', `Big: 12 34 56 78, so byte 101 is **0x34**
Little: 78 56 34 12, so the two bytes at 100 read as **0x5678**`],
  'coa-isa-x6': ['time', `1: 6 · 1 + 2 · 2 + 1 · 4 = 14 (· 10^{9} cycles), 14 / 2 = 7 s
2: 9 · 1 + 1 · 2 + 0.25 · 4 = 12, 12 / 2 = 6 s
7 − 6 = **1** s`],
  'coa-isa-x7': ['visits', `Outside the loop: 3 MOV and HALT: 4 fetches
One round: 5 fetches, 3 data visits: (R1)+, (R2)+, (R5)+
10 rounds: 10 · (5 + 3) = 80
4 + 80 = **84**`],
  /* ALU */
  'co-al1': ['sub', `B′: flip every bit. + 1: the first carry
**Flip every bit of B and set the carry to 1**`],
  'co-al2': ['ripple', `7 · 3 + 3 = **24** ns`],
  'co-al3': ['flags', `1000 + 1000 = 1 0000
Result 0000: **Z**. A 1 falls out: **C**
−8 − 8 = −16 does not fit: **V**`],
  'co-al4': ['ripple', `One full adder: XOR, AND, OR: 2.4 + 1.2 + 1.2 = 4.8 µs
Each waits for the one before it completely: 4 · 4.8 = **19.2** µs`],
  'co-al5': ['flags', `V is the XOR of both carries of the sign column
**When C₇ ⊕ C₆ is 1**`],
  'co-al6': ['look', `C_{4} = G_{3} + P_{3}G_{2} + P_{3}P_{2}G_{1} + P_{3}P_{2}P_{1}G_{0} + P_{3}P_{2}P_{1}P_{0}C_{0}
4 + 1 = **5** terms`],
  'co-al7': ['wrapn', `100 + 50 = 150, above 127
150 − 256 = **−106**`],
  'co-al-m1': ['flags', `0011 + 1010 + 1 = 1110
Top bit 1: **N**
No carry into or out of the sign column: V = 0, C = 0`],
  'co-al-m2': ['ripple', `Three blocks pass the carry, the last makes its sums
3 · 4 + 3 = **15** ns`],
  'co-al-m3': ['wrapn', `101 · 2 = 202, above 127
202 − 256 = **−54**`],
  'co-al-m4': ['flags', `Unsigned: **C**`],
  'co-al-g1': ['wrapn', `65530 + 10 = 65540
65540 − 65536 = **4**`],
  'co-al-g2': ['ripple', `31 · 2 + 3 = **65** ns`],
  'co-al-g3': ['flags', `0111 0000 + 0011 0000 = 1010 0000
Top bit 1: **N**. 112 + 48 = 160 > 127: **V**
No carry out: C = 0`],
  'co-al-g4': ['flags', `No overflow: N tells the sign. Overflow: N is wrong, V turns it
**N ⊕ V = 1**`],
  'coa-alu-x1': ['flags', `0x7C + 0x35 = 0xB1: 124 + 53 = 177 > 127: **C = 0, V = 1**
0x9A + 0xC4 = 0x15E: −102 − 60 = −162 < −128: **C = 1, V = 1**
0xB6 + 0x4A = 0x100: −74 + 74 = 0: **Z = 1, V = 0**`],
  'coa-alu-x2': ['look', `P and G: 1. Each of the 8 blocks passes the carry in 2: 8 · 2 = 16
Sum bit: 1
1 + 16 + 1 = **18**`],
  'coa-alu-x3': ['booth', `**0110 1110** | 0: 4 changes, 5 ones
**0011 1100** | 0: 2 changes, 4 ones
Single 1s are bad for Booth: each costs 2 changes`],
  'coa-alu-x4': ['amdahl', `P: 0.8 + 0.2 / 10 = 0.82
Q: 0.5 + 0.5 / k < 0.82, so k > 0.5 / 0.32 ≈ 1.56
Smallest whole number: **2**`],
  'coa-alu-x5': ['bus', `R1 → Y. R2 → ALU, sum → Z. Z → R3
**3** cycles`],
  'coa-alu-x6': ['flags', `**V = c_{n} ⊕ c_{n − 1}**
Different signs: the sum lies between them, **never an overflow**
Two negatives: 1 + 1 in the sign column, so **c_{n} = 1**`],
  /* control unit */
  'co-ct1': ['fetch', `The address goes to memory first
**MAR ← PC**`],
  'co-ct2': ['units', `A new instruction = a few new lines in the control memory
**Microprogrammed, because you only write new lines in the control memory**`],
  'co-ct3': ['horiz vert', `Horizontal: 20 + 70 + 2 + 10 + 23 = 125 bits
Vertical: 5 + 7 + 1 + 4 + 5 = 22 bits
125 − 22 = **103**`],
  'co-ct4': ['field cmem', `8 inputs: Y = 3
X = 26 − 13 − 3 = 10
2^{10} = 1024 words: **10, 3, 1024**`],
  'co-ct5': ['cmem', `120 · 6 + 4 = 724
2^{9} = 512 is too small, 2^{10} = 1024 is enough: **10** bits`],
  'co-ct6': ['horiz vert', `Horizontal: **many signals in one step**, and so **wider words**
Vertical: **needs decoders**`],
  'co-ct7': ['bus', `R1 → Y
R2 → ALU, sum → Z
Z → R3: **3** steps`],
  'co-ct-m1': ['vert', `7 + 1 = 8 → 3 bits, 15 + 1 = 16 → 4 bits, 3 + 1 = 4 → 2 bits
3 + 4 + 2 = **9** bits`],
  'co-ct-m2': ['units', `No control memory to read
**Hardwired, because the signals come straight from gates**`],
  'co-ct-m3': ['horiz vert units', `Horizontal: **many signals in one step**
Vertical: **decoders after the control memory**
Microprogrammed: **easier to change**`],
  'co-ct-m4': ['cmem', `50 · 4 + 3 = 203
2^{7} = 128 is too small, 2^{8} = 256 is enough: **8** bits`],
  'co-ct-g1': ['horiz vert', `16 free signals: 16 bits
Group of 8 with “none”: 9 codes, 4 bits. 4 · 4 = 16 bits
16 + 16 = **32** bits`],
  'co-ct-g2': ['units', `Only a memory can be rewritten
**A microprogrammed control unit whose control memory can be rewritten**`],
  'co-ct-g3': ['cmem', `256 · 8 + 8 = 2056
2^{11} = 2048 is just too small: **12** bits`],
  'co-ct-g4': ['fetch bus', `1: PC → MAR, read, PC + 4 → Z
2: Z → PC, memory works
3: MDR → IR. **3** steps`],
  'coa-ctrl-x1': ['horiz vert', `Horizontal: 3 + 7 + 10 + 20 + 1 = 41 bits
Vertical with “none”: 2 + 3 + 4 + 5 + 1 = 15 bits
41 − 15 = **26**`],
  'coa-ctrl-x2': ['field cmem', `12 + 2 = 14 choices: 4 bits. Address: 32 − 17 − 4 = 11 bits
2^{11} = 2048 words of 4 bytes
2048 · 4 = 8192 bytes = **8** KB`],
  'coa-ctrl-x3': ['time', `CPI before: 3 + 0.4 · 4 + 0.5 · 6 + 0.1 · 14 = 9
After: 9 − 1 = 8
1000 / 8 = **125** MIPS`],
  'coa-ctrl-x4': ['units horiz vert', `Hardwired: **faster**. Microprogrammed: **easy to change**
Horizontal: **longer words, more at the same time**
Vertical: **needs decoders**`],
  'coa-ctrl-x5': ['fetch', `MAR ← PC, then MDR ← M[MAR], then IR ← MDR: each needs the one before, so three cycles
PC ← PC + 1 may stand **in cycle 1, 2 or 3**: in cycle 1 both use the old PC
Not before MAR ← PC: then the wrong address goes out`],
  /* memory */
  'co-me1': ['local', `The same variable again and again: **Temporal locality**`],
  'co-me2': ['hier', `2 + 0.1 · 50 = **7** ns`],
  'co-me3': ['both', `Read: 0.9 · 1 + 0.1 · 5 = 1.4. Write: 0.9 · 2 + 0.1 · 10 = 2.8
Fetches are reads: 160 reads, 40 writes
(160 · 1.4 + 40 · 2.8) / 200 = 336 / 200 = **1.68** ns`],
  'co-me4': ['hier', `Behind L1: 8 + 0.1 · 90 = 17
Instructions: 2 + 0.2 · 17 = 5.4. Data: 2 + 0.1 · 17 = 3.7
0.6 · 5.4 + 0.4 · 3.7 = **4.72** ns`],
  'co-me5': ['refresh', `2^{14} · 50 ns = 819200 ns = 0.8192 ms
0.8192 / 2 = 0.4096 lost
100 − 40.96 = 59.04: **59** percent`],
  'co-me6': ['refresh', `All chips at once: only the rows of one chip count, 1K = 2^{10}
**100 × 2¹⁰ ns**`],
  'co-me7': ['disk', `Turn: 60000 / 10000 = 6 ms. Half: 3 ms. One sector: 6 / 600 = 0.01 ms
Each sector: 4 + 3 + 0.01 = 7.01 ms
2000 · 7.01 = **14020** ms`],
  'co-me8': ['chips', `128 / 16 = 8 rows, 32 / 4 = 8 side by side
8 · 8 = **64**`],
  'co-me-m1': ['both', `0.95 · 1 + 0.05 · 20 = **1.95** ns`],
  'co-me-m2': ['chips', `64 / 16 = 4 rows, 8 / 4 = 2 side by side
4 · 2 = **8**`],
  'co-me-m3': ['size', `2^{4} · 2^{9} · 2^{6} · 2^{9} = 2^{28} bytes
2^{28} / 2^{20} = **256** MB`],
  'co-me-m4': ['hier write', `Read: 2 + 0.1 · 20 = 4 ns. Write: always memory, 20 ns
0.75 · 4 + 0.25 · 20 = **8** ns`],
  'co-me-g1': ['inter', `One round of 8 banks
1 + 10 + 8 = **19** cycles`],
  'co-me-g2': ['disk', `Turn: 60000 / 12000 = 5 ms. Half: 2.5 ms. Sector: 5 / 500 = 0.01 ms
6 + 2.5 + 0.01 = **8.51** ms`],
  'co-me-g3': ['hier', `1 + 0.1 · (10 + 0.1 · 100)
1 + 0.1 · 20 = **3** ns`],
  'co-me-g4': ['refresh', `8192 · 100 ns = 819200 ns = 0.8192 ms
0.8192 / 64 = 0.0128 = **1.28** percent`],
  'coa-mem-x1': ['hier', `1 + 0.05 · (8 + 0.2 · 90)
1 + 0.05 · 26 = **2.3** ns`],
  'coa-mem-x2': ['inter', `16 words, 4 banks: 16 / 4 = 4 rounds
One round: 1 + 10 + 4 = 15
4 · 15 = **60** cycles`],
  'coa-mem-x3': ['chips', `Words: 256 KB / 2 bytes = 128K = 2^{17}
Chips: (128 / 32) · (16 / 4) = 4 · 4 = 16
Lines to every chip: 32K = 2^{15}: 15. To the decoder: 17 − 15 = 2
16 + 15 + 2 = **33**`],
  'coa-mem-x4': ['refresh', `8192 · 50 ns = 409600 ns = 0.4096 ms
0.4096 / 64 = 0.0064 = **0.64** percent`],
  'coa-mem-x5': ['hier write', `Miss: 0.25 · 60 + 60 + 2 = 77 ns
2 + 0.04 · 77 = 5.08
**5.1** ns`],
  'coa-mem-x6': ['both', `h · 2 + (1 − h) · 50 = 50 − 48h ≤ 5
h ≥ 45 / 48 = **0.9375**`],
  'coa-mem-x7': ['write local', `**Write-through: every write goes on to the next level**
**Blocks use spatial locality, keeping them uses temporal locality**`],
  /* cache */
  'co-ca1': ['map', `75 mod 16 = 75 − 4 · 16 = **11**`],
  'co-ca2': ['addr', `log_{2} 64 = **6** bits`],
  'co-ca3': ['addr', `Offset 5. Sets: 256 · 1024 / (32 · 4) = 2048, index 11
32 − 11 − 5 = **16** bits`],
  'co-ca4': ['dirsz', `Lines: 256 KB / 32 B = 8K
Each: 16 + 2 + 1 + 1 = 20 bits
20 · 8K = **160 Kbits**`],
  'co-ca5': ['map', `Set = j mod v. Each set has k lines, so it begins at (j mod v) · k
**(j mod v) × k to (j mod v) × k + (k − 1)**`],
  'co-ca6': ['map lru', `16 / 4 = 4 sets. All blocks with rest 0: 0, 4, 8, 216, 8, 48, 32, 92
48 throws out 0, 32 throws out 4, 92 throws out 216 (8 was used later)
Gone: **216**`],
  'co-ca7': ['array', `32 / 4 = 8 numbers in a block
1024 / 8 = **128** misses`],
  'co-ca8': ['addr', `Same size, twice the ways: half the sets
**Index one bit shorter**, **tag one bit longer**`],
  'co-ca-m1': ['map', `32 / 2 = 16 sets
100 mod 16 = 100 − 96 = **4**`],
  'co-ca-m2': ['addr', `Offset 6, no index
32 − 6 = **26** bits`],
  'co-ca-m3': ['lru', `1, 2, 3 miss. 1 hit. 4 misses, 1 goes out (it came first)
1 misses, 2 goes out. 5 misses
**6** misses`],
  'co-ca-m4': ['addr dirsz', `Lines: 16384 / 32 = 512: index 9, offset 5, tag 32 − 9 − 5 = 18
Each line: 18 + 2 = 20 bits
512 · 20 = **10240** bits`],
  'co-ca-g1': ['array', `One row: 64 · 4 = 256 bytes. 4096 / 256 = 16: row 16 meets row 0 again
64 rows in 16 places: each block is thrown out before the next column
Every read misses: 64 · 64 = **4096**`],
  'co-ca-g2': ['array', `A[i] and B[i] differ by 4 KB = size of the cache: always the same line
Each throws out the other one: 2 · 1024 = **2048** misses`],
  'co-ca-g3': ['three', `More room helps: capacity. Free placement does not help: no conflict
**Capacity misses**`],
  'co-ca-g4': ['map lru', `0, 8, 16, 24 mod 4 = 0: all in set 0, and it has 2 places
Each block is gone before it is asked for again: **7** misses`],
  'coa-cache-x1': ['addr dirsz', `Blocks: 65536 / 32 = 2048. Sets: 2048 / 4 = 512. Tag: 32 − 9 − 5 = 18
2048 · (18 + 2) = 40960 bits
512 · 6 = 3072 bits
(40960 + 3072) / 1024 = **43** Kbit`],
  'coa-cache-x2': ['three map lru', `Different blocks: 0, 3, 4, 8, 11, 12, 16, 19: **8 compulsory misses, always**
Fully associative: room for 8, no more misses: **8**
2-way, 4 sets: 0, 8, 4, 16, 12 share set 0, and 3, 19, 11 share set 3: every access misses, **14**`],
  'coa-cache-x3': ['array map', `Each array: 1 KB = 32 blocks. a, b, c begin at 0, 4096, 8192: the same lines
Direct: a[i], b[i], c[i] share one line: **every access is a miss**
2-way: three blocks, two places: every access misses, too, so not half as many
4-way: all fit: 3 · 32 = **96 misses**, only in the first round
b at 5120, c at 10240: 5120 − 4096 = 1024 and 10240 − 8192 = 2048: other lines, **96 misses**`],
  'coa-cache-x4': ['addr', `Page offset 12 bits, block offset 6: at most 6 index bits
2^{6} · 8 · 64 = 32768 bytes
= **32** KB`],
  'coa-cache-x5': ['addr three', `Index + offset = log_{2}(size / ways)
Ways · 2: **the tag gets one bit longer**
Block · 2, same ways: **the tag stays**
Larger blocks bring the neighbours: **fewer compulsory misses**`],
  'coa-cache-x6': ['array', `One row: 32 · 8 = 256 bytes. 4096 / 256 = 16: row 16 meets row 0
32 rows in 16 places: each block is gone before the next column
32 · 32 = **1024** misses`],
  'coa-cache-x7': ['addr', `16 bytes: last hex digit is the offset. 256 lines: the next two are the line
0x3B2F0: line 0x2F = 2 · 16 + 15 = **47**`],
  /* input and output */
  'co-io1': ['dma', `The CPU asks again and again
**Programmed I/O (polling)**`],
  'co-io2': ['prio', `**After it has finished the current instruction**`],
  'co-io3': ['prio', `The one that does most harm if it waits
**The CPU temperature sensor**`],
  'co-io4': ['trips', `2^{16} bytes = 64 KB in one go
29154 / 64 = 455.53: **456**`],
  'co-io5': ['irq', `One byte every 1 / 10000 s = 100 µs
Polling: busy for 100 µs. Interrupt: 4 µs
100 / 4 = **25**`],
  'co-io6': ['steal', `Collect 4 bytes: 4 / (2 · 10^{6}) s = 2 µs
Move them: 0.2 µs
0.2 / 2 = 0.1 = **10** percent`],
  'co-io7': ['dma', `The CPU gives **address and count**, and gets **one interrupt at the end**
Both share the memory: **the CPU may have to wait**`],
  'co-io-m1': ['irq', `4000000 / 16 = 250000 polls per second
250000 · 400 = 10^{8} cycles
10^{8} / 10^{9} = 0.1 = **10** percent`],
  'co-io-m2': ['dma', `**In burst mode the controller keeps the bus until the whole block is moved**`],
  'co-io-m3': ['irq', `10000 · 5 µs = 50000 µs = 0.05 s in every second
**5** percent`],
  'co-io-m4': ['prio', `The signal of the CPU passes the nearest one first
**The one nearest to the CPU on the chain**`],
  'co-io-g1': ['dma', `1024 / 4 = 256 cycles
256 · 50 = 12800 ns = **12.8** µs`],
  'co-io-g2': ['irq', `10 µs of every 2000 µs
10 / 2000 = 0.005 = **0.5** percent`],
  'co-io-g3': ['prio', `Higher interrupts lower. Equal and lower ones wait
**The power routine interrupts the timer routine. The new timer interrupt waits until both are done**`],
  'co-io-g4': ['trips', `2^{12} words · 4 bytes = 16384 bytes = 2^{14}
2^{20} / 2^{14} = **64**`],
  'coa-io-x1': ['steal', `Collect 4 bytes: 4 / (8 · 10^{6}) s = 0.5 µs = 500 ns
50 / 500 = 0.1 = **10** percent`],
  'coa-io-x2': ['irq', `One byte every 1 / 10000 s = 100 µs
100 / 4 = **25**`],
  'coa-io-x3': ['trips', `Largest count: 2^{16} − 1 = 65535
2^{20} / 65535 = 16.0002…: one more start is needed
**17**`],
  'coa-io-x4': ['prio', `**Vectored: the device leads to its routine**
**The current instruction is finished first**`],
  'coa-io-x5': ['irq', `40000000 / 8000 = 5000 blocks per second
5000 · (800 + 700) = 7500000 cycles
7500000 / 500000000 = 0.015 = **1.5** percent`],
  /* pipeline */
  'co-pi1': ['pipe', `5 + 20 − 1 = **24** cycles`],
  'co-pi2': ['haz', `Two instructions want the same memory: **Structural hazard**`],
  'co-pi3': ['speed', `Old: 4 / 2.5 = 1.6 ns. New: 1 / 2 = 0.5 ns
1.6 / 0.5 = **3.2**`],
  'co-pi4': ['pipe', `Cycle: 10 + 1 = 11 ns. I1 to I4 and I9 to I12 run: n = 8
The branch is known after stage 4: 3 stalls
(5 + 8 − 1 + 3) · 11 = 15 · 11 = **165 ns**`],
  'co-pi5': ['cpi speed', `New CPI: 1 + 0.25 · 2 = 1.5
6 / 1.5 = **4**`],
  'co-pi6': ['fwd', `ADD writes in cycle 5, SUB wants to read in cycle 3
5 − 3 = **2** stalls`],
  'co-pi7': ['haz', `R1: I1 writes, I2 reads: **RAW from I1 to I2**
I1 and I3 both write R1: **WAW from I1 to I3**
I2 reads R1, I3 writes it later: **WAR from I2 to I3**`],
  'co-pi8': ['pipe fwd', `n = 4, k = 5: 5 + 4 − 1 = 8
Load and direct use: LW–ADD twice: 2 stalls
8 + 2 = **10** cycles`],
  'co-pi-m1': ['time', `2 · 10^{9} · 1.5 / (3 · 10^{9}) = **1** s`],
  'co-pi-m2': ['time', `2500 / 1.25 = **2000** MIPS`],
  'co-pi-m3': ['amdahl', `f = 0.8, s = 4
1 / (0.2 + 0.8 / 4) = 1 / 0.4 = **2.5**`],
  'co-pi-m4': ['cpi', `Wrong guesses: 0.2 · 0.4 = 0.08
1 + 0.08 · 2 = **1.16**`],
  'co-pi-g1': ['time', `A: 2 / 2 = 1. B: 0.8 · 2.5 / 3 = 0.6667
1 / 0.6667 = **1.5**`],
  'co-pi-g2': ['amdahl', `f = 0.3, s = 10
1 / (0.7 + 0.3 / 10) = 1 / 0.73 = **1.37**`],
  'co-pi-g3': ['time', `X: 5 · 1 / 1 = 5 s. Y: 3 · 1.5 / 1 = 4.5 s
The faster one: **4.5** s`],
  'co-pi-g4': ['pipe', `Without: 100 · (20 + 25 + 30 + 20 + 25) = 12000 ns
With: cycle 30 + 5 = 35 ns, (5 + 100 − 1) · 35 = 3640 ns
12000 / 3640 = **3.3**`],
  'coa-pipe-x1': ['pipe fwd', `5 instructions: 5 + 5 − 1 = 9 cycles without trouble
No forwarding: add waits 2 for lw, sub waits 2 for add, sw waits 2 for sub: 9 + 6 = 15
Forwarding: only lw–add costs 1: 9 + 1 = 10
15 − 10 = **5**`],
  'coa-pipe-x2': ['cpi speed', `CPI = 1 + 0.2 · 0.3 · 1 + 0.15 · 0.4 · 2 = 1.18
Old: 5 / 2.5 = 2 ns. New: 1.18 / 2 = 0.59 ns
2 / 0.59 = **3.39**`],
  'coa-pipe-x3': ['haz', `I1 reads R2, I3 writes it: **WAR I1 → I3**
I1 and I4 write R1: **WAW I1 → I4**
I4 reads only R7 and R8: it has no true dependence, so **renaming removes all of them**`],
  'coa-pipe-x4': ['pipe', `EX is the narrow place, one after another: 3 + 6 + 1 + 1 = 11 cycles
Before it IF and ID: 2. After it WB: 1
2 + 11 + 1 = **14** cycles`],
  'coa-pipe-x5': ['cpi', `Run 1 from state 0: T wrong, T wrong, T right, N wrong: 3 wrong, state 2
Runs 2 to 10 from state 2: T, T, T right, N wrong, back to state 2: 1 wrong each
3 + 9 · 1 = **12**`],
  'coa-pipe-x6': ['pipe', `Before: 200 + 20 = 220 ps. After: slowest 160 + 20 = 180 ps
220 / 180 = 1.2222
**22.2** percent more`],
  'coa-pipe-x7': ['pipe haz', `**More instructions per second, but one instruction is not faster**
Even slower, because of the latches`],
  /* island exam */
  'co-b1': ['expand', `2^{4} = 16 patterns, 16 − 10 = 6 spare
6 · 2^{4} = **96**`],
  'co-b2': ['modes', `Read M[R], then move R on
**Auto-increment**`],
  'co-b3': ['addr dirsz', `Lines: 131072 / 64 = 2048. Sets: 2048 / 8 = 256: index 8, offset 6
Tag: 32 − 8 − 6 = 18
2048 · 18 / 1024 = **36** Kbits`],
  'co-b4': ['hier', `1 + 0.05 · (8 + 0.25 · 80)
1 + 0.05 · 28 = **2.4** ns`],
  'co-b5': ['pipe', `6 + 100 − 1 + 10 = **115** cycles`],
  'co-b6': ['write', `A changed block goes to memory **only when it is replaced**
So it **needs a dirty bit**, and **memory can be older than the cache**`],
  'co-b7': ['cpi', `Decided after stage 3: 2 instructions are thrown away
1 + 0.25 · 2 = **1.5** ns`],
  'co-b8': ['prio', `**The device sends a number that picks an address from a table**`],
};
module.exports = { rules, how };
