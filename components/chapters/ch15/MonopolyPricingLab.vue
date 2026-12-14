<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  computeWaterMonopolyTable,
  formatCh15Currency,
  solveLinearMonopoly
} from '~/utils/ch15Economy'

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

const activeTab = ref('revenue')
const tabItems = [
  { label: '獨佔收益與 MR < P（水廠）', value: 'revenue', icon: 'i-lucide-droplet' },
  { label: '獨佔定價二步驟與利潤', value: 'pricing', icon: 'i-lucide-crosshair' },
  { label: '專利藥 vs. 學名藥案例', value: 'drugs', icon: 'i-lucide-pill' }
]

// Tab 1: Water Monopoly Revenue & Output/Price Effects
const waterQ = ref(4)
const waterRows = computeWaterMonopolyTable(8, 11)
const activeWaterRow = computed(() => waterRows[waterQ.value] ?? waterRows[0]!)

// SVG for Water D & MR (viewBox 0 0 380 240, P from -4 to 11, Q from 0 to 8)
const wBox = { left: 46, right: 356, top: 18, bottom: 206 }
const mapWX = (q: number) => wBox.left + (q / 8) * (wBox.right - wBox.left)
const mapWY = (p: number) => wBox.bottom - ((p - -4) / (11 - -4)) * (wBox.bottom - wBox.top)

const waterDemandPath = computed(() =>
  waterRows.map((r, i) => `${i === 0 ? 'M' : 'L'} ${mapWX(r.q).toFixed(1)} ${mapWY(r.price).toFixed(1)}`).join(' ')
)
const waterMrPath = computed(() => {
  const valid = waterRows.filter((r) => r.mr !== null)
  return valid.map((r, i) => `${i === 0 ? 'M' : 'L'} ${mapWX(r.q).toFixed(1)} ${mapWY(r.mr!).toFixed(1)}`).join(' ')
})

// Tab 2: Monopoly 2-Step Pricing & Fixed Cost Invariance
const demandIntercept = ref(100)
const marginalCost = ref(20)
const fixedCost = ref(400)

const mono = computed(() => solveLinearMonopoly(demandIntercept.value, 1, marginalCost.value, fixedCost.value))

// SVG for Monopoly Pricing (viewBox 0 0 420 260, Q: 0..120, P: 0..120)
const pBox = { left: 48, right: 396, top: 18, bottom: 222 }
const mapPX = (q: number) => pBox.left + (Math.min(120, Math.max(0, q)) / 120) * (pBox.right - pBox.left)
const mapPY = (p: number) => pBox.bottom - (Math.min(120, Math.max(0, p)) / 120) * (pBox.bottom - pBox.top)

const atcCurvePath = computed(() => {
  const pts: string[] = []
  for (let q = 8; q <= 115; q += 3) {
    const atc = marginalCost.value + fixedCost.value / q
    if (atc <= 118) {
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${mapPX(q).toFixed(1)} ${mapPY(atc).toFixed(1)}`)
    }
  }
  return pts.join(' ')
})

const profitRect = computed(() => {
  const m = mono.value
  if (m.monopolyQ <= 0) return null
  const topP = Math.max(m.monopolyP, m.monopolyAtc)
  const botP = Math.min(m.monopolyP, m.monopolyAtc)
  return {
    x: pBox.left,
    y: mapPY(topP),
    width: Math.max(0, mapPX(m.monopolyQ) - pBox.left),
    height: Math.max(0, mapPY(botP) - mapPY(topP)),
    isProfit: m.monopolyProfit >= 0
  }
})

// Tab 3: Brand-Name Patent Drug vs Generic Competitive Drug
const patentExpired = ref(false)
const drugMono = solveLinearMonopoly(100, 1, 16, 0)

const resetDefaults = () => {
  waterQ.value = 4
  demandIntercept.value = 100
  marginalCost.value = 20
  fixedCost.value = 400
  patentExpired.value = false
}
</script>

<template>
  <section
    id="sec-monopoly-pricing"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
          互動實驗 · 邊際收益拆解與獨佔定價法則
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          2. 獨佔者的收益、產量與定價決策（P > MR = MC）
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
        背景故事 · 唯一水井的兩難：想多賣一桶水，就得全員降價
      </div>
      在完全競爭市場裡，小農想多賣一加侖牛奶不必降價，所以邊際收益剛好等於售價。但西部小鎮只有唯一一家供水公司，它面對的是整條向右下方傾斜的市場需求線：想從賣 3 加侖增加到 4 加侖，就必須把售價從 $8 降到 $7——這不僅讓第 4 加侖只賣 $7，連原本能賣 $8 的前 3 加侖也得少收 $1！因此對獨佔者來說，<strong>邊際收益永遠低於價格（MR &lt; P）</strong>。
    </div>

    <UTabs v-model="activeTab" :items="tabItems" color="primary" @update:model-value="markDone">
      <template #content="{ item }">
        <!-- TAB 1: Water Monopoly Revenue -->
        <div v-if="item.value === 'revenue'" class="pt-4 space-y-4">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
            <div class="lg:col-span-5 space-y-4 min-w-0">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5 space-y-2.5">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span class="font-semibold text-slate-700 dark:text-stone-300">選擇水廠產量 Q</span>
                  <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ waterQ }} 加侖（售價 {{ formatCh15Currency(activeWaterRow.price) }}）</span>
                </div>
                <USlider v-model="waterQ" :min="1" :max="8" :step="1" color="primary" @update:model-value="markDone" />
              </div>

              <div class="grid grid-cols-2 gap-2.5">
                <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-3">
                  <div class="text-xs text-emerald-800 dark:text-emerald-300">產量效果（多賣第 {{ waterQ }} 加侖）</div>
                  <div class="text-lg font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
                    +{{ formatCh15Currency(activeWaterRow.outputEffect ?? 0) }}
                  </div>
                </div>
                <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30 p-3">
                  <div class="text-xs text-rose-800 dark:text-rose-300">價格效果（前 {{ waterQ - 1 }} 加侖各降 $1）</div>
                  <div class="text-lg font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                    {{ formatCh15Currency(activeWaterRow.priceEffect ?? 0) }}
                  </div>
                </div>
              </div>

              <UAlert
                :color="(activeWaterRow.mr ?? 0) >= 0 ? 'primary' : 'error'"
                variant="subtle"
                icon="i-lucide-split"
                :title="`第 ${waterQ} 加侖邊際收益 MR = ${formatCh15Currency(activeWaterRow.mr ?? 0)}（低於售價 ${formatCh15Currency(activeWaterRow.price)}）`"
                :description="
                  (activeWaterRow.mr ?? 0) < 0
                    ? '注意！當產量超過 6 加侖後，降價造成的「價格效果」大於多賣一桶的「產量效果」，邊際收益變成負數——賣越多反而總營收越少！'
                    : `產量效果 (+${formatCh15Currency(activeWaterRow.outputEffect ?? 0)}) 與價格效果 (${formatCh15Currency(activeWaterRow.priceEffect ?? 0)}) 合計為 ${formatCh15Currency(activeWaterRow.mr ?? 0)}，這就是 MR 曲線位於需求線下方的原因。`
                "
              />
            </div>

            <div class="lg:col-span-7 space-y-3 min-w-0">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
                <svg viewBox="0 0 380 240" class="w-full h-auto max-w-full select-none" role="img" aria-label="獨佔需求曲線與邊際收益曲線">
                  <!-- Zero line -->
                  <line :x1="wBox.left" :x2="wBox.right" :y1="mapWY(0)" :y2="mapWY(0)" stroke="var(--econ-svg-axis)" stroke-width="1.4" />
                  <line :x1="wBox.left" :y1="wBox.top" :x2="wBox.left" :y2="wBox.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

                  <g v-for="p in [-4, 0, 4, 8, 11]" :key="p">
                    <line :x1="wBox.left" :x2="wBox.right" :y1="mapWY(p)" :y2="mapWY(p)" stroke="var(--econ-svg-grid)" stroke-dasharray="3 3" />
                    <text :x="wBox.left - 6" :y="mapWY(p) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">
                      {{ p < 0 ? `-$${Math.abs(p)}` : `$${p}` }}
                    </text>
                  </g>

                  <g v-for="q in [1, 2, 3, 4, 5, 6, 7, 8]" :key="q">
                    <text :x="mapWX(q)" :y="mapWY(0) + 14" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">{{ q }}</text>
                  </g>
                  <text :x="(wBox.left + wBox.right) / 2" y="232" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">
                    供水量 Q（加侖）
                  </text>

                  <!-- Demand & MR curves -->
                  <path :d="waterDemandPath" fill="none" stroke="#2563eb" stroke-width="2.6" />
                  <path :d="waterMrPath" fill="none" stroke="#dc2626" stroke-width="2.6" />
                  <text :x="mapWX(7.6)" :y="mapWY(4.4)" text-anchor="end" class="fill-blue-700 dark:fill-blue-300 text-[11px] font-bold">需求 D (= AR)</text>
                  <text :x="mapWX(6.5)" :y="mapWY(-3.4)" class="fill-red-600 dark:fill-red-400 text-[11px] font-bold">MR</text>

                  <!-- Active Q highlight -->
                  <line
                    :x1="mapWX(waterQ)"
                    :y1="mapWY(activeWaterRow.price)"
                    :x2="mapWX(waterQ)"
                    :y2="mapWY(activeWaterRow.mr ?? 0)"
                    stroke="#6366f1"
                    stroke-width="1.5"
                    stroke-dasharray="3 2"
                  />
                  <circle :cx="mapWX(waterQ)" :cy="mapWY(activeWaterRow.price)" r="5" fill="#2563eb" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
                  <circle :cx="mapWX(waterQ)" :cy="mapWY(activeWaterRow.mr ?? 0)" r="5" fill="#dc2626" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
                </svg>
              </div>

              <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900">
                <table class="w-full text-xs text-left border-collapse">
                  <thead class="bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300">
                    <tr>
                      <th class="px-2.5 py-2 font-semibold">Q</th>
                      <th class="px-2.5 py-2 font-semibold">售價 P</th>
                      <th class="px-2.5 py-2 font-semibold">總收益 TR</th>
                      <th class="px-2.5 py-2 font-semibold">平均收益 AR</th>
                      <th class="px-2.5 py-2 font-semibold">邊際收益 MR</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-stone-100 dark:divide-stone-800">
                    <tr
                      v-for="row in waterRows"
                      :key="row.q"
                      class="cursor-pointer transition-colors"
                      :class="row.q === waterQ ? 'bg-indigo-50 dark:bg-indigo-950/40 font-semibold text-indigo-950 dark:text-indigo-100' : 'hover:bg-stone-50 dark:hover:bg-stone-800/60 text-slate-700 dark:text-stone-300'"
                      @click="if (row.q >= 1) { waterQ = row.q; markDone() }"
                    >
                      <td class="px-2.5 py-1.5">{{ row.q }}</td>
                      <td class="px-2.5 py-1.5">{{ formatCh15Currency(row.price) }}</td>
                      <td class="px-2.5 py-1.5">{{ formatCh15Currency(row.tr) }}</td>
                      <td class="px-2.5 py-1.5">{{ row.ar === null ? '—' : formatCh15Currency(row.ar) }}</td>
                      <td
                        class="px-2.5 py-1.5 font-semibold"
                        :class="(row.mr ?? 0) < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-800 dark:text-stone-200'"
                      >
                        {{ row.mr === null ? '—' : formatCh15Currency(row.mr) }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 2: Monopoly 2-Step Pricing & Profit -->
        <div v-else-if="item.value === 'pricing'" class="pt-4 space-y-4">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
            <div class="lg:col-span-5 space-y-4 min-w-0">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5 space-y-3">
                <div class="space-y-1.5">
                  <div class="flex items-center justify-between text-xs sm:text-sm">
                    <span class="font-semibold text-slate-700 dark:text-stone-300">市場需求強度（最高願付價）</span>
                    <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh15Currency(demandIntercept) }}</span>
                  </div>
                  <USlider v-model="demandIntercept" :min="70" :max="120" :step="5" color="primary" @update:model-value="markDone" />
                </div>

                <div class="space-y-1.5">
                  <div class="flex items-center justify-between text-xs sm:text-sm">
                    <span class="font-semibold text-slate-700 dark:text-stone-300">固定邊際成本（MC）</span>
                    <span class="font-bold text-rose-700 dark:text-rose-300">{{ formatCh15Currency(marginalCost) }}</span>
                  </div>
                  <USlider v-model="marginalCost" :min="10" :max="50" :step="5" color="error" @update:model-value="markDone" />
                </div>

                <div class="space-y-1.5">
                  <div class="flex items-center justify-between text-xs sm:text-sm">
                    <span class="font-semibold text-slate-700 dark:text-stone-300">固定成本（FC · 測試是否影響定價）</span>
                    <span class="font-bold text-amber-700 dark:text-amber-300">{{ formatCh15Currency(fixedCost) }}</span>
                  </div>
                  <USlider v-model="fixedCost" :min="100" :max="1200" :step="100" color="warning" @update:model-value="markDone" />
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2.5">
                <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                  <div class="text-xs text-slate-500 dark:text-stone-400">步驟 1：MR = MC 決定產量</div>
                  <div class="text-base font-bold text-slate-900 dark:text-stone-100 mt-0.5">Q* = {{ mono.monopolyQ }} 單位</div>
                </div>
                <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                  <div class="text-xs text-slate-500 dark:text-stone-400">步驟 2：需求線找獨佔價</div>
                  <div class="text-base font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">P* = {{ formatCh15Currency(mono.monopolyP) }}</div>
                </div>
                <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                  <div class="text-xs text-slate-500 dark:text-stone-400">平均總成本 ATC</div>
                  <div class="text-base font-bold text-slate-800 dark:text-stone-200 mt-0.5">{{ formatCh15Currency(mono.monopolyAtc, 1) }}</div>
                </div>
                <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                  <div class="text-xs text-slate-500 dark:text-stone-400">獨佔利潤 (P − ATC) × Q*</div>
                  <div
                    class="text-base font-bold mt-0.5"
                    :class="mono.monopolyProfit >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'"
                  >
                    {{ formatCh15Currency(mono.monopolyProfit) }}
                  </div>
                </div>
              </div>

              <UAlert
                color="info"
                variant="subtle"
                icon="i-lucide-help-circle"
                title="為什麼獨佔沒有「供給曲線」？"
                description="供給曲線描述的是「給定不同市價，廠商願供給多少」。但獨佔者是價格制定者，會同時決定產量與售價，而且決策完全取決於需求曲線的形狀，因此經濟學從不談「獨佔的供給曲線」。另外試著拖曳固定成本滑桿：FC 改變只影響利潤，完全不改變 P* 與 Q*！"
              />
            </div>

            <div class="lg:col-span-7 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 min-w-0">
              <svg viewBox="0 0 420 260" class="w-full h-auto max-w-full select-none" role="img" aria-label="獨佔利潤極大化定價圖">
                <g v-for="p in [20, 40, 60, 80, 100]" :key="p">
                  <line :x1="pBox.left" :x2="pBox.right" :y1="mapPY(p)" :y2="mapPY(p)" stroke="var(--econ-svg-grid)" stroke-dasharray="3 3" />
                  <text :x="pBox.left - 6" :y="mapPY(p) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">${{ p }}</text>
                </g>

                <!-- Profit / Loss Rectangle -->
                <rect
                  v-if="profitRect"
                  :x="profitRect.x"
                  :y="profitRect.y"
                  :width="profitRect.width"
                  :height="profitRect.height"
                  :fill="profitRect.isProfit ? '#10b981' : '#f43f5e'"
                  fill-opacity="0.2"
                  :stroke="profitRect.isProfit ? '#059669' : '#e11d48'"
                  stroke-width="1.2"
                />

                <!-- Axes -->
                <line :x1="pBox.left" :y1="pBox.top" :x2="pBox.left" :y2="pBox.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
                <line :x1="pBox.left" :y1="pBox.bottom" :x2="pBox.right" :y2="pBox.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
                <text :x="(pBox.left + pBox.right) / 2" y="252" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">產量 Q</text>

                <!-- Demand, MR, MC, ATC -->
                <line :x1="mapPX(0)" :y1="mapPY(demandIntercept)" :x2="mapPX(demandIntercept)" :y2="mapPY(0)" stroke="#2563eb" stroke-width="2.4" />
                <line :x1="mapPX(0)" :y1="mapPY(demandIntercept)" :x2="mapPX(demandIntercept / 2)" :y2="mapPY(0)" stroke="#dc2626" stroke-width="2.2" />
                <line :x1="pBox.left" :x2="pBox.right" :y1="mapPY(marginalCost)" :y2="mapPY(marginalCost)" stroke="#d97706" stroke-width="2.2" />
                <path :d="atcCurvePath" fill="none" stroke="#0d9488" stroke-width="2" />

                <!-- Vertical guide from Q* up to Demand -->
                <line :x1="mapPX(mono.monopolyQ)" :y1="mapPY(mono.monopolyP)" :x2="mapPX(mono.monopolyQ)" :y2="pBox.bottom" stroke="#4f46e5" stroke-width="1.5" stroke-dasharray="4 3" />
                <line :x1="pBox.left" :y1="mapPY(mono.monopolyP)" :x2="mapPX(mono.monopolyQ)" :y2="mapPY(mono.monopolyP)" stroke="#4f46e5" stroke-width="1.5" stroke-dasharray="4 3" />

                <!-- Point A (MR = MC) and Point B (Demand P*) -->
                <circle :cx="mapPX(mono.monopolyQ)" :cy="mapPY(marginalCost)" r="5" fill="#dc2626" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
                <text :x="mapPX(mono.monopolyQ) + 7" :y="mapPY(marginalCost) + 14" class="fill-red-700 dark:fill-red-300 text-[11px] font-bold">A (MR=MC)</text>

                <circle :cx="mapPX(mono.monopolyQ)" :cy="mapPY(mono.monopolyP)" r="5.5" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />
                <text :x="mapPX(mono.monopolyQ) + 8" :y="mapPY(mono.monopolyP) - 6" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">
                  B (P*=${{ mono.monopolyP }})
                </text>

                <!-- Curve labels -->
                <text :x="mapPX(Math.min(110, demandIntercept - 6))" :y="mapPY(10)" class="fill-blue-700 dark:fill-blue-300 text-[11px] font-bold">D</text>
                <text :x="mapPX(demandIntercept / 2 + 2)" :y="mapPY(6)" class="fill-red-600 dark:fill-red-400 text-[11px] font-bold">MR</text>
                <text :x="pBox.right - 6" :y="mapPY(marginalCost) - 5" text-anchor="end" class="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">MC</text>
                <text :x="pBox.right - 6" :y="mapPY(marginalCost + fixedCost / 115) - 6" text-anchor="end" class="fill-teal-700 dark:fill-teal-300 text-[11px] font-bold">ATC</text>
              </svg>
            </div>
          </div>
        </div>

        <!-- TAB 3: Patent Drugs vs Generic Drugs -->
        <div v-else class="pt-4 space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5">
            <div class="text-xs sm:text-sm text-slate-700 dark:text-stone-300">
              經典案例：抗憂鬱藥 <strong>Prozac（百憂解）</strong>在 2001 年專利到期前後的市場結構轉換
            </div>
            <div class="flex flex-wrap gap-2">
              <UButton
                size="xs"
                :color="!patentExpired ? 'primary' : 'neutral'"
                :variant="!patentExpired ? 'solid' : 'soft'"
                @click="patentExpired = false; markDone()"
              >
                專利保護期（獨佔）
              </UButton>
              <UButton
                size="xs"
                :color="patentExpired ? 'success' : 'neutral'"
                :variant="patentExpired ? 'solid' : 'soft'"
                @click="patentExpired = true; markDone()"
              >
                專利到期後（學名藥競爭）
              </UButton>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
              <div class="text-xs text-slate-500 dark:text-stone-400">市場定價</div>
              <div
                class="text-xl font-bold mt-1"
                :class="!patentExpired ? 'text-indigo-700 dark:text-indigo-300' : 'text-emerald-700 dark:text-emerald-300'"
              >
                {{ !patentExpired ? formatCh15Currency(drugMono.monopolyP) : formatCh15Currency(drugMono.competitiveP) }}
              </div>
              <div class="text-xs text-slate-500 dark:text-stone-400 mt-1">
                {{ !patentExpired ? '遠高於邊際成本 $16' : '競爭使價格跌近邊際成本 $16' }}
              </div>
            </div>
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
              <div class="text-xs text-slate-500 dark:text-stone-400">市場總供給量</div>
              <div class="text-xl font-bold text-slate-900 dark:text-stone-100 mt-1">
                {{ !patentExpired ? drugMono.monopolyQ : drugMono.competitiveQ }} 萬盒
              </div>
              <div class="text-xs text-slate-500 dark:text-stone-400 mt-1">
                {{ !patentExpired ? '產量受限於 MR = MC' : '更多病患負擔得起藥物' }}
              </div>
            </div>
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
              <div class="text-xs text-slate-500 dark:text-stone-400">品牌忠誠度現象</div>
              <div class="text-xs text-slate-700 dark:text-stone-300 mt-1 leading-relaxed">
                即使專利到期，原廠藥 Prozac 售價仍約為化學成分相同的學名藥（fluoxetine）的 3 倍，因部分病患仍偏好原廠品牌。
              </div>
            </div>
          </div>
        </div>
      </template>
    </UTabs>
  </section>
</template>
