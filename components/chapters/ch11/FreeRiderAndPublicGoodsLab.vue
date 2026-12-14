<script setup lang="ts">
import {
  computeFireworksMarket,
  computeRoommateMovies,
  formatCh11Currency,
  ROOMMATE_WTPS
} from '~/utils/ch11Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref('fireworks')
const tabs = [
  { label: '小鎮煙火搭便車模擬', value: 'fireworks', icon: 'i-lucide-sparkles' },
  { label: '宿舍租片與偏好揭露', value: 'roommates', icon: 'i-lucide-film' },
  { label: '三大重要公共財與燈塔', value: 'examples', icon: 'i-lucide-landmark' }
]

// Tab 1: Fireworks state
const residents = ref(500)
const valuePerResident = ref(10)
const fireworksCost = ref(1000)
const ticketPrice = ref(5)
const freeRiderPct = ref(90)

const fw = computed(() =>
  computeFireworksMarket({
    residents: residents.value,
    valuePerResident: valuePerResident.value,
    cost: fireworksCost.value,
    ticketPrice: ticketPrice.value,
    freeRiderRate: freeRiderPct.value / 100
  })
)

const svgMaxBar = computed(() =>
  Math.max(fw.value.totalSocialBenefit, fireworksCost.value, fw.value.privateRevenue, 1000)
)

function barHeight(val: number): number {
  const maxH = 140
  return Math.max(4, Math.round((Math.max(0, val) / svgMaxBar.value) * maxH))
}

function applyPreset(preset: 'default' | 'no-freerider' | 'costly') {
  if (preset === 'default') {
    residents.value = 500
    valuePerResident.value = 10
    fireworksCost.value = 1000
    ticketPrice.value = 5
    freeRiderPct.value = 90
  } else if (preset === 'no-freerider') {
    residents.value = 500
    valuePerResident.value = 10
    fireworksCost.value = 1000
    ticketPrice.value = 5
    freeRiderPct.value = 0
  } else {
    residents.value = 500
    valuePerResident.value = 4
    fireworksCost.value = 3000
    ticketPrice.value = 4
    freeRiderPct.value = 80
  }
  emit('complete')
}

// Tab 2: Roommates movies
const movieRentalCost = ref(8)
const moviesResult = computed(() => computeRoommateMovies(movieRentalCost.value))

// Tab 3: Three important public goods + Lighthouse accordion
const publicGoodsAccordion = [
  {
    label: '國防（National Defense）：最經典也最昂貴的公共財',
    icon: 'i-lucide-shield',
    content:
      '一旦國家受到防衛，不可能排除任何單一國民享有安全保障（無排他性），且多一位國民受保護並不會減少其他人的安全感（無敵對性）。美國聯邦政府每年在國防上投入逾 7,000 億美元（平均每人超過 $2,298）；即使主張「小政府」的經濟學家，幾乎也一致同意國防必須由政府以稅收提供。'
  },
  {
    label: '基礎研究（Basic Research）：專利技術 vs. 一般性知識',
    icon: 'i-lucide-flask-conical',
    content:
      '經濟學家將知識分成兩類：「特定技術知識」（如長效電池、微晶片）可申請專利，賦予發明人一段期間的排他權，因此企業有誘因投入研發；但「一般性知識」（如證明一條數學定理或基礎物理定律）無法申請專利，一旦發表就進入全人類共享的知識庫。營利企業傾向搭便車，因此政府透過國家科學基金會（NSF）、國家衛生院（NIH）等機構補助基礎研究，不過國會議員常缺乏科學專業，難以精準判斷最適補助規模與方向。'
  },
  {
    label: '反貧窮計畫（Fighting Poverty）：為什麼私人慈善容易不足？',
    icon: 'i-lucide-hand-heart',
    content:
      '支持政府推動低收入補助（如現金救助、糧食券與社會住宅）的一項重要經濟學論點是：如果多數人都希望生活在「沒有貧窮的社會」，那麼「消滅貧窮」本身就像公共財——無法排除沒捐款的人享受社會安定的好處，也無消費敵對性。若只靠富人自發捐款，人人都有誘因搭別人善心的便車；透過稅收補助弱勢，反而可能讓窮人與納稅人雙雙更滿意。'
  },
  {
    label: '深度案例：燈塔（Lighthouse）一定是公共財嗎？',
    icon: 'i-lucide-lighthouse',
    content:
      '燈塔常被當作公共財的教科書代表，因為過往船長都能免費看燈避開暗礁。但在 19 世紀英國沿海，許多燈塔其實是民營的！燈塔主人不向個別船長收費，而是直接向「附近港口業主」收費——若港口不付錢就關燈，船隻便不敢進港。這說明：判斷某物是否為公共財，關鍵在於「受益者是誰、人數多寡，以及能否設計機制排除未付費者」（就像迪士尼樂園把煙火包進門票裡一樣）。'
  }
]

function onInteract() {
  emit('complete')
}

function resetLab() {
  applyPreset('default')
  movieRentalCost.value = 8
}
</script>

<template>
  <section
    id="sec-public-goods"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="success" variant="subtle" size="sm">公共財 · 搭便車問題</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">Free-Rider Problem</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          大家都想看煙火，為什麼私人企業卻辦不成？
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetLab"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Background story -->
    <div class="rounded-xl border-l-4 border-emerald-400 bg-emerald-50/60 dark:bg-emerald-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 小鎮國慶煙火與創業者 Ellen 的難題
      </div>
      小鎮（Smalltown）的 500 位居民都非常期待國慶夜的煙火秀，每人心中都覺得這場表演值 <strong>$10</strong>（全鎮總價值高達 <strong>$5,000</strong>），而施放煙火的成本只要 <strong>$1,000</strong>。從社會整體來看，花 $1,000 換取 $5,000 效益簡直超划算！但當當地創業者 <strong>Ellen</strong> 試圖賣票舉辦煙火秀時，居民心想：「煙火打在天上，我不買票走出家門一樣看得到！」結果幾乎沒人買票。這種「享受好處卻不願付費」的行為，稱為<strong>搭便車（Free Rider）</strong>。
    </div>

    <UTabs v-model="activeTab" :items="tabs" class="w-full" @update:model-value="onInteract">
      <template #content="{ item }">
        <!-- TAB 1: Fireworks Simulator -->
        <div v-if="item.value === 'fireworks'" class="pt-4 space-y-4">
          <div class="flex flex-wrap gap-2">
            <UButton size="xs" variant="soft" color="primary" @click="applyPreset('default')">
              經典小鎮（90% 搭便車）
            </UButton>
            <UButton size="xs" variant="soft" color="success" @click="applyPreset('no-freerider')">
              遊樂園封閉售票（0% 搭便車）
            </UButton>
            <UButton size="xs" variant="soft" color="error" @click="applyPreset('costly')">
              高成本煙火（效益 &lt; 成本）
            </UButton>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
            <!-- Controls -->
            <div class="lg:col-span-5 space-y-4 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
              <div class="space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-stone-300">
                  <span>小鎮居民人數</span>
                  <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ residents }} 人</span>
                </div>
                <USlider v-model="residents" :min="100" :max="1000" :step="50" color="primary" @update:model-value="onInteract" />
              </div>

              <div class="space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-stone-300">
                  <span>每人對煙火的願付價值</span>
                  <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh11Currency(valuePerResident) }}</span>
                </div>
                <USlider v-model="valuePerResident" :min="2" :max="20" :step="1" color="primary" @update:model-value="onInteract" />
              </div>

              <div class="space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-stone-300">
                  <span>煙火施放總成本</span>
                  <span class="font-bold text-amber-700 dark:text-amber-300">{{ formatCh11Currency(fireworksCost) }}</span>
                </div>
                <USlider v-model="fireworksCost" :min="500" :max="5000" :step="250" color="secondary" @update:model-value="onInteract" />
              </div>

              <div class="space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-stone-300">
                  <span>Ellen 訂定的私人票價</span>
                  <span class="font-bold text-slate-800 dark:text-stone-200">{{ formatCh11Currency(ticketPrice) }}</span>
                </div>
                <USlider v-model="ticketPrice" :min="1" :max="15" :step="1" color="neutral" @update:model-value="onInteract" />
              </div>

              <div class="space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-stone-300">
                  <span>搭便車比例（不買票偷看）</span>
                  <span class="font-bold text-rose-700 dark:text-rose-300">{{ freeRiderPct }}%</span>
                </div>
                <USlider v-model="freeRiderPct" :min="0" :max="100" :step="5" color="error" @update:model-value="onInteract" />
              </div>
            </div>

            <!-- SVG + KPIs -->
            <div class="lg:col-span-7 space-y-4 min-w-0">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
                <svg
                  viewBox="0 0 420 220"
                  class="w-full h-auto max-w-full select-none"
                  role="img"
                  aria-label="煙火社會效益、施放成本與私人門票收入比較圖"
                >
                  <!-- Baseline -->
                  <line x1="40" y1="175" x2="395" y2="175" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />

                  <!-- Bar 1: Total Social Benefit -->
                  <rect
                    x="72"
                    :y="175 - barHeight(fw.totalSocialBenefit)"
                    width="64"
                    :height="barHeight(fw.totalSocialBenefit)"
                    rx="6"
                    fill="#10b981"
                  />
                  <text
                    x="104"
                    :y="168 - barHeight(fw.totalSocialBenefit)"
                    text-anchor="middle"
                    class="fill-emerald-800 dark:fill-emerald-300 font-bold"
                    font-size="11"
                  >
                    {{ formatCh11Currency(fw.totalSocialBenefit) }}
                  </text>
                  <text x="104" y="194" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 font-semibold" font-size="11">
                    社會總效益
                  </text>

                  <!-- Bar 2: Cost -->
                  <rect
                    x="180"
                    :y="175 - barHeight(fireworksCost)"
                    width="64"
                    :height="barHeight(fireworksCost)"
                    rx="6"
                    fill="#f59e0b"
                  />
                  <text
                    x="212"
                    :y="168 - barHeight(fireworksCost)"
                    text-anchor="middle"
                    class="fill-amber-800 dark:fill-amber-300 font-bold"
                    font-size="11"
                  >
                    {{ formatCh11Currency(fireworksCost) }}
                  </text>
                  <text x="212" y="194" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 font-semibold" font-size="11">
                    煙火總成本
                  </text>

                  <!-- Bar 3: Private Ticket Revenue -->
                  <rect
                    x="288"
                    :y="175 - barHeight(fw.privateRevenue)"
                    width="64"
                    :height="barHeight(fw.privateRevenue)"
                    rx="6"
                    :fill="fw.privateProvides ? '#4f46e5' : '#e11d48'"
                  />
                  <text
                    x="320"
                    :y="168 - barHeight(fw.privateRevenue)"
                    text-anchor="middle"
                    :class="fw.privateProvides ? 'fill-indigo-800 dark:fill-indigo-300 font-bold' : 'fill-rose-700 dark:fill-rose-300 font-bold'"
                    font-size="11"
                  >
                    {{ formatCh11Currency(fw.privateRevenue) }}
                  </text>
                  <text x="320" y="194" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 font-semibold" font-size="11">
                    私人售票收入
                  </text>
                  <text x="320" y="209" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400" font-size="10">
                    ({{ fw.willingBuyers }} 人購票)
                  </text>
                </svg>
              </div>

              <!-- KPI Comparison -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  class="rounded-xl border p-3.5"
                  :class="fw.privateProvides ? 'border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30' : 'border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30'"
                >
                  <div class="text-xs text-slate-600 dark:text-stone-400 mb-1">私人市場結果（Ellen 售票）</div>
                  <div
                    class="text-base font-bold"
                    :class="fw.privateProvides ? 'text-indigo-700 dark:text-indigo-300' : 'text-rose-700 dark:text-rose-300'"
                  >
                    利潤 {{ formatCh11Currency(fw.privateProfit) }}
                  </div>
                  <p class="text-xs text-slate-600 dark:text-stone-400 mt-1">
                    {{
                      fw.privateProvides
                        ? '收入足以覆蓋成本，私人企業願意提供煙火秀。'
                        : `有 ${fw.freeRiders} 人搭便車，Ellen 會虧損，因此選擇不舉辦！`
                    }}
                  </p>
                </div>

                <div
                  class="rounded-xl border p-3.5"
                  :class="fw.governmentImprovesWelfare ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30' : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60'"
                >
                  <div class="text-xs text-slate-600 dark:text-stone-400 mb-1">政府稅收方案（每人課稅）</div>
                  <div class="text-base font-bold text-emerald-700 dark:text-emerald-300">
                    每人稅額 {{ formatCh11Currency(fw.taxPerResident, 2) }} → 淨賺
                    {{ formatCh11Currency(fw.netGainPerResidentWithTax, 2) }}
                  </div>
                  <p class="text-xs text-slate-600 dark:text-stone-400 mt-1">
                    {{
                      fw.governmentImprovesWelfare
                        ? `社會淨剩餘 ${formatCh11Currency(fw.netSocialSurplus)}，鎮議會收稅聘請 Ellen 施放，人人皆大歡喜！`
                        : '社會總效益低於施放成本，即使政府收稅舉辦也會造成資源浪費。'
                    }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 2: Roommates Movie Rental -->
        <div v-else-if="item.value === 'roommates'" class="pt-4 space-y-4">
          <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
            四位大學室友週末想在宿舍合租經典電影來看。在宿舍裡，電影放映屬於<strong>小型公共財</strong>（看片無法排除同房室友，且一起看不會減少他人樂趣）。調整每部片的租金，觀察社會最適片數與「平均分攤費用」引發的矛盾：
          </p>

          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-stone-300">
              <span>每部電影租片成本</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh11Currency(movieRentalCost) }} / 部</span>
            </div>
            <USlider v-model="movieRentalCost" :min="4" :max="16" :step="1" color="primary" @update:model-value="onInteract" />
          </div>

          <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
            <table class="w-full text-xs sm:text-sm text-left border-collapse">
              <thead class="bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300">
                <tr>
                  <th class="px-3 py-2.5 font-semibold">電影場次</th>
                  <th v-for="r in ROOMMATE_WTPS" :key="r.name" class="px-3 py-2.5 font-semibold">
                    {{ r.name }}
                  </th>
                  <th class="px-3 py-2.5 font-semibold text-indigo-700 dark:text-indigo-300">四人願付總和（社會效益）</th>
                  <th class="px-3 py-2.5 font-semibold text-amber-700 dark:text-amber-300">租片成本</th>
                  <th class="px-3 py-2.5 font-semibold">是否該租？</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-200 dark:divide-stone-800 bg-white dark:bg-stone-900">
                <tr
                  v-for="(row, idx) in moviesResult.rows"
                  :key="row.movieNumber"
                  :class="row.shouldRent ? 'bg-emerald-50/40 dark:bg-emerald-950/30' : ''"
                >
                  <td class="px-3 py-2 font-medium text-slate-800 dark:text-stone-200">第 {{ row.movieNumber }} 部</td>
                  <td v-for="r in ROOMMATE_WTPS" :key="r.name" class="px-3 py-2 text-slate-600 dark:text-stone-400">
                    ${{ r.wtp[idx] }}
                  </td>
                  <td class="px-3 py-2 font-bold text-indigo-700 dark:text-indigo-300">${{ row.marginalSocialBenefit }}</td>
                  <td class="px-3 py-2 text-amber-700 dark:text-amber-300">${{ row.marginalCost }}</td>
                  <td class="px-3 py-2">
                    <UBadge :color="row.shouldRent ? 'success' : 'neutral'" variant="subtle" size="xs">
                      {{ row.shouldRent ? `值得（+${formatCh11Currency(row.marginalSurplus)}）` : '不值得' }}
                    </UBadge>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div
              v-for="person in moviesResult.equalSplitOutcomes"
              :key="person.name"
              class="rounded-xl border p-3"
              :class="person.netSurplus < 0 ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30' : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900'"
            >
              <div class="text-xs font-bold text-slate-800 dark:text-stone-200">{{ person.name }}</div>
              <div class="text-xs text-slate-500 dark:text-stone-400 mt-1">
                總效益 ${{ person.totalBenefit }} − 均攤 ${{ person.equalCostShare.toFixed(1) }}
              </div>
              <div
                class="text-base font-bold mt-1"
                :class="person.netSurplus < 0 ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'"
              >
                淨剩餘 {{ formatCh11Currency(person.netSurplus, 1) }}
              </div>
            </div>
          </div>

          <UAlert
            color="warning"
            variant="subtle"
            icon="i-lucide-message-square-warning"
            :title="`最適租片數：${moviesResult.optimalMovies} 部（總剩餘 ${formatCh11Currency(moviesResult.maxTotalSurplus)}）— 但誠實揭露為何這麼難？`"
            description="在每部 $8、合租 3 部並平分費用（每人付 $6）下，熱愛電影的 Judd 淨賺 $12，但最不愛看片的 Tim 卻淨虧 -$3！如果改依個人評價比例收費，大家就會刻意「低報」自己有多喜歡電影來少付錢；反過來若約定費用平分，Judd 就會刻意「誇大」願付價格來逼大家多租幾部。這正是公共財供給極難精準定量的核心難題。"
          />
        </div>

        <!-- TAB 3: Three Important Public Goods -->
        <div v-else class="pt-4 space-y-3">
          <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
            現實世界中，哪些最具代表性的服務屬於公共財？點擊下方卡片展開各類公共財的經濟邏輯與制度轉折：
          </p>
          <UAccordion :items="publicGoodsAccordion" type="multiple" />
        </div>
      </template>
    </UTabs>
  </section>
</template>
