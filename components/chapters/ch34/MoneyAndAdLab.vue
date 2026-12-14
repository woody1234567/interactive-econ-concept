<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  BASE_MONEY_SUPPLY,
  BASE_PRICE_LEVEL,
  calculateLinkedAd,
  getAdOutputAtPrice
} from '~/utils/ch34Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const mode = ref<string>('price')
const priceLevel = ref<number>(120)
const moneySupply = ref<number>(1200)

const modeTabs = [
  { label: '物價變動（沿 AD 曲線移動）', value: 'price', icon: 'i-lucide-move-diagonal' },
  { label: '貨幣政策（整條 AD 曲線平移）', value: 'money', icon: 'i-lucide-arrow-left-right' }
]

const effectiveP = computed(() => (mode.value === 'price' ? priceLevel.value : BASE_PRICE_LEVEL))
const effectiveMs = computed(() => (mode.value === 'money' ? moneySupply.value : BASE_MONEY_SUPPLY))

const current = computed(() =>
  calculateLinkedAd({
    moneySupply: effectiveMs.value,
    priceLevel: effectiveP.value
  })
)

const baseline = computed(() =>
  calculateLinkedAd({
    moneySupply: BASE_MONEY_SUPPLY,
    priceLevel: BASE_PRICE_LEVEL
  })
)

function onInteract() {
  emit('complete')
}

function resetDefaults() {
  if (mode.value === 'price') {
    priceLevel.value = 120
  } else {
    moneySupply.value = 1200
  }
}

function applyPreset(val: number) {
  if (mode.value === 'price') {
    priceLevel.value = val
  } else {
    moneySupply.value = val
  }
  emit('complete')
}

// Left panel SVG: Money Market (viewBox 0 0 320 240)
const mmPlot = { left: 48, right: 298, top: 22, bottom: 200 }
function mmX(m: number) {
  return mmPlot.left + (Math.max(0, Math.min(1600, m)) / 1600) * (mmPlot.right - mmPlot.left)
}
function mmY(r: number) {
  return mmPlot.bottom - (Math.max(0, Math.min(12, r)) / 12) * (mmPlot.bottom - mmPlot.top)
}

function getMdSegment(p: number) {
  const shift = 5 * (p - BASE_PRICE_LEVEL)
  // r = (1500 + shift - M) / 100
  const rStart = 10.5
  const mStart = Math.max(150, 1500 + shift - 100 * rStart)
  const rEnd = 1
  const mEnd = Math.min(1550, 1500 + shift - 100 * rEnd)
  return {
    x1: mmX(mStart),
    y1: mmY((1500 + shift - mStart) / 100),
    x2: mmX(mEnd),
    y2: mmY((1500 + shift - mEnd) / 100)
  }
}

const baseMdSeg = computed(() => getMdSegment(BASE_PRICE_LEVEL))
const currMdSeg = computed(() => getMdSegment(effectiveP.value))

// Right panel SVG: Aggregate Demand (viewBox 0 0 320 240)
const adPlot = { left: 48, right: 298, top: 22, bottom: 200 }
function adX(y: number) {
  const minY = 1400
  const maxY = 2600
  return adPlot.left + ((Math.max(minY, Math.min(maxY, y)) - minY) / (maxY - minY)) * (adPlot.right - adPlot.left)
}
function adY(p: number) {
  const minP = 40
  const maxP = 160
  return adPlot.bottom - ((Math.max(minP, Math.min(maxP, p)) - minP) / (maxP - minP)) * (adPlot.bottom - adPlot.top)
}

function getAdSegment(ms: number) {
  const pHigh = 150
  const pLow = 50
  return {
    x1: adX(getAdOutputAtPrice(pHigh, ms)),
    y1: adY(pHigh),
    x2: adX(getAdOutputAtPrice(pLow, ms)),
    y2: adY(pLow)
  }
}

const baseAdSeg = computed(() => getAdSegment(BASE_MONEY_SUPPLY))
const currAdSeg = computed(() => getAdSegment(effectiveMs.value))
</script>

<template>
  <section
    id="sec-money-and-ad"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">互動實驗 · 雙面板連動</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Interest-Rate Effect & Monetary Injection</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          貨幣市場與總合需求的雙圖連動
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

    <div class="mt-4 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 為什麼「物價上漲」與「央行印鈔」的圖形長得不一樣？
      </div>
      總合需求曲線（Aggregate Demand, AD）描繪了不同物價水準下，全國家庭、企業與政府合計想購買的總產出。
      除了財富效果與匯率效果，<strong>利率效果（Interest-Rate Effect）</strong>是讓 AD 曲線向右下方傾斜的最關鍵力量。
      切換下方兩個實驗模式，親自比較「物價變動如何造成沿線移動」與「央行貨幣政策如何讓整條 AD 曲線左右平移」。
    </div>

    <div class="mt-5">
      <UTabs
        v-model="mode"
        :items="modeTabs"
        color="primary"
        variant="pill"
        @update:model-value="onInteract"
      />
    </div>

    <!-- Controls Bar -->
    <div class="mt-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
      <div v-if="mode === 'price'" class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <label class="text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-200">
            調整物價水準（Price Level, P）
          </label>
          <UBadge color="primary" variant="solid" size="sm">P = {{ priceLevel }}（基準 100）</UBadge>
        </div>
        <USlider
          v-model="priceLevel"
          :min="60"
          :max="140"
          :step="10"
          color="primary"
          @update:model-value="onInteract"
        />
        <div class="flex flex-wrap gap-2">
          <UButton size="xs" variant="soft" color="success" @click="applyPreset(60)">物價下跌 (P = 60)</UButton>
          <UButton size="xs" variant="soft" color="neutral" @click="applyPreset(100)">基準物價 (P = 100)</UButton>
          <UButton size="xs" variant="soft" color="error" @click="applyPreset(140)">物價上漲 (P = 140)</UButton>
        </div>
      </div>

      <div v-else class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <label class="text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-200">
            調整央行貨幣供給（Money Supply, MS）
          </label>
          <UBadge color="secondary" variant="solid" size="sm">MS = ${{ moneySupply }}B（基準 $1000B）</UBadge>
        </div>
        <USlider
          v-model="moneySupply"
          :min="700"
          :max="1300"
          :step="50"
          color="secondary"
          @update:model-value="onInteract"
        />
        <div class="flex flex-wrap gap-2">
          <UButton size="xs" variant="soft" color="error" @click="applyPreset(800)">公開市場賣債（緊縮至 $800B）</UButton>
          <UButton size="xs" variant="soft" color="neutral" @click="applyPreset(1000)">基準供給 ($1000B)</UButton>
          <UButton size="xs" variant="soft" color="success" @click="applyPreset(1200)">公開市場買債（注入至 $1200B）</UButton>
        </div>
      </div>

      <!-- KPI Strip -->
      <div class="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-stone-200 dark:border-stone-800">
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
          <div class="text-xs text-stone-500 dark:text-stone-400">均衡利率 r</div>
          <div class="text-sm sm:text-base font-bold text-indigo-700 dark:text-indigo-300">
            {{ current.moneyMarket.equilibriumRate }}%
          </div>
        </div>
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
          <div class="text-xs text-stone-500 dark:text-stone-400">利率變化 Δr</div>
          <div
            class="text-sm sm:text-base font-bold"
            :class="current.moneyMarket.equilibriumRate > baseline.baselineRate ? 'text-rose-600 dark:text-rose-400' : current.moneyMarket.equilibriumRate < baseline.baselineRate ? 'text-emerald-600 dark:text-emerald-400' : 'text-stone-700 dark:text-stone-300'"
          >
            {{ current.moneyMarket.equilibriumRate - baseline.baselineRate > 0 ? '+' : '' }}{{ (current.moneyMarket.equilibriumRate - baseline.baselineRate).toFixed(1) }}%
          </div>
        </div>
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
          <div class="text-xs text-stone-500 dark:text-stone-400">總合需求量 Y</div>
          <div class="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
            ${{ current.output }}B
          </div>
        </div>
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
          <div class="text-xs text-stone-500 dark:text-stone-400">圖形變動性質</div>
          <div class="text-xs sm:text-sm font-bold text-amber-700 dark:text-amber-300 mt-0.5">
            {{ mode === 'price' ? '沿 AD 線移動' : current.adCurveShift === 0 ? '無移動' : current.adCurveShift > 0 ? `AD 右移 +$${current.adCurveShift}B` : `AD 左移 -$${Math.abs(current.adCurveShift)}B` }}
          </div>
        </div>
      </div>
    </div>

    <!-- Dual Linked SVG Panels -->
    <div class="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
      <!-- Panel (a): Money Market -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="text-xs font-bold text-stone-800 dark:text-stone-200 mb-2">（左圖）貨幣市場 Money Market</div>
        <svg
          viewBox="0 0 320 240"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="貨幣市場變動圖"
        >
          <line :x1="mmPlot.left" :y1="mmPlot.top" :x2="mmPlot.left" :y2="mmPlot.bottom" stroke="var(--econ-svg-axis)" stroke-width="2" />
          <line :x1="mmPlot.left" :y1="mmPlot.bottom" :x2="mmPlot.right" :y2="mmPlot.bottom" stroke="var(--econ-svg-axis)" stroke-width="2" />
          <text :x="mmPlot.left - 4" :y="mmPlot.top - 6" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-text)">利率 r</text>
          <text :x="mmPlot.right" :y="mmPlot.bottom + 30" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-text)">貨幣量 ($B)</text>

          <!-- Baseline MS -->
          <line
            :x1="mmX(BASE_MONEY_SUPPLY)"
            :y1="mmPlot.top + 8"
            :x2="mmX(BASE_MONEY_SUPPLY)"
            :y2="mmPlot.bottom"
            stroke="#d97706"
            :stroke-width="mode === 'money' && moneySupply !== BASE_MONEY_SUPPLY ? 1.8 : 2.8"
            :stroke-dasharray="mode === 'money' && moneySupply !== BASE_MONEY_SUPPLY ? '4 4' : undefined"
          />
          <text :x="mmX(BASE_MONEY_SUPPLY) - 4" :y="mmPlot.top + 16" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">
            MS1
          </text>

          <!-- Shifted MS (money mode) -->
          <g v-if="mode === 'money' && moneySupply !== BASE_MONEY_SUPPLY">
            <line
              :x1="mmX(effectiveMs)"
              :y1="mmPlot.top + 8"
              :x2="mmX(effectiveMs)"
              :y2="mmPlot.bottom"
              stroke="#059669"
              stroke-width="3"
            />
            <text :x="mmX(effectiveMs) + 4" :y="mmPlot.top + 16" font-size="11" font-weight="700" fill="var(--econ-svg-emerald-text)">
              MS2
            </text>
          </g>

          <!-- Baseline MD -->
          <line
            :x1="baseMdSeg.x1"
            :y1="baseMdSeg.y1"
            :x2="baseMdSeg.x2"
            :y2="baseMdSeg.y2"
            stroke="#4f46e5"
            :stroke-width="mode === 'price' && priceLevel !== BASE_PRICE_LEVEL ? 1.8 : 2.8"
            :stroke-dasharray="mode === 'price' && priceLevel !== BASE_PRICE_LEVEL ? '4 4' : undefined"
          />
          <text :x="baseMdSeg.x2" :y="baseMdSeg.y2 - 6" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">
            MD1
          </text>

          <!-- Shifted MD (price mode) -->
          <g v-if="mode === 'price' && priceLevel !== BASE_PRICE_LEVEL">
            <line
              :x1="currMdSeg.x1"
              :y1="currMdSeg.y1"
              :x2="currMdSeg.x2"
              :y2="currMdSeg.y2"
              stroke="#e11d48"
              stroke-width="3"
            />
            <text :x="currMdSeg.x1 + 6" :y="currMdSeg.y1 + 4" font-size="11" font-weight="700" fill="var(--econ-svg-rose-text)">
              MD2
            </text>
          </g>

          <!-- Baseline Equilibrium Point -->
          <line
            :x1="mmPlot.left"
            :y1="mmY(baseline.baselineRate)"
            :x2="mmX(BASE_MONEY_SUPPLY)"
            :y2="mmY(baseline.baselineRate)"
            stroke="var(--econ-svg-muted)"
            stroke-dasharray="3 3"
          />
          <circle :cx="mmX(BASE_MONEY_SUPPLY)" :cy="mmY(baseline.baselineRate)" r="4.5" fill="var(--econ-svg-muted)" />
          <text :x="mmPlot.left - 6" :y="mmY(baseline.baselineRate) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">
            5%
          </text>

          <!-- Current Equilibrium Point -->
          <g v-if="current.moneyMarket.equilibriumRate !== baseline.baselineRate">
            <line
              :x1="mmPlot.left"
              :y1="mmY(current.moneyMarket.equilibriumRate)"
              :x2="mmX(effectiveMs)"
              :y2="mmY(current.moneyMarket.equilibriumRate)"
              stroke="#059669"
              stroke-width="1.5"
              stroke-dasharray="3 3"
            />
            <circle
              :cx="mmX(effectiveMs)"
              :cy="mmY(current.moneyMarket.equilibriumRate)"
              r="5.5"
              fill="#059669"
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="1.8"
            />
            <text
              :x="mmPlot.left - 6"
              :y="mmY(current.moneyMarket.equilibriumRate) + 4"
              text-anchor="end"
              font-size="11"
              font-weight="700"
              fill="var(--econ-svg-emerald-text)"
            >
              {{ current.moneyMarket.equilibriumRate }}%
            </text>
          </g>
        </svg>
      </div>

      <!-- Panel (b): Aggregate Demand -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="text-xs font-bold text-stone-800 dark:text-stone-200 mb-2">（右圖）總合需求曲線 Aggregate Demand</div>
        <svg
          viewBox="0 0 320 240"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="總合需求曲線移動圖"
        >
          <line :x1="adPlot.left" :y1="adPlot.top" :x2="adPlot.left" :y2="adPlot.bottom" stroke="var(--econ-svg-axis)" stroke-width="2" />
          <line :x1="adPlot.left" :y1="adPlot.bottom" :x2="adPlot.right" :y2="adPlot.bottom" stroke="var(--econ-svg-axis)" stroke-width="2" />
          <text :x="adPlot.left - 4" :y="adPlot.top - 6" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-text)">物價 P</text>
          <text :x="adPlot.right" :y="adPlot.bottom + 30" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-text)">產出量 Y ($B)</text>

          <!-- Baseline AD1 -->
          <line
            :x1="baseAdSeg.x1"
            :y1="baseAdSeg.y1"
            :x2="baseAdSeg.x2"
            :y2="baseAdSeg.y2"
            stroke="#4f46e5"
            :stroke-width="mode === 'money' && moneySupply !== BASE_MONEY_SUPPLY ? 1.8 : 3"
            :stroke-dasharray="mode === 'money' && moneySupply !== BASE_MONEY_SUPPLY ? '4 4' : undefined"
          />
          <text :x="baseAdSeg.x2 + 4" :y="baseAdSeg.y2" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">
            AD1
          </text>

          <!-- Shifted AD2 (money mode) -->
          <g v-if="mode === 'money' && moneySupply !== BASE_MONEY_SUPPLY">
            <line
              :x1="currAdSeg.x1"
              :y1="currAdSeg.y1"
              :x2="currAdSeg.x2"
              :y2="currAdSeg.y2"
              stroke="#059669"
              stroke-width="3"
            />
            <text :x="currAdSeg.x1 + 6" :y="currAdSeg.y1 + 6" font-size="11" font-weight="700" fill="var(--econ-svg-emerald-text)">
              AD2
            </text>
          </g>

          <!-- Baseline Point -->
          <line
            :x1="adPlot.left"
            :y1="adY(BASE_PRICE_LEVEL)"
            :x2="adX(baseline.output)"
            :y2="adY(BASE_PRICE_LEVEL)"
            stroke="var(--econ-svg-muted)"
            stroke-dasharray="3 3"
          />
          <line
            :x1="adX(baseline.output)"
            :y1="adY(BASE_PRICE_LEVEL)"
            :x2="adX(baseline.output)"
            :y2="adPlot.bottom"
            stroke="var(--econ-svg-muted)"
            stroke-dasharray="3 3"
          />
          <circle :cx="adX(baseline.output)" :cy="adY(BASE_PRICE_LEVEL)" r="4.5" fill="var(--econ-svg-muted)" />
          <text :x="adPlot.left - 6" :y="adY(BASE_PRICE_LEVEL) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">100</text>
          <text :x="adX(baseline.output)" :y="adPlot.bottom + 15" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)">2000</text>

          <!-- Current Point -->
          <g v-if="current.output !== baseline.output || effectiveP !== BASE_PRICE_LEVEL">
            <line
              :x1="adPlot.left"
              :y1="adY(effectiveP)"
              :x2="adX(current.output)"
              :y2="adY(effectiveP)"
              stroke="#059669"
              stroke-width="1.5"
              stroke-dasharray="3 3"
            />
            <line
              :x1="adX(current.output)"
              :y1="adY(effectiveP)"
              :x2="adX(current.output)"
              :y2="adPlot.bottom"
              stroke="#059669"
              stroke-width="1.5"
              stroke-dasharray="3 3"
            />
            <circle
              :cx="adX(current.output)"
              :cy="adY(effectiveP)"
              r="5.5"
              fill="#059669"
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="1.8"
            />
            <text
              v-if="effectiveP !== BASE_PRICE_LEVEL"
              :x="adPlot.left - 6"
              :y="adY(effectiveP) + 4"
              text-anchor="end"
              font-size="11"
              font-weight="700"
              fill="var(--econ-svg-emerald-text)"
            >
              {{ effectiveP }}
            </text>
            <text
              :x="adX(current.output)"
              :y="adPlot.bottom + 15"
              text-anchor="middle"
              font-size="11"
              font-weight="700"
              fill="var(--econ-svg-emerald-text)"
            >
              {{ current.output }}
            </text>
          </g>
        </svg>
      </div>
    </div>

    <!-- Step-by-step causal chain -->
    <div class="mt-4">
      <UAlert
        v-if="mode === 'price'"
        color="primary"
        variant="soft"
        icon="i-lucide-git-commit-horizontal"
        title="四步驟利率效果（解釋為何 AD 曲線負斜率）"
        :description="priceLevel > 100
          ? `1. 物價由 100 漲至 ${priceLevel} → 2. 日常交易需要更多現金，MD 右移 → 3. 貨幣供給固定下，利率由 5% 升至 ${current.moneyMarket.equilibriumRate}% → 4. 房貸與企業貸款變貴，總需求量沿 AD 線由 $2000B 縮減至 $${current.output}B。`
          : priceLevel < 100
            ? `1. 物價由 100 跌至 ${priceLevel} → 2. 交易所需現金減少，MD 左移 → 3. 利率由 5% 降至 ${current.moneyMarket.equilibriumRate}% → 4. 借貸成本下降刺激投資，總需求量沿 AD 線由 $2000B 擴張至 $${current.output}B。`
            : '拖曳上方物價水準滑桿，觀察物價如何透過貨幣市場利率傳導至總合需求量。'"
      />
      <UAlert
        v-else
        color="success"
        variant="soft"
        icon="i-lucide-sparkles"
        title="貨幣政策傳導機制（整條 AD 曲線平移）"
        :description="moneySupply > 1000
          ? `1. 央行買債注入資金，MS 右移至 $${moneySupply}B → 2. 在固定物價 P=100 下，利率由 5% 降至 ${current.moneyMarket.equilibriumRate}% → 3. 投資與住宅需求升溫，每個物價水準下的需求量都增加，整條 AD 曲線向右平移 +$${current.adCurveShift}B！`
          : moneySupply < 1000
            ? `1. 央行賣債回收資金，MS 左移至 $${moneySupply}B → 2. 利率由 5% 升至 ${current.moneyMarket.equilibriumRate}% → 3. 借貸成本升高壓抑投資，整條 AD 曲線向左平移 -$${Math.abs(current.adCurveShift)}B！`
            : '拖曳上方貨幣供給滑桿，或點擊公開市場買債／賣債按鈕，觀察 AD 曲線平移。'"
      />
    </div>
  </section>
</template>
