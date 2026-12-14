<script setup lang="ts">
import { Award, CheckCircle2, ChevronDown, ChevronUp, Layers, XCircle } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch01')

// 1. Key Concepts Flashcards (16 terms)
interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
}

const flashcards: Flashcard[] = [
  {
    id: 'scarcity',
    termEn: 'Scarcity',
    termZh: '稀少性',
    definition: '社會資源有限的特性，因此無法生產出人們希望擁有的所有財貨與勞務。'
  },
  {
    id: 'economics',
    termEn: 'Economics',
    termZh: '經濟學',
    definition: '研究社會如何管理其稀少資源的學科。'
  },
  {
    id: 'efficiency',
    termEn: 'Efficiency',
    termZh: '效率',
    definition: '社會從其稀少資源中獲得最大利益的特性（經濟大餅的大小）。'
  },
  {
    id: 'equality',
    termEn: 'Equality',
    termZh: '公平',
    definition: '經濟繁榮在社會成員之間均勻分配的特性（經濟大餅如何切分）。'
  },
  {
    id: 'opportunity_cost',
    termEn: 'Opportunity Cost',
    termZh: '機會成本',
    definition: '為了獲得某項東西所必須放棄的一切代價（包含金錢支出與時間等隱性成本）。'
  },
  {
    id: 'rational_people',
    termEn: 'Rational People',
    termZh: '理性人',
    definition: '在既定機會下，有系統且有目的地盡最大努力達成目標的人。'
  },
  {
    id: 'marginal_change',
    termEn: 'Marginal Change',
    termZh: '邊際變動',
    definition: '對現有行動計畫所做的小幅增量調整。'
  },
  {
    id: 'incentive',
    termEn: 'Incentive',
    termZh: '誘因',
    definition: '促使一個人採取行動的事物（例如懲罰或獎賞的前景）。'
  },
  {
    id: 'market_economy',
    termEn: 'Market Economy',
    termZh: '市場經濟',
    definition: '透過眾多企業與家庭在商品與勞務市場中互動的分散決策，來配置資源的經濟體系。'
  },
  {
    id: 'property_rights',
    termEn: 'Property Rights',
    termZh: '財產權',
    definition: '個人擁有並控制稀少資源的能力（需仰賴政府警察與法院保障）。'
  },
  {
    id: 'market_failure',
    termEn: 'Market Failure',
    termZh: '市場失靈',
    definition: '市場在自行運作的情況下，無法有效率地配置資源的狀態。'
  },
  {
    id: 'externality',
    termEn: 'Externality',
    termZh: '外部性',
    definition: '一個人的行為對旁觀者福祉所產生的影響（如工廠汙染或二手菸）。'
  },
  {
    id: 'market_power',
    termEn: 'Market Power',
    termZh: '市場力量',
    definition: '單一經濟個體（或少數群體）對市場價格產生實質影響的能力（如獨占）。'
  },
  {
    id: 'productivity',
    termEn: 'Productivity',
    termZh: '生產力',
    definition: '每單位勞動投入所能生產的財貨與勞務數量，是生活水準的根本決定因素。'
  },
  {
    id: 'inflation',
    termEn: 'Inflation',
    termZh: '通貨膨脹',
    definition: '經濟體中整體物價水準的上升。'
  },
  {
    id: 'business_cycle',
    termEn: 'Business Cycle',
    termZh: '景氣循環',
    definition: '經濟活動（如就業人數與商品產量）不規則且大致難以預測的波動。'
  }
]

const flippedCards = ref<Record<string, boolean>>({})
function toggleCard(id: string) {
  flippedCards.value[id] = !flippedCards.value[id]
}

// 2. Quick Check Multiple Choice (6 questions, p. 17)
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
    question: '1. 經濟學（Economics）最恰當的定義是研究：',
    options: [
      { id: 'a', text: 'a. 社會如何管理其稀少資源。' },
      { id: 'b', text: 'b. 如何以最高利潤經營企業。' },
      { id: 'c', text: 'c. 如何預測通貨膨脹、失業率與股價。' },
      { id: 'd', text: 'd. 政府如何阻止不受約束的自利所帶來的傷害。' }
    ],
    correctId: 'a',
    explanation: '經濟學的核心定義即為研究社會如何管理其稀少資源（how society manages its scarce resources）。'
  },
  {
    id: 'q2',
    question: '2. 你去看一場電影的機會成本（Opportunity Cost）是：',
    options: [
      { id: 'a', text: 'a. 電影票的價格。' },
      { id: 'b', text: 'b. 電影票價加上你在戲院買的汽水與爆米花費用。' },
      { id: 'c', text: 'c. 去看電影所需的全部現金支出，加上你所花費時間的價值。' },
      { id: 'd', text: 'd. 零，只要你享受這部電影且覺得花錢花時間很值得。' }
    ],
    correctId: 'c',
    explanation: '機會成本包含外顯的現金支出與隱性的時間價值（這段時間原本可以用來打工、讀書或做其他最有價值的事）。'
  },
  {
    id: 'q3',
    question: '3. 所謂「邊際變動（Marginal Change）」是指：',
    options: [
      { id: 'a', text: 'a. 對公共政策不重要的變動。' },
      { id: 'b', text: 'b. 對現有計畫進行小幅增量的調整。' },
      { id: 'c', text: 'c. 使結果變得沒有效率的變動。' },
      { id: 'd', text: 'd. 不會影響誘因的變動。' }
    ],
    correctId: 'b',
    explanation: 'Margin 意指「邊緣」，邊際變動是對既有計畫邊緣所做的小幅微調（incrementally alters an existing plan）。'
  },
  {
    id: 'q4',
    question: '4. 亞當斯密的「看不見的手（Invisible Hand）」是指：',
    options: [
      { id: 'a', text: 'a. 企業用來剝削消費者獲利的隱蔽手段。' },
      { id: 'b', text: 'b. 儘管市場參與者追求自身利益，自由市場仍能達成理想結果的能力。' },
      { id: 'c', text: 'c. 政府管制在消費者不知情的情況下造福消費者的能力。' },
      { id: 'd', text: 'd. 不受管制的生產者或消費者將成本強加於無辜旁人的方式。' }
    ],
    correctId: 'b',
    explanation: '在自由市場中，價格會引導追求自利的買賣雙方，自動協調出往往能最大化社會整體福祉的資源配置。'
  },
  {
    id: 'q5',
    question: '5. 政府可能在市場經濟中介入，目的是為了：',
    options: [
      { id: 'a', text: 'a. 保護財產權（Property Rights）。' },
      { id: 'b', text: 'b. 矯正因外部性（Externalities）造成的市場失靈。' },
      { id: 'c', text: 'c. 達成更平均的所得分配（Equality）。' },
      { id: 'd', text: 'd. 以上皆是（All of the above）。' }
    ],
    correctId: 'd',
    explanation: '原理 7 指出政府三大角色：維護財產權制度、修補市場失靈（外部性與市場力量）以提升效率，以及透過稅制與福利促進公平。'
  },
  {
    id: 'q6',
    question: '6. 如果一個國家出現高且持續的通貨膨脹（High and persistent inflation），最可能的解釋是：',
    options: [
      { id: 'a', text: 'a. 中央銀行印製了過多貨幣。' },
      { id: 'b', text: 'b. 工會要求過高的工資。' },
      { id: 'c', text: 'c. 政府課徵過高的稅率。' },
      { id: 'd', text: 'd. 企業利用獨占力量大幅漲價。' }
    ],
    correctId: 'a',
    explanation: '原理 9 強調：幾乎所有嚴重且持續的通貨膨脹，根本原因都是貨幣供給量過度成長，導致貨幣價值下降。'
  }
]

const selectedAnswers = computed(() => progress.value.quizAnswers)
const answeredCount = computed(() => Object.keys(selectedAnswers.value).length)
const correctCount = computed(() =>
  quizQuestions.reduce((acc, q) => acc + (selectedAnswers.value[q.id] === q.correctId ? 1 : 0), 0)
)

function chooseOption(qId: string, optionId: string) {
  const nextAnswers = { ...selectedAnswers.value, [qId]: optionId }
  const nextCorrect = quizQuestions.reduce(
    (acc, q) => acc + (nextAnswers[q.id] === q.correctId ? 1 : 0),
    0
  )
  saveQuizAnswer(qId, optionId, nextCorrect)
  if (Object.keys(nextAnswers).length === quizQuestions.length) {
    emit('complete')
  }
}

// 3. Selected Problems & Applications (p. 18)
interface ProblemItem {
  id: string
  number: number
  title: string
  prompt: string
  solution: string[]
}

const problems: ProblemItem[] = [
  {
    id: 'p4',
    number: 4,
    title: '籃球彩券獎金 $100 與 5% 銀行利息的機會成本',
    prompt: '你在籃球競猜中贏得 $100，可以選擇現在立刻花掉，或是存入年利率 5% 的銀行帳戶一年。請問「現在就把 $100 花掉」的機會成本是多少？',
    solution: [
      '若選擇存進銀行一年，一年後你將擁有 $100 × (1 + 5%) = $105。',
      '因此，現在立刻花掉 $100 的機會成本是「一年後的 $105」（即本金 $100 加上放棄的 $5 利息）。'
    ]
  },
  {
    id: 'p5',
    number: 5,
    title: '已投入 $500 萬研發費的邊際決策（沉沒成本陷阱）',
    prompt: '你管理的公司已投入 $500 萬開發新產品，但尚未完成。業務回報因競爭對手推出新品，預期銷售額降至 $300 萬。若只需再花 $100 萬就能完成開發並上市，你應該繼續完成嗎？你最多願意花多少錢來完成開發？',
    solution: [
      '已花掉的 $500 萬屬於「沉沒成本（Sunk Cost）」，無論做什麼決定都拿不回來，理性決策者應在邊際思考。',
      '完成開發的邊際效益（MB）= 預期銷售額 $300 萬；邊際成本（MC）= $100 萬。',
      '因為 MB ($300 萬) > MC ($100 萬)，繼續完成能讓公司淨多拿回 $200 萬（虧損從 $500 萬縮減為 $300 萬），所以「應該繼續完成」。',
      '只要完工成本低於預期銷售額就值得做，因此最多願意支付的完工費用是 $300 萬。'
    ]
  },
  {
    id: 'p8',
    number: 8,
    title: '政府干預：效率（市場失靈）還是公平？',
    prompt: '說明下列政策是基於「公平」還是「效率」考量（若屬效率，指出何種市場失靈）：(a) 管制有線電視價格 (b) 發放窮人食物券 (c) 公共場所禁菸 (d) 拆分標準石油公司 (e) 高所得累進稅 (f) 酒駕法規。',
    solution: [
      '(a) 管制有線電視價格：效率考量（矯正獨占造成的市場力量 Market Power）。',
      '(b) 提供窮人食物券：公平考量（改善所得分配）。',
      '(c) 公共場所禁菸：效率考量（矯正二手菸的負外部性 Externality）。',
      '(d) 拆分標準石油：效率考量（消除市場力量 Market Power，恢復競爭）。',
      '(e) 高所得累進稅：公平考量（由高所得者負擔較多稅負以縮減差距）。',
      '(f) 酒駕法規：效率考量（矯正危害其他用路人的負外部性 Externality）。'
    ]
  },
  {
    id: 'p11',
    number: 11,
    title: '提高儲蓄、蓋新工廠與「免費午餐」',
    prompt: '假設美國人決定提高儲蓄率，銀行將這些額外儲蓄借給企業興建新工廠。這如何提升生產力成長？誰會從中受益？社會因此得到了「免費午餐」嗎？',
    solution: [
      '更多工廠與機器設備讓每位勞工擁有更好的資本工具，因而提高每小時產出，推動生產力（Productivity）與長期生活水準成長。',
      '受益者包含未來享有更高薪資的勞工、獲得資本報酬的儲蓄者，以及買到更豐富商品的消費者。',
      '這「不是」免費午餐：社會為了換取未來的更高消費與產出，必須在「當下」減少消費、放棄眼前的享受（原理 1：跨期權衡取捨）。'
    ]
  },
  {
    id: 'p12',
    number: 12,
    title: '美國獨立戰爭與「通貨膨脹稅（Inflation Tax）」',
    prompt: '美國獨立戰爭期間，殖民地政府稅收不足，改以大量印鈔支應軍費。這種做法常被稱為「通貨膨脹稅」。當政府大量印鈔時，究竟是誰被「課稅」了？為什麼？',
    solution: [
      '被課稅的是所有「持有貨幣（現金）」的人。',
      '依據原理 9，政府過度印鈔會引發通貨膨脹，使每一單位紙幣的實質購買力縮水。',
      '政府印新鈔買走實體資源，而原本持有舊鈔的民眾手上的錢變薄了，效果就如同政府對現金持有者課了一筆隱形稅。'
    ]
  }
]

const openProblems = ref<Record<string, boolean>>({ p4: false })
function toggleProblem(id: string) {
  openProblems.value[id] = !openProblems.value[id]
}
</script>

<template>
  <section id="sec-assessment" class="scroll-mt-24 space-y-8">
    <!-- Part A: Key Concepts Flashcards -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
        <Layers class="h-4 w-4" />
        <span>Key Concepts · 核心名詞互動字卡（點擊翻面，共 16 個）</span>
      </div>
      <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
        本章 16 大核心經濟學名詞
      </h2>

      <div class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="group relative flex min-h-[132px] flex-col justify-between rounded-xl border p-3.5 text-left transition-all"
          :class="
            flippedCards[card.id]
              ? 'border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/40'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="toggleCard(card.id)"
        >
          <div class="flex w-full items-center justify-end text-[11px] text-slate-400 dark:text-stone-500">
            <span class="text-indigo-600 dark:text-indigo-400 font-sans font-semibold">
              {{ flippedCards[card.id] ? '看名詞' : '看定義' }}
            </span>
          </div>

          <div v-if="!flippedCards[card.id]" class="my-auto py-1.5">
            <div class="text-base font-bold text-slate-900 dark:text-stone-100">{{ card.termZh }}</div>
            <div class="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{{ card.termEn }}</div>
          </div>

          <div v-else class="my-auto py-1 text-xs leading-relaxed text-slate-800 dark:text-stone-200">
            <div class="font-bold text-indigo-900 dark:text-indigo-200 mb-0.5">{{ card.termZh }}</div>
            {{ card.definition }}
          </div>
        </button>
      </div>
    </div>

    <!-- Part B: Quick Check Multiple Choice -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            <Award class="h-4 w-4" />
            <span>Quick Check · 隨堂選擇題</span>
          </div>
          <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
            即時隨堂測驗（共 6 題）
          </h2>
        </div>

        <div class="rounded-xl bg-indigo-50 dark:bg-indigo-950/40 px-3.5 py-2 text-xs font-bold text-indigo-800 dark:text-indigo-300">
          目前得分：{{ correctCount }} / {{ quizQuestions.length }}（已作答 {{ answeredCount }} 題）
        </div>
      </div>

      <div class="mt-6 space-y-5">
        <div
          v-for="q in quizQuestions"
          :key="q.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 sm:p-5"
        >
          <p class="text-sm font-bold text-slate-900 dark:text-stone-100 leading-relaxed">{{ q.question }}</p>

          <div class="mt-3 grid gap-2">
            <button
              v-for="opt in q.options"
              :key="opt.id"
              type="button"
              class="flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-xs sm:text-sm transition-all"
              :class="
                selectedAnswers[q.id] === opt.id
                  ? opt.id === q.correctId
                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 font-semibold text-emerald-900 dark:text-emerald-200'
                    : 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 font-semibold text-rose-900 dark:text-rose-200'
                  : selectedAnswers[q.id] && opt.id === q.correctId
                    ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                    : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/30'
              "
              @click="chooseOption(q.id, opt.id)"
            >
              <span>{{ opt.text }}</span>
              <CheckCircle2
                v-if="selectedAnswers[q.id] && opt.id === q.correctId"
                class="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
              />
              <XCircle
                v-else-if="selectedAnswers[q.id] === opt.id && opt.id !== q.correctId"
                class="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
              />
            </button>
          </div>

          <div
            v-if="selectedAnswers[q.id]"
            class="mt-3 rounded-lg bg-white dark:bg-stone-900 p-3 text-xs leading-relaxed text-slate-700 dark:text-stone-300 border border-stone-200 dark:border-stone-800"
          >
            <strong :class="selectedAnswers[q.id] === q.correctId ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'">
              {{ selectedAnswers[q.id] === q.correctId ? '答對了！' : '再想想看：' }}
            </strong>
            {{ q.explanation }}
          </div>
        </div>
      </div>
    </div>

    <!-- Part C: Problems and Applications -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
        Problems and Applications · 應用練習
      </div>
      <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
        精選習題與應用解析
      </h2>
      <p class="mt-1 text-sm text-slate-600 dark:text-stone-400">
        先試著運用本章十大原理自己思考答案，再展開步驟解析核對！
      </p>

      <div class="mt-5 space-y-3">
        <div
          v-for="(prob, pIdx) in problems"
          :key="prob.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 overflow-hidden"
        >
          <button
            type="button"
            class="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-stone-100/60 dark:hover:bg-stone-800/60 transition-colors"
            @click="toggleProblem(prob.id)"
          >
            <div class="flex items-center gap-2.5">
              <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-indigo-100 dark:bg-indigo-950/60 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                Q{{ pIdx + 1 }}
              </span>
              <span class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ prob.title }}</span>
            </div>
            <ChevronUp v-if="openProblems[prob.id]" class="h-4 w-4 text-slate-500 dark:text-stone-400" />
            <ChevronDown v-else class="h-4 w-4 text-slate-500 dark:text-stone-400" />
          </button>

          <div class="px-4 pb-4 text-xs sm:text-sm text-slate-700 dark:text-stone-300">
            <p class="leading-relaxed">{{ prob.prompt }}</p>
            <div
              v-if="openProblems[prob.id]"
              class="mt-3 rounded-lg border border-indigo-100 dark:border-indigo-900/60 bg-white dark:bg-stone-900 p-3.5 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-stone-300"
            >
              <div class="font-bold text-indigo-700 dark:text-indigo-300 mb-1">解題步驟：</div>
              <p v-for="(step, idx) in prob.solution" :key="idx">• {{ step }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
