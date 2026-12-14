<script setup lang="ts">
const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch05')

// 1. Key Concepts Flashcards
interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  formula?: string
}

const flashcards: Flashcard[] = [
  {
    id: 'elasticity',
    termEn: 'Elasticity',
    termZh: '彈性',
    definition: '衡量需求量或供給量對其任一決定因素變動之反應程度的指標。'
  },
  {
    id: 'ped',
    termEn: 'Price Elasticity of Demand',
    termZh: '需求價格彈性',
    definition: '衡量商品需求量對該商品價格變動之反應程度；以需求量變動百分比除以價格變動百分比（慣例取正值）。',
    formula: '|%ΔQd ÷ %ΔP|'
  },
  {
    id: 'tr',
    termEn: 'Total Revenue',
    termZh: '總收益',
    definition: '買家支付且由賣家收到的總金額，等於商品價格乘以銷售數量。',
    formula: 'TR = P × Q'
  },
  {
    id: 'ied',
    termEn: 'Income Elasticity of Demand',
    termZh: '需求所得彈性',
    definition: '衡量商品需求量對消費者所得變動之反應程度；正常財為正、劣等財為負。',
    formula: '%ΔQd ÷ %ΔIncome'
  },
  {
    id: 'xped',
    termEn: 'Cross-Price Elasticity of Demand',
    termZh: '需求交叉價格彈性',
    definition: '衡量商品 1 需求量對商品 2 價格變動之反應程度；替代品為正、互補品為負。',
    formula: '%ΔQ₁ ÷ %ΔP₂'
  },
  {
    id: 'pes',
    termEn: 'Price Elasticity of Supply',
    termZh: '供給價格彈性',
    definition: '衡量商品供給量對該商品價格變動之反應程度，取決於賣方調整產量的彈性與時間長短。',
    formula: '%ΔQs ÷ %ΔP'
  }
]

const flippedCards = ref<Record<string, boolean>>({})
function toggleCard(id: string) {
  flippedCards.value[id] = !flippedCards.value[id]
  emit('complete')
}

// 2. Quick Check Multiple Choice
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
    question: '1. 一種沒有任何相近替代品的救命藥物，其彈性傾向於：',
    options: [
      { id: 'a', text: 'a. 需求彈性很小（a small elasticity of demand）' },
      { id: 'b', text: 'b. 需求彈性很大（a large elasticity of demand）' },
      { id: 'c', text: 'c. 供給彈性很小（a small elasticity of supply）' },
      { id: 'd', text: 'd. 供給彈性很大（a large elasticity of supply）' }
    ],
    correctId: 'a',
    explanation: '救命藥物既是高度必需品、又缺乏相近替代品，無論價格漲多少病患仍必須購買，因此需求價格彈性極小（缺乏彈性）。'
  },
  {
    id: 'q2',
    question: '2. 某商品價格從 $8 漲到 $12，需求量從 110 單位下降到 90 單位。以「中點法」計算的需求價格彈性為：',
    options: [
      { id: 'a', text: 'a. 1/5' },
      { id: 'b', text: 'b. 1/2' },
      { id: 'c', text: 'c. 2' },
      { id: 'd', text: 'd. 5' }
    ],
    correctId: 'b',
    explanation: '價格中點為 $10，%ΔP = (12 − 8) / 10 = 40%；數量中點為 100，%ΔQ = (90 − 110) / 100 = −20%。需求價格彈性 = 20% ÷ 40% = 1/2。'
  },
  {
    id: 'q3',
    question: '3. 一條負斜率的「線性需求曲線（Linear Demand Curve）」：',
    options: [
      { id: 'a', text: 'a. 整條都缺乏彈性（inelastic）' },
      { id: 'b', text: 'b. 整條都具單一彈性（unit elastic）' },
      { id: 'c', text: 'c. 整條都富有彈性（elastic）' },
      { id: 'd', text: 'd. 在某些點缺乏彈性，在另一些點富有彈性' }
    ],
    correctId: 'd',
    explanation: '直線需求曲線的「斜率」固定，但「彈性」沿線變化：在高價低量區富有彈性（E > 1），中點為單一彈性（E = 1），低價高量區缺乏彈性（E < 1）。'
  },
  {
    id: 'q4',
    question: '4. 廠商在長期可以自由進入與退出市場的能力，意味著在長期：',
    options: [
      { id: 'a', text: 'a. 需求曲線更有彈性' },
      { id: 'b', text: 'b. 需求曲線較無彈性' },
      { id: 'c', text: 'c. 供給曲線更有彈性' },
      { id: 'd', text: 'd. 供給曲線較無彈性' }
    ],
    correctId: 'c',
    explanation: '長期下，既有廠商可新建或關閉工廠，新廠商也能進入市場或舊廠商退出，使市場供給量對價格變動的反應幅度大幅提高，因此長期供給曲線更有彈性。'
  },
  {
    id: 'q5',
    question: '5. 在下列哪種情況下，某商品「供給增加」會導致生產者的總收益（Total Revenue）「減少」？',
    options: [
      { id: 'a', text: 'a. 需求曲線缺乏彈性（inelastic）' },
      { id: 'b', text: 'b. 需求曲線富有彈性（elastic）' },
      { id: 'c', text: 'c. 供給曲線缺乏彈性（inelastic）' },
      { id: 'd', text: 'd. 供給曲線富有彈性（elastic）' }
    ],
    correctId: 'a',
    explanation: '供給增加使價格下跌、成交量沿著需求曲線增加。當需求缺乏彈性時，價格與總收益「同方向」變動，因此價格下跌會讓總收益下降（如同小麥豐收悖論）。'
  },
  {
    id: 'q6',
    question: '6. 上個月咖啡價格大漲，但銷售數量卻維持不變。五個人各自提出解釋：Tom（需求增加，且供給完全無彈性）、Dick（需求增加，且需求完全無彈性）、Harry（需求增加，且供給同時減少）、Larry（供給減少，且需求單一彈性）、Mary（供給減少，且需求完全無彈性）。請問誰的說法「可能正確」？',
    options: [
      { id: 'a', text: 'a. Tom、Dick 與 Harry' },
      { id: 'b', text: 'b. Tom、Dick 與 Mary' },
      { id: 'c', text: 'c. Tom、Harry 與 Mary' },
      { id: 'd', text: 'd. Dick、Harry 與 Larry' },
      { id: 'e', text: 'e. Dick、Harry 與 Mary' }
    ],
    correctId: 'c',
    explanation: 'Tom（垂直供給線 + 需求右移 → P 漲 Q 不變 ✓）、Harry（需求右移 + 供給左移，若幅度恰抵銷 → P 漲 Q 不變 ✓）、Mary（垂直需求線 + 供給左移 → P 漲 Q 不變 ✓）。Dick 會使 Q 增加、Larry 會使 Q 減少，故選 c。'
  }
]

function selectOption(q: QuizQuestion, optionId: string) {
  const nextAnswers = { ...progress.value.quizAnswers, [q.id]: optionId }
  const nextCorrect = quizQuestions.filter((item) => nextAnswers[item.id] === item.correctId).length
  saveQuizAnswer(q.id, optionId, nextCorrect)
  emit('complete')
}

const correctCount = computed(() =>
  quizQuestions.filter((q) => progress.value.quizAnswers[q.id] === q.correctId).length
)

// 3. Representative Problems & Applications using UAccordion
const problemItems = [
  {
    label: '應用題 1：商務客 vs. 度假客的紐約—波士頓機票彈性',
    content:
      '當機票價格從 $200 漲到 $250（中點法 %ΔP = 50 / 225 ≈ 22.2%）：(i) 商務客需求量從 2,000 降至 1,900（%ΔQ = −100 / 1,950 ≈ −5.1%），需求彈性 ≈ 0.23（缺乏彈性）；(ii) 度假客需求量從 800 降至 600（%ΔQ = −200 / 700 ≈ −28.6%），需求彈性 ≈ 1.29（富有彈性）。原因在於商務客行程固定、幾乎沒有替代時間與交通選項，而度假客行程彈性大、容易改期或換地點。'
  },
  {
    label: '應用題 2：暖氣油的短期 (0.2) vs. 長期 (0.7) 需求變化',
    content:
      '價格從 $1.80 漲到 $2.20，中點法 %ΔP = (2.20 − 1.80) / 2.00 = +20%。短期需求量變動 = 0.2 × 20% = 減少 4%；長期需求量變動 = 0.7 × 20% = 減少 14%。長期彈性較大是因為住戶有足夠時間改善房屋隔熱、更換更省能的暖氣設備或改用天然氣。'
  },
  {
    label: '應用題 3：DVD 的價格彈性與所得彈性計算',
    content:
      '(a) 價格從 $8 漲至 $10（%ΔP = 2/9 ≈ 22.2%）：所得 $10,000 時 Q 從 40→32（%ΔQ = −8/36 ≈ −22.2%），價格彈性 = 1.0；所得 $12,000 時 Q 從 50→45（%ΔQ = −5/47.5 ≈ −10.5%），價格彈性 ≈ 0.47。(b) 所得從 $10,000 增至 $12,000（%ΔI = 2,000/11,000 ≈ 18.2%）：P=$12 時 Q 從 24→30（%ΔQ = 6/27 ≈ 22.2%），所得彈性 ≈ +1.22；P=$16 時 Q 從 8→12（%ΔQ = 4/10 = 40%），所得彈性 ≈ +2.20（皆為正常財）。'
  },
  {
    label: '應用題 4：加油站的 Walt 與 Jessie 誰的彈性是 0、誰是 1？',
    content:
      'Walt 沒看油價就說「給我 10 加侖汽油」：無論價格怎麼變，需求量永遠固定為 10 加侖，因此需求價格彈性 = 0（完全無彈性）。Jessie 說「給我 10 美元的汽油」：無論價格怎麼變，總支出 P × Q 永遠固定為 $10（價格漲 10% 就少買約 10% 的量），因此需求價格彈性 = 1（單一彈性）。'
  },
  {
    label: '應用題 5：政府香菸漲價政策與青少年吸菸彈性',
    content:
      '(a) 香菸需求彈性為 0.4，欲使吸菸量減少 20%，需要價格上漲 20% ÷ 0.4 = 50%（以中點法或起始價推算，每包 $2 需漲至約 $3 或 $3.33）。(b) 長期（5 年後）效果比短期（1 年後）更大，因為長期需求彈性較高。(c) 青少年需求彈性高於成人，因為香菸支出占青少年零用錢比例較高、且成癮程度通常較淺，較容易因漲價而戒菸或不開始抽。'
  },
  {
    label: '應用題 6：為何全球乾旱提高農民總收入，但「僅堪薩斯乾旱」卻傷害堪薩斯農民？',
    content:
      '全球乾旱使「世界穀物供給」大幅左移，因穀物整體需求缺乏彈性，世界糧價暴漲幅度大於減產幅度，農民總收益上升。但若「只有堪薩斯」發生乾旱，因堪薩斯僅占世界穀物供給的一小部分，世界穀物價格幾乎不會上漲（單一地區面臨極具彈性的需求），堪薩斯農民產量銳減卻賣不到高價，總收益因此暴跌！'
  }
]
</script>

<template>
  <section id="sec-assessment" class="scroll-mt-24 space-y-8">
    <!-- 1. Key Concepts Flashcards -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            <UIcon name="i-lucide-layers" class="h-4 w-4" />
            <span>Key Concepts · 核心概念字卡</span>
          </div>
          <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
            點擊翻轉複習本章 6 大核心名詞
          </h2>
        </div>
        <UBadge color="primary" variant="subtle">
          {{ Object.values(flippedCards).filter(Boolean).length }} / {{ flashcards.length }} 已檢視
        </UBadge>
      </div>

      <div class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="group rounded-xl border p-4 text-left transition-all duration-200 hover:shadow-md"
          :class="
            flippedCards[card.id]
              ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/35'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 hover:border-indigo-200 dark:hover:border-indigo-800/70 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="toggleCard(card.id)"
        >
          <div class="flex items-center justify-end text-[11px] font-mono text-slate-400 dark:text-stone-500">
            <span class="text-indigo-600 dark:text-indigo-400 font-semibold">
              {{ flippedCards[card.id] ? '點擊收合' : '點擊看定義' }}
            </span>
          </div>
          <div class="mt-1.5 text-base font-bold text-slate-900 dark:text-stone-100">
            {{ card.termZh }}
          </div>
          <div class="text-xs font-medium text-indigo-700 dark:text-indigo-300">
            {{ card.termEn }}
          </div>
          <div v-if="flippedCards[card.id]" class="mt-3 border-t border-indigo-200/70 dark:border-indigo-800/60 pt-2.5 space-y-1.5">
            <p class="text-xs leading-relaxed text-slate-700 dark:text-stone-300">
              {{ card.definition }}
            </p>
            <div v-if="card.formula" class="inline-block rounded bg-white dark:bg-stone-900 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/70">
              {{ card.formula }}
            </div>
          </div>
        </button>
      </div>
    </div>

    <!-- 2. Quick Check Multiple Choice -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <UIcon name="i-lucide-award" class="h-4 w-4" />
            <span>Quick Check Multiple Choice · 隨堂選擇題</span>
          </div>
          <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
            即時測驗與詳解（自動儲存進度）
          </h2>
        </div>
        <UBadge :color="correctCount === quizQuestions.length ? 'success' : 'neutral'" variant="subtle" size="md">
          答對 {{ correctCount }} / {{ quizQuestions.length }} 題
        </UBadge>
      </div>

      <div class="mt-5 space-y-5">
        <div
          v-for="q in quizQuestions"
          :key="q.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 sm:p-5"
        >
          <p class="text-sm font-bold leading-relaxed text-slate-900 dark:text-stone-100">
            {{ q.question }}
          </p>

          <div class="mt-3 grid gap-2">
            <button
              v-for="opt in q.options"
              :key="opt.id"
              type="button"
              class="flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-xs sm:text-sm transition-colors"
              :class="[
                progress.quizAnswers[q.id] === opt.id
                  ? opt.id === q.correctId
                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                    : 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold'
                  : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/30'
              ]"
              @click="selectOption(q, opt.id)"
            >
              <span>{{ opt.text }}</span>
              <UIcon
                v-if="progress.quizAnswers[q.id] === opt.id"
                :name="opt.id === q.correctId ? 'i-lucide-check-circle-2' : 'i-lucide-x-circle'"
                class="h-4 w-4 shrink-0"
                :class="opt.id === q.correctId ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'"
              />
            </button>
          </div>

          <div
            v-if="progress.quizAnswers[q.id]"
            class="mt-3 rounded-lg p-3 text-xs leading-relaxed"
            :class="
              progress.quizAnswers[q.id] === q.correctId
                ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800/70'
                : 'bg-amber-50 dark:bg-amber-950/35 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800/70'
            "
          >
            <strong>{{ progress.quizAnswers[q.id] === q.correctId ? '答對了！' : `再想一下（正確答案為 ${q.correctId}）：` }}</strong>
            {{ q.explanation }}
          </div>
        </div>
      </div>
    </div>

    <!-- 3. Problems and Applications -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
        <UIcon name="i-lucide-book-open" class="h-4 w-4" />
        <span>Problems and Applications · 精選應用題與分步詳解</span>
      </div>
      <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
        課後應用題詳解
      </h2>
      <p class="mt-1 text-xs sm:text-sm text-slate-500 dark:text-stone-400">
        點選下方題目展開完整的經濟學推導與中點法算式：
      </p>

      <div class="mt-4">
        <UAccordion :items="problemItems" type="multiple" />
      </div>
    </div>
  </section>
</template>
