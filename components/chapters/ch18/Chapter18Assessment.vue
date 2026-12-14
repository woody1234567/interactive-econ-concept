<script setup lang="ts">
import { computed, ref } from 'vue'
import { solveSmilingCowRobots, solveEcteniaOrchards, formatCh18Currency } from '~/utils/ch18Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch18')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'factors-of-production',
    termEn: 'Factors of Production',
    termZh: '生產要素',
    definition: '用來生產商品與服務的各種投入，最核心的三大要素為勞動（Labor）、土地（Land）與資本（Capital）。',
    example: '例：軟體公司需要工程師（勞動）、辦公室空間（土地）與電腦伺服器（資本）。'
  },
  {
    id: 'derived-demand',
    termEn: 'Derived Demand',
    termZh: '衍生需求',
    definition: '廠商對生產要素的需求並非來自直接消費，而是「衍生」自它在另一個市場供應最終商品的決策。',
    example: '例：對採果工人的需求，緊密取決於消費者對蘋果的需求與蘋果售價。'
  },
  {
    id: 'production-function',
    termEn: 'Production Function',
    termZh: '生產函數',
    definition: '描述生產過程中「投入要素數量」與「最終產出數量」之間技術關係的函數。',
    example: '例：固定果園面積與梯子數量時，1 至 5 位採果工分別可採收 100、180、240、280、300 蒲式耳蘋果。'
  },
  {
    id: 'mpl',
    termEn: 'Marginal Product of Labor (MPL)',
    termZh: '勞動邊際產量',
    definition: '每多投入一單位勞動（例如多僱用一位工人）所帶來的額外總產出增量（ΔQ / ΔL）。',
    example: '例：工人從 1 人增至 2 人，產量從 100 升至 180 蒲式耳，第 2 位工人的 MPL 為 80 蒲式耳。'
  },
  {
    id: 'diminishing-mp',
    termEn: 'Diminishing Marginal Product',
    termZh: '邊際產量遞減',
    definition: '在其他投入固定不變下，隨著某一要素投入量增加，每多一單位投入所帶來的邊際產量會逐漸減少的性質。',
    example: '例：果園人手越多，新工人得爬更高梯找果子，因此生產函數曲線越往右越平緩。'
  },
  {
    id: 'vmpl',
    termEn: 'Value of the Marginal Product (VMP)',
    termZh: '邊際產量價值',
    definition: '某要素的邊際產量乘以最終產出的市場價格（P × MP），代表多僱用一單位要素帶來的額外收益。',
    example: '例：蘋果每蒲式耳 $10、第 2 位工人 MPL 為 80 蒲式耳，其 VMPL 即為 $800。'
  },
  {
    id: 'capital',
    termEn: 'Capital',
    termZh: '資本',
    definition: '過去生產出來、用於當下生產新商品與服務的設備、機器與建築物存量（並非指單純的現金鈔票）。',
    example: '例：果園的採果梯、運貨卡車、冷藏倉庫，甚至已種植完成的蘋果樹都屬於資本。'
  },
  {
    id: 'neoclassical-distribution',
    termEn: 'Neoclassical Theory of Distribution',
    termZh: '新古典分配理論',
    definition: '在競爭市場均衡中，每一種生產要素的報酬（工資、地租、資本租金）由供需決定，且正好等於其邊際產量價值。',
    example: '例：工程師比加油員薪水高，是因為軟體產出的市場價值遠高於加油服務的邊際價值。'
  }
]

const flippedIds = ref<Record<string, boolean>>({})
function toggleCard(id: string) {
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
    id: 'q1',
    question: '1. 在美國國民總所得中，大約有多少比例是以薪資與福利的形式支付給勞工（相對於資本與土地擁有者）？',
    options: [
      { id: 'a', text: '30%' },
      { id: 'b', text: '50%' },
      { id: 'c', text: '70%（約三分之二）' },
      { id: 'd', text: '90%' }
    ],
    correctId: 'c',
    explanation: '現代經濟體中，勞動是最主要的生產要素，勞工以工資與附帶福利形式獲得約三分之二（約 70%）的國民所得，其餘約三分之一歸於土地與資本擁有者。'
  },
  {
    id: 'q2',
    question: '2. 若廠商處於完全競爭市場並追求利潤最大化，其「勞動需求曲線」是由什麼決定的？',
    options: [
      { id: 'a', text: '勞工休閒時間的機會成本' },
      { id: 'b', text: '勞動邊際產量價值（VMPL）' },
      { id: 'c', text: '所得效果與替代效果的抵銷' },
      { id: 'd', text: '資本的邊際產量價值（VMPK）' }
    ],
    correctId: 'b',
    explanation: '競爭且追求利潤最大化的廠商會持續僱用勞工，直到 VMPL = W 為止；因此在任何工資水準下，廠商的需求量都落在 VMPL 曲線上。'
  },
  {
    id: 'q3',
    question: '3. 一家完全競爭的烘焙坊以每個 $20 販售蛋糕，並以每小時 $10 僱用員工。為了利潤最大化，它應該僱用到最後一位員工的勞動邊際產量（MPL）為多少？',
    options: [
      { id: 'a', text: '每小時 1/2 個蛋糕' },
      { id: 'b', text: '每小時 2 個蛋糕' },
      { id: 'c', text: '每小時 10 個蛋糕' },
      { id: 'd', text: '每小時 15 個蛋糕' }
    ],
    correctId: 'a',
    explanation: '利潤最大化條件為 P × MPL = W。代入 $20 × MPL = $10，解得 MPL = 10 / 20 = 1/2 個蛋糕／小時。'
  },
  {
    id: 'q4',
    question: '4. 一項能提高勞動邊際產量（MPL）的技術進步，會使勞動 ______ 曲線向 ______ 移動。',
    options: [
      { id: 'a', text: '需求；左' },
      { id: 'b', text: '需求；右' },
      { id: 'c', text: '供給；左' },
      { id: 'd', text: '供給；右' }
    ],
    correctId: 'b',
    explanation: '這屬於「勞動增進型技術進步」：當每位工人的 MPL 提高時，在任意產品價格下 VMPL 皆會上升，使勞動需求曲線向右移動。'
  },
  {
    id: 'q5',
    question: '5. 1973 年前後，美國經濟經歷了顯著的生產力成長 ______，同時伴隨著實質薪資成長 ______。',
    options: [
      { id: 'a', text: '加速；加速' },
      { id: 'b', text: '加速；放緩' },
      { id: 'c', text: '放緩；加速' },
      { id: 'd', text: '放緩；放緩' }
    ],
    correctId: 'd',
    explanation: '1973–1995 年間美國生產力年增率從 2.8% 腰斬至 1.4%，實質工資年增率亦同步由 2.8% 放緩至 1.1%，印證了工資與生產力的緊密連動。'
  },
  {
    id: 'q6',
    question: '6. 一場強烈風暴摧毀了數座工廠，導致資本存量減少。這起事件對生產要素市場會造成什麼影響？',
    options: [
      { id: 'a', text: '工資與資本租金同時上升' },
      { id: 'b', text: '工資與資本租金同時下降' },
      { id: 'c', text: '工資上升，資本租金下降' },
      { id: 'd', text: '工資下降，資本租金上升' }
    ],
    correctId: 'd',
    explanation: '工廠減少使資本供給左移，倖存資本的稀缺性提高、租金上升；但勞工能搭配的廠房與機器變少，導致勞動邊際產量下降、勞動需求左移，工資下跌。'
  }
]

const selectedAnswers = computed(() => progress.value.quizAnswers ?? {})

function selectOption(q: QuizQuestion, optionId: string) {
  const nextAnswers = { ...selectedAnswers.value, [q.id]: optionId }
  const nextCorrect = quizQuestions.filter(item => nextAnswers[item.id] === item.correctId).length
  saveQuizAnswer(q.id, optionId, nextCorrect)
  emit('complete')
}

const correctCount = computed(() =>
  quizQuestions.filter(q => selectedAnswers.value[q.id] === q.correctId).length
)

const answeredCount = computed(() =>
  quizQuestions.filter(q => Boolean(selectedAnswers.value[q.id])).length
)

const dairy = solveSmilingCowRobots(4, 100)
const ecteniaBase = solveEcteniaOrchards(2, 20, 200)
const ecteniaDoubled = solveEcteniaOrchards(4, 20, 200)
const ecteniaHurricane = solveEcteniaOrchards(2, 10, 200)

const problemItems = [
  {
    label: '習題 1 · 「一天一蘋果」健康法案的市場傳導',
    slot: 'p1'
  },
  {
    label: '習題 2 · 微笑乳牛牧場（Smiling Cow Dairy）該租幾台擠奶機器人？',
    slot: 'p2'
  },
  {
    label: '習題 3 · 艾克提尼亞（Ectenia）20 座果園：均衡、漲價與颶風衝擊',
    slot: 'p3'
  },
  {
    label: '習題 4 · 三明治店與鉛筆工廠的邊際產量反推',
    slot: 'p4'
  },
  {
    label: '習題 5 · 強制雇主提供每小時 $3 附帶福利（Fringe Benefits）的勞動市場效應',
    slot: 'p5'
  }
]
</script>

<template>
  <section id="sec-assessment" class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">綜合評量</UBadge>
          <UBadge color="success" variant="soft" size="sm">字卡 · 測驗 · 實戰習題</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          核心概念字卡、隨堂測驗與應用習題
        </h2>
      </div>
      <UBadge v-if="answeredCount > 0" color="success" variant="subtle" size="md" class="self-start sm:self-auto shrink-0">
        測驗答對：{{ correctCount }} / {{ quizQuestions.length }}
      </UBadge>
    </div>

    <!-- 1. Flashcards -->
    <div>
      <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 mb-1">一、核心概念字卡（點擊翻面）</h3>
      <p class="text-xs text-slate-500 dark:text-stone-400 mb-3">先在腦中回想定義，再點擊卡片檢視白話說明與生活實例。</p>
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all cursor-pointer min-w-0"
          :class="flippedIds[card.id]
            ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/35 shadow-sm'
            : 'border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'"
          @click="toggleCard(card.id)"
        >
          <div class="flex items-start justify-between gap-2 mb-1.5">
            <span class="text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
              {{ flippedIds[card.id] ? '概念解析' : '點擊翻看' }}
            </span>
            <UIcon
              :name="flippedIds[card.id] ? 'i-lucide-eye-off' : 'i-lucide-rotate-cw'"
              class="w-3.5 h-3.5 text-slate-400 dark:text-stone-500 shrink-0"
            />
          </div>
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ card.termZh }}</div>
          <div class="text-xs text-slate-500 dark:text-stone-400 mb-2">{{ card.termEn }}</div>

          <div v-if="flippedIds[card.id]" class="space-y-1.5 pt-2 border-t border-indigo-200/70 dark:border-indigo-800/60">
            <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">{{ card.definition }}</p>
            <p class="text-xs text-indigo-700 dark:text-indigo-300 leading-relaxed">{{ card.example }}</p>
          </div>
        </button>
      </div>
    </div>

    <!-- 2. Quick Check Multiple Choice -->
    <div class="pt-4 border-t border-stone-200 dark:border-stone-800">
      <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 mb-1">二、隨堂檢核選擇題</h3>
      <p class="text-xs text-slate-500 dark:text-stone-400 mb-4">點選選項立即查看解析，作答紀錄會自動儲存在瀏覽器中。</p>

      <div class="space-y-4">
        <div
          v-for="q in quizQuestions"
          :key="q.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4"
        >
          <p class="text-xs sm:text-sm font-bold text-slate-900 dark:text-stone-100 mb-3 leading-relaxed">
            {{ q.question }}
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              v-for="opt in q.options"
              :key="opt.id"
              type="button"
              class="text-left rounded-lg border px-3 py-2 text-xs sm:text-sm transition-all cursor-pointer flex items-start gap-2"
              :class="[
                selectedAnswers[q.id] === opt.id
                  ? opt.id === q.correctId
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                    : 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold'
                  : selectedAnswers[q.id] && opt.id === q.correctId
                    ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                    : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
              ]"
              @click="selectOption(q, opt.id)"
            >
              <span class="font-bold uppercase shrink-0">{{ opt.id }}.</span>
              <span>{{ opt.text }}</span>
            </button>
          </div>

          <UAlert
            v-if="selectedAnswers[q.id]"
            class="mt-3"
            :color="selectedAnswers[q.id] === q.correctId ? 'success' : 'error'"
            variant="soft"
            :icon="selectedAnswers[q.id] === q.correctId ? 'i-lucide-check-circle-2' : 'i-lucide-x-circle'"
            :title="selectedAnswers[q.id] === q.correctId ? '答對了！' : `再想一下（正確答案為 ${q.correctId.toUpperCase()}）`"
            :description="q.explanation"
          />
        </div>
      </div>
    </div>

    <!-- 3. Problems and Applications -->
    <div class="pt-4 border-t border-stone-200 dark:border-stone-800">
      <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 mb-1">三、實戰應用習題（點擊展開逐步詳解）</h3>
      <p class="text-xs text-slate-500 dark:text-stone-400 mb-3">所有題目皆完整列出數據與條件，建議先自行推演再核對解答。</p>

      <UAccordion :items="problemItems" type="multiple">
        <template #p1>
          <div class="p-3 text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-2 leading-relaxed">
            <p class="font-medium text-slate-900 dark:text-stone-100">
              題目：假設政府為降低醫療支出，通過一項「每天吃一顆蘋果」的強制法案。這對 (a) 蘋果的需求與均衡價格、(b) 採果工的 MPL 與 VMPL、(c) 採果工的勞動需求與均衡工資各有何影響？
            </p>
            <ol class="list-decimal pl-5 space-y-1.5">
              <li><strong>蘋果市場</strong>：消費者對蘋果的需求曲線大幅右移，使蘋果的<strong>均衡價格與均衡數量同時上升</strong>。</li>
              <li><strong>MPL 與 VMPL</strong>：這項法案沒有改變工人的採果技術或果園設備，因此給定人數下的 <code>MPL</code> 不變；但蘋果售價 <code>P</code> 上升，導致每位工人的 <strong>VMPL = P × MPL 上升</strong>。</li>
              <li><strong>採果工勞動市場</strong>：由於 <code>VMPL</code> 曲線即為勞動需求曲線，採果工的勞動需求向右移動，最終使<strong>均衡工資與均衡就業人數雙雙上升</strong>。</li>
            </ol>
          </div>
        </template>

        <template #p2>
          <div class="p-3 text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-3 leading-relaxed">
            <p class="font-medium text-slate-900 dark:text-stone-100">
              題目：微笑乳牛牧場（Smiling Cow Dairy）能以每加侖 $4 賣出任意數量的牛奶，並能以每天 $100 的租金租用任意台數的擠奶機器人。其每日產量如下表，請問牧場處於何種市場結構？應租用幾台機器人？
            </p>
            <div class="w-full overflow-x-auto rounded-lg border border-stone-200 dark:border-stone-800">
              <table class="w-full text-left text-xs border-collapse">
                <thead>
                  <tr class="bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300 border-b border-stone-200 dark:border-stone-800">
                    <th class="py-2 px-3 whitespace-nowrap">機器人數 K</th>
                    <th class="py-2 px-3 whitespace-nowrap">總產量（加侖）</th>
                    <th class="py-2 px-3 whitespace-nowrap">邊際產量 MP</th>
                    <th class="py-2 px-3 whitespace-nowrap">VMP（$4 × MP）</th>
                    <th class="py-2 px-3 whitespace-nowrap">日租金 R</th>
                    <th class="py-2 px-3 whitespace-nowrap">邊際利潤</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="r in dairy.rows"
                    :key="r.robots"
                    class="border-b border-stone-100 dark:border-stone-800/80 last:border-b-0"
                    :class="r.robots === dairy.optimalRobots ? 'bg-emerald-50/70 dark:bg-emerald-950/35 font-semibold' : 'bg-white dark:bg-stone-900'"
                  >
                    <td class="py-1.5 px-3">{{ r.robots }}</td>
                    <td class="py-1.5 px-3">{{ r.totalGallons }}</td>
                    <td class="py-1.5 px-3">{{ r.mp !== null ? r.mp : '—' }}</td>
                    <td class="py-1.5 px-3">{{ r.vmp !== null ? formatCh18Currency(r.vmp) : '—' }}</td>
                    <td class="py-1.5 px-3">{{ r.robots > 0 ? formatCh18Currency(r.rentalPrice) : '—' }}</td>
                    <td class="py-1.5 px-3">{{ r.marginalProfit !== null ? formatCh18Currency(r.marginalProfit) : '—' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              <strong>詳解</strong>：牧場在牛奶市場與機器人租賃市場都是價格接受者，代表兩者皆為<strong>完全競爭市場</strong>。第 1～3 台機器人皆帶來正邊際利潤，第 4 台 <code>VMP = $100</code> 正好等於日租金 <code>$100</code>，而第 5 台僅帶來 <code>$40</code> 收益卻要付 <code>$100</code> 租金（虧損 <code>$60</code>）。因此最適租賃量為 <strong>{{ dairy.optimalRobots }} 台</strong>（或 3～4 台無差異，依競爭法則租至 <code>VMP = R</code> 即 4 台）。
            </p>
          </div>
        </template>

        <template #p3>
          <div class="p-3 text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-2 leading-relaxed">
            <p class="font-medium text-slate-900 dark:text-stone-100">
              題目：艾克提尼亞（Ectenia）有 20 座完全競爭果園，以世界價格每顆 $2 販售蘋果。每座果園的日產量函數為 <code>Q = 100L − L²</code>，邊際產量為 <code>MPL = 100 − 2L</code>，全國共有 200 位無彈性供給的勞工。試求：(a) 均衡工資與各果園利潤；(b) 若世界蘋果價翻倍至 $4；(c) 若價格回到 $2，但颶風摧毀一半（10 座）果園的結果。
            </p>
            <ul class="list-disc pl-5 space-y-1.5">
              <li>
                <strong>基準均衡（P = $2, 20 座果園）</strong>：由 <code>P × MPL = W</code> 得單廠需求 <code>L = 50 − W/(2P)</code>，市場總需求 <code>L_mkt = 20 × (50 − W/4) = 1000 − 5W</code>。令 <code>L_mkt = 200</code>，解得均衡工資 <strong>{{ formatCh18Currency(ecteniaBase.equilibriumWage) }}/日</strong>、每座果園僱用 <strong>{{ ecteniaBase.workersPerOrchard }} 人</strong>、產量 {{ ecteniaBase.outputPerOrchard }} 顆，每座果園利潤為 <strong>{{ formatCh18Currency(ecteniaBase.profitPerOrchard) }}</strong>；全國勞工總所得 {{ formatCh18Currency(ecteniaBase.totalWorkerIncome) }}、果園總利潤 {{ formatCh18Currency(ecteniaBase.totalOrchardProfit) }}、國民總所得 <strong>{{ formatCh18Currency(ecteniaBase.totalNationalIncome) }}</strong>。
              </li>
              <li>
                <strong>蘋果價格翻倍（P = $4）</strong>：每座果園僱用量不變（仍為 10 人），但工資翻倍至 <strong>{{ formatCh18Currency(ecteniaDoubled.equilibriumWage) }}/日</strong>，每座果園利潤亦翻倍至 <strong>{{ formatCh18Currency(ecteniaDoubled.profitPerOrchard) }}</strong>，國民總所得增至 {{ formatCh18Currency(ecteniaDoubled.totalNationalIncome) }}。
              </li>
              <li>
                <strong>颶風摧毀一半果園（P = $2, 剩 10 座）</strong>：200 位勞工擠進 10 座果園，每座僱用 <strong>{{ ecteniaHurricane.workersPerOrchard }} 人</strong>，<code>MPL</code> 降至 {{ ecteniaHurricane.mplAtEquilibrium }}，工資跌至 <strong>{{ formatCh18Currency(ecteniaHurricane.equilibriumWage) }}/日</strong>；但每座倖存果園利潤竟暴增 4 倍至 <strong>{{ formatCh18Currency(ecteniaHurricane.profitPerOrchard) }}</strong>（土地稀缺性大增）！全國總所得則由 {{ formatCh18Currency(ecteniaBase.totalNationalIncome) }} 縮水至 <strong>{{ formatCh18Currency(ecteniaHurricane.totalNationalIncome) }}</strong>。
              </li>
            </ul>
          </div>
        </template>

        <template #p4>
          <div class="p-3 text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-2 leading-relaxed">
            <p class="font-medium text-slate-900 dark:text-stone-100">
              題目：(A) 叔叔的三明治店僱用 7 位員工，時薪 $6、三明治每個 $3；(B) 鉛筆工廠日薪 $150，利潤最大化時最後一位員工每天邊際產出 30 盒鉛筆。請問兩者的邊際產量或產品價格各為多少？
            </p>
            <ul class="list-disc pl-5 space-y-1.5">
              <li>
                <strong>三明治店</strong>：利潤最大化時最後一位員工的 <code>VMPL = W = $6/小時</code>；又 <code>VMPL = P × MPL ⇒ $6 = $3 × MPL</code>，故其邊際產量為 <strong>每小時 2 個三明治</strong>。
              </li>
              <li>
                <strong>鉛筆工廠</strong>：由 <code>P × MPL = W</code> 代入 <code>P × 30 = $150</code>，反推每盒鉛筆的市場售價為 <strong>$5</strong>。若部分鉛筆工人跳槽至電腦業（鉛筆勞動供給左移），鉛筆業市場工資會上升、鉛筆廠僱用人數減少，留下來員工的 <code>MPL</code> 反而因邊際產量遞減反向運作而<strong>提高</strong>。
              </li>
            </ul>
          </div>
        </template>

        <template #p5>
          <div class="p-3 text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-2 leading-relaxed">
            <p class="font-medium text-slate-900 dark:text-stone-100">
              題目：假設立法規定雇主每僱用勞工一小時，就必須額外提供價值 $3 的附帶福利（如健保或有薪假）。在以「現金工資」為縱軸的圖形中，勞動市場會如何變化？對領最低工資的勞工又有何影響？
            </p>
            <ol class="list-decimal pl-5 space-y-1.5">
              <li><strong>勞動需求下移 $3</strong>：在任意現金工資下，雇主的總僱用成本每小時多了 $3，因此願意支付的最高現金工資正好垂直下移 <strong>$3</strong>。</li>
              <li><strong>若勞動供給不變</strong>：現金工資下跌（跌幅小於 $3），均衡就業人數減少。</li>
              <li><strong>若勞工也重視這項福利</strong>：勞工在任意現金工資下更願意工作，使勞動供給曲線向下（右）移動，現金工資跌幅更大（若勞工認為 $3 福利完全等值於 $3 現金，供給亦下移 $3，現金工資正好降 $3、就業量完全不變）。</li>
              <li><strong>最低工資族群的衝擊</strong>：若現金工資已被法定最低工資卡住而無法往下調整，雇主無法透過降低現金工資來分攤 $3 福利成本，只能減少僱用，導致低技術勞工的<strong>失業人數增加</strong>。</li>
            </ol>
          </div>
        </template>
      </UAccordion>
    </div>
  </section>
</template>
