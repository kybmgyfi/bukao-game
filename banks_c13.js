/* 第十三輪：ICT 加强（SQL / Excel / Python）＋ 各科補充 */
window.BANKS_C13 = {
  'DSE ICT': [
    { type: 'mcq', q: 'SQL 中 SELECT 語句的作用是？', a: ['查詢資料', '新增資料', '刪除資料表'], k: 0, tip: 'SELECT 用於檢索資料。' },
    { type: 'judge', q: 'SQL 的 WHERE 子句用來篩選符合條件的記錄。', ok: true, tip: 'SELECT … FROM … WHERE …' },
    { type: 'mcq', q: 'ORDER BY 後加上 DESC 表示？', a: ['降序排列', '升序排列', '分組'], k: 0, tip: 'ASC 升序，DESC 降序。' },
    { type: 'judge', q: 'COUNT(*) 會計算資料表中的記錄數目。', ok: true, tip: '聚合函數。' },
    { type: 'mcq', q: '哪個子句配合聚合函數對資料分組？', a: ['GROUP BY', 'ORDER BY', 'WHERE'], k: 0, tip: '分組後可用 HAVING 篩選。' },
    { type: 'judge', q: 'BETWEEN 50 AND 80 包含 50 和 80 兩個值。', ok: true, tip: '閉區間。' },
    { type: 'mcq', q: "LIKE 'A%' 匹配甚麼？", a: ['以 A 開頭的資料', '以 A 結尾的資料', '包含 A 的資料'], k: 0, tip: '% 代表任意長度字元。' },
    { type: 'judge', q: 'INNER JOIN 只返回兩張表匹配的記錄。', ok: true, tip: '連接兩表。' },
    { type: 'mcq', q: '新增一筆記錄應該用哪個 SQL 語句？', a: ['INSERT INTO', 'UPDATE', 'ALTER'], k: 0, tip: 'INSERT INTO 表 VALUES (…)。' },
    { type: 'judge', q: 'UPDATE 語句可修改現有記錄，通常要配合 WHERE 指定範圍。', ok: true, tip: '沒有 WHERE 會改動整表。' },
    { type: 'mcq', q: 'SELECT DISTINCT 的作用是？', a: ['去除重複的結果', '按順序排列', '限制筆數'], k: 0, tip: 'DISTINCT 去除重複。' },
    { type: 'judge', q: 'AVG() 用於計算數值欄的平均值。', ok: true, tip: '聚合函數。' },
    { type: 'mcq', q: '哪個欄位最適合設為 PRIMARY KEY？', a: ['學號（唯一且非空）', '姓名', '班別'], k: 0, tip: '主鍵必須唯一。' },
    { type: 'judge', q: 'HAVING 子句在 GROUP BY 之後對分組結果進行篩選。', ok: true, tip: 'WHERE 在分組前。' },
    { type: 'mcq', q: '以下哪個是合法的 SQL 查詢？', a: ["SELECT Name FROM Student WHERE Age >= 18", "SELECT Name FROM Student AGE >= 18", "GET Name FROM Student WHERE Age >= 18"], k: 0, tip: 'SELECT … FROM … WHERE …' },

    { type: 'mcq', q: '在試算表中，函數 =SUM(A1:A5) 的作用是？', a: ['計算 A1 到 A5 的總和', '計算平均值', '計算最大值'], k: 0, tip: 'SUM 求和。' },
    { type: 'judge', q: '=IF(A1>=60,"合格","不合格") 表示 A1 大於或等於 60 時顯示「合格」。', ok: true, tip: 'IF 條件判斷。' },
    { type: 'mcq', q: 'VLOOKUP 函數的作用是？', a: ['在表格首欄搜尋並返回對應值', '計算總和', '統計符合條件的數量'], k: 0, tip: '垂直查詢。' },
    { type: 'judge', q: '$A$1 是絕對參照，複製公式時不會改變。', ok: true, tip: '$ 鎖定行列。' },
    { type: 'mcq', q: 'COUNTIF(A1:A10,">90") 的結果是？', a: ['統計大於 90 的儲存格數量', '計算大於 90 的數值總和', '找出最大值'], k: 0, tip: 'COUNTIF 條件計數。' },
    { type: 'judge', q: 'AVERAGE() 會忽略空白的儲存格。', ok: true, tip: '平均數計算。' },
    { type: 'mcq', q: '要顯示各部分佔整體的比例，最適合用哪種圖表？', a: ['圓餅圖', '折線圖', '散佈圖'], k: 0, tip: '餅圖顯示比例。' },
    { type: 'judge', q: '資料驗證（Data Validation）可限制儲存格只能輸入特定範圍的數字。', ok: true, tip: '防止輸入錯誤。' },
    { type: 'mcq', q: '要將 A 欄日期由小到大排列，應使用？', a: ['排序（升序）', '篩選', '凍結窗格'], k: 0, tip: '排序功能。' },
    { type: 'judge', q: '公式 =A1/B1 若 B1 為 0，會顯示 #DIV/0! 錯誤。', ok: true, tip: '除零錯誤。' },
    { type: 'mcq', q: '條件格式（Conditional Formatting）的作用是？', a: ['按儲存格數值自動改變格式', '凍結窗格', '合併儲存格'], k: 0, tip: '例如低於合格分數標紅。' },

    { type: 'mcq', q: 'Python 中 range(5) 產生的數字是？', a: ['0,1,2,3,4', '1,2,3,4,5', '0,1,2,3,4,5'], k: 0, tip: '由 0 開始，不含 5。' },
    { type: 'judge', q: 'for i in range(1,4): 會執行 3 次，i 依次為 1、2、3。', ok: true, tip: 'range 含頭不含尾。' },
    { type: 'mcq', q: 'Python 中 len("abc") 的結果是？', a: ['3', '2', 'abc'], k: 0, tip: '字串長度。' },
    { type: 'judge', q: 'int("5") + 2 的結果是 7。', ok: true, tip: 'int() 轉整數。' },
    { type: 'mcq', q: 'Python 中 "a" + "b" 的結果是？', a: ['"ab"', '"a b"', '錯誤'], k: 0, tip: '字串串接。' },
    { type: 'judge', q: 'Python 用縮排（indentation）來表示程式區塊。', ok: true, tip: '例如 if 後面的內容要縮排。' },
    { type: 'mcq', q: '要知道一個清單有幾個元素，可用？', a: ['len(list)', 'size(list)', 'count(list)'], k: 0, tip: 'len 函數。' },
    { type: 'judge', q: 'def 關鍵字用來定義函數。', ok: true, tip: 'def myFunc():' },
    { type: 'mcq', q: 'Python 中 7 % 3 的結果是？', a: ['1', '2', '2.33'], k: 0, tip: '% 取餘數。' },
    { type: 'judge', q: 'while 迴圈會在條件成立時重複執行。', ok: true, tip: '條件為真持續執行。' },
    { type: 'mcq', q: '要建立空字典，正確寫法是？', a: ['{}', '[]', '()'], k: 0, tip: '字典用大括號。' },
    { type: 'judge', q: 'open("data.txt", "r") 以讀取模式開啟檔案。', ok: true, tip: 'r 讀、w 寫、a 附加。' },
    { type: 'mcq', q: 'Python 中 5 // 2 的結果是？', a: ['2', '2.5', '3'], k: 0, tip: '// 是整除。' }
  ],

  'DSE中文': [
    { type: 'mcq', q: '「先天下之憂而憂，後天下之樂而樂」表達甚麼？', a: ['以天下為己任的抱負', '隱居山林的閒適', '對功名的追求'], k: 0, tip: '《岳陽樓記》。' },
    { type: 'judge', q: '「出淤泥而不染」以蓮花比喻君子高潔的品格。', ok: true, tip: '《愛蓮說》。' },
    { type: 'mcq', q: '「不積跬步，無以至千里」出自？', a: ['《勸學》', '《師說》', '《論語》'], k: 0, tip: '荀子。' },
    { type: 'judge', q: '「之」在「師者，所以傳道受業解惑也」中是結構助詞。', ok: true, tip: '「的」。' },
    { type: 'mcq', q: '「青，取之於藍，而青於藍」中「於」表示？', a: ['比較（比）', '在', '向'], k: 0, tip: '比擬。' },
    { type: 'judge', q: '「對偶」要求字數相等、詞性相對。', ok: true, tip: '修辭手法。' },
    { type: 'mcq', q: '「大江東去，浪淘盡、千古風流人物」的作者是？', a: ['蘇軾', '辛棄疾', '李清照'], k: 0, tip: '《念奴嬌》。' },
    { type: 'judge', q: '「借景抒情」是指透過描寫景物來寄託情感。', ok: true, tip: '常見手法。' },
    { type: 'mcq', q: '「學而不思則罔」中「罔」的意思是？', a: ['迷惑而無所得', '欺騙', '網羅'], k: 0, tip: '《論語》。' },
    { type: 'judge', q: '「記」是以記敘和描寫為主的文體。', ok: true, tip: '如《岳陽樓記》。' }
  ],

  'DSE英文': [
    { type: 'mcq', q: 'Choose the correct word: She has been working here ___ 2015.', a: ['since', 'for', 'from'], k: 0, tip: 'since + 時間點。' },
    { type: 'judge', q: '“He suggested that she should apply for the job.” is grammatically correct.', ok: true, tip: 'suggest that … (should) do。' },
    { type: 'mcq', q: 'Which word is closest in meaning to “beneficial”?', a: ['helpful', 'harmful', 'useless'], k: 0, tip: '有益的。' },
    { type: 'judge', q: '“The data shows that sales have increased.” is a correct sentence.', ok: true, tip: 'data 作複數/不可數均可，動詞 shows 可接受。' },
    { type: 'mcq', q: 'Choose the correct form: If I ___ more time, I would help you.', a: ['had', 'have', 'will have'], k: 0, tip: '第二條件句用過去式。' },
    { type: 'judge', q: '“She is interested in learning Chinese.” is correct.', ok: true, tip: 'interested in + V-ing。' },
    { type: 'mcq', q: 'The phrase “take into account” means ___.', a: ['consider', 'ignore', 'postpone'], k: 0, tip: '考慮。' },
    { type: 'judge', q: '“Although he was tired, but he kept working.” is correct.', ok: false, tip: 'although 與 but 不並用。' },
    { type: 'mcq', q: 'Choose the best connector: The plan failed; ___, we learned a lot.', a: ['however', 'therefore', 'moreover'], k: 0, tip: '轉折。' },
    { type: 'judge', q: '“He is one of the best students that have ever studied here.” is correct.', ok: true, tip: 'one of + 複數 + that have。' }
  ],

  'DSE數學': [
    { type: 'mcq', q: '解方程 3x + 5 = 20，x = ?', a: ['5', '15', '25'], k: 0, tip: '3x = 15。' },
    { type: 'judge', q: '若 x² = 25，則 x = 5。', ok: false, tip: 'x = 5 或 −5。' },
    { type: 'mcq', q: '因式分解 x² − 4x + 4 = ?', a: ['(x − 2)²', '(x + 2)²', '(x − 4)(x − 1)'], k: 0, tip: '完全平方。' },
    { type: 'judge', q: '直角三角形的兩條直角邊為 5 和 12，斜邊為 13。', ok: true, tip: '畢氏定理。' },
    { type: 'mcq', q: '求 1/2 + 1/3 的值。', a: ['5/6', '2/5', '1/6'], k: 0, tip: '通分。' },
    { type: 'judge', q: '兩個相似三角形的周長比等於邊長比。', ok: true, tip: 'k。' },
    { type: 'mcq', q: '若 f(x) = 2x + 1，則 f(3) = ?', a: ['7', '6', '5'], k: 0, tip: '2×3+1。' },
    { type: 'judge', q: '平行四邊形的對角線互相平分。', ok: true, tip: '性質。' },
    { type: 'mcq', q: '擲一枚公平硬幣兩次，兩次都是正面的概率是？', a: ['1/4', '1/2', '1/3'], k: 0, tip: '½ × ½。' },
    { type: 'judge', q: '任何數的零次方都是 0。', ok: false, tip: '非零數的零次方是 1。' }
  ],

  'DSE公社科': [
    { type: 'mcq', q: '香港特別行政區的憲制基礎是？', a: ['《中華人民共和國憲法》和《基本法》', '《中英聯合聲明》', '《香港國安法》'], k: 0, tip: '憲法與基本法共同構成。' },
    { type: 'judge', q: '香港特區享有獨立的司法權和終審權。', ok: true, tip: '《基本法》第二條。' },
    { type: 'mcq', q: '全國人民代表大會的常設機關是？', a: ['全國人大常委會', '國務院', '最高人民法院'], k: 0, tip: '常委會。' },
    { type: 'judge', q: '中國是社會主義國家，中國共產黨是執政黨。', ok: true, tip: '《憲法》第一條。' },
    { type: 'mcq', q: '「一國兩制」方針最初是為解決甚麼問題而提出？', a: ['台灣問題', '香港問題', '澳門問題'], k: 0, tip: '後應用於港澳。' },
    { type: 'judge', q: '香港特區的行政長官由選舉委員會選出，並由中央人民政府任命。', ok: true, tip: '《基本法》第四十五條。' },
    { type: 'mcq', q: '國家的根本政治制度是？', a: ['人民代表大會制度', '多黨合作制', '民族區域自治制度'], k: 0, tip: '根本政治制度。' },
    { type: 'judge', q: '香港特區可以自行處理外交事務。', ok: false, tip: '外交由中央人民政府負責。' },
    { type: 'mcq', q: '國家安全教育的宣傳日是？', a: ['4 月 15 日', '10 月 1 日', '12 月 4 日'], k: 0, tip: '全民國家安全教育日。' },
    { type: 'judge', q: '香港特區的法定語文是中文和英文。', ok: true, tip: '《基本法》第九條。' }
  ],

  'DSE歷史': [
    { type: 'mcq', q: '第一次世界大戰爆發的年份是？', a: ['1914', '1918', '1920'], k: 0, tip: '塞拉耶佛事件後。' },
    { type: 'judge', q: '《凡爾賽條約》對德國十分苛刻，埋下二戰隱患。', ok: true, tip: '戰爭罪責與賠款。' },
    { type: 'mcq', q: '國際聯盟成立於哪一年？', a: ['1920', '1919', '1945'], k: 0, tip: '一戰後。' },
    { type: 'judge', q: '1930 年代的世界經濟大蕭條源自美國。', ok: true, tip: '1929 年股市崩盤。' },
    { type: 'mcq', q: '二戰中協約國（同盟國）不包括？', a: ['意大利', '英國', '美國'], k: 0, tip: '意大利率先屬軸心國。' },
    { type: 'judge', q: '聯合國於 1945 年成立。', ok: true, tip: '二戰後。' },
    { type: 'mcq', q: '冷戰期間美國援助歐洲復興的計劃是？', a: ['馬歇爾計劃', '莫洛托夫計劃', '新經濟政策'], k: 0, tip: '1947 年。' },
    { type: 'judge', q: '柏林圍牆於 1989 年倒塌。', ok: true, tip: '兩德統一於 1990。' },
    { type: 'mcq', q: '香港島於哪一年割讓給英國？', a: ['1842', '1860', '1898'], k: 0, tip: '《南京條約》。' },
    { type: 'judge', q: '中國於 1978 年開始改革開放。', ok: true, tip: '十一屆三中全會。' }
  ],

  'DSE生物': [
    { type: 'mcq', q: '人體消化食物和吸收養分的主要器官是？', a: ['小腸', '胃', '食道'], k: 0, tip: '絨毛增加表面積。' },
    { type: 'judge', q: '血液中紅血球含有血紅蛋白，負責運送氧氣。', ok: true, tip: '氧合血紅蛋白。' },
    { type: 'mcq', q: '光合作用的主要產物是？', a: ['葡萄糖和氧氣', '二氧化碳和水', '澱粉和氮氣'], k: 0, tip: '光反應與暗反應。' },
    { type: 'judge', q: '酶在高溫下會變性，活性永久喪失。', ok: true, tip: '蛋白質變性不可逆。' },
    { type: 'mcq', q: '人體呼吸中樞位於？', a: ['腦幹', '小腦', '大腦皮層'], k: 0, tip: '延腦控制呼吸。' },
    { type: 'judge', q: '植物的氣孔主要負責氣體交換和蒸騰作用。', ok: true, tip: '保衛細胞控制。' },
    { type: 'mcq', q: '有性生殖中精子和卵子結合形成？', a: ['受精卵', '孢子', '芽體'], k: 0, tip: '合子。' },
    { type: 'judge', q: '基因突變可為演化提供原材料。', ok: true, tip: '遺傳變異。' },
    { type: 'mcq', q: '生態系統中的分解者主要是？', a: ['細菌和真菌', '綠色植物', '草食動物'], k: 0, tip: '分解有機物。' },
    { type: 'judge', q: '胰島素能降低血糖水平。', ok: true, tip: '由胰島 B 細胞分泌。' }
  ]
};
