<script setup lang="ts">
import {
  PROGRESSIVE_SEVEN_BRACKET_SCHEDULE,
  SIMPLE_TWO_BRACKET_SCHEDULE,
  computeBracketTax,
  computeLumpSumTax
} from '~/utils/ch12Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

type TaxMode = 'two-bracket' | 'seven-bracket' | 'lump-sum'

const taxMode = ref<TaxMode>('two-bracket')
const income = ref(60000)
const lumpSumAmount = ref(4000)

const maxIncome = computed(() => (taxMode.value === 'seven-bracket' ? 450000 : 120000))
const incomeStep = computed(() => (taxMode.value === 'seven-bracket' ? 5000 : 2000))

watch(taxMode, (next) => {
  if (next === 'two-bracket') {
    income.value = 60000
  } else if (next === 'seven-bracket') {
    income.value = 25000
  } else {
    income.value = 20000
  }
})

const taxResult = computed(() => {
  if (taxMode.value === 'two-bracket') {
    return computeBracketTax(income.value, SIMPLE_TWO_BRACKET_SCHEDULE)
  }
  if (taxMode.value === 'seven-bracket') {
    return computeBracketTax(income.value, PROGRESSIVE_SEVEN_BRACKET_SCHEDULE)
  }
  return computeLumpSumTax(income.value, lumpSumAmount.value)
})

// SVG chart for Marginal vs Average Tax Rate (viewBox 0 0 420 220)
const svgW = 420
const svgH = 220
const pL = 44
const pR = 16
const pT = 18
const pB = 32
const plotW = svgW - pL - pR
const plotH = svgH - pT - pB

function xInc(val: number) {
  return pL + (Math.min(val, maxIncome.value) / maxIncome.value) * plotW
}
function yRate(rate: number) {
  const maxRate = 0.55
  return pT + (1 - Math.min(rate, maxRate) / maxRate) * plotH
}

const samplePoints = computed(() => {
  const pts: Array<{ inc: number; avg: number; mrg: number }> = []
  const steps = 60
  for (let i = 1; i <= steps; i++) {
    const inc = (maxIncome.value / steps) * i
    const res =
      taxMode.value === 'two-bracket'
        ? computeBracketTax(inc, SIMPLE_TWO_BRACKET_SCHEDULE)
        : taxMode.value === 'seven-bracket'
          ? computeBracketTax(inc, PROGRESSIVE_SEVEN_BRACKET_SCHEDULE)
          : computeLumpSumTax(inc, lumpSumAmount.value)
    pts.push({ inc, avg: res.averageRate, mrg: res.marginalRate })
  }
  return pts
})

const avgLinePath = computed(() =>
  samplePoints.value
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xInc(p.inc).toFixed(1)},${yRate(p.avg).toFixed(1)}`)
    .join(' ')
)

const marginalLinePath = computed(() =>
  samplePoints.value
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xInc(p.inc).toFixed(1)},${yRate(p.mrg).toFixed(1)}`)
    .join(' ')
)

function resetDefaults() {
  taxMode.value = 'two-bracket'
  income.value = 60000
  lumpSumAmount.value = 4000
}

function handleInteract() {
  emit('complete')
}
</script>

<template>
  <section
    id="sec-marginal-average"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="soft" size="sm">單元 3 · 稅率結構與誘因</UBadge>
          <UBadge color="success" variant="subtle" size="sm">邊際思考與定額稅</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          邊際稅率、平均稅率與定額稅的效率之謎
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

    <div class="mt-3 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 「加薪跨級距會害我倒貼稅金嗎？」
      </div>
      許多上班族常擔心：「如果加薪讓我跨進更高的稅率級距，會不會整筆年薪都被重課，實拿反而變少？」
      其實這是把<strong>邊際稅率（Marginal Tax Rate，多賺 1 元要繳的稅率）</strong>與<strong>平均稅率（Average Tax Rate，總稅額 ÷ 總所得）</strong>混為一談！
      下方的互動模擬器不僅會拆解累進稅率的「分段計稅」機制，還會帶你認識經濟學中最有效率、卻幾乎沒人敢推行的<strong>定額稅（Lump-Sum Tax）</strong>。
    </div>

    <!-- Mode Switcher -->
    <div class="mt-4 flex flex-wrap gap-2">
      <UButton
        :color="taxMode === 'two-bracket' ? 'primary' : 'neutral'"
        :variant="taxMode === 'two-bracket' ? 'solid' : 'soft'"
        size="sm"
        @click="taxMode = 'two-bracket'; handleInteract()"
      >
        兩段簡化稅制（20% / 50%）
      </UButton>
      <UButton
        :color="taxMode === 'seven-bracket' ? 'primary' : 'neutral'"
        :variant="taxMode === 'seven-bracket' ? 'solid' : 'soft'"
        size="sm"
        @click="taxMode = 'seven-bracket'; handleInteract()"
      >
        七級累進所得稅（10%–39.6%）
      </UButton>
      <UButton
        :color="taxMode === 'lump-sum' ? 'primary' : 'neutral'"
        :variant="taxMode === 'lump-sum' ? 'solid' : 'soft'"
        size="sm"
        @click="taxMode = 'lump-sum'; handleInteract()"
      >
        定額稅（每人固定 $4,000）
      </UButton>
    </div>

    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Left: SVG Curve -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="text-sm font-semibold text-slate-800 dark:text-stone-200">
            邊際稅率 vs. 平均稅率曲線
          </span>
          <div class="flex flex-wrap items-center gap-3 text-xs">
            <span class="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-300 font-medium">
              <span class="h-2.5 w-2.5 rounded-full bg-rose-600" />邊際稅率（決定扭曲）
            </span>
            <span class="inline-flex items-center gap-1.5 text-indigo-700 dark:text-indigo-300 font-medium">
              <span class="h-2.5 w-2.5 rounded-full bg-indigo-600" />平均稅率（衡量犧牲）
            </span>
          </div>
        </div>

        <svg
          :viewBox="`0 0 ${svgW} ${svgH}`"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="邊際稅率與平均稅率對照圖"
        >
          <g v-for="r in [0, 0.1, 0.2, 0.3, 0.4, 0.5]" :key="r">
            <line :x1="pL" :y1="yRate(r)" :x2="svgW - pR" :y2="yRate(r)" stroke="var(--econ-svg-grid)" />
            <text :x="pL - 6" :y="yRate(r) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px]">
              {{ Math.round(r * 100) }}%
            </text>
          </g>

          <!-- Current Income Guide Line -->
          <line
            :x1="xInc(income)"
            :y1="pT"
            :x2="xInc(income)"
            :y2="svgH - pB"
            stroke="var(--econ-svg-muted-slate)"
            stroke-dasharray="4 3"
          />

          <path :d="marginalLinePath" fill="none" stroke="#e11d48" stroke-width="2.5" />
          <path :d="avgLinePath" fill="none" stroke="#4f46e5" stroke-width="2.5" />

          <circle :cx="xInc(income)" :cy="yRate(taxResult.marginalRate)" r="4.5" fill="#e11d48" />
          <circle :cx="xInc(income)" :cy="yRate(taxResult.averageRate)" r="4.5" fill="#4f46e5" />

          <g v-for="frac in [0, 0.25, 0.5, 0.75, 1]" :key="frac">
            <text
              :x="xInc(maxIncome * frac)"
              :y="svgH - 8"
              text-anchor="middle"
              class="fill-slate-600 dark:fill-stone-300 text-[10px]"
            >
              ${{ Math.round((maxIncome * frac) / 1000) }}k
            </text>
          </g>
        </svg>

        <!-- Bracket Breakdown Table -->
        <div class="mt-3 w-full overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse">
            <thead>
              <tr class="border-b border-stone-200 dark:border-stone-800 text-slate-500 dark:text-stone-400">
                <th class="py-1.5 pr-2">課稅所得區間</th>
                <th class="py-1.5 px-2 text-right">該段金額</th>
                <th class="py-1.5 px-2 text-right">適用稅率</th>
                <th class="py-1.5 pl-2 text-right">該段稅額</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(slice, idx) in taxResult.breakdown"
                :key="idx"
                class="border-b border-stone-100 dark:border-stone-800/80 text-slate-700 dark:text-stone-300"
              >
                <td class="py-1.5 pr-2 whitespace-nowrap">
                  ${{ slice.from.toLocaleString() }} – ${{ slice.to.toLocaleString() }}
                </td>
                <td class="py-1.5 px-2 text-right whitespace-nowrap">
                  ${{ Math.round(slice.taxableAmount).toLocaleString() }}
                </td>
                <td class="py-1.5 px-2 text-right font-semibold text-rose-700 dark:text-rose-300 whitespace-nowrap">
                  {{ taxMode === 'lump-sum' ? '定額（邊際 0%）' : `${(slice.rate * 100).toFixed(1)}%` }}
                </td>
                <td class="py-1.5 pl-2 text-right font-semibold whitespace-nowrap">
                  ${{ Math.round(slice.taxPaid).toLocaleString() }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Right: Controls & KPIs -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
              <span class="font-medium text-slate-700 dark:text-stone-300">納稅人年所得</span>
              <span class="text-base font-bold text-slate-900 dark:text-stone-100">${{ income.toLocaleString() }}</span>
            </div>
            <USlider
              v-model="income"
              :min="taxMode === 'lump-sum' ? 10000 : 5000"
              :max="maxIncome"
              :step="incomeStep"
              color="primary"
              @update:model-value="handleInteract"
            />
          </div>

          <div v-if="taxMode === 'lump-sum'">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
              <span class="font-medium text-slate-700 dark:text-stone-300">每人固定稅額（Lump-Sum）</span>
              <span class="font-bold text-amber-700 dark:text-amber-300">${{ lumpSumAmount.toLocaleString() }}</span>
            </div>
            <USlider
              v-model="lumpSumAmount"
              :min="1000"
              :max="8000"
              :step="500"
              color="warning"
              @update:model-value="handleInteract"
            />
          </div>

          <div class="flex flex-wrap gap-1.5 pt-1">
            <template v-if="taxMode === 'two-bracket'">
              <UButton size="xs" variant="outline" color="neutral" @click="income = 40000; handleInteract()">$40,000</UButton>
              <UButton size="xs" variant="outline" color="neutral" @click="income = 60000; handleInteract()">$60,000（經典範例）</UButton>
              <UButton size="xs" variant="outline" color="neutral" @click="income = 100000; handleInteract()">$100,000</UButton>
            </template>
            <template v-else-if="taxMode === 'seven-bracket'">
              <UButton size="xs" variant="outline" color="neutral" @click="income = 25000; handleInteract()">$25,000</UButton>
              <UButton size="xs" variant="outline" color="neutral" @click="income = 100000; handleInteract()">$100,000</UButton>
              <UButton size="xs" variant="outline" color="neutral" @click="income = 420000; handleInteract()">$420,000</UButton>
            </template>
            <template v-else>
              <UButton size="xs" variant="outline" color="neutral" @click="income = 20000; handleInteract()">低所得 $20,000</UButton>
              <UButton size="xs" variant="outline" color="neutral" @click="income = 40000; handleInteract()">中所得 $40,000</UButton>
              <UButton size="xs" variant="outline" color="neutral" @click="income = 100000; handleInteract()">高所得 $100,000</UButton>
            </template>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-3">
            <div class="text-xs text-indigo-700 dark:text-indigo-300">平均稅率（衡量犧牲）</div>
            <div class="text-xl font-extrabold text-indigo-900 dark:text-indigo-200 mt-0.5">
              {{ (taxResult.averageRate * 100).toFixed(1) }}%
            </div>
            <div class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
              總稅額 ${{ Math.round(taxResult.totalTax).toLocaleString() }}
            </div>
          </div>
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30 p-3">
            <div class="text-xs text-rose-700 dark:text-rose-300">邊際稅率（衡量扭曲）</div>
            <div class="text-xl font-extrabold text-rose-900 dark:text-rose-200 mt-0.5">
              {{ (taxResult.marginalRate * 100).toFixed(1) }}%
            </div>
            <div class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
              多賺 $100 須繳 ${{ taxResult.extra100Tax.toFixed(1) }}
            </div>
          </div>
        </div>

        <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-3.5 text-xs leading-relaxed text-slate-700 dark:text-stone-300">
          <div class="font-bold text-amber-900 dark:text-amber-200 mb-1">
            加班決策視角：多賺 $100 實際進口袋 ${{ taxResult.extra100Keep.toFixed(1) }}
          </div>
          <template v-if="taxMode === 'lump-sum'">
            <strong>定額稅是最有效率的稅</strong>：無論你多努力工作，多賺的每一元稅率都是 <strong>0%</strong>，既不扭曲工作誘因（無謂損失為零），也幾乎沒有報稅行政負擔。但現實中極少採用，因為向富人與窮人收一樣的錢會被視為<strong>極度不公平</strong>！
          </template>
          <template v-else>
            理性人都在邊際上做決策：決定你願不願意多加班 1 小時的，是<strong>邊際稅率</strong>而非平均稅率。且請注意，較高稅率只套用在「超出門檻的那一段所得」，前面的低級距所得依然享有低稅率！
          </template>
        </div>
      </div>
    </div>
  </section>
</template>
