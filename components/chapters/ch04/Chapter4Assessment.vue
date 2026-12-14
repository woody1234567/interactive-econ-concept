<script setup lang="ts">
import { Award, CheckCircle2, ChevronDown, ChevronUp, Layers, XCircle } from 'lucide-vue-next'
import { BASKETBALL_TICKET_SCHEDULE, PIZZA_SCHEDULE } from '~/utils/ch04Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch04')

// 1. Key Concepts Flashcards (20 core terms)
interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
}

const flashcards: Flashcard[] = [
  { id: 'market', termEn: 'Market', termZh: '市場', definition: '特定商品或服務的一群買家與賣家。' },
  { id: 'comp-mkt', termEn: 'Competitive Market', termZh: '競爭市場', definition: '擁有眾多買家與賣家，使單一參與者對市價影響微乎其微的市場。' },
  { id: 'qd', termEn: 'Quantity Demanded', termZh: '需求量', definition: '在特定價格下，買家願意且有能力購買的商品數量。' },
  { id: 'law-d', termEn: 'Law of Demand', termZh: '需求法則', definition: '其他條件不變下，商品價格上升時，其需求量下降。' },
  { id: 'd-sched', termEn: 'Demand Schedule', termZh: '需求表', definition: '顯示商品價格與需求量之間對應關係的表格。' },
  { id: 'd-curve', termEn: 'Demand Curve', termZh: '需求曲線', definition: '描繪商品價格與需求量之間關係的圖形（通常負斜率向下）。' },
  { id: 'normal', termEn: 'Normal Good', termZh: '正常財', definition: '其他條件不變下，所得增加會導致需求增加的商品。' },
  { id: 'inferior', termEn: 'Inferior Good', termZh: '劣等財', definition: '其他條件不變下，所得增加會導致需求減少的商品（如公車搭乘）。' },
  { id: 'substitutes', termEn: 'Substitutes', termZh: '替代品', definition: '當其中一種商品價格上升，會導致另一種商品需求增加的兩項商品（如優格與冰淇淋）。' },
  { id: 'complements', termEn: 'Complements', termZh: '互補品', definition: '當其中一種商品價格上升，會導致另一種商品需求減少的兩項商品（如汽車與汽油）。' },
  { id: 'qs', termEn: 'Quantity Supplied', termZh: '供給量', definition: '在特定價格下，賣家願意且有能力出售的商品數量。' },
  { id: 'law-s', termEn: 'Law of Supply', termZh: '供給法則', definition: '其他條件不變下，商品價格上升時，其供給量隨之上升。' },
  { id: 's-sched', termEn: 'Supply Schedule', termZh: '供給表', definition: '顯示商品價格與供給量之間對應關係的表格。' },
  { id: 's-curve', termEn: 'Supply Curve', termZh: '供給曲線', definition: '描繪商品價格與供給量之間關係的圖形（通常正斜率向上）。' },
  { id: 'eq', termEn: 'Equilibrium', termZh: '市場均衡', definition: '市場價格達到使供給量等於需求量的狀態。' },
  { id: 'eq-p', termEn: 'Equilibrium Price', termZh: '均衡價格', definition: '使市場供給量與需求量相等的價格（又稱市場結清價格）。' },
  { id: 'eq-q', termEn: 'Equilibrium Quantity', termZh: '均衡數量', definition: '在均衡價格下的供給量與需求量。' },
  { id: 'surplus', termEn: 'Surplus', termZh: '剩餘（超額供給）', definition: '供給量大於需求量的狀態，通常產生降價壓力。' },
  { id: 'shortage', termEn: 'Shortage', termZh: '短缺（超額需求）', definition: '需求量大於供給量的狀態，通常產生漲價壓力。' },
  { id: 'law-sd', termEn: 'Law of Supply and Demand', termZh: '供需法則', definition: '任何商品的價格都會自動調整，以使該商品的供給量與需求量達成平衡。' }
]

const flippedCards = ref<Record<string, boolean>>({})
function toggleCard(id: string) {
  flippedCards.value[id] = !flippedCards.value[id]
}

// 2. Quick Check Multiple Choice (all 6 questions on p. 86)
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
    question: '1. 下列哪一項變動「不會」使漢堡的需求曲線整條移動？',
    options: [
      { id: 'a', text: 'a. 熱狗的價格變動' },
      { id: 'b', text: 'b. 漢堡本身的價格變動' },
      { id: 'c', text: 'c. 漢堡麵包的價格變動' },
      { id: 'd', text: 'd. 漢堡消費者的所得變動' }
    ],
    correctId: 'b',
    explanation: '漢堡本身的價格位在縱軸上，只會引起「沿著原需求曲線移動（需求量變動）」，而不會使整條需求曲線移動。熱狗（替代品）、漢堡麵包（互補品）與所得都會移動需求曲線。'
  },
  {
    id: 'q2',
    question: '2. ________ 的增加會引起沿著既有需求曲線的移動，這被稱為 ________ 的變動。',
    options: [
      { id: 'a', text: 'a. 供給（supply）；需求（demand）' },
      { id: 'b', text: 'b. 供給（supply）；需求量（quantity demanded）' },
      { id: 'c', text: 'c. 需求（demand）；供給（supply）' },
      { id: 'd', text: 'd. 需求（demand）；供給量（quantity supplied）' }
    ],
    correctId: 'b',
    explanation: '供給曲線右移會使均衡價格下降，進而使消費者「沿著固定的需求曲線」向右下方移動，也就是需求量（quantity demanded）增加。'
  },
  {
    id: 'q3',
    question: '3. 電影票與 DVD 互為替代品（Substitutes）。若 DVD 價格上漲，電影票市場會發生什麼事？',
    options: [
      { id: 'a', text: 'a. 供給曲線向左移動' },
      { id: 'b', text: 'b. 供給曲線向右移動' },
      { id: 'c', text: 'c. 需求曲線向左移動' },
      { id: 'd', text: 'd. 需求曲線向右移動' }
    ],
    correctId: 'd',
    explanation: 'DVD 變貴後，消費者會減少租購 DVD、轉而進電影院看電影，因此電影票的需求曲線向右移動（需求增加）。'
  },
  {
    id: 'q4',
    question: '4. 發現大型新原油儲藏會使汽油的 ________ 曲線移動，並導致均衡價格 ________。',
    options: [
      { id: 'a', text: 'a. 供給（supply）；上升（higher）' },
      { id: 'b', text: 'b. 供給（supply）；下降（lower）' },
      { id: 'c', text: 'c. 需求（demand）；上升（higher）' },
      { id: 'd', text: 'd. 需求（demand）；下降（lower）' }
    ],
    correctId: 'b',
    explanation: '原油是煉製汽油的關鍵投入要素。新原油儲藏降低原料成本，使汽油供給曲線向右移動，導致汽油均衡價格下降、成交量上升。'
  },
  {
    id: 'q5',
    question: '5. 若經濟陷入衰退且消費者所得下降，劣等財（Inferior Goods）的市場會發生什麼變化？',
    options: [
      { id: 'a', text: 'a. 均衡價格與數量雙雙上升' },
      { id: 'b', text: 'b. 均衡價格與數量雙雙下降' },
      { id: 'c', text: 'c. 均衡價格上升、數量下降' },
      { id: 'd', text: 'd. 均衡價格下降、數量上升' }
    ],
    correctId: 'a',
    explanation: '所得下降會使劣等財的需求增加（需求曲線右移），在供給不變下，均衡價格與均衡數量皆會上升。'
  },
  {
    id: 'q6',
    question: '6. 下列哪一項事件可能導致果醬（Jelly）的均衡價格「上升」，同時均衡數量「下降」？',
    options: [
      { id: 'a', text: 'a. 互補品花生醬的價格上升' },
      { id: 'b', text: 'b. 替代品棉花糖醬（Marshmallow Fluff）的價格上升' },
      { id: 'c', text: 'c. 果醬原料「葡萄」的價格上升' },
      { id: 'd', text: 'd. 消費者所得上升（假設果醬為正常財）' }
    ],
    correctId: 'c',
    explanation: '價格上升且數量下降，是「供給曲線左移（供給減少）」的特徵。葡萄是果醬的投入原料，葡萄漲價會使果醬供給左移。'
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

// 3. Selected Problems and Applications (pp. 87-88)
interface ProblemItem {
  id: string
  number: number
  title: string
  prompt: string
  solution: string[]
}

const problems: ProblemItem[] = [
  {
    id: 'p1',
    number: 1,
    title: '開場三大真實事件的供需分析',
    prompt: '請用供需模型解釋：(a) 佛羅里達寒流使柳橙汁漲價；(b) 新英格蘭夏天轉暖使加勒比海飯店降價；(c) 中東戰爭使美國汽油漲價、二手凱迪拉克降價。',
    solution: [
      '(a) 寒流凍壞柳橙收成 → 柳橙汁原料減少 → 供給曲線左移 → 均衡價格上升、均衡數量減少。',
      '(b) 北方氣溫轉暖 → 避寒旅遊意願下降 → 加勒比海飯店需求曲線左移 → 房價與入住量皆下跌。',
      '(c) 中東戰爭減少原油供給 → 汽油供給曲線左移 → 汽油漲價；汽油與耗油大型車（凱迪拉克）為互補品 → 二手凱迪拉克需求曲線左移 → 車價下跌。'
    ]
  },
  {
    id: 'p3',
    number: 2,
    title: '廂型車（Minivans）市場的五種衝擊',
    prompt: '判斷下列事件對廂型車市場的影響：(a) 家庭決定多生小孩；(b) 鋼鐵工人罷工推高鋼價；(c) 工程師發明新型自動化產線；(d) 休旅車（SUV）價格上漲；(e) 股市崩盤使民眾財富縮水。',
    solution: [
      '(a) 偏好與家庭結構改變 → 需求右移 → P 上升、Q 上升。',
      '(b) 鋼鐵為投入原料，成本上升 → 供給左移 → P 上升、Q 下降。',
      '(c) 生產技術進步降低成本 → 供給右移 → P 下降、Q 上升。',
      '(d) SUV 為替代品，替代品漲價 → 廂型車需求右移 → P 上升、Q 上升。',
      '(e) 財富減少（廂型車為正常財）→ 需求左移 → P 下降、Q 下降。'
    ]
  },
  {
    id: 'p8',
    number: 3,
    title: '披薩市場的供需表與均衡求解',
    prompt: `給定披薩供需表（價格 $4–$9，共 ${PIZZA_SCHEDULE.length} 組價量資料）：(a) 市場均衡價格與數量為何？(b) 若實際價格高於均衡價會發生什麼？(c) 若低於均衡價呢？`,
    solution: [
      '(a) 對照供需表，只有在價格 $6 時，需求量（81 個）恰好等於供給量（81 個），故 P* = $6、Q* = 81 個披薩。',
      '(b) 若實際價格 > $6（例如 $7 時 Q_S = 98 > Q_D = 68），市場出現超額供給（剩餘），披薩店賣不完將降價促銷，推動價格往 $6 收斂。',
      '(c) 若實際價格 < $6（例如 $5 時 Q_D = 104 > Q_S = 53），市場出現超額需求（短缺），買家排隊搶購使店家有漲價空間，推動價格往 $6 收斂。'
    ]
  },
  {
    id: 'p9',
    number: 4,
    title: '柳橙市場的雙曲線同時右移',
    prompt: '科學家宣布吃柳橙可降低糖尿病風險，同時農民採用新肥料使柳橙產量大增。請問均衡價格與均衡數量會如何變化？',
    solution: [
      '健康研究改變消費者偏好 → 柳橙需求曲線向右移動（需求增加）。',
      '新肥料屬於技術／生產力提升 → 柳橙供給曲線向右移動（供給增加）。',
      '綜合結果（對照供需變動矩陣）：兩股力量都會推高均衡數量，故「均衡數量必然上升」；但需求增加推高價格、供給增加壓低價格，因此「均衡價格的變動方向不確定（Ambiguous）」，視兩條曲線的相對移動幅度而定。'
    ]
  },
  {
    id: 'p10',
    number: 5,
    title: '貝果（Bagels）與奶油起司（Cream Cheese）的互補推論',
    prompt: '貝果與奶油起司是互補品。(a) 若觀察到奶油起司均衡價格上升、且貝果均衡數量也上升，原因是「麵粉降價」還是「牛奶降價」？(b) 若奶油起司均衡價格上升、但貝果均衡數量下降，原因是「麵粉漲價」還是「牛奶漲價」？',
    solution: [
      '(a) 答案是「麵粉降價」。麵粉是貝果原料，降價使貝果供給右移 → 貝果價格下降、貝果數量上升；貝果變便宜帶動互補品奶油起司需求右移 → 奶油起司價格上升！',
      '(b) 答案是「牛奶漲價」。牛奶是奶油起司原料，漲價使奶油起司供給左移 → 奶油起司價格上升；奶油起司變貴使互補品貝果需求左移 → 貝果均衡數量下降！'
    ]
  },
  {
    id: 'p11',
    number: 6,
    title: '大學籃球票：垂直供給曲線與新生入學衝擊',
    prompt: `大學體育館座位固定為 ${BASKETBALL_TICKET_SCHEDULE[0].supply.toLocaleString()} 張，不論票價為何供給量都固定不變。(a) 此供給曲線有何特別之處？(b) 原本均衡票價與數量為何？(c) 明年擴招 5,000 名新生後，將新舊需求水平加總，新的均衡票價與數量為何？`,
    solution: [
      '(a) 供給曲線是一條「垂直線（Vertical Supply Curve）」固定在 Q = 8,000，因為體育館座位數在短期內無法隨票價增減。',
      '(b) 原本在票價 $8 時，舊生需求量 8,000 張恰好等於供給量 8,000 張，故原均衡為 P* = $8、Q* = 8,000 張。',
      '(c) 加入新生需求水平加總後：票價 $4→14,000、$8→11,000、$12→8,000、$16→5,000、$20→2,000。在票價 $12 時總需求量恰好等於 8,000 張，故新均衡票價上升至 $12，但均衡數量仍維持 8,000 張。'
    ]
  }
]

const openProblems = ref<Record<string, boolean>>({ p1: false })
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
        <span>核心名詞 · 互動複習字卡（點擊翻面）</span>
      </div>
      <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
        本章 {{ flashcards.length }} 大核心經濟學名詞
      </h2>

      <div class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="group relative flex min-h-[126px] flex-col justify-between rounded-xl border p-3.5 text-left transition-all"
          :class="
            flippedCards[card.id]
              ? 'border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/40'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="toggleCard(card.id)"
        >
          <div class="flex w-full items-center justify-end text-[11px]">
            <span class="text-indigo-600 dark:text-indigo-400 font-sans font-semibold">
              {{ flippedCards[card.id] ? '名詞' : '定義' }}
            </span>
          </div>

          <div v-if="!flippedCards[card.id]" class="my-auto py-1">
            <div class="text-base font-bold text-slate-900 dark:text-stone-100">{{ card.termZh }}</div>
            <div class="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">{{ card.termEn }}</div>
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
            <span>隨堂測驗 · 觀念選擇題</span>
          </div>
          <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
            即時隨堂測驗（共 {{ quizQuestions.length }} 題）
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
        延伸練習 · 情境習題與應用解析
      </div>
      <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
        精選習題與應用解析
      </h2>
      <p class="mt-1 text-sm text-slate-600 dark:text-stone-400">
        試著先用「比較靜態三步驟」動手畫圖思考，再展開步驟解析核對答案！
      </p>

      <div class="mt-5 space-y-3">
        <div
          v-for="prob in problems"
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
                {{ prob.number }}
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
