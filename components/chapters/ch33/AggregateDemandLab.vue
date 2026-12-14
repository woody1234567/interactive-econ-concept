<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  computeAdTransmission,
  AD_SHIFT_SCENARIOS
} from '~/utils/ch33Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const priceLevel = ref<number>(100)
const selectedScenarioId = ref<string>('baseline')
const activeEffectTab = ref<string>('wealth')

const activeScenario = computed(
  () => AD_SHIFT_SCENARIOS.find(s => s.id === selectedScenarioId.value) ?? AD_SHIFT_SCENARIOS[0]!
)

const adState = computed(() =>
  computeAdTransmission(priceLevel.value, activeScenario.value.shiftAmount)
)

const baselineAt100 = computeAdTransmission(100, 0)

// SVG coordinate mapping (viewBox 0 0 360 250)
// Y range: 40 to 160 -> x: 54 to 330
// P range: 40 to 160 -> y: 210 to 26
function yToX(yVal: number): number {
  const clamped = Math.max(40, Math.min(160, yVal))
  return 54 + ((clamped - 40) / 120) * (330 - 54)
}
function pToY(pVal: number): number {
  const clamped = Math.max(40, Math.min(160, pVal))
  return 210 - ((clamped - 40) / 120) * (210 - 26)
}

// Baseline AD line endpoints (P=145 -> Y=64, P=55 -> Y=136)
const baseAdLine = {
  x1: yToX(100 - 0.8 * (145 - 100)),
  y1: pToY(145),
  x2: yToX(100 - 0.8 * (55 - 100)),
  y2: pToY(55)
}

// Shifted AD line endpoints
const shiftedAdLine = computed(() => {
  const s = activeScenario.value.shiftAmount
  return {
    x1: yToX(100 + s - 0.8 * (145 - 100)),
    y1: pToY(145),
    x2: yToX(100 + s - 0.8 * (55 - 100)),
    y2: pToY(55)
  }
})

const currentPoint = computed(() => ({
  x: yToX(adState.value.totalOutputDemanded),
  y: pToY(adState.value.priceLevel)
}))

const effectTabs = [
  { label: '1. 財富效果 (C)', value: 'wealth' },
  { label: '2. 利率效果 (I)', value: 'interest' },
  { label: '3. 匯率效果 (NX)', value: 'exchange' }
]

function selectScenario(id: string) {
  selectedScenarioId.value = id
  emit('complete')
}

function triggerHalfPriceThoughtExperiment() {
  selectedScenarioId.value = 'baseline'
  priceLevel.value = 50
  emit('complete')
}

function resetLab() {
  priceLevel.value = 100
  selectedScenarioId.value = 'baseline'
  activeEffectTab.value = 'wealth'
}
</script>

<template>
  <section
    id="sec-aggregate-demand"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">互動實驗 · 總合需求</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">The Aggregate-Demand Curve</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          總合需求曲線（AD）：負斜率三大機制與移動力量
        </h2>
      </div>
      <div class="flex flex-wrap gap-2 self-start sm:self-auto">
        <UButton
          icon="i-lucide-sparkles"
          variant="soft"
          color="primary"
          size="xs"
          @click="triggerHalfPriceThoughtExperiment"
        >
          試試「物價減半」思想實驗
        </UButton>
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
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 一覺醒來，所有物價都減半了！
      </div>
      想像某天早晨醒來，你發現所有商品與服務的價格都神祕地跌了一半（原本 $1 一條的巧克力棒變成 50 美分）。雖然你錢包裡的鈔票面額沒變，但實質購買力瞬間翻倍！你可能會拿多出來的錢去餐廳吃大餐（消費 <strong>C</strong>）、存銀行或買債券壓低利率（投資 <strong>I</strong>），或是買海外基金使本幣貶值（淨出口 <strong>NX</strong>）。這正是固定貨幣供給下，整體物價下降會推升總需求量（Y = C + I + G + NX）的原因。
    </div>

    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <!-- Left: Controls & Transmission channels -->
      <div class="lg:col-span-6 space-y-4 min-w-0">
        <!-- Price Level Slider (Movement along AD) -->
        <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs sm:text-sm font-bold text-indigo-900 dark:text-indigo-200">
              沿著 AD 曲線移動：調整整體物價水準（P）
            </span>
            <UBadge color="primary" variant="solid" size="sm">P = {{ priceLevel }}</UBadge>
          </div>
          <USlider
            v-model="priceLevel"
            :min="50"
            :max="145"
            :step="5"
            color="primary"
            @update:model-value="emit('complete')"
          />
          <p class="text-xs text-stone-600 dark:text-stone-400">
            前提：假設<strong>貨幣供給（M）</strong>固定不變，政府購買 <strong>G = {{ adState.government }}</strong> 固定。
          </p>
        </div>

        <!-- Three downward-slope channels tabs -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3">
          <div class="text-xs font-bold text-stone-800 dark:text-stone-200">為何 AD 呈負斜率？三大傳導鏈即時數值</div>
          <UTabs
            v-model="activeEffectTab"
            :items="effectTabs"
            color="primary"
            variant="pill"
            @update:model-value="emit('complete')"
          />

          <div v-if="activeEffectTab === 'wealth'" class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3.5 space-y-1.5 text-xs sm:text-sm">
            <div class="font-bold text-indigo-900 dark:text-indigo-200">財富效果（Wealth Effect）：P → 實質財富 → 消費 C</div>
            <p class="text-stone-600 dark:text-stone-400">
              目前 $100 鈔票的實質購買力相當於 <strong class="text-indigo-700 dark:text-indigo-300">${{ adState.realValueOf100Dollars }}</strong>（$1 可買 <strong>{{ adState.candyBarsPerDollar }}</strong> 條巧克力棒）。
            </p>
            <div class="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              消費支出 C = {{ adState.consumption }}（基準 {{ baselineAt100.consumption }}）
            </div>
          </div>

          <div v-else-if="activeEffectTab === 'interest'" class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3.5 space-y-1.5 text-xs sm:text-sm">
            <div class="font-bold text-indigo-900 dark:text-indigo-200">利率效果（Interest-Rate Effect）：P → 貨幣需求 → 利率 r → 投資 I</div>
            <p class="text-stone-600 dark:text-stone-400">
              物價越低，交易所需現金越少，家庭將多餘現金轉買債券或定存，壓低市場利率至 <strong class="text-indigo-700 dark:text-indigo-300">{{ adState.interestRatePercent }}%</strong>，鼓勵企業借錢建廠與家庭買房。
            </p>
            <div class="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              投資支出 I = {{ adState.investment }}（基準 {{ baselineAt100.investment }}）
            </div>
          </div>

          <div v-else class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3.5 space-y-1.5 text-xs sm:text-sm">
            <div class="font-bold text-indigo-900 dark:text-indigo-200">匯率效果（Exchange-Rate Effect）：P → r → 匯率貶值 → 淨出口 NX</div>
            <p class="text-stone-600 dark:text-stone-400">
              本國利率下降促使資金外流購買外國債券，本幣實質匯率指數變動至 <strong class="text-indigo-700 dark:text-indigo-300">{{ adState.realExchangeRateIndex }}</strong>（越低代表本幣越便宜），本國商品更具出口競爭力。
            </p>
            <div class="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              淨出口 NX = {{ adState.netExports }}（基準 {{ baselineAt100.netExports }}）
            </div>
          </div>
        </div>

        <!-- Shift AD scenarios -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-2.5">
          <div class="text-xs font-bold text-stone-800 dark:text-stone-200">
            整條 AD 曲線左右平移：點選外生事件（C、I、G、NX 變動）
          </div>
          <div class="flex flex-wrap gap-2">
            <UButton
              v-for="sc in AD_SHIFT_SCENARIOS"
              :key="sc.id"
              size="xs"
              :color="selectedScenarioId === sc.id ? (sc.shiftAmount > 0 ? 'success' : sc.shiftAmount < 0 ? 'error' : 'primary') : 'neutral'"
              :variant="selectedScenarioId === sc.id ? 'solid' : 'soft'"
              @click="selectScenario(sc.id)"
            >
              {{ sc.label }}
            </UButton>
          </div>
          <p class="text-xs text-stone-600 dark:text-stone-400 leading-relaxed pt-1">
            {{ activeScenario.mechanism }}
          </p>
        </div>
      </div>

      <!-- Right: AD SVG & GDP Breakdown -->
      <div class="lg:col-span-6 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg viewBox="0 0 360 250" class="w-full h-auto max-w-full select-none">
            <!-- Axes -->
            <line x1="54" y1="22" x2="54" y2="210" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
            <line x1="54" y1="210" x2="338" y2="210" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
            <text x="12" y="20" font-size="11.5" font-weight="700" fill="var(--econ-svg-text)">物價水準</text>
            <text x="12" y="34" font-size="11" fill="var(--econ-svg-muted)">(P)</text>
            <text x="336" y="236" text-anchor="end" font-size="11.5" font-weight="700" fill="var(--econ-svg-text)">實質產出需求量 (Y)</text>
            <text x="48" y="224" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">0</text>

            <!-- Reference baseline P=100, Y=100 -->
            <line :x1="54" :y1="pToY(100)" :x2="yToX(100)" :y2="pToY(100)" stroke="var(--econ-svg-grid)" stroke-width="1" stroke-dasharray="3 3" />
            <line :x1="yToX(100)" :y1="pToY(100)" :x2="yToX(100)" y2="210" stroke="var(--econ-svg-grid)" stroke-width="1" stroke-dasharray="3 3" />

            <!-- Original AD1 -->
            <line
              :x1="baseAdLine.x1"
              :y1="baseAdLine.y1"
              :x2="baseAdLine.x2"
              :y2="baseAdLine.y2"
              :stroke="activeScenario.shiftAmount === 0 ? '#4f46e5' : '#94a3b8'"
              :stroke-width="activeScenario.shiftAmount === 0 ? 3 : 2"
              :stroke-dasharray="activeScenario.shiftAmount === 0 ? undefined : '5 4'"
            />
            <text
              :x="baseAdLine.x2 + 4"
              :y="baseAdLine.y2 - 2"
              font-size="11"
              font-weight="700"
              :fill="activeScenario.shiftAmount === 0 ? '#4f46e5' : '#64748b'"
            >
              AD₁
            </text>

            <!-- Shifted AD2 -->
            <template v-if="activeScenario.shiftAmount !== 0">
              <line
                :x1="shiftedAdLine.x1"
                :y1="shiftedAdLine.y1"
                :x2="shiftedAdLine.x2"
                :y2="shiftedAdLine.y2"
                :stroke="activeScenario.shiftAmount > 0 ? '#059669' : '#e11d48'"
                stroke-width="3"
              />
              <text
                :x="Math.min(325, shiftedAdLine.x2 + 4)"
                :y="shiftedAdLine.y2 - 2"
                font-size="11.5"
                font-weight="700"
                :fill="activeScenario.shiftAmount > 0 ? '#047857' : '#be123c'"
              >
                AD₂
              </text>
            </template>

            <!-- Active point guides -->
            <line x1="54" :y1="currentPoint.y" :x2="currentPoint.x" :y2="currentPoint.y" stroke="#4f46e5" stroke-width="1.4" stroke-dasharray="4 3" />
            <line :x1="currentPoint.x" :y1="currentPoint.y" :x2="currentPoint.x" y2="210" stroke="#4f46e5" stroke-width="1.4" stroke-dasharray="4 3" />
            <circle :cx="currentPoint.x" :cy="currentPoint.y" r="5.5" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="1.8" />
            <text x="48" :y="currentPoint.y + 4" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">
              {{ adState.priceLevel }}
            </text>
            <text :x="currentPoint.x" y="224" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">
              {{ adState.totalOutputDemanded }}
            </text>
          </svg>
        </div>

        <!-- Y = C + I + G + NX Breakdown -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span class="text-xs font-bold text-stone-800 dark:text-stone-200">總合需求支出拆解：Y = C + I + G + NX</span>
            <UBadge color="primary" variant="soft" size="sm">Y = {{ adState.totalOutputDemanded }}</UBadge>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div class="rounded-lg bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/70 p-2">
              <div class="text-xs text-indigo-700 dark:text-indigo-300">消費 C</div>
              <div class="text-sm font-bold text-indigo-950 dark:text-indigo-100">{{ adState.consumption }}</div>
            </div>
            <div class="rounded-lg bg-emerald-50/60 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 p-2">
              <div class="text-xs text-emerald-700 dark:text-emerald-300">投資 I</div>
              <div class="text-sm font-bold text-emerald-950 dark:text-emerald-100">{{ adState.investment }}</div>
            </div>
            <div class="rounded-lg bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-800 p-2">
              <div class="text-xs text-stone-600 dark:text-stone-400">政府 G</div>
              <div class="text-sm font-bold text-stone-900 dark:text-stone-100">{{ adState.government }}</div>
            </div>
            <div class="rounded-lg bg-amber-50/60 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 p-2">
              <div class="text-xs text-amber-700 dark:text-amber-300">淨出口 NX</div>
              <div class="text-sm font-bold text-amber-950 dark:text-amber-100">{{ adState.netExports }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
