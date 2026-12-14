<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  calcAnnuityPresentValue,
  calcBreakEvenRate,
  calcFutureValue,
  calcPresentValue,
  calcRuleOf70FutureValue,
  calcRuleOf70Years,
  generateGrowthSeries
} from '~/utils/ch27Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// --- Part 1: Present Value & Future Value Decision Lab ---
type ScenarioId = 'personal' | 'factory' | 'lottery'

const scenarioTabs = [
  { label: '個人獎金抉擇', value: 'personal' },
  { label: '企業建廠投資', value: 'factory' },
  { label: '百萬樂透領法', value: 'lottery' }
]

const activeScenario = ref<ScenarioId>('personal')
const interestRatePct = ref(5) // %
const customYears = ref(10)
const customFutureAmount = ref(200)
const customTodayAmount = ref(100)

// Lottery parameters
const lotteryAnnualPayment = ref(20000)
const lotteryYears = ref(50)
const lotteryLumpSum = ref(400000)

const selectScenario = (val: string | number) => {
  const id = String(val) as ScenarioId
  activeScenario.value = id
  if (id === 'personal') {
    interestRatePct.value = 5
    customYears.value = 10
    customTodayAmount.value = 100
    customFutureAmount.value = 200
  } else if (id === 'factory') {
    interestRatePct.value = 5
    customYears.value = 10
    customTodayAmount.value = 100 // $100M
    customFutureAmount.value = 200 // $200M
  } else {
    interestRatePct.value = 7
    lotteryAnnualPayment.value = 20000
    lotteryYears.value = 50
    lotteryLumpSum.value = 400000
  }
  emit('complete')
}

const rateDecimal = computed(() => interestRatePct.value / 100)

const currentPv = computed(() => {
  if (activeScenario.value === 'lottery') {
    return calcAnnuityPresentValue(lotteryAnnualPayment.value, rateDecimal.value, lotteryYears.value)
  }
  return calcPresentValue(customFutureAmount.value, rateDecimal.value, customYears.value)
})

const currentTodayBenchmark = computed(() =>
  activeScenario.value === 'lottery' ? lotteryLumpSum.value : customTodayAmount.value
)

const todayGrownToFuture = computed(() => {
  if (activeScenario.value === 'lottery') {
    return calcFutureValue(lotteryLumpSum.value, rateDecimal.value, lotteryYears.value)
  }
  return calcFutureValue(customTodayAmount.value, rateDecimal.value, customYears.value)
})

const breakEvenRatePct = computed(() => {
  if (activeScenario.value === 'lottery') {
    // Binary search for annuity break-even rate
    let lo = 0
    let hi = 0.5
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2
      const pv = calcAnnuityPresentValue(lotteryAnnualPayment.value, mid, lotteryYears.value)
      if (pv > lotteryLumpSum.value) lo = mid
      else hi = mid
    }
    return ((lo + hi) / 2) * 100
  }
  return calcBreakEvenRate(customTodayAmount.value, customFutureAmount.value, customYears.value) * 100
})

const preferFutureOption = computed(() => currentPv.value > currentTodayBenchmark.value)

const unitSuffix = computed(() => (activeScenario.value === 'factory' ? ' 百萬美元' : ' 美元'))

const formatCurrency = (val: number) => {
  if (activeScenario.value === 'factory') {
    return `$${val.toFixed(1)}M`
  }
  return `$${Math.round(val).toLocaleString('en-US')}`
}

// SVG PV vs Interest Rate Curve (r from 0% to 15%)
const pvChart = { w: 400, h: 240, padL: 54, padR: 20, padT: 20, padB: 42 }
const maxChartRate = 15

const pvCurveMaxY = computed(() => {
  const pvAtZero =
    activeScenario.value === 'lottery'
      ? lotteryAnnualPayment.value * lotteryYears.value
      : customFutureAmount.value
  return Math.max(pvAtZero, currentTodayBenchmark.value) * 1.08
})

const pvX = (rPct: number) =>
  pvChart.padL + (rPct / maxChartRate) * (pvChart.w - pvChart.padL - pvChart.padR)
const pvY = (val: number) =>
  pvChart.h - pvChart.padB - (val / pvCurveMaxY.value) * (pvChart.h - pvChart.padT - pvChart.padB)

const pvCurvePath = computed(() => {
  const pts: string[] = []
  for (let r = 0; r <= maxChartRate; r += 0.5) {
    const pv =
      activeScenario.value === 'lottery'
        ? calcAnnuityPresentValue(lotteryAnnualPayment.value, r / 100, lotteryYears.value)
        : calcPresentValue(customFutureAmount.value, r / 100, customYears.value)
    pts.push(`${r === 0 ? 'M' : 'L'} ${pvX(r).toFixed(1)} ${pvY(pv).toFixed(1)}`)
  }
  return pts.join(' ')
})

const pvTicksY = computed(() => {
  const max = pvCurveMaxY.value
  return [0, 0.25, 0.5, 0.75, 1].map((frac) => ({
    val: max * frac,
    y: pvY(max * frac),
    label:
      activeScenario.value === 'lottery'
        ? `$${Math.round((max * frac) / 1000)}k`
        : activeScenario.value === 'factory'
          ? `$${Math.round(max * frac)}M`
          : `$${Math.round(max * frac)}`
  }))
})

// --- Part 2: Compounding & Rule of 70 Simulator ---
const growthRateA = ref(1) // Marshall: 1%
const growthRateB = ref(3) // Lily: 3%
const growthHorizon = ref(40) // 40 years (age 22 -> 62)
const initialSalary = ref(30000)

const seriesA = computed(() =>
  generateGrowthSeries(initialSalary.value, growthRateA.value / 100, growthHorizon.value, 1)
)
const seriesB = computed(() =>
  generateGrowthSeries(initialSalary.value, growthRateB.value / 100, growthHorizon.value, 1)
)
const finalA = computed(() => seriesA.value[seriesA.value.length - 1]?.value ?? initialSalary.value)
const finalB = computed(() => seriesB.value[seriesB.value.length - 1]?.value ?? initialSalary.value)

const doublingA = computed(() => calcRuleOf70Years(growthRateA.value))
const doublingB = computed(() => calcRuleOf70Years(growthRateB.value))

const franklinRule70 = computed(() => calcRuleOf70FutureValue(5000, 7, 200))

// SVG for Compounding Comparison
const compChart = { w: 400, h: 220, padL: 58, padR: 20, padT: 20, padB: 38 }
const compMaxY = computed(() => Math.max(finalA.value, finalB.value, initialSalary.value * 2) * 1.1)
const compX = (yr: number) =>
  compChart.padL + (yr / Math.max(1, growthHorizon.value)) * (compChart.w - compChart.padL - compChart.padR)
const compY = (val: number) =>
  compChart.h - compChart.padB - (val / compMaxY.value) * (compChart.h - compChart.padT - compChart.padB)

const compPathA = computed(() =>
  seriesA.value
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${compX(p.year).toFixed(1)} ${compY(p.value).toFixed(1)}`)
    .join(' ')
)
const compPathB = computed(() =>
  seriesB.value
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${compX(p.year).toFixed(1)} ${compY(p.value).toFixed(1)}`)
    .join(' ')
)

const resetAll = () => {
  selectScenario('personal')
  growthRateA.value = 1
  growthRateB.value = 3
  growthHorizon.value = 40
  initialSalary.value = 30000
}
</script>

<template>
  <section
    id="sec-time-value"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">核心工具 1 · 時間價值</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">現值 / 終值 / 複利</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          貨幣的時間價值：現值、終值與複利魔力
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetAll"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 今天的 $100 與 10 年後的 $200，哪一個更值錢？
      </div>
      人生中幾乎所有財務決策——存定存、申請房貸、規劃退休金或評估企業設廠——都繞不開兩個核心元素：<strong>時間（Time）</strong>與<strong>風險（Risk）</strong>。
      如果有人提議「今天給你 $100」或「10 年後給你 $100」，你一定會秒選今天，因為今天的錢可以存進銀行生利息。
      但如果選項變成「今天拿 $100」對決「10 年後拿 $200」呢？要公平比較不同時間點的金額，我們必須使用<strong>現值（Present Value）</strong>與<strong>折現（Discounting）</strong>工具，把未來的錢換算回今天的價值。
    </div>

    <!-- Formula Summary Strip -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-3.5">
        <div class="text-xs font-semibold text-indigo-700 dark:text-indigo-300 mb-1">終值（Future Value, FV）與複利（Compounding）</div>
        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          今天存入本金 <span class="font-mono font-semibold text-slate-900 dark:text-stone-100">PV</span>，年利率為
          <span class="font-mono font-semibold text-slate-900 dark:text-stone-100">r</span>，利息持續滾入生息
          <span class="font-mono font-semibold text-slate-900 dark:text-stone-100">N</span> 年後：
          <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">FV = PV × (1 + r)<sup>N</sup></span>
        </p>
      </div>
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-3.5">
        <div class="text-xs font-semibold text-emerald-700 dark:text-emerald-300 mb-1">現值（Present Value, PV）與折現（Discounting）</div>
        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          未來 <span class="font-mono font-semibold text-slate-900 dark:text-stone-100">N</span> 年後收到的金額
          <span class="font-mono font-semibold text-slate-900 dark:text-stone-100">X</span>，換算回今日所需的本金為：
          <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">PV = X / (1 + r)<sup>N</sup></span>
        </p>
      </div>
    </div>

    <!-- Interactive Lab 1: PV Decision Sandbox -->
    <div class="space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
          <UIcon name="i-lucide-calculator" class="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          互動實驗一：跨期決策與折現曲線
        </h3>
        <UTabs
          :items="scenarioTabs"
          :model-value="activeScenario"
          size="xs"
          @update:model-value="selectScenario"
        />
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <!-- Controls -->
        <div class="lg:col-span-5 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
            <!-- Interest Rate Slider -->
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span class="font-semibold text-slate-700 dark:text-stone-300">市場年利率（r）</span>
                <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ interestRatePct.toFixed(1) }}%</span>
              </div>
              <USlider
                v-model="interestRatePct"
                :min="0"
                :max="15"
                :step="0.5"
                color="primary"
                @update:model-value="emit('complete')"
              />
              <div class="flex flex-wrap gap-1.5 pt-1">
                <UButton
                  v-for="presetR in [0, 5, 7, 8, 12]"
                  :key="presetR"
                  size="xs"
                  :variant="interestRatePct === presetR ? 'solid' : 'soft'"
                  :color="interestRatePct === presetR ? 'primary' : 'neutral'"
                  @click="interestRatePct = presetR; emit('complete')"
                >
                  r = {{ presetR }}%
                </UButton>
              </div>
            </div>

            <!-- Scenario-specific sliders -->
            <template v-if="activeScenario !== 'lottery'">
              <div class="space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span class="font-semibold text-slate-700 dark:text-stone-300">
                    {{ activeScenario === 'factory' ? '等待回收年數（N）' : '等待年數（N）' }}
                  </span>
                  <span class="font-mono font-bold text-slate-900 dark:text-stone-100">{{ customYears }} 年</span>
                </div>
                <USlider
                  v-model="customYears"
                  :min="1"
                  :max="30"
                  :step="1"
                  color="secondary"
                  @update:model-value="emit('complete')"
                />
              </div>

              <div class="space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span class="font-semibold text-slate-700 dark:text-stone-300">
                    {{ activeScenario === 'factory' ? '未來工廠收益（X）' : '未來領取金額（X）' }}
                  </span>
                  <span class="font-mono font-bold text-slate-900 dark:text-stone-100">{{ customFutureAmount }}{{ unitSuffix }}</span>
                </div>
                <USlider
                  v-model="customFutureAmount"
                  :min="100"
                  :max="400"
                  :step="10"
                  color="success"
                  @update:model-value="emit('complete')"
                />
              </div>
            </template>

            <template v-else>
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 text-xs text-slate-600 dark:text-stone-400 space-y-1">
                <div class="font-semibold text-slate-800 dark:text-stone-200">百萬樂透領取方案</div>
                <p>• 分期方案：每年領 <strong>$20,000</strong>，連領 <strong>50 年</strong>（名目總額 $1,000,000）</p>
                <p>• 一次領取：今天立刻領 <strong>$400,000</strong> 現金</p>
              </div>
            </template>
          </div>

          <!-- KPI Cards -->
          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
              <div class="text-xs text-slate-500 dark:text-stone-400">未來方案的現值（PV）</div>
              <div class="text-lg sm:text-xl font-bold font-mono text-indigo-700 dark:text-indigo-300 mt-0.5">
                {{ formatCurrency(currentPv) }}
              </div>
              <div class="text-[11px] text-slate-500 dark:text-stone-400 mt-0.5">
                比較基準：{{ formatCurrency(currentTodayBenchmark) }}
              </div>
            </div>
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
              <div class="text-xs text-slate-500 dark:text-stone-400">損益兩平利率</div>
              <div class="text-lg sm:text-xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-0.5">
                {{ breakEvenRatePct.toFixed(2) }}%
              </div>
              <div class="text-[11px] text-slate-500 dark:text-stone-400 mt-0.5">
                高於此利率選今天更划算
              </div>
            </div>
          </div>

          <!-- Decision Callout -->
          <UAlert
            :color="preferFutureOption ? 'success' : 'warning'"
            variant="subtle"
            :icon="preferFutureOption ? 'i-lucide-check-circle-2' : 'i-lucide-alert-circle'"
            :title="
              activeScenario === 'factory'
                ? preferFutureOption
                  ? '決策建議：應該建廠投資！'
                  : '決策建議：放棄建廠，改存銀行更划算！'
                : activeScenario === 'lottery'
                  ? preferFutureOption
                    ? '決策建議：選擇 50 年分期領取！'
                    : '決策建議：立刻領取 $400,000 一次現金！'
                  : preferFutureOption
                    ? '決策建議：選擇等待未來金額！'
                    : '決策建議：立刻拿今天的現金！'
            "
            :description="
              activeScenario === 'factory'
                ? `在利率 ${interestRatePct.toFixed(1)}% 下，未來回收的現值為 ${formatCurrency(currentPv)}，${preferFutureOption ? '高於' : '低於'}今日建廠成本 ${formatCurrency(currentTodayBenchmark)}。這也解釋了為何利率上升會使企業投資需求下降！`
                : activeScenario === 'lottery'
                  ? `在利率 ${interestRatePct.toFixed(1)}% 下，50 年每年 $20,000 折現回今日僅值 ${formatCurrency(currentPv)}，${preferFutureOption ? '高於' : '遠低於'}立刻領取的 $400,000。名目百萬其實縮水了！`
                  : `在利率 ${interestRatePct.toFixed(1)}% 下，未來金額的現值為 ${formatCurrency(currentPv)}；若改拿今日的 ${formatCurrency(currentTodayBenchmark)} 存銀行 ${customYears} 年，終值將變為 ${formatCurrency(todayGrownToFuture)}。`
            "
          />
        </div>

        <!-- SVG Chart: PV vs Interest Rate -->
        <div class="lg:col-span-7 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span class="text-xs font-bold text-slate-700 dark:text-stone-300">利率越高，未來現金流的現值越低</span>
              <span class="text-xs text-slate-500 dark:text-stone-400">虛線：今日比較基準（{{ formatCurrency(currentTodayBenchmark) }}）</span>
            </div>
            <svg
              :viewBox="`0 0 ${pvChart.w} ${pvChart.h}`"
              class="w-full h-auto max-w-full select-none"
              role="img"
              aria-label="現值隨利率變化曲線圖"
            >
              <!-- Horizontal grid & Y ticks -->
              <g v-for="(tick, idx) in pvTicksY" :key="idx">
                <line
                  :x1="pvChart.padL"
                  :x2="pvChart.w - pvChart.padR"
                  :y1="tick.y"
                  :y2="tick.y"
                  stroke="var(--econ-svg-grid)"
                  stroke-width="1"
                />
                <text
                  :x="pvChart.padL - 8"
                  :y="tick.y + 4"
                  text-anchor="end"
                  class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono"
                >
                  {{ tick.label }}
                </text>
              </g>

              <!-- Axes -->
              <line
                :x1="pvChart.padL"
                :y1="pvChart.padT"
                :x2="pvChart.padL"
                :y2="pvChart.h - pvChart.padB"
                stroke="var(--econ-svg-muted-slate)"
                stroke-width="1.5"
              />
              <line
                :x1="pvChart.padL"
                :y1="pvChart.h - pvChart.padB"
                :x2="pvChart.w - pvChart.padR"
                :y2="pvChart.h - pvChart.padB"
                stroke="var(--econ-svg-muted-slate)"
                stroke-width="1.5"
              />

              <!-- X ticks -->
              <g v-for="rTick in [0, 3, 6, 9, 12, 15]" :key="rTick">
                <line
                  :x1="pvX(rTick)"
                  :x2="pvX(rTick)"
                  :y1="pvChart.h - pvChart.padB"
                  :y2="pvChart.h - pvChart.padB + 5"
                  stroke="var(--econ-svg-muted-slate)"
                  stroke-width="1"
                />
                <text
                  :x="pvX(rTick)"
                  :y="pvChart.h - pvChart.padB + 18"
                  text-anchor="middle"
                  class="fill-slate-600 dark:fill-stone-300 text-[11px] font-mono"
                >
                  {{ rTick }}%
                </text>
              </g>

              <!-- Axis Labels -->
              <text
                :x="(pvChart.padL + pvChart.w - pvChart.padR) / 2"
                :y="pvChart.h - 6"
                text-anchor="middle"
                class="fill-slate-700 dark:fill-stone-200 text-[11px] font-semibold"
              >
                市場年利率 r (%)
              </text>

              <!-- Benchmark horizontal dashed line -->
              <line
                :x1="pvChart.padL"
                :x2="pvChart.w - pvChart.padR"
                :y1="pvY(currentTodayBenchmark)"
                :y2="pvY(currentTodayBenchmark)"
                stroke="#d97706"
                stroke-width="1.8"
                stroke-dasharray="5 4"
              />
              <text
                :x="pvChart.w - pvChart.padR - 4"
                :y="pvY(currentTodayBenchmark) - 6"
                text-anchor="end"
                class="fill-amber-700 dark:fill-amber-300 text-[11px] font-semibold"
              >
                今日基準 {{ formatCurrency(currentTodayBenchmark) }}
              </text>

              <!-- PV Curve -->
              <path
                :d="pvCurvePath"
                fill="none"
                stroke="#4f46e5"
                stroke-width="2.6"
                stroke-linecap="round"
              />

              <!-- Break-even marker if in range -->
              <g v-if="breakEvenRatePct >= 0 && breakEvenRatePct <= maxChartRate">
                <line
                  :x1="pvX(breakEvenRatePct)"
                  :x2="pvX(breakEvenRatePct)"
                  :y1="pvY(currentTodayBenchmark)"
                  :y2="pvChart.h - pvChart.padB"
                  stroke="#d97706"
                  stroke-width="1"
                  stroke-dasharray="3 3"
                />
                <circle
                  :cx="pvX(breakEvenRatePct)"
                  :cy="pvY(currentTodayBenchmark)"
                  r="4"
                  fill="#f59e0b"
                  stroke="var(--econ-svg-point-stroke)"
                  stroke-width="1.5"
                />
              </g>

              <!-- Current interactive point -->
              <line
                :x1="pvX(interestRatePct)"
                :x2="pvX(interestRatePct)"
                :y1="pvY(currentPv)"
                :y2="pvChart.h - pvChart.padB"
                stroke="#4f46e5"
                stroke-width="1.2"
                stroke-dasharray="3 3"
              />
              <circle
                :cx="pvX(interestRatePct)"
                :cy="pvY(currentPv)"
                r="6"
                :fill="preferFutureOption ? '#10b981' : '#e11d48'"
                stroke="var(--econ-svg-point-stroke)"
                stroke-width="2"
              />
              <text
                :x="Math.min(pvChart.w - 75, Math.max(pvChart.padL + 10, pvX(interestRatePct) + 8))"
                :y="Math.max(pvChart.padT + 14, pvY(currentPv) - 10)"
                class="fill-slate-900 dark:fill-stone-100 text-[11px] font-bold font-mono"
              >
                PV={{ formatCurrency(currentPv) }}
              </text>
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- Divider -->
    <hr class="border-stone-200 dark:border-stone-800" />

    <!-- Interactive Lab 2: Magic of Compounding & Rule of 70 -->
    <div class="space-y-4">
      <div>
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
          <UIcon name="i-lucide-trending-up" class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          互動實驗二：複利的魔力與七十法則（Rule of 70）
        </h3>
        <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 mt-1">
          兩位 22 歲的大學畢業生 Marshall 與 Lily 同時找到起薪 <strong>$30,000</strong> 的第一份工作，但所處經濟體的年所得成長率只差 2 個百分點（1% vs. 3%）。
          根據<strong>七十法則</strong>，若變數每年成長 <span class="font-mono">x%</span>，約需 <span class="font-mono font-semibold">70 / x</span> 年就會翻倍！
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <div class="lg:col-span-5 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span class="font-semibold text-amber-700 dark:text-amber-300">Marshall 成長率（%）</span>
                <span class="font-mono font-bold text-amber-700 dark:text-amber-300">
                  {{ growthRateA }}%（約 {{ doublingA.toFixed(0) }} 年翻倍）
                </span>
              </div>
              <USlider
                v-model="growthRateA"
                :min="1"
                :max="7"
                :step="0.5"
                color="secondary"
                @update:model-value="emit('complete')"
              />
            </div>

            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span class="font-semibold text-emerald-700 dark:text-emerald-300">Lily 成長率（%）</span>
                <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                  {{ growthRateB }}%（約 {{ doublingB.toFixed(1) }} 年翻倍）
                </span>
              </div>
              <USlider
                v-model="growthRateB"
                :min="1"
                :max="7"
                :step="0.5"
                color="success"
                @update:model-value="emit('complete')"
              />
            </div>

            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span class="font-semibold text-slate-700 dark:text-stone-300">複利累積年數</span>
                <span class="font-mono font-bold text-slate-900 dark:text-stone-100">{{ growthHorizon }} 年（至 {{ 22 + growthHorizon }} 歲）</span>
              </div>
              <USlider
                v-model="growthHorizon"
                :min="10"
                :max="60"
                :step="5"
                color="primary"
                @update:model-value="emit('complete')"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 p-3">
              <div class="text-xs text-amber-800 dark:text-amber-300">Marshall 第 {{ growthHorizon }} 年年薪</div>
              <div class="text-base sm:text-lg font-bold font-mono text-amber-900 dark:text-amber-200 mt-0.5">
                ${{ Math.round(finalA).toLocaleString('en-US') }}
              </div>
            </div>
            <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-3">
              <div class="text-xs text-emerald-800 dark:text-emerald-300">Lily 第 {{ growthHorizon }} 年年薪</div>
              <div class="text-base sm:text-lg font-bold font-mono text-emerald-900 dark:text-emerald-200 mt-0.5">
                ${{ Math.round(finalB).toLocaleString('en-US') }}
              </div>
            </div>
          </div>

          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
            <div class="font-bold text-slate-800 dark:text-stone-200 mb-1 flex items-center gap-1.5">
              <UIcon name="i-lucide-sparkles" class="w-4 h-4 text-amber-500 shrink-0" />
              富蘭克林的 200 年複利實驗
            </div>
            1791 年班傑明·富蘭克林留下 <strong>$5,000</strong> 遺產信託投資 200 年。若每年穩定賺取 7%，依七十法則每 10 年翻倍一次、共翻倍 20 次，理論終值將高達
            <strong class="font-mono text-indigo-700 dark:text-indigo-300">${{ (franklinRule70 / 1e9).toFixed(2) }} 十億（約 50 億美元）</strong>！
          </div>
        </div>

        <div class="lg:col-span-7 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span class="text-xs font-bold text-slate-700 dark:text-stone-300">微小的成長率差距，經數十年複利後會大幅拉開</span>
              <span class="text-xs font-mono text-slate-600 dark:text-stone-400">
                差距倍數：{{ (finalB / Math.max(1, finalA)).toFixed(2) }}×
              </span>
            </div>
            <svg
              :viewBox="`0 0 ${compChart.w} ${compChart.h}`"
              class="w-full h-auto max-w-full select-none"
              role="img"
              aria-label="Marshall 與 Lily 複利成長曲線比較圖"
            >
              <!-- Gridlines -->
              <g v-for="frac in [0, 0.25, 0.5, 0.75, 1]" :key="frac">
                <line
                  :x1="compChart.padL"
                  :x2="compChart.w - compChart.padR"
                  :y1="compY(compMaxY * frac)"
                  :y2="compY(compMaxY * frac)"
                  stroke="var(--econ-svg-grid)"
                  stroke-width="1"
                />
                <text
                  :x="compChart.padL - 8"
                  :y="compY(compMaxY * frac) + 4"
                  text-anchor="end"
                  class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono"
                >
                  ${{ Math.round((compMaxY * frac) / 1000) }}k
                </text>
              </g>

              <!-- Axes -->
              <line
                :x1="compChart.padL"
                :y1="compChart.padT"
                :x2="compChart.padL"
                :y2="compChart.h - compChart.padB"
                stroke="var(--econ-svg-muted-slate)"
                stroke-width="1.5"
              />
              <line
                :x1="compChart.padL"
                :y1="compChart.h - compChart.padB"
                :x2="compChart.w - compChart.padR"
                :y2="compChart.h - compChart.padB"
                stroke="var(--econ-svg-muted-slate)"
                stroke-width="1.5"
              />

              <!-- X axis labels -->
              <g v-for="frac in [0, 0.25, 0.5, 0.75, 1]" :key="`x-${frac}`">
                <text
                  :x="compX(growthHorizon * frac)"
                  :y="compChart.h - compChart.padB + 16"
                  text-anchor="middle"
                  class="fill-slate-600 dark:fill-stone-300 text-[11px] font-mono"
                >
                  {{ Math.round(growthHorizon * frac) }}年
                </text>
              </g>

              <!-- Paths -->
              <path
                :d="compPathA"
                fill="none"
                stroke="#d97706"
                stroke-width="2.5"
                stroke-linecap="round"
              />
              <path
                :d="compPathB"
                fill="none"
                stroke="#059669"
                stroke-width="2.8"
                stroke-linecap="round"
              />

              <!-- End dots & labels -->
              <circle
                :cx="compX(growthHorizon)"
                :cy="compY(finalA)"
                r="4.5"
                fill="#d97706"
                stroke="var(--econ-svg-point-stroke)"
                stroke-width="1.5"
              />
              <text
                :x="compX(growthHorizon) - 6"
                :y="compY(finalA) - 8"
                text-anchor="end"
                class="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold font-mono"
              >
                Marshall ${{ Math.round(finalA / 1000) }}k
              </text>

              <circle
                :cx="compX(growthHorizon)"
                :cy="compY(finalB)"
                r="4.5"
                fill="#059669"
                stroke="var(--econ-svg-point-stroke)"
                stroke-width="1.5"
              />
              <text
                :x="compX(growthHorizon) - 6"
                :y="Math.max(compChart.padT + 12, compY(finalB) - 8)"
                text-anchor="end"
                class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold font-mono"
              >
                Lily ${{ Math.round(finalB / 1000) }}k
              </text>
            </svg>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
