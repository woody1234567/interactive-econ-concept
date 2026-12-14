<script setup lang="ts">
import { computed, ref } from 'vue'
import { computeCompetitiveRevenueTable, formatCh14Currency } from '~/utils/ch14Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const hasInteracted = ref(false)
const markDone = () => {
  if (!hasInteracted.value) {
    hasInteracted.value = true
    emit('complete')
  }
}

// Part 1: Gas station vs Water company 20% price hike comparator
type MarketCaseKey = 'gas' | 'water'
const activeCase = ref<MarketCaseKey>('gas')

const marketCases: Record<
  MarketCaseKey,
  {
    title: string
    badge: string
    badgeColor: 'primary' | 'warning'
    firmsText: string
    productText: string
    salesDropPct: number
    powerLevel: string
    reaction: string
    takeaway: string
  }
> = {
  gas: {
    title: '街角加油站（完全競爭市場）',
    badge: '價格接受者 Price Taker',
    badgeColor: 'primary',
    firmsText: '同一區有十多家加油站彼此競爭',
    productText: '95 無鉛汽油幾乎完全相同（高度同質）',
    salesDropPct: 92,
    powerLevel: '極低（幾乎無定價權）',
    reaction: '一旦漲價 20%，車主立刻轉往轉角另一家加油站，銷量瞬間暴跌。',
    takeaway: '在競爭市場中，單一廠商無法單方面提高價格；想賣多少都只能接受市場行情。'
  },
  water: {
    title: '地方自來水公司（獨佔市場）',
    badge: '具市場勢力 Market Power',
    badgeColor: 'warning',
    firmsText: '全鎮只有唯一一家自來水供應商',
    productText: '生活用水缺乏相近替代品',
    salesDropPct: 8,
    powerLevel: '高（可影響市場價格）',
    reaction: '漲價 20% 後，居民頂多少澆幾次草坪或換省水蓮蓬頭，總用水量只微幅下降。',
    takeaway: '當賣家極少且無替代品時，廠商才具備「市場勢力（Market Power）」能主動定價。'
  }
}

const currentCase = computed(() => marketCases[activeCase.value])

// Part 2: Three conditions of perfect competition
const selectedCondition = ref<'many' | 'identical' | 'entry'>('many')

const conditions = [
  {
    key: 'many' as const,
    icon: 'i-lucide-users',
    title: '眾多買家與賣家',
    role: '造就價格接受者',
    detail: '每位買家與賣家的交易量相對於整個市場微不足道，單一個體的買賣決策都無法撼動市場價格。'
  },
  {
    key: 'identical' as const,
    icon: 'i-lucide-copy-check',
    title: '商品高度同質',
    role: '造就價格接受者',
    detail: '不同賣家提供的商品幾乎沒有差異（例如新鮮原乳、小麥）。若某家敢賣得比市價貴，顧客立刻跑光；也沒必要削價競爭。'
  },
  {
    key: 'entry' as const,
    icon: 'i-lucide-door-open',
    title: '廠商可自由進出市場',
    role: '決定長期均衡',
    detail: '短期內就算沒有此條件，廠商依然是價格接受者；但只要長期能自由開業與收攤，進出機制就會把市場推向長期零經濟利潤均衡。'
  }
]

// Part 3: Vaca Family Dairy Farm revenue simulator
const milkPrice = ref(6)
const selectedQty = ref(4)

const revenueRows = computed(() => computeCompetitiveRevenueTable(milkPrice.value, 8))
const selectedRow = computed(() => revenueRows.value[selectedQty.value - 1] ?? revenueRows.value[0]!)
const doubledQty = computed(() => Math.min(8, selectedQty.value * 2))
const doubledRow = computed(() => revenueRows.value[doubledQty.value - 1]!)

// SVG mapping for TR chart (viewBox 0 0 360 220)
const trSvg = { left: 46, right: 336, top: 20, bottom: 184 }
const maxTR = 80 // $10 * 8 gallons
const mapX = (q: number) => trSvg.left + (q / 8) * (trSvg.right - trSvg.left)
const mapTrY = (tr: number) => trSvg.bottom - (Math.min(maxTR, tr) / maxTR) * (trSvg.bottom - trSvg.top)

const trLinePath = computed(() => {
  return `M ${mapX(0)} ${mapTrY(0)} L ${mapX(8)} ${mapTrY(milkPrice.value * 8)}`
})

const selectCase = (key: MarketCaseKey) => {
  activeCase.value = key
  markDone()
}

const selectCondition = (key: 'many' | 'identical' | 'entry') => {
  selectedCondition.value = key
  markDone()
}

const onParamChange = () => {
  markDone()
}

const resetDefaults = () => {
  activeCase.value = 'gas'
  selectedCondition.value = 'many'
  milkPrice.value = 6
  selectedQty.value = 4
}
</script>

<template>
  <section
    id="sec-market-revenue"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
          核心概念 · 市場結構與收益特性
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          1. 什麼是競爭市場？價格接受者的收益法則
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetDefaults"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 漲價 20% 的兩種命運
      </div>
      想像你住的小鎮上有十幾家加油站，但只有一家自來水公司。如果街角加油站明天突然把油價調高 20%，車主只要多開兩分鐘就能去別家加滿，這家加油站幾乎會失去所有生意；但若自來水公司調漲水費 20%，居民雖然會減少澆花、換裝省水蓮蓬頭，卻不可能輕易斷水或換一家買。這正是「<strong>競爭市場（Competitive Market）</strong>」與「<strong>市場勢力（Market Power）</strong>」的分水嶺。
    </div>

    <!-- Interactive 1: Price Hike Comparator -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div class="text-sm font-bold text-slate-800 dark:text-stone-200">
          情境對照：同時漲價 20%，誰的客人跑光了？
        </div>
        <div class="flex flex-wrap gap-2">
          <UButton
            size="xs"
            :color="activeCase === 'gas' ? 'primary' : 'neutral'"
            :variant="activeCase === 'gas' ? 'solid' : 'soft'"
            icon="i-lucide-fuel"
            @click="selectCase('gas')"
          >
            街角加油站
          </UButton>
          <UButton
            size="xs"
            :color="activeCase === 'water' ? 'warning' : 'neutral'"
            :variant="activeCase === 'water' ? 'solid' : 'soft'"
            icon="i-lucide-droplets"
            @click="selectCase('water')"
          >
            自來水公司
          </UButton>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div class="lg:col-span-7 space-y-2.5 min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ currentCase.title }}</span>
            <UBadge :color="currentCase.badgeColor" variant="subtle" size="sm">
              {{ currentCase.badge }}
            </UBadge>
          </div>
          <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
            {{ currentCase.reaction }}
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-2.5">
              <div class="text-slate-500 dark:text-stone-400">賣家數量</div>
              <div class="font-semibold text-slate-800 dark:text-stone-200 mt-0.5">{{ currentCase.firmsText }}</div>
            </div>
            <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-2.5">
              <div class="text-slate-500 dark:text-stone-400">市場勢力</div>
              <div class="font-semibold text-slate-800 dark:text-stone-200 mt-0.5">{{ currentCase.powerLevel }}</div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3 min-w-0">
          <div class="flex items-center justify-between text-xs">
            <span class="font-semibold text-slate-700 dark:text-stone-300">漲價 20% 後的銷量流失幅度</span>
            <span
              class="font-bold text-base"
              :class="activeCase === 'gas' ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'"
            >
              -{{ currentCase.salesDropPct }}%
            </span>
          </div>
          <div class="h-3 w-full rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
            <div
              class="h-full rounded-full transition-all duration-300"
              :class="activeCase === 'gas' ? 'bg-rose-500' : 'bg-amber-500'"
              :style="{ width: `${currentCase.salesDropPct}%` }"
            />
          </div>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
            {{ currentCase.takeaway }}
          </p>
        </div>
      </div>
    </div>

    <!-- Interactive 2: Three Conditions of Perfect Competition -->
    <div class="space-y-2.5">
      <div class="text-sm font-bold text-slate-800 dark:text-stone-200">
        完全競爭市場（Perfectly Competitive Market）的三項特徵
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          v-for="item in conditions"
          :key="item.key"
          type="button"
          class="text-left rounded-xl border p-3.5 transition-all cursor-pointer"
          :class="
            selectedCondition === item.key
              ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 shadow-sm'
              : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-stone-300 dark:hover:border-stone-700'
          "
          @click="selectCondition(item.key)"
        >
          <div class="flex items-center gap-2 mb-1.5">
            <UIcon :name="item.icon" class="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ item.title }}</span>
          </div>
          <UBadge
            :color="item.key === 'entry' ? 'secondary' : 'primary'"
            variant="soft"
            size="xs"
            class="mb-2"
          >
            {{ item.role }}
          </UBadge>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
            {{ item.detail }}
          </p>
        </button>
      </div>
    </div>

    <!-- Interactive 3: Vaca Family Dairy Farm Revenue Simulator -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-4">
      <div>
        <div class="text-sm font-bold text-slate-900 dark:text-stone-100">
          互動實驗：瓦卡家庭酪農場（Vaca Family Dairy Farm）的收益結構
        </div>
        <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 mt-1">
          酪農場在龐大的鮮乳市場裡只是一個小生產者，必須接受市場行情價 <strong>P</strong>。拖曳價格與產量滑桿，觀察<strong>總收益（TR）</strong>、<strong>平均收益（AR）</strong>與<strong>邊際收益（MR）</strong>之間的關係。
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <!-- Controls & KPIs -->
        <div class="lg:col-span-5 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 space-y-3">
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span class="font-semibold text-slate-700 dark:text-stone-300">市場牛奶價格（P）</span>
                <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh14Currency(milkPrice) }} / 加侖</span>
              </div>
              <USlider
                v-model="milkPrice"
                :min="2"
                :max="10"
                :step="1"
                color="primary"
                @update:model-value="onParamChange"
              />
            </div>

            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span class="font-semibold text-slate-700 dark:text-stone-300">目前銷售產量（Q）</span>
                <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ selectedQty }} 加侖</span>
              </div>
              <USlider
                v-model="selectedQty"
                :min="1"
                :max="8"
                :step="1"
                color="success"
                @update:model-value="onParamChange"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
              <div class="text-xs text-slate-500 dark:text-stone-400">總收益 TR = P × Q</div>
              <div class="text-lg font-bold text-slate-900 dark:text-stone-100 mt-0.5">
                {{ formatCh14Currency(selectedRow.tr) }}
              </div>
            </div>
            <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-3">
              <div class="text-xs text-indigo-700 dark:text-indigo-300">P = AR = MR</div>
              <div class="text-lg font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">
                {{ formatCh14Currency(milkPrice) }}
              </div>
            </div>
          </div>

          <UAlert
            color="primary"
            variant="subtle"
            icon="i-lucide-sparkles"
            title="關鍵特性：產量加倍，總收益也剛好加倍"
            :description="`若農場把產量從 ${selectedQty} 加侖提高到 ${doubledQty} 加侖，售價仍維持 ${formatCh14Currency(milkPrice)} 不變，總收益從 ${formatCh14Currency(selectedRow.tr)} 等比例增加至 ${formatCh14Currency(doubledRow.tr)}。對任何廠商而言 AR = P，但「MR = P」則是競爭廠商獨有的性質。`"
          />
        </div>

        <!-- SVG TR Line Chart -->
        <div class="lg:col-span-7 space-y-3 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 sm:p-4">
            <div class="text-xs font-semibold text-slate-600 dark:text-stone-400 mb-2">
              總收益線（TR = P × Q）：斜率固定等於市場價格 P = {{ formatCh14Currency(milkPrice) }}
            </div>
            <svg
              viewBox="0 0 360 220"
              class="w-full h-auto max-w-full select-none"
              role="img"
              aria-label="競爭廠商總收益曲線圖"
            >
              <!-- Grid lines -->
              <g v-for="val in [20, 40, 60, 80]" :key="val">
                <line
                  :x1="trSvg.left"
                  :x2="trSvg.right"
                  :y1="mapTrY(val)"
                  :y2="mapTrY(val)"
                  stroke="var(--econ-svg-grid)"
                  stroke-dasharray="3 3"
                />
                <text
                  :x="trSvg.left - 6"
                  :y="mapTrY(val) + 4"
                  text-anchor="end"
                  class="fill-slate-500 dark:fill-stone-400 text-[11px]"
                >
                  ${{ val }}
                </text>
              </g>

              <!-- Axes -->
              <line :x1="trSvg.left" :y1="trSvg.top" :x2="trSvg.left" :y2="trSvg.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
              <line :x1="trSvg.left" :y1="trSvg.bottom" :x2="trSvg.right" :y2="trSvg.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

              <!-- X ticks -->
              <g v-for="q in [2, 4, 6, 8]" :key="q">
                <text
                  :x="mapX(q)"
                  :y="trSvg.bottom + 15"
                  text-anchor="middle"
                  class="fill-slate-500 dark:fill-stone-400 text-[11px]"
                >
                  {{ q }}
                </text>
              </g>
              <text :x="(trSvg.left + trSvg.right) / 2" y="214" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">
                產量 Q（加侖）
              </text>
              <text x="14" y="16" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">
                總收益 ($)
              </text>

              <!-- TR line -->
              <path :d="trLinePath" fill="none" stroke="#4f46e5" stroke-width="2.5" />

              <!-- Dashed guides for selected Q -->
              <line
                :x1="mapX(selectedQty)"
                :y1="mapTrY(selectedRow.tr)"
                :x2="mapX(selectedQty)"
                :y2="trSvg.bottom"
                stroke="#059669"
                stroke-width="1.5"
                stroke-dasharray="4 3"
              />
              <line
                :x1="trSvg.left"
                :y1="mapTrY(selectedRow.tr)"
                :x2="mapX(selectedQty)"
                :y2="mapTrY(selectedRow.tr)"
                stroke="#059669"
                stroke-width="1.5"
                stroke-dasharray="4 3"
              />

              <!-- Active point -->
              <circle
                :cx="mapX(selectedQty)"
                :cy="mapTrY(selectedRow.tr)"
                r="5.5"
                fill="#059669"
                stroke="var(--econ-svg-point-stroke)"
                stroke-width="2"
              />
              <text
                :x="Math.min(trSvg.right - 56, mapX(selectedQty) + 8)"
                :y="Math.max(trSvg.top + 14, mapTrY(selectedRow.tr) - 8)"
                class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold"
              >
                ({{ selectedQty }}, ${{ selectedRow.tr }})
              </text>
            </svg>
          </div>

          <!-- Revenue Table -->
          <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900">
            <table class="w-full text-xs text-left border-collapse">
              <thead class="bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300">
                <tr>
                  <th class="px-3 py-2 font-semibold">產量 Q</th>
                  <th class="px-3 py-2 font-semibold">價格 P</th>
                  <th class="px-3 py-2 font-semibold">總收益 TR</th>
                  <th class="px-3 py-2 font-semibold">平均收益 AR</th>
                  <th class="px-3 py-2 font-semibold">邊際收益 MR</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100 dark:divide-stone-800">
                <tr
                  v-for="row in revenueRows"
                  :key="row.q"
                  class="transition-colors cursor-pointer"
                  :class="row.q === selectedQty ? 'bg-indigo-50 dark:bg-indigo-950/40 font-semibold text-indigo-900 dark:text-indigo-200' : 'hover:bg-stone-50 dark:hover:bg-stone-800/60 text-slate-700 dark:text-stone-300'"
                  @click="selectedQty = row.q; markDone()"
                >
                  <td class="px-3 py-1.5">{{ row.q }} 加侖</td>
                  <td class="px-3 py-1.5">{{ formatCh14Currency(row.price) }}</td>
                  <td class="px-3 py-1.5">{{ formatCh14Currency(row.tr) }}</td>
                  <td class="px-3 py-1.5">{{ formatCh14Currency(row.ar) }}</td>
                  <td class="px-3 py-1.5">{{ formatCh14Currency(row.mr) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
