<script setup lang="ts">
const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch12')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'budget-deficit',
    termEn: 'Budget Deficit',
    termZh: '預算赤字',
    definition: '政府總支出超過總稅收與其他收入的差額；政府必須向海內外發行公債舉債來彌補赤字。',
    example: '例：某年度聯邦政府收入 $2,520B、支出 $3,757B，即產生約 $1,237B 的預算赤字。'
  },
  {
    id: 'budget-surplus',
    termEn: 'Budget Surplus',
    termZh: '預算盈餘',
    definition: '政府總收入超過總支出的差額；政府可用多出來的盈餘償還過去累積的未償債務。',
    example: '例：景氣繁榮使稅收大增、高於當年度政府支出時，國庫出現盈餘並減少公債餘額。'
  },
  {
    id: 'average-tax-rate',
    termEn: 'Average Tax Rate',
    termZh: '平均稅率',
    definition: '納稅人「繳納的總稅額」除以「總所得」的比率；用來衡量納稅人整體所承受的犧牲程度。',
    example: '例：年所得 $60,000、總共繳稅 $15,000，平均稅率即為 $15,000 ÷ $60,000 = 25%。'
  },
  {
    id: 'marginal-tax-rate',
    termEn: 'Marginal Tax Rate',
    termZh: '邊際稅率',
    definition: '納稅人「每多賺取 1 元所得」所必須額外繳納的稅額比率；用來衡量稅制對工作與儲蓄誘因的扭曲程度。',
    example: '例：年所得超過 $50,000 的部分稅率為 50%，則年薪 $60,000 者多賺 $1 要繳 $0.50，邊際稅率為 50%。'
  },
  {
    id: 'lump-sum-tax',
    termEn: 'Lump-Sum Tax',
    termZh: '定額稅',
    definition: '無論個人所得多寡或採取什麼行為，每個人都必須繳納相同固定金額的稅。邊際稅率為 0%，是效率最高、但通常被認為最不公平的稅。',
    example: '例：規定每人固定繳納 $4,000；年薪 $20,000 者平均稅率 20%，年薪 $40,000 者平均稅率 10%，兩者邊際稅率皆為 0%。'
  },
  {
    id: 'benefits-principle',
    termEn: 'Benefits Principle',
    termZh: '受益原則',
    definition: '主張人們應該依照自己從政府公共服務中獲得的利益多寡來繳稅，精神類似「使用者付費」。',
    example: '例：以汽油稅收入修築公路、國家公園收取門票，或向資產龐大者多收稅以支應警政與消防保護。'
  },
  {
    id: 'ability-to-pay-principle',
    termEn: 'Ability-to-Pay Principle',
    termZh: '量能課稅原則',
    definition: '主張稅負應依照每個人承擔經濟壓力的能力來課徵，追求讓所有公民為支持政府做出「平等犧牲」。',
    example: '例：向低收入者收 $1,000 的痛苦遠大於向富人收 $10,000，因此多數國家對高所得者課徵較高稅負。'
  },
  {
    id: 'vertical-equity',
    termEn: 'Vertical Equity',
    termZh: '垂直公平',
    definition: '量能課稅原則的延伸概念，主張納稅能力較強（較富裕）的納稅人應該比能力較弱者繳納更多的稅款。',
    example: '例：年薪 $200,000 的家庭比年薪 $50,000 的家庭繳納更高金額的所得稅。'
  },
  {
    id: 'horizontal-equity',
    termEn: 'Horizontal Equity',
    termZh: '水平公平',
    definition: '量能課稅原則的另一延伸概念，主張納稅能力相似的納稅人應該繳納相同金額的稅；但實務上很難界定哪些家庭差異算「能力不同」。',
    example: '例：兩戶年薪同為 $100,000，但一戶背負巨額醫療費、另一戶要養四個小孩，應否課一樣的稅常引發爭議。'
  },
  {
    id: 'proportional-tax',
    termEn: 'Proportional Tax',
    termZh: '比例稅',
    definition: '無論所得高低，所有納稅人都按「相同固定比例」繳納所得稅（又稱單一稅率制）。',
    example: '例：年薪 $50,000、$100,000、$200,000 全都繳納所得的 25%（稅額分別為 $12,500、$25,000、$50,000）。'
  },
  {
    id: 'regressive-tax',
    termEn: 'Regressive Tax',
    termZh: '累退稅',
    definition: '高所得者繳納的稅額佔其所得的「比例」反而比低所得者更低（即使高所得者繳的總金額可能較高）。',
    example: '例：年薪 $50,000 繳 30%（$15,000），年薪 $200,000 繳 20%（$40,000）；定額稅也屬於累退稅。'
  },
  {
    id: 'progressive-tax',
    termEn: 'Progressive Tax',
    termZh: '累進稅',
    definition: '高所得者繳納的稅額佔其所得的「比例」高於低所得者，常見於各國個人所得稅制。',
    example: '例：年薪 $50,000 繳 20%（$10,000），年薪 $100,000 繳 25%（$25,000），年薪 $200,000 繳 30%（$60,000）。'
  }
]

const flippedCards = ref<Record<string, boolean>>({})
function toggleCard(id: string) {
  flippedCards.value[id] = !flippedCards.value[id]
  emit('complete')
}

interface QuizQuestion {
  id: string
  question: string
  options: Array<{ id: string; text: string }>
  correctId: string
  explanation: string
}

const quizQuestions: QuizQuestion[] = [
  {
    id: 'q1',
    question: '1. 美國聯邦（中央）政府最主要的兩大稅收來源是？',
    options: [
      { id: 'a', text: 'a. 個人所得稅與企業所得稅' },
      { id: 'b', text: 'b. 個人所得稅與社會保險薪資稅（Payroll taxes）' },
      { id: 'c', text: 'c. 企業所得稅與社會保險薪資稅' },
      { id: 'd', text: 'd. 社會保險薪資稅與財產稅' }
    ],
    correctId: 'b',
    explanation: '個人所得稅（約 43%）與社會保險薪資稅（約 36%）合計佔聯邦政府總收入將近八成；財產稅與銷售稅則是州與地方政府的主力稅源。'
  },
  {
    id: 'q2',
    question: '2. Andy 教鋼琴課的機會成本為每堂 $50，原價收費 $60。兩位學生 Bob 與 Carl 的願付價格分別為 $70 與 $90。若政府對每堂鋼琴課課徵 $20 稅，Andy 將學費提高至 $80，則無謂損失（DWL）與政府稅收分別是多少？',
    options: [
      { id: 'a', text: 'a. $10，$20' },
      { id: 'b', text: 'b. $10，$40' },
      { id: 'c', text: 'c. $20，$20' },
      { id: 'd', text: 'd. $20，$40' }
    ],
    correctId: 'c',
    explanation: '課稅後售價變為 $80：Carl（願付 $90）仍會上課，政府向這堂課收到 $20 稅收；Bob（願付 $70）則放棄上課。原本 Bob 上課創造的總剩餘為（願付 $70 − 機會成本 $50）= $20，這 $20 隨交易取消而蒸發，即為無謂損失 $20！'
  },
  {
    id: 'q3',
    question: '3. 若某國稅法規定「前 $20,000 所得免稅，超過 $20,000 的部分一律課徵 25%」，則一位年所得 $50,000 的納稅人，其平均稅率與邊際稅率分別為多少？',
    options: [
      { id: 'a', text: 'a. 15%，25%' },
      { id: 'b', text: 'b. 25%，15%' },
      { id: 'c', text: 'c. 25%，30%' },
      { id: 'd', text: 'd. 30%，25%' }
    ],
    correctId: 'a',
    explanation: '應稅金額為 $50,000 − $20,000 = $30,000，總稅額 = $30,000 × 25% = $7,500。因此平均稅率 = $7,500 ÷ $50,000 = 15%；而多賺 1 元都落在 $20,000 以上區間，邊際稅率為 25%。'
  },
  {
    id: 'q4',
    question: '4. 政府對行駛收費公路的用路人收取過路費，此項政策最貼近下列哪一種稅制公平原則？',
    options: [
      { id: 'a', text: 'a. 受益原則（Benefits principle）' },
      { id: 'b', text: 'b. 水平公平（Horizontal equity）' },
      { id: 'c', text: 'c. 垂直公平（Vertical equity）' },
      { id: 'd', text: 'd. 累進稅制（Tax progressivity）' }
    ],
    correctId: 'a',
    explanation: '過路費只向實際使用該公路的駕駛人收取，完全體現「誰使用、誰受益、誰付費」的受益原則。'
  },
  {
    id: 'q5',
    question: '5. 根據聯邦稅負分布統計，美國所得排名前 1% 的高所得族群，其聯邦總稅負約佔其總所得的多少百分比？',
    options: [
      { id: 'a', text: 'a. 約 5%' },
      { id: 'b', text: 'b. 約 10%' },
      { id: 'c', text: 'c. 約 20%' },
      { id: 'd', text: 'd. 約 30%' }
    ],
    correctId: 'd',
    explanation: '美國前 1% 高所得族群的聯邦總稅負佔其所得比率約 28.9%（接近 30%），並貢獻了全體聯邦稅收逾兩成。'
  },
  {
    id: 'q6',
    question: '6. 如果提高企業所得稅導致企業減少在國內的資本投資與建廠，根據租稅歸宿分析，下列哪一項敘述正確？',
    options: [
      { id: 'a', text: 'a. 企業所得稅不會造成任何無謂損失' },
      { id: 'b', text: 'b. 企業股東反而從中獲利' },
      { id: 'c', text: 'c. 勞工也會透過薪資下降承擔一部分企業所得稅負擔' },
      { id: 'd', text: 'd. 企業所得稅完美達成垂直公平目標' }
    ],
    correctId: 'c',
    explanation: '當企業減少資本投資與設廠時，對勞工的勞動需求下降、產品供給也減少，結果使勞工工資下跌、消費者面臨更高物價——印證「所有稅最終都由人承擔」。'
  }
]

function selectQuizOption(q: QuizQuestion, optId: string) {
  const nextAnswers = { ...progress.value.quizAnswers, [q.id]: optId }
  const totalCorrect = quizQuestions.filter(
    (item) => nextAnswers[item.id] === item.correctId
  ).length
  saveQuizAnswer(q.id, optId, totalCorrect)
  emit('complete')
}

const answeredQuizCount = computed(
  () => quizQuestions.filter((q) => Boolean(progress.value.quizAnswers[q.id])).length
)

const quizScore = computed(
  () =>
    quizQuestions.filter((q) => progress.value.quizAnswers[q.id] === q.correctId).length
)

const problemItems = [
  {
    label: '習題 1：高齡化下「凍結」社會安全年金的三種方案權衡',
    icon: 'i-lucide-users',
    content: `【情境】老年人口成長速度遠快於勞動人口（退休者快速增加、繳稅勞工成長緩慢）。假設社會安全年金制度每年收支必須平衡，部分國會議員提議對該計畫實施「凍結（Freeze）」，但有三種不同凍結方式：

(a) 若「凍結總支出」：
• 每位退休者的平均給付會「下降」（總金額不變但領取人數大增）。
• 每位勞工的平均薪資稅負擔會「微幅下降」（總稅收固定但繳稅勞工人數緩步增加）。

(b) 若「凍結每位退休者的給付金額」：
• 總支出會隨退休人數大增而「大幅上升」。
• 為了平衡收支，每位勞工的薪資稅負擔必須「大幅上升」。

(c) 若「凍結每位勞工的稅額」：
• 總稅收與總支出僅隨勞工人數「緩慢上升」。
• 由於退休人數增加更快，每位退休者能分到的給付將被迫「下降」。

(d) 政策啟示：
在人口結構老化下，沒有無痛解方——決策者必須在「調高年輕勞工稅負」與「調降退休長者給付（或延後退休年齡）」之間做出艱難權衡。`
  },
  {
    label: '習題 2：複合稅制實戰試算（年薪 $20,000 vs. $40,000）',
    icon: 'i-lucide-calculator',
    content: `【情境】假設你是一位上班族，需繳納：
1. 州所得稅：固定 4%
2. 聯邦薪資稅（含雇主與勞工份額）：固定 15.3%
3. 聯邦個人所得稅（採累進級距：$0–$8,925 課 10%；$8,925–$36,250 課 15%；$36,250–$87,850 課 25%）

【一、當你年薪 $20,000】
• 州所得稅：$20,000 × 4% = $800
• 薪資稅：$20,000 × 15.3% = $3,060
• 聯邦所得稅：($8,925 × 10%) + ($11,075 × 15%) = $892.50 + $1,661.25 = $2,553.75
• 合計總稅額：$800 + $3,060 + $2,553.75 = $6,413.75
• 綜合平均稅率：$6,413.75 ÷ $20,000 ≈ 32.1%
• 綜合邊際稅率：4% + 15.3% + 15% = 34.3%

【二、當年薪倍增至 $40,000】
• 州所得稅：$40,000 × 4% = $1,600
• 薪資稅：$40,000 × 15.3% = $6,120
• 聯邦所得稅：($8,925 × 10%) + ($27,325 × 15%) + ($3,750 × 25%) = $892.50 + $4,098.75 + $937.50 = $5,928.75
• 合計總稅額：$1,600 + $6,120 + $5,928.75 = $13,648.75
• 綜合平均稅率：$13,648.75 ÷ $40,000 ≈ 34.1%
• 綜合邊際稅率：4% + 15.3% + 25% = 44.3%（每多加班賺 $100，有 $44.30 會進國庫）`
  },
  {
    label: '習題 3：民生必需品（食物與衣物）該免徵銷售稅嗎？',
    icon: 'i-lucide-shopping-basket',
    content: `【情境】部分地方政府將食物與衣物排除在零售銷售稅之外，其他地區則照常課徵。請從「效率」與「公平」兩面評估：

1. 公平觀點（支持免稅）：
低收入家庭將絕大部分所得花在食物、衣物等基本必需品上，若全面課徵銷售稅，將具有明顯「累退性（Regressive）」。免除必需品銷售稅能減輕弱勢家庭負擔，提升垂直公平。

2. 效率觀點（潛在代價）：
• 扭曲消費決策：免稅會改變必需品與其他商品的相對價格。
• 稅率被迫墊高：為了籌集相同稅收，排除食物與衣物（縮小稅基）後，政府必須對其他商品課徵更高稅率，反而放大其他市場的無謂損失（因為無謂損失與稅率平方成正比）。
• 增加行政負擔：實務上必須花費精力界定「什麼算基本食物／衣物」（例如超市生鮮免稅、餐廳熟食要不要稅？名牌大衣算不算必需品？）。`
  },
  {
    label: '習題 4：已實現資本利得課稅、與銷售稅調升 20% 增收迷思',
    icon: 'i-lucide-trending-up',
    content: `【情境 A：股票漲價只有在「賣出（實現）」時才課稅，持有不動（未實現）不課稅】
• 行為影響（鎖定效應 Lock-in Effect）：投資人為了延後繳稅，傾向繼續抱著已大漲的舊股票，而不願賣出換股投資更有潛力的新標的，導致資本配置效率下降。
• 為何「暫時調降」資本利得稅率可能反而增加稅收？因為投資人會趁優惠窗口大舉獲利了結、集中實現累積多年的帳面收益，短期內讓課稅交易量暴增。
• 實務兩難：雖然不對未實現利得課稅會造成扭曲，但若對未賣出的資產（如非上市股權、房地產）每年估價課稅，不僅估價成本極高，也可能逼迫現金不足的持有人被迫變賣資產繳稅。

【情境 B：州政府把銷售稅率從 5% 調高到 6%（稅率增加 20%），財政官員預測稅收也會增加 20%，合理嗎？】
• 不合理！這忽略了「人們會對誘因做出反應」。當銷售稅從 5% 升至 6%，商品含稅價上升，消費者會減少購買（或改往鄰近低稅率州消費），導致總銷售額（稅基）縮水，因此實際稅收增幅將「小於 20%」。`
  },
  {
    label: '習題 5：公共財源分類——受益原則 vs. 量能課稅原則',
    icon: 'i-lucide-scale',
    content: `【情境】判斷下列三種公共服務的收費／課稅方式，分別屬於「受益原則」還是「量能課稅原則」？

(a) 國家公園向入園遊客收取門票費用：
→ 受益原則（Benefits Principle）。只有實際進入公園欣賞風景的遊客才需要付費。

(b) 地方政府以房屋與土地財產稅支應公立中小學經費：
→ 量能課稅原則（Ability-to-Pay Principle）。無論屋主有沒有小孩就讀公立學校，都依擁有的不動產價值（衡量經濟能力）繳稅；某種程度上，擁有較高價值房產者也更能享受優良學區帶來的房價支撐。

(c) 機場信託基金對每張售出的機票課稅，專款用於改善機場與航管系統：
→ 受益原則（Benefits Principle）。由實際搭機使用機場與航管設施的旅客直接分攤成本。`
  }
]
</script>

<template>
  <section
    id="sec-assessment"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6"
  >
    <div>
      <div class="flex flex-wrap items-center gap-2 mb-1">
        <UBadge color="success" variant="soft" size="sm">單元 6 · 學習驗收</UBadge>
        <UBadge color="neutral" variant="subtle" size="sm">字卡 · 隨堂測驗 · 應用詳解</UBadge>
      </div>
      <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
        核心概念字卡、隨堂測驗與延伸習題
      </h2>
      <p class="mt-1 text-xs sm:text-sm text-slate-600 dark:text-stone-400">
        透過翻轉字卡複習本章 12 個關鍵稅制名詞，完成 6 題即時回饋測驗，並展開 5 題實務應用詳解檢驗你的理解。
      </p>
    </div>

    <!-- 1. Key Concepts Flashcards -->
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
          一、核心概念翻轉字卡（點擊卡片查看定義與生活案例）
        </h3>
        <UBadge color="neutral" variant="soft" size="xs">共 {{ flashcards.length }} 張</UBadge>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all cursor-pointer min-h-[140px] flex flex-col justify-between"
          :class="
            flippedCards[card.id]
              ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/40 dark:bg-indigo-950/30'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 hover:border-indigo-300 dark:hover:border-indigo-700'
          "
          @click="toggleCard(card.id)"
        >
          <template v-if="!flippedCards[card.id]">
            <div>
              <div class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">{{ card.termEn }}</div>
              <div class="text-base font-bold text-slate-900 dark:text-stone-100">{{ card.termZh }}</div>
            </div>
            <div class="flex items-center gap-1 text-xs text-slate-500 dark:text-stone-400 mt-4">
              <UIcon name="i-lucide-rotate-cw" class="size-3.5" />
              <span>點擊翻面看白話定義</span>
            </div>
          </template>
          <template v-else>
            <div class="space-y-2">
              <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300">{{ card.termZh }}（{{ card.termEn }}）</div>
              <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">{{ card.definition }}</p>
              <p class="text-xs text-slate-500 dark:text-stone-400 leading-relaxed">{{ card.example }}</p>
            </div>
          </template>
        </button>
      </div>
    </div>

    <!-- 2. Quick Check Multiple Choice -->
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
          二、隨堂多選測驗（作答進度自動儲存）
        </h3>
        <UBadge :color="quizScore === quizQuestions.length ? 'success' : 'primary'" variant="subtle" size="sm">
          得分：{{ quizScore }} / {{ quizQuestions.length }}（已作答 {{ answeredQuizCount }} 題）
        </UBadge>
      </div>

      <div class="space-y-4">
        <div
          v-for="q in quizQuestions"
          :key="q.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3"
        >
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ q.question }}</div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              v-for="opt in q.options"
              :key="opt.id"
              type="button"
              class="text-left rounded-lg border px-3 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer"
              :class="[
                progress.quizAnswers[q.id] === opt.id
                  ? opt.id === q.correctId
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                    : 'border-rose-500 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold'
                  : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
              ]"
              @click="selectQuizOption(q, opt.id)"
            >
              {{ opt.text }}
            </button>
          </div>

          <UAlert
            v-if="progress.quizAnswers[q.id]"
            :color="progress.quizAnswers[q.id] === q.correctId ? 'success' : 'error'"
            variant="subtle"
            :icon="progress.quizAnswers[q.id] === q.correctId ? 'i-lucide-check-circle-2' : 'i-lucide-x-circle'"
            :title="progress.quizAnswers[q.id] === q.correctId ? '答對了！' : '答錯了，看看解析：'"
            :description="q.explanation"
          />
        </div>
      </div>
    </div>

    <!-- 3. Problems and Applications -->
    <div class="space-y-3">
      <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
        三、延伸應用習題與分步解析
      </h3>
      <UAccordion :items="problemItems" type="multiple">
        <template #body="{ item }">
          <div class="whitespace-pre-line text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed pb-2">
            {{ item.content }}
          </div>
        </template>
      </UAccordion>
    </div>
  </section>
</template>
