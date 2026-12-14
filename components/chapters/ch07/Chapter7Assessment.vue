<script setup lang="ts">
const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch07')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'welfare-economics',
    termEn: 'Welfare Economics',
    termZh: '福利經濟學',
    definition: '研究資源配置方式如何影響社會整體經濟福祉的經濟學分支。',
    example: '例：評估自由市場均衡是否比政府強制規定產量更能提升買賣雙方的總利益。'
  },
  {
    id: 'willingness-to-pay',
    termEn: 'Willingness to Pay (WTP)',
    termZh: '願付價格',
    definition: '買家為了獲得一項商品或服務，心中所願意支付的最高金額，衡量買家對該商品的主觀評價。',
    example: '例：若你最多願付 $100 買絕版唱片，高於 $100 就放棄，低於 $100 則樂意買單。'
  },
  {
    id: 'consumer-surplus',
    termEn: 'Consumer Surplus (CS)',
    termZh: '消費者剩餘',
    definition: '買家的願付價格減去實際支付金額的差額；在圖形上等於需求曲線下方、市場價格上方的面積。',
    example: '例：願付 $100 的買家只花 $80 買到商品，獲得 $20 的消費者剩餘。'
  },
  {
    id: 'cost',
    termEn: 'Cost',
    termZh: '成本（機會成本）',
    definition: '賣家為了生產一項商品所必須放棄的一切價值，包含現金材料費與自身時間的機會成本。',
    example: '例：油漆師傅報價底線 $500，同時反映了油漆刷具支出與她放棄休息或接其他案子的時間價值。'
  },
  {
    id: 'producer-surplus',
    termEn: 'Producer Surplus (PS)',
    termZh: '生產者剩餘',
    definition: '賣家實際收到的金額減去其生產成本的差額；在圖形上等於市場價格下方、供給曲線上方的面積。',
    example: '例：成本 $500 的師傅以 $600 成交粉刷案，獲得 $100 的生產者剩餘。'
  },
  {
    id: 'efficiency',
    termEn: 'Efficiency',
    termZh: '效率',
    definition: '一種資源配置使社會所有成員獲得的「總剩餘（消費者剩餘＋生產者剩餘）」達到極大化的特質。',
    example: '例：把大餅做到最大——商品交給最珍視它的買家，生產交給成本最低的賣家。'
  },
  {
    id: 'equality',
    termEn: 'Equality',
    termZh: '公平',
    definition: '經濟繁榮與福祉在社會成員之間平均分配的特質。',
    example: '例：效率關心「餅做多大」，公平關心「餅怎麼切、每個人分到幾塊」。'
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
    question: '1. 按摩師 Jen 評估自己的時間價值為每小時 $60，她花了 2 小時幫 Colleen 按摩。Colleen 最多願付 $300，最後兩人以 $200 成交。在這筆交易中：',
    options: [
      { id: 'a', text: 'a. 消費者剩餘比生產者剩餘多 $20' },
      { id: 'b', text: 'b. 消費者剩餘比生產者剩餘多 $40' },
      { id: 'c', text: 'c. 生產者剩餘比消費者剩餘多 $20' },
      { id: 'd', text: 'd. 生產者剩餘比消費者剩餘多 $40' }
    ],
    correctId: 'a',
    explanation: 'Colleen 的消費者剩餘 = $300 − $200 = $100；Jen 的機會成本 = $60 × 2 = $120，生產者剩餘 = $200 − $120 = $80。因此消費者剩餘比生產者剩餘多 $20。'
  },
  {
    id: 'q2',
    question: '2. 餅乾的需求曲線呈負斜率。當餅乾價格為 $2 時，需求量為 100 份。若價格上漲至 $3，消費者剩餘會如何變化？',
    options: [
      { id: 'a', text: 'a. 減少不到 $100' },
      { id: 'b', text: 'b. 減少超過 $100' },
      { id: 'c', text: 'c. 增加不到 $100' },
      { id: 'd', text: 'd. 增加超過 $100' }
    ],
    correctId: 'a',
    explanation: '若價格漲 $1 且原本 100 份全部照買，消費者剩餘會剛好少 $100（矩形）；但因為需求曲線負斜率，部分買家會退出（需求量降到 100 以下），所以減少的梯形面積小於 $1 × 100 = $100。'
  },
  {
    id: 'q3',
    question: '3. John 原本以每學期 $300 擔任大學助教。當學校把薪資提高到 $400 後，Emily 也加入擔任助教。這波漲薪使總生產者剩餘增加多少？',
    options: [
      { id: 'a', text: 'a. 不到 $100' },
      { id: 'b', text: 'b. 介於 $100 與 $200 之間' },
      { id: 'c', text: 'c. 介於 $200 與 $300 之間' },
      { id: 'd', text: 'd. 超過 $300' }
    ],
    correctId: 'b',
    explanation: '原有賣家 John 因為薪水從 $300 漲到 $400，生產者剩餘增加 $100；新進場的 Emily 成本必定介於 $300 至 $400 之間，所以她的生產者剩餘介於 $0 與 $100 之間。兩者相加介於 $100 與 $200 之間。'
  },
  {
    id: 'q4',
    question: '4. 一種具有「效率（Efficient）」的資源配置，會使下列何者達到極大化？',
    options: [
      { id: 'a', text: 'a. 消費者剩餘' },
      { id: 'b', text: 'b. 生產者剩餘' },
      { id: 'c', text: 'c. 消費者剩餘加上生產者剩餘（總剩餘）' },
      { id: 'd', text: 'd. 消費者剩餘減去生產者剩餘' }
    ],
    correctId: 'c',
    explanation: '經濟學定義的效率是指使社會所有成員獲得的「總剩餘（CS + PS）」極大化的資源配置。'
  },
  {
    id: 'q5',
    question: '5. 當自由市場處於供需均衡時，實際買到商品的是願付價格 _____ 的買家，實際生產商品的是成本 _____ 的賣家。',
    options: [
      { id: 'a', text: 'a. 最高；最高' },
      { id: 'b', text: 'b. 最高；最低' },
      { id: 'c', text: 'c. 最低；最高' },
      { id: 'd', text: 'd. 最低；最低' }
    ],
    correctId: 'b',
    explanation: '市場價格自動篩選：願付價格高於均衡價的買家（評價最高者）購買，成本低於均衡價的賣家（成本最低者）生產。'
  },
  {
    id: 'q6',
    question: '6. 生產「超過供需均衡數量」的商品之所以無效率，是因為此時邊際買家的願付價格：',
    options: [
      { id: 'a', text: 'a. 為負數' },
      { id: 'b', text: 'b. 等於零' },
      { id: 'c', text: 'c. 為正數，但低於邊際賣家的成本' },
      { id: 'd', text: 'd. 為正數，且高於邊際賣家的成本' }
    ],
    correctId: 'c',
    explanation: '超過均衡數量後，需求曲線低於供給曲線，表示雖然買家仍覺得商品有點價值（正數），但已低於賣家生產它所需的資源成本，多做反而拉低總剩餘。'
  }
]

function selectOption(q: QuizQuestion, optionId: string) {
  const nextAnswers = { ...progress.value.quizAnswers, [q.id]: optionId }
  const nextCorrect = quizQuestions.filter((item) => nextAnswers[item.id] === item.correctId).length
  saveQuizAnswer(q.id, optionId, nextCorrect)
  emit('complete')
}

const answeredCount = computed(
  () => quizQuestions.filter((q) => Boolean(progress.value.quizAnswers[q.id])).length
)
const correctCount = computed(
  () => quizQuestions.filter((q) => progress.value.quizAnswers[q.id] === q.correctId).length
)

const problemItems = [
  {
    label: '應用題 1：Melissa 買手機的願付價格與特價影響',
    content:
      '【題目】Melissa 花 $120 買了一支手機，並獲得 $80 的消費者剩餘。(a) 她的願付價格是多少？ (b) 若她在特價時以 $90 買到，消費者剩餘會變多少？ (c) 若售價為 $250，她的消費者剩餘是多少？\n\n【逐步詳解】\n(a) 消費者剩餘 = 願付價格 − 實付價格 ⇒ $80 = WTP − $120 ⇒ 願付價格 WTP = $200。\n(b) 若售價降為 $90，她仍會購買，新的消費者剩餘 = $200 − $90 = $110。\n(c) 若售價為 $250（高於她的願付價格 $200），她會選擇不買，因此消費者剩餘為 $0。'
  },
  {
    label: '應用題 2：大熱天瓶裝水市場（Bert 與 Ernie 的均衡與福利分析）',
    content:
      '【題目】口渴的 Bert 對第 1 至 4 瓶水的評價分別為 $7、$5、$3、$1；擁有抽水機的 Ernie 生產第 1 至 4 瓶水的成本分別為 $1、$3、$5、$7。(a) 在價格 $2、$4、$6 下，哪個價格達成均衡？ (b) 均衡時的 CS、PS 與總剩餘各為多少？ (c) 若少生產 1 瓶或多生產 1 瓶，總剩餘如何變化？\n\n【逐步詳解】\n(a) 價格 $2 時：需求量 3 瓶、供給量 1 瓶（短缺）；價格 $4 時：需求量 2 瓶、供給量 2 瓶（均衡！）；價格 $6 時：需求量 1 瓶、供給量 3 瓶（剩餘）。\n(b) 在均衡 P = $4、Q = 2 時：\n• 消費者剩餘 CS = ($7 − $4) + ($5 − $4) = $3 + $1 = $4。\n• 生產者剩餘 PS = ($4 − $1) + ($4 − $3) = $3 + $1 = $4。\n• 總剩餘 TS = $4 + $4 = $8。\n(c) 若只生產 1 瓶，第 2 瓶原本能創造 ($5 − $3) = $2 的淨剩餘流失，總剩餘降為 $6；若多生產第 3 瓶，買家評價 $3 低於賣家成本 $5，淨損 $2，總剩餘同樣降為 $6。'
  },
  {
    label: '應用題 3：四位顧客與四家理髮店的最佳效率配對',
    content:
      '【題目】四位顧客理髮願付價格為：Gloria $7、Jay $2、Claire $8、Phil $5；四家理髮店成本為：Firm A $3、Firm B $6、Firm C $4、Firm D $2（每店限剪 1 位）。為達效率，應剪幾顆頭？誰剪誰？最大總剩餘是多少？\n\n【逐步詳解】\n• 將買家由高到低排序：Claire ($8)、Gloria ($7)、Phil ($5)、Jay ($2)。\n• 將賣家由低到高排序：Firm D ($2)、Firm A ($3)、Firm C ($4)、Firm B ($6)。\n• 逐一配對比較（價值 ≥ 成本才值得交易）：\n  1. Claire ($8) vs. Firm D ($2) → 淨剩餘 +$6（成交）\n  2. Gloria ($7) vs. Firm A ($3) → 淨剩餘 +$4（成交）\n  3. Phil ($5) vs. Firm C ($4) → 淨剩餘 +$1（成交）\n  4. Jay ($2) vs. Firm B ($6) → 淨損 -$4（不應交易）\n• 結論：最佳效率數量為 3 顆頭，由 Firm D、A、C 服務 Claire、Gloria、Phil，最大總剩餘 = $6 + $4 + $1 = $11。'
  },
  {
    label: '應用題 4：手機資費方案二選一（月租吃到飽 vs. 按分計費）',
    content:
      '【題目】你的朋友考慮兩家手機電信：A 方案每月固定月租 $120、通話無限免費；B 方案無月租，每分鐘收 $1。她的每月通話需求函數為 Q = 150 − 50P（P 為每分鐘價格）。她應該選哪一家？\n\n【逐步詳解】\n• 先看需求曲線的最高願付截距：當 Q = 0 時，P = $3/分鐘。\n• A 方案：每多講 1 分鐘的邊際價格 P = $0，因此她會講 Q = 150 分鐘。總評價（大三角形面積）= ½ × $3 × 150 = $225；實付月租 $120 ⇒ 消費者剩餘 CS_A = $225 − $120 = $105。\n• B 方案：每分鐘 P = $1，因此她會講 Q = 150 − 50(1) = 100 分鐘，實付 $100。消費者剩餘 CS_B = ½ × ($3 − $1) × 100 = $100。\n• 建議：選擇 A 方案，因為它能帶來較高的消費者剩餘（$105 > $100）。'
  },
  {
    label: '應用題 5：醫療保險自付額與「過度醫療」的福利分析',
    content:
      '【題目】假設一項醫療處置的真實社會成本為 $100，但有保險的病患每次只需自付 $20，其餘 $80 由保險公司支付（保費固定，不隨就醫次數變動）。這會如何影響醫療使用量與總剩餘？\n\n【逐步詳解】\n• 有效率的使用量應停在「病患對醫療的邊際評價 = 社會真實成本 $100」的位置。\n• 但因病患只看自付額 $20，只要某項檢查對他的主觀價值介於 $20 到 $100 之間，他就會去做。\n• 這些多出來的醫療處置，其社會成本（$100）大於病患獲得的價值（< $100），形成類似「生產過剩」的無謂福利損失，這正是經濟學家常指出的過度醫療（Excessive Use）問題。\n• 改善政策方向：適度提高部分負擔／自付額（Copayment）、自負額（Deductible），或由醫師／保險制度進行必要性審查。'
  }
]
</script>

<template>
  <section
    id="sec-assessment"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6"
  >
    <div class="space-y-1">
      <div class="flex flex-wrap items-center gap-2">
        <UBadge color="primary" variant="subtle" size="sm">複習與檢核</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">字卡 · 隨堂測驗 · 應用習題</UBadge>
      </div>
      <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
        核心概念字卡、隨堂測驗與實戰應用題
      </h2>
    </div>

    <!-- 1. Flashcards -->
    <div class="space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
          <UIcon name="i-lucide-layers" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          核心概念翻轉字卡（點擊卡片查看定義與實例）
        </h3>
        <span class="text-xs text-slate-500 dark:text-stone-400">共 {{ flashcards.length }} 張</span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-400"
          :class="
            flippedCards[card.id]
              ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/60 dark:bg-indigo-950/40 shadow-sm'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 hover:border-indigo-200 dark:hover:border-indigo-800/70 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="toggleCard(card.id)"
        >
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{{ card.termEn }}</div>
              <div class="text-base font-bold text-slate-900 dark:text-stone-100 mt-0.5">{{ card.termZh }}</div>
            </div>
            <UIcon
              :name="flippedCards[card.id] ? 'i-lucide-eye-off' : 'i-lucide-eye'"
              class="w-4 h-4 text-slate-400 dark:text-stone-500 shrink-0 mt-1"
            />
          </div>

          <div v-if="flippedCards[card.id]" class="mt-3 pt-3 border-t border-indigo-200/70 dark:border-indigo-800/60 space-y-2 text-xs leading-relaxed">
            <p class="text-slate-800 dark:text-stone-200 font-medium">{{ card.definition }}</p>
            <p class="text-slate-600 dark:text-stone-400">{{ card.example }}</p>
          </div>
          <div v-else class="mt-3 text-xs text-slate-500 dark:text-stone-400">
            點擊翻開白話定義與生活實例
          </div>
        </button>
      </div>
    </div>

    <!-- 2. Quick Check Multiple Choice -->
    <div class="space-y-4 pt-2 border-t border-stone-200 dark:border-stone-800">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
          <UIcon name="i-lucide-list-checks" class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          隨堂選擇題（即時批改並自動保存進度）
        </h3>
        <UBadge :color="correctCount === quizQuestions.length ? 'success' : 'neutral'" variant="subtle" size="sm">
          已完成 {{ answeredCount }} / {{ quizQuestions.length }} · 答對 {{ correctCount }} 題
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
              class="text-left rounded-lg border px-3 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer"
              :class="[
                progress.quizAnswers[q.id] === opt.id
                  ? opt.id === q.correctId
                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                    : 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold'
                  : progress.quizAnswers[q.id] && opt.id === q.correctId
                    ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                    : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-indigo-300 dark:hover:border-indigo-700 text-slate-700 dark:text-stone-300'
              ]"
              @click="selectOption(q, opt.id)"
            >
              {{ opt.text }}
            </button>
          </div>

          <UAlert
            v-if="progress.quizAnswers[q.id]"
            :color="progress.quizAnswers[q.id] === q.correctId ? 'success' : 'error'"
            variant="subtle"
            :icon="progress.quizAnswers[q.id] === q.correctId ? 'i-lucide-check-circle-2' : 'i-lucide-x-circle'"
            :title="progress.quizAnswers[q.id] === q.correctId ? '答對了！' : '再想一下，正確解析如下：'"
            :description="q.explanation"
          />
        </div>
      </div>
    </div>

    <!-- 3. Problems and Applications -->
    <div class="space-y-3 pt-2 border-t border-stone-200 dark:border-stone-800">
      <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
        <UIcon name="i-lucide-calculator" class="w-4 h-4 text-amber-600 dark:text-amber-400" />
        實戰應用題（點擊展開完整逐步詳解）
      </h3>

      <UAccordion
        :items="problemItems"
        type="multiple"
        @update:model-value="emit('complete')"
      >
        <template #content="{ item }">
          <div class="whitespace-pre-line text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300 bg-stone-50/70 dark:bg-stone-800/60 rounded-lg p-3.5 border border-stone-200/70 dark:border-stone-800/70">
            {{ item.content }}
          </div>
        </template>
      </UAccordion>
    </div>
  </section>
</template>
