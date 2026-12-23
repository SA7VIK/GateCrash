/* Compiler Design: pages that fill gaps found in a review, and two more question sets per topic.
   Set 2 asks new kinds of questions on the same ideas. Set 3 is GATE-style: a story first, and the idea to use is only hinted.
   Every answer was computed by a program: a lexer, FIRST/FOLLOW and LL(1) tables, LR(0)/LR(1)/LALR automata,
   an SLR parser, DAG building, leaders, and liveness and reaching definitions. */
{
const { C, T, fig, code, blk, arr, gram: gr, sprout } = GC;
const P = GC.content.cd.topics, topic = id => P.find(t => t.id === id);
const page = (id, after, card) => { const t = topic(id), i = t.cards.findIndex(c => c.h === after); t.cards.splice(i < 0 ? t.cards.length : i + 1, 0, card); };
const q = (id, t, m, d, text, o, a, e, y) => ({ id: 'cd-' + id, t, m, d, q: text, o, a, e, y });
const say = (x, y, t, o) => T(x, y, t, { s: 16, w: 600, ...o });
const N = `stroke="${C.navy}" stroke-width="3"`, W = '#fff', SEA = '#1769B0', PLUM = '#5B3A7A';

/* ------------------------------------------------------------------ new pages */
{ const s = sprout(['S()', 'a', ['S()', 'a', ['S()', 'c'], 'b'], 'b'], { gap: 52 });
page('cd-ll', 'Start at the roof', { n: 'r1', h: 'One function per box',
  b: `<p>The easiest top-down parser to write by hand has <b>one function for each box</b>. The function for A looks at the next token, picks a rule of A, and walks along it: a token must match the input, and a box becomes a call of its function.</p>${code(`void S() {        // S → a S b | c
  if (next == a) {
    match(a); S(); match(b);
  }
  else if (next == c) match(c);
  else error();
}`)}<p>Here a, b and c stand for the token codes, and next is the token the lexer handed over last.</p><p>This is a <b>recursive descent</b> parser. The calls form the parse tree, and the program's own call stack does the work of the parser's stack.</p><ul><li>If it may try a rule and go back when it fails, it is recursive descent <b>with backtracking</b>. Slow, but it copes with more grammars.</li><li>If one look at the next token always picks the rule, it never goes back. That is a <b>predictive</b> parser, and it works exactly for LL(1) grammars.</li><li>Left recursion is deadly: A() would call A() before reading anything, for ever.</li></ul><p class="key">One box, one function. One token, one choice.</p>`,
  fig: fig(440, s.h + 32, 'The calls of S for the text a a c b b: S calls S, which calls S, which matches c', `${s.svg}${say(220, s.h + 22, 'the calls for a a c b b form the parse tree')}`) }); }

page('cd-ll', 'The plan on the wall', { n: 'q1', h: 'The quick LL(1) test',
  b: `<p>You do not need the whole table to see whether a grammar is LL(1). Take every box A with more than one rule, and check each pair A → α | β:</p><ol><li><b>FIRST(α) and FIRST(β) share no token.</b> Otherwise one look cannot choose.</li><li>At most one of them can vanish.</li><li>If β can vanish, then <b>FIRST(α) and FOLLOW(A) share no token</b>. Otherwise, on such a token the parser cannot tell "use α" from "let A vanish".</li></ol><p>Example: S → A a | b and A → a A | ε. FIRST(a A) = { a }. A can vanish, and FOLLOW(A) = { a }, because a stands behind A in S → A a. They share a, so the grammar is <b>not LL(1)</b>.</p><p>Shortcuts: a left recursive or an ambiguous grammar is never LL(1), and neither are two rules of one box that start with the same token.</p><p class="key">Different first tokens, and when a rule can vanish, no clash between FIRST and FOLLOW.</p>`,
  fig: fig(440, 220, 'Left: FIRST of alpha and FIRST of beta do not overlap, so it is fine. Right: FIRST of alpha and FOLLOW of A share the token a, a clash', `<circle cx="70" cy="96" r="50" fill="${SEA}" fill-opacity=".85" ${N}/><circle cx="164" cy="96" r="50" fill="${C.yel}" fill-opacity=".85" ${N}/>${T(70, 34, 'FIRST(α)', { s: 15 })}${T(164, 34, 'FIRST(β)', { s: 15 })}${say(117, 180, 'no token in both: fine')}<circle cx="290" cy="96" r="50" fill="${SEA}" fill-opacity=".8" ${N}/><circle cx="360" cy="96" r="50" fill="${C.yel}" fill-opacity=".8" ${N}/>${T(276, 34, 'FIRST(α)', { s: 15 })}${T(376, 34, 'FOLLOW(A)', { s: 15 })}${T(325, 112, 'a', { s: 26, f: '#B3260F' })}${say(325, 180, 'they share a: clash')}${say(220, 208, 'the right check is needed only when β can vanish')}`) });

page('cd-lr', 'A quarrel in the room', { n: 'k1', h: 'Where look-aheads come from',
  b: `<p>A CLR(1) item carries one token: [A → α • B β, a] means "I am inside this rule, and after A the token a will come." When the closure adds the rules of B, which look-ahead do they get?</p><p>After B comes β, and after the whole A comes a. So B can be followed by <b>FIRST(β a)</b>:</p><p>[A → α • B β, a] adds [B → • γ, b] for every b in FIRST(β a).</p><p>Example: S → C C and C → c C | d. The start is [S' → • S, $], which adds [S → • C C, $]. For the first C, β is the second C, so the look-aheads are FIRST(C $) = { c, d }: [C → • c C, c/d] and [C → • d, c/d].</p><ul><li>If β is empty or can vanish, the old look-ahead a is passed on.</li><li>Goto moves the dot and keeps the look-ahead as it is.</li><li>A finished item reduces only on its own look-ahead. That is why CLR quarrels less than SLR, which reduces on all of FOLLOW.</li></ul><p class="key">New look-ahead = FIRST of what stands after the box, followed by the old look-ahead.</p>`,
  fig: fig(440, 236, 'The item S to dot C C with look-ahead dollar. What stands after the first C is C dollar, and FIRST of that is c and d, which become the look-aheads of the new C items', `<rect x="70" y="16" width="300" height="50" rx="10" fill="${W}" ${N}/>${T(132, 49, 'S → • C', { s: 21 })}<rect x="208" y="26" width="84" height="32" rx="8" fill="${C.yel}"/>${T(250, 49, 'C ,  $', { s: 21 })}${arr(250, 70, 250, 98)}${T(250, 122, 'FIRST(C $) = { c, d }', { s: 19 })}${arr(250, 132, 250, 156)}<rect x="60" y="162" width="320" height="64" rx="10" fill="${SEA}" ${N}/>${T(220, 188, 'C → • c C ,  c/d', { s: 19, f: W })}${T(220, 214, 'C → • d ,  c/d', { s: 19, f: W })}`) });

page('cd-sdt', 'Two friendly kinds', { n: 'g1', h: 'Arrows between tags',
  b: `<p>To know in which order the tags can be filled, draw the <b>dependency graph</b>: one point for each tag in the tree, and an arrow from b to a whenever the job that fills a uses b.</p><p>For D → T L { L.in = T.type } there is an arrow from T.type to L.in: the type must be known before the list can use it.</p><ul><li>Any order that follows the arrows works. Finding one is a <b>topological sort</b>.</li><li>If the arrows make a <b>circle</b>, there is no order, and the tags can never be filled.</li><li>S-attributed and L-attributed definitions never make a circle. That is why we like them.</li></ul><p class="key">An arrow means "needs". Fill a tag only when everything pointing at it is done.</p>`,
  fig: fig(440, 254, 'A tree with D on top and T and L below. An arrow goes from the tag type of T to the tag in of L', `<path d="M220 46L110 120M220 46L330 120M110 140V184M330 140V184" stroke="${C.navy}" stroke-width="3.5"/>${blk(190, 22, 60, 40, 'D', C.yel, { s: 22 })}${blk(80, 112, 60, 40, 'T', C.yel, { s: 22 })}${blk(300, 112, 60, 40, 'L', C.yel, { s: 22 })}${blk(76, 184, 68, 36, 'int', SEA, { s: 18 })}${blk(284, 184, 92, 36, 'a , b', SEA, { s: 18 })}<rect x="8" y="64" width="96" height="34" rx="17" fill="${PLUM}"/>${T(56, 87, 'type', { s: 17, f: W })}<rect x="352" y="64" width="80" height="34" rx="17" fill="${PLUM}"/>${T(392, 87, 'in', { s: 17, f: W })}${arr(104, 76, 350, 76, '#B3260F', -.12)}${say(220, 246, 'the red arrow: L.in needs T.type')}`) });

/* new worked examples at the end, so earlier ones keep their progress */
topic('cd-ll').worked.push({ q: `Use the quick test: is this grammar LL(1)?${gr('S → a B | B c\nB → b B | ε')}`,
  steps: ['S has two rules. FIRST(a B) = { a }. FIRST(B c) = { b, c }, because B can vanish and then c comes. They share nothing.', 'B has two rules, and B → ε can vanish. So compare FIRST(b B) = { b } with FOLLOW(B).', 'FOLLOW(B): in S → a B, B stands at the end, so it gets FOLLOW(S) = { $ }. In S → B c, c follows B. FOLLOW(B) = { c, $ }.', '{ b } and { c, $ } share nothing either.'], ans: 'Yes, it is LL(1).' });
topic('cd-lr').worked.push({ q: `In the CLR(1) automaton of this grammar, which items are in the room reached from the start room through C?${gr('S → C C\nC → c C | d')}`,
  steps: ['The start room holds [S\' → • S, $], [S → • C C, $], [C → • c C, c/d] and [C → • d, c/d].', 'Through C, only [S → • C C, $] has its dot before C. Move the dot: [S → C • C, $]. The look-ahead stays $.', 'Now the dot stands before the second C, and nothing follows it. So the new C items get the old look-ahead $.', 'Add [C → • c C, $] and [C → • d, $].'], ans: 'Three items: [S → C • C, $], [C → • c C, $] and [C → • d, $].' });
topic('cd-run').worked.push({ q: `Arguments are passed by name. What is in i and A after the call?${code(`int i = 1;
int A[3] = {4, 2, 7};
void swap(int x, int y) { int t = x; x = y; y = t; }
int main() { swap(i, A[i]); }`)}`,
  steps: ['By name, x stands for the text i and y for the text A[i]. Each use works the text out again.', 't = i, so t = 1.', 'x = y means i = A[i] = A[1] = 2. Now i is 2.', 'y = t means A[i] = 1, but i is 2 now, so A[2] = 1.'], ans: 'i = 2 and A = {4, 2, 1}. A[1] was never changed, so the swap failed.' });

/* ------------------------------------------------------------------ question sets */
const S2 = { h: 'Set 2', sub: 'More practice', note: 'New kinds of questions on the same ideas. They do not change whether the topic is cleared, but each right answer earns XP and a wrong one goes to your mistake book.' };
const S3 = { h: 'Set 3', sub: 'GATE-style stories', note: 'Longer questions, the way GATE writes them: a small story, and you must first see which idea it is really about. Read slowly and find what is being asked.' };
const SETS = {
'cd-lex': [
  [q('lx-m1', 'nat', 1, 'easy', `How many tokens are in this line?${code('int a[10] = {1, 2};')}`, 0, 12, 'int, a, [, 10, ], =, {, 1, the comma, 2, }, ;. Every bracket and every comma is a token of its own: 12.'),
   q('lx-m2', 'mcq', 1, 'easy', 'A lexer knows the keyword if, names [a-z][a-z0-9]* and numbers [0-9]+. What does it make of if8x ?', ['One name: if8x', 'The keyword if, then the name 8x', 'The keyword if, the number 8 and the name x', 'An error: no pattern fits'], 0, 'The longest bite wins. The name pattern fits all four letters, the keyword only two. The keyword wins only when the piece is exactly if.'),
   q('lx-m3', 'msq', 1, 'easy', 'Which mistakes can the lexer find on its own? Choose all that apply.', ['A string that is never closed: "hello', 'A misspelt keyword: whlie (x)', 'A sign that no pattern accepts, such as @ in C', 'A missing semicolon'], [0, 2], 'An open string and a sign that fits no pattern break the cutting itself. whlie is a perfectly good name to the lexer, and a missing ; breaks the grammar, which is the parser\'s business.'),
   q('lx-m4', 'nat', 2, 'hard', 'The C lexer always takes the longest piece it can. How many tokens does it make of x+++++y ?', 0, 5, 'x, ++, ++, +, y: 5 tokens. The lexer never looks back for the split x ++ + ++ y that would make sense, so the compiler complains later, even though a correct reading exists.')],
  [q('lx-g1', 'nat', 2, 'hard', `<p>A teacher wants to show the class how a lexer sees a line. She writes:</p>${code('printf("%d\\n", a[i]++);  // print')}<p>How many tokens are handed to the parser?</p>`, 0, 11, 'printf, (, the string, the comma, a, [, i, ], ++, ), ;. The whole string is one token, \\n included, and the comment is thrown away: 11.'),
   q('lx-g2', 'mcq', 2, 'hard', '<p>A barcode reader turns thick stripes into a and thin stripes into b. Its lexer has three patterns, in this order: THICK = aa*, THIN = b, PAIR = ab. It always takes the longest piece, and on a tie the pattern written first.</p><p>What does it make of aababab ?</p>', ['THICK THIN PAIR PAIR', 'THICK PAIR PAIR PAIR', 'THICK THIN THICK THIN THICK THIN', 'PAIR PAIR PAIR THICK'], 0, 'At the start THICK bites aa, and PAIR does not fit, as the second letter is a. Then b is THIN. At the next a, THICK fits one letter but PAIR fits two, so PAIR. The same once more. The other cuts are possible, but not greedy.'),
   q('lx-g3', 'mcq', 2, 'hard', `<p>A student types a line with a typo in while:</p>${code('whlie (x < 3) x++;')}<p>Which part of the compiler complains first?</p>`, ['The parser: after the call whlie(x < 3) it expects a semicolon, but finds x', 'The lexer: whlie is not a keyword', 'Semantic analysis: whlie was never declared', 'Nobody: the program runs'], 0, 'To the lexer, whlie is a normal name, so it is happy. The parser reads whlie (x < 3) as a function call, and then finds a name where a ; must stand. Semantic analysis would also object to whlie, but it never gets that far.'),
   q('lx-g4', 'nat', 2, 'hard', `<p>Comments in C do not nest. A programmer tries to hide a line that already has a comment in it:</p>${code('x = 1; /* outer /* inner */ y = 2; */')}<p>How many tokens reach the parser?</p>`, 0, 10, 'The comment ends at the first */. So y = 2; is code again, and the last */ becomes the two tokens * and /. That is x = 1 ; y = 2 ; * /: 10 tokens, and then the parser complains.')],
],
'cd-ll': [
  [q('ll-m1', 'msq', 2, 'hard', 'Which grammars are LL(1)? Choose all that apply.', ['S → a S | b', 'S → a S | a', 'S → A a, with A → a | ε', 'S → a S b | ε'], [0, 3], 'First: a and b pick the rule. Second: both rules start with a. Third: on the token a, A → a fits, and so does A → ε, because a also follows A. Fourth: a picks the first rule, and ε is taken on b or $, which follow S.'),
   q('ll-m2', 'nat', 1, 'easy', `How many symbols are in FIRST(S)? Count ε if it is there.${gr('S → A B C\nA → a | ε\nB → b | ε\nC → c | d | ε')}`, 0, 5, 'A, B and C can all vanish, so the first token can come from any of them: a, b, c or d. And the whole of S can vanish, so ε is in too: 5.'),
   q('ll-m3', 'mcq', 2, 'hard', `This grammar has hidden left recursion. Which grammar says the same without it?${gr('S → A a | b\nA → S c | d')}`, ['S → d a S1 | b S1, S1 → c a S1 | ε', 'S → b S1, S1 → c a S1 | ε', 'S → A a | b, A → d A1, A1 → c A1 | ε', 'S → S c a | d a | b'], 0, 'Put A into S: S → S c a | d a | b. Now S calls itself first. The cure gives S → d a S1 | b S1 and S1 → c a S1 | ε. The second option forgets d a, the third throws away S c, and the fourth is still left recursive.'),
   q('ll-m4', 'mcq', 1, 'easy', 'A recursive descent parser is written for E → E + T | T. When it runs, E() calls itself again and again until the program crashes. Why?', ['The grammar is left recursive: E() calls E() before reading any token', 'The grammar is ambiguous', 'FOLLOW(E) is empty', 'The parser needs two tokens of look-ahead'], 0, 'The function for E → E + T starts by calling E(), and no token has been read, so nothing has changed. It calls itself for ever. Remove the left recursion first: E → T E1, E1 → + T E1 | ε.')],
  [q('ll-g1', 'mcq', 2, 'hard', '<p>A team writes a predictive parser for statements: S → id := E | id ( L ). It looks right on paper, but the parser stops at the very first id: it cannot choose a rule.</p><p>What is the cure?</p>', ['Left factoring: S → id S1, S1 → := E | ( L )', 'Removing left recursion', 'Reading the text from right to left', 'Making the grammar ambiguous'], 0, 'Both rules start with id, so one look is not enough. Take id out in front and decide after it, when := or ( shows which rule is meant.'),
   q('ll-g2', 'nat', 2, 'hard', `<p>A list reader accepts nested lists such as (a,(a,a)). Its grammar is:</p>${gr('S → ( L ) | a\nL → S M\nM → , S M | ε')}<p>How many cells of its LL(1) table are filled?</p>`, 0, 6, 'S fills the cells under ( and a. L → S M also goes under ( and a. M → , S M goes under the comma, and M → ε under ), because ) follows M. 2 + 2 + 2 = 6, and no cell holds two rules.'),
   q('ll-g3', 'mcq', 2, 'hard', `<p>The same list reader parses (a,a). It starts with S on top of $.</p>${gr('S → ( L ) | a\nL → S M\nM → , S M | ε')}<p>What does the stack hold right after the first a has been matched? (Top first.)</p>`, ['M ) $', ') $', 'S M ) $', 'L ) $'], 0, 'S becomes ( L ), and ( is matched. L becomes S M. S becomes a, which is matched. Left on the stack: M ) $.'),
   q('ll-g4', 'nat', 2, 'hard', '<p>A shell has two commands that both start with the word go: go home and go back. The grammar is S → go home | go back.</p><p>As it is written, what is the smallest k for which it is LL(k)?</p>', 0, 2, 'With one token the parser sees only go, and both rules fit. With two it sees go home or go back and knows. So LL(2). Left factoring would make it LL(1).')],
],
'cd-lr': [
  [q('lr-m1', 'nat', 1, 'easy', `How many LR(0) items can be made from this grammar, with S' → S added?${gr('S → A A\nA → a A | b')}`, 0, 10, 'A rule with n signs on the right has n + 1 items. S\' → S has 2, S → A A has 3, A → a A has 3, A → b has 2: 10.'),
   q('lr-m2', 'mcq', 2, 'hard', `What is the weakest parser that can handle this grammar?${gr('E → T + E | T\nT → id')}`, ['SLR(1)', 'LR(0)', 'LALR(1), but not SLR(1)', 'Only CLR(1)'], 0, 'After T, the room holds E → T • + E and E → T •. LR(0) would reduce on every token and also shift +: a conflict. SLR reduces only on FOLLOW(E) = { $ }, and that no longer clashes with +.'),
   q('lr-m3', 'nat', 2, 'hard', `How many states does the CLR(1) automaton of this grammar have?${gr('S → C C\nC → c C | d')}`, 0, 10, 'The LR(0) automaton has 7. Three rooms appear twice in CLR: the room after c, the room with C → d •, and the room with C → c C •, once with look-ahead c/d and once with $. 7 + 3 = 10. LALR merges them back to 7.'),
   q('lr-m4', 'msq', 2, 'hard', 'Which statements are true? Choose all that apply.', ['If a grammar is SLR(1), it is also LALR(1)', 'Merging rooms in LALR can create a new shift-reduce conflict', 'Every LR(0) grammar is also SLR(1)', 'Every unambiguous grammar is CLR(1)'], [0, 2], 'A stronger parser reduces on fewer tokens, so a grammar that works for a weaker one works for the stronger one. Merging can only add reduce-reduce quarrels. And some unambiguous grammars, such as S → a S a | a, are not LR(1).')],
  [q('lr-g1', 'nat', 2, 'hard', `<p>A calculator uses this grammar with an SLR parser. It reads id + id * id.</p>${gr('E → E + T | T\nT → T * F | F\nF → id')}<p>How many moves, shifts and reductions together, does it make before it accepts?</p>`, 0, 13, '5 shifts, one per token. Reductions: F → id, T → F, E → T for the first id. F → id, T → F for the second. Then F → id, T → T * F and E → E + T. That is 8 reductions, and 13 moves in all.'),
   q('lr-g2', 'mcq', 2, 'hard', `<p>A designer runs this grammar through several parser generators:</p>${gr('S → A a | b A c | d c | b d a\nA → d')}<p>Which ones accept it without conflicts?</p>`, ['LALR(1) and CLR(1), but not SLR(1)', 'SLR(1), LALR(1) and CLR(1)', 'Only CLR(1)', 'None: the grammar is ambiguous'], 0, 'After a d at the start, the room holds A → d • and S → d • c. FOLLOW(A) = { a, c }, so SLR wants to reduce on c and also to shift c. But in this room A can only be followed by a. LALR knows that look-ahead, so the quarrel disappears.'),
   q('lr-g3', 'mcq', 2, 'hard', `<p>The designer changes the grammar slightly:</p>${gr('S → A a | b A c | B c | b B a\nA → d\nB → d')}<p>Which parsers accept it now?</p>`, ['CLR(1), but not LALR(1)', 'LALR(1) and CLR(1)', 'SLR(1), LALR(1) and CLR(1)', 'None of them'], 0, 'After d at the start: A → d • on a, B → d • on c. After b d: A → d • on c, B → d • on a. CLR keeps these as two rooms, and each is fine. LALR merges them, since their items are the same, and then both reductions want a and c: a reduce-reduce conflict.'),
   q('lr-g4', 'nat', 2, 'hard', `<p>A tiny data format has values that are numbers or lists of values:</p>${gr('V → [ L ] | n\nL → L , V | V')}<p>How many states has its LR(0) automaton, with V' → V added?</p>`, 0, 9, 'The start room; after V; after [ (which also handles [ inside a list); after n; after [ L; after V inside a list; after [ L ]; after L ,; and after L , V. That is 9. Going through [ or n again leads back to rooms that already exist.')],
],
'cd-sdt': [
  [q('sd-m1', 'nat', 2, 'hard', `What is the value of 6 & 2 # 5 # 1 & 3 ?${gr('E → T # E1 { E.val = T.val − E1.val }\nE → T { E.val = T.val }\nT → T1 & F { T.val = T1.val × F.val }\nT → F { T.val = F.val }\nF → num')}`, 0, 10, '& stands deeper, so it binds first: 6 & 2 = 12 and 1 & 3 = 3. # names itself on the right, so it goes from the right: 12 − (5 − 3) = 10.'),
   q('sd-m2', 'mcq', 2, 'hard', `The jobs stand at the front of the rules. What is printed for a * b + c ?${gr('E → { print + } E1 + T | T\nT → { print * } T1 * F | F\nF → id { print id }')}`, ['+ * a b c', 'a b * c +', '* a b + c', '+ a * b c'], 0, 'Walk the tree from left to right and do each job as you pass it. The top rule is E → E1 + T, so + comes first. Inside E1, T → T1 * F prints *, then a and b. c comes last. This is prefix form.'),
   q('sd-m3', 'mcq', 1, 'easy', 'The dependency graph of a tree has the arrows a → b, a → c, c → b and b → d. In which order can the tags be filled?', ['a, c, b, d', 'a, b, c, d', 'b, a, c, d', 'a, c, d, b'], 0, 'A tag can be filled only when every tag with an arrow into it is done. b needs a and c, and d needs b. So a, then c, then b, then d.'),
   q('sd-m4', 'nat', 1, 'easy', `How many nodes does the parse tree of a + b * c have, tokens included?${gr('E → E + T | T\nT → T * F | F\nF → id')}`, 0, 13, 'E, E, T, F, a, then +, then T, T, F, b, *, F, c: 13. The syntax tree needs only 5: + with a and *, and * with b and c.')],
  [q('sd-g1', 'nat', 2, 'hard', `<p>An editor shows how deeply brackets are nested. It uses:</p>${gr('S → ( S1 ) S2 { S.d = max(S1.d + 1, S2.d) }\nS → ε { S.d = 0 }')}<p>What is S.d for (()(())) ?</p>`, 0, 3, 'The outer pair adds 1 to what is inside it. Inside is ()(()), and its deeper part (()) has depth 2. So 2 + 1 = 3.'),
   q('sd-g2', 'mcq', 2, 'hard', '<p>A compiler team wants to fill all tags in one walk from left to right. One rule is A → B C D, with the jobs B.i = A.i, C.i = D.s, D.i = B.s and A.s = C.s.</p><p>Which job stops the definition from being L-attributed?</p>', ['C.i = D.s', 'B.i = A.i', 'D.i = B.s', 'A.s = C.s'], 0, 'An inherited tag may only use the parent and brothers on its left. D stands to the right of C, so C.i = D.s needs a value that does not exist yet. D.i = B.s is fine, B is on the left. A.s is synthesized and may use any child.'),
   q('sd-g3', 'mcq', 2, 'hard', `<p>A bottom-up parser does each job when it reduces:</p>${gr('S → x A y { print 1 } | x { print 2 }\nA → S S { print 3 } | z { print 4 }')}<p>What does it print for x x z y x y ?</p>`, ['4 1 2 3 1', '1 4 2 3 1', '4 1 3 2 1', '2 4 1 3 1'], 0, 'The outer S → x A y has A → S S. The first S is x z y: A → z prints 4, then S → x A y prints 1. The second S is just x: 2. Then A → S S prints 3, and the outer S prints 1. Children always come before the parent.'),
   q('sd-g4', 'nat', 2, 'hard', `<p>A compiler works out how many bytes an array needs:</p>${gr('T → B C { C.b = B.w; T.w = C.w }\nB → int { B.w = 4 } | char { B.w = 1 }\nC → [ num ] C1 { C1.b = C.b; C.w = num.val × C1.w }\nC → ε { C.w = C.b }')}<p>What is T.w for int [3][5] ?</p>`, 0, 60, 'The width 4 travels down as the inherited tag b, to the end of the list. Then it climbs back up: 5 × 4 = 20, then 3 × 20 = 60.')],
],
'cd-run': [
  [q('rn-m1', 'nat', 2, 'hard', `Arguments are passed by name. What is printed?${code(`int i = 0;
int A[3] = {5, 6, 7};
int f(int x) { i = i + 1; return x + x; }
int main() { print(f(A[i])); }`)}`, 0, 12, 'By name, x stands for the text A[i], worked out each time it is used. By then i is already 1, so x is A[1] = 6, twice: 12. By value it would be A[0] + A[0] = 10.'),
   q('rn-m2', 'mcq', 1, 'easy', `What is printed with static scoping, and with dynamic scoping?${code(`int x = 1;
void p() { print(x); }
void q() { int x = 2; p(); }
int main() { q(); p(); }`)}`, ['Static: 1 1. Dynamic: 2 1', 'Static: 1 1. Dynamic: 2 2', 'Static: 2 1. Dynamic: 1 1', 'Static: 1 2. Dynamic: 2 1'], 0, 'Static: p is written at the top level, so it always sees the global x = 1. Dynamic: the first time q calls p, so p sees q\'s x = 2. The second time main calls it, and main has no x, so the global 1.'),
   q('rn-m3', 'nat', 2, 'hard', `How many activation records of g are created in total during g(16)? Count every call.${code(`int g(int n) {
  if (n <= 1) return 1;
  return g(n / 2) + g(n / 2);
}`)}`, 0, 31, 'Draw the activation tree: g(16) calls g(8) twice, each g(8) calls g(4) twice, and so on down to g(1). 1 + 2 + 4 + 8 + 16 = 31 calls. Only 5 lie on the stack at the same time.'),
   q('rn-m4', 'msq', 1, 'easy', 'Which of these need the heap? Choose all that apply.', ['A linked list that keeps growing while the program runs', 'A local int in a recursive function', 'An inner function returned by its outer function, which still uses a local of the outer one', 'A global counter'], [0, 2], 'A growing list lives longer than any one call. An inner function that outlives its parent still needs the parent\'s local, so that local cannot stay on a tray that is taken away. A local int lives on the stack, a global in the static area.')],
  [q('rn-g1', 'nat', 2, 'hard', `<p>A language passes arguments by copy-restore, and copies them back from left to right.</p>${code(`void f(int a, int b) { a = 5; b = b + a; }
int main() { int x = 1; f(x, x); print(x); }`)}<p>What is printed?</p>`, 0, 6, 'a and b both get a copy of 1. a = 5, then b = 1 + 5 = 6. At the end a goes back into x (5), then b goes back into x (6). By reference the answer would be 10, because a and b would both be x.'),
   q('rn-g2', 'nat', 2, 'hard', '<p>Main contains P, P contains Q, and Q contains R. The calls are Main → P → Q → R → Q → R.</p><p>Start at the newest tray of R and follow access links until you reach Main. How many trays do you visit, both ends included?</p>', 0, 4, 'R\'s access link goes to the newest Q, Q\'s goes to P, and P\'s goes to Main. R, Q, P, Main: 4 trays, while 6 lie on the stack. The older R and Q are skipped.'),
   q('rn-g3', 'nat', 2, 'hard', `<p>A fast power function halves the exponent each time:</p>${code(`int pw(int x, int n) {
  if (n == 0) return 1;
  int h = pw(x, n / 2);
  return n % 2 ? x * h * h : h * h;
}`)}<p>How many trays of pw lie on the stack at most during pw(2, 100)?</p>`, 0, 8, 'n goes 100, 50, 25, 12, 6, 3, 1, 0, and each call waits for the next one: 8 trays.'),
   q('rn-g4', 'nat', 2, 'hard', `<p>A team moves an old program to a language with dynamic scoping.</p>${code(`int x = 10;
int f() { return x * 2; }
int g(int x) { return f() + x; }
int main() { int x = 3; print(g(5) + f()); }`)}<p>What does it print now?</p>`, 0, 21, 'In g(5), f looks for x in its caller g, where x = 5: f() = 10, and g returns 15. Then main calls f directly, and main\'s x is 3: f() = 6. 15 + 6 = 21. With static scoping both calls of f see the global 10: 25 + 20 = 45.')],
],
'cd-ir': [
  [q('ir-m1', 'nat', 2, 'hard', 'int A[10][20] is stored column by column from address 1000. An int has 4 bytes. At which address does A[3][5] lie?', 0, 1212, 'Column by column, the 5 full columns before it hold 10 cells each, then 3 more: 5 × 10 + 3 = 53 cells. 1000 + 53 × 4 = 1212. Row by row it would be 1260.'),
   q('ir-m2', 'mcq', 1, 'easy', 'What is (a + b) * (c − d) / e in postfix form?', ['a b + c d − * e /', 'a b + c d − e / *', '+ a b − c d * / e', 'a b c d + − * e /'], 0, 'Write both inputs, then the sign. * and / go from the left, so the product is done first and then divided by e.'),
   q('ir-m3', 'nat', 2, 'hard', `How many different names has the SSA form? Count the values that come in, too.${code(`x = a * b;
y = x + c;
x = y - x;
z = x * y;
y = z + a;`)}`, 0, 8, 'In SSA each line writes a new name: x1, y1, x2, z1, y2. The values that come in, a, b and c, are names too. 5 + 3 = 8.'),
   q('ir-m4', 'nat', 2, 'hard', 'Each input must first be loaded into a register, and an instruction joins two registers. How many registers are needed at least for a * b + c * (d + e) ?', 0, 3, 'Label the tree from below. a * b needs 2. d + e needs 2, so c * (d + e) has children 1 and 2 and needs 2. At the top both sides need 2: 3.')],
  [q('ir-g1', 'mcq', 2, 'hard', `<p>A student reads the code a compiler made for v = A[i][j], where A holds ints of 4 bytes:</p>${code(`t1 = j * 24
t2 = i * 4
t3 = t1 + t2
v  = A[t3]`)}<p>What does this tell you about A?</p>`, ['It is stored column by column, and each column has 6 cells', 'It is stored row by row, and each row has 6 cells', 'It is stored row by row, and each row has 24 cells', 'It is stored column by column, and each column has 24 cells'], 0, 'One step in j jumps 24 bytes, that is 6 ints, while one step in i jumps a single int. So the cells of one column lie next to each other: column by column, 6 cells per column. A has 6 rows.'),
   q('ir-g2', 'mcq', 2, 'hard', '<p>A one-pass compiler translates if (a < b || c < d && e < f) with backpatching. Each comparison makes one jump for true and one for false, both with holes.</p><p>When the whole condition is done, how many holes are in its truelist and in its falselist?</p>', ['truelist 2, falselist 2', 'truelist 3, falselist 3', 'truelist 1, falselist 3', 'truelist 2, falselist 1'], 0, '&& binds first: a < b || (c < d && e < f). The right part is true only through e < f, and false through c < d or e < f. The whole is true through a < b or e < f: 2 holes. The false jump of a < b is filled at once with the start of c < d, so false holes come only from the right part: 2.'),
   q('ir-g3', 'nat', 2, 'hard', '<p>A compiler writes x = (a + b) * (a + b) − c * d as three-address code, with one temporary per sign. Then its DAG pass notices repeated work.</p><p>How many temporaries are left?</p>', 0, 4, 'There are 5 signs: two +, two *, one −. But a + b appears twice, and the DAG works it out once. Left: a + b, its square, c * d, and the difference. 4.'),
   q('ir-g4', 'mcq', 1, 'easy', '<p>An optimiser keeps moving lines of intermediate code around. With triples every move breaks something, because a triple points to other triples by their line number.</p><p>Which form fixes this and still saves the space of triples?</p>', ['Indirect triples', 'Quadruples', 'Postfix code', 'A parse tree'], 0, 'Indirect triples keep a separate list of pointers. The optimiser reorders that list, and the triples themselves never move. Quadruples would also work, but they spend a name on every result.')],
],
'cd-opt': [
  [q('op-m1', 'nat', 1, 'easy', `How many basic blocks are there?${code(`1: s = 0
2: i = 1
3: if i > n goto 9
4: t = i % 2
5: if t == 0 goto 7
6: s = s + i
7: i = i + 1
8: goto 3
9: print s`)}`, 0, 6, 'Leaders: line 1, line 3 (a jump target), line 4 (after a jump), line 6 (after a jump), line 7 (a target) and line 9 (a target). 6 blocks.'),
   q('op-m2', 'nat', 2, 'hard', `Use no algebra. How many nodes has the DAG of this block?${code(`x = a + b
y = b + a
z = x * y
w = a + b
v = z - w`)}`, 0, 6, 'Leaves a and b. a + b is one node. b + a has its children the other way round, so without algebra it is a new node. w = a + b hangs on the first one. Then x * y and z − w. 2 + 4 = 6. With the rule a + b = b + a there would be 5.'),
   q('op-m3', 'mcq', 1, 'easy', `The compiler moves x = y * z in front of the loop. What is this called?${code(`for (i = 0; i < n; i++) {
  x = y * z;
  a[i] = x + i;
}`)}`, ['Loop-invariant code motion', 'Strength reduction', 'Constant folding', 'Peephole optimisation'], 0, 'y * z gives the same value in every round, because neither y nor z changes inside the loop. So it is done once, before the loop.'),
   q('op-m4', 'msq', 1, 'easy', 'Which of these can a peephole optimiser do? Choose all that apply.', ['Remove a load right after a store to the same place', 'Replace a jump to a jump by one jump', 'Move a calculation out of a loop', 'Replace add 1 by a faster inc'], [0, 1, 3], 'A peephole looks only at a tiny window of neighbouring orders. Moving code out of a loop needs to see the whole loop in the flow graph.')],
  [q('op-g1', 'mcq', 2, 'hard', `<p>A function finds the largest number in an array a of n numbers:</p>${code(`1: i = 0
2: m = a[0]
3: i = i + 1
4: if i >= n goto 9
5: t = a[i]
6: if t <= m goto 3
7: m = t
8: goto 3
9: return m`)}<p>Its flow graph gets one node per basic block, plus ENTRY and EXIT. How many nodes and edges?</p>`, ['7 nodes and 8 edges', '7 nodes and 7 edges', '6 nodes and 7 edges', '5 nodes and 6 edges'], 0, 'Leaders 1, 3, 5, 7 and 9 give 5 blocks: {1, 2}, {3, 4}, {5, 6}, {7, 8} and {9}. Edges: B1 → B2, B2 → B5, B2 → B3, B3 → B2, B3 → B4, B4 → B2. Add ENTRY → B1 and B5 → EXIT: 7 nodes and 8 edges.'),
   q('op-g2', 'nat', 2, 'hard', `<p>An optimiser knows that + and * do not care about order: a * b = b * a.</p>${code(`p = a * b
q = b * a
r = p + c
s = c + q
t = r * s`)}<p>How many nodes has the smallest DAG?</p>`, 0, 6, 'With the swap rule, q is the same node as p, and then s = c + q is the same as r = p + c. Left: the leaves a, b, c, then a * b, then + c, then that times itself. 6 nodes. Without the swap rule there would be 8.'),
   q('op-g3', 'mcq', 2, 'hard', `<p>A loop clears a table of 4-byte cells:</p>${code(`for (i = 0; i < n; i++) {
  t = 4 * i;
  p = base + t;
  *p = 0;
}`)}<p>After strength reduction, and removing the counter i that is no longer needed, what may the loop look like?</p>`, ['p = base; e = base + 4 * n; while (p < e) { *p = 0; p = p + 4; }', 'for (i = 0; i < n; i++) { p = base + 4 * i; *p = 0; }', 'p = base; while (p < n) { *p = 0; p = p + 1; }', 't = 4 * n; for (i = 0; i < n; i++) *(base + t) = 0;'], 0, '4 * i grows by 4 each round, so p can simply grow by 4, and the multiplication is gone. Then i is only used in the test, and i < n is the same as p < base + 4n, so i can go too. The second option is unchanged, the third compares an address with n, and the fourth writes to the same place every time.'),
   q('op-g4', 'nat', 1, 'easy', '<p>A program runs five if-else statements one after the other, then a switch with 3 cases, each ending in break. There are no loops.</p><p>How many different ways are there through its flow graph?</p>', 0, 96, 'Each if-else has 2 ways, the switch has 3, and the choices do not depend on each other: 2⁵ × 3 = 96.')],
],
'cd-flow': [
  [q('fl-m1', 'nat', 2, 'hard', `After the last line only w is needed. How many variables are live before line 1?${code(`1: t = a + b
2: u = t * c
3: a = u - d
4: v = a + t
5: w = v * u`)}`, 0, 4, 'Go up from the end. Before 5: v, u. Before 4: a, t, u. Before 3: u, d, t. Before 2: t, c, d. Before 1: a, b, c, d. a is live at the top because line 1 reads it, even though line 3 writes it later.'),
   q('fl-m2', 'mcq', 1, 'easy', 'Which analysis tells the compiler that the line x = 5 can be deleted, because x is never read afterwards?', ['Live variables', 'Reaching definitions', 'Available expressions', 'Constant propagation'], 0, 'If x is dead right after the line, the value is never used, and the line is dead code. That is exactly what liveness finds.'),
   q('fl-m3', 'nat', 2, 'hard', '<p>B1: d1: x = 1; d2: y = 2. Then B2.</p><p>B2: d3: x = x + 1. Then B3 or B4.</p><p>B3: d4: y = x * 2. Then back to B2.</p><p>B4: d5: z = x + y.</p><p>How many definitions reach the start of B4?</p>', 0, 3, 'Every way into B4 goes through B2, and d3 there kills d1. So x can only come from d3. y can come from d2 (no round of the loop) or from d4 (after a round). d2, d3 and d4: 3.'),
   q('fl-m4', 'msq', 2, 'hard', '<p>B1: a = 2; b = 3. Then B2 or B3.</p><p>B2: c = a + b; d = 1. Then B4.</p><p>B3: c = 5; d = 2. Then B4.</p><p>B4: e = c * 2; f = a + d.</p><p>Which values does constant propagation know as constants at the end of B4? Choose all that apply.</p>', ['a', 'c', 'e', 'f'], [0, 1, 2], 'a is 2 on both ways. c is 2 + 3 = 5 on the left and 5 on the right: the same number, so it is known, and e = 10. d is 1 or 2, so f = a + d is unknown.')],
  [q('fl-g1', 'nat', 2, 'hard', `<p>A small chip has very few registers, and the compiler may never put a value back into memory. After the last line only x is needed.</p>${code(`p = a + b
q = p * a
r = q - b
s = p + r
b = s * q
x = b + s`)}<p>How many registers are needed at least?</p>`, 0, 3, 'Live between the lines: {a, b}, {a, b, p}, {b, p, q}, {p, q, r}, {q, s}, {b, s}, {x}. At most 3 are alive at once, and each line can put its result into a register that has just died. So 3.'),
   q('fl-g2', 'mcq', 2, 'hard', '<p>A loop works out a * b again and again.</p><p>B1: x = a * b. Then B2.</p><p>B2: y = a * b; a = a + 1. Then B2 again, or B3.</p><p>B3: z = a * b.</p><p>Is a * b available at the start of B2?</p>', ['No: on the way back from B2, a has just changed', 'Yes: B1 works it out before the loop', 'Yes: B2 works it out itself', 'Only in the first round, so the analysis says yes'], 0, 'Available means done on every way in, with no change since. The way from B1 is fine, but the way back from the end of B2 comes after a = a + 1. The intersection says no, so the line in B2 cannot be removed.'),
   q('fl-g3', 'nat', 2, 'hard', '<p>A loop adds a times i into s.</p><p>B1: i = 0; s = 0. Then B2.</p><p>B2: t = a * i; s = s + t; i = i + 1. Then B2 again, or B3.</p><p>B3: r = s + b.</p><p>After B3 only r is needed. How many variables are live at the entry of B1?</p>', 0, 2, 'B2 and B3 read a, b, i and s. But B1 writes i and s before anyone reads them, so they are not live at its entry. Only a and b: 2.'),
   q('fl-g4', 'nat', 2, 'hard', `<p>A clean-up pass deletes every line whose result is never read, and runs again until nothing more goes. After the last line only b is needed.</p>${code(`1: a = x + 1
2: b = a * 2
3: c = b + x
4: a = y * 3
5: d = a + y
6: b = d - a
7: e = b + c`)}<p>How many lines are deleted in the end?</p>`, 0, 4, 'Line 7 writes e, which nobody reads: gone. Now c is never read, so line 3 goes. Then the b of line 2 is overwritten by line 6 before any read: gone. Then the a of line 1 is never read: gone. Lines 4, 5 and 6 stay. 4 lines.')],
] };
for (const [id, [m, g]] of Object.entries(SETS)) topic(id).sets = [{ ...S2, qs: m }, { ...S3, qs: g }];
}
