<script setup lang="ts">
import { computed, ref } from 'vue'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch27')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'finance',
    termEn: 'Finance',
    termZh: '財務金融',
    definition: '研究人們如何在「跨時間」配置資源以及如何「處理風險」的學科。',
    example: '例：決定要把存款放進定存還是股市、如何申請房貸與規劃退休金投資組合。'
  },
  {
    id: 'present-value',
    termEn: 'Present Value (PV)',
    termZh: '現值',
    definition: '在現行市場利率下，為了在未來某個時間點產生特定金額，今天所需要的本金數額；計算現值的過程稱為折現（Discounting）。',
    example: '例：年利率 5% 時，10 年後的 $200 折現回今日約值 $123，因為今天存 $123 十年後會變成 $200。'
  },
  {
    id: 'future-value',
    termEn: 'Future Value (FV)',
    termZh: '終值',
    definition: '今天的一筆金額在現行市場利率下，經過一段時間累積利息後在未來所能產生的總金額。',
    example: '例：今天存入 $100、年利率 5%，10 年後的終值為 $100 × (1.05)^10 ≈ $163。'
  },
  {
    id: 'compounding',
    termEn: 'Compounding',
    termZh: '複利',
    definition: '將帳戶中已經賺取的利息繼續留在帳戶裡，於未來繼續賺取額外利息（利滾利）的累積過程。',
    example: '例：依七十法則，年報酬率 7% 的資金每 10 年翻倍一次，200 年可翻倍 20 次。'
  },
  {
    id: 'risk-aversion',
    termEn: 'Risk Aversion',
    termZh: '風險趨避',
    definition: '人們對不確定性的厭惡：由於財富的邊際效用遞減，損失一定金額所帶來的痛苦，大於贏得同等金額的快樂。',
    example: '例：多數人會拒絕「擲硬幣：正面贏 $1,000、反面輸 $1,000」的公平賭局。'
  },
  {
    id: 'diversification',
    termEn: 'Diversification',
    termZh: '分散風險',
    definition: '以大量小型、彼此關聯度低的風險，取代單一重大風險，進而降低整體投資組合波動度的做法。',
    example: '例：與其把退休金全押在單一公司股票，不如分散持有 20 至 30 檔不同產業股票或指數基金。'
  },
  {
    id: 'firm-specific-risk',
    termEn: 'Firm-Specific Risk',
    termZh: '個別企業風險',
    definition: '只影響單一公司營運與股價的不確定性（如管理醜聞、新競爭對手搶走市占率），可透過分散投資大幅消除。',
    example: '例：安隆（Enron）因會計醜聞破產，重創重壓該公司股票的員工，但不影響無關產業的穩健企業。'
  },
  {
    id: 'market-risk',
    termEn: 'Market Risk',
    termZh: '市場風險',
    definition: '影響股市中所有上市公司的整體經濟不確定性（如景氣衰退、全面性利率飆升），無法靠增加持股檔數消除。',
    example: '例：經濟陷入衰退時，即使持有全市場 40 檔以上股票，整體組合的報酬標準差仍會停留在約 20%。'
  },
  {
    id: 'fundamental-analysis',
    termEn: 'Fundamental Analysis',
    termZh: '基本面分析',
    definition: '深入研究一家公司的財務報表、產品需求、產業競爭與未來獲利前景，以估算其股票內在價值的分析方法。',
    example: '例：將企業未來預期發放的股利與期末售價折現回今日，藉此判斷目前股價是否被低估。'
  },
  {
    id: 'emh',
    termEn: 'Efficient Markets Hypothesis (EMH)',
    termZh: '效率市場假說',
    definition: '主張資產市場價格已經充分反映所有關於該資產價值的公開可得資訊的理論。',
    example: '例：根據此假說，看財經新聞或歷史走勢無法穩定挑出「被低估」的股票來打敗大盤。'
  },
  {
    id: 'informational-efficiency',
    termEn: 'Informational Efficiency',
    termZh: '資訊效率',
    definition: '形容資產價格能迅速且理性地反映所有可得資訊的市場狀態；一旦新資訊公開，價格便即時調整。',
    example: '例：公司突然公布優於預期的財報時，股價會在極短時間內上漲至反映新資訊的均衡水準。'
  },
  {
    id: 'random-walk',
    termEn: 'Random Walk',
    termZh: '隨機漫步',
    definition: '一個變數的未來變動方向與幅度無法從既有公開資訊預測的走勢路徑。',
    example: '例：若效率市場假說成立，只有「無法預料的新消息」能推動股價，因此明日股價漲跌呈現隨機漫步。'
  }
]

const flippedIds = ref<Record<string, boolean>>({})
const toggleCard = (id: string) => {
  flippedIds.value[id] = !flippedIds.value[id]
  emit('complete')
}

interface QuizQuestion {
  id: string
  question: string
  options: { id: string; text: string }[]
  correctId: string
  explanation: string
}

const quizQuestions: QuizQuestion[] = [
  {
    id: 'ch27-q1',
    question: '1. 如果市場年利率為 0%，那麼 10 年後才支付的 $100，其現值（Present Value）會是：',
    options: [
      { id: 'a', text: '小於 $100' },
      { id: 'b', text: '剛好等於 $100' },
      { id: 'c', text: '大於 $100' },
      { id: 'd', text: '無法判斷' }
    ],
    correctId: 'b',
    explanation: '由現值公式 PV = X / (1 + r)^N，當 r = 0 時，PV = $100 / (1 + 0)^10 = $100。因為沒有利息機會成本，今天的 $100 與 10 年後的 $100 價值完全相同。'
  },
  {
    id: 'ch27-q2',
    question: '2. 如果年利率為 10%，今天存入的 $100 在 2 年後的終值（Future Value）為：',
    options: [
      { id: 'a', text: '$80' },
      { id: 'b', text: '$83' },
      { id: 'c', text: '$120' },
      { id: 'd', text: '$121' }
    ],
    correctId: 'd',
    explanation: '依複利公式 FV = $100 × (1.10)^2 = $100 × 1.21 = $121（第一年利息 $10，第二年連本帶利 $110 再賺 10% 利息 $11）。'
  },
  {
    id: 'ch27-q3',
    question: '3. 如果年利率為 10%，2 年後才收到的 $100，其現值（Present Value）約為：',
    options: [
      { id: 'a', text: '$80' },
      { id: 'b', text: '$83' },
      { id: 'c', text: '$120' },
      { id: 'd', text: '$121' }
    ],
    correctId: 'b',
    explanation: '依折現公式 PV = $100 / (1.10)^2 = $100 / 1.21 ≈ $82.64，四捨五入約為 $83。'
  },
  {
    id: 'ch27-q4',
    question: '4. 保險市場有效分散風險的能力，主要受到哪兩項資訊不對稱問題的限制？',
    options: [
      { id: 'a', text: '風險趨避與道德風險' },
      { id: 'b', text: '風險趨避與逆向選擇' },
      { id: 'c', text: '道德風險（Moral Hazard）與逆向選擇（Adverse Selection）' },
      { id: 'd', text: '僅受到風險趨避影響' }
    ],
    correctId: 'c',
    explanation: '高風險者更傾向投保（逆向選擇），且投保後可能減少謹慎防範（道德風險），兩者共同推高保費並阻礙保險市場完美運作。'
  },
  {
    id: 'ch27-q5',
    question: '5. 建立投資組合時，分散投資（Diversification）的主要好處在於能夠消除：',
    options: [
      { id: 'a', text: '投機泡沫' },
      { id: 'b', text: '投資人的風險趨避心理' },
      { id: 'c', text: '個別企業風險（Firm-Specific Risk）' },
      { id: 'd', text: '市場風險（Market Risk）' }
    ],
    correctId: 'c',
    explanation: '持有足夠多檔彼此關聯度低的股票，可讓個別公司的意外好壞消息彼此抵銷，大幅消除個別企業風險；但影響整體經濟的市場風險仍無法消除。'
  },
  {
    id: 'ch27-q6',
    question: '6. 根據效率市場假說（Efficient Markets Hypothesis），下列哪一項敘述正確？',
    options: [
      { id: 'a', text: '無法根據既有公開資訊預測股價的未來變動' },
      { id: 'b', text: '過度分散投資會降低投資組合的預期報酬率' },
      { id: 'c', text: '股市價格主要受投資人變幻莫測的動物本能主導' },
      { id: 'd', text: '主動型共同基金的長期報酬率應顯著高於指數型基金' }
    ],
    correctId: 'a',
    explanation: '效率市場假說認為股價已反映所有公開資訊，唯有不可預測的新消息才會推動價格變動，因此股價遵循隨機漫步，無法靠公開資訊預測。'
  }
]

const selectAnswer = (q: QuizQuestion, optId: string) => {
  const nextAnswers = { ...progress.value.quizAnswers, [q.id]: optId }
  const nextCorrect = quizQuestions.filter((item) => nextAnswers[item.id] === item.correctId).length
  saveQuizAnswer(q.id, optId, nextCorrect)
  emit('complete')
}

const correctCount = computed(
  () => quizQuestions.filter((q) => progress.value.quizAnswers[q.id] === q.correctId).length
)

const answeredCount = computed(
  () => quizQuestions.filter((q) => Boolean(progress.value.quizAnswers[q.id])).length
)

const practiceProblems = [
  {
    label: '題目 1：曼哈頓 $24 傳說的 400 年複利試算',
    content:
      '【題目】相傳大約 400 年前，美洲原住民以 $24 賣出了曼哈頓島。如果他們當時將這 $24 以每年 7% 的複利投資至今，大約會累積成多少錢？\n\n' +
      '【解析】運用七十法則（Rule of 70）：年利率 7% 約每 70 / 7 = 10 年翻倍一次。經過 400 年共翻倍 400 / 10 = 40 次！\n' +
      '• 七十法則估算：$24 × 2^40 ≈ $24 × 1.0995 兆 ≈ $26.4 兆美元（約 26 兆美元）。\n' +
      '• 精確複利公式：$24 × (1.07)^400 ≈ $13.6 兆美元。無論哪種算法，這筆金額都遠超過今日整個曼哈頓的房地產總值，足見長期複利的驚人威力！'
  },
  {
    label: '題目 2：企業投資專案與臨界利率（IRR）計算',
    content:
      '【題目】一家公司有一個投資專案：今天需投入 $1,000 萬，4 年後可回收 $1,500 萬。(a) 若市場利率分別為 11%、10%、9%、8%，公司是否該執行？(b) 獲利與虧損之間的精確臨界利率是多少？\n\n' +
      '【解析】\n' +
      '(a) 計算 4 年後 $1,500 萬的現值 PV = $15M / (1 + r)^4：\n' +
      '• r = 11%：PV = 15 / (1.11)^4 ≈ $9.88M < $10M → 放棄。\n' +
      '• r = 10%：PV = 15 / (1.10)^4 ≈ $10.25M > $10M → 執行。\n' +
      '• r = 9%：PV = 15 / (1.09)^4 ≈ $10.63M > $10M → 執行。\n' +
      '• r = 8%：PV = 15 / (1.08)^4 ≈ $11.03M > $10M → 執行。\n' +
      '(b) 令 15 / (1 + r)^4 = 10 → (1 + r)^4 = 1.5 → r = 1.5^(1/4) − 1 ≈ 10.67%。只要市場利率低於 10.67%，此專案就有利可圖。'
  },
  {
    label: '題目 3：20 年 vs. 40 年零息債券的利率敏感度',
    content:
      '【題目】債券 A 在 20 年後支付 $8,000；債券 B 在 40 年後支付 $8,000（兩者期間皆無息票）。(a) 若利率為 3.5%，兩張債券今日價值各是多少？(b) 若利率翻倍至 7%，價值各變為多少？哪一張跌幅百分比更大？\n\n' +
      '【解析】利用七十法則輕鬆心算（精確值附於括號）：\n' +
      '(a) 利率 3.5% 時，每 70 / 3.5 = 20 年翻倍一次：\n' +
      '• 債券 A（20 年 = 1 個翻倍期）：現值 ≈ $8,000 / 2 = $4,000（精確值 $4,021）。\n' +
      '• 債券 B（40 年 = 2 個翻倍期）：現值 ≈ $8,000 / 4 = $2,000（精確值 $2,021）。債券 A 較值錢，因為較早拿到錢。\n' +
      '(b) 利率升至 7% 時，每 70 / 7 = 10 年翻倍一次：\n' +
      '• 債券 A（20 年 = 2 個翻倍期）：現值 ≈ $8,000 / 4 = $2,000（精確值 $2,067），跌幅約 50%。\n' +
      '• 債券 B（40 年 = 4 個翻倍期）：現值 ≈ $8,000 / 16 = $500（精確值 $534），跌幅高達 75%！\n' +
      '【結論】利率上升時，債券價值會「下跌」，且到期日越長的債券對利率變動「越敏感」。'
  },
  {
    label: '題目 4：XYZ 公司股票值得以 $110 買進嗎？',
    content:
      '【題目】你的銀行存款利率為 8%。你正考慮以 $110 買進 1 股 XYZ 公司股票。未來第 1、2、3 年底各會發放 $5 股利，且你預期第 3 年底能以 $120 賣出。這是一筆好投資嗎？\n\n' +
      '【解析】以 8% 作為折現率，加總所有未來現金流的現值：\n' +
      '• 第 1 年股利現值：$5 / 1.08 = $4.63\n' +
      '• 第 2 年股利現值：$5 / (1.08)^2 = $4.29\n' +
      '• 第 3 年股利現值：$5 / (1.08)^3 = $3.97\n' +
      '• 第 3 年賣價現值：$120 / (1.08)^3 = $95.26\n' +
      '• 總內在價值 = $4.63 + $4.29 + $3.97 + $95.26 = $108.15。\n' +
      '由於合理內在價值 $108.15 低於目前股價 $110（股票被高估），不如把錢存在 8% 的銀行帳戶裡更划算！'
  },
  {
    label: '題目 5：汽車製造商 vs. 自來水公司，誰的平均股票報酬較高？',
    content:
      '【題目】對景氣高度敏感的汽車製造商股票，與對景氣不敏感的自來水公司股票，哪一種預期會提供較高的平均報酬率？為什麼？\n\n' +
      '【解析】汽車製造商股票的預期平均報酬率較高。\n' +
      '原因在於「市場風險（Market Risk）」的差異：經濟衰退時民眾會延後買車，汽車股獲利重挫；但不管景氣好壞大家都得用水，自來水公司獲利相對穩定。由於汽車股帶有較高的市場風險（無法靠分散投資消除），風險趨避的投資人會要求較高的預期報酬作為風險補償。'
  },
  {
    label: '題目 6：內線交易（Insider Trading）違反效率市場假說嗎？',
    content:
      '【題目】公司高層利用職務取得的未公開私密資訊（例如即將公布併購案或新藥臨床試驗失敗）買賣自家股票，往往能賺取極高報酬。(a) 這是否違反效率市場假說？(b) 為何各國法律禁止內線交易？\n\n' +
      '【解析】\n' +
      '(a) 並不違反！效率市場假說主張的是股價反映所有「公開可得（Publicly Available）」資訊，並未假設市場能反映尚未公開的內部機密。\n' +
      '(b) 法律禁止內線交易，主要是為了維護金融市場的公平性與投資人信心；若一般大眾認為市場被掌握內幕的高層操控、總是吃虧，大眾將不願投入資金，進而損害整個金融體系導引儲蓄與投資的效率。'
  },
  {
    label: '題目 7：益智節目終極抉擇——期望獎金 vs. 期望效用',
    content:
      '【題目】Jamal 的效用函數為 U = W^(1/2)（W 為百萬美元財富）。節目最後一關提供兩個選項：(A) 穩拿 $400 萬，或 (B) 60% 機率拿 $100 萬、40% 機率拿 $900 萬。他該選 A 還是 B？\n\n' +
      '【解析】\n' +
      '• 比較期望獎金：E(A) = $4.0M；E(B) = 0.6 × $1M + 0.4 × $9M = $4.2M → 選項 B 的期望獎金較高。\n' +
      '• 比較期望效用：U(A) = √4 = 2.0；E[U(B)] = 0.6 × √1 + 0.4 × √9 = 0.6(1) + 0.4(3) = 1.8 → 選項 A 的期望效用（2.0）高於選項 B（1.8）。\n' +
      '• 結論：因為 U = W^(1/2) 呈現邊際效用遞減（Jamal 是風險趨避者），他應該選擇穩拿 $400 萬的選項 A！'
  }
]
</script>

<template>
  <section
    id="sec-assessment"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-8"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="success" variant="subtle" size="sm">總結與評量</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">12 張字卡 · 6 題測驗 · 7 題實戰</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          核心概念字卡、隨堂測驗與實戰習題
        </h2>
      </div>
      <div class="text-xs font-semibold text-slate-600 dark:text-stone-400 bg-stone-100 dark:bg-stone-800 rounded-lg px-3 py-1.5 self-start sm:self-auto">
        測驗進度：已答 {{ answeredCount }} / {{ quizQuestions.length }} 題（答對 {{ correctCount }} 題）
      </div>
    </div>

    <!-- 1. Key Concepts Flashcards -->
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
          <UIcon name="i-lucide-layers-3" class="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          一、核心概念翻轉字卡（點擊卡片查看白話定義與實例）
        </h3>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all cursor-pointer min-h-[132px] flex flex-col justify-between"
          :class="
            flippedIds[card.id]
              ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/35 shadow-sm'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="toggleCard(card.id)"
        >
          <template v-if="!flippedIds[card.id]">
            <div>
              <div class="text-xs font-mono text-indigo-600 dark:text-indigo-400 font-semibold">{{ card.termEn }}</div>
              <div class="text-base font-bold text-slate-900 dark:text-stone-100 mt-1">{{ card.termZh }}</div>
            </div>
            <div class="text-[11px] text-slate-400 dark:text-stone-500 flex items-center gap-1 mt-3">
              <UIcon name="i-lucide-rotate-cw" class="w-3.5 h-3.5" />
              點擊翻面查看定義
            </div>
          </template>
          <template v-else>
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-indigo-900 dark:text-indigo-200">{{ card.termZh }}</span>
                <span class="text-[11px] font-mono text-indigo-600 dark:text-indigo-400">{{ card.termEn }}</span>
              </div>
              <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">{{ card.definition }}</p>
              <p class="text-[11px] text-slate-600 dark:text-stone-400 bg-white/80 dark:bg-stone-900/80 rounded-lg p-2 border border-indigo-100 dark:border-indigo-900/60 leading-relaxed">
                {{ card.example }}
              </p>
            </div>
          </template>
        </button>
      </div>
    </div>

    <hr class="border-stone-200 dark:border-stone-800" />

    <!-- 2. Quick Check Multiple Choice -->
    <div class="space-y-4">
      <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
        <UIcon name="i-lucide-check-square" class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
        二、隨堂單選測驗（即時批改並自動儲存進度）
      </h3>

      <div class="space-y-4">
        <div
          v-for="q in quizQuestions"
          :key="q.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3"
        >
          <p class="text-xs sm:text-sm font-bold text-slate-900 dark:text-stone-100 leading-relaxed">{{ q.question }}</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              v-for="opt in q.options"
              :key="opt.id"
              type="button"
              class="text-left rounded-lg border px-3 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer flex items-start gap-2"
              :class="
                progress.quizAnswers[q.id] === opt.id
                  ? opt.id === q.correctId
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100 font-semibold'
                    : 'border-rose-500 bg-rose-50 dark:bg-rose-950/35 text-rose-950 dark:text-rose-100 font-semibold'
                  : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-indigo-300 dark:hover:border-indigo-700 text-slate-700 dark:text-stone-300'
              "
              @click="selectAnswer(q, opt.id)"
            >
              <span class="font-mono font-bold uppercase shrink-0">{{ opt.id }}.</span>
              <span>{{ opt.text }}</span>
            </button>
          </div>

          <div
            v-if="progress.quizAnswers[q.id]"
            class="rounded-lg p-3 text-xs leading-relaxed border"
            :class="
              progress.quizAnswers[q.id] === q.correctId
                ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800/70 text-emerald-900 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/35 border-rose-200 dark:border-rose-800/70 text-rose-900 dark:text-rose-200'
            "
          >
            <strong>{{ progress.quizAnswers[q.id] === q.correctId ? '答對了！' : `再檢視一下（正解為 ${q.correctId.toUpperCase()}）：` }}</strong>
            {{ q.explanation }}
          </div>
        </div>
      </div>
    </div>

    <hr class="border-stone-200 dark:border-stone-800" />

    <!-- 3. Problems and Applications -->
    <div class="space-y-3">
      <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
        <UIcon name="i-lucide-book-open-check" class="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
        三、精選實戰應用題（展開查看逐步詳解）
      </h3>
      <UAccordion
        :items="practiceProblems"
        type="multiple"
        :ui="{
          body: 'whitespace-pre-line text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed bg-stone-50/70 dark:bg-stone-800/60 rounded-lg p-3.5'
        }"
      />
    </div>
  </section>
</template>
