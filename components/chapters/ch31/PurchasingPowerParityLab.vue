<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  computeArbitrageOpportunity,
  projectPppLongRun,
  GERMAN_HYPERINFLATION_SERIES
} from '~/utils/ch31Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref<string>('arbitrage')
const tabs = [
  { label: '單一價格與套利模擬', value: 'arbitrage', icon: 'i-lucide-repeat' },
  { label: '通膨率差與長期 PPP', value: 'inflation', icon: 'i-lucide-line-chart' },
  { label: '德國惡性通膨實證', value: 'hyperinflation', icon: 'i-lucide-flame' }
]

// Tab 1: Arbitrage Simulator (US vs Japan rice, initial $100 vs 16,000 yen at 80 yen/$)
const arbUsPrice = ref<number>(100)
const arbJpPrice = ref<number>(16000)
const arbNominalRate = ref<number>(80)
const arbStepsTaken = ref<number>(0)

const arbResult = computed(() =>
  computeArbitrageOpportunity(arbUsPrice.value, arbJpPrice.value, arbNominalRate.value)
)

function executeArbitrageStep() {
  if (arbResult.value.direction === 'none') return
  // Converge domestic price up and foreign price down (or vice versa) toward equilibrium
  const targetUsd = (arbUsPrice.value + arbResult.value.foreignPriceInUsd) / 2
  const nextUs = Number((arbUsPrice.value + (targetUsd - arbUsPrice.value) * 0.45).toFixed(2))
  const nextJp = Number((arbJpPrice.value + (targetUsd * arbNominalRate.value - arbJpPrice.value) * 0.45).toFixed(0))
  if (Math.abs(nextJp / arbNominalRate.value - nextUs) < 1) {
    arbUsPrice.value = Number(targetUsd.toFixed(2))
    arbJpPrice.value = Math.round(targetUsd * arbNominalRate.value)
  } else {
    arbUsPrice.value = nextUs
    arbJpPrice.value = nextJp
  }
  arbStepsTaken.value += 1
  emit('complete')
}

function resetArbitrage() {
  arbUsPrice.value = 100
  arbJpPrice.value = 16000
  arbNominalRate.value = 80
  arbStepsTaken.value = 0
}

// Tab 2: Long-run Inflation Differential & PPP Projection
const initialRate = ref<number>(3.65)
const domesticInflation = ref<number>(5.3)
const foreignInflation = ref<number>(3.5)
const horizonYears = ref<number>(28)
const inflationPresetLabel = ref<string>('1970–1998 美國 vs. 德國（馬克）')

const projection = computed(() =>
  projectPppLongRun(initialRate.value, domesticInflation.value, foreignInflation.value, horizonYears.value)
)

const finalPoint = computed(() => projection.value[projection.value.length - 1]!)

function applyInflationPreset(preset: 'germany' | 'italy' | 'ectenia') {
  if (preset === 'germany') {
    initialRate.value = 3.65
    domesticInflation.value = 5.3
    foreignInflation.value = 3.5
    horizonYears.value = 28
    inflationPresetLabel.value = '1970–1998 美國 vs. 德國（馬克）'
  } else if (preset === 'italy') {
    initialRate.value = 627
    domesticInflation.value = 5.3
    foreignInflation.value = 9.6
    horizonYears.value = 28
    inflationPresetLabel.value = '1970–1998 美國 vs. 義大利（里拉）'
  } else {
    initialRate.value = 3
    domesticInflation.value = 3.5
    foreignInflation.value = 7.0
    horizonYears.value = 20
    inflationPresetLabel.value = '20 年 70 法則倍增（3.5% vs. 7.0%）'
  }
  emit('complete')
}

// SVG helpers for PPP Projection chart
const pW = 440
const pH = 220
const pPadL = 48
const pPadR = 18
const pPadT = 20
const pPadB = 30

const maxProjRate = computed(() =>
  Math.max(...projection.value.map(p => p.nominalExchangeRate), initialRate.value * 1.2)
)
const minProjRate = computed(() =>
  Math.min(...projection.value.map(p => p.nominalExchangeRate), initialRate.value * 0.5)
)

function xProj(year: number): number {
  return pPadL + (year / Math.max(1, horizonYears.value)) * (pW - pPadL - pPadR)
}

function yProj(rate: number): number {
  const span = Math.max(0.01, maxProjRate.value - minProjRate.value)
  return pH - pPadB - ((rate - minProjRate.value) / span) * (pH - pPadT - pPadB)
}

const projPath = computed(() =>
  projection.value.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xProj(pt.year).toFixed(1)} ${yProj(pt.nominalExchangeRate).toFixed(1)}`).join(' ')
)

// Tab 3: German Hyperinflation (Log10 scale from -10 to +15)
const hyperIndex = ref<number>(GERMAN_HYPERINFLATION_SERIES.length - 1)
const activeHyperPoint = computed(() => GERMAN_HYPERINFLATION_SERIES[hyperIndex.value]!)

const hW = 460
const hH = 240
const hPadL = 54
const hPadR = 18
const hPadT = 18
const hPadB = 30

function xHyper(yearFrac: number): number {
  return hPadL + ((yearFrac - 1921) / (1925 - 1921)) * (hW - hPadL - hPadR)
}

function yHyper(logVal: number): number {
  return hH - hPadB - ((logVal - (-10)) / (15 - (-10))) * (hH - hPadT - hPadB)
}

const hyperMoneyPath = computed(() =>
  GERMAN_HYPERINFLATION_SERIES.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xHyper(p.yearFraction).toFixed(1)} ${yHyper(p.moneySupplyLog10).toFixed(1)}`).join(' ')
)
const hyperPricePath = computed(() =>
  GERMAN_HYPERINFLATION_SERIES.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xHyper(p.yearFraction).toFixed(1)} ${yHyper(p.priceLevelLog10).toFixed(1)}`).join(' ')
)
const hyperRatePath = computed(() =>
  GERMAN_HYPERINFLATION_SERIES.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xHyper(p.yearFraction).toFixed(1)} ${yHyper(p.exchangeRateLog10).toFixed(1)}`).join(' ')
)

function resetDefaults() {
  resetArbitrage()
  applyInflationPreset('germany')
  hyperIndex.value = GERMAN_HYPERINFLATION_SERIES.length - 1
}
</script>

<template>
  <section
    id="sec-ppp"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">長期匯率理論 · PPP</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Purchasing-Power Parity &amp; Inflation</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          購買力平價（PPP）、套利與通膨效應
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="resetDefaults"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 為什麼同一張美元對馬克腰斬、對里拉卻暴漲兩倍？
      </div>
      1970 年時，1 美元可以換到 3.65 德國馬克或 627 義大利里拉；到了 1998 年，1 美元卻只剩 1.76 馬克，但能換到高達 1,737 里拉！為什麼會出現如此截然相反的長期走勢？經濟學家提出的<strong>購買力平價理論（Purchasing-Power Parity, PPP）</strong>指出：在長期，一單位貨幣在世界各國應具備相同的實質購買力（<strong>1/P = e/P*，即 e = P*/P</strong>），因此誰印鈔越多、通膨越高，誰的貨幣就會貶值。
    </div>

    <div class="mt-5">
      <UTabs
        v-model="activeTab"
        :items="tabs"
        color="primary"
        variant="pill"
        @update:model-value="emit('complete')"
      />
    </div>

    <!-- Tab 1: Law of One Price & Arbitrage -->
    <div v-if="activeTab === 'arbitrage'" class="mt-5 space-y-4">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <div class="lg:col-span-6 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
            <div class="text-xs font-bold text-stone-700 dark:text-stone-300">
              單一價格法則（Law of One Price）跨國稻米套利實驗
            </div>
            <p class="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
              初始設定：美國米 $100／蒲式耳、日本米 16,000 日圓／蒲式耳、名目匯率 80 日圓／美元。點擊「執行一輪套利」，觀察貿易商買低賣高如何推動兩國米價收斂。
            </p>

            <div class="grid grid-cols-2 gap-3">
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
                <div class="text-xs text-stone-500 dark:text-stone-400">美國米價（P）</div>
                <div class="text-lg font-mono font-bold text-indigo-700 dark:text-indigo-300">${{ arbUsPrice }}</div>
              </div>
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
                <div class="text-xs text-stone-500 dark:text-stone-400">日本米折合美元（P*/e）</div>
                <div class="text-lg font-mono font-bold text-amber-700 dark:text-amber-300">
                  ${{ arbResult.foreignPriceInUsd }}
                </div>
                <div class="text-xs text-stone-500 dark:text-stone-400 font-mono">{{ arbJpPrice.toLocaleString() }} 日圓</div>
              </div>
            </div>

            <div class="flex flex-wrap gap-2">
              <UButton
                color="primary"
                icon="i-lucide-zap"
                size="sm"
                :disabled="arbResult.direction === 'none'"
                @click="executeArbitrageStep"
              >
                {{ arbResult.direction === 'none' ? '已達套利均衡（ε = 1）' : `執行一輪套利（第 ${arbStepsTaken + 1} 輪）` }}
              </UButton>
              <UButton
                color="neutral"
                variant="soft"
                size="sm"
                @click="resetArbitrage"
              >
                重置價差
              </UButton>
            </div>
          </div>
        </div>

        <div class="lg:col-span-6 space-y-3 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-xs font-bold text-stone-700 dark:text-stone-300">目前套利空間與實質匯率</span>
              <UBadge :color="arbResult.direction === 'none' ? 'success' : 'warning'" variant="soft" size="sm">
                {{ arbResult.direction === 'none' ? '無套利空間 · PPP 成立' : `每蒲式耳可套利 $${arbResult.profitPerUnitUsd}` }}
              </UBadge>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
                <div class="text-xs text-stone-500 dark:text-stone-400">套利方向</div>
                <div class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200 mt-1">
                  {{
                    arbResult.direction === 'export-to-foreign'
                      ? '美國買進 → 出口至日本賣出'
                      : arbResult.direction === 'import-to-domestic'
                        ? '日本買進 → 進口至美國賣出'
                        : '兩地等價，停止套利'
                  }}
                </div>
              </div>
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
                <div class="text-xs text-stone-500 dark:text-stone-400">實質匯率 ε = eP/P*</div>
                <div class="text-xl font-mono font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
                  {{ arbResult.realExchangeRate }}
                </div>
              </div>
            </div>

            <p class="text-xs text-stone-600 dark:text-stone-400 leading-relaxed bg-white dark:bg-stone-900 rounded-lg p-3 border border-stone-200 dark:border-stone-800">
              <strong>市場自動修復機制：</strong>大量買家在美國搶購稻米會推升美國米價（需求↑），運到日本販售則壓低日本米價（供給↑），直到兩地價格折算後完全相等（1/P = e/P*），實質匯率收斂至 1。
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 2: Long-Run Inflation Differential & PPP -->
    <div v-else-if="activeTab === 'inflation'" class="mt-5 space-y-4">
      <div class="flex flex-wrap gap-2">
        <UButton size="xs" color="primary" variant="soft" @click="applyInflationPreset('germany')">
          1970–1998 美德（5.3% vs. 3.5%）
        </UButton>
        <UButton size="xs" color="warning" variant="soft" @click="applyInflationPreset('italy')">
          1970–1998 美義（5.3% vs. 9.6%）
        </UButton>
        <UButton size="xs" color="success" variant="soft" @click="applyInflationPreset('ectenia')">
          20 年 70 法則範例（3.5% vs. 7.0%）
        </UButton>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <div class="lg:col-span-5 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3.5">
            <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300">{{ inflationPresetLabel }}</div>

            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
                <span class="font-semibold text-stone-700 dark:text-stone-300">本國年通膨率（π）</span>
                <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ domesticInflation }}%</span>
              </div>
              <USlider
                v-model="domesticInflation"
                :min="0"
                :max="15"
                :step="0.5"
                color="primary"
                @update:model-value="emit('complete')"
              />
            </div>

            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
                <span class="font-semibold text-stone-700 dark:text-stone-300">外國年通膨率（π*）</span>
                <span class="font-mono font-bold text-amber-700 dark:text-amber-300">{{ foreignInflation }}%</span>
              </div>
              <USlider
                v-model="foreignInflation"
                :min="0"
                :max="15"
                :step="0.5"
                color="warning"
                @update:model-value="emit('complete')"
              />
            </div>

            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
                <span class="font-semibold text-stone-700 dark:text-stone-300">觀察期間（年）</span>
                <span class="font-mono font-bold text-stone-800 dark:text-stone-200">{{ horizonYears }} 年</span>
              </div>
              <USlider
                v-model="horizonYears"
                :min="5"
                :max="30"
                :step="1"
                color="neutral"
                @update:model-value="emit('complete')"
              />
            </div>
          </div>
        </div>

        <div class="lg:col-span-7 space-y-3 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
              <span class="font-bold text-stone-700 dark:text-stone-300">PPP 推估名目匯率走勢（e = P* / P）</span>
              <UBadge
                :color="finalPoint.nominalExchangeRate > initialRate ? 'success' : finalPoint.nominalExchangeRate < initialRate ? 'error' : 'neutral'"
                variant="soft"
                size="xs"
              >
                {{ initialRate }} → {{ finalPoint.nominalExchangeRate }}
              </UBadge>
            </div>

            <svg :viewBox="`0 0 ${pW} ${pH}`" class="w-full h-auto max-w-full select-none">
              <line :x1="pPadL" :x2="pW - pPadR" :y1="yProj(initialRate)" :y2="yProj(initialRate)" stroke="var(--econ-svg-grid)" stroke-dasharray="4 3" />
              <text :x="pPadL - 6" :y="yProj(initialRate) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">
                {{ initialRate }}
              </text>
              <text :x="pPadL - 6" :y="pPadT + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">
                {{ maxProjRate.toFixed(1) }}
              </text>
              <text :x="pPadL - 6" :y="pH - pPadB + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">
                {{ minProjRate.toFixed(1) }}
              </text>
              <text :x="pPadL" :y="pH - 8" text-anchor="start" font-size="11" fill="var(--econ-svg-muted)">第 0 年</text>
              <text :x="pW - pPadR" :y="pH - 8" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">第 {{ horizonYears }} 年</text>

              <path :d="projPath" fill="none" stroke="#4f46e5" stroke-width="2.6" />
              <circle :cx="xProj(horizonYears)" :cy="yProj(finalPoint.nominalExchangeRate)" r="4.5" fill="#4f46e5" />
            </svg>

            <div class="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
                <div class="text-stone-500 dark:text-stone-400">本國物價指數 P</div>
                <div class="font-mono font-bold text-indigo-700 dark:text-indigo-300">100 → {{ finalPoint.domesticPriceIndex }}</div>
              </div>
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
                <div class="text-stone-500 dark:text-stone-400">外國物價指數 P*</div>
                <div class="font-mono font-bold text-amber-700 dark:text-amber-300">100 → {{ finalPoint.foreignPriceIndex }}</div>
              </div>
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
                <div class="text-stone-500 dark:text-stone-400">實質匯率 ε</div>
                <div class="font-mono font-bold text-emerald-700 dark:text-emerald-300">恆等於 1.000</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 3: German Hyperinflation (1921-1924) -->
    <div v-else class="mt-5 space-y-4">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <div class="lg:col-span-8 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
              <span class="font-bold text-stone-700 dark:text-stone-300">1921–1924 德國惡性通膨（對數刻度，1921/01 = 100）</span>
              <div class="flex flex-wrap items-center gap-3">
                <span class="text-rose-700 dark:text-rose-300 font-semibold">— 物價水準</span>
                <span class="text-emerald-700 dark:text-emerald-300 font-semibold">— 貨幣供給</span>
                <span class="text-indigo-700 dark:text-indigo-300 font-semibold">— 匯率（美分/馬克）</span>
              </div>
            </div>

            <svg :viewBox="`0 0 ${hW} ${hH}`" class="w-full h-auto max-w-full select-none">
              <g v-for="t in [-10, -5, 0, 5, 10, 15]" :key="t">
                <line :x1="hPadL" :x2="hW - hPadR" :y1="yHyper(t)" :y2="yHyper(t)" stroke="var(--econ-svg-grid)" stroke-dasharray="3 3" />
                <text :x="hPadL - 6" :y="yHyper(t) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">
                  10^{{ t }}
                </text>
              </g>
              <g v-for="yr in [1921, 1922, 1923, 1924, 1925]" :key="yr">
                <text :x="xHyper(yr)" :y="hH - 8" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)">{{ yr }}</text>
              </g>

              <path :d="hyperPricePath" fill="none" stroke="#e11d48" stroke-width="2.4" />
              <path :d="hyperMoneyPath" fill="none" stroke="#10b981" stroke-width="2.4" />
              <path :d="hyperRatePath" fill="none" stroke="#4f46e5" stroke-width="2.4" />

              <line
                :x1="xHyper(activeHyperPoint.yearFraction)"
                :x2="xHyper(activeHyperPoint.yearFraction)"
                :y1="hPadT"
                :y2="hH - hPadB"
                stroke="var(--econ-svg-axis)"
                stroke-width="1.2"
                stroke-dasharray="4 3"
              />
              <circle :cx="xHyper(activeHyperPoint.yearFraction)" :cy="yHyper(activeHyperPoint.priceLevelLog10)" r="4.5" fill="#e11d48" />
              <circle :cx="xHyper(activeHyperPoint.yearFraction)" :cy="yHyper(activeHyperPoint.moneySupplyLog10)" r="4.5" fill="#10b981" />
              <circle :cx="xHyper(activeHyperPoint.yearFraction)" :cy="yHyper(activeHyperPoint.exchangeRateLog10)" r="4.5" fill="#4f46e5" />
            </svg>
          </div>
        </div>

        <div class="lg:col-span-4 space-y-3 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
            <div class="flex items-center justify-between text-xs font-bold text-stone-700 dark:text-stone-300">
              <span>拖曳時間軸檢視各階段</span>
              <span class="font-mono text-indigo-700 dark:text-indigo-300">{{ activeHyperPoint.label }}</span>
            </div>
            <USlider
              v-model="hyperIndex"
              :min="0"
              :max="GERMAN_HYPERINFLATION_SERIES.length - 1"
              :step="1"
              color="primary"
              @update:model-value="emit('complete')"
            />

            <div class="space-y-2 text-xs">
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5 flex justify-between">
                <span class="text-stone-500 dark:text-stone-400">貨幣供給指數</span>
                <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">10^{{ activeHyperPoint.moneySupplyLog10.toFixed(1) }}</span>
              </div>
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5 flex justify-between">
                <span class="text-stone-500 dark:text-stone-400">物價水準指數</span>
                <span class="font-mono font-bold text-rose-700 dark:text-rose-300">10^{{ activeHyperPoint.priceLevelLog10.toFixed(1) }}</span>
              </div>
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5 flex justify-between">
                <span class="text-stone-500 dark:text-stone-400">馬克匯率指數</span>
                <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">10^{{ activeHyperPoint.exchangeRateLog10.toFixed(1) }}</span>
              </div>
            </div>

            <p class="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
              當德國央行狂印鈔票支應財政支出時，物價垂直飆升、馬克匯率呈完美鏡像崩跌；而當 1923 年底央行煞車穩定貨幣供給，物價與匯率便同時止穩。
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
