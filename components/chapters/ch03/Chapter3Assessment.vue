<script setup lang="ts">
import { Award, CheckCircle2, ChevronDown, ChevronUp, Layers, RotateCcw, XCircle } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch03')

// 1. Key Concepts Flashcards
interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
}

const flashcards: Flashcard[] = [
  {
    id: 'abs',
    termEn: 'Absolute Advantage',
    termZh: '絕對利益',
    definition: '使用比其他生產者「更少的投入（如時間、人力）」來生產某項商品的能力。'
  },
  {
    id: 'oc',
    termEn: 'Opportunity Cost',
    termZh: '機會成本',
    definition: '為了獲得某項東西所必須放棄的其他東西（貿易分析中用來衡量兩商品間的取捨）。'
  },
  {
    id: 'comp',
    termEn: 'Comparative Advantage',
    termZh: '比較利益',
    definition: '以比其他生產者「更低的機會成本」來生產某項商品的能力；是專業分工與貿易利得的真正基礎。'
  },
  {
    id: 'imp',
    termEn: 'Imports',
    termZh: '進口',
    definition: '在國外生產、並在國內銷售的商品與服務。'
  },
  {
    id: 'exp',
    termEn: 'Exports',
    termZh: '出口',
    definition: '在國內生產、並在國外銷售的商品與服務。'
  }
]

const flippedCards = ref<Record<string, boolean>>({})
function toggleCard(id: string) {
  flippedCards.value[id] = !flippedCards.value[id]
}

// 2. Quick Check Multiple Choice (pp. 59-60)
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
    question: '1. 在 1 小時內，David 可以洗 2 輛車或割 1 塊草坪；Ron 可以洗 3 輛車或割 1 塊草坪。誰在洗車上有絕對利益？誰在割草上有絕對利益？',
    options: [
      { id: 'a', text: 'a. David 在洗車，Ron 在割草。' },
      { id: 'b', text: 'b. Ron 在洗車，David 在割草。' },
      { id: 'c', text: 'c. David 在洗車，兩人在割草上平手。' },
      { id: 'd', text: 'd. Ron 在洗車，兩人在割草上平手。' }
    ],
    correctId: 'd',
    explanation: '相同時間（1 小時）內，Ron 洗 3 輛車 > David 的 2 輛車，故 Ron 有洗車絕對利益；兩人割草都是 1 塊，故無人具有割草的絕對利益。'
  },
  {
    id: 'q2',
    question: '2. 承上題（David: 2車或1草坪；Ron: 3車或1草坪）。誰在洗車上有比較利益？誰在割草上有比較利益？',
    options: [
      { id: 'a', text: 'a. David 在洗車，Ron 在割草。' },
      { id: 'b', text: 'b. Ron 在洗車，David 在割草。' },
      { id: 'c', text: 'c. David 在洗車，無人有割草比較利益。' },
      { id: 'd', text: 'd. Ron 在洗車，無人有割草比較利益。' }
    ],
    correctId: 'b',
    explanation: '洗 1 輛車的機會成本：Ron 為 1/3 塊草坪 < David 的 1/2 塊草坪（Ron 有洗車比較利益）。割 1 塊草坪的機會成本：David 為 2 輛車 < Ron 的 3 輛車（David 有割草比較利益）。'
  },
  {
    id: 'q3',
    question: '3. 當兩個人有效率地生產，並依據比較利益進行互利貿易時：',
    options: [
      { id: 'a', text: 'a. 兩人的消費點都會落在各自 PPF 的外部（outside）。' },
      { id: 'b', text: 'b. 兩人的消費點都會落在各自 PPF 的內部（inside）。' },
      { id: 'c', text: 'c. 一人落在 PPF 內部，另一人落在 PPF 外部。' },
      { id: 'd', text: 'd. 每個人都剛好消費在自己的 PPF 線上。' }
    ],
    correctId: 'a',
    explanation: '如同前面貿易模擬中的 A* 與 B*，互利貿易讓雙方的消費組合都突破了原本自給自足的 PPF 限制。'
  },
  {
    id: 'q4',
    question: '4. 一個國家通常會「進口」哪些商品？',
    options: [
      { id: 'a', text: 'a. 本國具有絕對利益的商品。' },
      { id: 'b', text: 'b. 本國具有比較利益的商品。' },
      { id: 'c', text: 'c. 其他國家具有絕對利益的商品。' },
      { id: 'd', text: 'd. 其他國家具有比較利益的商品。' }
    ],
    correctId: 'd',
    explanation: '國際貿易由比較利益決定：本國應出口自己具比較利益的商品，並進口外國具比較利益的商品。'
  },
  {
    id: 'q5',
    question: '5. 假設美國造 1 架飛機需 10,000 小時、做 1 件襯衫需 2 小時；中國造 1 架飛機需 40,000 小時、做 1 件襯衫需 4 小時。兩國會如何貿易？',
    options: [
      { id: 'a', text: 'a. 中國出口飛機，美國出口襯衫。' },
      { id: 'b', text: 'b. 中國出口襯衫，美國出口飛機。' },
      { id: 'c', text: 'c. 兩國都出口襯衫。' },
      { id: 'd', text: 'd. 此情況下沒有貿易利得。' }
    ],
    correctId: 'b',
    explanation: '美國造 1 架飛機的機會成本 = 10,000 / 2 = 5,000 件襯衫；中國造 1 架飛機的機會成本 = 40,000 / 4 = 10,000 件襯衫。美國飛機機會成本較低，故美國出口飛機、中國出口襯衫。'
  },
  {
    id: 'q6',
    question: '6. Mark 煮晚餐需 30 分鐘、洗衣服需 20 分鐘；他的室友做每件事都只要一半時間（15 分鐘與 10 分鐘）。兩人應如何分工？',
    options: [
      { id: 'a', text: 'a. Mark 應多煮晚餐（依比較利益）。' },
      { id: 'b', text: 'b. Mark 應多洗衣服（依比較利益）。' },
      { id: 'c', text: 'c. Mark 應多洗衣服（依絕對利益）。' },
      { id: 'd', text: 'd. 此情況下沒有貿易（分工）利得。' }
    ],
    correctId: 'd',
    explanation: 'Mark 煮飯的機會成本 = 30/20 = 1.5 次洗衣；室友煮飯的機會成本 = 15/10 = 1.5 次洗衣。兩人的機會成本完全相同，因此沒有比較利益差異，無法透過分工產生貿易利得。'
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

// 3. Selected Problems & Applications (pp. 60-61)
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
    title: 'Maria 的讀書時間分配（經濟學 vs 社會學）',
    prompt: 'Maria 每小時可讀 20 頁經濟學或 50 頁社會學，每天讀書 5 小時。請問她讀 100 頁社會學的機會成本是多少？',
    solution: [
      '5 小時全讀經濟學 = 100 頁；全讀社會學 = 250 頁（PPF 為連接 (0, 100) 與 (250, 0) 的直線）。',
      '讀 100 頁社會學需要 100 / 50 = 2 小時。',
      '在這 2 小時內她原本可以讀 2 × 20 = 40 頁經濟學，因此機會成本為 40 頁經濟學。'
    ]
  },
  {
    id: 'p3',
    number: 2,
    title: '室友 Pat 與 Kris（披薩 vs 根汁汽水）',
    prompt: 'Pat 釀 1 加侖汽水需 4 小時、做 1 個披薩需 2 小時；Kris 釀 1 加侖汽水需 6 小時、做 1 個披薩需 4 小時。誰該賣披薩換汽水？披薩的雙贏價格區間（以加侖汽水計）為何？',
    solution: [
      'Pat 做 1 個披薩的機會成本 = 2/4 = 1/2 加侖汽水；Kris 做 1 個披薩的機會成本 = 4/6 = 2/3 加侖汽水。',
      'Pat 在披薩上有絕對利益（2h < 4h）且有比較利益（1/2 < 2/3），故 Pat 應賣出披薩換取 Kris 的汽水。',
      '雙贏價格區間：1 個披薩的價格必須嚴格介於 1/2 加侖（最低價）與 2/3 加侖（最高價）汽水之間。'
    ]
  },
  {
    id: 'p7',
    number: 3,
    title: '德國與法國的參數挑戰題（汽車 vs 紅酒）',
    prompt: '德國工人造 1 輛車需 400 小時、產 1 箱酒需 2 小時；法國工人造 1 輛車需 600 小時、產 1 箱酒需 X 小時。(a) X 為何值時有貿易利得？(b) X 為何值時德國會出口汽車並進口紅酒？',
    solution: [
      '德國造 1 輛車的機會成本 = 400 / 2 = 200 箱酒；法國造 1 輛車的機會成本 = 600 / X 箱酒。',
      '(a) 只要兩國機會成本不同就有貿易利得：600 / X ≠ 200 ⇒ X ≠ 3（且 X > 0）。',
      '(b) 德國要出口汽車，德國造車機會成本必須小於法國：200 < 600 / X ⇒ X < 3（即 0 < X < 3）。'
    ]
  },
  {
    id: 'p9',
    number: 4,
    title: '是非題觀念辨析（True or False）',
    prompt: '判斷下列五句陳述對錯：(a) 一國在所有商品都有絕對利益仍能從貿易獲利 (b) 極具天賦的人在所有事上都有比較利益 (c) 對一方有利的貿易必定對另一方不利 (d) 對一方有利的貿易必定對另一方有利 (e) 對國家整體有利的貿易必定對國內每個人都有利。',
    solution: [
      '(a) True（對）：貿易利得取決於比較利益，只要機會成本不同就能獲利。',
      '(b) False（錯）：機會成本互為倒數，沒有人能在所有商品上同時擁有比較利益。',
      '(c) False（錯）：自願貿易可以是雙贏的（如 Frank 與 Rose）。',
      '(d) False（錯）：若交易價格超出某一方的機會成本，該方反而會虧損（所以自願市場中該方不會同意交易）。',
      '(e) False（錯）：國際貿易能擴大國家整體福祉，但國內面臨進口競爭產業的勞工可能受損。'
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
        <span>Key Concepts · 核心名詞互動字卡（點擊翻面）</span>
      </div>
      <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
        本章 5 大核心經濟學名詞
      </h2>

      <div class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="group relative flex min-h-[140px] flex-col justify-between rounded-xl border p-4 text-left transition-all"
          :class="
            flippedCards[card.id]
              ? 'border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/40'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="toggleCard(card.id)"
        >
          <div class="flex w-full items-center justify-between text-[11px] font-mono text-slate-400 dark:text-stone-500">
            <span class="font-sans">核心名詞</span>
            <span class="text-indigo-600 dark:text-indigo-400 font-sans font-semibold">
              {{ flippedCards[card.id] ? '點擊看名詞' : '點擊看定義' }}
            </span>
          </div>

          <div v-if="!flippedCards[card.id]" class="my-auto py-2">
            <div class="text-lg font-bold text-slate-900 dark:text-stone-100">{{ card.termZh }}</div>
            <div class="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{{ card.termEn }}</div>
          </div>

          <div v-else class="my-auto py-2 text-xs sm:text-sm leading-relaxed text-slate-800 dark:text-stone-200">
            <div class="font-bold text-indigo-900 dark:text-indigo-200 mb-1">{{ card.termZh }} ({{ card.termEn }})</div>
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
            即時隨堂測驗（共 6 題）
          </h2>
        </div>

        <div class="flex items-center gap-3">
          <div class="rounded-xl bg-indigo-50 dark:bg-indigo-950/40 px-3.5 py-2 text-xs font-bold text-indigo-800 dark:text-indigo-300">
            目前得分：{{ correctCount }} / {{ quizQuestions.length }}（已作答 {{ answeredCount }} 題）
          </div>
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
        進階練習 · 計算與應用題
      </div>
      <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
        精選習題與應用解析
      </h2>
      <p class="mt-1 text-sm text-slate-600 dark:text-stone-400">
        先試著自己動筆算算看，再展開步驟解析核對答案！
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
                Q{{ prob.number }}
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
