<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  computeBudgetConstraint,
  computeCesOptimum,
  computeStapleLuxuryOptimum,
  evaluateMarginalUtilityRule,
  generateCesIndifferenceCurve,
  generateStapleLuxuryIndifferenceCurve,
  roundCh21
} from '~/utils/ch21Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref('optimum')
const tabs = [
  { label: '最適切點與邊際效用', value: 'optimum' },
  { label: '所得變動：正常財 vs 劣等財', value: 'income' },
  { label: '價格變動與需求曲線推導', value: 'demand' }
]

// --- Tab 1: Optimum & MU/P ---
const selectedOptPoint = ref<'optimum' | 'A' | 'B'>('optimum')
const optBase = computeCesOptimum(1000, 10, 2, 0.5, 1) // (50, 250)

const muApple = ref(6)
const muPear = ref(12)
const priceApple = 1
const pricePear = 2
const muCheck = computed(() =>
  evaluateMarginalUtilityRule(muApple.value, priceApple, muPear.value, pricePear)
)

// Tab 1 SVG mapping (viewBox 0 0 380 250)
const t1L = 48
const t1R = 20
const t1T = 20
const t1B = 40
const t1W = 380 - t1L - t1R
const t1H = 250 - t1T - t1B
const t1X = (x: number) => t1L + (x / 120) * t1W
const t1Y = (y: number) => t1T + t1H - (y / 600) * t1H

const toPoly = (pts: { x: number; y: number }[], mx: (v: number) => number, my: (v: number) => number) =>
  pts.map((p) => `${roundCh21(mx(p.x), 1)},${roundCh21(my(p.y), 1)}`).join(' ')

const optIcLow = toPoly(generateCesIndifferenceCurve(optBase.utility * 0.68, 0.5, 1, 6, 115, 580, 50), t1X, t1Y)
const optIcMid = toPoly(generateCesIndifferenceCurve(optBase.utility, 0.5, 1, 18, 115, 580, 50), t1X, t1Y)
const optIcHigh = toPoly(generateCesIndifferenceCurve(optBase.utility * 1.32, 0.5, 1, 32, 115, 580, 50), t1X, t1Y)

// --- Tab 2: Income Change (Normal vs Inferior) ---
const incomeMode = ref<'both-normal' | 'pepsi-inferior'>('both-normal')
const incomeBoost = ref(130) // 100 to 160 for StapleLuxury scale (or x10 for $1000-$1600)

const normalInit = computeCesOptimum(100, 10, 2, 0.5, 1)
const normalNew = computed(() => computeCesOptimum(incomeBoost.value, 10, 2, 0.5, 1))

const infInit = computeStapleLuxuryOptimum(100, 10, 2, 24, 0.15)
const infNew = computed(() => computeStapleLuxuryOptimum(incomeBoost.value, 10, 2, 24, 0.15))

const incX = (x: number) => t1L + (x / 18) * t1W
const incY = (y: number) => t1T + t1H - (y / 85) * t1H

const incChartData = computed(() => {
  if (incomeMode.value === 'both-normal') {
    return {
      initPt: { x: normalInit.x, y: normalInit.y },
      newPt: { x: normalNew.value.x, y: normalNew.value.y },
      initBc: computeBudgetConstraint(100, 10, 2),
      newBc: computeBudgetConstraint(incomeBoost.value, 10, 2),
      ic1: toPoly(generateCesIndifferenceCurve(normalInit.utility, 0.5, 1, 1.5, 17, 82, 50), incX, incY),
      ic2: toPoly(generateCesIndifferenceCurve(normalNew.value.utility, 0.5, 1, 2.2, 17, 82, 50), incX, incY)
    }
  }
  return {
    initPt: { x: infInit.meat, y: infInit.potatoes },
    newPt: { x: infNew.value.meat, y: infNew.value.potatoes },
    initBc: computeBudgetConstraint(100, 10, 2),
    newBc: computeBudgetConstraint(incomeBoost.value, 10, 2),
    ic1: toPoly(generateStapleLuxuryIndifferenceCurve(infInit.utility, 24, 0.15, 2.4, 15, 82, 50), incX, incY),
    ic2: toPoly(generateStapleLuxuryIndifferenceCurve(infNew.value.utility, 24, 0.15, 4.5, 17, 82, 50), incX, incY)
  }
})

// --- Tab 3: Price Change & Deriving Demand Curve ---
const pepsiPrice = ref(2.0) // $1.0 to $3.0
// Use sigma = 1.6, alpha = 0.5, I = 1000, Px = 10 -> smooth realistic Pepsi demand
const demandOpt = computed(() => computeCesOptimum(1000, 10, pepsiPrice.value, 0.5, 1.6))
const demandBase = computeCesOptimum(1000, 10, 2.0, 0.5, 1.6)
const demandLowP = computeCesOptimum(1000, 10, 1.0, 0.5, 1.6)

const demandCurvePts = computed(() => {
  const pts: { p: number; q: number }[] = []
  for (let p = 0.8; p <= 3.2; p += 0.1) {
    const opt = computeCesOptimum(1000, 10, p, 0.5, 1.6)
    pts.push({ p, q: opt.y })
  }
  return pts
})

// Left panel SVG (viewBox 0 0 320 230)
const dL = 46
const dR = 16
const dT = 18
const dB = 38
const dW = 320 - dL - dR
const dH = 230 - dT - dB
const dLeftX = (x: number) => dL + (x / 110) * dW
const dLeftY = (y: number) => dT + dH - (Math.min(y, 1050) / 1050) * dH

const dRightX = (q: number) => dL + (Math.min(q, 900) / 900) * dW
const dRightY = (p: number) => dT + dH - (Math.min(p, 3.5) / 3.5) * dH

const demandLeftIc = computed(() =>
  toPoly(
    generateCesIndifferenceCurve(demandOpt.value.utility, 0.5, 1.6, 8, 105, 1020, 50),
    dLeftX,
    dLeftY
  )
)

const demandRightPoly = computed(() =>
  demandCurvePts.value
    .map((pt) => `${roundCh21(dRightX(pt.q), 1)},${roundCh21(dRightY(pt.p), 1)}`)
    .join(' ')
)
</script>

<template>
  <section
    id="sec-optimum"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 space-y-6"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="success" variant="subtle" size="sm">核心模型 · 消費者最適選擇</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">切點條件與需求推導</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          消費者最適選擇、所得變動與需求曲線的誕生
        </h2>
      </div>
    </div>

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-emerald-400 bg-emerald-50/60 dark:bg-emerald-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 把「荷包」與「渴望」疊在一起
      </div>
      現在把剛才的兩張圖疊在一起：小美希望爬上<strong>越高的無異曲線越好</strong>，但雙腳不能踏出<strong>預算限制線</strong>一步。結果她能達到的最高點，正好是無異曲線「輕輕擦過」預算線的<strong>相切點（Optimum）</strong>——在這裡，她內心願意交換的比率（MRS）剛好等於市場開出的相對價格（P_x / P_y）。當她的薪水或可樂價格改變時，這個黃金切點就會跟著移動，進而畫出大家最熟悉的需求曲線！
    </div>

    <UTabs v-model="activeTab" :items="tabs" @update:model-value="emit('complete')">
      <template #content="{ item }">
        <!-- TAB 1: Optimum & Marginal Utility -->
        <div v-if="item.value === 'optimum'" class="pt-4 space-y-5">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
            <div class="lg:col-span-5 space-y-3 min-w-0">
              <div class="text-xs font-bold text-slate-700 dark:text-stone-300">點選圖上三個位置，比較為何切點最理想：</div>
              <div class="flex flex-wrap gap-2">
                <UButton
                  size="xs"
                  :color="selectedOptPoint === 'optimum' ? 'success' : 'neutral'"
                  :variant="selectedOptPoint === 'optimum' ? 'solid' : 'soft'"
                  @click="selectedOptPoint = 'optimum'; emit('complete')"
                >
                  最適切點（50, 250）
                </UButton>
                <UButton
                  size="xs"
                  :color="selectedOptPoint === 'A' ? 'error' : 'neutral'"
                  :variant="selectedOptPoint === 'A' ? 'solid' : 'soft'"
                  @click="selectedOptPoint = 'A'; emit('complete')"
                >
                  點 A（I₃ 買不起）
                </UButton>
                <UButton
                  size="xs"
                  :color="selectedOptPoint === 'B' ? 'secondary' : 'neutral'"
                  :variant="selectedOptPoint === 'B' ? 'solid' : 'soft'"
                  @click="selectedOptPoint = 'B'; emit('complete')"
                >
                  點 B（I₁ 次佳）
                </UButton>
              </div>

              <UAlert
                :color="selectedOptPoint === 'optimum' ? 'success' : selectedOptPoint === 'A' ? 'error' : 'warning'"
                variant="soft"
                :icon="selectedOptPoint === 'optimum' ? 'i-lucide-target' : selectedOptPoint === 'A' ? 'i-lucide-lock' : 'i-lucide-arrow-up-right'"
                :title="
                  selectedOptPoint === 'optimum'
                    ? '黃金切點：MRS = 相對價格（5）'
                    : selectedOptPoint === 'A'
                      ? '點 A：夢寐以求，但荷包不夠！'
                      : '點 B：買得起，但沒把錢花在刀口上！'
                "
                :description="
                  selectedOptPoint === 'optimum'
                    ? '無異曲線 I₂ 與預算線剛好相切。消費者的主觀評價（MRS）等於市場的客觀比價（P_x / P_y），達到預算內最高滿足感。'
                    : selectedOptPoint === 'A'
                      ? '點 A 位於更高的無異曲線 I₃ 上，滿足感確實更高，但它落在預算線外圍，現有收入根本買不起。'
                      : '點 B 雖然剛好花完預算，但曲線 I₁ 與預算線相交而非相切，代表只要調整披薩與可樂比例，就能免費跳到更高的 I₂！'
                "
              />

              <!-- Marginal Utility per Dollar Mini-Lab -->
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-3.5 space-y-3">
                <div class="text-xs font-bold text-slate-900 dark:text-stone-100">
                  另一種語言：每 1 美元的邊際效用相等（MU_x / P_x = MU_y / P_y）
                </div>
                <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
                  假設蘋果 $1、梨子 $2。調整下方最後一顆水果帶來的邊際效用（MU），診斷消費者是否已達最適：
                </p>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div class="space-y-1">
                    <div class="flex justify-between text-xs">
                      <span>蘋果 MU（$1）</span>
                      <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ muApple }}</span>
                    </div>
                    <USlider v-model="muApple" :min="1" :max="12" :step="1" color="primary" @update:model-value="emit('complete')" />
                  </div>
                  <div class="space-y-1">
                    <div class="flex justify-between text-xs">
                      <span>梨子 MU（$2）</span>
                      <span class="font-bold text-amber-700 dark:text-amber-300">{{ muPear }}</span>
                    </div>
                    <USlider v-model="muPear" :min="2" :max="16" :step="1" color="secondary" @update:model-value="emit('complete')" />
                  </div>
                </div>
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs bg-white dark:bg-stone-900 rounded-lg border border-stone-200 dark:border-stone-800 p-2.5">
                  <span>蘋果 MU/P = <strong>{{ roundCh21(muCheck.muPerDollarX, 2) }}</strong></span>
                  <span>梨子 MU/P = <strong>{{ roundCh21(muCheck.muPerDollarY, 2) }}</strong></span>
                  <UBadge
                    :color="muCheck.status === 'optimal' ? 'success' : 'warning'"
                    variant="subtle"
                    size="xs"
                  >
                    {{
                      muCheck.status === 'optimal'
                        ? '已達最適！'
                        : muCheck.status === 'buy-more-x'
                          ? '應多買蘋果、少買梨子'
                          : '應多買梨子、少買蘋果'
                    }}
                  </UBadge>
                </div>
              </div>
            </div>

            <div class="lg:col-span-7 min-w-0">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
                <svg viewBox="0 0 380 250" class="w-full h-auto max-w-full select-none" role="img" aria-label="消費者最適選擇相切圖">
                  <!-- Budget line (100,0) to (0,500) -->
                  <line :x1="t1X(0)" :y1="t1Y(500)" :x2="t1X(100)" :y2="t1Y(0)" stroke="var(--econ-svg-axis)" stroke-width="2.5" />
                  <!-- Indifference Curves -->
                  <polyline :points="optIcLow" fill="none" stroke="var(--econ-svg-muted-slate)" stroke-width="2" />
                  <polyline :points="optIcMid" fill="none" stroke="#10b981" stroke-width="3" />
                  <polyline :points="optIcHigh" fill="none" stroke="#e11d48" stroke-width="2" stroke-dasharray="4,3" />
                  <!-- Curve labels -->
                  <text :x="t1X(108)" :y="t1Y(45)" fill="var(--econ-svg-muted-slate)" font-size="11" font-weight="700">I₁</text>
                  <text :x="t1X(108)" :y="t1Y(125)" fill="var(--econ-svg-emerald-text)" font-size="11" font-weight="700">I₂</text>
                  <text :x="t1X(108)" :y="t1Y(215)" fill="var(--econ-svg-rose-text)" font-size="11" font-weight="700">I₃</text>

                  <!-- Axes -->
                  <line :x1="t1L" :y1="t1T" :x2="t1L" :y2="250 - t1B" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
                  <line :x1="t1L" :y1="250 - t1B" :x2="380 - t1R" :y2="250 - t1B" stroke="var(--econ-svg-axis)" stroke-width="1.6" />

                  <!-- Point B (suboptimal on I1 & budget line: approx x=18, y=410) -->
                  <circle :cx="t1X(18)" :cy="t1Y(410)" :r="selectedOptPoint === 'B' ? 7 : 5" fill="#d97706" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />
                  <text :x="t1X(18) - 16" :y="t1Y(410) + 4" fill="var(--econ-svg-amber-text)" font-size="11" font-weight="700">B</text>

                  <!-- Point A (unaffordable on I3: x=70, y=310) -->
                  <circle :cx="t1X(70)" :cy="t1Y(310)" :r="selectedOptPoint === 'A' ? 7 : 5" fill="#e11d48" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />
                  <text :x="t1X(70) + 10" :y="t1Y(310) - 4" fill="var(--econ-svg-rose-text)" font-size="11" font-weight="700">A</text>

                  <!-- Optimum (50, 250) -->
                  <line :x1="t1L" :y1="t1Y(250)" :x2="t1X(50)" :y2="t1Y(250)" stroke="#10b981" stroke-width="1" stroke-dasharray="3,3" />
                  <line :x1="t1X(50)" :y1="t1Y(250)" :x2="t1X(50)" :y2="250 - t1B" stroke="#10b981" stroke-width="1" stroke-dasharray="3,3" />
                  <circle :cx="t1X(50)" :cy="t1Y(250)" :r="selectedOptPoint === 'optimum' ? 7.5 : 5.5" fill="#10b981" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />
                  <text :x="t1X(50) + 10" :y="t1Y(250) - 10" fill="var(--econ-svg-emerald-text)" font-size="11" font-weight="700">最適點 (50, 250)</text>

                  <text :x="t1L + t1W / 2" y="242" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700">披薩數量（份）</text>
                  <text x="14" :y="t1T + t1H / 2" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700" :transform="`rotate(-90 14 ${t1T + t1H / 2})`">可樂數量（公升）</text>
                </svg>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 2: Income Changes (Normal vs Inferior) -->
        <div v-else-if="item.value === 'income'" class="pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
          <div class="lg:col-span-5 space-y-4 min-w-0">
            <div class="flex flex-wrap gap-2">
              <UButton
                size="xs"
                :color="incomeMode === 'both-normal' ? 'primary' : 'neutral'"
                :variant="incomeMode === 'both-normal' ? 'solid' : 'soft'"
                @click="incomeMode = 'both-normal'; emit('complete')"
              >
                兩者皆為正常財
              </UButton>
              <UButton
                size="xs"
                :color="incomeMode === 'pepsi-inferior' ? 'secondary' : 'neutral'"
                :variant="incomeMode === 'pepsi-inferior' ? 'solid' : 'soft'"
                @click="incomeMode = 'pepsi-inferior'; emit('complete')"
              >
                縱軸為劣等財（例如平價飲品／公車）
              </UButton>
            </div>

            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-2">
              <div class="flex flex-wrap justify-between text-xs sm:text-sm">
                <span class="font-semibold text-slate-800 dark:text-stone-200">調整所得水準（基準 = $100）</span>
                <span class="font-bold text-indigo-700 dark:text-indigo-300">${{ incomeBoost }}</span>
              </div>
              <USlider v-model="incomeBoost" :min="100" :max="160" :step="5" color="primary" @update:model-value="emit('complete')" />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                <div class="text-xs text-slate-500 dark:text-stone-400">披薩消費量（正常財）</div>
                <div class="text-base font-bold text-emerald-700 dark:text-emerald-300 mt-1">
                  {{ roundCh21(incChartData.initPt.x, 1) }} → {{ roundCh21(incChartData.newPt.x, 1) }}
                </div>
                <div class="text-xs text-emerald-600 dark:text-emerald-400">
                  {{ incChartData.newPt.x >= incChartData.initPt.x ? '隨所得增加而上升' : '不變' }}
                </div>
              </div>
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                <div class="text-xs text-slate-500 dark:text-stone-400">
                  {{ incomeMode === 'both-normal' ? '可樂消費量（正常財）' : '平價飲品（劣等財）' }}
                </div>
                <div
                  class="text-base font-bold mt-1"
                  :class="incChartData.newPt.y < incChartData.initPt.y ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'"
                >
                  {{ roundCh21(incChartData.initPt.y, 1) }} → {{ roundCh21(incChartData.newPt.y, 1) }}
                </div>
                <div class="text-xs" :class="incChartData.newPt.y < incChartData.initPt.y ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'">
                  {{ incChartData.newPt.y < incChartData.initPt.y ? '變有錢反而買更少！' : '隨所得增加而上升' }}
                </div>
              </div>
            </div>

            <UAlert
              :color="incomeMode === 'both-normal' ? 'success' : 'warning'"
              variant="soft"
              icon="i-lucide-wallet"
              :title="incomeMode === 'both-normal' ? '正常財（Normal Good）' : '劣等財（Inferior Good）'"
              :description="
                incomeMode === 'both-normal'
                  ? '所得增加使預算線平行外移，兩種商品消費量同時上升，這是大多數商品的常態。'
                  : '所得增加時，消費者有錢改買更高品質替代品（例如改搭計程車而不搭公車），因此該商品消費量反而下降！'
              "
            />
          </div>

          <div class="lg:col-span-7 min-w-0">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
              <svg viewBox="0 0 380 250" class="w-full h-auto max-w-full select-none" role="img" aria-label="所得變動對正常財與劣等財影響圖">
                <!-- Initial & New Budget lines -->
                <line :x1="incX(0)" :y1="incY(incChartData.initBc.maxY)" :x2="incX(incChartData.initBc.maxX)" :y2="incY(0)" stroke="var(--econ-svg-muted-slate)" stroke-width="2" />
                <line :x1="incX(0)" :y1="incY(incChartData.newBc.maxY)" :x2="incX(incChartData.newBc.maxX)" :y2="incY(0)" stroke="#4f46e5" stroke-width="2.6" />
                <!-- ICs -->
                <polyline :points="incChartData.ic1" fill="none" stroke="var(--econ-svg-muted-slate)" stroke-width="2" />
                <polyline :points="incChartData.ic2" fill="none" stroke="#10b981" stroke-width="2.6" />

                <!-- Axes -->
                <line :x1="t1L" :y1="t1T" :x2="t1L" :y2="250 - t1B" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
                <line :x1="t1L" :y1="250 - t1B" :x2="380 - t1R" :y2="250 - t1B" stroke="var(--econ-svg-axis)" stroke-width="1.6" />

                <!-- Points -->
                <circle :cx="incX(incChartData.initPt.x)" :cy="incY(incChartData.initPt.y)" r="5" fill="var(--econ-svg-text)" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
                <text :x="incX(incChartData.initPt.x) - 8" :y="incY(incChartData.initPt.y) + 16" text-anchor="end" fill="var(--econ-svg-text)" font-size="11" font-weight="700">原最適</text>

                <circle :cx="incX(incChartData.newPt.x)" :cy="incY(incChartData.newPt.y)" r="6" fill="#10b981" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />
                <text :x="incX(incChartData.newPt.x) + 8" :y="incY(incChartData.newPt.y) - 8" fill="var(--econ-svg-emerald-text)" font-size="11" font-weight="700">新最適</text>

                <text :x="t1L + t1W / 2" y="242" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700">披薩（正常財）</text>
                <text x="14" :y="t1T + t1H / 2" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700" :transform="`rotate(-90 14 ${t1T + t1H / 2})`">
                  {{ incomeMode === 'both-normal' ? '可樂（正常財）' : '平價飲品（劣等財）' }}
                </text>
              </svg>
            </div>
          </div>
        </div>

        <!-- TAB 3: Deriving the Demand Curve -->
        <div v-else class="pt-4 space-y-4">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-slate-800 dark:text-stone-200">拖曳改變可樂價格（P_pepsi），同步觀察雙圖連動</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">${{ roundCh21(pepsiPrice, 2) }} / 公升</span>
            </div>
            <USlider v-model="pepsiPrice" :min="1.0" :max="3.0" :step="0.1" color="primary" @update:model-value="emit('complete')" />
            <div class="flex flex-wrap gap-2">
              <UButton size="xs" variant="soft" color="neutral" @click="pepsiPrice = 2.0; emit('complete')">原價 $2.0</UButton>
              <UButton size="xs" variant="soft" color="success" @click="pepsiPrice = 1.0; emit('complete')">特價 $1.0（需求量大增）</UButton>
              <UButton size="xs" variant="soft" color="error" @click="pepsiPrice = 3.0; emit('complete')">漲價 $3.0（需求量縮水）</UButton>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <!-- Left: Consumer's Optimum -->
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 min-w-0">
              <div class="text-xs font-bold text-slate-800 dark:text-stone-200 mb-1.5 text-center">（左）預算線旋轉與消費者最適點</div>
              <svg viewBox="0 0 320 230" class="w-full h-auto max-w-full select-none" role="img" aria-label="價格變動預算線旋轉圖">
                <!-- Baseline P=2 -->
                <line :x1="dLeftX(0)" :y1="dLeftY(500)" :x2="dLeftX(100)" :y2="dLeftY(0)" stroke="var(--econ-svg-grid-slate)" stroke-width="1.8" stroke-dasharray="4,3" />
                <!-- Current Budget line -->
                <line :x1="dLeftX(0)" :y1="dLeftY(1000 / pepsiPrice)" :x2="dLeftX(100)" :y2="dLeftY(0)" stroke="#4f46e5" stroke-width="2.5" />
                <!-- Current IC -->
                <polyline :points="demandLeftIc" fill="none" stroke="#10b981" stroke-width="2.4" />

                <!-- Axes -->
                <line :x1="dL" :y1="dT" :x2="dL" :y2="230 - dB" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
                <line :x1="dL" :y1="230 - dB" :x2="320 - dR" :y2="230 - dB" stroke="var(--econ-svg-axis)" stroke-width="1.6" />

                <!-- Guides to active optimum -->
                <line :x1="dL" :y1="dLeftY(demandOpt.y)" :x2="dLeftX(demandOpt.x)" :y2="dLeftY(demandOpt.y)" stroke="#10b981" stroke-width="1.2" stroke-dasharray="3,3" />
                <circle :cx="dLeftX(demandOpt.x)" :cy="dLeftY(demandOpt.y)" r="5.5" fill="#10b981" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />
                <text :x="dL - 5" :y="dLeftY(demandOpt.y) + 4" text-anchor="end" fill="var(--econ-svg-emerald-text)" font-size="11" font-weight="700">
                  {{ Math.round(demandOpt.y) }}
                </text>

                <text :x="dL + dW / 2" y="222" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="700">披薩數量</text>
                <text x="13" :y="dT + dH / 2" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="700" :transform="`rotate(-90 13 ${dT + dH / 2})`">可樂（公升）</text>
              </svg>
            </div>

            <!-- Right: Derived Demand Curve -->
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 min-w-0">
              <div class="text-xs font-bold text-slate-800 dark:text-stone-200 mb-1.5 text-center">（右）推導出的可樂需求曲線</div>
              <svg viewBox="0 0 320 230" class="w-full h-auto max-w-full select-none" role="img" aria-label="推導出的可樂需求曲線">
                <!-- Demand Curve -->
                <polyline :points="demandRightPoly" fill="none" stroke="#4f46e5" stroke-width="2.8" />
                <text :x="dRightX(760)" :y="dRightY(1.15)" fill="var(--econ-svg-indigo-text)" font-size="11" font-weight="700">Demand</text>

                <!-- Reference points P=2 and P=1 -->
                <circle :cx="dRightX(demandBase.y)" :cy="dRightY(2)" r="3.5" fill="var(--econ-svg-muted-slate)" />
                <circle :cx="dRightX(demandLowP.y)" :cy="dRightY(1)" r="3.5" fill="var(--econ-svg-muted-slate)" />

                <!-- Axes -->
                <line :x1="dL" :y1="dT" :x2="dL" :y2="230 - dB" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
                <line :x1="dL" :y1="230 - dB" :x2="320 - dR" :y2="230 - dB" stroke="var(--econ-svg-axis)" stroke-width="1.6" />

                <!-- Active point on demand curve -->
                <line :x1="dL" :y1="dRightY(pepsiPrice)" :x2="dRightX(demandOpt.y)" :y2="dRightY(pepsiPrice)" stroke="#d97706" stroke-width="1.2" stroke-dasharray="3,3" />
                <line :x1="dRightX(demandOpt.y)" :y1="dRightY(pepsiPrice)" :x2="dRightX(demandOpt.y)" :y2="230 - dB" stroke="#d97706" stroke-width="1.2" stroke-dasharray="3,3" />
                <circle :cx="dRightX(demandOpt.y)" :cy="dRightY(pepsiPrice)" r="6" fill="#d97706" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />

                <text :x="dL - 6" :y="dRightY(pepsiPrice) + 4" text-anchor="end" fill="var(--econ-svg-amber-text)" font-size="11" font-weight="700">
                  ${{ roundCh21(pepsiPrice, 1) }}
                </text>
                <text :x="dRightX(demandOpt.y)" :y="230 - dB + 14" text-anchor="middle" fill="var(--econ-svg-amber-text)" font-size="11" font-weight="700">
                  {{ Math.round(demandOpt.y) }}
                </text>

                <text :x="dL + dW / 2" y="222" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="700">可樂需求量（公升）</text>
                <text x="13" :y="dT + dH / 2" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="700" :transform="`rotate(-90 13 ${dT + dH / 2})`">可樂價格 ($)</text>
              </svg>
            </div>
          </div>

          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
            <strong class="text-emerald-900 dark:text-emerald-200">理論基石：</strong>
            現在可樂價格為 <strong>${{ roundCh21(pepsiPrice, 2) }}</strong>，消費者最適購買量為 <strong>{{ Math.round(demandOpt.y) }} 公升</strong>（披薩 {{ Math.round(demandOpt.x) }} 份）。每一組價格對應的最適切點，串起來正是市場上向下傾斜的需求曲線！
          </div>
        </div>
      </template>
    </UTabs>
  </section>
</template>
