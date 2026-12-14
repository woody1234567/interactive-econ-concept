<script setup lang="ts">
import {
  DEFAULT_TAX_MARKET,
  calculateTaxWelfare,
  formatCh08Currency
} from '~/utils/ch08Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const tax = ref(18)
const highlightMode = ref<'all' | 'cs' | 'ps' | 'rev' | 'dwl'>('all')

const welfare = computed(() => calculateTaxWelfare(DEFAULT_TAX_MARKET, tax.value))

watch(tax, () => emit('complete'))

function selectHighlight(mode: 'all' | 'cs' | 'ps' | 'rev' | 'dwl') {
  highlightMode.value = mode
  emit('complete')
}

function resetLab() {
  tax.value = 18
  highlightMode.value = 'all'
}

// SVG Coordinate System: viewBox 0 0 420 280
const pad = { left: 52, right: 24, top: 24, bottom: 42 }
const plotW = 420 - pad.left - pad.right
const plotH = 280 - pad.top - pad.bottom
const maxQ = 100
const maxP = 105

function sx(q: number) {
  return pad.left + (Math.max(0, Math.min(maxQ, q)) / maxQ) * plotW
}

function sy(p: number) {
  return pad.top + (1 - Math.max(0, Math.min(maxP, p)) / maxP) * plotH
}

const p0 = computed(() => welfare.value.noTaxPrice)
const q0 = computed(() => welfare.value.noTaxQuantity)
const pb = computed(() => welfare.value.buyerPrice)
const ps = computed(() => welfare.value.sellerPrice)
const q1 = computed(() => welfare.value.taxQuantity)

const areaAPoints = computed(() =>
  `${sx(0)},${sy(DEFAULT_TAX_MARKET.demandIntercept)} ${sx(q1.value)},${sy(pb.value)} ${sx(0)},${sy(pb.value)}`
)

const areaBPoints = computed(() =>
  `${sx(0)},${sy(pb.value)} ${sx(q1.value)},${sy(pb.value)} ${sx(q1.value)},${sy(p0.value)} ${sx(0)},${sy(p0.value)}`
)

const areaCPoints = computed(() =>
  `${sx(q1.value)},${sy(pb.value)} ${sx(q0.value)},${sy(p0.value)} ${sx(q1.value)},${sy(p0.value)}`
)

const areaDPoints = computed(() =>
  `${sx(0)},${sy(p0.value)} ${sx(q1.value)},${sy(p0.value)} ${sx(q1.value)},${sy(ps.value)} ${sx(0)},${sy(ps.value)}`
)

const areaEPoints = computed(() =>
  `${sx(q1.value)},${sy(p0.value)} ${sx(q0.value)},${sy(p0.value)} ${sx(q1.value)},${sy(ps.value)}`
)

const areaFPoints = computed(() =>
  `${sx(0)},${sy(ps.value)} ${sx(q1.value)},${sy(ps.value)} ${sx(0)},${sy(DEFAULT_TAX_MARKET.supplyIntercept)}`
)

function areaOpacity(group: 'cs' | 'ps' | 'rev' | 'dwl') {
  if (highlightMode.value === 'all') return 0.72
  return highlightMode.value === group ? 0.9 : 0.14
}

const highlightButtons: Array<{
  key: 'all' | 'cs' | 'ps' | 'rev' | 'dwl'
  label: string
  color: 'neutral' | 'primary' | 'warning' | 'success' | 'error'
}> = [
  { key: 'all', label: '全部顯示', color: 'neutral' },
  { key: 'cs', label: '消費者剩餘 (A)', color: 'primary' },
  { key: 'ps', label: '生產者剩餘 (F)', color: 'warning' },
  { key: 'rev', label: '政府稅收 (B+D)', color: 'success' },
  { key: 'dwl', label: '無謂損失 (C+E)', color: 'error' }
]
</script>

<template>
  <section
    id="sec-tax-wedge-welfare"
    class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">核心概念 · 租稅楔子與福利分析</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          租稅楔子與福利面積拆解（The Deadweight Loss of Taxation）
        </h2>
        <p class="mt-1 text-sm text-slate-600 dark:text-stone-400">
          政府向市場課徵一筆從量稅時，買方付得更貴、賣方賺得更少，但「社會整體的損失」為什麼會大於政府收到的稅收？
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
    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 文明社會的代價有多高？
      </div>
      美國大法官霍姆斯（Oliver Wendell Holmes, Jr.）曾留下名言：「稅收是我們為文明社會付出的代價。」政府需要稅收來興建道路、維護治安與投資教育，但課稅從來不是「把錢從民眾口袋直接搬進國庫」這麼簡單。假設市政府對一杯原本均衡價 $50 的精品咖啡課徵每杯 $18 的從量稅——無論名義上向買家還是咖啡店徵收，都會在買方支付價（$P_B$）與賣方實得價（$P_S$）之間打入一道<strong>租稅楔子（Tax Wedge）</strong>，讓市場交易量縮水。我們可以用消費者剩餘、生產者剩餘與政府稅收，精確算出這道楔子讓社會多付出了多少隱形成本。
    </div>

    <!-- Interactive Lab Split -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Left: SVG Diagram -->
      <div class="lg:col-span-7 min-w-0 space-y-3">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">市場福利面積動態圖（A～F 區）</span>
            <div class="flex flex-wrap gap-1.5">
              <UButton
                v-for="btn in highlightButtons"
                :key="btn.key"
                size="xs"
                :color="btn.color"
                :variant="highlightMode === btn.key ? 'solid' : 'soft'"
                @click="selectHighlight(btn.key)"
              >
                {{ btn.label }}
              </UButton>
            </div>
          </div>

          <svg
            viewBox="0 0 420 280"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="租稅楔子與市場福利面積圖"
          >
            <!-- Grid lines -->
            <line
              v-for="p in [20, 40, 60, 80, 100]"
              :key="'gp-' + p"
              :x1="pad.left"
              :y1="sy(p)"
              :x2="420 - pad.right"
              :y2="sy(p)"
              stroke="var(--econ-svg-grid)"
              stroke-dasharray="3 3"
              stroke-width="1"
            />

            <!-- Shaded Welfare Areas -->
            <polygon :points="areaAPoints" fill="#818cf8" :fill-opacity="areaOpacity('cs')" />
            <polygon :points="areaBPoints" fill="#34d399" :fill-opacity="areaOpacity('rev')" />
            <polygon :points="areaDPoints" fill="#10b981" :fill-opacity="areaOpacity('rev')" />
            <polygon :points="areaCPoints" fill="#fb7185" :fill-opacity="areaOpacity('dwl')" />
            <polygon :points="areaEPoints" fill="#f43f5e" :fill-opacity="areaOpacity('dwl')" />
            <polygon :points="areaFPoints" fill="#fbbf24" :fill-opacity="areaOpacity('ps')" />

            <!-- Axes -->
            <line :x1="pad.left" :y1="pad.top" :x2="pad.left" :y2="280 - pad.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line :x1="pad.left" :y1="280 - pad.bottom" :x2="420 - pad.right" :y2="280 - pad.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

            <!-- Demand & Supply Curves -->
            <line
              :x1="sx(0)"
              :y1="sy(DEFAULT_TAX_MARKET.demandIntercept)"
              :x2="sx(100)"
              :y2="sy(0)"
              stroke="#4f46e5"
              stroke-width="2.5"
            />
            <line
              :x1="sx(0)"
              :y1="sy(DEFAULT_TAX_MARKET.supplyIntercept)"
              :x2="sx(100)"
              :y2="sy(DEFAULT_TAX_MARKET.supplyIntercept + DEFAULT_TAX_MARKET.supplySlope * 100)"
              stroke="#d97706"
              stroke-width="2.5"
            />

            <!-- Curve Labels -->
            <text :x="sx(86)" :y="sy(19)" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">需求 D</text>
            <text :x="sx(83)" :y="sy(84)" class="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">供給 S</text>

            <!-- Dashed Guides for No-Tax Equilibrium -->
            <line
              :x1="pad.left"
              :y1="sy(p0)"
              :x2="sx(q0)"
              :y2="sy(p0)"
              stroke="var(--econ-svg-muted-slate)"
              stroke-dasharray="4 3"
              stroke-width="1.2"
            />
            <line
              :x1="sx(q0)"
              :y1="sy(p0)"
              :x2="sx(q0)"
              :y2="280 - pad.bottom"
              stroke="var(--econ-svg-muted-slate)"
              stroke-dasharray="4 3"
              stroke-width="1.2"
            />

            <!-- Tax Wedge & Guides when tax > 0 -->
            <g v-if="tax > 0 && q1 > 0">
              <line :x1="pad.left" :y1="sy(pb)" :x2="sx(q1)" :y2="sy(pb)" stroke="#4f46e5" stroke-dasharray="3 3" stroke-width="1.2" />
              <line :x1="pad.left" :y1="sy(ps)" :x2="sx(q1)" :y2="sy(ps)" stroke="#d97706" stroke-dasharray="3 3" stroke-width="1.2" />
              <line :x1="sx(q1)" :y1="sy(pb)" :x2="sx(q1)" :y2="280 - pad.bottom" stroke="var(--econ-svg-axis)" stroke-dasharray="3 3" stroke-width="1.2" />

              <!-- Tax Wedge Bold Segment -->
              <line :x1="sx(q1)" :y1="sy(pb)" :x2="sx(q1)" :y2="sy(ps)" stroke="var(--econ-svg-axis)" stroke-width="3" />
              <circle :cx="sx(q1)" :cy="sy(pb)" r="4" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
              <circle :cx="sx(q1)" :cy="sy(ps)" r="4" fill="#d97706" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            </g>

            <!-- Equilibrium Dot -->
            <circle :cx="sx(q0)" :cy="sy(p0)" r="4.5" fill="var(--econ-svg-text)" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />

            <!-- Area Letter Labels -->
            <text v-if="q1 > 10" :x="sx(q1 * 0.28)" :y="sy(pb + (100 - pb) * 0.35)" class="fill-indigo-950 dark:fill-indigo-100 text-[12px] font-bold">A</text>
            <text v-if="tax >= 8 && q1 > 10" :x="sx(q1 * 0.45)" :y="sy((pb + p0) / 2) + 4" class="fill-emerald-950 dark:fill-emerald-100 text-[12px] font-bold">B</text>
            <text v-if="tax >= 8 && q1 > 10" :x="sx(q1 * 0.45)" :y="sy((p0 + ps) / 2) + 4" class="fill-emerald-950 dark:fill-emerald-100 text-[12px] font-bold">D</text>
            <text v-if="tax >= 14 && q0 - q1 > 4" :x="sx(q1 + (q0 - q1) * 0.25)" :y="sy(p0 + (pb - p0) * 0.32) + 3" class="fill-rose-950 dark:fill-rose-100 text-[11px] font-bold">C</text>
            <text v-if="tax >= 14 && q0 - q1 > 4" :x="sx(q1 + (q0 - q1) * 0.25)" :y="sy(p0 - (p0 - ps) * 0.32) + 4" class="fill-rose-950 dark:fill-rose-100 text-[11px] font-bold">E</text>
            <text v-if="q1 > 10" :x="sx(q1 * 0.28)" :y="sy(10 + (ps - 10) * 0.55) + 4" class="fill-amber-950 dark:fill-amber-100 text-[12px] font-bold">F</text>

            <!-- Y-Axis Price Labels -->
            <text :x="pad.left - 6" :y="sy(p0) + 4" text-anchor="end" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-semibold">P₁={{ p0 }}</text>
            <text v-if="tax > 0 && q1 > 0" :x="pad.left - 6" :y="sy(pb) + 4" text-anchor="end" class="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-bold">P_B={{ pb }}</text>
            <text v-if="tax > 0 && q1 > 0" :x="pad.left - 6" :y="sy(ps) + 4" text-anchor="end" class="fill-amber-700 dark:fill-amber-300 text-[10px] font-bold">P_S={{ ps }}</text>

            <!-- X-Axis Quantity Labels -->
            <text :x="sx(q0)" :y="280 - pad.bottom + 15" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-semibold">Q₁={{ q0 }}</text>
            <text v-if="tax > 0" :x="sx(q1)" :y="280 - pad.bottom + 15" text-anchor="middle" class="fill-slate-900 dark:fill-stone-100 text-[10px] font-bold">Q₂={{ q1 }}</text>

            <!-- Axis Titles -->
            <text :x="pad.left - 8" :y="pad.top - 8" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-semibold">價格 ($)</text>
            <text :x="420 - pad.right" :y="280 - 8" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-semibold">數量 (單位)</text>
          </svg>
        </div>

        <!-- Tax Slider Control -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <label class="text-sm font-semibold text-slate-800 dark:text-stone-200">
              每單位稅額（Size of Tax, T）
            </label>
            <UBadge color="primary" variant="solid" size="md">
              ${{ tax }} / 單位
            </UBadge>
          </div>
          <USlider v-model="tax" :min="0" :max="72" :step="1.8" color="primary" />
          <div class="flex flex-wrap gap-2 pt-1">
            <UButton size="xs" variant="soft" color="neutral" @click="tax = 0">無課稅 ($0)</UButton>
            <UButton size="xs" variant="soft" color="primary" @click="tax = 18">標準示範 ($18)</UButton>
            <UButton size="xs" variant="soft" color="warning" @click="tax = 36">中度稅負 ($36)</UButton>
            <UButton size="xs" variant="soft" color="error" @click="tax = 54">高額稅負 ($54)</UButton>
          </div>
        </div>
      </div>

      <!-- Right: Welfare Accounting Table & Key Takeaways -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/35 p-3">
            <div class="text-xs text-emerald-700 dark:text-emerald-300 font-medium">政府稅收 (B + D)</div>
            <div class="text-lg font-bold text-emerald-900 dark:text-emerald-200 mt-0.5">{{ formatCh08Currency(welfare.taxRevenue) }}</div>
            <div class="text-[11px] text-emerald-700/80 dark:text-emerald-300/80">T × Q₂ = ${{ tax }} × {{ q1 }}</div>
          </div>
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/35 p-3">
            <div class="text-xs text-rose-700 dark:text-rose-300 font-medium">無謂損失 (C + E)</div>
            <div class="text-lg font-bold text-rose-900 dark:text-rose-200 mt-0.5">{{ formatCh08Currency(welfare.deadweightLoss) }}</div>
            <div class="text-[11px] text-rose-700/80 dark:text-rose-300/80">交易量萎縮 {{ welfare.quantityReduction }} 單位</div>
          </div>
        </div>

        <!-- Welfare Comparison Table -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 overflow-hidden">
          <div class="bg-stone-100 dark:bg-stone-800 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-stone-300">
            課稅前後福利總帳表
          </div>
          <div class="w-full overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-stone-50 dark:bg-stone-800/60 border-b border-stone-200 dark:border-stone-800 text-slate-600 dark:text-stone-400">
                <tr>
                  <th class="px-3 py-2 font-semibold">項目</th>
                  <th class="px-2.5 py-2 font-semibold text-right">無課稅</th>
                  <th class="px-2.5 py-2 font-semibold text-right">課稅後</th>
                  <th class="px-3 py-2 font-semibold text-right">變動</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100 dark:divide-stone-800 text-slate-700 dark:text-stone-300">
                <tr>
                  <td class="px-3 py-2 font-medium text-indigo-700 dark:text-indigo-300">消費者剩餘</td>
                  <td class="px-2.5 py-2 text-right font-mono">{{ formatCh08Currency(welfare.csWithoutTax) }}</td>
                  <td class="px-2.5 py-2 text-right font-mono">{{ formatCh08Currency(welfare.csWithTax) }}</td>
                  <td class="px-3 py-2 text-right font-mono text-rose-600 dark:text-rose-400">
                    {{ formatCh08Currency(welfare.csChange) }}
                  </td>
                </tr>
                <tr>
                  <td class="px-3 py-2 font-medium text-amber-700 dark:text-amber-300">生產者剩餘</td>
                  <td class="px-2.5 py-2 text-right font-mono">{{ formatCh08Currency(welfare.psWithoutTax) }}</td>
                  <td class="px-2.5 py-2 text-right font-mono">{{ formatCh08Currency(welfare.psWithTax) }}</td>
                  <td class="px-3 py-2 text-right font-mono text-rose-600 dark:text-rose-400">
                    {{ formatCh08Currency(welfare.psChange) }}
                  </td>
                </tr>
                <tr>
                  <td class="px-3 py-2 font-medium text-emerald-700 dark:text-emerald-300">政府稅收</td>
                  <td class="px-2.5 py-2 text-right font-mono">$0</td>
                  <td class="px-2.5 py-2 text-right font-mono">{{ formatCh08Currency(welfare.taxRevenue) }}</td>
                  <td class="px-3 py-2 text-right font-mono text-emerald-700 dark:text-emerald-300">
                    +{{ formatCh08Currency(welfare.taxRevenue) }}
                  </td>
                </tr>
                <tr class="bg-stone-50/80 dark:bg-stone-800/70 font-bold">
                  <td class="px-3 py-2.5 text-slate-900 dark:text-stone-100">社會總剩餘</td>
                  <td class="px-2.5 py-2.5 text-right font-mono">{{ formatCh08Currency(welfare.tsWithoutTax) }}</td>
                  <td class="px-2.5 py-2.5 text-right font-mono">{{ formatCh08Currency(welfare.tsWithTax) }}</td>
                  <td class="px-3 py-2.5 text-right font-mono text-rose-700 dark:text-rose-300">
                    {{ formatCh08Currency(welfare.tsChange) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <UAlert
          color="error"
          variant="soft"
          icon="i-lucide-triangle-alert"
          title="關鍵結論：買賣雙方的損失 > 政府收到的稅金"
          :description="`買家損失 ${formatCh08Currency(-welfare.csChange)}（B+C）、賣家損失 ${formatCh08Currency(-welfare.psChange)}（D+E），合計失去 ${formatCh08Currency(-(welfare.csChange + welfare.psChange))}；但政府只收到 ${formatCh08Currency(welfare.taxRevenue)}（B+D）。憑空消失的 ${formatCh08Currency(welfare.deadweightLoss)}（C+E）就是課稅的無謂損失（Deadweight Loss）。`"
        />
      </div>
    </div>
  </section>
</template>
