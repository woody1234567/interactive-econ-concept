<script setup lang="ts">
import {
  LAFFER_MARKET,
  calculateRevenueMaximizingTax,
  calculateTaxWelfare,
  formatCh08Currency,
  generateLafferCurvePoints
} from '~/utils/ch08Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const tax = ref(60)
const welfare = computed(() => calculateTaxWelfare(LAFFER_MARKET, tax.value))
const peak = calculateRevenueMaximizingTax(LAFFER_MARKET)
const curvePoints = generateLafferCurvePoints(LAFFER_MARKET, 60)

watch(tax, () => emit('complete'))

function setTax(val: number) {
  tax.value = val
  emit('complete')
}

function resetLab() {
  tax.value = 60
}

// 1. Market SVG (Q: 0..300, P: 0..300)
const mPad = { left: 42, right: 16, top: 18, bottom: 32 }
const mW = 320 - mPad.left - mPad.right
const mH = 210 - mPad.top - mPad.bottom

function mx(q: number) {
  return mPad.left + (Math.max(0, Math.min(300, q)) / 300) * mW
}

function my(p: number) {
  return mPad.top + (1 - Math.max(0, Math.min(300, p)) / 300) * mH
}

const marketRevPoly = computed(() => {
  const w = welfare.value
  return `${mx(0)},${my(w.buyerPrice)} ${mx(w.taxQuantity)},${my(w.buyerPrice)} ${mx(w.taxQuantity)},${my(w.sellerPrice)} ${mx(0)},${my(w.sellerPrice)}`
})

const marketDwlPoly = computed(() => {
  const w = welfare.value
  return `${mx(w.taxQuantity)},${my(w.buyerPrice)} ${mx(w.noTaxQuantity)},${my(w.noTaxPrice)} ${mx(w.taxQuantity)},${my(w.sellerPrice)}`
})

// 2. DWL Curve SVG (T: 0..300, DWL: 0..30000)
const cPad = { left: 48, right: 16, top: 18, bottom: 32 }
const cW = 300 - cPad.left - cPad.right
const cH = 190 - cPad.top - cPad.bottom

function cx(t: number) {
  return cPad.left + (Math.max(0, Math.min(300, t)) / 300) * cW
}

function cyDwl(dwl: number) {
  return cPad.top + (1 - Math.max(0, Math.min(30000, dwl)) / 30000) * cH
}

function cyRev(rev: number) {
  return cPad.top + (1 - Math.max(0, Math.min(16500, rev)) / 16500) * cH
}

const dwlPolyline = computed(() =>
  curvePoints.map(pt => `${cx(pt.tax).toFixed(1)},${cyDwl(pt.deadweightLoss).toFixed(1)}`).join(' ')
)

const lafferPolyline = computed(() =>
  curvePoints.map(pt => `${cx(pt.tax).toFixed(1)},${cyRev(pt.taxRevenue).toFixed(1)}`).join(' ')
)

const isWrongSide = computed(() => tax.value > peak.optimalTax)
const baselineDwl = calculateTaxWelfare(LAFFER_MARKET, 30).deadweightLoss
const dwlMultiple = computed(() =>
  baselineDwl > 0 ? (welfare.value.deadweightLoss / baselineDwl).toFixed(1) : '0.0'
)
</script>

<template>
  <section
    id="sec-laffer-curve"
    class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 mb-1">
          <UBadge color="success" variant="subtle" size="sm">進階動態 · 平方法則與拉弗曲線</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          稅率越高，稅收越多嗎？平方法則與拉弗曲線（Deadweight Loss &amp; the Laffer Curve）
        </h2>
        <p class="mt-1 text-sm text-slate-600 dark:text-stone-400">
          把稅額調高為原本的 2 倍，無謂損失會變成幾倍？政府稅收又會在哪個臨界點開始「越加稅、收越少」？
        </p>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start shrink-0"
        @click="resetLab"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 餐巾紙上的靈感與「拍完四部片就停工」
      </div>
      1974 年，經濟學家 Arthur Laffer 在華盛頓一家餐廳的餐巾紙上畫出一條倒 U 形曲線，提出驚人觀點：當稅率高到極端時，減稅反而可能讓政府稅收增加。這條<strong>拉弗曲線（Laffer Curve）</strong>深深打動了美國總統雷根（Ronald Reagan）——雷根年輕時在好萊塢拍電影，二戰期間最高邊際所得稅率曾高達 90%，「我們只要拍完四部片就衝上最高稅率級距，於是大家索性停工去鄉下度假！」高稅率逼退了市場活動，讓稅基大幅萎縮，這也是<strong>供給面經濟學（Supply-Side Economics）</strong>的核心洞見。
    </div>

    <!-- Tax Slider & Quadratic Presets -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-sm font-semibold text-slate-800 dark:text-stone-200">
          調整每單位稅額 T（模型：Qˢ = 2P，Qᴰ = 300 − P）
        </span>
        <div class="flex items-center gap-2">
          <UBadge :color="isWrongSide ? 'error' : 'primary'" variant="solid" size="md">
            稅額 T = ${{ tax }}
          </UBadge>
          <UBadge color="neutral" variant="soft" size="sm">
            相對 T=$30 的 DWL：{{ dwlMultiple }}×
          </UBadge>
        </div>
      </div>

      <USlider v-model="tax" :min="0" :max="300" :step="5" color="primary" />

      <div class="flex flex-wrap gap-2">
        <UButton size="xs" variant="soft" color="neutral" @click="setTax(30)">1× 基準稅 ($30)</UButton>
        <UButton size="xs" variant="soft" color="primary" @click="setTax(60)">2× 雙倍稅 ($60 → DWL 4×)</UButton>
        <UButton size="xs" variant="soft" color="warning" @click="setTax(90)">3× 三倍稅 ($90 → DWL 9×)</UButton>
        <UButton size="xs" variant="soft" color="success" @click="setTax(150)">稅收峰值 ($150)</UButton>
        <UButton size="xs" variant="soft" color="error" @click="setTax(200)">過高稅率 ($200 · 拉弗右側)</UButton>
      </div>
    </div>

    <!-- 3 Synchronized SVG Charts -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <!-- Chart 1: Market Wedge -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 space-y-1.5">
        <div class="text-xs font-bold text-slate-800 dark:text-stone-200">1. 市場供需與稅收／無謂損失面積</div>
        <svg viewBox="0 0 320 210" class="w-full h-auto max-w-full select-none" role="img" aria-label="市場供需與稅收無謂損失圖">
          <polygon :points="marketRevPoly" fill="#34d399" fill-opacity="0.4" />
          <polygon :points="marketDwlPoly" fill="#f43f5e" fill-opacity="0.55" />

          <line :x1="mPad.left" :y1="mPad.top" :x2="mPad.left" :y2="210 - mPad.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.4" />
          <line :x1="mPad.left" :y1="210 - mPad.bottom" :x2="320 - mPad.right" :y2="210 - mPad.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.4" />

          <!-- Demand P = 300 - Q -->
          <line :x1="mx(0)" :y1="my(300)" :x2="mx(300)" :y2="my(0)" stroke="#4f46e5" stroke-width="2.2" />
          <!-- Supply P = 0.5Q -->
          <line :x1="mx(0)" :y1="my(0)" :x2="mx(300)" :y2="my(150)" stroke="#d97706" stroke-width="2.2" />

          <line
            v-if="tax > 0 && welfare.taxQuantity > 0"
            :x1="mx(welfare.taxQuantity)"
            :y1="my(welfare.buyerPrice)"
            :x2="mx(welfare.taxQuantity)"
            :y2="my(welfare.sellerPrice)"
            stroke="var(--econ-svg-axis)"
            stroke-width="2.5"
          />
          <circle :cx="mx(200)" :cy="my(100)" r="3.5" fill="var(--econ-svg-text)" />

          <text :x="mx(welfare.taxQuantity)" :y="210 - mPad.bottom + 14" text-anchor="middle" class="fill-slate-800 dark:fill-stone-200 text-[10px] font-bold">
            Q={{ welfare.taxQuantity }}
          </text>
          <text :x="mPad.left - 5" :y="mPad.top - 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px]">P</text>
          <text :x="320 - mPad.right" :y="210 - 6" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px]">Q</text>
        </svg>
        <div class="text-[11px] text-slate-600 dark:text-stone-400">
          交易量 Q₂ = <strong>{{ welfare.taxQuantity }}</strong>（原均衡 200）
        </div>
      </div>

      <!-- Chart 2: Quadratic DWL Curve -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 space-y-1.5">
        <div class="text-xs font-bold text-rose-800 dark:text-rose-300">2. 無謂損失曲線（隨稅額平方急升）</div>
        <svg viewBox="0 0 300 190" class="w-full h-auto max-w-full select-none" role="img" aria-label="無謂損失平方曲線">
          <line :x1="cPad.left" :y1="cPad.top" :x2="cPad.left" :y2="190 - cPad.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.4" />
          <line :x1="cPad.left" :y1="190 - cPad.bottom" :x2="300 - cPad.right" :y2="190 - cPad.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.4" />

          <polyline :points="dwlPolyline" fill="none" stroke="#e11d48" stroke-width="2.5" />
          <line :x1="cx(tax)" :y1="cyDwl(welfare.deadweightLoss)" :x2="cx(tax)" :y2="190 - cPad.bottom" stroke="#e11d48" stroke-dasharray="3 3" />
          <circle :cx="cx(tax)" :cy="cyDwl(welfare.deadweightLoss)" r="4.5" fill="#e11d48" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />

          <text :x="cPad.left - 4" :y="cPad.top + 4" text-anchor="end" class="fill-rose-700 dark:fill-rose-300 text-[10px] font-semibold">30k</text>
          <text :x="cPad.left - 4" :y="cyDwl(15000) + 3" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px]">15k</text>
          <text :x="cx(tax)" :y="190 - cPad.bottom + 14" text-anchor="middle" class="fill-rose-700 dark:fill-rose-300 text-[10px] font-bold">T={{ tax }}</text>
          <text :x="300 - cPad.right" :y="190 - 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px]">稅額 T</text>
        </svg>
        <div class="text-[11px] text-rose-700 dark:text-rose-300">
          DWL = <strong>{{ formatCh08Currency(welfare.deadweightLoss) }}</strong>（公式：T² / 3）
        </div>
      </div>

      <!-- Chart 3: Laffer Curve -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 space-y-1.5">
        <div class="text-xs font-bold text-emerald-800 dark:text-emerald-300">3. 拉弗曲線（稅收先升後降）</div>
        <svg viewBox="0 0 300 190" class="w-full h-auto max-w-full select-none" role="img" aria-label="拉弗曲線圖">
          <!-- Wrong side shaded region -->
          <rect
            :x="cx(peak.optimalTax)"
            :y="cPad.top"
            :width="cx(300) - cx(peak.optimalTax)"
            :height="cH"
            fill="var(--econ-svg-area-rose)"
            fill-opacity="0.35"
          />

          <line :x1="cPad.left" :y1="cPad.top" :x2="cPad.left" :y2="190 - cPad.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.4" />
          <line :x1="cPad.left" :y1="190 - cPad.bottom" :x2="300 - cPad.right" :y2="190 - cPad.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.4" />

          <polyline :points="lafferPolyline" fill="none" stroke="#059669" stroke-width="2.5" />

          <!-- Peak marker -->
          <line :x1="cx(peak.optimalTax)" :y1="cyRev(peak.maxRevenue)" :x2="cx(peak.optimalTax)" :y2="190 - cPad.bottom" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="3 3" />
          <circle :cx="cx(peak.optimalTax)" :cy="cyRev(peak.maxRevenue)" r="3.5" fill="#059669" />

          <!-- Current T marker -->
          <circle :cx="cx(tax)" :cy="cyRev(welfare.taxRevenue)" r="4.5" :fill="isWrongSide ? '#e11d48' : '#059669'" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />

          <text :x="cPad.left - 4" :y="cyRev(15000) + 3" text-anchor="end" class="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-semibold">15k</text>
          <text :x="cx(peak.optimalTax)" :y="cPad.top + 10" text-anchor="middle" class="fill-emerald-800 dark:fill-emerald-300 text-[10px] font-bold">峰值 T*=150</text>
          <text :x="cx(230)" :y="cPad.top + 24" text-anchor="middle" class="fill-rose-700 dark:fill-rose-300 text-[9px] font-semibold">降稅增收區</text>
          <text :x="cx(tax)" :y="190 - cPad.bottom + 14" text-anchor="middle" class="fill-slate-800 dark:fill-stone-200 text-[10px] font-bold">T={{ tax }}</text>
        </svg>
        <div class="text-[11px] text-emerald-700 dark:text-emerald-300">
          政府稅收 = <strong>{{ formatCh08Currency(welfare.taxRevenue) }}</strong>（峰值 $15,000）
        </div>
      </div>
    </div>

    <!-- Dynamic Policy Insight -->
    <UAlert
      v-if="isWrongSide"
      color="error"
      variant="soft"
      icon="i-lucide-trending-down"
      title="警告：你正處於拉弗曲線的右側（降稅反而增收區）！"
      :description="`目前稅額 $${tax} 超過稅收峰值 $150，政府只收到 ${formatCh08Currency(welfare.taxRevenue)}，卻製造了高達 ${formatCh08Currency(welfare.deadweightLoss)} 的無謂損失。只要把稅額降回 $${300 - tax}，就能拿到完全一樣的稅收，同時大幅縮小無謂損失！`"
    />
    <UAlert
      v-else
      color="success"
      variant="soft"
      icon="i-lucide-sparkles"
      title="平方法則與歷史啟示"
      description="因為無謂損失是三角形面積（½ × 稅額 × 數量萎縮量），底與高皆與稅額成正比，所以稅額變 2 倍、無謂損失變 4 倍；稅額變 3 倍、無謂損失變 9 倍。歷史上例如 1980 年代初期瑞典的邊際勞動稅率曾高達約 80%，研究指出降稅確實有助擴大稅基；但對一般稅率適中的國家而言，減稅是否真能增加總稅收，仍高度取決於市場行為彈性。"
    />
  </section>
</template>
