<script setup lang="ts">
import { Award, CheckCircle2, ChevronDown, ChevronUp, Layers, XCircle } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch02')

// 1. Key Concepts Flashcards (p. 34)
interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
}

const flashcards: Flashcard[] = [
  {
    id: 'cfd',
    termEn: 'Circular-Flow Diagram',
    termZh: '循環流程圖',
    definition: '一種視覺化的經濟模型，用來展示貨幣與商品／要素如何透過市場在家戶與廠商之間循環流動。'
  },
  {
    id: 'ppf',
    termEn: 'Production Possibilities Frontier',
    termZh: '生產可能邊界',
    definition: '顯示在既定的生產要素與生產技術下，經濟體所能生產的各種產出組合的圖形。'
  },
  {
    id: 'micro',
    termEn: 'Microeconomics',
    termZh: '個體經濟學',
    definition: '研究家戶與廠商如何做決策，以及他們如何在特定市場中互動的經濟學分支。'
  },
  {
    id: 'macro',
    termEn: 'Macroeconomics',
    termZh: '總體經濟學',
    definition: '研究整體經濟現象的經濟學分支，包含通貨膨脹、失業率與經濟成長。'
  },
  {
    id: 'positive',
    termEn: 'Positive Statements',
    termZh: '實證陳述',
    definition: '試圖描述「世界實際上是什麼樣子」的主張，原則上可透過檢驗數據證據來證實或反駁。'
  },
  {
    id: 'normative',
    termEn: 'Normative Statements',
    termZh: '規範陳述',
    definition: '試圖主張「世界應該是什麼樣子」的處方性陳述，涉及價值判斷與倫理觀點，無法單靠數據決定。'
  }
]

const flippedCards = ref<Record<string, boolean>>({})
function toggleCard(id: string) {
  flippedCards.value[id] = !flippedCards.value[id]
}

// 2. Quick Check Multiple Choice (p. 35 — all 6 textbook questions)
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
    question: '1. 經濟模型（An economic model）是指：',
    options: [
      { id: 'a', text: 'a. 一台複製經濟體運作的機械裝置。' },
      { id: 'b', text: 'b. 對經濟體完全詳盡、寫實的描述。' },
      { id: 'c', text: 'c. 對經濟體某個層面的簡化呈現（simplified representation）。' },
      { id: 'd', text: 'd. 一套能精準預測經濟未來的電腦程式。' }
    ],
    correctId: 'c',
    explanation: '如同生物課的塑膠人體模型，所有經濟模型都刻意省略次要細節、簡化現實，以聚焦在最重要的核心機制上。'
  },
  {
    id: 'q2',
    question: '2. 循環流程圖（Circular-Flow Diagram）顯示，在「生產要素市場」中：',
    options: [
      { id: 'a', text: 'a. 家戶是賣方，廠商是買方。' },
      { id: 'b', text: 'b. 家戶是買方，廠商是賣方。' },
      { id: 'c', text: 'c. 家戶與廠商雙方都是買方。' },
      { id: 'd', text: 'd. 家戶與廠商雙方都是賣方。' }
    ],
    correctId: 'a',
    explanation: '家戶擁有勞動、土地與資本，在生產要素市場將這些要素「賣」給廠商；廠商則是要素市場的「買」方。'
  },
  {
    id: 'q3',
    question: '3. 落在生產可能邊界（PPF）內部（inside）的點代表：',
    options: [
      { id: 'a', text: 'a. 有效率，但不可行。' },
      { id: 'b', text: 'b. 可行，但無效率。' },
      { id: 'c', text: 'c. 既有效率又可行。' },
      { id: 'd', text: 'd. 既無效率又不可行。' }
    ],
    correctId: 'b',
    explanation: '如同前面 PPF 圖上的點 D，落在 PPF 內部代表現有資源可以達成（可行），但尚未充分利用資源（無效率）。'
  },
  {
    id: 'q4',
    question: '4. 某經濟體只生產熱狗與漢堡。若一項醫學發現指出熱狗對健康有驚人益處而改變消費者偏好，這將會：',
    options: [
      { id: 'a', text: 'a. 使生產可能邊界向外擴張。' },
      { id: 'b', text: 'b. 使生產可能邊界向內收縮。' },
      { id: 'c', text: 'c. 使經濟體「沿著」原本的生產可能邊界移動。' },
      { id: 'd', text: 'd. 使經濟體移動到生產可能邊界內部。' }
    ],
    correctId: 'c',
    explanation: '消費者偏好改變並未增加生產要素或改進生產技術，因此 PPF 本身不會移動，經濟體只是沿著既有 PPF 移往生產更多熱狗、較少漢堡的組合點。'
  },
  {
    id: 'q5',
    question: '5. 下列主題皆屬於「個體經濟學（Microeconomics）」的研究範疇，何者「除外」？',
    options: [
      { id: 'a', text: 'a. 香菸稅對青少年吸菸行為的影響。' },
      { id: 'b', text: 'b. 微軟市場力量在軟體定價中的角色。' },
      { id: 'c', text: 'c. 反貧窮計畫在減少無家可歸人數上的成效。' },
      { id: 'd', text: 'd. 政府預算赤字對全國經濟成長的影響。' }
    ],
    correctId: 'd',
    explanation: '政府預算赤字與整體經濟成長屬於整個國家的總體現象，因此 (d) 屬於總體經濟學（Macroeconomics）。'
  },
  {
    id: 'q6',
    question: '6. 下列何者是「實證陳述（Positive Statement）」而非規範陳述？',
    options: [
      { id: 'a', text: 'a. X 法案將會減少國民所得。' },
      { id: 'b', text: 'b. X 法案是一項很好的立法。' },
      { id: 'c', text: 'c. 國會應當通過 X 法案。' },
      { id: 'd', text: 'd. 總統應該否決 X 法案。' }
    ],
    correctId: 'a',
    explanation: '(a) 描述 X 法案對國民所得的客觀影響，可用理論與數據檢驗；(b)(c)(d) 皆包含「好／應當／應該」等價值判斷，屬於規範陳述。'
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

// 3. Selected Problems and Applications (pp. 35–36)
interface ProblemItem {
  id: string
  number: number
  title: string
  prompt: string
  solution: string[]
}

const problems: ProblemItem[] = [
  {
    id: 'p2',
    number: 1,
    title: '槍砲與奶油 PPF：鷹派與鴿派誰的「和平紅利」較大？',
    prompt:
      '假設社會只生產軍備（「槍砲」）與消費品（「奶油」），且存在鷹派（偏好高軍備）與鴿派（偏好低軍備）。若鄰國裁軍使兩派同時將槍砲產量減少「相同數量」，哪一派獲得的「和平紅利（奶油產量增加量）」較大？',
    solution: [
      '因為資源具有專業化特性（部分資源較適合造武器，部分較適合生產民生用品），槍砲與奶油的 PPF 呈「向外凸出（bowed-out）」形狀。',
      '鷹派位於 PPF 上「槍砲很多、奶油很少」的區段，此處曲線斜率非常陡峭（放棄 1 單位槍砲能換回大量奶油，因為連原本擅長做奶油的資源都被迫去造槍砲了）。',
      '因此當兩派減少相同數量的槍砲時，鷹派釋放回民生部門的資源能創造出遠大於鴿派的奶油增量——鷹派獲得更大的「和平紅利（Peace Dividend）」。'
    ]
  },
  {
    id: 'p3',
    number: 2,
    title: '潔淨環境 vs. 工業產出的 PPF 與綠色發電技術',
    prompt:
      '以 PPF 描繪「潔淨環境」與「工業產出」的權衡。如果工程師研發出排放更少污染物的新型發電技術，PPF 會如何變化？',
    solution: [
      'PPF 的形狀與位置由現有資源與減污／生產技術決定。在技術不變下，想增加工業產出往往須犧牲部分環境品質。',
      '新型低污染發電技術屬於技術進步，會使 PPF 沿著「潔淨環境」軸線（或整體）向外移動，代表在相同工業產出下能擁有更乾淨的環境，甚至同時提升兩者。'
    ]
  },
  {
    id: 'p4',
    number: 3,
    title: 'Larry、Moe 與 Curly 的三人分段 PPF（割草 vs. 洗車）',
    prompt:
      '三人每天各工作 10 小時。每小時產能：Larry 可割 1 草坪或洗 1 車；Moe 可割 1 草坪或洗 2 車；Curly 可割 2 草坪或洗 1 車。計算配置 A（全割草）、B（全洗車）、C（每人各花一半時間）、D（Larry 各半、Moe 只洗車、Curly 只割草）的產出，並找出無效率的配置。',
    solution: [
      'A（全割草）：Larry 10 + Moe 10 + Curly 20 = 40 草坪、0 輛車（有效率）。',
      'B（全洗車）：Larry 10 + Moe 20 + Curly 10 = 0 草坪、40 輛車（有效率）。',
      'C（每人各半）：Larry (5,5) + Moe (5,10) + Curly (10,5) = 20 草坪、20 輛車。',
      'D（專業分工）：Larry (5,5) + Moe (0,20) + Curly (20,0) = 25 草坪、25 輛車（有效率）。',
      '結論：配置 C (20, 20) 是「無效率」的！因為在總工時不變下，改採配置 D (25, 25) 能同時割更多草坪並洗更多車；PPF 依序由機會成本最低的 Curly → Larry → Moe 轉向割草，形成向外凸出的折線 (0,40) → (20,30) → (30,20) → (40,0)。'
    ]
  }
]

const openProblems = ref<Record<string, boolean>>({ p2: false })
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
        本章 6 大核心經濟學名詞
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
          <div class="flex w-full items-center justify-end text-[11px] text-slate-400 dark:text-stone-500">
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
            <span>隨堂測驗 · Quick Check</span>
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
        應用練習 · Problems and Applications
      </div>
      <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
        精選習題與應用解析
      </h2>
      <p class="mt-1 text-sm text-slate-600 dark:text-stone-400">
        先試著自己畫圖或計算看看，再展開逐步解析核對答案！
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
