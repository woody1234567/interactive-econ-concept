<script setup lang="ts">
import { computed, ref } from 'vue'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch24')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'cpi',
    termEn: 'Consumer Price Index (CPI)',
    termZh: '消費者物價指數',
    definition: '衡量一般典型消費者所購買的一籃固定商品與服務整體成本的物價指標；基期數值固定為 100。',
    example: '例：若固定購物籃在基期花 $8、今年花 $14，今年 CPI = (14 ÷ 8) × 100 = 175。'
  },
  {
    id: 'inflation-rate',
    termEn: 'Inflation Rate',
    termZh: '通貨膨脹率',
    definition: '整體物價指數相較於前一期變動的百分比，用來衡量生活成本上升的速度。',
    example: '例：CPI 由去年的 175 升至今年的 250，通膨率 = (250 − 175) ÷ 175 × 100% ≈ 42.9%。'
  },
  {
    id: 'ppi',
    termEn: 'Producer Price Index (PPI)',
    termZh: '生產者物價指數',
    definition: '衡量「廠商」而非家庭所購買的一籃商品與服務（原料、中間財）的整體成本。',
    example: '例：因廠商成本上漲常會轉嫁給消費者，PPI 走勢常被用來預測未來的 CPI 變化。'
  },
  {
    id: 'substitution-bias',
    termEn: 'Substitution Bias',
    termZh: '替代偏誤',
    definition: 'CPI 採用固定購物籃，忽略消費者在部分商品漲價時會改買相對便宜替代品的行為，因而高估生活成本增幅。',
    example: '例：蘋果大漲時消費者改買水梨，但固定籃子仍假設家庭照常購買大量高價蘋果。'
  },
  {
    id: 'indexation',
    termEn: 'Indexation & COLA',
    termZh: '指數化與生活成本調整',
    definition: '透過法律或合約規定，將某筆金額依物價指數自動校正通膨影響的機制；工資合約中的條款稱為生活成本津貼（COLA）。',
    example: '例：社會安全退休金與部分所得稅級距每年依 CPI 漲幅自動調升。'
  },
  {
    id: 'nominal-interest',
    termEn: 'Nominal Interest Rate',
    termZh: '名目利率',
    definition: '銀行或金融市場通常公布的表面利率，未扣除通貨膨脹影響，衡量帳戶裡「貨幣數字」的成長速度。',
    example: '例：存 $1,000 一年後領回 $1,100，名目利率就是 10%。'
  },
  {
    id: 'real-interest',
    termEn: 'Real Interest Rate',
    termZh: '實質利率',
    definition: '扣除通貨膨脹影響後的利率（近似等於名目利率減去通膨率），衡量存款「實質購買力」的成長速度。',
    example: '例：名目利率 10%、通膨率 12% 時，實質利率約 −2%，代表能買到的商品變少了。'
  },
  {
    id: 'core-inflation',
    termEn: 'Core Inflation',
    termZh: '核心通貨膨脹率',
    definition: '剔除短期價格波動劇烈的食物與能源項目後計算出的通膨指標，用來觀察更穩定的長期物價趨勢。',
    example: '例：即使國際油價單月劇烈波動，央行仍會盯緊核心通膨來決定利率政策。'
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
    id: 'ch24-q1',
    question: '1. 消費者物價指數（CPI）所衡量的經濟現象，最接近下列哪一個總體經濟指標？',
    options: [
      { id: 'a', text: '名目 GDP（Nominal GDP）' },
      { id: 'b', text: '實質 GDP（Real GDP）' },
      { id: 'c', text: 'GDP 平減指數（GDP Deflator）' },
      { id: 'd', text: '失業率（Unemployment Rate）' }
    ],
    correctId: 'c',
    explanation: 'CPI 與 GDP 平減指數都是用來衡量經濟體「整體物價水準」的指標，只是涵蓋的商品範圍與加權方式有所不同。'
  },
  {
    id: 'ch24-q2',
    question: '2. 在編製典型消費者的 CPI 購物籃時，佔比權重最大的是哪一個類別？',
    options: [
      { id: 'a', text: '飲食與飲料（Food and beverages）' },
      { id: 'b', text: '居住（Housing）' },
      { id: 'c', text: '醫療保健（Medical care）' },
      { id: 'd', text: '服飾鞋包（Apparel）' }
    ],
    correctId: 'b',
    explanation: '居住（包含房租與設算租金、水電燃料與家具）佔典型消費者預算約 41%，遠高於交通（17%）與飲食（15%）。'
  },
  {
    id: 'ch24-q3',
    question: '3. 如果一家位於賓州的美國槍枝製造商調高賣給美國陸軍的步槍售價，這波漲價會使哪個指標上升？',
    options: [
      { id: 'a', text: 'CPI 與 GDP 平減指數同時上升' },
      { id: 'b', text: 'CPI 與 GDP 平減指數都不受影響' },
      { id: 'c', text: 'CPI 上升，但 GDP 平減指數不變' },
      { id: 'd', text: 'GDP 平減指數上升，但 CPI 不變' }
    ],
    correctId: 'd',
    explanation: '美國國內製造的軍用步槍屬於美國 GDP，因此推升 GDP 平減指數；但一般家庭不會購買軍用步槍，故不計入 CPI。'
  },
  {
    id: 'ch24-q4',
    question: '4. 由於消費者在部分商品大漲時會改買相對便宜的替代品，這會造成什麼統計偏誤？',
    options: [
      { id: 'a', text: 'CPI 會高估通貨膨脹率' },
      { id: 'b', text: 'CPI 會低估通貨膨脹率' },
      { id: 'c', text: 'GDP 平減指數會系統性高估通貨膨脹率' },
      { id: 'd', text: 'GDP 平減指數會系統性低估通貨膨脹率' }
    ],
    correctId: 'a',
    explanation: '固定購物籃假設消費者繼續以原數量購買漲價商品，忽略替代行為，因此 CPI 會高估真實生活成本的漲幅（替代偏誤）。'
  },
  {
    id: 'ch24-q5',
    question: '5. 如果 1980 年的 CPI 是 200、今天的 CPI 是 300，那麼 1980 年的 $600 相當於今天的多少購買力？',
    options: [
      { id: 'a', text: '$400' },
      { id: 'b', text: '$500' },
      { id: 'c', text: '$700' },
      { id: 'd', text: '$900' }
    ],
    correctId: 'd',
    explanation: '今日等值金額 = $600 × (300 ÷ 200) = $600 × 1.5 = $900。'
  },
  {
    id: 'ch24-q6',
    question: '6. 你將 $2,000 存入銀行帳戶，一年後領回 $2,100；同時期 CPI 從 200 升至 204。這段期間的名目利率與實質利率分別約為多少？',
    options: [
      { id: 'a', text: '名目 1%，實質 5%' },
      { id: 'b', text: '名目 3%，實質 5%' },
      { id: 'c', text: '名目 5%，實質 1%' },
      { id: 'd', text: '名目 5%，實質 3%' }
    ],
    correctId: 'd',
    explanation: '名目利率 = ($2,100 − $2,000) ÷ $2,000 = 5%；通膨率 = (204 − 200) ÷ 200 = 2%；因此實質利率 ≈ 5% − 2% = 3%。'
  }
]

const selectAnswer = (q: QuizQuestion, optionId: string) => {
  const nextAnswers = { ...progress.value.quizAnswers, [q.id]: optionId }
  const nextCorrectCount = quizQuestions.filter((item) => nextAnswers[item.id] === item.correctId).length
  saveQuizAnswer(q.id, optionId, nextCorrectCount)
  emit('complete')
}

const correctCount = computed(() =>
  quizQuestions.filter((q) => progress.value.quizAnswers[q.id] === q.correctId).length
)

const answeredCount = computed(() =>
  quizQuestions.filter((q) => Boolean(progress.value.quizAnswers[q.id])).length
)

const problemItems = [
  {
    label: '應用題 1：蔬菜國（Vegopia）的 CPI 與通膨率計算',
    content:
      '【題目數據】蔬菜國居民只買花椰菜、青花菜與胡蘿蔔。2013 年花 $200 買 100 顆花椰菜、$75 買 50 把青花菜、$50 買 500 根胡蘿蔔。2014 年花 $225 買 75 顆花椰菜、$120 買 80 把青花菜、$100 買 500 根胡蘿蔔。以 2013 年為基期計算 CPI 與 2014 年通膨率。\n\n【分步解析】\n① 先求各年單價：2013 年花椰菜 $2.00、青花菜 $1.50、胡蘿蔔 $0.10；2014 年花椰菜 $3.00、青花菜 $1.50、胡蘿蔔 $0.20。\n② 固定 2013 年購物籃（100 顆花椰菜、50 把青花菜、500 根胡蘿蔔）：\n   • 2013 年成本 = $200 + $75 + $50 = $325 → CPI = 100。\n   • 2014 年成本 = 100×$3 + 50×$1.5 + 500×$0.2 = $300 + $75 + $100 = $475。\n③ 2014 年 CPI = ($475 ÷ $325) × 100 ≈ 146.15。\n④ 2014 年通膨率 = (146.15 − 100) ÷ 100 = +46.15%。'
  },
  {
    label: '應用題 2：卡拉 OK 與 CD 小國 — CPI vs. GDP 平減指數比較',
    content:
      '【題目數據】某十人小國只生產並消費卡拉 OK 機與 CD：2014 年產銷 10 台卡拉 OK（$40）與 30 張 CD（$10）；2015 年產銷 12 台卡拉 OK（$60）與 50 張 CD（$12）。以 2014 年為基期，固定購物籃為 1 台卡拉 OK 與 3 張 CD，比較兩指標的 2015 年通膨率。\n\n【分步解析】\n① CPI 法（固定籃子）：2014 年成本 = 1×$40 + 3×$10 = $70；2015 年成本 = 1×$60 + 3×$12 = $96。CPI = (96 ÷ 70) × 100 = 137.14 → 通膨率 +37.14%。\n② GDP 平減指數法（當期產出）：2015 年名目 GDP = 12×$60 + 50×$12 = $1,320；2015 年實質 GDP（以 2014 價格計）= 12×$40 + 50×$10 = $980。GDP 平減指數 = (1,320 ÷ 980) × 100 = 134.69 → 通膨率 +34.69%。\n③ 差異原因：2015 年 CD 漲幅較小（+20%，低於卡拉 OK 的 +50%）但產量大增，GDP 平減指數自動調高了 CD 的權重，因此算出的通膨率較低。'
  },
  {
    label: '應用題 3：糖果條漲了 6 倍，實質價格真的漲了 6 倍嗎？',
    content:
      '【題目數據】某段長時期內，一條糖果從 $0.20 漲到 $1.20，同一時期整體 CPI 從 150 上升至 300。扣除整體通膨後，糖果條的實質價格變化為何？\n\n【分步解析】\n① 整體物價水準膨脹倍數 = 300 ÷ 150 = 2 倍。\n② 將過去的 $0.20 換算成今日等值幣值 = $0.20 × (300 ÷ 150) = $0.40。\n③ 比較今日實際售價 $1.20 與等值原價 $0.40：$1.20 ÷ $0.40 = 3 倍（實質上漲 200%）。雖然名目看似漲了 6 倍，但其中一半來自整體通膨，實質價格是漲為原來的 3 倍。'
  },
  {
    label: '應用題 4：社會安全退休金指數化與長者真實生活成本',
    content:
      '【題目思考】多數經濟學家認為 CPI 略為高估真實通膨。若長者消費籃與一般人相同，依 CPI 調漲退休金會使長者生活水準逐年略微改善。但現實中長者醫療支出佔比遠高於年輕人，且醫療通膨往往高於整體 CPI，該如何判斷長者生活是否改善？\n\n【分步解析】\n① 必須為高齡族群編製專屬的「銀髮消費購物籃」（提高醫療保健權重、調整交通與教育權重），再計算高齡專屬物價指數（實務上美國勞工統計局便有研究用的 CPI-E）。\n② 只有當整體 CPI 的調漲幅度大於「高齡專屬購物籃的真實生活成本漲幅」時，退休金的實質購買力才真正提升；反之若醫療漲幅壓過 CPI 高估偏誤，長者實質購買力仍可能下降。'
  }
]
</script>

<template>
  <section id="sec-assessment" class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 space-y-8">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="success" variant="subtle" size="sm">總結評量 · 觀念檢核</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">字卡 · 測驗 · 實戰詳解</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          六、核心概念字卡、隨堂測驗與綜合應用題
        </h2>
      </div>
      <UBadge color="primary" variant="subtle" size="md">
        隨堂測驗得分：{{ correctCount }} / {{ quizQuestions.length }}（已作答 {{ answeredCount }} 題）
      </UBadge>
    </div>

    <!-- 1. Flashcards -->
    <div>
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h3 class="text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
          <UIcon name="i-lucide-layers" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          核心概念翻轉字卡（點擊卡片查看定義與生活實例）
        </h3>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all cursor-pointer min-h-[136px] flex flex-col justify-between"
          :class="
            flippedIds[card.id]
              ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/60 dark:bg-indigo-950/40 shadow-sm'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="toggleCard(card.id)"
        >
          <template v-if="!flippedIds[card.id]">
            <div>
              <div class="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {{ card.termEn }}
              </div>
              <div class="text-base font-bold text-slate-900 dark:text-stone-100 mt-1">
                {{ card.termZh }}
              </div>
            </div>
            <div class="text-xs text-slate-400 dark:text-stone-500 flex items-center gap-1 mt-4">
              <UIcon name="i-lucide-rotate-cw" class="w-3.5 h-3.5" />
              點擊翻看白話解釋
            </div>
          </template>
          <template v-else>
            <div class="space-y-1.5">
              <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300">{{ card.termZh }}</div>
              <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">{{ card.definition }}</p>
              <p class="text-[11px] text-slate-500 dark:text-stone-400 leading-relaxed pt-1 border-t border-indigo-200/70 dark:border-indigo-800/60">
                {{ card.example }}
              </p>
            </div>
          </template>
        </button>
      </div>
    </div>

    <!-- 2. Quick Check Multiple Choice -->
    <div class="pt-6 border-t border-stone-200 dark:border-stone-800 space-y-4">
      <h3 class="text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
        <UIcon name="i-lucide-check-square" class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
        隨堂單選測驗（作答紀錄將自動儲存）
      </h3>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div
          v-for="q in quizQuestions"
          :key="q.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3"
        >
          <div class="text-xs sm:text-sm font-bold text-slate-900 dark:text-stone-100 leading-relaxed">
            {{ q.question }}
          </div>

          <div class="space-y-2">
            <button
              v-for="opt in q.options"
              :key="opt.id"
              type="button"
              class="w-full text-left rounded-lg border px-3 py-2 text-xs sm:text-sm transition-all cursor-pointer flex items-start gap-2"
              :class="
                progress.quizAnswers[q.id] === opt.id
                  ? opt.id === q.correctId
                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                    : 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold'
                  : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
              "
              @click="selectAnswer(q, opt.id)"
            >
              <span class="uppercase font-bold text-xs mt-0.5">{{ opt.id }}.</span>
              <span>{{ opt.text }}</span>
            </button>
          </div>

          <div
            v-if="progress.quizAnswers[q.id]"
            class="rounded-lg p-3 text-xs leading-relaxed border"
            :class="
              progress.quizAnswers[q.id] === q.correctId
                ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-300'
                : 'bg-rose-50 dark:bg-rose-950/35 border-rose-200 dark:border-rose-800/70 text-rose-800 dark:text-rose-300'
            "
          >
            <strong>{{ progress.quizAnswers[q.id] === q.correctId ? '答對了！' : '答錯了，正確答案為 ' + q.correctId.toUpperCase() + '：' }}</strong>
            {{ q.explanation }}
          </div>
        </div>
      </div>
    </div>

    <!-- 3. Problems and Applications -->
    <div class="pt-6 border-t border-stone-200 dark:border-stone-800 space-y-3">
      <h3 class="text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
        <UIcon name="i-lucide-calculator" class="w-4 h-4 text-amber-600 dark:text-amber-400" />
        實戰應用題（點擊展開完整分步詳解）
      </h3>

      <UAccordion
        :items="problemItems"
        type="multiple"
        @update:model-value="emit('complete')"
      >
        <template #content="{ item }">
          <div class="whitespace-pre-line text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed px-1 pb-3">
            {{ item.content }}
          </div>
        </template>
      </UAccordion>
    </div>
  </section>
</template>
