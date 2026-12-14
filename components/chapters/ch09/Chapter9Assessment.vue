<script setup lang="ts">
const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch09')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'world-price',
    termEn: 'World Price',
    termZh: '世界價格',
    definition: '某項商品在全球國際市場上普遍通行的市場價格，也是小國開放貿易後國內價格會接軌的水準。',
    example: '例：若全球紡織品通行價格為每件 $40，孤島國開放貿易後，國內售價也會降為 $40。'
  },
  {
    id: 'comparative-advantage-trade',
    termEn: 'Comparative Advantage & Trade Direction',
    termZh: '比較利益與貿易方向',
    definition: '封閉時的國內均衡價格反映本國生產的機會成本：國內價低於世界價代表本國具比較利益（成為出口國）；高於世界價代表外國具比較利益（成為進口國）。',
    example: '例：奧塔卡國西裝國內價 3 盎司黃金高於鄰國 2 盎司黃金，開放後會進口西裝。'
  },
  {
    id: 'small-economy',
    termEn: 'Small-Economy Assumption (Price Taker)',
    termZh: '小國假設（價格接受者）',
    definition: '假設一國在世界市場佔比很小，其貿易政策與進出口量變動不會影響世界價格，因此在圖形上世界價格呈一條水平線。',
    example: '例：小國不論多買或多賣紡織品，國際行情都維持在既定的世界價格不變。'
  },
  {
    id: 'gains-from-trade',
    termEn: 'Gains from Trade (+D)',
    termZh: '貿易利得',
    definition: '開放自由貿易後，無論成為出口國或進口國，贏家的剩餘增加量永遠大於輸家的剩餘減少量，國家總剩餘淨增加的三角形面積即為貿易利得。',
    example: '例：成為進口國時，消費者多賺 B + D、生產者少賺 B，全國淨賺 D。'
  },
  {
    id: 'tariff',
    termEn: 'Tariff',
    termZh: '關稅',
    definition: '政府對國外生產、在國內銷售的進口商品所課徵的稅。它會拉高國內價格、減少進口、保護國內廠商並增加稅收，但造成社會總剩餘下降。',
    example: '例：對進口布料每件課徵 $15 關稅，會使國內售價由 $30 上漲至 $45。'
  },
  {
    id: 'tariff-dwl',
    termEn: 'Deadweight Loss of a Tariff (D + F)',
    termZh: '關稅的無謂損失',
    definition: '關稅扭曲資源配置所造成的效率損失，包含兩塊三角形：D 代表國內高成本廠商「過度生產」的浪費，F 代表國內消費者因漲價而「消費不足」的損失。',
    example: '例：原本可用 $30 進口卻改由成本 $40 的國內廠生產，每件就浪費了 $10 資源。'
  },
  {
    id: 'import-quota',
    termEn: 'Import Quota & License Rent',
    termZh: '進口配額與執照租金',
    definition: '政府直接限制某商品的最高進口數量。它對價格、產量與無謂損失的影響與關稅相同，唯一差別在於面積 E 是變成政府稅收還是進口執照持有人的超額利潤。',
    example: '例：若要求外國廠商「自願出口設限（VER）」，執照利潤會流向外國廠商，使本國福利損失更大。'
  },
  {
    id: 'multilateral-wto',
    termEn: 'Unilateral vs. Multilateral Agreements (GATT / WTO)',
    termZh: '單邊開放與多邊貿易協定',
    definition: '單邊開放指一國自行取消貿易壁壘；多邊協定則是多國透過談判（如 GATT、WTO、NAFTA）同步降稅，政治上能拉攏出口產業共同對抗保護主義遊說。',
    example: '例：二戰後 GATT 與 WTO 透過多邊談判，讓會員國平均關稅從約 40% 大幅降至約 5%。'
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
    question: '1. 若某國目前禁止鋼鐵國際貿易，且該國國內的鋼鐵價格「低於」世界價格，則下列敘述何者正確？',
    options: [
      { id: 'a', text: 'a. 該國在生產鋼鐵上擁有比較利益，開放貿易後會成為鋼鐵出口國' },
      { id: 'b', text: 'b. 該國在生產鋼鐵上擁有比較利益，開放貿易後會成為鋼鐵進口國' },
      { id: 'c', text: 'c. 該國在生產鋼鐵上沒有比較利益，開放貿易後會成為鋼鐵出口國' },
      { id: 'd', text: 'd. 該國在生產鋼鐵上沒有比較利益，開放貿易後會成為鋼鐵進口國' }
    ],
    correctId: 'a',
    explanation: '國內價格低於世界價格，表示該國生產鋼鐵的機會成本比世界平均更低，擁有比較利益；開放貿易後，國內廠商會把握較高的國際行情外銷，成為鋼鐵出口國。'
  },
  {
    id: 'q2',
    question: '2. 當艾克提尼亞國（Ectenia）開放咖啡豆國際貿易後，國內咖啡豆價格下跌。下列何者正確描述該國的情況？',
    options: [
      { id: 'a', text: 'a. 國內咖啡豆產量上升，且成為咖啡豆進口國' },
      { id: 'b', text: 'b. 國內咖啡豆產量上升，且成為咖啡豆出口國' },
      { id: 'c', text: 'c. 國內咖啡豆產量下降，且成為咖啡豆進口國' },
      { id: 'd', text: 'd. 國內咖啡豆產量下降，且成為咖啡豆出口國' }
    ],
    correctId: 'c',
    explanation: '開放貿易後價格下跌，代表世界價格低於原本的國內價格。價格變低會使國內咖啡農減產、消費者多買，不足的缺口由外國進口補足，因此國內產量下降且成為進口國。'
  },
  {
    id: 'q3',
    question: '3. 當一個國家開放某商品的國際貿易並成為「進口國」時，國內福利會如何變化？',
    options: [
      { id: 'a', text: 'a. 生產者剩餘減少，但消費者剩餘與總剩餘雙雙增加' },
      { id: 'b', text: 'b. 生產者剩餘減少、消費者剩餘增加，因此總剩餘的變化無法確定' },
      { id: 'c', text: 'c. 生產者剩餘與總剩餘增加，但消費者剩餘減少' },
      { id: 'd', text: 'd. 生產者剩餘、消費者剩餘與總剩餘全部增加' }
    ],
    correctId: 'a',
    explanation: '成為進口國時國內價格下降，消費者剩餘增加（+(B+D)）、生產者剩餘減少（−B）；由於消費者的獲利大於生產者的損失，國家總剩餘淨增加（+D）。'
  },
  {
    id: 'q4',
    question: '4. 若一個進口某商品的國家對該商品課徵「關稅（Tariff）」，這將會使下列哪一項「增加」？',
    options: [
      { id: 'a', text: 'a. 國內需求量' },
      { id: 'b', text: 'b. 國內供給量' },
      { id: 'c', text: 'c. 國外進口量' },
      { id: 'd', text: 'd. 以上皆是' }
    ],
    correctId: 'b',
    explanation: '關稅會提高國內市場價格（由 Pw 升至 Pw + T）。較高的價格會鼓勵國內廠商增產（國內供給量上升），但同時壓抑國內需求量並使進口量縮水。'
  },
  {
    id: 'q5',
    question: '5. 下列哪一項貿易政策會同時「讓國內生產者獲利、讓國內消費者受損，並且增加貿易量」？',
    options: [
      { id: 'a', text: 'a. 在進口國提高關稅' },
      { id: 'b', text: 'b. 在進口國調降關稅' },
      { id: 'c', text: 'c. 當世界價格高於國內價格時，開始開放自由貿易' },
      { id: 'd', text: 'd. 當世界價格低於國內價格時，開始開放自由貿易' }
    ],
    correctId: 'c',
    explanation: '當世界價格高於國內價格時開放貿易，國內價格會上漲至世界價格：國內生產者因高價受惠、消費者因高價受損，且該國開始大量出口，貿易量增加。（選項 a 雖讓生產者獲利、消費者受損，但會「減少」貿易量。）'
  },
  {
    id: 'q6',
    question: '6. 「課徵關稅」與「免費發放進口配額執照」之間最主要的差異，在於關稅能增加下列何者？',
    options: [
      { id: 'a', text: 'a. 消費者剩餘' },
      { id: 'b', text: 'b. 生產者剩餘' },
      { id: 'c', text: 'c. 國際貿易量' },
      { id: 'd', text: 'd. 政府稅收' }
    ],
    correctId: 'd',
    explanation: '關稅與等量進口配額對國內價格、消費者剩餘、生產者剩餘與無謂損失的影響完全相同；唯一核心差異在於面積 E：關稅會替政府帶來稅收，而免費發放的配額則把這筆盈餘送給持有進口執照的人。'
  }
]

function selectQuizOption(q: QuizQuestion, optId: string) {
  const nextAnswers = { ...progress.value.quizAnswers, [q.id]: optId }
  const nextCorrect = quizQuestions.filter(item => nextAnswers[item.id] === item.correctId).length
  saveQuizAnswer(q.id, optId, nextCorrect)
  emit('complete')
}

const correctCount = computed(() =>
  quizQuestions.filter(q => progress.value.quizAnswers[q.id] === q.correctId).length
)

const problems = [
  {
    label: '習題 1 · Textilia 國 T 恤開放貿易的剩餘計算',
    content:
      '【題目情境】Textilia 國原本禁止成衣進口，封閉均衡時每件 T 恤 $20、均衡數量為 300 萬件。某天總統決定開放國際貿易，國內價格降至世界價格 $16；此時國內消費量升至 400 萬件，國內產量降至 100 萬件。請計算開放貿易後消費者剩餘、生產者剩餘與總剩餘的變動量。\n\n【分步詳解】\n1. 進口量＝國內需求量 − 國內供給量 ＝ 400 萬 − 100 萬 ＝ 300 萬件。\n2. 消費者剩餘變動（梯形面積）：價格由 $20 降至 $16（降幅 $4），需求量由 300 萬增至 400 萬，故 ΔCS ＝ ½ × (300萬 + 400萬) × $4 ＝ +$1,400 萬。\n3. 生產者剩餘變動（梯形面積）：價格降幅 $4，供給量由 300 萬降至 100 萬，故 ΔPS ＝ −½ × (100萬 + 300萬) × $4 ＝ −$800 萬。\n4. 總剩餘淨變動（貿易利得三角形）：ΔTS ＝ ΔCS + ΔPS ＝ +$1,400 萬 − $800 萬 ＝ +$600 萬（也可直接算三角形 ½ × 進口量 300 萬 × 價差 $4 ＝ +$600 萬）。'
  },
  {
    label: '習題 2 · Kawmin 小國軟糖市場：封閉、自由貿易與 $1 關稅全解析',
    content:
      '【題目情境】小國 Kawmin 的軟糖國內需求為 Qd = 8 − P、供給為 Qs = P（P 為每袋美元，Q 為袋數），世界價格為每袋 $1。請比較（a）封閉市場、（b）自由貿易、（c）課徵每袋 $1 進口關稅的均衡與剩餘。\n\n【分步詳解】\n(a) 封閉市場：8 − P = P → P* = $4、Q* = 4 袋。CS = ½ × (8 − 4) × 4 = $8；PS = ½ × 4 × 4 = $8；TS = $16。\n(b) 自由貿易（Pw = $1）：Qd = 7、Qs = 1、進口量 = 6 袋。CS = ½ × (8 − 1) × 7 = $24.5；PS = ½ × 1 × 1 = $0.5；TS = $25。開放貿易的淨利得為 $25 − $16 = +$9。\n(c) 課徵 $1 關稅（課稅後 P = $2）：Qd = 6、Qs = 2、進口量縮為 4 袋。CS = ½ × (8 − 2) × 6 = $18；PS = ½ × 2 × 2 = $2；政府關稅收入 = $1 × 4 = $4；TS = $18 + $2 + $4 = $24。\n(d) 關稅的無謂損失：總剩餘從 $25 降至 $24，DWL = $1（其中過度生產三角形 D = ½ × (2−1) × $1 = $0.5，消費不足三角形 F = ½ × (7−6) × $1 = $0.5）。'
  },
  {
    label: '習題 3 · 電視機世界價格下跌 $100：科技進步 vs. 外國政府補貼',
    content:
      '【題目情境】假設美國是電視機進口國，原先每年購買 100 萬台（國產 40 萬台、進口 60 萬台）。若日本廠商技術突破使世界價格下跌 $100，美國消費量增至 120 萬台（國產 20 萬台、進口 100 萬台）。(a) 計算降價帶來的剩餘變動；(b) 若美國課 $100 關稅抵銷降價，稅收與無謂損失各為多少？(c) 若降價其實來自日本政府每台 $100 的出口補貼，結論會改變嗎？\n\n【分步詳解】\n(a) ΔCS = ½ × (100萬 + 120萬) × $100 = +$1.1 億；ΔPS = −½ × (40萬 + 20萬) × $100 = −$3,000 萬；美國總剩餘淨增 ΔTS = +$8,000 萬。\n(b) 若課 $100 關稅，價格回到原本水準，進口量退回 60 萬台：政府稅收 = $100 × 60 萬 = $6,000 萬；無謂損失 = 過度生產 ½ × 20萬 × $100 ($1,000萬) + 消費不足 ½ × 20萬 × $100 ($1,000萬) = $2,000 萬。從美國整體福利來看並非好政策，但國內電視機製造商會大力支持。\n(c) 結論不變！即使降價源自日本政府補貼，負擔成本的是日本納稅人，美國消費者享受到的淨利得依然大於美國廠商的損失。'
  },
  {
    label: '習題 4 · 出口國課徵「穀物出口稅」會發生什麼事？',
    content:
      '【題目情境】某穀物出口大國擔心穀物大量出口推升國內糧價，決定對穀物出口課徵「出口稅（Export Tax）」。這對國內糧價、國內消費者、國內農民、政府稅收與國家總福利有何影響？\n\n【分步詳解】\n1. 價格與數量：出口稅讓農民外銷實拿的價格下降（變成 Pw − T），因此國內市場價格跟著從 Pw 降至 Pw − T。低價使國內需求量增加、國內產量減少、出口量縮小。\n2. 贏家與輸家：國內消費者因糧價變便宜而受惠（CS 增加）；國內農民因售價變低而受損（PS 大幅減少）；政府獲得出口稅收（出口量 × 單位稅額）。\n3. 總福利：如同進口關稅，出口稅扭曲了國內外的價格訊號，造成「國內生產不足」與「國內過度消費」兩個無謂損失三角形，國家整體總剩餘仍淨減少。'
  }
]
</script>

<template>
  <section id="sec-assessment" class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-8">
    <!-- Header -->
    <div>
      <div class="flex flex-wrap items-center gap-2 mb-1">
        <UBadge color="primary" variant="subtle" size="sm">學習檢核 · 自我評量</UBadge>
        <UBadge color="success" variant="soft" size="sm">
          隨堂測驗答對 {{ correctCount }} / {{ quizQuestions.length }}
        </UBadge>
      </div>
      <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
        核心概念字卡、隨堂測驗與應用習題
      </h2>
    </div>

    <!-- 1. Key Concepts Flashcards -->
    <div>
      <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200 mb-3 flex items-center gap-2">
        <UIcon name="i-lucide-layers" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        核心概念翻轉字卡（點擊卡片翻面查看定義與生活案例）
      </h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all cursor-pointer min-h-[144px] flex flex-col justify-between"
          :class="
            flippedCards[card.id]
              ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/60 dark:bg-indigo-950/40 shadow-xs'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="toggleCard(card.id)"
        >
          <template v-if="!flippedCards[card.id]">
            <div>
              <div class="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                {{ card.termEn }}
              </div>
              <div class="mt-1.5 text-base font-bold text-slate-900 dark:text-stone-100">
                {{ card.termZh }}
              </div>
            </div>
            <div class="mt-4 flex items-center gap-1 text-xs text-slate-500 dark:text-stone-400">
              <UIcon name="i-lucide-refresh-cw" class="w-3.5 h-3.5" />
              點擊翻看定義與範例
            </div>
          </template>
          <template v-else>
            <div class="space-y-2">
              <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300">{{ card.termZh }}</div>
              <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">{{ card.definition }}</p>
              <p class="text-xs text-emerald-800 dark:text-emerald-300 bg-white/80 dark:bg-stone-900/80 rounded-lg px-2.5 py-1.5 border border-emerald-100 dark:border-emerald-900/60">
                {{ card.example }}
              </p>
            </div>
          </template>
        </button>
      </div>
    </div>

    <!-- 2. Quick Check Multiple Choice -->
    <div>
      <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200 mb-3 flex items-center gap-2">
        <UIcon name="i-lucide-check-circle-2" class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
        隨堂選擇題（即時回饋並自動儲存作答紀錄）
      </h3>
      <div class="space-y-4">
        <div
          v-for="q in quizQuestions"
          :key="q.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3"
        >
          <div class="text-sm font-semibold text-slate-900 dark:text-stone-100 leading-relaxed">
            {{ q.question }}
          </div>
          <div class="grid grid-cols-1 gap-2">
            <button
              v-for="opt in q.options"
              :key="opt.id"
              type="button"
              class="text-left rounded-lg border px-3.5 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer"
              :class="[
                progress.quizAnswers[q.id] === opt.id
                  ? opt.id === q.correctId
                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                    : 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold'
                  : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
              ]"
              @click="selectQuizOption(q, opt.id)"
            >
              {{ opt.text }}
            </button>
          </div>
          <div
            v-if="progress.quizAnswers[q.id]"
            class="rounded-lg p-3 text-xs sm:text-sm leading-relaxed"
            :class="
              progress.quizAnswers[q.id] === q.correctId
                ? 'bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 text-emerald-900 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/70 text-rose-900 dark:text-rose-200'
            "
          >
            <strong>{{ progress.quizAnswers[q.id] === q.correctId ? '答對了！' : '再檢視一下：' }}</strong>
            {{ q.explanation }}
          </div>
        </div>
      </div>
    </div>

    <!-- 3. Problems and Applications -->
    <div>
      <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200 mb-3 flex items-center gap-2">
        <UIcon name="i-lucide-calculator" class="w-4 h-4 text-amber-600 dark:text-amber-400" />
        精選應用習題（點擊展開完整數值與政策詳解）
      </h3>
      <UAccordion
        :items="problems"
        type="multiple"
        :ui="{
          body: 'whitespace-pre-line text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300 bg-stone-50/60 dark:bg-stone-800/60 rounded-b-xl px-4 py-3'
        }"
        @update:model-value="emit('complete')"
      />
    </div>
  </section>
</template>
