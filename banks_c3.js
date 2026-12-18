/* 第三輪：英文 / 數學 補題 */
window.BANKS_C3 = {
  'DSE英文': [
    { type: 'mcq', q: 'Choose the correct word: He is ___ honest man.', a: ['an', 'a', 'the'], k: 0, tip: 'honest 的 h 不發音，用 an。' },
    { type: 'judge', q: '“The police is investigating the case.” is correct in British English.', ok: false, tip: 'police 作複數，用 are。' },
    { type: 'mcq', q: 'Which sentence is in the present perfect continuous?', a: ['She has been studying all day.', 'She studied all day.', 'She is studying all day.'], k: 0, tip: 'has been + doing。' },
    { type: 'judge', q: '“I would rather stay than to go out.” is correct.', ok: false, tip: 'would rather do than do，不加 to。' },
    { type: 'mcq', q: 'Choose the correct preposition: He is responsible ___ the project.', a: ['for', 'of', 'to'], k: 0, tip: 'responsible for。' },
    { type: 'judge', q: '“Hardly had I arrived when the phone rang.” is correct.', ok: true, tip: 'hardly…when 倒裝。' },
    { type: 'mcq', q: 'Which word is a synonym of “difficult”?', a: ['challenging', 'simple', 'boring'], k: 0, tip: 'challenging = 有挑戰性的。' },
    { type: 'judge', q: '“She made me to laugh.” is correct.', ok: false, tip: 'make sb do，不加 to。' },
    { type: 'mcq', q: 'The opposite of “increase” is ___.', a: ['decrease', 'expand', 'improve'], k: 0, tip: 'increase ↔ decrease。' },
    { type: 'judge', q: '“Neither he nor his friends was invited.” is correct.', ok: false, tip: '就近原則，friends 用 were。' },
    { type: 'mcq', q: 'Choose the correct tense: I ___ him since we left school.', a: ["haven't seen", "didn't see", "don't see"], k: 0, tip: 'since 引導，用現在完成式。' },
    { type: 'judge', q: '“The reason why he failed is because he was lazy.” is good style.', ok: false, tip: 'the reason is that…，避免 is because。' },
    { type: 'mcq', q: 'Which is a formal way to ask for information in an email?', a: ['I am writing to enquire about…', 'Tell me about…', 'I wanna know…'], k: 0, tip: '正式書信。' },
    { type: 'judge', q: '“A lot of information were given.” is correct.', ok: false, tip: 'information 不可數，用 was。' },
    { type: 'mcq', q: 'Choose the correct conditional: If I ___ harder, I would have passed.', a: ['had studied', 'studied', 'study'], k: 0, tip: '第三條件句。' }
  ],
  'DSE數學': [
    { type: 'fill', q: '解 2(x − 3) = 8，x = ____。', answer: '7', tip: 'x − 3 = 4。' },
    { type: 'mcq', q: '化簡 (a³)² = ?', a: ['a⁶', 'a⁵', 'a⁹'], k: 0, tip: '指數相乘。' },
    { type: 'judge', q: '任何數的零次方等於 1（該數不為 0）。', ok: true, tip: 'a⁰ = 1。' },
    { type: 'mcq', q: '若 x² − 4 = 0，則 x = ?', a: ['±2', '2', '±4'], k: 0, tip: '平方差。' },
    { type: 'fill', q: '三角形底 6、高 4，面積 = ____。', answer: '12', tip: '½ × 6 × 4。' },
    { type: 'judge', q: '菱形的對角線互相垂直。', ok: true, tip: '菱形性質。' },
    { type: 'mcq', q: '若一個數列 2, 6, 18, 54…，其公比是？', a: ['3', '4', '2'], k: 0, tip: '6÷2=3。' },
    { type: 'fill', q: '10 人選 3 人組成委員會，共有 ____ 種組合。', answer: '120', tip: 'C(10,3)=120。' },
    { type: 'judge', q: '兩事件互斥時，P(A∪B) = P(A) + P(B)。', ok: true, tip: '互斥加法法則。' },
    { type: 'mcq', q: '直線 3x + 4y = 12 的斜率是？', a: ['−3/4', '3/4', '4/3'], k: 0, tip: 'y = −3/4 x + 3。' },
    { type: 'judge', q: '若 f(x) = x² + 1，則 f(−2) = 5。', ok: true, tip: '4 + 1。' },
    { type: 'mcq', q: '一個正六邊形的每個內角是？', a: ['120°', '108°', '135°'], k: 0, tip: '(6−2)×180/6。' },
    { type: 'fill', q: '若 log x = 2，則 x = ____。', answer: '100', tip: '以 10 為底。' },
    { type: 'judge', q: '所有等腰三角形的底角相等。', ok: true, tip: '等腰三角形性質。' },
    { type: 'mcq', q: '求 0.00045 的科學記數法。', a: ['4.5 × 10⁻⁴', '4.5 × 10⁻³', '45 × 10⁻⁵'], k: 0, tip: '小數點右移 4 位。' }
  ]
};
