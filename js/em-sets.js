/* Engineering Mathematics: a page for the one syllabus idea that had none (independent vectors, span, basis),
   and two more question sets per topic. Set 2 asks new kinds of questions on the same ideas.
   Set 3 is GATE-style: a small story first, and the idea to use is only hinted.
   Every answer was computed by a program: exact fractions for determinants, ranks and systems, numbers for limits and integrals. */
{
const { C, T, fig, arr } = GC, { mx, up, lo } = GC.emKit;
const P = GC.content.em.topics, topic = id => P.find(t => t.id === id);
const page = (id, after, card) => { const t = topic(id), i = t.cards.findIndex(c => c.h === after); t.cards.splice(i < 0 ? t.cards.length : i + 1, 0, card); };
const q = (id, t, m, d, text, o, a, e, y, tol) => ({ id: 'em-' + id, t, m, d, q: text, o, a, e, y, ...(tol ? { tol } : {}) });
const say = (x, y, t, o) => T(x, y, t, { s: 16, w: 600, ...o });

/* ------------------------------------------------------------------ new page */
page('em-sys', 'Zero on the right side', { n: 'v1', h: 'Arrows that need each other',
  b: `<p>Some arrows are <b>linearly independent</b>: none of them can be built from the others. Others are <b>dependent</b>: one of them is only a mix of the rest.</p><p>Example: (1, 2, 3), (4, 5, 6) and (7, 8, 9). The third is 2 × the second − the first. So they are dependent.</p><p>The test: write the arrows as the columns of a matrix.</p><ul><li>They are independent exactly when the <b>rank</b> equals the number of arrows.</li><li>n arrows with n numbers each: independent exactly when <b>det ≠ 0</b>.</li><li>More than n arrows with n numbers each are <b>always</b> dependent.</li></ul><p>All mixes of some arrows together are their <b>span</b>. Its <b>dimension</b> is the rank. A <b>basis</b> is a set of independent arrows that spans everything. In a space of n numbers every basis has exactly n arrows.</p><p>A set of arrows is a <b>subspace</b> when it contains 0, and adding or stretching never leads out of it. All (x, y, z) with x + y + z = 0 form one, of dimension 2. With x + y + z = 1 they do not, because 0 is missing.</p><p class="key">Independent ⇔ rank = number of arrows. Dimension of the span = rank.</p>`,
  fig: fig(440, 210, 'Left: two arrows in different directions span the whole plane. Right: two arrows on one line are dependent and span only that line', `${arr(60, 170, 160, 70, C.red)}${arr(60, 170, 190, 160, '#1769B0')}${say(110, 198, 'independent: the whole plane')}<path d="M250 190L420 40" stroke="#C9D4E0" stroke-width="3" stroke-dasharray="7 6"/>${arr(270, 172, 330, 119, C.red)}${arr(270, 172, 390, 66, '#1769B0')}${say(335, 198, 'dependent: one line')}`) });
topic('em-sys').worked.push({ q: `Are the arrows (1, 2, 1), (2, 1, 0) and (4, 5, 2) independent? What is the dimension of their span?`,
  steps: [`Put the arrows into a matrix as rows. As columns would give the same determinant.`, `${mx([[1, 2, 1], [2, 1, 0], [4, 5, 2]], 1)} = 1 · (2 − 0) − 2 · (4 − 0) + 1 · (10 − 4) = 2 − 8 + 6 = 0.`, 'So they are dependent. Indeed 2 · (1, 2, 1) + (2, 1, 0) = (4, 5, 2).', 'The first two point in different directions, so the rank is 2.'], ans: 'Dependent. Their span is a plane: dimension 2.' });

/* ------------------------------------------------------------------ question sets */
const S2 = { h: 'Set 2', sub: 'More practice', note: 'New kinds of questions on the same ideas. They do not change whether the topic is cleared, but each right answer earns XP and a wrong one goes to your mistake book.' };
const S3 = { h: 'Set 3', sub: 'GATE-style stories', note: 'Longer questions, the way GATE writes them: a small story, and you must first see which idea it is really about. Read slowly and find what is being asked.' };
const SETS = {
'em-mat': [
  [q('ma-m1', 'nat', 1, 'easy', `What is ${mx([[2, 0, 1], [1, 3, 2], [1, 1, 3]], 1)}?`, 0, 12, 'Along the first row: 2 · (9 − 2) − 0 + 1 · (1 − 3) = 14 − 2 = 12. The zero saves one small determinant.'),
   q('ma-m2', 'nat', 2, 'hard', `A is a 3 × 3 matrix with det A = 9. What is det(3${up('A', '−1')})?`, 0, 3, `det ${up('A', '−1')} = 1/9. Multiplying a 3 × 3 matrix by 3 multiplies the determinant by 3³ = 27. 27 / 9 = 3.`),
   q('ma-m3', 'msq', 1, 'easy', 'Which of these matrices have no inverse? Choose all that apply.', [mx([[2, 4], [1, 2]]), mx([[1, 2], [3, 4]]), mx([[0, 0], [1, 5]]), mx([[3, 0], [0, 3]])], [0, 2], 'No inverse when the determinant is 0: 4 − 4 = 0, and 0 − 0 = 0. The others give −2 and 9.'),
   q('ma-m4', 'nat', 1, 'easy', `${mx([[1, 2], [3, 4]])} · ${mx([[2, 0], [1, 1]])}: what is the number in the bottom left corner?`, 0, 10, 'Row 2 of the left matrix times column 1 of the right: 3 · 2 + 4 · 1 = 10.')],
  [q('ma-g1', 'nat', 1, 'easy', `<p>A photo app stretches every picture with the matrix ${mx([[3, 1], [1, 2]])}. A square sticker of 1 cm² is put on the photo before the stretch.</p><p>How many cm² does the sticker cover afterwards?</p>`, 0, 5, 'Areas are multiplied by the determinant: 3 · 2 − 1 · 1 = 5.'),
   q('ma-g2', 'nat', 2, 'hard', '<p>Meena works out a 3 × 3 determinant and gets 6. Then her brother plays with the matrix: he swaps rows 1 and 3, multiplies row 2 by 4, and finally adds row 1 to row 3.</p><p>What is the determinant now?</p>', 0, -24, 'Swapping changes the sign: −6. Row times 4: −24. Adding one row to another changes nothing: −24.'),
   q('ma-g3', 'nat', 2, 'hard', `<p>Two friends hide messages: each pair of numbers is multiplied by ${mx([[4, 7], [2, 6]])}. To read a message, the receiver must multiply by the inverse.</p><p>What is the top left number of the inverse?</p>`, 0, 0.6, 'det = 24 − 14 = 10. The inverse is (6, −7; −2, 4) ÷ 10. Top left: 6 / 10 = 0.6.', undefined, 0.01),
   q('ma-g4', 'nat', 1, 'hard', `<p>A teacher writes ${mx([[2, 9, 4, 1], [0, -1, 8, 3], [0, 0, 3, 7], [0, 0, 0, 5]], 1)} on the board and gives the class one minute.</p><p>What is it?</p>`, 0, -30, 'Below the diagonal there are only zeros. Then the determinant is the product of the diagonal: 2 · (−1) · 3 · 5 = −30. The numbers above do not matter.')],
],
'em-sys': [
  [q('sy-m1', 'nat', 1, 'easy', `What is the rank of ${mx([[1, 2, 3], [2, 4, 6], [1, 0, 1]])}?`, 0, 2, 'Row 2 is twice row 1, so it disappears. Rows 1 and 3 point in different directions: rank 2.'),
   q('sy-m2', 'nat', 2, 'hard', 'x + y + z = 6, x + 2y + 3z = 14 and 2x + 3y + 4z = k. For which k are there endlessly many solutions?', 0, 20, 'The left side of row 3 is row 1 + row 2. So the right side must be 6 + 14 = 20 too. For any other k there is no solution at all.'),
   q('sy-m3', 'nat', 2, 'hard', 'For which k are the arrows (1, 1, 0), (0, 1, 1) and (1, 0, k) dependent?', 0, -1, `Dependent when the determinant is 0: ${mx([[1, 1, 0], [0, 1, 1], [1, 0, 'k']], 1)} = 1 · (k − 0) − 1 · (0 − 1) + 0 = k + 1. So k = −1.`),
   q('sy-m4', 'nat', 1, 'easy', `${mx([[2, 1], [6, 5]])} = L · U, where L has 1s on its diagonal. What is the bottom right number of U?`, 0, 2, 'Row 2 − 3 · row 1 cleans the 6 away: 5 − 3 · 1 = 2. The 3 goes into L.')],
  [q('sy-g1', 'nat', 2, 'hard', '<p>A baker sells bread, cake and cookies. Three bills: 1 bread, 1 cake and 1 cookie cost 10. 2 breads, 1 cake and 3 cookies cost 18. 2 cakes and 1 cookie cost 13.</p><p>What does one cookie cost?</p>', 0, 3, 'Solve x + y + z = 10, 2x + y + 3z = 18 and 2y + z = 13. Row 2 − 2 · row 1 gives −y + z = −2, so z = y − 2. Put this into row 3: 3y − 2 = 13, so y = 5. Then z = 3 and x = 2.'),
   q('sy-g2', 'nat', 2, 'hard', '<p>A paint shop describes colours as arrows (red, green, blue). It has four base colours: (1, 0, 1), (0, 1, 1), (1, 1, 2) and (2, 1, 3).</p><p>All colours it can mix form a space. What is its dimension?</p>', 0, 2, 'The dimension of the span is the rank. (1, 1, 2) is the sum of the first two, and (2, 1, 3) is 2 · first + second. Only two directions are left: 2.'),
   q('sy-g3', 'nat', 1, 'easy', '<p>A matrix A has 5 rows and 8 columns, and its 5 rows are independent.</p><p>In the solutions of Ax = 0, how many letters can be chosen freely?</p>', 0, 3, 'The rank is 5. rank + nullity = number of columns: 8 − 5 = 3.'),
   q('sy-g4', 'mcq', 2, 'hard', '<p>Two pipes fill tanks. The engineer writes x + 2y = 3 and 2x + ky = m, and finds that every point of a whole line solves both.</p><p>What are k and m?</p>', ['k = 4, m = 6', 'k = 4, m = 3', 'k = 2, m = 6', 'k = 1, m = 6'], 0, 'Endlessly many solutions: the second equation must be the first one, doubled. So k = 4 and m = 6. With k = 4 and another m the lines are parallel: no solution.')],
],
'em-eig': [
  [q('ei-m1', 'nat', 1, 'easy', `What is the larger eigenvalue of ${mx([[2, 1], [1, 2]])}?`, 0, 3, 'Sum = trace = 4, product = det = 3. So 3 and 1.'),
   q('ei-m2', 'nat', 2, 'hard', `A 3 × 3 matrix A has the eigenvalues 1, 2 and 3. What is the sum of the eigenvalues of ${up('A', '−1')} + 2I? (two decimals)`, 0, 7.83, 'Each λ becomes 1/λ + 2: 3, 2.5 and 2.33. Together about 7.83.', undefined, 0.01),
   q('ei-m3', 'mcq', 1, 'easy', `What are the eigenvalues of ${mx([[3, 5, 7], [0, -1, 2], [0, 0, 4]])}?`, ['3, −1, 4', '3, 5, 7', '0, 0, 0', '15, −1, 4'], 0, 'A triangle matrix has its eigenvalues on the diagonal.'),
   q('ei-m4', 'nat', 1, 'easy', `${mx([[2, 1], [0, 3]])} has the eigenvalue 3 with an eigenvector (1, k). What is k?`, 0, 1, '(A − 3I) v = 0: the first row gives −1 · 1 + 1 · k = 0, so k = 1.')],
  [q('ei-g1', 'nat', 2, 'hard', `<p>A survey table has 3 equal columns: ${mx([[1, 1, 1], [2, 2, 2], [3, 3, 3]])}.</p><p>What is its largest eigenvalue?</p>`, 0, 6, 'It is the column (1, 2, 3) times the row (1, 1, 1). Then one eigenvalue is 1 + 2 + 3 = 6, and the others are 0.'),
   q('ei-g2', 'nat', 2, 'hard', `<p>A student must find ${up('A', '2')} − 5A for A = ${mx([[1, 2], [3, 4]])}, and is too lazy to multiply. She remembers that a matrix obeys its own equation.</p><p>The answer is k · I. What is k?</p>`, 0, 2, `The equation of A: λ² − 5λ − 2 = 0 (trace 5, det −2). So ${up('A', '2')} − 5A − 2I = 0, and ${up('A', '2')} − 5A = 2I.`),
   q('ei-g3', 'nat', 2, 'hard', '<p>A 3 × 3 matrix has trace 6 and determinant 6. A test shows that 1 is one of its eigenvalues.</p><p>What is its largest eigenvalue?</p>', 0, 3, 'The other two add up to 6 − 1 = 5 and multiply to 6 ÷ 1 = 6. So they are 2 and 3.'),
   q('ei-g4', 'nat', 2, 'hard', `<p>A 4 × 4 matrix A does nothing more when it is used twice: ${up('A', '2')} = A. Its trace is 3.</p><p>What is det(A + I)?</p>`, 0, 8, `If Av = λv, then ${up('A', '2')}v = λ²v = λv, so λ is 0 or 1. The trace 3 means three 1s and one 0. A + I has 2, 2, 2, 1: the determinant is 8.`)],
],
'em-lim': [
  [q('li-m1', 'nat', 1, 'easy', `What is the limit of (${up('e', '3x')} − 1) / x for x → 0?`, 0, 3, `(${up('e', 'u')} − 1) / u → 1. With u = 3x: 3 · 1 = 3.`),
   q('li-m2', 'nat', 1, 'easy', 'What is the limit of (3x² + 2x) / (5x² − 7) for x → ∞?', 0, 0.6, 'Only the highest powers matter: 3x² / 5x² = 0.6.', undefined, 0.01),
   q('li-m3', 'mcq', 1, 'easy', 'f(x) = |x − 2|. What is true at x = 2?', ['Continuous, but not differentiable', 'Differentiable, but not continuous', 'Both', 'Neither'], 0, 'The road has no gap, but a corner: slope −1 on the left, +1 on the right. Differentiable without continuous never happens.'),
   q('li-m4', 'nat', 1, 'easy', 'What is the limit of ln(1 + 4x) / (2x) for x → 0?', 0, 2, 'ln(1 + u) / u → 1. Here u = 4x, so ln(1 + 4x) ≈ 4x, and 4x / 2x = 2.')],
  [q('li-g1', 'nat', 1, 'easy', '<p>A robot moves along a rail. After t seconds it is at s(t) = t³ − 6t² + 9t metres.</p><p>At which second does it stand still for the first time (t &gt; 0)?</p>', 0, 1, 'Its speed is the slope: s′(t) = 3t² − 12t + 9 = 3(t − 1)(t − 3). It is 0 first at t = 1.'),
   q('li-g2', 'nat', 1, 'easy', '<p>A program computes sin(3x) / x, but crashes at x = 0. The programmer adds one line: “at x = 0, return k”.</p><p>Which k makes the function continuous?</p>', 0, 3, 'k must be the limit: sin(3x) / x = 3 · sin(3x) / (3x) → 3.'),
   q('li-g3', 'nat', 2, 'hard', `<p>A bank pays interest so often that the money grows like ${up('(1 + 2x)', '1/x')} as x becomes tiny.</p><p>What is the limit for x → 0? (two decimals)</p>`, 0, 7.39, `${up('(1 + u)', '1/u')} → e. With u = 2x the power is 2/u, so the limit is e² ≈ 7.39.`, undefined, 0.01),
   q('li-g4', 'nat', 2, 'hard', '<p>A student plugs x = 0 into (x − sin x) / x³ and gets 0/0. She takes the slopes three times.</p><p>What is the limit for x → 0? (two decimals)</p>', 0, 0.17, '(1 − cos x) / 3x² is still 0/0. sin x / 6x is still 0/0. cos x / 6 → 1/6 ≈ 0.17.', undefined, 0.01)],
],
'em-max': [
  [q('mx-m1', 'nat', 1, 'easy', 'What is the largest value of x(10 − x)?', 0, 25, 'Slope 10 − 2x = 0 at x = 5. 5 · 5 = 25.'),
   q('mx-m2', 'nat', 2, 'hard', 'What is the smallest value of x³ − 3x on [0, 2]?', 0, -2, 'Slope 3x² − 3 = 0 at x = 1, value −2. The ends give 0 and 2. The smallest is −2.'),
   q('mx-m3', 'mcq', 1, 'hard', `f(x) = ${up('x', '4')}. At x = 0 both f′ and f″ are 0. What is there?`, ['A minimum', 'A maximum', 'No extremum', 'Nothing can be said'], 0, 'When the second slope is 0 the test says nothing, so look at f itself: x⁴ ≥ 0 everywhere and is 0 only at 0. A minimum.'),
   q('mx-m4', 'nat', 1, 'easy', 'f(x) = x² − 4x + 3 on [1, 3]. Where does Rolle’s theorem promise f′(c) = 0?', 0, 2, 'f(1) = f(3) = 0. f′(c) = 2c − 4 = 0 gives c = 2.')],
  [q('mx-g1', 'nat', 2, 'hard', '<p>A farmer has 40 m of fence for a field along a river. The river side needs no fence, so the fence makes three sides of a rectangle.</p><p>What is the largest area in m²?</p>', 0, 200, 'Two sides x and one side 40 − 2x. Area x(40 − 2x) has slope 40 − 4x = 0 at x = 10: 10 · 20 = 200.'),
   q('mx-g2', 'nat', 2, 'hard', '<p>From a square sheet of 12 cm, equal squares of side x are cut from the four corners. The sides are folded up into an open box.</p><p>What is the largest volume in cm³?</p>', 0, 128, 'V = x(12 − 2x)². Slope (12 − 2x)(12 − 6x) = 0 at x = 2 (x = 6 gives nothing). V = 2 · 8² = 128.'),
   q('mx-g3', 'mcq', 1, 'hard', '<p>A bus drives 150 km in exactly 2 hours. The speed limit is 70 km/h. The driver says he never drove faster than allowed.</p><p>What can you prove?</p>', ['At some moment the speed was exactly 75 km/h', 'The bus drove 75 km/h all the time', 'He may be right', 'Nothing'], 0, 'The mean value theorem: the average speed 75 km/h was reached at some moment. So he did drive too fast.'),
   q('mx-g4', 'nat', 1, 'hard', '<p>A student wants to know how many real solutions x³ + 3x + 1 = 0 has, without solving it.</p><p>How many are there?</p>', 0, 1, 'The slope 3x² + 3 is always positive, so the curve always climbs and can cross 0 only once. It does cross, from very negative to very positive.')],
],
'em-int': [
  [q('in-m1', 'nat', 1, 'easy', 'What is ∫ from 0 to 1 of (3x² + 2x) dx?', 0, 2, 'F = x³ + x². F(1) − F(0) = 2.'),
   q('in-m2', 'nat', 1, 'easy', 'What is ∫ from 0 to π/2 of sin x · cos x dx?', 0, 0.5, 'Call u = sin x, then du = cos x dx and u runs from 0 to 1: ∫ u du = 1/2.', undefined, 0.01),
   q('in-m3', 'nat', 2, 'hard', 'What is ∫ from 1 to e of ln x dx?', 0, 1, 'By parts with u = ln x and dv = dx: x ln x − x. At e: e − e = 0. At 1: 0 − 1. 0 − (−1) = 1.'),
   q('in-m4', 'mcq', 1, 'easy', 'What is ∫ from −1 to 1 of (x³ + x²) dx?', ['2/3', '0', '4/3', '1/3'], 0, 'x³ is odd and gives 0. x² is even: 2 · ∫ from 0 to 1 of x² dx = 2/3.')],
  [q('in-g1', 'nat', 1, 'easy', '<p>Water flows into a tank at 6t litres per minute, t minutes after the tap is opened.</p><p>How many litres are in the tank after 4 minutes?</p>', 0, 48, 'Add up the rate: ∫ from 0 to 4 of 6t dt = 3t² = 48.'),
   q('in-g2', 'nat', 2, 'hard', '<p>A garden bed lies between the line y = x and the curve y = x², from x = 0 to x = 1.</p><p>What is its area? (two decimals)</p>', 0, 0.17, 'On [0, 1] the line is above the curve: ∫ (x − x²) dx = 1/2 − 1/3 = 1/6 ≈ 0.17.', undefined, 0.01),
   q('in-g3', 'nat', 2, 'hard', `<p>G(x) = ∫ from 0 to x² of ${up('e', 't')} dt. A student needs the slope G′(1).</p><p>What is it? (two decimals)</p>`, 0, 5.44, `The slope of an area is the height at the end, times the slope of the end: ${up('e', 'x²')} · 2x. At 1: 2e ≈ 5.44.`, undefined, 0.01),
   q('in-g4', 'nat', 2, 'hard', '<p>A cat walks along a wall with the speed v(t) = t − 1 metres per second (negative means: back). It walks from t = 0 to t = 2.</p><p>How many metres does it walk in all?</p>', 0, 1, 'The distance counts both directions: ∫ |t − 1| dt = 1/2 + 1/2 = 1. It ends where it started, so ∫ (t − 1) dt = 0 would be wrong here.')],
],
'em-bay': [
  [q('ba-m1', 'nat', 1, 'easy', 'A and B are independent, P(A) = 0.3 and P(B) = 0.5. What is P(A or B)?', 0, 0.65, 'P(A and B) = 0.15. 0.3 + 0.5 − 0.15 = 0.65.', undefined, 0.01),
   q('ba-m2', 'nat', 1, 'easy', 'One card is drawn from 52. What is the chance that it is a king or a heart? (two decimals)', 0, 0.31, '13 hearts + 4 kings − the king of hearts = 16. 16/52 ≈ 0.31.', undefined, 0.01),
   q('ba-m3', 'mcq', 1, 'hard', 'A and B never happen together, and each has a chance above 0. What is true?', ['They are not independent', 'They are independent', 'P(A or B) = P(A) · P(B)', 'P(A) + P(B) = 1'], 0, 'P(A and B) = 0, but P(A) · P(B) &gt; 0. If A happens, you know that B did not: they depend on each other.'),
   q('ba-m4', 'nat', 1, 'easy', 'Two dice show the sum 8. What is the chance that both numbers are even?', 0, 0.6, 'Sum 8: (2, 6), (3, 5), (4, 4), (5, 3), (6, 2). Both even: 3 of 5 = 0.6.', undefined, 0.01)],
  [q('ba-g1', 'nat', 2, 'hard', '<p>1% of people have a rare illness. A test finds 90% of the sick ones, but also says “sick” for 5% of the healthy ones. Ravi tests positive.</p><p>What is the chance that he is really sick? (two decimals)</p>', 0, 0.15, 'Of 1000 people, 10 are sick and 9 test positive. Of 990 healthy ones, 49.5 test positive. 9 / 58.5 ≈ 0.15.', undefined, 0.01),
   q('ba-g2', 'nat', 2, 'hard', '<p>Machine M1 makes 60% of the screws, 2% of them bad. M2 makes the rest, 5% of them bad. A bad screw is found.</p><p>What is the chance that M2 made it?</p>', 0, 0.625, 'Bad from M1: 0.6 · 0.02 = 0.012. Bad from M2: 0.4 · 0.05 = 0.02. 0.02 / 0.032 = 0.625.', undefined, 0.001),
   q('ba-g3', 'nat', 1, 'easy', '<p>Three friends each pick a number from 1 to 10, without talking.</p><p>What is the chance that all three numbers are different?</p>', 0, 0.72, '10 · 9 · 8 of the 1000 equally likely results: 0.72.', undefined, 0.001),
   q('ba-g4', 'nat', 2, 'hard', '<p>Asha and Tom roll a dice in turns, Asha first. Whoever rolls the first 6 wins.</p><p>What is the chance that Asha wins? (two decimals)</p>', 0, 0.55, 'Asha wins in her first roll with 1/6. If both miss (25/36), the game starts again. 1/6 ÷ (1 − 25/36) = 6/11 ≈ 0.55.', undefined, 0.01)],
],
'em-rv': [
  [q('rv-m1', 'nat', 1, 'easy', 'X is 1, 2 or 3 with the chances 0.2, 0.5 and 0.3. What is E(X)?', 0, 2.1, '0.2 + 1 + 0.9 = 2.1.', undefined, 0.01),
   q('rv-m2', 'nat', 2, 'hard', 'For the same X, what is Var(X)?', 0, 0.49, 'E(X²) = 0.2 + 2 + 2.7 = 4.9. 4.9 − 2.1² = 4.9 − 4.41 = 0.49.', undefined, 0.01),
   q('rv-m3', 'nat', 1, 'easy', 'What is the median of 10, 1, 6, 4?', 0, 5, 'Sorted: 1, 4, 6, 10. With an even count, take the middle of the two middle ones: (4 + 6) / 2 = 5.'),
   q('rv-m4', 'nat', 1, 'easy', 'The density of X is kx on [0, 2], and 0 elsewhere. What is k?', 0, 0.5, 'The whole area must be 1: k · ∫ from 0 to 2 of x dx = 2k = 1.', undefined, 0.01)],
  [q('rv-g1', 'nat', 2, 'hard', '<p>A lottery ticket costs 10. It wins 100 with the chance 0.05, and 500 with the chance 0.01.</p><p>What do you gain on average per ticket, after paying for it?</p>', 0, 0, '100 · 0.05 + 500 · 0.01 = 10. Minus the price: 0.'),
   q('rv-g2', 'nat', 2, 'hard', '<p>Each of 30 students tosses a coin. A pair of students is “lucky” when both show head.</p><p>How many lucky pairs are there on average?</p>', 0, 108.75, 'Expectations add up, even though pairs share students. There are 30 · 29 / 2 = 435 pairs, each lucky with 1/4: 108.75.', undefined, 0.01),
   q('rv-g3', 'nat', 2, 'hard', '<p>A test has the mean 60 and the standard deviation 10. The teacher adds 5 marks for everybody, and then multiplies all marks by 1.2.</p><p>What is the new standard deviation?</p>', 0, 12, 'Adding moves the marks but does not spread them. Multiplying by 1.2 spreads them by 1.2: 12. The mean becomes 78.'),
   q('rv-g4', 'nat', 1, 'easy', '<p>The time a job takes (in hours) has the density 3x² on [0, 1].</p><p>What is the chance that it takes more than half an hour?</p>', 0, 0.875, '∫ from 0.5 to 1 of 3x² dx = 1 − 0.125 = 0.875.', undefined, 0.001)],
],
'em-dist': [
  [q('ds-m1', 'nat', 1, 'easy', 'A fair coin is tossed 5 times. What is the chance of exactly 2 heads? (two decimals)', 0, 0.31, 'C(5, 2) / 2⁵ = 10/32 ≈ 0.31.', undefined, 0.01),
   q('ds-m2', 'nat', 1, 'easy', 'X is uniform between 2 and 8. What is Var(X)?', 0, 3, '(b − a)² / 12 = 36 / 12 = 3.'),
   q('ds-m3', 'nat', 2, 'hard', `X is exponential with the mean 2. What is P(X &gt; 4)? (two decimals)`, 0, 0.14, `λ = 1/2. P(X &gt; 4) = ${up('e', '−4/2')} = e⁻² ≈ 0.14.`, undefined, 0.01),
   q('ds-m4', 'mcq', 1, 'easy', 'Which distribution always has its mean equal to its variance?', ['Poisson', 'Binomial', 'Uniform', 'Normal'], 0, 'Poisson with λ has mean λ and variance λ.')],
  [q('ds-g1', 'nat', 2, 'hard', '<p>A help desk gets 2 calls per minute on average, like Poisson. The agent leaves for 30 seconds.</p><p>What is the chance that at least one call comes meanwhile? (two decimals)</p>', 0, 0.63, 'In 30 seconds the mean is 1. P(none) = e⁻¹, so P(at least one) = 1 − e⁻¹ ≈ 0.63.', undefined, 0.01),
   q('ds-g2', 'nat', 1, 'easy', '<p>The heights of students are normal with the mean 170 cm and the standard deviation 10 cm.</p><p>About what percent are taller than 190 cm?</p>', 0, 2.5, '190 is 2 σ above the middle. 95% lie within 2 σ, so 5% outside, half of it on the top: 2.5%.', undefined, 0.1),
   q('ds-g3', 'nat', 2, 'hard', '<p>Lamps last an exponential time with the mean 1000 hours. A lamp has already burned for 500 hours.</p><p>What is the chance that it burns another 1000 hours? (two decimals)</p>', 0, 0.37, 'The exponential has no memory: the 500 hours do not count. P(another 1000) = e⁻¹ ≈ 0.37.', undefined, 0.01),
   q('ds-g4', 'nat', 2, 'hard', '<p>A box holds 10 chips. Each one is faulty with the chance 0.1, independently. The box is accepted if at most one chip is faulty.</p><p>What is the chance that it is accepted? (two decimals)</p>', 0, 0.74, 'Binomial: 0.9¹⁰ + 10 · 0.1 · 0.9⁹ ≈ 0.349 + 0.387 = 0.74.', undefined, 0.01)],
] };
for (const [id, [m, g]] of Object.entries(SETS)) topic(id).sets = [{ ...S2, qs: m }, { ...S3, qs: g }];
}
