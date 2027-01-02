/* Data of a question, printed the way GATE prints it: as a table, as code line by line, or as a system of equations. The question itself keeps its full sentence in the files of its subject,
   and here stands which part of the sentence makes room, so that tests/answers/tables.cjs can compare every number of the table with the sentence.
   id: [part that goes, words that stand there instead, table, numbers that are new]     ⋯ in the part means: everything up to the words behind it. ¤ is the place of the table
   topic:w0                                                                              the same for a worked example, counted from 0
   A table is written as 'head|head / cell|cell / cell|cell'. Six columns or more lie on their side: the first cell of each row is its name.
   Only for data: three things with two numbers each, a list of probabilities, rows of a relation. Two numbers stay in the sentence. */
{
const rows = s => s.replace(/(\d) (ms|ns|kg|m|[KMG]B)\b/g, '$1\u00a0$2').split(' / ').map(r => r.split('|'));
const line = (c, first) => `<tr>${c.map((x, i) => first || !i ? `<th>${x}</th>` : `<td>${x}</td>`).join('')}</tr>`;
const tab = s => `<div class="scroll"><table class="facts">${rows(s).map((r, i) => line(r, !i)).join('')}</table></div>`;
/* rel(name, rows): a relation. Two or more of them stand side by side */
const rel = (name, s) => { const [h, ...r] = rows(s); return GC.rows(name, h, r); };
const list = s => `<pre class="code">${s}</pre>`;
const code = list;
/* a Karnaugh map: fields with 1, fields that do not matter */
const map = (ones, free) => GC.fig(440, 262, `A Karnaugh map with A B at the left and C D above. Fields with 1: ${ones.join(', ')}. Fields that do not matter: ${free.join(', ')}`, GC.dlKit.kmap(92, 4, GC.dlKit.fill(ones, free, 4)));
const block = (...r) => `<p><span class="mx" style="grid-template-columns:repeat(${r[0].length},auto)" role="img" aria-label="matrix, rows ${r.map(x => [...x].join(' ')).join('; ')}">${r.join('').replace(/./g, '<i>$&</i>')}</span></p>`;

const DATA = {
  /* operating systems */
  'os-sync-x5': ['Three processes execute the correct ⋯ signal(S); signal(S);</b><br>', 'Three processes execute the correct code at the left. Two processes, because of a programming error, execute the code at the right.¤', code('Three processes:       Two processes:\nwait(S);               wait(S);\ncritical section       critical section\nsignal(S);             signal(S);\n                       signal(S);')],
  'os-sync-x7': ['Three processes H, M and L with ⋯ and never uses S. ', 'Three processes H, M and L share one CPU under preemptive priority scheduling. Each of them computes in the parts given below, one after the other. “With S” means that the process must hold the lock S during this part.¤', tab('Process|Priority|Arrival|Computing / H|high|2 ms|1 ms, 2 ms with S, 1 ms / M|medium|3 ms|5 ms, never with S / L|low|0 ms|1 ms, 4 ms with S, 1 ms')],
  'os-dead-x2': ['The processes P1, P2, P3 and P4 hold ⋯ respectively. ', 'The instances that four processes hold, and their maximum demands, are given below.¤', tab('Process|Holds|Maximum demand / P1|2|5 / P2|1|4 / P3|3|8 / P4|2|4')],
  'os-cp-m3': ['Five processes arrive ⋯ 2 and 8. ', 'Five processes arrive at time 0 in the order A to E.¤', tab('Process|A|B|C|D|E / Burst|10|3|6|2|8')],
  'os-cp-g3': ['A arrives at 0 ⋯ needing 2. ', 'Three processes arrive:¤', tab('Process|Arrival|Burst / A|0|5 / B|2|3 / C|4|2')],
  'os-cpu-x2': ['Three processes A, B and C arrive ⋯ respectively. ', 'Three processes arrive as given below.¤', tab('Process|Arrival time|CPU time / A|0 ms|17 ms / B|5 ms|9 ms / C|14 ms|3 ms')],
  'os-disk-x3': [', and requests for the cylinders 70 ⋯ at time 60 ms. ', '. The requests arrive as follows.¤', tab('Time of arrival|Cylinders / 0 ms|70, 30, 90 / 25 ms|60, 100 / 60 ms|20'), '0'],
  'os-vm-x1': ['3 MB starting at address 0 ⋯ of the address space. ', '¤', tab('Part|First address|Size / A|0|3 MB / B|1 GB (2<sup>30</sup>)|6 MB / C|8 KB before the end|8 KB')],
  'os-vm-x7': ['its page table maps the pages ⋯ in this order. ', 'its page table is given below.¤', tab('Page|0|1|2|3|4|5|6|7|8 / Frame|7|3|12|9|19|2|25|11|30'), '4 5 6 8'],
  'os-b2': ['Processes 1 to 9 repeat ⋯ V(mutex), critical section, V(mutex). ', 'Processes 1 to 9 run the code at the left. Process 10 was written wrongly and runs the code at the right.¤', code('Processes 1 to 9:       Process 10:\nwhile (1) {             while (1) {\n  P(mutex);               V(mutex);\n  critical section        critical section\n  V(mutex);               V(mutex);\n}                       }')],
  'os-cpu:w3': ['A needs CPU 3, ⋯ then CPU 3. ', 'They need these times, one after the other:¤', tab('Process|CPU|I/O|CPU / A|3|5|2 / B|4|2|3')],
  'os-vm:w0': ['The page table says: ⋯ in frame 7. ', 'The page table is:¤', tab('Page|0|1|2 / Frame|5|2|7')],
  /* computer organization */
  'co-is5': ['There are 4 instructions ⋯ register each. ', 'There are four kinds of instructions.¤', tab('How many|Registers named in each of them / 4|three integer registers / 8|two floating point registers / 14|one integer and one floating point register / N|one floating point register')],
  'co-is6': [': (1) ⋯ *x;', '.¤', list('(1)  A[I] = B[J];\n(2)  while (*A++);\n(3)  int temp = *x;')],
  'co-is-g4': [' with the code PUSH a, ⋯ SUB.', ' with this code:¤', code('PUSH a\nPUSH b\nADD\nPUSH c\nPUSH d\nADD\nMUL\nPUSH e\nSUB')],
  'coa-isa-x4': ['by the program PUSH A, ⋯ POP X. ', 'by the following program.¤', code('PUSH A\nPUSH B\nADD\nPUSH C\nPUSH D\nSUB\nMUL\nPOP  X')],
  'coa-isa-x6': ['The instructions fall into ⋯ instructions, respectively. ', 'The instructions fall into three classes. The table shows the clock cycles per instruction (CPI) of each class, and how many instructions of it the code of each compiler executes.¤', tab('Class|CPI|Compiler 1|Compiler 2 / A|1|6 · 10<sup>9</sup>|9 · 10<sup>9</sup> / B|2|2 · 10<sup>9</sup>|1 · 10<sup>9</sup> / C|4|1 · 10<sup>9</sup>|0.25 · 10<sup>9</sup>')],
  'co-ct3': ['They form 5 groups ⋯ active together. ', 'They form 5 groups, and the signals inside a group are never active together.¤', tab('Group|1|2|3|4|5 / Signals|20|70|2|10|23'), '1 3 4'],
  'coa-ctrl-x1': ['They form five groups with ⋯ 1 signals. ', 'They form five groups.¤', tab('Group|1|2|3|4|5 / Signals|3|7|10|20|1'), '2 4 5'],
  'coa-ctrl-x3': ['In addition, 40% ⋯ need 14. ', 'After that, the number depends on the instruction:¤', tab('Share of the instructions|40%|50%|10% / Further microinstructions|4|6|14')],
  'co-me3': ['Reading takes 1 ns when ⋯ 10 ns on a miss. ', 'The cache has these access times:¤', tab('|Hit|Miss / Read|1 ns|5 ns / Write|2 ns|10 ns')],
  'coa-mem-x1': ['The access times of the L1 ⋯ 80% hit in L2. ', 'The hit rate of a level counts only the accesses that reach this level.¤', tab('Level|Access time|Hit rate / L1 cache|1 ns|95% / L2 cache|8 ns|80% / Main memory|90 ns|all')],
  'co-me-g3': ['A system has L1 (1 ns ⋯ 90% of them.', 'A system searches L1, L2 and memory one after the other. The boss buys a bigger L2.¤', tab('Level|Access time|It finds / L1|1 ns|90% of all accesses / L2, before|10 ns|80% of the L1 misses / L2, now|10 ns|90% of the L1 misses / Memory|100 ns|the rest')],
  'co-b4': ['L1 takes 1 ns ⋯ takes 80 ns. ', 'L1, L2 and memory are searched one after another. The hit ratio of a level counts only the accesses that reach it.¤', tab('Level|Access time|Hit ratio / L1|1 ns|95% / L2|8 ns|75% / Memory|80 ns|all')],
  'co-pi6': ['ADD R1, R2, R3 is ⋯ R4, R1, R5. ', 'These two instructions follow each other:¤', code('ADD  R1, R2, R3\nSUB  R4, R1, R5')],
  'co-pi-g3': ['On a 1 GHz CPU, ⋯ 1000 MIPS against 667.', 'Two compilers translate the same program for a 1 GHz CPU.¤The salesman says X is better, because it reaches more MIPS.', tab('Compiler|Instructions|CPI|MIPS / X|5 × 10⁹|1|1000 / Y|3 × 10⁹|1.5|667')],
  /* databases */
  'db-ky-g2': ['The rows (id, mgr) are ⋯ (9, 5).', 'It has these rows:¤', rel('Emp', 'id|mgr / 1|– / 2|1 / 3|1 / 4|2 / 5|4 / 6|3 / 7|– / 8|7 / 9|5')],
  'db-key-x4': ['A: 1, 2, 3 ⋯ (25, NULL)<br>', '¤', rel('A', 'id / 1 / 2 / 3') + rel('B', 'id|a / 11|1 / 12|1 / 13|2 / 14|3') + rel('C', 'id|b / 21|11 / 22|12 / 23|13 / 24|14 / 25|NULL')],
  'db-key-x5': ['exactly the tuples<br> ⋯ 7, p).<br>', 'exactly the following tuples.¤', rel('r', 'A|B|C|D / 1|x|5|p / 2|y|5|p / 1|x|6|q / 3|y|6|q / 2|y|7|p')],
  'db-ra6': ['R1(A, B) has the rows ⋯ (4, 9). ', '¤', rel('R1', 'A|B / 1|5 / 3|7') + rel('R2', 'A|C / 1|7 / 4|9')],
  'db-ra10': ['R(A, B) has the rows ⋯ (3, 1). ', '¤', rel('R', 'A|B / 1|2 / 2|2 / 3|4 / 5|6') + rel('S', 'B|C / 2|7 / 2|8 / 4|9 / 3|1')],
  'db-ra-x2': ['Let R(A, B) contain ⋯ (30, 3). ', 'Consider the following relations R and S.¤', rel('R', 'A|B / 1|10 / 1|20 / 2|10 / 3|30 / 4|20') + rel('S', 'B|C / 10|1 / 10|2 / 20|1 / 30|3')],
  'db-ra-x6': ['Let r = {(1, a) ⋯ empty relation. ', 'Let r be the following relation, and let s be the empty relation.¤', rel('r', 'A|B / 1|a / 1|b / 2|a / 3|c / 3|a / 4|b')],
  'db-tc-x3': ['The relation P(a, b) ⋯ (5, 9). ', 'Consider the following relation P.¤', rel('P', 'a|b / 1|5 / 1|7 / 2|7 / 2|3 / 3|9 / 3|5 / 4|5 / 5|9')],
  'db-sql-x4': ['The table R(a, b) ⋯ (NULL, 3). ', 'Consider the following tables R and S.¤', rel('R', 'a|b / 1|10 / 1|20 / 2|10 / 3|NULL / 3|30 / 4|20') + rel('S', 'b|c / 10|1 / 10|2 / 20|1 / 30|NULL / NULL|3')],
  'db-sql-x6': ['The table R(x) contains ⋯ 1, 2, 2. ', 'Consider the following tables R and S.¤', rel('R', 'x / 1 / 1 / 2 / 3') + rel('S', 'x / 1 / 2 / 2')],
  'db-sql-x8': ['The table T(a, b) ⋯ (3, 4). ', 'The table T contains exactly the following rows.¤', rel('T', 'a|b / 1|2 / 3|4')],
  'db-sq12': ['The column R.x ⋯ 2 and NULL. ', '¤', rel('R', 'x / 1 / 2 / 3 / NULL') + rel('S', 'x / 2 / NULL')],
  'db-sq-m4': ['Reader has Asha ⋯ (2, B3, 2023). ', '¤', rel('Reader', 'rid|name / 1|Asha / 2|Ravi / 3|Mina') + rel('Loan', 'rid|book|yr / 1|B1|2024 / 1|B2|2023 / 2|B3|2023')],
  'db-tx10': ['The log of a bank: ⋯ (7) T2 commit. ', 'The log of a bank:¤', list('1  T1 start\n2  T1  B  old = 12000  new = 10000\n3  T1  M  old =     0  new =  2000\n4  T1 commit\n5  T2 start\n6  T2  B  old = 10000  new = 10500\n7  T2 commit')],
  'db-tx-m4': ['A log reads: ⋯ crash. ', 'The log of a database:¤', list('T1 start\nT1 write\nT2 start\nT1 commit\ncheckpoint (T2 active)\nT3 start\nT2 write\nT3 write\nT2 commit\nT4 start\nT4 write\ncrash')],
  'db-tx-g2': ['A transaction runs: ⋯ unlock(C).', 'A transaction runs these steps:¤', list('lock-S(A)\nread(A)\nlock-X(B)\nwrite(B)\nunlock(A)\nlock-X(C)\nwrite(C)\nunlock(B)\nunlock(C)')],
  'db-tx-g3': [': T1 start; ⋯ 80 to 60. ', ':¤', list('T1 start\nT1  A: 100 → 80\nT2 start\nT2  B:  50 → 70\nT1 commit\nT2  A:  80 → 60')],
  'db-txn-x1': [', where c<sub>i</sub> ⋯ c<sub>3</sub><br>', '. Time runs downwards.¤', rel('S', 'T1|T2|T3 / w(x)|| / |w(y)| / r(y)|| / |commit| / ||w(x) / commit|| / ||r(y) / ||commit')],
  /* networks */
  'cn-ro-m1': ['Router R has neighbours ⋯ C 1. ', 'Router R has three neighbours. They report their distances to D.¤', tab('Neighbour|Cost from R|Its distance to D / A|3|5 / B|1|9 / C|6|1')],
  'cn-route:w0': ['Router R has three neighbours: ⋯ Z says 7. ', 'Router R has three neighbours. They say how far it is to D.¤', tab('Neighbour|Cost from R|Its distance to D / X|2|9 / Y|5|4 / Z|3|7')],
  /* algorithms */
  'al-as-g4': ['With n = 1000 ⋯ 32 seconds.', '¤', tab('n|1000|2000|4000 / Time in seconds|2|8|32')],
  'al-ha6': ['slot 2: 42 ⋯ are empty.', '¤', tab('Slot|0|1|2|3|4|5|6|7|8|9 / Key|||42|23|34|52|46|33||'), '0 1 8 9'],
  'al-alb1': ['slot 2: 42 ⋯ slot 7: 33.', '¤', tab('Slot|0|1|2|3|4|5|6|7|8|9 / Key|||42|23|34|52|46|33||'), '0 1 8 9'],
  'al-gr2': ['Items are (5 kg ⋯ value 20). ', '¤', tab('Item|Weight|Value / 1|5 kg|50 / 2|6 kg|48 / 3|4 kg|20'), '1 2 3'],
  'al-gr4': ['Jobs as (start, finish): ⋯ (13, 16). ', 'Nine jobs are given.¤', tab('Job|1|2|3|4|5|6|7|8|9 / Start|1|2|4|1|5|8|9|11|13 / Finish|3|5|7|8|9|10|11|14|16'), '6'],
  'al-gr-m2': ['Talks as (start, end): ⋯ (7, 9). ', 'Six talks are planned.¤', tab('Talk|1|2|3|4|5|6 / Start|1|2|3|5|6|7 / End|4|5|6|7|8|9')],
  'al-gr-g3': ['The talks are (1, 5) ⋯ (6, 10).', 'The talks are:¤', tab('Talk|Start|End / A|1|5 / B|4|7 / C|6|10')],
  'al-gr6': ['A message uses only ⋯ and 0.08. ', 'A message uses only the letters P, Q, R, S and T, with these probabilities:¤', tab('Letter|P|Q|R|S|T / Probability|0.22|0.34|0.17|0.19|0.08')],
  'al-gr7': ['Four items have ⋯ (2, 24). ', 'Four items are given.¤', tab('Item|Weight|Value / A|10 kg|60 / B|7 kg|28 / C|4 kg|20 / D|2 kg|24')],
  'al-gr8': ['As (pay, deadline): ⋯ (1, 3). ', '¤', tab('Job|A|B|C|D|E / Pay|20|15|10|5|1 / Deadline|2|2|1|3|3')],
  'al-gr-g1': [': oil, 8 tonnes ⋯ worth 15.', '.¤', tab('Fuel|Tonnes|Worth / Oil|8|40 / Diesel|10|60 / Petrol|6|48 / Kerosene|5|15')],
  'al-gr-g2': ['As (pay, deadline): ⋯ (15, 3).', '¤', tab('Job|A|B|C|D|E / Pay|100|19|27|25|15 / Deadline|2|1|2|1|3')],
  'algo-greedy-x1': ['A text consists of ⋯ respectively. ', 'A text consists of six characters, which occur with the following frequencies.¤', tab('Character|p|q|r|s|t|u / Frequency|8%|9%|12%|14%|17%|40%')],
  'algo-greedy-x4': ['Four items are available: ⋯ value 105. ', 'Four items are available.¤', tab('Item|Weight|Value / 1|12 kg|60 / 2|18 kg|72 / 3|25 kg|110 / 4|30 kg|105')],
  'al-dp4': ['Items as (weight, value): ⋯ (5, 60). ', '¤', tab('Item|Weight|Value / A|3|30 / B|4|50 / C|5|60')],
  'al-dp-g1': ['A pole of length 1 m ⋯ 4 m for 9. ', 'The price depends on the length.¤', tab('Length|1 m|2 m|3 m|4 m / Price|1|5|8|9')],
  'al-dp-g4': ['The useful items, as ⋯ (3, 50). ', 'The useful items are:¤', tab('Item|Weight|Value / Tent|5 kg|10 / Stove|4 kg|40 / Rope|6 kg|30 / Medical kit|3 kg|50')],
  'algo-dp-x6': ['are searched 5, ⋯ respectively. ', 'are searched as often as given below.¤', tab('Key|k<sub>1</sub>|k<sub>2</sub>|k<sub>3</sub>|k<sub>4</sub> / Searches|5|1|3|6')],
  'algo-greedy:w0': ['Jobs: <b> ⋯ </b>. ', 'Six jobs are given.¤', tab('Job|A|B|C|D|E|F / Start|1|3|0|5|6|8 / Finish|4|5|6|7|10|11')],
  'algo-greedy:w2': ['Items are (10 kg ⋯ value 42). ', '¤', tab('Item|Weight|Value / A|10 kg|60 / B|5 kg|45 / C|6 kg|42')],
  'algo-greedy:w3': ['(pay, deadline): ⋯ </b>. ', '¤', tab('Job|A|B|C|D|E / Pay|50|40|35|20|30 / Deadline|1|1|2|3|3')],
  /* mathematics */
  'em-sy6': ['x<sub>1</sub> + x<sub>2</sub> ⋯ = 7. ', 'x<sub>1</sub> + x<sub>2</sub> − 2x<sub>3</sub> = 4<br>x<sub>1</sub> + 3x<sub>2</sub> − x<sub>3</sub> = 7<br>2x<sub>1</sub> + x<sub>2</sub> − 5x<sub>3</sub> = 7<br>'],
  'em-sy14': ['3x + 2y ⋯ + 7z = 0. ', '3x + 2y = 1<br>4x + 7z = 1<br>x + y + z = 3<br>x − 2y + 7z = 0<br>'],
  'em-sy16': ['x<sub>1</sub> + x<sub>2</sub> ⋯ = 4. ', 'x<sub>1</sub> + x<sub>2</sub> + 2x<sub>3</sub> = 1<br>x<sub>1</sub> + 2x<sub>2</sub> + 3x<sub>3</sub> = 2<br>x<sub>1</sub> + 4x<sub>2</sub> + αx<sub>3</sub> = 4<br>'],
  'em-sy-m2': ['x + y + z ⋯ 4z = k. ', 'x + y + z = 6<br>x + 2y + 3z = 14<br>2x + 3y + 4z = k<br>'],
  'em-sy-g1': ['Three bills: 1 bread, ⋯ cost 13.', 'Three bills:¤', tab('Bill|Breads|Cakes|Cookies|Cost / A|1|1|1|10 / B|2|1|3|18 / C|0|2|1|13'), '0'],
  'em-b2': ['For which a has x + y ⋯ a solution?', 'For which a has this system a solution?<br>x + y + z = 1<br>x + 2y + 4z = 3<br>x + 3y + 7z = a'],
  'em-ei23': ['The big 8 × 8 matrix has ⋯ Which one is an eigenvalue of it?', 'Which one is an eigenvalue of this 8 × 8 matrix? I is the 4 × 4 identity matrix.¤', block('AI', 'IA')],
  'em-ba10': ['In Guwahati the day is ⋯ or 0.01. ', 'The chance that Delhi is hot depends on the day in Guwahati.¤', tab('Guwahati|Chance of such a day|Then Delhi is hot with / hot|0.2|0.40 / medium|0.5|0.10 / cold|0.3|0.01')],
  'em-bay-x1': ['Three machines A, B and C ⋯ 5% for C. ', 'Three machines produce all the parts of a factory.¤', tab('Machine|Share of all parts|Defective among them / A|30%|2% / B|50%|3% / C|20%|5%')],
  'em-rv-m1': ['X is 1, 2 or 3 ⋯ and 0.3. ', 'X has this distribution:¤', tab('x|1|2|3 / P(X = x)|0.2|0.5|0.3')],
  'em-rv:w0': ['X is 0, 1 or 4 ⋯ 1/4, 1/4. ', 'X has this distribution:¤', tab('x|0|1|4 / P(X = x)|1/2|1/4|1/4')],
  'dm-mc-g2': ['S1 and S2 accept ⋯ P3 or P4.', '¤', tab('Student|S1|S2|S3|S4 / Accepts|P1|P1|P2 or P3|P3 or P4')],
  /* digital logic */
  'dl-km-m4': ['f(A, B, C, D) = ⋯ 0, 2, 5. ', 'The map shows f(A, B, C, D). In the fields with × the value does not matter.¤', map([1, 3, 7, 11, 15], [0, 2, 5])],
  'dl-b2': ['f(A, B, C, D) = ⋯ 2, 9, 14. ', 'The map shows f(A, B, C, D). In the fields with × the value does not matter.¤', map([0, 1, 4, 5, 8, 10], [2, 9, 14])],
  'dl-tab-x2': ['are P1 = (2, 3) ⋯ in brackets. ', 'are given below, together with the minterms that they cover.¤', tab('Prime implicant|P1|P2|P3|P4|P5 / Minterms|2, 3|3, 7|3, 11|9, 11|9, 13')],
  'dl-tab:w1': ['P covers 1 and 3, ⋯ 5 and 7. ', '¤', tab('Prime|P|Q|R / Covers|1, 3|3, 5|5, 7')],
  /* compilers */
  'cd-lx9': ['P lexer, Q parser ⋯ 4 constant folding.', '¤', tab('Phase|Word / P. lexer|1. syntax tree / Q. parser|2. token / R. intermediate code generator|3. parse tree / S. optimiser|4. constant folding')],
  'cd-rn7': ['a pointer type, ⋯ s loop.', '¤', tab('First|Second / a. pointer type|p. type conversion / b. activation record|q. dynamic data structure / c. repeat-until|r. recursion / d. coercion|s. loop')],
  'cd-rn3': ['Main contains the procedures ⋯ inside A2. ', 'The procedures of a program are written inside each other like this:¤', code('Main {\n  A1 { … }\n  A2 {\n    A21 { … }\n  }\n}')],
  'cd-rn-g2': ['Main contains P, ⋯ contains R. ', 'The procedures of a program are written inside each other like this:¤', code('Main {\n  P {\n    Q {\n      R { … }\n    }\n  }\n}')],
  'cd-sdt-x3': ['production:<br> ⋯ "3" }<br>', 'production.¤', tab('Production|Action / S → a S|print "1" / S → b S|print "2" / S → c|print "3"')],
  'cd-lr14': ['Two LR(1) rooms. ⋯ d, $.<br>', 'Two LR(1) rooms:¤', rel('', 'Room 1|Room 2 / X → c • X, c/d|X → c • X, $ / X → • c X, c/d|X → • c X, $ / X → • d, c/d|X → • d, $')]
};

const spot = cut => { const [a, b] = cut.split(' ⋯ '); return h => { const i = h.indexOf(a), j = b == null ? i + a.length : h.indexOf(b, i + a.length) + b.length; return i < 0 || b != null && j < i + a.length + b.length ? null : [i, j]; }; };
/* for the tests: what was there before, what stands there now, which ids found no place */
const was = {}, lost = [];
const print = (q, id) => { const e = DATA[id]; if (!e) return; const [cut, put, table = '', also = ''] = e, at = spot(cut)(q.q); if (!at) { lost.push(id); return; }
  const old = q.q.slice(...at), para = /^<p>/.test(q.q), many = table.split('<div class="scroll">').length > 2, T = many ? `<div class="duo">${table}</div>` : table;
  was[id] = { old, put: put.replace('¤', ' '), table, also }; q.q = (q.q.slice(0, at[0]) + put.replace('¤', para ? `</p>${T}<p>` : T) + q.q.slice(at[1])).replace(/<p>\s*<\/p>/g, ''); };
for (const q of GC.allQ()) { print(q, q.id); /* tables that were written one below the other */ q.q = q.q.replace(/(?<!<div class="duo">)(?:<div class="scroll"><table(?:(?!<\/table>)[\s\S])*<\/table><\/div>){2,}/g, m => `<div class="duo">${m}</div>`); }
for (const c of Object.values(GC.content)) for (const t of c.topics) (t.worked || []).forEach((w, i) => print(w, `${t.id}:w${i}`));
GC.printed = { ids: Object.keys(DATA), was, lost, spot };
}
