<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  calculatePerWorkerOutput,
  calculateMarginalCapitalReturn,
  simulateSavingRateTransition,
  calculateForeignInvestmentImpact
} from '~/utils/ch25Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Part 1: Diminishing returns & Catch-up effect
const poorK = ref(12)
const richK = ref(85)
const deltaK = ref(12)

const poorMargin = computed(() => calculateMarginalCapitalReturn(poorK.value, deltaK.value))
const richMargin = computed(() => calculateMarginalCapitalReturn(richK.value, deltaK.value))

// SVG curve for y(k) = 12 * k^0.4
const curveW = 440
const curveH = 230
const cPadL = 48
const cPadR = 20
const cPadT = 20
const cPadB = 34
const cPlotW = curveW - cPadL - cPadR
const cPlotH = curveH - cPadT - cPadB
const maxK = 120
const maxY = 85

const kx = (k: number) => cPadL + (k / maxK) * cPlotW
const ky = (y: number) => cPadT + cPlotH - (y / maxY) * cPlotH

const prodCurvePath = computed(() => {
  const pts: string[] = []
  for (let k = 0; k <= maxK; k += 2) {
    const y = calculatePerWorkerOutput(k)
    pts.push(`${k === 0 ? 'M' : 'L'} ${kx(k).toFixed(1)} ${ky(y).toFixed(1)}`)
  }
  return pts.join(' ')
})

// Part 2: Saving rate transition
const newSavingRate = ref(28)
const savingSim = computed(() => simulateSavingRateTransition(newSavingRate.value, 15, 60, 5))

const tSvgW = 440
const tSvgH = 180
const tPadL = 46
const tPadR = 16
const tPadT = 16
const tPadB = 30
const tPlotW = tSvgW - tPadL - tPadR
const tPlotH = tSvgH - tPadT - tPadB

const maxSimY = computed(() => {
  const maxVal = Math.max(...savingSim.value.points.map((p) => Math.max(p.y, p.baselineY)), 30)
  return Math.ceil(maxVal / 5) * 5
})

const maxGrowth = computed(() => {
  const maxVal = Math.max(...savingSim.value.points.map((p) => Math.abs(p.growthRatePct)), 2.5)
  return Math.ceil(maxVal)
})

const tx = (year: number) => tPadL + (year / 60) * tPlotW
const tyIncome = (y: number) => tPadT + tPlotH - ((y - 10) / Math.max(10, maxSimY.value - 10)) * tPlotH
const tyGrowth = (g: number) => tPadT + tPlotH / 2 - (g / maxGrowth.value) * (tPlotH * 0.42)

const incomeLine = computed(() =>
  savingSim.value.points.map((p) => `${tx(p.year).toFixed(1)},${tyIncome(p.y).toFixed(1)}`).join(' ')
)
const baselineIncomeLine = computed(() =>
  savingSim.value.points.map((p) => `${tx(p.year).toFixed(1)},${tyIncome(p.baselineY).toFixed(1)}`).join(' ')
)
const growthLine = computed(() =>
  savingSim.value.points.map((p) => `${tx(p.year).toFixed(1)},${tyGrowth(p.growthRatePct).toFixed(1)}`).join(' ')
)

// Part 3: Foreign Investment (FDI vs FPI, GDP vs GNP)
const investmentMode = ref<'fdi' | 'fpi'>('fdi')
const factoryOutput = ref(100)
const foreignProfitShare = ref(30)
const foreignImpact = computed(() => calculateForeignInvestmentImpact(factoryOutput.value, foreignProfitShare.value))

const resetLab = () => {
  poorK.value = 12
  richK.value = 85
  deltaK.value = 12
  newSavingRate.value = 28
  investmentMode.value = 'fdi'
  factoryOutput.value = 100
  foreignProfitShare.value = 30
}
</script>

<template>
  <section id="sec-saving-catchup" class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="warning" variant="subtle" size="sm">資本累積 · 報酬遞減與追趕</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">儲蓄、報酬遞減、追趕效應與外人投資</h2>
      </div>
      <UButton icon="i-lucide-rotate-ccw" variant="soft" color="neutral" size="xs" @click="resetLab">
        重設預設值
      </UButton>
    </div>

    <!-- Background Story -->
    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 今日少吃一塊蛋糕，明天多一台機器
      </div>
      既然實物資本（機器與廠房）能提高生產力，政府只要鼓勵人民<strong>少消費、多儲蓄與投資</strong>，國家就能更快致富嗎？這個直覺只對了一半！1960 至 1990 年間，美國與南韓都將相近比例的 GDP 投入資本建設，但美國年均成長僅約 2%，南韓卻飆破 6%。背後的秘密正是經濟學最核心的規律之一：<strong>資本報酬遞減（Diminishing Returns）</strong>與<strong>追趕效應（Catch-Up Effect）</strong>。
    </div>

    <!-- Part 1: Diminishing Returns & Catch-Up SVG -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
      <div>
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">互動實驗一：報酬遞減與追趕效應雙點比較</h3>
        <p class="text-xs text-slate-600 dark:text-stone-400">
          在技術與其他條件不變下，比較「低資本起點國」與「高資本起點國」投入<strong>相同額外資本 Δ(K/L)</strong> 後的產出增量。
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <div class="lg:col-span-5 space-y-3 min-w-0 bg-white dark:bg-stone-900 rounded-xl border border-stone-200 dark:border-stone-800 p-4">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-semibold text-emerald-700 dark:text-emerald-300">追趕國起點資本 (K/L)</span>
              <span class="font-mono font-bold text-slate-900 dark:text-stone-100">{{ poorK }}</span>
            </div>
            <USlider v-model="poorK" :min="4" :max="45" :step="1" color="success" @update:model-value="emit('complete')" />
          </div>

          <div class="space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-semibold text-indigo-700 dark:text-indigo-300">已開發國起點資本 (K/L)</span>
              <span class="font-mono font-bold text-slate-900 dark:text-stone-100">{{ richK }}</span>
            </div>
            <USlider v-model="richK" :min="55" :max="100" :step="1" color="primary" @update:model-value="emit('complete')" />
          </div>

          <div class="space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-semibold text-amber-700 dark:text-amber-300">兩國同步新增投資 Δ(K/L)</span>
              <span class="font-mono font-bold text-slate-900 dark:text-stone-100">+{{ deltaK }} 單位</span>
            </div>
            <USlider v-model="deltaK" :min="4" :max="20" :step="1" color="warning" @update:model-value="emit('complete')" />
          </div>

          <div class="grid grid-cols-2 gap-2.5 pt-2 border-t border-stone-200 dark:border-stone-800">
            <div class="rounded-lg bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 p-2.5">
              <div class="text-xs font-semibold text-emerald-800 dark:text-emerald-300">追趕國增幅</div>
              <div class="text-base font-extrabold text-emerald-900 dark:text-emerald-200">+{{ poorMargin.deltaY }} 產出</div>
              <div class="text-xs text-emerald-700 dark:text-emerald-300">成長 +{{ poorMargin.growthPct }}%</div>
            </div>
            <div class="rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/70 p-2.5">
              <div class="text-xs font-semibold text-indigo-800 dark:text-indigo-300">已開發國增幅</div>
              <div class="text-base font-extrabold text-indigo-900 dark:text-indigo-200">+{{ richMargin.deltaY }} 產出</div>
              <div class="text-xs text-indigo-700 dark:text-indigo-300">成長 +{{ richMargin.growthPct }}%</div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 sm:p-4">
          <svg :viewBox="`0 0 ${curveW} ${curveH}`" class="w-full h-auto max-w-full select-none">
            <!-- Axes -->
            <line :x1="cPadL" :x2="cPadL" :y1="cPadT" :y2="cPadT + cPlotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line :x1="cPadL" :x2="curveW - cPadR" :y1="cPadT + cPlotH" :y2="cPadT + cPlotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />

            <!-- Axis labels -->
            <text :x="cPadL - 6" :y="cPadT + 4" text-anchor="end" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">Y/L</text>
            <text :x="curveW - cPadR" :y="curveH - 10" text-anchor="end" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">人均資本 (K/L)</text>

            <!-- Concave Production Curve -->
            <path :d="prodCurvePath" fill="none" stroke="var(--econ-svg-axis)" stroke-width="2.5" />

            <!-- Poor Country Step Triangle -->
            <line
              :x1="kx(poorMargin.kStart)"
              :y1="ky(poorMargin.yStart)"
              :x2="kx(poorMargin.kEnd)"
              :y2="ky(poorMargin.yStart)"
              stroke="#059669"
              stroke-width="2"
              stroke-dasharray="3 2"
            />
            <line
              :x1="kx(poorMargin.kEnd)"
              :y1="ky(poorMargin.yStart)"
              :x2="kx(poorMargin.kEnd)"
              :y2="ky(poorMargin.yEnd)"
              stroke="#059669"
              stroke-width="3"
            />
            <circle :cx="kx(poorMargin.kStart)" :cy="ky(poorMargin.yStart)" r="4.5" fill="#059669" />
            <circle :cx="kx(poorMargin.kEnd)" :cy="ky(poorMargin.yEnd)" r="4.5" fill="#059669" />
            <text :x="kx(poorMargin.kEnd) + 6" :y="ky((poorMargin.yStart + poorMargin.yEnd) / 2) + 4" class="fill-emerald-700 dark:fill-emerald-300 font-bold text-[11px]">
              +{{ poorMargin.deltaY }} (斜率陡)
            </text>

            <!-- Rich Country Step Triangle -->
            <line
              :x1="kx(richMargin.kStart)"
              :y1="ky(richMargin.yStart)"
              :x2="kx(richMargin.kEnd)"
              :y2="ky(richMargin.yStart)"
              stroke="#4f46e5"
              stroke-width="2"
              stroke-dasharray="3 2"
            />
            <line
              :x1="kx(richMargin.kEnd)"
              :y1="ky(richMargin.yStart)"
              :x2="kx(richMargin.kEnd)"
              :y2="ky(richMargin.yEnd)"
              stroke="#4f46e5"
              stroke-width="3"
            />
            <circle :cx="kx(richMargin.kStart)" :cy="ky(richMargin.yStart)" r="4.5" fill="#4f46e5" />
            <circle :cx="kx(richMargin.kEnd)" :cy="ky(richMargin.yEnd)" r="4.5" fill="#4f46e5" />
            <text
              :x="Math.min(kx(richMargin.kStart), curveW - 125)"
              :y="ky(richMargin.yEnd) - 10"
              class="fill-indigo-700 dark:fill-indigo-300 font-bold text-[11px]"
            >
              +{{ richMargin.deltaY }} (斜率平緩)
            </text>
          </svg>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-2">
            正如學校的「最佳進步獎」常頒給原本成績較落後的同學，窮國因起點資本稀少，每一台新機器帶來的邊際產出跳躍遠大於富國——這就是<strong>追趕效應</strong>。
          </p>
        </div>
      </div>
    </div>

    <!-- Part 2: Saving Rate Transition Simulator -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">互動實驗二：提高儲蓄率能「永久」加速成長嗎？</h3>
          <p class="text-xs text-slate-600 dark:text-stone-400">
            假設國家在第 5 年將儲蓄率由基準 15% 調升至新水準，觀察未來 60 年的「所得水準」與「年成長率」變化。
          </p>
        </div>
        <UBadge color="primary" variant="subtle" size="sm">新儲蓄率：{{ newSavingRate }}%</UBadge>
      </div>

      <div class="bg-white dark:bg-stone-900 rounded-xl border border-stone-200 dark:border-stone-800 p-3.5 space-y-1">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span class="font-semibold text-slate-700 dark:text-stone-300">調整政策後儲蓄率（基準為 15%）</span>
          <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ newSavingRate }}%</span>
        </div>
        <USlider v-model="newSavingRate" :min="10" :max="35" :step="1" color="primary" @update:model-value="emit('complete')" />
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- Income Level SVG -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 min-w-0">
          <div class="text-xs font-bold text-slate-800 dark:text-stone-200 mb-2">人均所得水準 Y/L（長期永久提高）</div>
          <svg :viewBox="`0 0 ${tSvgW} ${tSvgH}`" class="w-full h-auto max-w-full select-none">
            <line :x1="tPadL" :x2="tPadL" :y1="tPadT" :y2="tPadT + tPlotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.2" />
            <line :x1="tPadL" :x2="tSvgW - tPadR" :y1="tPadT + tPlotH" :y2="tPadT + tPlotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.2" />
            <line :x1="tx(5)" :x2="tx(5)" :y1="tPadT" :y2="tPadT + tPlotH" stroke="#d97706" stroke-dasharray="3 3" />
            <polyline :points="baselineIncomeLine" fill="none" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" stroke-dasharray="4 3" />
            <polyline :points="incomeLine" fill="none" stroke="#4f46e5" stroke-width="2.8" />
            <text :x="tx(5) + 4" :y="tPadT + 12" class="fill-amber-700 dark:fill-amber-300 text-[11px]">第 5 年調高儲蓄</text>
            <text :x="tSvgW - tPadR" :y="tSvgH - 8" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">第 60 年</text>
          </svg>
        </div>

        <!-- Growth Rate SVG -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 min-w-0">
          <div class="text-xs font-bold text-slate-800 dark:text-stone-200 mb-2">年均成長率（僅在過渡期數十年內上升，長期回落）</div>
          <svg :viewBox="`0 0 ${tSvgW} ${tSvgH}`" class="w-full h-auto max-w-full select-none">
            <line :x1="tPadL" :x2="tPadL" :y1="tPadT" :y2="tPadT + tPlotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.2" />
            <line :x1="tPadL" :x2="tSvgW - tPadR" :y1="tyGrowth(0)" :y2="tyGrowth(0)" stroke="var(--econ-svg-grid-slate)" stroke-dasharray="3 3" />
            <line :x1="tx(5)" :x2="tx(5)" :y1="tPadT" :y2="tPadT + tPlotH" stroke="#d97706" stroke-dasharray="3 3" />
            <polyline :points="growthLine" fill="none" stroke="#059669" stroke-width="2.8" />
            <text :x="tPadL - 5" :y="tyGrowth(0) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">0%</text>
            <text :x="tSvgW - tPadR" :y="tSvgH - 8" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">第 60 年</text>
          </svg>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
          <div class="text-xs text-slate-500 dark:text-stone-400">過渡期最高年成長率</div>
          <div class="text-lg font-extrabold text-emerald-700 dark:text-emerald-300">+{{ savingSim.peakGrowthRatePct }}%</div>
          <div class="text-xs text-slate-500 dark:text-stone-400">第 60 年收斂至 {{ savingSim.finalGrowthRatePct }}%</div>
        </div>
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
          <div class="text-xs text-slate-500 dark:text-stone-400">長期穩態人均產出</div>
          <div class="text-lg font-extrabold text-indigo-700 dark:text-indigo-300">{{ savingSim.initialSteadyY }} → {{ savingSim.newSteadyY }}</div>
          <div class="text-xs text-slate-500 dark:text-stone-400">所得水準永久墊高</div>
        </div>
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
          <div class="text-xs text-slate-500 dark:text-stone-400">消費權衡（沒有白吃的午餐）</div>
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100 mt-0.5">
            初期消費 {{ savingSim.immediateConsumptionDropPct > 0 ? '+' : '' }}{{ savingSim.immediateConsumptionDropPct }}%
          </div>
          <div class="text-xs text-slate-600 dark:text-stone-400">
            長期消費 {{ savingSim.longRunConsumptionChangePct > 0 ? '+' : '' }}{{ savingSim.longRunConsumptionChangePct }}%
          </div>
        </div>
      </div>
    </div>

    <!-- Part 3: Foreign Investment (FDI vs FPI & GDP vs GNP) -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">外人投資拆解：FDI vs. FPI 與 GDP／GNP 差異</h3>
          <p class="text-xs text-slate-600 dark:text-stone-400">除了國內儲蓄，吸引外國資金也能累積資本並引進先進技術。</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <UButton size="xs" :variant="investmentMode === 'fdi' ? 'solid' : 'outline'" color="primary" @click="investmentMode = 'fdi'; emit('complete')">
            外人直接投資 (FDI)
          </UButton>
          <UButton size="xs" :variant="investmentMode === 'fpi' ? 'solid' : 'outline'" color="primary" @click="investmentMode = 'fpi'; emit('complete')">
            外人證券投資 (FPI)
          </UButton>
        </div>
      </div>

      <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 p-3 text-xs sm:text-sm text-slate-700 dark:text-stone-300">
        <template v-if="investmentMode === 'fdi'">
          <strong>外人直接投資（Foreign Direct Investment）</strong>：由外國企業直接擁有並經營的資本投資。例如美國福特汽車在墨西哥興建並營運汽車工廠，或日本豐田在美國擴廠。
        </template>
        <template v-else>
          <strong>外人證券投資（Foreign Portfolio Investment）</strong>：由外國資金出資（例如購買當地企業股票或債券），但工廠由本國居民負責經營的投資。
        </template>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div class="lg:col-span-5 space-y-3 min-w-0">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="text-slate-600 dark:text-stone-400">新工廠創造的年附加價值（百萬美元）</span>
              <span class="font-bold text-slate-900 dark:text-stone-100">${{ factoryOutput }}M</span>
            </div>
            <USlider v-model="factoryOutput" :min="50" :max="300" :step="10" color="primary" @update:model-value="emit('complete')" />
          </div>
          <div class="space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="text-slate-600 dark:text-stone-400">匯回外國母國之利潤比例</span>
              <span class="font-bold text-amber-700 dark:text-amber-300">{{ foreignProfitShare }}%</span>
            </div>
            <USlider v-model="foreignProfitShare" :min="10" :max="60" :step="5" color="warning" @update:model-value="emit('complete')" />
          </div>
        </div>

        <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3 min-w-0">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3">
            <div class="text-xs text-indigo-700 dark:text-indigo-300 font-semibold">地主國 GDP 增加</div>
            <div class="text-xl font-extrabold text-slate-900 dark:text-stone-100">+${{ foreignImpact.gdpIncrease }}M</div>
            <div class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">境內全部產出皆計入</div>
          </div>
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-3">
            <div class="text-xs text-emerald-700 dark:text-emerald-300 font-semibold">地主國 GNP 增加</div>
            <div class="text-xl font-extrabold text-slate-900 dark:text-stone-100">+${{ foreignImpact.gnpIncrease }}M</div>
            <div class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">僅計入本國員工薪資與在地所得</div>
          </div>
          <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-3">
            <div class="text-xs text-amber-700 dark:text-amber-300 font-semibold">匯回外國利潤</div>
            <div class="text-xl font-extrabold text-slate-900 dark:text-stone-100">${{ foreignImpact.foreignRemittance }}M</div>
            <div class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">GDP 增幅大於 GNP</div>
          </div>
        </div>
      </div>

      <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
        雖然部分利潤流回外國投資人手中，使地主國 GNP 增幅小於 GDP，但外人投資仍實質增加資本存量、提高本國勞工薪資並帶來先進技術。戰後成立的<strong>世界銀行（World Bank）</strong>與<strong>國際貨幣基金（IMF）</strong>也致力於協助開發中國家取得建設資金與政策建議。
      </p>
    </div>
  </section>
</template>
