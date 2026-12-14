<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  DEFAULT_FIRM_PARAMS,
  computeVacaProfitTable,
  evaluateFirmCostAt,
  formatCh14Currency,
  generateFirmCurvePoints,
  solveFirmOptimalDecision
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

const activeTab = ref('discrete')
const tabItems = [
  { label: '逐單位邊際決策（酪農場）', value: 'discrete', icon: 'i-lucide-table-2' },
  { label: '連續曲線與供給線推導', value: 'continuous', icon: 'i-lucide-trending-up' }
]

// Tab 1: Discrete Vaca Farm
const vacaPrice = ref(6)
const testQty = ref(2)

const vacaSummary = computed(() => computeVacaProfitTable(vacaPrice.value))
const activeRow = computed(() => vacaSummary.value.rows[testQty.value] ?? vacaSummary.value.rows[0]!)
const nextUnitRow = computed(() => (testQty.value < 8 ? vacaSummary.value.rows[testQty.value + 1] : null))

const vacaAdvice = computed(() => {
  const isOptimal = vacaSummary.value.optimalQuantities.includes(testQty.value)
  if (isOptimal) {
    return {
      color: 'success' as const,
      title: `已達利潤極大！（Q = ${testQty.value} 加侖，利潤 ${formatCh14Currency(activeRow.value.profit)}）`,
      desc:
        nextUnitRow.value && nextUnitRow.value.changeInProfit === 0
          ? `多生產第 ${testQty.value + 1} 加侖時 MR = MC（利潤變動為 $0），因此生產 ${vacaSummary.value.optimalQuantities.join(' 或 ')} 加侖都能獲得最高利潤。`
          : `再多產 1 加侖會讓邊際成本超過邊際收益（MC > MR），反而拉低總利潤。`
    }
  }
  if (nextUnitRow.value && (nextUnitRow.value.changeInProfit ?? -1) > 0) {
    return {
      color: 'primary' as const,
      title: `建議增產！下一加侖 MR (${formatCh14Currency(nextUnitRow.value.mr ?? 0)}) > MC (${formatCh14Currency(nextUnitRow.value.mc ?? 0)})`,
      desc: `若將產量從 ${testQty.value} 加侖增加到 ${testQty.value + 1} 加侖，利潤會再增加 ${formatCh14Currency(nextUnitRow.value.changeInProfit ?? 0)}。只要 MR > MC 就應該繼續增產。`
    }
  }
  return {
    color: 'error' as const,
    title: `產量過多，建議減產！第 ${testQty.value} 加侖 MC (${formatCh14Currency(activeRow.value.mc ?? 0)}) > MR (${formatCh14Currency(activeRow.value.mr ?? 0)})`,
    desc: `最後這 1 加侖帶來的額外成本大於售價，讓利潤減少了 ${formatCh14Currency(Math.abs(activeRow.value.changeInProfit ?? 0))}。往左調降產量就能提高利潤。`
  }
})

// Tab 2: Continuous curve profit maximization + MC as supply curve
const marketPrice = ref(10)
const inspectQ = ref(7)
const comparePriceHigh = ref(false)

const curvePoints = generateFirmCurvePoints(2.5, 13.5, 0.25, DEFAULT_FIRM_PARAMS)
const optimalDecision = computed(() => solveFirmOptimalDecision(marketPrice.value, DEFAULT_FIRM_PARAMS))
const inspectCost = computed(() => evaluateFirmCostAt(inspectQ.value, DEFAULT_FIRM_PARAMS))
const inspectProfit = computed(() => Number(((marketPrice.value - inspectCost.value.atc) * inspectQ.value).toFixed(2)))

const highPrice = computed(() => Math.min(14, marketPrice.value + 2.5))
const highDecision = computed(() => solveFirmOptimalDecision(highPrice.value, DEFAULT_FIRM_PARAMS))

// SVG coordinate mapping (viewBox 0 0 420 260)
const svgBox = { left: 48, right: 396, top: 20, bottom: 222 }
const maxQ = 14
const maxP = 16
const mapQX = (q: number) => svgBox.left + (q / maxQ) * (svgBox.right - svgBox.left)
const mapPY = (p: number) => svgBox.bottom - (Math.min(maxP, Math.max(0, p)) / maxP) * (svgBox.bottom - svgBox.top)

const buildPath = (extractor: (pt: (typeof curvePoints)[number]) => number) => {
  const valid = curvePoints.filter((pt) => extractor(pt) <= maxP)
  return valid.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${mapQX(pt.q).toFixed(1)} ${mapPY(extractor(pt)).toFixed(1)}`).join(' ')
}

const mcPath = buildPath((pt) => pt.mc)
const atcPath = buildPath((pt) => pt.atc)
const avcPath = buildPath((pt) => pt.avc)

const profitRect = computed(() => {
  const d = optimalDecision.value
  if (!d.shouldProduceSR || d.optimalQ <= 0) return null
  const topP = Math.max(d.price, d.atcAtOptimal)
  const botP = Math.min(d.price, d.atcAtOptimal)
  return {
    x: svgBox.left,
    y: mapPY(topP),
    width: Math.max(0, mapQX(d.optimalQ) - svgBox.left),
    height: Math.max(0, mapPY(botP) - mapPY(topP)),
    isProfit: d.price >= d.atcAtOptimal
  }
})

const snapToOptimal = () => {
  inspectQ.value = Math.min(13, Math.max(4, Number(optimalDecision.value.optimalQ.toFixed(1))))
  markDone()
}

const resetDefaults = () => {
  vacaPrice.value = 6
  testQty.value = 2
  marketPrice.value = 10
  inspectQ.value = 7
  comparePriceHigh.value = false
}
</script>

<template>
  <section
    id="sec-profit-max"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
          互動實驗 · 邊際分析與供給曲線來源
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          2. 利潤極大化法則（MR = MC）與廠商供給曲線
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
    <div class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 每天要擠幾加侖牛奶才最賺？
      </div>
      瓦卡家庭酪農場每天不管生不生產，都得先付 $3 固定成本（牛棚折舊與水電基本費）；每多擠 1 加侖牛奶，還得花額外的飼料與人力（邊際成本 MC 會越擠越高）。在每加侖售價固定的前提下，老闆該如何透過「<strong>邊際收益（MR）</strong> vs. <strong>邊際成本（MC）</strong>」找出最賺錢的產量？
    </div>

    <UTabs v-model="activeTab" :items="tabItems" color="primary" @update:model-value="markDone">
      <template #content="{ item }">
        <!-- TAB 1: Discrete Vaca Farm -->
        <div v-if="item.value === 'discrete'" class="pt-4 space-y-4">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
            <div class="lg:col-span-5 space-y-4 min-w-0">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5 space-y-3">
                <div class="space-y-1.5">
                  <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <span class="font-semibold text-slate-700 dark:text-stone-300">市場牛奶售價（P = MR）</span>
                    <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh14Currency(vacaPrice) }}</span>
                  </div>
                  <USlider
                    v-model="vacaPrice"
                    :min="2"
                    :max="9"
                    :step="1"
                    color="primary"
                    @update:model-value="markDone"
                  />
                </div>

                <div class="space-y-1.5">
                  <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <span class="font-semibold text-slate-700 dark:text-stone-300">目前試產數量（Q）</span>
                    <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ testQty }} 加侖</span>
                  </div>
                  <USlider
                    v-model="testQty"
                    :min="0"
                    :max="8"
                    :step="1"
                    color="success"
                    @update:model-value="markDone"
                  />
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2.5">
                <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                  <div class="text-xs text-slate-500 dark:text-stone-400">目前總利潤 (TR − TC)</div>
                  <div
                    class="text-lg font-bold mt-0.5"
                    :class="activeRow.profit >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'"
                  >
                    {{ formatCh14Currency(activeRow.profit) }}
                  </div>
                </div>
                <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                  <div class="text-xs text-slate-500 dark:text-stone-400">本價格下最高利潤</div>
                  <div class="text-lg font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">
                    {{ formatCh14Currency(vacaSummary.maxProfit) }}
                  </div>
                </div>
              </div>

              <UAlert
                :color="vacaAdvice.color"
                variant="subtle"
                icon="i-lucide-compass"
                :title="vacaAdvice.title"
                :description="vacaAdvice.desc"
              />
            </div>

            <div class="lg:col-span-7 min-w-0">
              <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900">
                <table class="w-full text-xs text-left border-collapse">
                  <thead class="bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300">
                    <tr>
                      <th class="px-2.5 py-2 font-semibold">產量 Q</th>
                      <th class="px-2.5 py-2 font-semibold">總收益 TR</th>
                      <th class="px-2.5 py-2 font-semibold">總成本 TC</th>
                      <th class="px-2.5 py-2 font-semibold">利潤</th>
                      <th class="px-2.5 py-2 font-semibold">邊際收益 MR</th>
                      <th class="px-2.5 py-2 font-semibold">邊際成本 MC</th>
                      <th class="px-2.5 py-2 font-semibold">利潤變動</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-stone-100 dark:divide-stone-800">
                    <tr
                      v-for="row in vacaSummary.rows"
                      :key="row.q"
                      class="cursor-pointer transition-colors"
                      :class="[
                        row.q === testQty
                          ? 'bg-indigo-50 dark:bg-indigo-950/40 font-semibold text-indigo-950 dark:text-indigo-100'
                          : vacaSummary.optimalQuantities.includes(row.q)
                            ? 'bg-emerald-50/60 dark:bg-emerald-950/35 text-slate-800 dark:text-stone-200'
                            : 'hover:bg-stone-50 dark:hover:bg-stone-800/60 text-slate-700 dark:text-stone-300'
                      ]"
                      @click="testQty = row.q; markDone()"
                    >
                      <td class="px-2.5 py-1.5 whitespace-nowrap">
                        {{ row.q }} 加侖
                        <UBadge
                          v-if="vacaSummary.optimalQuantities.includes(row.q)"
                          color="success"
                          variant="soft"
                          size="xs"
                          class="ml-1"
                        >
                          最適
                        </UBadge>
                      </td>
                      <td class="px-2.5 py-1.5">{{ formatCh14Currency(row.tr) }}</td>
                      <td class="px-2.5 py-1.5">{{ formatCh14Currency(row.tc) }}</td>
                      <td
                        class="px-2.5 py-1.5 font-semibold"
                        :class="row.profit >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'"
                      >
                        {{ formatCh14Currency(row.profit) }}
                      </td>
                      <td class="px-2.5 py-1.5">{{ row.mr === null ? '—' : formatCh14Currency(row.mr) }}</td>
                      <td class="px-2.5 py-1.5">{{ row.mc === null ? '—' : formatCh14Currency(row.mc) }}</td>
                      <td
                        class="px-2.5 py-1.5 font-semibold"
                        :class="
                          row.changeInProfit === null
                            ? 'text-slate-400 dark:text-stone-500'
                            : row.changeInProfit > 0
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : row.changeInProfit < 0
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-indigo-700 dark:text-indigo-300'
                        "
                      >
                        {{
                          row.changeInProfit === null
                            ? '—'
                            : row.changeInProfit > 0
                              ? `+${formatCh14Currency(row.changeInProfit)}`
                              : formatCh14Currency(row.changeInProfit)
                        }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p class="text-xs text-slate-500 dark:text-stone-400 mt-2">
                提示：點擊任一列即可切換試產數量；綠色底紋為該價格下使利潤最大化的產量。
              </p>
            </div>
          </div>
        </div>

        <!-- TAB 2: Continuous Curves & MC as Supply Curve -->
        <div v-else class="pt-4 space-y-4">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
            <div class="lg:col-span-5 space-y-4 min-w-0">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5 space-y-3">
                <div class="space-y-1.5">
                  <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <span class="font-semibold text-slate-700 dark:text-stone-300">市場價格（P = AR = MR）</span>
                    <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh14Currency(marketPrice, 2) }}</span>
                  </div>
                  <USlider
                    v-model="marketPrice"
                    :min="4"
                    :max="13"
                    :step="0.5"
                    color="primary"
                    @update:model-value="markDone"
                  />
                </div>

                <div class="space-y-1.5">
                  <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <span class="font-semibold text-slate-700 dark:text-stone-300">比較試探產量（Q₁ / Q₂）</span>
                    <span class="font-bold text-amber-700 dark:text-amber-300">{{ inspectQ.toFixed(1) }} 單位</span>
                  </div>
                  <USlider
                    v-model="inspectQ"
                    :min="4"
                    :max="13"
                    :step="0.5"
                    color="warning"
                    @update:model-value="markDone"
                  />
                </div>

                <div class="flex flex-wrap gap-2 pt-1">
                  <UButton
                    size="xs"
                    color="success"
                    variant="soft"
                    icon="i-lucide-target"
                    @click="snapToOptimal"
                  >
                    移至最適產量 Q* ({{ optimalDecision.optimalQ.toFixed(1) }})
                  </UButton>
                  <UButton
                    size="xs"
                    :color="comparePriceHigh ? 'primary' : 'neutral'"
                    :variant="comparePriceHigh ? 'solid' : 'soft'"
                    icon="i-lucide-arrow-up-right"
                    @click="comparePriceHigh = !comparePriceHigh; markDone()"
                  >
                    {{ comparePriceHigh ? '隱藏漲價對照 P₂' : '模擬漲價 P₁ → P₂' }}
                  </UButton>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2.5">
                <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                  <div class="text-xs text-slate-500 dark:text-stone-400">試探點 MC vs. P</div>
                  <div class="text-sm font-bold text-slate-900 dark:text-stone-100 mt-0.5">
                    MC {{ formatCh14Currency(inspectCost.mc, 2) }} vs P {{ formatCh14Currency(marketPrice, 2) }}
                  </div>
                  <div class="text-xs mt-1" :class="Math.abs(inspectCost.mc - marketPrice) < 0.4 ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'">
                    {{
                      Math.abs(inspectCost.mc - marketPrice) < 0.4
                        ? '已達 MR = MC 最適點！'
                        : inspectCost.mc < marketPrice
                          ? 'MR > MC → 應增產向右移'
                          : 'MC > MR → 應減產向左移'
                    }}
                  </div>
                </div>
                <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                  <div class="text-xs text-slate-500 dark:text-stone-400">最適點利潤 (P − ATC) × Q*</div>
                  <div
                    class="text-base font-bold mt-0.5"
                    :class="optimalDecision.profitIfProduce >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'"
                  >
                    {{ formatCh14Currency(optimalDecision.profitIfProduce, 2) }}
                  </div>
                  <div class="text-xs text-slate-500 dark:text-stone-400 mt-0.5">
                    試探點利潤：{{ formatCh14Currency(inspectProfit, 2) }}
                  </div>
                </div>
              </div>

              <UAlert
                color="info"
                variant="subtle"
                icon="i-lucide-git-commit-horizontal"
                title="為什麼 MC 曲線就是廠商的供給曲線？"
                description="只要市場價格變動（例如從 P₁ 升至 P₂），競爭廠商就會沿著邊際成本曲線（MC）重新找到 P = MC 的交點來決定供給量。因此 MC 曲線直接描繪出「各價格對應的願意供給量」。"
              />
            </div>

            <!-- SVG Chart -->
            <div class="lg:col-span-7 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 min-w-0">
              <svg
                viewBox="0 0 420 260"
                class="w-full h-auto max-w-full select-none"
                role="img"
                aria-label="競爭廠商利潤極大化與邊際成本供給曲線圖"
              >
                <!-- Grid -->
                <g v-for="p in [4, 8, 12, 16]" :key="p">
                  <line
                    :x1="svgBox.left"
                    :x2="svgBox.right"
                    :y1="mapPY(p)"
                    :y2="mapPY(p)"
                    stroke="var(--econ-svg-grid)"
                    stroke-dasharray="3 3"
                  />
                  <text :x="svgBox.left - 6" :y="mapPY(p) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">
                    ${{ p }}
                  </text>
                </g>

                <!-- Profit / Loss rectangle -->
                <rect
                  v-if="profitRect"
                  :x="profitRect.x"
                  :y="profitRect.y"
                  :width="profitRect.width"
                  :height="profitRect.height"
                  :fill="profitRect.isProfit ? '#10b981' : '#f43f5e'"
                  fill-opacity="0.18"
                  :stroke="profitRect.isProfit ? '#059669' : '#e11d48'"
                  stroke-width="1"
                  stroke-dasharray="3 2"
                />

                <!-- Axes -->
                <line :x1="svgBox.left" :y1="svgBox.top" :x2="svgBox.left" :y2="svgBox.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
                <line :x1="svgBox.left" :y1="svgBox.bottom" :x2="svgBox.right" :y2="svgBox.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

                <!-- X ticks -->
                <g v-for="q in [2, 6, 10, 14]" :key="q">
                  <text :x="mapQX(q)" :y="svgBox.bottom + 15" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">
                    {{ q }}
                  </text>
                </g>
                <text :x="(svgBox.left + svgBox.right) / 2" y="252" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">
                  產量 Q（單位）
                </text>
                <text x="12" y="14" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">
                  價格 / 成本 ($)
                </text>

                <!-- Cost Curves -->
                <path :d="avcPath" fill="none" stroke="#d97706" stroke-width="2" />
                <path :d="atcPath" fill="none" stroke="#2563eb" stroke-width="2.2" />
                <path :d="mcPath" fill="none" stroke="#dc2626" stroke-width="2.6" />

                <!-- Curve labels -->
                <text :x="mapQX(13.2)" :y="mapPY(14.8)" class="fill-red-600 dark:fill-red-400 text-[11px] font-bold">MC</text>
                <text :x="mapQX(13.2)" :y="mapPY(9.6)" class="fill-blue-600 dark:fill-blue-400 text-[11px] font-bold">ATC</text>
                <text :x="mapQX(13.2)" :y="mapPY(6.2)" class="fill-amber-600 dark:fill-amber-400 text-[11px] font-bold">AVC</text>

                <!-- Horizontal Price Line P = AR = MR -->
                <line
                  :x1="svgBox.left"
                  :x2="svgBox.right - 16"
                  :y1="mapPY(marketPrice)"
                  :y2="mapPY(marketPrice)"
                  stroke="#4f46e5"
                  stroke-width="2.2"
                />
                <text
                  :x="svgBox.right - 14"
                  :y="mapPY(marketPrice) - 5"
                  text-anchor="end"
                  class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold"
                >
                  P₁ = AR = MR
                </text>

                <!-- Optional P2 comparison line -->
                <g v-if="comparePriceHigh">
                  <line
                    :x1="svgBox.left"
                    :x2="svgBox.right - 16"
                    :y1="mapPY(highPrice)"
                    :y2="mapPY(highPrice)"
                    stroke="#0d9488"
                    stroke-width="1.8"
                    stroke-dasharray="5 3"
                  />
                  <line
                    :x1="mapQX(highDecision.optimalQ)"
                    :y1="mapPY(highPrice)"
                    :x2="mapQX(highDecision.optimalQ)"
                    :y2="svgBox.bottom"
                    stroke="#0d9488"
                    stroke-width="1.3"
                    stroke-dasharray="3 3"
                  />
                  <circle
                    :cx="mapQX(highDecision.optimalQ)"
                    :cy="mapPY(highPrice)"
                    r="4.5"
                    fill="#0d9488"
                    stroke="var(--econ-svg-point-stroke)"
                    stroke-width="1.5"
                  />
                  <text
                    :x="svgBox.left + 8"
                    :y="mapPY(highPrice) - 5"
                    class="fill-teal-700 dark:fill-teal-300 text-[11px] font-bold"
                  >
                    P₂ = ${{ highPrice.toFixed(1) }} → Q₂ = {{ highDecision.optimalQ.toFixed(1) }}
                  </text>
                </g>

                <!-- Inspect Q marker -->
                <line
                  :x1="mapQX(inspectQ)"
                  :y1="mapPY(Math.max(marketPrice, inspectCost.mc))"
                  :x2="mapQX(inspectQ)"
                  :y2="svgBox.bottom"
                  stroke="#d97706"
                  stroke-width="1.4"
                  stroke-dasharray="3 3"
                />
                <circle
                  :cx="mapQX(inspectQ)"
                  :cy="mapPY(inspectCost.mc)"
                  r="4.5"
                  fill="#d97706"
                  stroke="var(--econ-svg-point-stroke)"
                  stroke-width="1.5"
                />

                <!-- Optimal Q* marker -->
                <line
                  :x1="mapQX(optimalDecision.optimalQ)"
                  :y1="mapPY(marketPrice)"
                  :x2="mapQX(optimalDecision.optimalQ)"
                  :y2="svgBox.bottom"
                  stroke="#059669"
                  stroke-width="1.6"
                  stroke-dasharray="4 3"
                />
                <circle
                  :cx="mapQX(optimalDecision.optimalQ)"
                  :cy="mapPY(marketPrice)"
                  r="5.5"
                  fill="#059669"
                  stroke="var(--econ-svg-point-stroke)"
                  stroke-width="2"
                />
                <text
                  :x="mapQX(optimalDecision.optimalQ)"
                  :y="svgBox.bottom - 6"
                  text-anchor="middle"
                  class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold"
                >
                  Q*={{ optimalDecision.optimalQ.toFixed(1) }}
                </text>
              </svg>
            </div>
          </div>
        </div>
      </template>
    </UTabs>
  </section>
</template>
