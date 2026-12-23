/* The sea map: subjects (official GATE CS syllabus, last checked against the paper named in config.js), island art, the boat and the Gate */
{
const { $, $$, esc } = GC;
/* avg = average marks 2020-2026 worked out from gateexam.info's per-year estimates; yrs = 2020..2026 (midpoints where a year had two shifts) */
GC.subjects = [
  { id: 'pds', name: 'Programming & Data Structures', short: 'Programming & DS', place: 'The Stackyard', avg: 10.9, yrs: [12, 6, 9, 11, 13, 14, 11], col: '#F58A1F', open: true, line: 'A busy cargo port. Containers are stacks, trains are linked lists, and the heaviest crate is always the boss.',
    topics: ['C programming and pointers*', 'Recursion*', 'Arrays', 'Stacks and queues*', 'Linked lists', 'Binary trees*', 'Binary search trees*', 'Binary heaps*', 'Graphs'] },
  { id: 'algo', name: 'Algorithms', short: 'Algorithms', place: 'The Speedway', avg: 7, yrs: [6, 11, 7, 6, 5, 6, 8], col: '#E23B1E', open: true, line: 'A racing circuit where every algorithm is a car and big-O decides who wins.',
    topics: ['Asymptotic time and space*', 'Searching and sorting*', 'Hashing*', 'Divide and conquer, recurrences*', 'Greedy', 'Dynamic programming*', 'Graph traversals', 'Minimum spanning trees*', 'Shortest paths*'] },
  { id: 'dm', name: 'Discrete Mathematics', short: 'Discrete Maths', place: 'The Standing Stones', avg: 8.4, yrs: [10, 9, 12, 6, 9, 7.5, 5], col: '#7BAF3A', open: true, line: 'An old circle of stones carved with riddles about logic, counting and graphs.',
    topics: ['Propositional logic*', 'First-order logic*', 'Sets, relations and functions*', 'Partial orders and lattices', 'Monoids and groups*', 'Graphs, paths and trees*', 'Matching, colouring and covers*', 'Counting*', 'Recurrences and generating functions*'] },
  { id: 'toc', name: 'Theory of Computation', short: 'Theory of Comp.', place: 'The Robot Theatre', avg: 7.9, yrs: [9, 9, 7, 9, 8, 7, 6], col: '#C94F7C', open: true, line: 'Wind-up robots that can only say yes or no. Work out which robot can solve which riddle.',
    topics: ['Finite automata*', 'Regular expressions*', 'Regular languages and the pumping lemma*', 'Context-free grammars*', 'Push-down automata', 'Context-free languages*', 'Turing machines', 'Undecidability*'] },
  { id: 'cd', name: 'Compiler Design', short: 'Compilers', place: "The Translator's Tower", avg: 5.1, yrs: [4, 8, 4, 5, 5, 4.5, 5], col: '#B9783F', open: true, line: 'One tower, many floors. A sentence goes in at the top and machine code walks out of the door.',
    topics: ['Lexical analysis', 'Grammars and top-down parsing*', 'Bottom-up parsing*', 'Syntax-directed translation*', 'Runtime environments', 'Intermediate code generation', 'Local optimisation', 'Data flow analysis*'] },
  { id: 'dl', name: 'Digital Logic', short: 'Digital Logic', place: 'Lantern Town', avg: 4.9, yrs: [4, 4, 3, 6, 5, 5.5, 6.5], col: '#FFD24A', open: true, line: 'Every house has switches and every lantern is a Boolean function.',
    topics: ['Boolean algebra and gates*', 'Karnaugh maps*', 'Prime implicants and the table method', 'Multiplexers and decoders*', 'Adders and delays', 'Latches and flip-flops', 'Counters and state machines*', 'Numbers and two’s complement*', 'Floating point numbers*'] },
  { id: 'coa', name: 'Computer Organisation & Architecture', short: 'Computer Org.', place: 'The Steamworks', avg: 10.6, yrs: [11, 10, 9, 12, 12, 10, 10], col: '#8C97A8', open: true, line: 'A factory line of instructions. Keep the belts moving and the shelves close by.',
    topics: ['Instruction sets and addressing modes*', 'ALU design', 'Control unit: hardwired and microprogrammed', 'Memory hierarchy and performance*', 'Cache mapping*', 'Interrupts and DMA', 'Pipelining and hazards*'] },
  { id: 'os', name: 'Operating Systems', short: 'Operating Systems', place: 'The Grand Hotel', avg: 8.4, yrs: [10, 7, 9, 7, 9, 9.5, 7.5], col: '#5B6FD6', open: true, line: 'Too many guests, too few rooms, one lift. You are the manager.',
    topics: ['System calls, processes and threads', 'Inter-process communication', 'Concurrency and synchronisation*', 'Deadlock*', 'CPU scheduling*', 'I/O scheduling', 'Memory management and virtual memory*', 'File systems'] },
  { id: 'db', open: true, name: 'Databases', short: 'Databases', place: 'The Great Library', avg: 7, yrs: [8, 8, 7, 5, 7, 7.5, 6.5], col: '#2E9C86', line: 'A library where every book has one right shelf, and two readers must never spoil one page.',
    topics: ['ER model', 'Keys and integrity constraints*', 'Relational algebra*', 'Tuple calculus', 'SQL*', 'Normal forms*', 'Files and indexes', 'B and B+ trees*', 'Transactions and concurrency control*'] },
  { id: 'ga', open: true, name: 'General Aptitude', short: 'Aptitude', place: 'The Bazaar', avg: 15, size: 8.5, yrs: [15, 15, 15, 15, 15, 15, 15], col: '#B8409C', line: 'A busy market where every stall hides a sum, a sentence or a puzzle. Every paper has exactly 15 marks here.',
    topics: ['Grammar, words and analogies*', 'Reading and sentence order', 'Percentages, ratios and averages*', 'Numbers, powers and logs*', 'Counting and chance*', 'Shapes, areas and volumes', 'Charts and tables*', 'Logic and reasoning*', 'Folding, turning and mirrors'] },
  { id: 'cn', open: true, name: 'Computer Networks', short: 'Networks', place: 'Signal Point', avg: 7.9, yrs: [6, 7, 11, 8, 7, 8.5, 7.5], col: '#3A93E0', line: 'A lighthouse that posts letters across the sea, loses some, and sends them again.',
    topics: ['Layering', 'Switching and performance metrics*', 'Error detection', 'Medium access control and Ethernet*', 'Distance vector and link state routing*', 'IPv4: CIDR, fragmentation, NAT*', 'TCP and flow control*', 'TCP congestion control*', 'Socket API, DNS and HTTP'] },
  { id: 'em', name: 'Engineering Mathematics', short: 'Engg. Maths', place: 'The Observatory', avg: 6.4, yrs: [5, 6, 7, 4, 6.5, 8.5, 7.5], col: '#9A78C9', open: true, line: 'Point the telescope at matrices, slopes and chance.',
    topics: ['Matrices and determinants', 'Linear equations and LU*', 'Eigenvalues and eigenvectors*', 'Limits, continuity and derivatives', 'Maxima, minima and mean value', 'Integration', 'Probability and Bayes*', 'Random variables, mean and spread*', 'Famous distributions*'] }
];
GC.sub = id => GC.subjects.find(s => s.id === id);

/* ---- boats: one per rank ---- */
const N = '#14284B';
const boats = [
  '<path d="M-34 4h68l-5 12h-58z" fill="#A8672E"/><path d="M-34 4h68v4h-68z" fill="#C98445"/><path d="M-12 4v12M10 4v12" stroke="#7A4517" stroke-width="3"/><path d="M0 4v-46" stroke="#7A4517" stroke-width="5"/><path d="M3-42q26 14 2 32z" fill="#FFF6DF"/>',
  '<path d="M-36 0h72q-6 20-20 20h-32q-16 0-20-20z" fill="#E23B1E"/><path d="M-36 0h72l-1 6h-70z" fill="#FF7A5C"/><path d="M0 0v-50" stroke="#7A4517" stroke-width="5"/><path d="M4-50q34 22 2 44z" fill="#fff"/>',
  '<path d="M-38-2h78q-6 24-22 24h-36q-16 0-20-24z" fill="#14284B"/><path d="M-38-2h78l-2 7h-74z" fill="#FFC72C"/><path d="M0-2v-60" stroke="#7A4517" stroke-width="5"/><path d="M4-62l38 52h-38z" fill="#fff"/><path d="M4-48l10 0 10 14h-20zM4-24h28l8 12h-36z" fill="#E23B1E"/><path d="M-4-54l-26 44h26z" fill="#FFE1A0"/>',
  '<path d="M-44-4h88q-4 28-24 28h-40q-20 0-24-28z" fill="#0F7F86"/><path d="M-44-4h88l-1 7h-86z" fill="#FFF6DF"/><path d="M-16-4v-58M16-4v-66" stroke="#7A4517" stroke-width="5"/><path d="M-34-56q22 8 34 0v38q-14 8-34 0z" fill="#FFC72C"/><path d="M0-64q18 8 36 0v46q-18 8-36 0z" fill="#fff"/>',
  '<path d="M-52-18l14 8h74l16-14-8 36q-4 14-20 14h-48q-16 0-20-14z" fill="#8A4A1C"/><path d="M-48-4h92l-2 7h-88z" fill="#FFC72C"/><path d="M-20-10v-58M14-10v-70" stroke="#5F3210" stroke-width="5"/><path d="M-42-62q22 9 42 0v44q-20 9-42 0z" fill="#FFF6DF"/><path d="M-8-72q24 10 46 0v52q-22 10-46 0z" fill="#E23B1E"/><path d="M14-80h20l-6 6 6 6h-20z" fill="#14284B"/><g fill="#14284B"><circle cx="-24" cy="11" r="4"/><circle cx="-4" cy="11" r="4"/><circle cx="16" cy="11" r="4"/></g>',
  '<path d="M-54-20l14 8h76l18-16-8 40q-4 14-20 14h-50q-18 0-22-14z" fill="#F2A900"/><path d="M-50-4h98l-2 8h-94z" fill="#FFE27A"/><path d="M-20-10v-62M14-10v-76" stroke="#8A4A1C" stroke-width="5"/><path d="M-44-66q24 9 46 0v48q-22 9-46 0z" fill="#fff"/><path d="M-10-80q26 10 50 0v58q-24 10-50 0z" fill="#fff"/><path d="M15-64l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#F2A900"/><path d="M14-86h22l-6 6 6 6h-22z" fill="#E23B1E"/><g fill="#8A4A1C"><circle cx="-26" cy="12" r="4"/><circle cx="-4" cy="12" r="4"/><circle cx="18" cy="12" r="4"/></g>',
  '<path d="M-50-6q4 30 30 30h40q30 0 36-34l6-34q2-18-14-20l-18 4 4 8 12 0q4 4 0 14l-12 32z" fill="#0B6B4F"/><path d="M-50-6q-12-6-8-22l12 6 6 16z" fill="#0B6B4F"/><path d="M-50-6h92l-2 8h-88z" fill="#FFC72C"/><circle cx="42" cy="-56" r="3" fill="#fff"/><path d="M44-64l4-12 6 10zM54-62l10-8v12z" fill="#E23B1E"/><path d="M-6-6v-74" stroke="#7A4517" stroke-width="5"/><path d="M-36-74q30 10 60 0v46q-30 12-60 0z" fill="#fff"/><path d="M-24-71q4 22 0 46l10 2q4-24 0-47zM2-70q4 24 0 47l10-2q4-24 0-47z" fill="#E23B1E"/><g fill="#FFC72C" stroke="#14284B" stroke-width="2"><circle cx="-28" cy="8" r="7"/><circle cx="-8" cy="8" r="7"/><circle cx="12" cy="8" r="7"/></g>',
  '<ellipse cx="0" cy="-54" rx="56" ry="30" fill="#E23B1E"/><path d="M-56-54q56-26 112 0-56 24-112 0z" fill="#FFC72C"/><path d="M-50-40q50 34 100 0-14 16-50 16t-50-16z" fill="#A3290F"/><path d="M-50-60l-14-18v44zM-28-30l-4 32M28-30l4 32M0-24v26" stroke="#14284B" stroke-width="3" fill="#1F5FBF"/><path d="M-36 0h72q-4 24-20 24h-32q-16 0-20-24z" fill="#8A4A1C"/><path d="M-36 0h72l-1 6h-70z" fill="#FFE1A0"/><g fill="#CDEBF0"><circle cx="-16" cy="13" r="4"/><circle cx="0" cy="13" r="4"/><circle cx="16" cy="13" r="4"/></g><path d="M36 10h12M48 0v20" stroke="#14284B" stroke-width="4"/>'];
GC.boat = (r, w = 100) => `<svg class="boatpic" viewBox="-64 -96 128 130" width="${w}" role="img" aria-label="${GC.ranks[r].ship}">${boats[r]}</svg>`;

/* ---- landmarks, drawn standing on (0,0) ---- */
const win = (x, y, w = 6, h = 8, f = '#FFE27A') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
const L = {
  pds: `<path d="M26 0v-84M40 0v-84" stroke="#B3360F" stroke-width="5"/><path d="M26-12l14-16M26-36l14-16M26-60l14-16" stroke="#B3360F" stroke-width="3"/><path d="M-38-86h86v8h-86z" fill="#E23B1E"/><path d="M33-86v-14l-40 14M33-100l15 14" stroke="#B3360F" stroke-width="3" fill="none"/><path d="M-24-78v22" stroke="${N}" stroke-width="2"/><rect x="-40" y="-56" width="32" height="16" fill="#FFC72C"/><rect x="-46" y="-18" width="34" height="18" fill="#1F5FBF"/><rect x="-10" y="-18" width="30" height="18" fill="#12908E"/><rect x="-32" y="-36" width="34" height="18" fill="#E23B1E"/><path d="M-40-18v18M-34-18v18M-28-18v18M-22-18v18M-4-18v18M4-18v18M12-18v18M-26-36v18M-20-36v18M-14-36v18M-8-36v18M-34-56v16M-28-56v16M-22-56v16M-16-56v16" stroke="#000" stroke-opacity=".2" stroke-width="2"/>`,
  algo: `<ellipse cx="0" cy="-6" rx="50" ry="20" fill="#4A5260"/><ellipse cx="0" cy="-6" rx="26" ry="8" fill="#8CC152"/><ellipse cx="0" cy="-6" rx="38" ry="14" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="6 5"/><path d="M-34-8v-50M34-8v-50" stroke="${N}" stroke-width="5"/><path d="M-38-72h76v20h-76z" fill="#fff"/><path d="M-38-72h12.7v10h-12.7zM-12.700-72h12.700v10h-12.700zM12.700-72h12.700v10h-12.700zM-25.300-62h12.700v10h-12.700zM0-62h12.700v10h-12.700zM25.300-62h12.700v10h-12.700z" fill="${N}"/><path d="M-18 6q2-9 12-9h12q8 0 12 9z" fill="#FFC72C"/><circle cx="-9" cy="7" r="4" fill="${N}"/><circle cx="10" cy="7" r="4" fill="${N}"/>`,
  dm: `<g fill="#8E99A6"><path d="M-46 0l3-44 15-3 3 47zM-12-8l2-46 14-2 3 48zM26 0l2-48 15 2 4 46z"/><path d="M-50-46l34-9 14 4-1 11-46 7z"/><path d="M-8-56l52 2 4 10-54-3z"/></g><g fill="#6B7683"><path d="M-33-46l5-1 3 47h-7zM-1-55l5-1 3 48h-6zM37-47l6 1 4 46h-7z"/></g><path d="M-40-30q6-6 8 0t-8 8M30-32v14M24-25h13" stroke="#FFE27A" stroke-width="3" fill="none"/><circle cx="-6" cy="4" r="6" fill="#6B7683"/><circle cx="14" cy="6" r="4" fill="#8E99A6"/>`,
  toc: `<path d="M-18 0v-12h12v12zM6 0v-12h12v12z" fill="#7C2948"/><rect x="-28" y="-46" width="56" height="36" rx="5" fill="#E8B04A"/><path d="M16-46h12v36h-12z" fill="#C98A25"/><circle cx="-8" cy="-28" r="9" fill="#fff"/><path d="M-12-28l3 4 6-8" stroke="#2E7D32" stroke-width="3" fill="none"/><rect x="-22" y="-84" width="44" height="34" rx="8" fill="#FFD98A"/><path d="M12-84h2q8 0 8 8v18q0 8-8 8h-2z" fill="#E0A63C"/><circle cx="-9" cy="-69" r="6" fill="${N}"/><circle cx="9" cy="-69" r="6" fill="${N}"/><circle cx="-11" cy="-71" r="2" fill="#fff"/><circle cx="7" cy="-71" r="2" fill="#fff"/><path d="M0-84v-12" stroke="${N}" stroke-width="3"/><circle cy="-99" r="5" fill="#E23B1E"/><path d="M-28-38l-14 14M28-38l14-12" stroke="#C98A25" stroke-width="7" stroke-linecap="round"/>`,
  cd: `<path d="M-28 0h56l-4-28h-48z" fill="#D9A066"/><path d="M-22-30h44l-4-26h-36z" fill="#EBC08C"/><path d="M-16-58h32l-4-24h-24z" fill="#D9A066"/><path d="M10 0h18l-4-28h-12zM8-30h14l-4-26h-9zM6-58h10l-4-24h-5z" fill="#A66A34"/><path d="M-30-28h60v-4h-60zM-24-56h48v-4h-48z" fill="#8A4A1C"/><path d="M-6 0v-12q6-8 12 0v12z" fill="#5F3210"/>${win(-18, -20)}${win(-12, -48)}${win(-3, -48)}${win(-5, -74)}<path d="M0-82v-20h22l-6 6 6 6h-22" fill="#E23B1E" stroke="${N}" stroke-width="2"/>`,
  dl: `<path d="M-44 0v-26l14-12 14 12v26z" fill="#E88D3C"/><path d="M-48-25l18-17 18 17z" fill="#A23B1B"/><path d="M14 0v-22l14-12 14 12v22z" fill="#F0A04B"/><path d="M10-21l18-17 18 17z" fill="#A23B1B"/>${win(-34, -20, 8, 9)}${win(24, -16, 8, 9)}<path d="M0 0v-58" stroke="${N}" stroke-width="5"/><circle cy="-76" r="30" fill="#FFF3B0" opacity=".55"/><path d="M-13-92h26l5 26-8 10h-20l-8-10z" fill="#FFE27A"/><path d="M-15-96h30v6h-30zM-10-58h20v5h-20z" fill="${N}"/><path d="M0-90v32M-13-74h26" stroke="${N}" stroke-width="2"/>`,
  coa: `<path d="M-44 0v-34l20 12v-12l20 12v-12l20 12v22z" fill="#B85A3C"/><path d="M16 0v-40h28v40z" fill="#8F4029"/><path d="M-38-34h11v-44h-11zM20-40h9v-42h-9z" fill="#6B7683"/><path d="M-40-78h15v6h-15zM18-82h13v6h-13z" fill="${N}"/><path d="M-32-84q-6-10 4-13t10-9M25-88q-5-9 5-12t9-8" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".9"/>${win(-38, -14, 8)}${win(-22, -14, 8)}${win(-6, -14, 8)}<circle cx="30" cy="-18" r="10" fill="#FFC72C"/><circle cx="30" cy="-18" r="4" fill="#8F4029"/><path d="M30-32v6M30-10v6M16-18h6M38-18h6" stroke="#FFC72C" stroke-width="5"/>`,
  os: `<rect x="-32" y="-72" width="64" height="72" fill="#F6D7C3"/><path d="M14-72h18v72h-18z" fill="#DDAF95"/><path d="M-38-78h76v8h-76z" fill="#8F2D3B"/><path d="M-20-78l20-16 20 16z" fill="#B8404F"/>${[-62, -46, -30].map(y => [-25, -11, 3, 18].map((x, i) => win(x, y, 8, 10, (i + y) % 3 ? '#FFE27A' : '#5B6FD6')).join('')).join('')}<path d="M-12 0v-16h24v16z" fill="#5F3210"/><path d="M-18-16h36l-4-7h-28z" fill="#E23B1E"/><path d="M0-94v-16h16l-5 5 5 5h-16" fill="#FFC72C" stroke="${N}" stroke-width="2"/>`,
  db: `<path d="M-46 0h92v-7h-92zM-40-7h80v-5h-80z" fill="#D8CFBE"/><g fill="#FFF6DF"><path d="M-36-12h10v-34h-10zM-17-12h10v-34h-10zM7-12h10v-34h-10zM26-12h10v-34h-10z"/></g><g fill="#D8CFBE"><path d="M-30-12h4v-34h-4zM-11-12h4v-34h-4zM13-12h4v-34h-4zM32-12h4v-34h-4z"/></g><path d="M-7-12v-26h14v26z" fill="#1C5E52"/><path d="M-42-46h84v-8h-84z" fill="#FFF6DF"/><path d="M-28-54q0-34 28-34t28 34z" fill="#2E9C86"/><path d="M10-86q18 6 18 32h-12q0-22-6-32z" fill="#1F7565"/><path d="M-3-88h6v-12h-6z" fill="#FFC72C"/>`,
  ga: `<path d="M-46 0v-40h92v40z" fill="#F2DFC7"/><path d="M-46-40h92v6h-92z" fill="#8A5A34"/><path d="M-54-40l10-30h88l10 30z" fill="#B8409C"/><path d="M-34-70l-6 30M-12-70l-3 30M12-70l3 30M34-70l6 30" stroke="#fff" stroke-width="8" opacity=".75"/><path d="M-54-40q9 10 18 0t18 0 18 0 18 0 18 0 18 0" fill="#B8409C"/><path d="M-40 0v-40M40 0v-40" stroke="#8A5A34" stroke-width="5"/><circle cx="-22" cy="-14" r="9" fill="#F58A1F"/><circle cx="-4" cy="-14" r="9" fill="#E23B1E"/><circle cx="14" cy="-14" r="9" fill="#FFC72C"/><path d="M24-26h16v26h-16z" fill="#3A93E0"/><path d="M0-70v-22" stroke="${N}" stroke-width="3"/><path d="M0-92h18l-5 5 5 5h-18z" fill="#FFC72C" stroke="${N}" stroke-width="2"/>`,
  cn: `<path d="M-30 4q30-22 60 0z" fill="#7A8794"/><path d="M-15-4l5-62h20l5 62z" fill="#fff"/><path d="M-13.500-22l1.500-17h24l1.500 17zM-10.800-55l.8-11h20l.8 11z" fill="#E23B1E"/><path d="M6-66h4l5 62h-7z" fill="#000" opacity=".14"/><path d="M-14-70h28v5h-28z" fill="${N}"/><rect x="-9" y="-84" width="18" height="14" fill="#FFE27A"/><path d="M-12-84l12-12 12 12z" fill="${N}"/><path d="M18-88q8 11 0 22M27-95q13 18 0 36M-18-88q-8 11 0 22M-27-95q-13 18 0 36" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  em: `<path d="M-34 0v-32h68v32z" fill="#EDE4F7"/><path d="M14-32h20v32h-20z" fill="#C9B5E0"/><path d="M-38-32q0-40 38-40t38 40z" fill="#7A57AE"/><path d="M14-69q24 8 24 37h-14q0-24-10-37z" fill="#5E3F8D"/><path d="M-10-34l-4-34 12-4 12 2-2 36z" fill="${N}"/><path d="M-8-50l20-44 14 7-20 44z" fill="#FFC72C"/><path d="M10-97l19 9-3 6-19-9z" fill="#E23B1E"/><path d="M-8 0v-18h16v18z" fill="#5F3210"/>${win(-27, -22)}${win(20, -22)}`
};
GC.landmark = id => L[id];
const NS = GC.subjects.length;
const gateArt = keys => `
  <path d="M-110 26q110-36 220 0l-12 26q-98 22-196 0z" fill="#6B5A4C"/><path d="M-110 26q110-36 220 0q-110 34-220 0z" fill="#8F7B68"/>
  <path d="M-48 20v-92q48-58 96 0v92z" fill="${keys >= NS ? '#FFE9A8' : '#3B2A1C'}"/>
  ${keys >= NS ? '<path d="M-30 20l22-84h16l22 84z" fill="#FFC72C"/>' : ''}<g stroke="#B98A2F" stroke-width="5"${keys >= NS ? ' display="none"' : ''}>${[-34, -17, 0, 17, 34].map(x => `<path d="M${x} 18v-${Math.round(96 + 22 * Math.cos(x / 30))}"/>`).join('')}<path d="M-46-20h92M-46-54h92M-42-84h84"/></g>
  <path d="M-92 24v-128h44v128zM48 24v-128h44v128z" fill="#F2DDB4"/><path d="M-62-104h14v128h-14zM78-104h14v128h-14z" fill="#CDA971"/>
  <path d="M-98-104h56v-14h-12v10h-10v-10h-12v10h-10v-10h-12zM42-104h56v-14h-12v10h-10v-10h-12v10h-10v-10h-12z" fill="#CDA971"/>
  <path d="M-58-82q58-64 116 0l-10 12q-48-54-96 0z" fill="#E23B1E"/>
  <path d="M-70-118v-34h30l-8 8 8 8h-30M70-118v-34h-30l8 8-8 8h30" fill="#FFC72C" stroke="${N}" stroke-width="3"/>
  ${Array.from({ length: NS }, (_, i) => { const h = Math.ceil(NS / 2), r = i < h, x = r ? -70 : 70, y = -88 + (r ? i : i - h) * 18; return `<circle cx="${x}" cy="${y}" r="6.500" fill="${i < keys ? '#FFC72C' : '#6B5A4C'}" stroke="${N}" stroke-width="2"/>`; }).join('')}`;

/* ---- layout per width ---- */
const order = GC.subjects.map(s => s.id);
const lay = {
  /* wide: a winding lane, bottom row left to right, up the right side, middle row back to the left, then up and on to the Gate.
     Islands step up and down inside each row so the lane has to twist; the top-left corner stays free for the title */
  wide: { w: 1600, h: 935, f: 24, pos: [[150, 800], [385, 735], [615, 805], [850, 730], [1085, 805], [1335, 740], [1460, 520], [1215, 470], [975, 540], [745, 470], [880, 225], [1140, 185]], gate: [1450, 190], bottle: [640, 668], whale: [1040, 372], moon: [960, 70], k: 1.02 },
  mid: { w: 1000, h: 1420, f: 26, pos: [[180, 170], [500, 225], [815, 165], [815, 475], [500, 420], [180, 480], [180, 760], [500, 705], [815, 765], [815, 1045], [500, 990], [180, 1050]], gate: [500, 1290], bottle: [345, 335], whale: [660, 600], moon: [660, 64], k: 1.02 },
  tall: { w: 720, h: 2150, f: 31, pos: [[190, 210], [530, 300], [190, 500], [530, 590], [190, 790], [530, 880], [190, 1080], [530, 1170], [190, 1370], [530, 1460], [190, 1660], [530, 1750]], gate: [210, 1990], bottle: [380, 130], whale: [540, 1985], moon: [610, 92], k: 1.12 }
};
const radius = (s, k) => (34 + (s.size || s.avg) * 3.9) * k; /* size: a smaller island where many marks would crowd the map */
const blob = (r, seed) => {
  const n = 11, p = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = r * (1 + .11 * Math.sin(seed * 3.1 + i * 2.3) + .06 * Math.cos(seed * 1.7 + i * 4.1)); p.push([Math.cos(a) * q * 1.18, Math.sin(a) * q * .72]); }
  let d = ''; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; d += (i ? '' : `M${((p[n - 1][0] + p[0][0]) / 2).toFixed(1)} ${((p[n - 1][1] + p[0][1]) / 2).toFixed(1)}`) + `Q${a.map(v => v.toFixed(1)).join(' ')} ${m.map(v => v.toFixed(1)).join(' ')}`; }
  return d + 'z';
};
const shade = (hex, f) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f))).toString(16).padStart(2, '0')).join('');

/* the daily bottle: sealed with a note inside, or, once today's question is solved, opened with its cork floating beside it */
const bottleArt = open => `<title>${open ? 'Today’s bottle is opened. A new one floats in tomorrow.' : 'Message in a bottle: today’s quick question'}</title><circle r="44" fill="transparent"/><g class="rock">${open
  ? `<path d="M-30 4q-4-12 8-14l22-4 4-8 14-3 3 12-12 4q4 12-8 15l-18 5q-10 2-13-7z" fill="#A9DEC4" stroke="${N}" stroke-width="3"/><path d="M-24-2q10-4 20-5" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><g class="cork"><path d="M36 2l10-2 3 9-10 3z" fill="#B9783F" stroke="${N}" stroke-width="2.500"/></g><g transform="translate(-2 -36) rotate(-10)"><path d="M-17-10h34v20h-34z" fill="#FFF6DF" stroke="${N}" stroke-width="2.500" stroke-linejoin="round"/><path d="M-17-10q-5 10 0 20M17-10q5 10 0 20" fill="#F2DDB4" stroke="${N}" stroke-width="2.500"/><path d="M-7 0l5 5 9-9" stroke="#12805C" stroke-width="3.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`
  : `<path d="M-30 4q-4-12 8-14l22-4 4-8 14-3 3 12-12 4q4 12-8 15l-18 5q-10 2-13-7z" fill="#5FBF8F" stroke="${N}" stroke-width="3"/><path d="M-20 2l22-6 3 8-21 6z" fill="#FFF6DF"/><path d="M15-24l10-2 3 10-10 3z" fill="#B9783F" stroke="${N}" stroke-width="2.500"/>`}</g>`;
const bottleLabel = open => open ? 'Message in a bottle, opened today. A new question floats in tomorrow' : 'Message in a bottle: today’s quick question';
GC.openBottle = () => { const g = $('#map .bottle'); if (!g) return; g.innerHTML = bottleArt(true); g.setAttribute('aria-label', bottleLabel(true)); g.classList.add('just-opened'); };

/* the gold wake: how much of the syllabus is cleared, drawn along the route to the Gate, and a buoy where a steady pace would be today */
const wake = host => { const p = $('#wake', host); if (!p) return; const V = GC.voyage && GC.voyage(), st = GC.state(), all = GC.subjects.filter(s => s.open && GC.content[s.id]).flatMap(s => GC.content[s.id].topics), done = all.filter(t => st.cleared[t.id]).length;
  const f = all.length ? done / all.length : 0, L = p.getTotalLength(); p.style.strokeDasharray = `${(f * L).toFixed(1)} ${L.toFixed(1)}`; p.style.display = done ? '' : 'none';
  const b = $('#buoy', host); if (!V || V.hide || V.phase !== 'voyage' || !V.left) { b.style.display = 'none'; return; }
  const e = Math.min(1, V.expected / all.length), at = p.getPointAtLength(e * L), ahead = done + .5 >= V.expected;
  b.setAttribute('transform', `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) scale(${M.k})`); b.classList.toggle('passed', ahead); b.style.display = '';
  $('title', b).textContent = ahead ? 'The steady-pace buoy. You are on course.' : `The steady-pace buoy. About ${V.perDay} topic${V.perDay === 1 ? '' : 's'} a day reaches it.`; };

let M, at, sailing = false, raf, stops = [];
/* one smooth lane through every stop: a Catmull-Rom curve written as cubic Béziers, so turns swing wide like a ship rounding a headland */
const f = v => v.toFixed(1);
const lane = P => P.slice(0, -1).map((b, k) => { const a = P[k - 1] || b, c = P[k + 1], d = P[k + 2] || c, t = 1 / 5;
  return `C${f(b[0] + (c[0] - a[0]) * t)} ${f(b[1] + (c[1] - a[1]) * t)} ${f(c[0] - (d[0] - b[0]) * t)} ${f(c[1] - (d[1] - b[1]) * t)} ${f(c[0])} ${f(c[1])}`; });
const dock = i => { const [x, y] = M.pos[i], r = radius(GC.subjects[i], M.k); return [x + r * 1.02, y + r * .62]; };

GC.drawMap = (host, onPick) => {
  const W = host.clientWidth; M = W >= 1200 ? lay.wide : W >= 560 ? lay.mid : lay.tall; host.dataset.w = W >= 1200 ? 'wide' : 'flow';
  /* a wide, short window: widen the sea instead of letting the map run below the fold, and keep the islands in the middle */
  if (M === lay.wide) { const vw = Math.max(1600, Math.round(W * 935 / Math.max(560, innerHeight - 64))), dx = (vw - 1600) / 2, mv = ([x, y]) => [x + dx, y];
    if (dx) M = { ...lay.wide, w: vw, dx, pos: lay.wide.pos.map(mv), gate: mv(lay.wide.gate), bottle: mv(lay.wide.bottle), whale: mv(lay.wide.whale), moon: mv(lay.wide.moon) }; }
  const S = GC.state(), keys = Object.values(S.boss).filter(b => b.won).length;
  at = Math.max(0, order.indexOf(S.pos));
  const pts = [...M.pos.map((_, i) => dock(i)), [M.gate[0], M.gate[1] + 70]], segs = lane(pts), route = 'M' + pts[0].map(f).join(' ') + segs.join('');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const [mx, my] = String(M.moon).split(/[ ,]+/).map(Number), busy = (x, y) => (M.w > 1200 && x < 640 + (M.dx || 0) && y < 660) || Math.hypot(x - mx, y - my) < 92; /* keep the title and the moon free */
  const waves = Array.from({ length: M.w * M.h / 40000 | 0 }, () => { const x = rnd() * M.w | 0, y = rnd() * M.h | 0; return busy(x, y) || busy(x + 36, y) ? '' : `<path d="M${x} ${y}q9-8 18 0t18 0"/>`; }).join('');
  host.innerHTML = `<svg id="map" viewBox="0 0 ${M.w} ${M.h}" role="group" aria-label="Sea map of ${NS} subject islands and the Gate">
    <defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#37C6CC"/><stop offset="1" stop-color="#159AAE"/></linearGradient></defs>
    <rect width="${M.w}" height="${M.h}" fill="url(#sea)" id="water"/>
    <g class="nightsky" pointer-events="none"><g transform="translate(${M.moon})"><circle r="66" fill="#FFE9A8" opacity=".12"/><circle r="50" fill="#FFE9A8" opacity=".16"/><path d="M16-34A36 36 0 1 0 34 16 29 29 0 0 1 16-34z" fill="#FFE9A8"/></g>${Array.from({ length: M.w * M.h / 42000 | 0 }, (_, i) => { const x = (i * 397 + 120) % M.w, y = (i * 613 + 60) % M.h, r = 3 + i % 3; return busy(x, y) ? '' : `<path d="M${x} ${y - r * 1.6}q${r * .3} ${r * 1.3} ${r * 1.6} ${r * 1.6}-${r * 1.3} ${r * .3}-${r * 1.6} ${r * 1.6}-${r * .3}-${r * 1.3}-${r * 1.6}-${r * 1.6} ${r * 1.3}-${r * .3} ${r * 1.6}-${r * 1.6}z" fill="#FFF3CF" opacity="${.35 + i % 4 * .15}"/>`; }).join('')}</g>
    <g stroke="#fff" stroke-opacity=".38" stroke-width="3" fill="none" stroke-linecap="round" pointer-events="none">${waves}</g>
    <path id="lane" d="${route}" fill="none" stroke="#FFF6DF" stroke-width="5" stroke-dasharray="2 15" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>
    <path id="wake" d="${route}" fill="none" stroke="#FFC72C" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" pointer-events="none" style="display:none"/>
    <g id="buoy" style="display:none"><title></title><ellipse cy="14" rx="16" ry="5" fill="#0C6F80" opacity=".45"/><g class="rock"><path d="M-12 10q12 8 24 0l-4-18h-16z" fill="#fff" stroke="${N}" stroke-width="3" stroke-linejoin="round"/><path d="M-10.500 1h21l-1.500-6h-18z" fill="#E23B1E"/><path d="M0-8v-22" stroke="${N}" stroke-width="3"/><path class="flag" d="M1-30h16l-4 5 4 5h-16z" fill="#FFF6DF" stroke="${N}" stroke-width="2.500"/></g></g>
    <g id="rip" pointer-events="none"></g>
    <g class="gate hit" tabindex="0" role="button" aria-label="The Gate: ${keys} of ${NS} keys found" transform="translate(${M.gate})"><g class="bob">${gateArt(keys)}</g><text y="82" font-size="${M.f + 5}" class="lab">The Gate</text><text y="${82 + M.f + 3}" font-size="${M.f - 3}" class="lab2">${keys} of ${NS} keys</text></g>
    ${GC.subjects.map((s, i) => { const [x, y] = M.pos[i], r = radius(s, M.k), b = blob(r, i + 2), won = S.boss[s.id]?.won, gold = GC.gold && GC.gold(s.id), t = GC.content[s.id], done = t ? t.topics.filter(t => S.cleared[t.id]).length : 0;
      return `<g class="isle hit${s.open ? ' open' : ''}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(s.name)}, about ${Math.round(s.avg)} marks${gold ? ', gold star' : won ? ', exam won' : done ? `, ${done} of ${t.topics.length} topics cleared` : ''}" transform="translate(${x} ${y})">
        <path d="${b}" transform="scale(1.16)" fill="#A8EEE4" opacity=".55"/>
        <g class="bob"><path d="${b}" transform="translate(0 12)" fill="#C99A4B"/><path d="${b}" fill="#FFE1A0"/><path d="${b}" transform="translate(0 2) scale(.83)" fill="${shade(s.col, .72)}"/><path d="${b}" transform="translate(0 -5) scale(.83)" fill="${s.col}"/>
        <g transform="translate(0 ${r * .12}) scale(${r / 62})">${L[s.id]}</g>
        ${done && !won ? `<g transform="translate(${-r * .95} ${-r * .35})"><path d="M0 14v-44" stroke="${N}" stroke-width="4"/><path d="M0-30h66v24h-66z" fill="#FFC72C" stroke="${N}" stroke-width="3"/><text x="33" y="-12" font-size="17" text-anchor="middle" class="sign">${done}/${t.topics.length}</text></g>` : ''}
        ${won ? `<g transform="translate(${-r * .95} ${-r * .2})"><path d="M0 14v-60" stroke="${N}" stroke-width="4"/><path d="M0-46h46l-10 12 10 12h-46z" fill="${gold ? '#FFC72C' : '#E23B1E'}" stroke="${N}" stroke-width="3"/>${gold ? `<path d="M19-42l3 6 6.500 1-4.800 4.600 1.200 6.500-5.900-3.100-5.900 3.100 1.200-6.500-4.800-4.600 6.500-1z" fill="#E23B1E"/>` : ''}</g>` : ''}</g>
        <text y="${r * .72 + 38}" font-size="${M.f}" class="lab">${esc(s.short)}</text></g>`; }).join('')}
    <g class="bottle hit" tabindex="0" role="button" transform="translate(${M.bottle})">${bottleArt(!!S.bottle[GC.day()])}</g>
    <g class="whale hit" tabindex="0" role="button" aria-label="A whale with an exam tip" transform="translate(${M.whale})"><circle r="62" fill="transparent"/><g class="rock"><path d="M-60 8q4-38 50-38 46 0 60 30 6-22-6-34 14-2 20 10 8-14 20-12-4 20-22 24-2 34-48 34-50 2-74-14z" fill="#27517F"/><path d="M-58 12q30 10 56 8 34-2 48-14-6 20-40 22-42 2-64-16z" fill="#CFE6F2"/><circle cx="-34" cy="-4" r="4" fill="#fff"/><path class="spout" d="M-12-34q-2-16-16-18M-12-34q0-18 14-20M-12-32v-26" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g><path d="M-72 22q18-8 36 0t36 0 36 0 36 0" stroke="#D8F6F2" stroke-width="5" fill="none" stroke-linecap="round"/></g>
    <g id="boat" pointer-events="none"><ellipse cy="20" rx="46" ry="9" fill="#0C6F80" opacity=".5"/><g class="rock" id="hull">${boats[GC.rank()]}${(GC.crewIds ? GC.crewIds().slice(-3) : []).map((id, k, a) => GC.crewHead(id, [-24, -6, 12][k + 3 - a.length], -13, .32)).join('')}</g></g></svg>`;
  const bt = $('.bottle', host); bt.setAttribute('aria-label', bottleLabel(!!S.bottle[GC.day()])); wake(host);
  const boat = $('#boat', host), put = ([x, y]) => boat.setAttribute('transform', `translate(${x} ${y}) scale(${M.k})`);
  put(dock(at));
  const ripple = (x, y, big) => { if (GC.calm) return; const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', big ? 26 : 12); c.setAttribute('class', 'ripple'); $('#rip', host).append(c); setTimeout(() => c.remove(), 900); };
  /* where each stop sits along the lane, so the boat can sail the same curve the map draws */
  { const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path'); $('defs', host).append(tmp); let acc = 0; stops = [0];
    segs.forEach((c, k) => { tmp.setAttribute('d', `M${pts[k].map(f).join(' ')}${c}`); acc += tmp.getTotalLength(); stops.push(acc); }); tmp.remove(); }
  const sail = (i, then) => {
    cancelAnimationFrame(raf); if (i === at || GC.calm) { at = i; put(dock(i)); return then(); }
    const lp = $('#lane', host), from = stops[at], to = stops[i], tot = Math.abs(to - from), T = Math.min(2200, 500 + tot * .8), t0 = performance.now(); let last = 0, px = null;
    GC.sfx('splash'); at = i; then();
    const go = now => {
      let t = Math.min(1, (now - t0) / T); t = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2; const q = lp.getPointAtLength(from + (to - from) * t); put([q.x, q.y]);
      if (px != null && Math.abs(q.x - px) > .3) $('#hull', host).setAttribute('transform', q.x < px ? 'scale(-1 1)' : ''); px = q.x;
      if (now - last > 110) { last = now; ripple(q.x, q.y + 18); }
      if (t < 1) raf = requestAnimationFrame(go);
    }; raf = requestAnimationFrame(go);
  };
  const pick = (g, focus) => { const i = +g.dataset.i; $$('.isle', host).forEach(x => x.classList.toggle('sel', x === g)); GC.state().pos = order[i]; sail(i, () => onPick('isle', GC.subjects[i], focus)); };
  const hit = e => {
    const g = e.target.closest('.hit');
    if (!g) { const r = $('#map', host).getBoundingClientRect(); ripple((e.clientX - r.left) / r.width * M.w, (e.clientY - r.top) / r.height * M.h, true); GC.sfx('splash'); return; }
    if (g.matches('.isle')) return pick(g);
    GC.sfx('tap'); onPick(g.classList[0]);
  };
  $('#map', host).onclick = hit;
  $('#map', host).onkeydown = e => {
    const g = e.target.closest('.hit'); if (!g) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); g.matches('.isle') ? pick(g, true) : onPick(g.classList[0]); }
    if (g.matches('.isle') && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); $$('.isle', host)[(+g.dataset.i + (e.key === 'ArrowRight' ? 1 : NS - 1)) % NS].focus(); }
  };
};
}
