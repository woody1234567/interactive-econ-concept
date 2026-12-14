<script setup lang="ts">
const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch08')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'deadweight-loss',
    termEn: 'Deadweight Loss (DWL)',
    termZh: '無謂損失',
    definition: '當課稅或其他政策扭曲市場結果、導致交易量低於最適水準時，社會總剩餘（消費者剩餘＋生產者剩餘＋政府稅收）淨減少的部分。',
    example: '例：政府對清潔服務課 $50 稅，使原本總利得 $40 的交易取消，雙方損失 $40 且政府稅收為 $0，這 $40 就是純無謂損失。'
  },
  {
    id: 'tax-wedge',
    termEn: 'Tax Wedge',
    termZh: '租稅楔子',
    definition: '課稅在買方實際支付價格（P_B）與賣方實際獲得價格（P_S）之間所造成的價差，其高度等於單位稅額 T。',
    example: '例：對商品課徵 $18 從量稅，買方付 $60、賣方實拿 $42，中間 $18 的缺口就是租稅楔子。'
  },
  {
    id: 'tax-revenue',
    termEn: 'Tax Revenue',
    termZh: '租稅收入',
    definition: '政府透過課稅所籌集的總金額，等於單位稅額（T）乘以課稅後的市場成交數量（Q），在圖形上為供需曲線之間的矩形面積。',
    example: '例：旅館每房課稅 $10、每日成交 900 間房，市政府每日稅收為 $10 × 900 = $9,000。'
  },
  {
    id: 'laffer-curve',
    termEn: 'Laffer Curve',
    termZh: '拉弗曲線',
    definition: '描述「稅率（或稅額）」與「政府稅收」之間呈倒 U 形關係的曲線：稅率初期提高會增加稅收，但超過峰值後，市場過度萎縮反而使稅收下降。',
    example: '例：當稅額過高使消費者與廠商大量退出市場時，適度降稅反而可能讓總稅收不減反增。'
  },
  {
    id: 'supply-side-economics',
    termEn: 'Supply-Side Economics',
    termZh: '供給面經濟學',
    definition: '主張降低高稅率能改善工作、儲蓄與投資的誘因，進而擴大勞動與商品供給、提升經濟福祉甚至有助擴大稅基的經濟思潮。',
    example: '例：1980 年代美國主張調降高所得邊際稅率，鼓勵人們增加工作與創業投資。'
  },
  {
    id: 'marginal-tax-rate',
    termEn: 'Marginal Tax Rate',
    termZh: '邊際稅率',
    definition: '納稅人每多賺取最後一塊錢所得時，需要額外繳納給政府的稅金比例，是決定工作與加班誘因的關鍵指標。',
    example: '例：若綜合所得稅與薪資稅的邊際稅率為 40%，多賺 $100 加班費實際只能多拿 $60。'
  },
  {
    id: 'underground-economy',
    termEn: 'Underground Economy',
    termZh: '地下經濟',
    definition: '為了規避高稅負或法規管制，未向政府申報的現金私下交易或非法經濟活動。',
    example: '例：部分工作因勞動稅過重而轉為「私下領現金」不報稅，使合法市場的勞動供給縮水。'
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
    question: '1. 對一項商品課稅會產生「無謂損失（Deadweight Loss）」，其條件為何？',
    options: [
      { id: 'a', text: 'a. 消費者剩餘與生產者剩餘的減少總和，大於政府收到的稅收' },
      { id: 'b', text: 'b. 政府收到的稅收，大於消費者剩餘與生產者剩餘的減少總和' },
      { id: 'c', text: 'c. 消費者剩餘的減少量，大於生產者剩餘的減少量' },
      { id: 'd', text: 'd. 生產者剩餘的減少量，大於消費者剩餘的減少量' }
    ],
    correctId: 'a',
    explanation: '總剩餘包含消費者剩餘、生產者剩餘與政府稅收。只有當買賣雙方失去的剩餘大於政府收到的稅金時，社會總剩餘才會淨減少，這段差額即為無謂損失。'
  },
  {
    id: 'q2',
    question: '2. Jane 每週付 $50 請 Chuck 修剪草坪。當政府對 Chuck 課徵 $10 割草稅時，Chuck 把收費提高到 $60，而 Jane 決定照常以 $60 雇用他。這項稅收對「生產者剩餘變動、消費者剩餘變動、無謂損失」分別造成什麼影響？',
    options: [
      { id: 'a', text: 'a. $0、$0、$10' },
      { id: 'b', text: 'b. $0、−$10、$0' },
      { id: 'c', text: 'c. +$10、−$10、$10' },
      { id: 'd', text: 'd. +$10、−$10、$0' }
    ],
    correctId: 'b',
    explanation: 'Chuck 收 $60、繳稅 $10，實拿仍是 $50，故生產者剩餘變動為 $0；Jane 多付 $10，故消費者剩餘變動為 −$10；因為交易沒有被取消，政府正好收到 $10 稅收，無謂損失為 $0。'
  },
  {
    id: 'q3',
    question: '3. 雞蛋市場具有線性正斜率供給曲線與線性負斜率需求曲線。若每顆雞蛋的稅額從 2 分提高到 3 分（增加 50%），課稅的無謂損失會如何變化？',
    options: [
      { id: 'a', text: 'a. 增加不到 50%，甚至可能下降' },
      { id: 'b', text: 'b. 剛好增加 50%' },
      { id: 'c', text: 'c. 增加超過 50%' },
      { id: 'd', text: 'd. 答案取決於供給或需求哪一方較有彈性' }
    ],
    correctId: 'c',
    explanation: '在線性供需下，無謂損失與稅額的平方成正比（DWL ∝ T²）。稅額變為 1.5 倍時，無謂損失會變為 1.5² = 2.25 倍，也就是大增 125%，遠超過 50%。'
  },
  {
    id: 'q4',
    question: '4. 花生醬市場具有正斜率供給曲線與負斜率需求曲線。若每磅花生醬的稅額從 10 分提高到 15 分（增加 50%），政府的稅收會如何變化？',
    options: [
      { id: 'a', text: 'a. 增加不到 50%，甚至可能下降' },
      { id: 'b', text: 'b. 剛好增加 50%' },
      { id: 'c', text: 'c. 增加超過 50%' },
      { id: 'd', text: 'd. 答案取決於供給或需求哪一方較有彈性' }
    ],
    correctId: 'a',
    explanation: '提高稅額 50% 同時會讓成交量 Q 下降。因為稅收 = T × Q，在 Q 縮水的情況下，稅收增幅必定小於 50%；若原本就處於拉弗曲線右側，稅收甚至可能不增反減。'
  },
  {
    id: 'q5',
    question: '5. 拉弗曲線（Laffer Curve）說明，在某些情況下政府降低一項商品的稅率，反而能夠提高：',
    options: [
      { id: 'a', text: 'a. 無謂損失' },
      { id: 'b', text: 'b. 政府的稅收' },
      { id: 'c', text: 'c. 市場均衡價格' },
      { id: 'd', text: 'd. 買家支付的價格' }
    ],
    correctId: 'b',
    explanation: '當稅率高過拉弗曲線峰值時，市場交易過度萎縮；此時降稅會大幅刺激交易量回升，使「稅率 × 交易量」的政府總稅收反而增加。'
  },
  {
    id: 'q6',
    question: '6. 若決策者希望透過對商品課稅籌集財政收入，同時將無謂損失降到最低，應該優先選擇需求彈性 ______ 且供給彈性 ______ 的商品。',
    options: [
      { id: 'a', text: 'a. 小、小' },
      { id: 'b', text: 'b. 小、大' },
      { id: 'c', text: 'c. 大、小' },
      { id: 'd', text: 'd. 大、大' }
    ],
    correctId: 'a',
    explanation: '需求彈性小且供給彈性小時，買賣雙方對稅後價格變動都不敏感，成交量萎縮幅度最小，因此無謂損失最小。'
  }
]

const selectedAnswers = ref<Record<string, string>>({})

onMounted(() => {
  for (const q of quizQuestions) {
    const saved = progress.value.quizAnswers[q.id]
    if (saved) {
      selectedAnswers.value[q.id] = saved
    }
  }
})

function chooseOption(q: QuizQuestion, optId: string) {
  selectedAnswers.value[q.id] = optId
  const nextCorrect = quizQuestions.filter(item => selectedAnswers.value[item.id] === item.correctId).length
  saveQuizAnswer(q.id, optId, nextCorrect)
  emit('complete')
}

const correctCount = computed(() =>
  quizQuestions.filter(q => selectedAnswers.value[q.id] === q.correctId).length
)

const problems = [
  {
    label: '題目 1｜小鎮旅館客房稅：$10 與 $20 的稅收與無謂損失倍數實算',
    content: '【情境】小鎮旅館原本每晚 $100、每日出租 1,000 間房。市長先課徵每房 $10 旅館稅，房價漲至 $108、出租量降至 900 間；隨後市長把稅額加倍至 $20，房價漲至 $116、出租量降至 800 間。\n\n【解答步驟】\n1. 稅額 $10 時：\n   • 稅收 = $10 × 900 = $9,000。\n   • 無謂損失 = ½ × 稅額 × 數量減少量 = ½ × $10 × (1,000 − 900) = $500。\n2. 稅額加倍至 $20 時：\n   • 稅收 = $20 × 800 = $16,000（不到原本 $9,000 的兩倍，因為出租房數進一步減少）。\n   • 無謂損失 = ½ × $20 × (1,000 − 800) = $2,000（為原本 $500 的 4 倍，遠超過兩倍，完整驗證無謂損失隨稅額平方成長的規律）。'
  },
  {
    label: '題目 2｜線性市場分析（Qˢ = 2P，Qᴰ = 300 − P）與 $200 高稅率診斷',
    content: '【情境】某市場供給為 Qˢ = 2P、需求為 Qᴰ = 300 − P。若政府對買方課徵每單位 $200 的稅，這是好政策嗎？\n\n【解答步驟】\n1. 無稅均衡：2P = 300 − P ⇒ P₁ = $100、Q₁ = 200。\n2. 課稅 T 後：2P_S = 300 − (P_S + T) ⇒ P_S = 100 − T/3、P_B = 100 + 2T/3、Q₂ = 200 − 2T/3。\n3. 稅收 R(T) = T(200 − 2T/3) = 200T − (2/3)T²，在 T* = $150 達到最大稅收 $15,000。\n4. 診斷 T = $200：這不是好政策！T = $200 已落在拉弗曲線右側，稅收約 $13,333、無謂損失也高達約 $13,333。若改把稅額降至 T = $100，政府可拿到完全相同的稅收（$13,333），但無謂損失會驟降為原本的 1/4（約 $3,333），甚至降到 $150 還能收到更多稅金且減少扭曲。'
  },
  {
    label: '題目 3｜披薩課稅與「取消稅收＋自願轉帳」能讓所有人都更好嗎？',
    content: '【情境】政府對每份披薩課徵 $1 稅金後，消費者剩餘、生產者剩餘皆下降，政府獲得稅收 B + D，但社會產生無謂損失 C + E。若政府取消這項稅收，改由買賣雙方自願把部分多出來的利得轉交給政府，有可能讓買家、賣家與政府三方都比課稅時更好嗎？\n\n【解答步驟】\n可以！取消 $1 披薩稅後，買賣雙方合計取回了原本流失給政府的稅收（B + D），外加原本白白蒸發的無謂損失（C + E）。只要買賣雙方從這筆增加的總利得中，撥出「略高於 B + D、但低於 B + D + C + E」的金額給政府，政府實收比課稅時多，而買賣雙方扣除轉帳後仍保有部分 C + E 的剩餘——三方全數受益！這正凸顯了無謂損失的本質是「沒人拿到的純粹效率損失」。'
  },
  {
    label: '題目 4｜對食品課稅：為什麼在「效率」上看似不錯，卻未必是好政策？',
    content: '【情境】同學提議：「食物是生活必需品，需求非常缺乏彈性，所以對食物課稅來籌措國庫收入最棒了！」這個說法對嗎？\n\n【解答步驟】\n1. 就「效率（Efficiency）」而言有道理：因為食物需求缺乏彈性，課稅後消費量縮水很少，產生的無謂損失很小，每籌措 $1 稅收付出的效率代價極低。\n2. 就「公平（Equality）」而言則是糟糕的稅制：低所得家庭把極高比例的所得花在購買食物上，對食物課稅會讓窮人承擔比富人重得多的稅負比例（具累退性）。因此多數國家反而對基本食材免稅，在效率與公平之間取得平衡。'
  },
  {
    label: '題目 5｜10,000% 子彈稅：收不到稅，是否代表沒有無謂損失？',
    content: '【情境】曾有美國參議員提案對特定中空彈頭子彈課徵高達 10,000% 的超高稅率。這項稅收能替政府賺很多錢嗎？如果收不到錢，他為何還要提案？\n\n【解答步驟】\n1. 幾乎收不到稅收：10,000% 的禁止性稅率會使合法交易量驟降至接近零，落在拉弗曲線最右端，稅收趨近於 $0。\n2. 「零稅收」絕不代表「零無謂損失」：恰恰相反，正因為整個合法市場被徹底消滅，原本的總剩餘幾乎全數轉化為龐大的無謂損失。\n3. 提案動機：議員的目的本來就不是籌措財政收入，而是刻意利用高稅率對行為的巨大扭曲力，實質禁止這類高殺傷力彈藥的流通。'
  },
  {
    label: '題目 6｜反向思考：政府發放 $2 補貼（負的租稅）是否也會產生無謂損失？',
    content: '【情境】若政府不是課稅，而是對每單位商品發放 $2 補貼給買家，消費者剩餘、生產者剩餘、政府財政與社會總剩餘會如何變化？\n\n【解答步驟】\n1. 補貼使買方實際負擔下降、賣方實得價格上升，消費者剩餘與生產者剩餘雙雙增加，市場交易量從均衡 Q₁ 擴張至 Q₂（Q₂ > Q₁）。\n2. 然而政府必須支出「$2 × Q₂」的補貼預算，這筆財政支出的金額會大於「消費者剩餘增加＋生產者剩餘增加」的總和。\n3. 為什麼？因為在 Q₁ 到 Q₂ 之間多生產出來的每一單位商品，其生產成本（供給曲線）都高於買家的真實評價（需求曲線）。補貼誘使社會生產了「成本大於價值」的商品，因此補貼同樣會產生無謂損失！'
  }
]
</script>

<template>
  <section
    id="sec-assessment"
    class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-8"
  >
    <!-- Header -->
    <div>
      <div class="flex items-center gap-2 mb-1">
        <UBadge color="success" variant="subtle" size="sm">學習檢核 · 觀念鞏固與實戰</UBadge>
      </div>
      <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
        核心字卡、隨堂測驗與應用習題
      </h2>
      <p class="mt-1 text-sm text-slate-600 dark:text-stone-400">
        翻轉字卡複習關鍵名詞，完成 6 題即時回饋測驗，並挑戰 6 題真實情境應用題。
      </p>
    </div>

    <!-- Part 1: Key Concepts Flashcards -->
    <div class="space-y-3">
      <div class="flex items-center gap-2">
        <UIcon name="i-lucide-layers" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">核心概念字卡（點擊翻面）</h3>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          :class="flippedCards[card.id]
            ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/60 dark:bg-indigo-950/40 shadow-sm'
            : 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 hover:border-indigo-200 dark:hover:border-indigo-800/70 hover:bg-white dark:hover:bg-stone-900'"
          @click="toggleCard(card.id)"
        >
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ card.termZh }}</div>
              <div class="text-xs font-medium text-indigo-600 dark:text-indigo-400">{{ card.termEn }}</div>
            </div>
            <UBadge size="xs" :color="flippedCards[card.id] ? 'primary' : 'neutral'" variant="soft">
              {{ flippedCards[card.id] ? '定義' : '翻開' }}
            </UBadge>
          </div>

          <div v-if="flippedCards[card.id]" class="mt-3 pt-3 border-t border-indigo-200/70 dark:border-indigo-800/60 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-stone-300">
            <p>{{ card.definition }}</p>
            <p class="text-indigo-800/90 dark:text-indigo-300 bg-white/80 dark:bg-stone-900/80 rounded-lg p-2 border border-indigo-100 dark:border-indigo-900/60">
              {{ card.example }}
            </p>
          </div>
          <div v-else class="mt-3 text-xs text-slate-400 dark:text-stone-500">
            點擊查看白話定義與生活案例 →
          </div>
        </button>
      </div>
    </div>

    <!-- Part 2: Quick Check Multiple Choice -->
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <UIcon name="i-lucide-circle-check" class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">隨堂測驗（Quick Check）</h3>
        </div>
        <UBadge color="success" variant="subtle" size="sm">
          已答對 {{ correctCount }} / {{ quizQuestions.length }} 題
        </UBadge>
      </div>

      <div class="space-y-4">
        <div
          v-for="q in quizQuestions"
          :key="q.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3"
        >
          <p class="text-sm font-semibold text-slate-900 dark:text-stone-100 leading-relaxed">{{ q.question }}</p>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              v-for="opt in q.options"
              :key="opt.id"
              type="button"
              class="text-left rounded-lg border px-3 py-2.5 text-xs sm:text-sm transition-colors"
              :class="[
                selectedAnswers[q.id] === opt.id
                  ? opt.id === q.correctId
                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                    : 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold'
                  : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
              ]"
              @click="chooseOption(q, opt.id)"
            >
              {{ opt.text }}
            </button>
          </div>

          <div
            v-if="selectedAnswers[q.id]"
            class="rounded-lg p-3 text-xs leading-relaxed"
            :class="selectedAnswers[q.id] === q.correctId
              ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800/70'
              : 'bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 border border-rose-200 dark:border-rose-800/70'"
          >
            <strong>{{ selectedAnswers[q.id] === q.correctId ? '答對了！' : '再想一下：' }}</strong>
            {{ q.explanation }}
          </div>
        </div>
      </div>
    </div>

    <!-- Part 3: Problems and Applications -->
    <div class="space-y-3">
      <div class="flex items-center gap-2">
        <UIcon name="i-lucide-book-open-check" class="w-4 h-4 text-amber-600 dark:text-amber-400" />
        <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">延伸應用習題與分步詳解</h3>
      </div>

      <UAccordion :items="problems" type="multiple">
        <template #content="{ item }">
          <div class="whitespace-pre-line text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300 bg-stone-50/70 dark:bg-stone-800/60 rounded-xl p-4 border border-stone-200/80 dark:border-stone-800/80 mb-2">
            {{ item.content }}
          </div>
        </template>
      </UAccordion>
    </div>
  </section>
</template>
