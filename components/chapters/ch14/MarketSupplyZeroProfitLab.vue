<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  DEFAULT_FIRM_PARAMS,
  computeShortRunMarketSupply,
  computeZeroProfitBreakdown,
  formatCh14Currency,
  generateFirmCurvePoints,
  getFirmKeyThresholds
} from '~/utils/ch14Economy'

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

const activeTab = ref('short-run')
const tabItems = [
  { label: '短期市場供給（廠商數固定）', value: 'short-run', icon: 'i-lucide-layers' },
  { label: '長期市場供給（自由進出）', value: 'long-run', icon: 'i-lucide-scale' },
  { label: '零經濟利潤之謎', value: 'zero-profit', icon: 'i-lucide-calculator' }
]

// Tab 1: Short-run horizontal summation
const srPrice = ref(2.0)
const firmCount = ref(1000)
const srSupply = computed(() => computeShortRunMarketSupply(srPrice.value, firmCount.value))

// SVG helpers for Tab 1 (each panel viewBox 0 0 280 200)
const srSvg = { left: 42, right: 256, top: 18, bottom: 166 }
const mapFirmX = (q: number) => srSvg.left + (q / 250) * (srSvg.right - srSvg.left)
const mapMktX = (Q: number) => srSvg.left + (Math.min(500000, Q) / 500000) * (srSvg.right - srSvg.left)
const mapSrY = (p: number) => srSvg.bottom - (p / 2.5) * (srSvg.bottom - srSvg.top)

// Tab 2: Long-run free entry/exit & horizontal LR supply
const lrProbePrice = ref<'high' | 'eq' | 'low'>('eq')
const thresholds = getFirmKeyThresholds(DEFAULT_FIRM_PARAMS)
const curvePoints = generateFirmCurvePoints(3, 13.5, 0.25, DEFAULT_FIRM_PARAMS)

const lrSvg = { left: 42, right: 258, top: 18, bottom: 168 }
const mapLrFirmX = (q: number) => lrSvg.left + (q / 14) * (lrSvg.right - lrSvg.left)
const mapLrY = (p: number) => lrSvg.bottom - (Math.min(16, p) / 16) * (lrSvg.bottom - lrSvg.top)

const buildLrPath = (extractor: (pt: (typeof curvePoints)[number]) => number) => {
  const valid = curvePoints.filter((pt) => extractor(pt) <= 16)
  return valid.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${mapLrFirmX(pt.q).toFixed(1)} ${mapLrY(extractor(pt)).toFixed(1)}`).join(' ')
}
const lrMcPath = buildLrPath((pt) => pt.mc)
const lrAtcPath = buildLrPath((pt) => pt.atc)

const probeConfig = computed(() => {
  if (lrProbePrice.value === 'high') {
    return {
      price: 11,
      color: 'success' as const,
      title: 'P > 最低 ATC：存在正經濟利潤 → 吸引新廠商進入！',
      desc: '現有廠商賺錢的消息傳開後，新創業者湧入市場，市場供給向右移動並把價格往下壓，直到價格回到最低 ATC（$8.00）且經濟利潤歸零。'
    }
  }
  if (lrProbePrice.value === 'low') {
    return {
      price: 5.5,
      color: 'error' as const,
      title: 'P < 最低 ATC：出現經濟虧損 → 迫使部分廠商退出！',
      desc: '長期持續虧損讓部分廠商收攤離場，市場供給向左縮減並把價格往上推，直到價格回到最低 ATC（$8.00）且留存廠商不再虧損。'
    }
  }
  return {
    price: thresholds.breakEvenPrice,
    color: 'primary' as const,
    title: 'P = MC = 最低 ATC（$8.00）：長期均衡與有效率規模！',
    desc: '新廠商沒有誘因進入，現有廠商也不想退出。每位留存廠商都在平均總成本最低點生產（有效率規模 Efficient Scale，Q = 10），市場長期供給線在 $8.00 呈現完全彈性的水平線。'
  }
})

// Tab 3: Zero Economic Profit vs Accounting Profit
const totalRevenue = ref(200000)
const explicitCosts = ref(120000)
const investedCapital = ref(1000000)
const interestRatePct = ref(5)
const forgoneWage = ref(30000)

const breakdown = computed(() =>
  computeZeroProfitBreakdown(
    totalRevenue.value,
    explicitCosts.value,
    investedCapital.value,
    interestRatePct.value,
    forgoneWage.value
  )
)

const resetDefaults = () => {
  srPrice.value = 2.0
  firmCount.value = 1000
  lrProbePrice.value = 'eq'
  totalRevenue.value = 200000
  explicitCosts.value = 120000
  investedCapital.value = 1000000
  interestRatePct.value = 5
  forgoneWage.value = 30000
}
</script>

<template>
  <section
    id="sec-market-supply"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1">
          市場加總 · 短期供給、長期均衡與零利潤
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          4. 從個別廠商到市場供給曲線與「零經濟利潤」之謎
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
    <div class="rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 1,000 家小廠與「賺零元還不收攤」的農場主人
      </div>
      短期內，市場上固定有 1,000 家條件相同的廠商，整個市場的供給量就是把這 1,000 家各自的供給水平加總起來。但把時間拉長後，只要行業有賺頭就會有新對手加入、賠錢就會有人退場，最後把所有廠商的「經濟利潤」壓到零。等一下——既然長期經濟利潤是零，老闆們幹嘛不全部關門回家？答案就藏在<strong>會計利潤</strong>與<strong>經濟利潤</strong>的差別裡！
    </div>

    <UTabs v-model="activeTab" :items="tabItems" color="success" @update:model-value="markDone">
      <template #content="{ item }">
        <!-- TAB 1: Short-Run Market Supply -->
        <div v-if="item.value === 'short-run'" class="pt-4 space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5">
            <div class="space-y-1.5">
              <div class="flex items-center justify-between text-xs sm:text-sm">
                <span class="font-semibold text-slate-700 dark:text-stone-300">市場價格 P</span>
                <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh14Currency(srPrice, 2) }}</span>
              </div>
              <USlider v-model="srPrice" :min="0.5" :max="2.2" :step="0.1" color="primary" @update:model-value="markDone" />
            </div>
            <div class="space-y-1.5">
              <div class="flex items-center justify-between text-xs sm:text-sm">
                <span class="font-semibold text-slate-700 dark:text-stone-300">短期固定廠商數 N</span>
                <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ firmCount.toLocaleString() }} 家</span>
              </div>
              <USlider v-model="firmCount" :min="500" :max="2000" :step="250" color="success" @update:model-value="markDone" />
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <!-- Panel A: Individual Firm -->
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 min-w-0">
              <div class="text-xs font-bold text-slate-700 dark:text-stone-300 mb-1.5">
                (a) 單一廠商供給（MC 曲線）：q = {{ srSupply.firmQuantity }} 單位
              </div>
              <svg viewBox="0 0 280 200" class="w-full h-auto max-w-full select-none" role="img" aria-label="單一廠商短期供給曲線">
                <line :x1="srSvg.left" :y1="srSvg.top" :x2="srSvg.left" :y2="srSvg.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
                <line :x1="srSvg.left" :y1="srSvg.bottom" :x2="srSvg.right" :y2="srSvg.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

                <text :x="srSvg.left - 6" :y="mapSrY(1) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">$1</text>
                <text :x="srSvg.left - 6" :y="mapSrY(2) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">$2</text>
                <text :x="mapFirmX(100)" :y="srSvg.bottom + 14" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">100</text>
                <text :x="mapFirmX(200)" :y="srSvg.bottom + 14" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">200</text>
                <text :x="(srSvg.left + srSvg.right) / 2" y="194" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">個別產量 q</text>

                <!-- Individual MC line -->
                <line :x1="mapFirmX(50)" :y1="mapSrY(0.5)" :x2="mapFirmX(220)" :y2="mapSrY(2.2)" stroke="#dc2626" stroke-width="2.6" />
                <text :x="mapFirmX(224)" :y="mapSrY(2.2) + 4" class="fill-red-600 dark:fill-red-400 text-[11px] font-bold">MC</text>

                <!-- Active guides -->
                <line :x1="srSvg.left" :y1="mapSrY(srPrice)" :x2="mapFirmX(srSupply.firmQuantity)" :y2="mapSrY(srPrice)" stroke="#4f46e5" stroke-dasharray="4 3" />
                <line :x1="mapFirmX(srSupply.firmQuantity)" :y1="mapSrY(srPrice)" :x2="mapFirmX(srSupply.firmQuantity)" :y2="srSvg.bottom" stroke="#4f46e5" stroke-dasharray="4 3" />
                <circle :cx="mapFirmX(srSupply.firmQuantity)" :cy="mapSrY(srPrice)" r="5" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
              </svg>
            </div>

            <!-- Panel B: Market Supply -->
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 min-w-0">
              <div class="text-xs font-bold text-slate-700 dark:text-stone-300 mb-1.5">
                (b) 市場總供給（{{ firmCount.toLocaleString() }} 家水平加總）：Q = {{ srSupply.marketQuantity.toLocaleString() }} 單位
              </div>
              <svg viewBox="0 0 280 200" class="w-full h-auto max-w-full select-none" role="img" aria-label="短期市場總供給曲線">
                <line :x1="srSvg.left" :y1="srSvg.top" :x2="srSvg.left" :y2="srSvg.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
                <line :x1="srSvg.left" :y1="srSvg.bottom" :x2="srSvg.right" :y2="srSvg.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

                <text :x="srSvg.left - 6" :y="mapSrY(1) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">$1</text>
                <text :x="srSvg.left - 6" :y="mapSrY(2) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">$2</text>
                <text :x="mapMktX(200000)" :y="srSvg.bottom + 14" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">20萬</text>
                <text :x="mapMktX(400000)" :y="srSvg.bottom + 14" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">40萬</text>
                <text :x="(srSvg.left + srSvg.right) / 2" y="194" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">市場總產量 Q</text>

                <!-- Market Supply line -->
                <line
                  :x1="mapMktX(50 * firmCount)"
                  :y1="mapSrY(0.5)"
                  :x2="mapMktX(220 * firmCount)"
                  :y2="mapSrY(2.2)"
                  stroke="#059669"
                  stroke-width="2.6"
                />
                <text :x="Math.min(srSvg.right - 22, mapMktX(220 * firmCount) + 4)" :y="mapSrY(2.2) + 4" class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold">S</text>

                <!-- Active guides -->
                <line :x1="srSvg.left" :y1="mapSrY(srPrice)" :x2="mapMktX(srSupply.marketQuantity)" :y2="mapSrY(srPrice)" stroke="#059669" stroke-dasharray="4 3" />
                <line :x1="mapMktX(srSupply.marketQuantity)" :y1="mapSrY(srPrice)" :x2="mapMktX(srSupply.marketQuantity)" :y2="srSvg.bottom" stroke="#059669" stroke-dasharray="4 3" />
                <circle :cx="mapMktX(srSupply.marketQuantity)" :cy="mapSrY(srPrice)" r="5" fill="#059669" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
              </svg>
            </div>
          </div>
        </div>

        <!-- TAB 2: Long-Run Market Supply & Efficient Scale -->
        <div v-else-if="item.value === 'long-run'" class="pt-4 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5">
            <span class="text-xs sm:text-sm font-semibold text-slate-700 dark:text-stone-300">點擊測試不同市場價格，觀察自由進出如何把價格拉回均衡：</span>
            <div class="flex flex-wrap gap-2">
              <UButton
                size="xs"
                :color="lrProbePrice === 'high' ? 'success' : 'neutral'"
                :variant="lrProbePrice === 'high' ? 'solid' : 'soft'"
                @click="lrProbePrice = 'high'; markDone()"
              >
                P = $11（高於最低 ATC）
              </UButton>
              <UButton
                size="xs"
                :color="lrProbePrice === 'eq' ? 'primary' : 'neutral'"
                :variant="lrProbePrice === 'eq' ? 'solid' : 'soft'"
                @click="lrProbePrice = 'eq'; markDone()"
              >
                P = $8（長期均衡）
              </UButton>
              <UButton
                size="xs"
                :color="lrProbePrice === 'low' ? 'error' : 'neutral'"
                :variant="lrProbePrice === 'low' ? 'solid' : 'soft'"
                @click="lrProbePrice = 'low'; markDone()"
              >
                P = $5.5（低於最低 ATC）
              </UButton>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <!-- Panel A: Firm Zero-Profit Condition -->
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 min-w-0">
              <div class="text-xs font-bold text-slate-700 dark:text-stone-300 mb-1.5">
                (a) 個別廠商：長期必落在最低 ATC（有效率規模 Q = 10）
              </div>
              <svg viewBox="0 0 280 200" class="w-full h-auto max-w-full select-none" role="img" aria-label="長期均衡個別廠商零利潤圖">
                <line :x1="lrSvg.left" :y1="lrSvg.top" :x2="lrSvg.left" :y2="lrSvg.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
                <line :x1="lrSvg.left" :y1="lrSvg.bottom" :x2="lrSvg.right" :y2="lrSvg.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
                <text :x="lrSvg.left - 6" :y="mapLrY(8) + 4" text-anchor="end" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">$8</text>
                <text :x="(lrSvg.left + lrSvg.right) / 2" y="194" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">個別產量 q</text>

                <path :d="lrAtcPath" fill="none" stroke="#2563eb" stroke-width="2.2" />
                <path :d="lrMcPath" fill="none" stroke="#dc2626" stroke-width="2.4" />
                <text :x="mapLrFirmX(12.6)" :y="mapLrY(14.5)" class="fill-red-600 dark:fill-red-400 text-[11px] font-bold">MC</text>
                <text :x="mapLrFirmX(12.6)" :y="mapLrY(10.2)" class="fill-blue-600 dark:fill-blue-400 text-[11px] font-bold">ATC</text>

                <!-- Long-run equilibrium horizontal reference -->
                <line :x1="lrSvg.left" :x2="lrSvg.right" :y1="mapLrY(8)" :y2="mapLrY(8)" stroke="#4f46e5" stroke-width="1.5" stroke-dasharray="4 3" />
                <circle :cx="mapLrFirmX(10)" :cy="mapLrY(8)" r="5" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />

                <!-- Probe price line -->
                <line
                  v-if="lrProbePrice !== 'eq'"
                  :x1="lrSvg.left"
                  :x2="lrSvg.right - 8"
                  :y1="mapLrY(probeConfig.price)"
                  :y2="mapLrY(probeConfig.price)"
                  :stroke="lrProbePrice === 'high' ? '#059669' : '#e11d48'"
                  stroke-width="2"
                />
                <text
                  v-if="lrProbePrice !== 'eq'"
                  :x="lrSvg.right - 10"
                  :y="mapLrY(probeConfig.price) - 5"
                  text-anchor="end"
                  :class="lrProbePrice === 'high' ? 'fill-emerald-700 dark:fill-emerald-300' : 'fill-rose-600 dark:fill-rose-400'"
                  class="text-[11px] font-bold"
                >
                  {{ lrProbePrice === 'high' ? '正利潤 → 吸引進入 ↓' : '虧損 → 迫使退出 ↑' }}
                </text>
              </svg>
            </div>

            <!-- Panel B: Horizontal LR Market Supply -->
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 min-w-0">
              <div class="text-xs font-bold text-slate-700 dark:text-stone-300 mb-1.5">
                (b) 市場長期供給曲線：在 P = 最低 ATC 處呈完全彈性水平線
              </div>
              <svg viewBox="0 0 280 200" class="w-full h-auto max-w-full select-none" role="img" aria-label="長期市場水平供給曲線圖">
                <line :x1="lrSvg.left" :y1="lrSvg.top" :x2="lrSvg.left" :y2="lrSvg.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
                <line :x1="lrSvg.left" :y1="lrSvg.bottom" :x2="lrSvg.right" :y2="lrSvg.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
                <text :x="lrSvg.left - 6" :y="mapLrY(8) + 4" text-anchor="end" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">$8</text>
                <text :x="(lrSvg.left + lrSvg.right) / 2" y="194" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">市場總產量 Q</text>

                <!-- Horizontal Long-Run Supply Curve -->
                <line :x1="lrSvg.left" :x2="lrSvg.right - 10" :y1="mapLrY(8)" :y2="mapLrY(8)" stroke="#4f46e5" stroke-width="3.2" />
                <text :x="lrSvg.right - 10" :y="mapLrY(8) - 8" text-anchor="end" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">
                  長期供給曲線 (LR Supply)
                </text>
                <text :x="lrSvg.left + 10" :y="mapLrY(8) + 16" class="fill-slate-500 dark:fill-stone-400 text-[10px]">
                  廠商數量自由調整，滿足任何需求量
                </text>
              </svg>
            </div>
          </div>

          <UAlert
            :color="probeConfig.color"
            variant="subtle"
            icon="i-lucide-arrow-left-right"
            :title="probeConfig.title"
            :description="probeConfig.desc"
          />
        </div>

        <!-- TAB 3: Zero Economic Profit Mystery -->
        <div v-else class="pt-4 space-y-4">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
            <div class="lg:col-span-6 space-y-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5 min-w-0">
              <div class="text-xs font-bold text-slate-700 dark:text-stone-300">
                農場年度財務參數（預設即為「零經濟利潤」狀態）
              </div>

              <div class="space-y-1">
                <div class="flex items-center justify-between text-xs">
                  <span class="text-slate-700 dark:text-stone-300">農場年總營收（TR）</span>
                  <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh14Currency(totalRevenue) }}</span>
                </div>
                <USlider v-model="totalRevenue" :min="140000" :max="280000" :step="10000" color="primary" @update:model-value="markDone" />
              </div>

              <div class="space-y-1">
                <div class="flex items-center justify-between text-xs">
                  <span class="text-slate-700 dark:text-stone-300">外顯成本（飼料、農機油料、雇工薪資）</span>
                  <span class="font-bold text-slate-700 dark:text-stone-300">{{ formatCh14Currency(explicitCosts) }}</span>
                </div>
                <USlider v-model="explicitCosts" :min="80000" :max="180000" :step="10000" color="neutral" @update:model-value="markDone" />
              </div>

              <div class="space-y-1">
                <div class="flex items-center justify-between text-xs">
                  <span class="text-slate-700 dark:text-stone-300">自有投入資本（若存銀行享 {{ interestRatePct }}% 利息 = {{ formatCh14Currency(breakdown.forgoneInterest) }}）</span>
                  <span class="font-bold text-amber-700 dark:text-amber-300">{{ formatCh14Currency(investedCapital) }}</span>
                </div>
                <USlider v-model="investedCapital" :min="200000" :max="2000000" :step="200000" color="warning" @update:model-value="markDone" />
              </div>

              <div class="space-y-1">
                <div class="flex items-center justify-between text-xs">
                  <span class="text-slate-700 dark:text-stone-300">放棄的另一份工作年薪（隱含工資）</span>
                  <span class="font-bold text-amber-700 dark:text-amber-300">{{ formatCh14Currency(forgoneWage) }}</span>
                </div>
                <USlider v-model="forgoneWage" :min="10000" :max="80000" :step="5000" color="warning" @update:model-value="markDone" />
              </div>
            </div>

            <div class="lg:col-span-6 space-y-3 min-w-0">
              <div class="grid grid-cols-2 gap-3">
                <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-3.5">
                  <div class="text-xs font-semibold text-emerald-800 dark:text-emerald-300">會計利潤（帳面淨賺）</div>
                  <div class="text-xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">
                    {{ formatCh14Currency(breakdown.accountingProfit) }}
                  </div>
                  <div class="text-xs text-slate-600 dark:text-stone-400 mt-1">
                    = 營收 − 外顯成本
                  </div>
                </div>
                <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-3.5">
                  <div class="text-xs font-semibold text-indigo-800 dark:text-indigo-300">經濟利潤（超額報酬）</div>
                  <div
                    class="text-xl font-bold mt-1"
                    :class="breakdown.economicProfit > 0 ? 'text-emerald-700 dark:text-emerald-300' : breakdown.economicProfit < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-indigo-700 dark:text-indigo-300'"
                  >
                    {{ formatCh14Currency(breakdown.economicProfit) }}
                  </div>
                  <div class="text-xs text-slate-600 dark:text-stone-400 mt-1">
                    = 會計利潤 − 隱含成本 ({{ formatCh14Currency(breakdown.implicitCosts) }})
                  </div>
                </div>
              </div>

              <UAlert
                :color="breakdown.economicProfit >= 0 ? 'success' : 'error'"
                variant="subtle"
                icon="i-lucide-lightbulb"
                :title="
                  breakdown.economicProfit === 0
                    ? '解謎成功：經濟利潤為 $0，但會計師算出來賺了 ' + formatCh14Currency(breakdown.accountingProfit) + '！'
                    : breakdown.economicProfit > 0
                      ? '賺取正經濟利潤：表現優於所有替代機會，將吸引他人轉行務農'
                      : '出現經濟虧損：不如把土地賣掉存銀行＋去外面領薪水'
                "
                description="經濟學的總成本已經把「自有資金利息」與「老闆時間的機會成本」都算進去了。因此當經濟利潤為零時，代表營收剛好完整補償了所有機會成本——這筆正的會計利潤完全足以讓農場主人安心留在市場！"
              />
            </div>
          </div>
        </div>
      </template>
    </UTabs>
  </section>
</template>
