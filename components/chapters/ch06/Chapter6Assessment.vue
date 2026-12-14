<script setup lang="ts">
const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch06')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'price-ceiling',
    termEn: 'Price Ceiling',
    termZh: '價格上限',
    definition: '政府以法律規定商品或服務所能出售的最高價格。',
    example: '例：租金管制、油價上限。當上限低於市場均衡價時具約束力，會造成短缺。'
  },
  {
    id: 'price-floor',
    termEn: 'Price Floor',
    termZh: '價格下限',
    definition: '政府以法律規定商品或服務所能出售的最低價格。',
    example: '例：最低工資法、農產品保證收購價。當下限高於市場均衡價時具約束力，會造成剩餘。'
  },
  {
    id: 'binding-constraint',
    termEn: 'Binding Constraint',
    termZh: '具約束力的管制',
    definition: '當法定價格上限低於均衡價，或價格下限高於均衡價時，市場無法到達均衡點，管制即產生實質約束。',
    example: '反之，若價格上限高於均衡價，或價格下限低於均衡價，則不具約束力、對市場無影響。'
  },
  {
    id: 'rationing-mechanism',
    termEn: 'Rationing Mechanism',
    termZh: '配給機制',
    definition: '當價格無法自由調整以出清市場時，社會用來決定「誰能拿到稀缺商品」的分配方式。',
    example: '自由市場靠「價格」配給；價格上限下常出現排隊浪費時間、賣家偏見歧視或黑市賄賂。'
  },
  {
    id: 'tax-incidence',
    termEn: 'Tax Incidence',
    termZh: '租稅歸宿',
    definition: '租稅的實質經濟負擔在市場參與者（買方與賣方）之間如何分攤的結果。',
    example: '與法律規定由誰繳納無關，主要由供需雙方的價格彈性決定——較無彈性的一方負擔較重。'
  },
  {
    id: 'tax-wedge',
    termEn: 'Tax Wedge',
    termZh: '租稅楔子',
    definition: '課稅在「買方實際支付價格」與「賣方實際收到價格」之間所打入的差額，大小恰好等於單位稅額。',
    example: '無論向買方或賣方課稅，租稅楔子都會使均衡交易量萎縮，並由雙方共同分擔稅負。'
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
    question: '1. 當政府實施一項「具約束力的價格下限（Binding Price Floor）」時，會導致：',
    options: [
      { id: 'a', text: 'a. 供給曲線向左移動' },
      { id: 'b', text: 'b. 需求曲線向右移動' },
      { id: 'c', text: 'c. 市場出現商品短缺（shortage）' },
      { id: 'd', text: 'd. 市場出現商品剩餘（surplus）' }
    ],
    correctId: 'd',
    explanation: '具約束力的價格下限高於市場均衡價，導致在該價格下供給量大於需求量，產生賣不出去的商品剩餘（勞動市場中即為失業）。'
  },
  {
    id: 'q2',
    question: '2. 在一個已存在「具約束力價格上限」的市場中，若政府將上限稍微「調高」（但仍低於均衡價），會使供給量 _____、需求量 _____，並減少 _____。',
    options: [
      { id: 'a', text: 'a. 增加、減少、剩餘' },
      { id: 'b', text: 'b. 減少、增加、剩餘' },
      { id: 'c', text: 'c. 增加、減少、短缺' },
      { id: 'd', text: 'd. 減少、增加、短缺' }
    ],
    correctId: 'c',
    explanation: '價格上限提高代表允許售價更接近均衡價，因此廠商願意供給更多（供給量增加）、消費者購買意願略降（需求量減少），進而縮小原本的短缺缺口。'
  },
  {
    id: 'q3',
    question: '3. 對消費者課徵每單位 $1 的消費稅，其經濟效果等同於：',
    options: [
      { id: 'a', text: 'a. 對生產者課徵每單位 $1 的生產稅' },
      { id: 'b', text: 'b. 給予生產者每單位 $1 的補貼' },
      { id: 'c', text: 'c. 使商品價格上升 $1 的價格下限' },
      { id: 'd', text: 'd. 使商品價格上升 $1 的價格上限' }
    ],
    correctId: 'a',
    explanation: '依據租稅等價性，向買方課徵 $1 與向賣方課徵 $1 都會在買賣雙方價格間打入相同的 $1 租稅楔子，最終交易量、買方實付價與賣方實收價完全一致。'
  },
  {
    id: 'q4',
    question: '4. 下列哪一項政策會同時使「供給量增加、需求量減少，且消費者支付的價格上升」？',
    options: [
      { id: 'a', text: 'a. 實施具約束力的價格下限' },
      { id: 'b', text: 'b. 取消具約束力的價格下限' },
      { id: 'c', text: 'c. 通過向生產者課徵的新稅' },
      { id: 'd', text: 'd. 廢除向生產者課徵的舊稅' }
    ],
    correctId: 'a',
    explanation: '具約束力的價格下限強迫市場價格高於均衡價：消費者付得更貴、需求量減少，但高價吸引廠商想生產更多（供給量增加）。若是對生產者課稅，廠商稅後實收下降，供給量反而是減少的。'
  },
  {
    id: 'q5',
    question: '5. 下列哪一項政策會同時使「供給量增加、需求量增加，且消費者支付的價格下降」？',
    options: [
      { id: 'a', text: 'a. 實施具約束力的價格下限' },
      { id: 'b', text: 'b. 取消具約束力的價格下限' },
      { id: 'c', text: 'c. 通過向生產者課徵的新稅' },
      { id: 'd', text: 'd. 廢除向生產者課徵的舊稅' }
    ],
    correctId: 'd',
    explanation: '廢除對生產者的課稅會移除租稅楔子，使供給線下移（右移）：消費者付的價格下降（需求量增加），同時生產者實收的價格上升（供給量也增加），市場交易規模擴大。'
  },
  {
    id: 'q6',
    question: '6. 當某商品被課稅時，在下列哪種情況下，稅負會主要落在「消費者」身上？',
    options: [
      { id: 'a', text: 'a. 法律規定向消費者課徵此稅' },
      { id: 'b', text: 'b. 法律規定向生產者課徵此稅' },
      { id: 'c', text: 'c. 供給缺乏彈性，且需求富有彈性' },
      { id: 'd', text: 'd. 供給富有彈性，且需求缺乏彈性' }
    ],
    correctId: 'd',
    explanation: '租稅負擔會較重地落在「較缺乏彈性」的一方。當供給富有彈性（賣方容易轉產離開）而需求缺乏彈性（買方離不開此商品）時，消費者將承擔絕大部分稅負。'
  }
]

function selectOption(q: QuizQuestion, optId: string) {
  const nextAnswers = { ...progress.value.quizAnswers, [q.id]: optId }
  const nextCorrect = quizQuestions.filter(item => nextAnswers[item.id] === item.correctId).length
  saveQuizAnswer(q.id, optId, nextCorrect)
  emit('complete')
}

const answeredCount = computed(() => Object.keys(progress.value.quizAnswers).length)
const correctCount = computed(
  () => quizQuestions.filter(q => progress.value.quizAnswers[q.id] === q.correctId).length
)

const problems = [
  {
    label: '應用題 1：古典音樂會的 $40 票價上限，會讓更多人還是更少人聽到音樂會？',
    content:
      '【解析】這取決於 $40 上限是否具約束力。若原市場均衡票價低於或等於 $40，上限不具約束力，聽眾人數不變。但若原本均衡票價高於 $40（例如 $60），$40 成為具約束力的價格上限，雖然想買票的人變多，但主辦單位與樂團願意安排的演出場次與座位供給量會減少。由於實際入場人數受限於較小的「供給量」，最終反而會導致「更少人」能聽到古典音樂會，並出現一票難求與黃牛排隊現象。'
  },
  {
    label: '應用題 2：乳酪市場的價格下限，為何可能反而讓酪農總收益減少？若政府收購剩餘又會如何？',
    content:
      '【解析】(1) 具約束力的價格下限雖然提高每磅乳酪的單價，但會使消費者的需求量（實際銷售量）下降。如果乳酪的需求「富有彈性」，銷售量縮水的百分比大於價格上漲的百分比，酪農的總收益（P × Q）就會不增反減。(2) 若政府承諾以價格下限買下所有賣不出去的剩餘乳酪，酪農就不用擔心滯銷、收益大幅上升成為贏家；但納稅人必須掏錢買單這些多餘的乳酪，消費者仍須忍受高價，因此納稅人與消費者成為輸家。'
  },
  {
    label: '應用題 3：飛盤市場供需表計算（價格下限與價格上限實戰）',
    content:
      '【題目數據】飛盤價格 $11/$10/$9/$8/$7/$6 對應需求量 1/2/4/6/8/10 百萬個，供給量 15/12/9/6/3/1 百萬個。\n(a) 均衡點：當價格 = $8 時，需求量 = 供給量 = 6 百萬個。\n(b) 若政府訂定高於均衡價 $2 的價格下限（即 $10）：此下限具約束力，市場價格升至 $10，但消費者只願買 2 百萬個（供給 12 百萬個，剩餘 10 百萬個），因此實際只賣出 2 百萬個。\n(c) 若政府改廢除下限並訂定比原下限低 $1 的價格上限（即 $9）：由於 $9 仍高於市場均衡價 $8，此上限「不具約束力」，市場會自動回到 $8、賣出 6 百萬個的均衡狀態！'
  },
  {
    label: '應用題 4：議員提議「提高企業繳的薪資稅、降低勞工繳的薪資稅」來照顧勞工，這行得通嗎？',
    content:
      '【解析】行不通！這正是忽略「租稅等價性」的典型迷思。薪資稅的真正負擔與法條規定由雇主或勞工繳交完全無關，只取決於「總薪資稅額（租稅楔子大小）」與勞動市場的供需彈性。若總稅收增加，代表總薪資稅楔子變大，在勞動供給通常較缺乏彈性的現實下，勞工最終實拿的淨薪資反而會下降更多，根本無法同時加稅又讓勞工變更好。'
  },
  {
    label: '應用題 5：固定 39,000 個座位的棒球場，市府向買票球迷課徵每張 $5 門票稅，誰真正扛下這 $5？',
    content:
      '【解析】由「球團老闆」承擔 100% 的稅負！因為球場座位數固定在 39,000 個，代表門票供給曲線是一條垂直線（完全無彈性，Es = 0）。無論市政府向球迷還是球團收這 $5，只要球團想把 39,000 張票全數賣完，球迷願意支付的「含稅最高總價」都必須停留在原本的均衡票價。因此球團被迫把票面售價整整調降 $5，實收減少 $5，而球迷含稅總支出完全沒變。'
  },
  {
    label: '應用題 6：如果政府不是課徵 $0.50 冰淇淋稅，而是改發給買家每支 $0.50 補貼，會發生什麼事？',
    content:
      '【解析】補貼可視為「負的稅」。發給買家每支 $0.50 補貼會使需求曲線「向上移動 $0.50」：市場均衡交易量會增加；賣方收到的價格上升（例如從 $3.00 漲到 $3.20）；買方先付給賣家 $3.20 再領回政府 $0.50 補貼，實際淨支付下降（$2.70）。結果買方與賣方都受惠，但政府必須支出每支 $0.50 的財政預算（最終由納稅人承擔）。'
  }
]
</script>

<template>
  <section
    id="sec-assessment"
    class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-8"
  >
    <div>
      <div class="flex items-center gap-2 mb-1">
        <UBadge color="primary" variant="subtle" size="sm">
          章節複習與實戰
        </UBadge>
      </div>
      <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
        核心概念字卡、隨堂測驗與應用習題
      </h2>
    </div>

    <!-- 1. Flashcards -->
    <div>
      <h3 class="text-base font-bold text-slate-900 dark:text-stone-100 mb-3 flex items-center gap-2">
        <UIcon name="i-lucide-layers" class="text-indigo-600 dark:text-indigo-400" />
        一、核心概念互動字卡（點擊翻面）
      </h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all cursor-pointer min-h-[140px] flex flex-col justify-between"
          :class="flippedCards[card.id]
            ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/60 dark:bg-indigo-950/40 shadow-sm'
            : 'border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'"
          @click="toggleCard(card.id)"
        >
          <div v-if="!flippedCards[card.id]" class="space-y-1.5">
            <div class="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{{ card.termEn }}</div>
            <div class="text-base font-bold text-slate-900 dark:text-stone-100">{{ card.termZh }}</div>
            <div class="pt-4 text-xs text-slate-400 dark:text-stone-500 flex items-center gap-1">
              <UIcon name="i-lucide-mouse-pointer-click" class="w-3.5 h-3.5" />
              點擊查看定義與例子
            </div>
          </div>
          <div v-else class="space-y-2">
            <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300">{{ card.termZh }}（{{ card.termEn }}）</div>
            <p class="text-xs sm:text-sm text-slate-800 dark:text-stone-200 leading-relaxed">{{ card.definition }}</p>
            <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed border-t border-indigo-200/70 dark:border-indigo-800/60 pt-1.5">{{ card.example }}</p>
          </div>
        </button>
      </div>
    </div>

    <!-- 2. Quick Check Multiple Choice -->
    <div>
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <h3 class="text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
          <UIcon name="i-lucide-check-square" class="text-emerald-600 dark:text-emerald-400" />
          二、隨堂觀念測驗（自動記錄作答進度）
        </h3>
        <UBadge color="success" variant="soft" size="sm">
          已答 {{ answeredCount }} / {{ quizQuestions.length }} 題 · 答對 {{ correctCount }} 題
        </UBadge>
      </div>

      <div class="space-y-4">
        <div
          v-for="q in quizQuestions"
          :key="q.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3"
        >
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100 leading-snug">{{ q.question }}</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              v-for="opt in q.options"
              :key="opt.id"
              type="button"
              class="text-left rounded-lg border px-3 py-2 text-xs sm:text-sm transition-colors cursor-pointer"
              :class="[
                progress.quizAnswers[q.id] === opt.id
                  ? opt.id === q.correctId
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                    : 'border-rose-500 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold'
                  : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
              ]"
              @click="selectOption(q, opt.id)"
            >
              {{ opt.text }}
            </button>
          </div>

          <UAlert
            v-if="progress.quizAnswers[q.id]"
            :color="progress.quizAnswers[q.id] === q.correctId ? 'success' : 'error'"
            variant="soft"
            :icon="progress.quizAnswers[q.id] === q.correctId ? 'i-lucide-check-circle-2' : 'i-lucide-x-circle'"
            :title="progress.quizAnswers[q.id] === q.correctId ? '答對了！' : '再想一下喔！'"
            :description="q.explanation"
          />
        </div>
      </div>
    </div>

    <!-- 3. Problems and Applications -->
    <div>
      <h3 class="text-base font-bold text-slate-900 dark:text-stone-100 mb-3 flex items-center gap-2">
        <UIcon name="i-lucide-pencil-ruler" class="text-amber-600 dark:text-amber-400" />
        三、進階應用題演練（點擊展開逐步解析）
      </h3>
      <UAccordion
        :items="problems"
        type="multiple"
        @update:model-value="emit('complete')"
      />
    </div>
  </section>
</template>
