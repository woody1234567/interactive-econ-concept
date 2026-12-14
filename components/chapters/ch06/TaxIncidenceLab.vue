<script setup lang="ts">
import { evaluateTaxIncidence } from '~/utils/ch06Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const demandElasticity = ref(2.8)
const supplyElasticity = ref(0.4)
const taxAmount = ref(4.0)
const activePreset = ref<'yacht' | 'gasoline' | 'payroll' | 'stadium' | 'custom'>('yacht')

const result = computed(() =>
  evaluateTaxIncidence(demandElasticity.value, supplyElasticity.value, taxAmount.value)
)

function markInteracted() {
  emit('complete')
}

function applyPreset(preset: 'yacht' | 'gasoline' | 'payroll' | 'stadium') {
  activePreset.value = preset
  if (preset === 'yacht') {
    demandElasticity.value = 2.8
    supplyElasticity.value = 0.4
    taxAmount.value = 4.0
  } else if (preset === 'gasoline') {
    demandElasticity.value = 0.5
    supplyElasticity.value = 3.0
    taxAmount.value = 4.0
  } else if (preset === 'payroll') {
    demandElasticity.value = 2.2
    supplyElasticity.value = 0.5
    taxAmount.value = 4.0
  } else if (preset === 'stadium') {
    demandElasticity.value = 1.5
    supplyElasticity.value = 0.0
    taxAmount.value = 5.0
  }
  markInteracted()
}

function resetAll() {
  applyPreset('yacht')
}

// SVG Coordinate helpers: Q in [0, 160], P in [0, 20]
const xPos = (q: number) => 56 + (q / 160) * 300
const yPos = (p: number) => 226 - (p / 20) * 190

// Helper to clip line passing through (100, 10) with inverse slope m = dP/dQ into box Q:[10,155], P:[1,19]
const demandLine = computed(() => {
  const m = -(10 / (100 * demandElasticity.value))
  const pts: Array<[number, number]> = []
  for (const q of [10, 155]) {
    const p = 10 + m * (q - 100)
    if (p >= 1 && p <= 19) pts.push([q, p])
  }
  for (const p of [1, 19]) {
    const q = 100 + (p - 10) / m
    if (q >= 10 && q <= 155) pts.push([q, p])
  }
  pts.sort((a, b) => a[0] - b[0])
  const p1 = pts[0] ?? [20, 18]
  const p2 = pts[pts.length - 1] ?? [150, 2]
  return { x1: xPos(p1[0]), y1: yPos(p1[1]), x2: xPos(p2[0]), y2: yPos(p2[1]) }
})

const supplyLine = computed(() => {
  if (supplyElasticity.value <= 0.01) {
    return { x1: xPos(100), y1: yPos(1), x2: xPos(100), y2: yPos(19) }
  }
  const m = 10 / (100 * supplyElasticity.value)
  const pts: Array<[number, number]> = []
  for (const q of [10, 155]) {
    const p = 10 + m * (q - 100)
    if (p >= 1 && p <= 19) pts.push([q, p])
  }
  for (const p of [1, 19]) {
    const q = 100 + (p - 10) / m
    if (q >= 10 && q <= 155) pts.push([q, p])
  }
  pts.sort((a, b) => a[0] - b[0])
  const p1 = pts[0] ?? [20, 2]
  const p2 = pts[pts.length - 1] ?? [150, 18]
  return { x1: xPos(p1[0]), y1: yPos(p1[1]), x2: xPos(p2[0]), y2: yPos(p2[1]) }
})
</script>

<template>
  <section
    id="sec-tax-incidence"
    class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 mb-1">
          <UBadge color="success" variant="subtle" size="sm">
            核心法則 · 彈性與租稅歸宿
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          誰真正扛下稅負？彈性與租稅歸宿（Elasticity & Tax Incidence）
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
    <div class="mt-3 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 1990 年遊艇奢侈稅的意外結局
      </div>
      1990 年美國國會針對遊艇、私人飛機與珠寶開徵「奢侈稅」，原本打的算盤很簡單：只有富豪買得起遊艇，課遊艇稅不就等於「向富人課稅」嗎？沒想到短短三年就被迫廢除——因為富豪隨時可以把錢改去買豪宅或赴歐洲度假（<strong>需求富有彈性</strong>），反觀造船廠與工匠短期內根本無法轉行（<strong>供給缺乏彈性</strong>），結果稅負絕大部分竟落在了造船廠的中產階級工人頭上！
    </div>

    <!-- Preset Buttons -->
    <div class="mt-4 flex flex-wrap gap-2">
      <UButton
        size="xs"
        :color="activePreset === 'yacht' ? 'primary' : 'neutral'"
        :variant="activePreset === 'yacht' ? 'solid' : 'outline'"
        @click="applyPreset('yacht')"
      >
        遊艇奢侈稅（賣方扛大頭）
      </UButton>
      <UButton
        size="xs"
        :color="activePreset === 'gasoline' ? 'primary' : 'neutral'"
        :variant="activePreset === 'gasoline' ? 'solid' : 'outline'"
        @click="applyPreset('gasoline')"
      >
        日常必需品／汽油稅（買方扛大頭）
      </UButton>
      <UButton
        size="xs"
        :color="activePreset === 'payroll' ? 'primary' : 'neutral'"
        :variant="activePreset === 'payroll' ? 'solid' : 'outline'"
        @click="applyPreset('payroll')"
      >
        薪資稅（勞工供給較無彈性）
      </UButton>
      <UButton
        size="xs"
        :color="activePreset === 'stadium' ? 'primary' : 'neutral'"
        :variant="activePreset === 'stadium' ? 'solid' : 'outline'"
        @click="applyPreset('stadium')"
      >
        固定座位球場門票（供給完全無彈性）
      </UButton>
    </div>

    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <!-- Controls & Burden Bar -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-4">
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs sm:text-sm">
              <span class="font-semibold text-indigo-800 dark:text-indigo-300">需求彈性 E_d（買方離開市場的容易度）</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ demandElasticity.toFixed(1) }}</span>
            </div>
            <USlider
              v-model="demandElasticity"
              :min="0.2"
              :max="4.0"
              :step="0.1"
              color="primary"
              @update:model-value="activePreset = 'custom'; markInteracted()"
            />
          </div>

          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs sm:text-sm">
              <span class="font-semibold text-amber-800 dark:text-amber-300">供給彈性 E_s（賣方離開市場的容易度）</span>
              <span class="font-bold text-amber-700 dark:text-amber-300">{{ supplyElasticity.toFixed(1) }}</span>
            </div>
            <USlider
              v-model="supplyElasticity"
              :min="0"
              :max="4.0"
              :step="0.1"
              color="secondary"
              @update:model-value="activePreset = 'custom'; markInteracted()"
            />
          </div>

          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs sm:text-sm">
              <span class="font-semibold text-rose-800 dark:text-rose-300">單位稅額（Tax Wedge）</span>
              <span class="font-bold text-rose-700 dark:text-rose-300">${{ taxAmount.toFixed(2) }}</span>
            </div>
            <USlider
              v-model="taxAmount"
              :min="1"
              :max="6"
              :step="0.5"
              color="error"
              @update:model-value="markInteracted"
            />
          </div>
        </div>

        <!-- Visual Share Bar -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-2.5">
          <div class="flex items-center justify-between text-xs font-bold">
            <span class="text-indigo-700 dark:text-indigo-300">買方承擔 {{ result.buyerSharePct }}%（+${{ result.buyerBurden.toFixed(2) }}）</span>
            <span class="text-amber-700 dark:text-amber-300">賣方承擔 {{ result.sellerSharePct }}%（-${{ result.sellerBurden.toFixed(2) }}）</span>
          </div>
          <div class="h-4 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-700 flex">
            <div
              class="h-full bg-indigo-500 transition-all duration-200"
              :style="{ width: `${result.buyerSharePct}%` }"
            />
            <div
              class="h-full bg-amber-500 transition-all duration-200"
              :style="{ width: `${result.sellerSharePct}%` }"
            />
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-center text-xs">
            <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 p-2">
              <div class="text-slate-500 dark:text-stone-400">買方實付</div>
              <div class="font-bold text-indigo-700 dark:text-indigo-300">${{ result.priceBuyersPay.toFixed(2) }}</div>
            </div>
            <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 p-2">
              <div class="text-slate-500 dark:text-stone-400">賣方實收</div>
              <div class="font-bold text-amber-700 dark:text-amber-300">${{ result.priceSellersReceive.toFixed(2) }}</div>
            </div>
            <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 p-2">
              <div class="text-slate-500 dark:text-stone-400">稅後成交量</div>
              <div class="font-bold text-slate-900 dark:text-stone-100">{{ result.quantityWithTax }}</div>
            </div>
          </div>
        </div>

        <UAlert
          :color="result.dominantBurden === 'buyers' ? 'primary' : result.dominantBurden === 'sellers' ? 'warning' : 'success'"
          variant="soft"
          icon="i-lucide-lightbulb"
          title="黃金法則：誰越難逃離市場，誰就扛下越多稅負"
          :description="result.dominantBurden === 'buyers'
            ? `目前需求較缺乏彈性（${result.demandElasticity} < ${result.supplyElasticity}），買方沒有好的替代選擇，因此由買方承擔了 ${result.buyerSharePct}% 的稅負。`
            : result.dominantBurden === 'sellers'
              ? `目前供給較缺乏彈性（${result.supplyElasticity} < ${result.demandElasticity}），賣方難以轉產或離開市場，因此由賣方承擔了 ${result.sellerSharePct}% 的稅負。`
              : '目前供需彈性相近，因此買賣雙方幾乎平均分攤稅負。'"
        />
      </div>

      <!-- SVG Chart -->
      <div class="lg:col-span-7 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg viewBox="0 0 400 265" class="w-full h-auto max-w-full select-none">
            <line x1="56" y1="226" x2="372" y2="226" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line x1="56" y1="226" x2="56" y2="26" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <text x="56" y="18" text-anchor="middle" font-size="11" fill="var(--econ-svg-text)" font-weight="600">價格 ($)</text>
            <text x="368" y="248" text-anchor="end" font-size="11" fill="var(--econ-svg-text)" font-weight="600">數量</text>

            <g v-for="p in [5, 10, 15]" :key="'ip-' + p">
              <line x1="52" :y1="yPos(p)" x2="56" :y2="yPos(p)" stroke="var(--econ-svg-muted-slate)" />
              <text x="46" :y="yPos(p) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted-slate)">${{ p }}</text>
            </g>

            <!-- Buyer burden band (P0 to Pb) -->
            <rect
              :x="56"
              :y="yPos(result.priceBuyersPay)"
              :width="xPos(result.quantityWithTax) - 56"
              :height="Math.max(0, yPos(10) - yPos(result.priceBuyersPay))"
              fill="#6366f1"
              fill-opacity="0.22"
            />
            <!-- Seller burden band (Ps to P0) -->
            <rect
              :x="56"
              :y="yPos(10)"
              :width="xPos(result.quantityWithTax) - 56"
              :height="Math.max(0, yPos(result.priceSellersReceive) - yPos(10))"
              fill="#f59e0b"
              fill-opacity="0.25"
            />

            <!-- Supply & Demand Curves -->
            <line
              :x1="supplyLine.x1"
              :y1="supplyLine.y1"
              :x2="supplyLine.x2"
              :y2="supplyLine.y2"
              stroke="#d97706"
              stroke-width="2.6"
            />
            <text :x="supplyLine.x2 + 5" :y="supplyLine.y2 + 4" font-size="11" fill="var(--econ-svg-amber-text)" font-weight="700">供給 S</text>

            <line
              :x1="demandLine.x1"
              :y1="demandLine.y1"
              :x2="demandLine.x2"
              :y2="demandLine.y2"
              stroke="#4f46e5"
              stroke-width="2.6"
            />
            <text :x="demandLine.x2 + 5" :y="demandLine.y2 + 4" font-size="11" fill="var(--econ-svg-indigo-text)" font-weight="700">需求 D</text>

            <!-- Baseline Equilibrium (100, 10) -->
            <line x1="56" :y1="yPos(10)" :x2="xPos(100)" :y2="yPos(10)" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="4 3" />
            <circle :cx="xPos(100)" :cy="yPos(10)" r="4.5" fill="#10b981" />

            <!-- Tax Wedge -->
            <line
              :x1="xPos(result.quantityWithTax)"
              :y1="yPos(result.priceBuyersPay)"
              :x2="xPos(result.quantityWithTax)"
              :y2="yPos(result.priceSellersReceive)"
              stroke="#e11d48"
              stroke-width="4.5"
            />
            <circle :cx="xPos(result.quantityWithTax)" :cy="yPos(result.priceBuyersPay)" r="4.5" fill="#4f46e5" />
            <circle :cx="xPos(result.quantityWithTax)" :cy="yPos(result.priceSellersReceive)" r="4.5" fill="#d97706" />

            <!-- Labels for Pb and Ps -->
            <text x="62" :y="yPos(result.priceBuyersPay) - 4" font-size="10.5" fill="var(--econ-svg-indigo-text)" font-weight="700">
              買方實付 ${{ result.priceBuyersPay.toFixed(2) }}
            </text>
            <text x="62" :y="yPos(result.priceSellersReceive) + 12" font-size="10.5" fill="var(--econ-svg-amber-text)" font-weight="700">
              賣方實收 ${{ result.priceSellersReceive.toFixed(2) }}
            </text>
          </svg>
        </div>
      </div>
    </div>
  </section>
</template>
