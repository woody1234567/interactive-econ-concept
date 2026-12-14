<script setup lang="ts">
import { AlertTriangle, LineChart, RotateCcw } from 'lucide-vue-next'
import {
  EMMA_INCOME_LEVELS,
  type EmmaIncomeLevel,
  calculateSlope,
  emmaNovelsDemanded,
  formatNumber
} from '~/utils/ch02Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// 1. Emma's Demand Curve for Novels (Table A-1, Figures A-3, A-4, A-5)
const selectedIncome = ref<EmmaIncomeLevel>(30000)
const novelPrice = ref(8)
const showAllCurves = ref(true)

// Two selectable points on D1 ($30,000 income) for Figure A-5 Slope Calculator
const slopePrice1 = ref(6) // (21, $6)
const slopePrice2 = ref(8) // (13, $8)

const currentQty = computed(() => emmaNovelsDemanded(novelPrice.value, selectedIncome.value))

const point1 = computed(() => ({
  x: emmaNovelsDemanded(slopePrice1.value, 30000),
  y: slopePrice1.value
}))

const point2 = computed(() => ({
  x: emmaNovelsDemanded(slopePrice2.value, 30000),
  y: slopePrice2.value
}))

const calculatedSlope = computed(() => calculateSlope(point1.value, point2.value))

// SVG coordinates (viewBox 0 0 400 270)
const X0 = 52
const Y0 = 230
const PLOT_W = 320
const PLOT_H = 195

function toSvgX(qty: number): number {
  return X0 + (qty / 30) * PLOT_W
}

function toSvgY(price: number): number {
  return Y0 - (price / 11) * PLOT_H
}

function curveEndpoints(income: EmmaIncomeLevel) {
  const qHighP = emmaNovelsDemanded(10, income)
  const qLowP = emmaNovelsDemanded(5, income)
  return {
    x1: toSvgX(qHighP),
    y1: toSvgY(10),
    x2: toSvgX(qLowP),
    y2: toSvgY(5)
  }
}

function resetDemandDefaults() {
  selectedIncome.value = 30000
  novelPrice.value = 8
  slopePrice1.value = 6
  slopePrice2.value = 8
  showAllCurves.value = true
}

// 2. Cause & Effect Traps (Figures A-6 & A-7, pp. 43-45)
const activeTrap = ref<'omitted' | 'reverse' | 'minivan'>('omitted')
const traps = [
  {
    id: 'omitted' as const,
    badge: '遺漏變數 (Omitted Variable)',
    title: '家中打火機數量越多，罹癌風險越高？',
    xAxis: '家中打火機數量',
    yAxis: '罹患癌症風險',
    fallacy: '「老大哥統計局」主張：打火機導致癌症，政府應對打火機課稅並加註警語！',
    truth: '真正的原因是圖表未納入的第三個遺漏變數——「吸菸量」。抽菸的人既買更多打火機，也承受更高的罹癌風險。'
  },
  {
    id: 'reverse' as const,
    badge: '反向因果 (Reverse Causality)',
    title: '警察越多的城市，暴力犯罪率越高？',
    xAxis: '每千人警察數',
    yAxis: '每千人暴力犯罪數',
    fallacy: '「無政府主義協會」主張：警察造成城市暴力增加，應該廢除警察！',
    truth: '圖表本身無法告訴我們因果方向。現實更可能是反向因果：治安越危險的城市，才需要雇用越多警察來維持秩序。'
  },
  {
    id: 'minivan' as const,
    badge: '預期與時間順序陷阱',
    title: '休旅車（Minivan）銷量增加，導致新生兒出生？',
    xAxis: '休旅車購買時間',
    yAxis: '家庭人口增加',
    fallacy: '既然「買休旅車」發生在「嬰兒出生」之前，難道是買休旅車導致人口成長嗎？',
    truth: '人們會根據對「未來的預期」提前改變行為：夫妻是因為預期即將迎接寶寶才提前買休旅車，時間先後並不等同於因果關係！'
  }
]

const currentTrap = computed(() => traps.find((t) => t.id === activeTrap.value) ?? traps[0]!)
</script>

<template>
  <section id="sec-appendix" class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          <LineChart class="h-4 w-4" />
          <span>經濟學圖表基礎 · Graphing Basics</span>
        </div>
        <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
          經濟學圖表基礎：需求曲線移動、斜率計算與因果陷阱
        </h2>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
        @click="resetDemandDefaults"
      >
        <RotateCcw class="h-3.5 w-3.5" />
        重設預設值
      </button>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        情境故事 · 愛讀小說的 Emma：平面圖怎麼同時畫出三個變數？
      </div>
      認識一下愛看小說的讀者 <strong>Emma</strong>：她一年會買幾本小說，同時取決於兩件事——<strong>小說一本賣多少錢</strong>，以及<strong>她今年的年薪是多少</strong>。但一張平面座標圖只有橫軸（購買量）和縱軸（價格），那第三個變數「年薪」要放哪裡？經濟學家的解法是：先固定年薪（例如 $30,000）畫出一條曲線 D1；如果 Emma 加薪到 $40,000，她在每個價格下都買得起更多書，整條曲線就會向右平移到 D2！
    </div>

    <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
      這背後藏著讀懂所有經濟學圖表的黃金法則：<strong>座標軸上的變數（價格）改變 → 沿線移動（Movement along）；不在座標軸上的變數（年所得）改變 → 整條曲線移動（Shift）</strong>。試著操作下方滑桿與按鈕：
    </p>

    <!-- Part 1: Emma's Demand Curve & Slope Calculator -->
    <div class="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-start">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
        <svg viewBox="0 0 400 270" class="w-full h-auto select-none">
          <!-- Grid -->
          <g stroke="var(--econ-svg-grid)" stroke-dasharray="3 3" stroke-width="1">
            <line v-for="p in [2, 4, 6, 8, 10]" :key="`gy-${p}`" :x1="X0" :y1="toSvgY(p)" :x2="X0 + PLOT_W" :y2="toSvgY(p)" />
            <line v-for="q in [5, 10, 15, 20, 25, 30]" :key="`gx-${q}`" :x1="toSvgX(q)" :y1="Y0" :x2="toSvgX(q)" :y2="Y0 - PLOT_H" />
          </g>

          <!-- Axes -->
          <line :x1="X0" :y1="Y0" :x2="X0 + PLOT_W + 8" :y2="Y0" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
          <line :x1="X0" :y1="Y0" :x2="X0" :y2="Y0 - PLOT_H - 10" stroke="var(--econ-svg-axis)" stroke-width="1.8" />

          <text x="12" y="20" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-bold">小說價格 ($)</text>
          <text :x="X0 + PLOT_W" :y="Y0 + 30" text-anchor="end" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-bold">
            小說購買量 (本)
          </text>

          <g class="fill-slate-500 dark:fill-stone-400 text-[9px] font-mono">
            <text v-for="p in [0, 2, 4, 6, 8, 10]" :key="`ty-${p}`" :x="X0 - 6" :y="toSvgY(p) + 3" text-anchor="end">
              ${{ p }}
            </text>
            <text v-for="q in [5, 10, 15, 20, 25, 30]" :key="`tx-${q}`" :x="toSvgX(q)" :y="Y0 + 13" text-anchor="middle">
              {{ q }}
            </text>
          </g>

          <!-- D3 ($20,000) -->
          <line
            v-if="showAllCurves || selectedIncome === 20000"
            :x1="curveEndpoints(20000).x1"
            :y1="curveEndpoints(20000).y1"
            :x2="curveEndpoints(20000).x2"
            :y2="curveEndpoints(20000).y2"
            :stroke="selectedIncome === 20000 ? '#e11d48' : '#fda4af'"
            :stroke-width="selectedIncome === 20000 ? 3 : 2"
          />
          <text
            v-if="showAllCurves || selectedIncome === 20000"
            :x="curveEndpoints(20000).x2 - 4"
            :y="curveEndpoints(20000).y2 + 14"
            class="fill-rose-600 dark:fill-rose-400 text-[9px] font-bold"
          >
            D3 ($20k)
          </text>

          <!-- D1 ($30,000) -->
          <line
            v-if="showAllCurves || selectedIncome === 30000"
            :x1="curveEndpoints(30000).x1"
            :y1="curveEndpoints(30000).y1"
            :x2="curveEndpoints(30000).x2"
            :y2="curveEndpoints(30000).y2"
            :stroke="selectedIncome === 30000 ? '#4f46e5' : '#a5b4fc'"
            :stroke-width="selectedIncome === 30000 ? 3 : 2"
          />
          <text
            v-if="showAllCurves || selectedIncome === 30000"
            :x="curveEndpoints(30000).x2 - 2"
            :y="curveEndpoints(30000).y2 + 14"
            class="fill-indigo-700 dark:fill-indigo-300 text-[9px] font-bold"
          >
            D1 ($30k)
          </text>

          <!-- D2 ($40,000) -->
          <line
            v-if="showAllCurves || selectedIncome === 40000"
            :x1="curveEndpoints(40000).x1"
            :y1="curveEndpoints(40000).y1"
            :x2="curveEndpoints(40000).x2"
            :y2="curveEndpoints(40000).y2"
            :stroke="selectedIncome === 40000 ? '#059669' : '#6ee7b7'"
            :stroke-width="selectedIncome === 40000 ? 3 : 2"
          />
          <text
            v-if="showAllCurves || selectedIncome === 40000"
            :x="curveEndpoints(40000).x2 - 4"
            :y="curveEndpoints(40000).y2 - 6"
            class="fill-emerald-700 dark:fill-emerald-300 text-[9px] font-bold"
          >
            D2 ($40k)
          </text>

          <!-- Slope rise/run triangle on D1 -->
          <g v-if="slopePrice1 !== slopePrice2">
            <line
              :x1="toSvgX(point2.x)"
              :y1="toSvgY(point2.y)"
              :x2="toSvgX(point2.x)"
              :y2="toSvgY(point1.y)"
              stroke="#d97706"
              stroke-width="1.5"
              stroke-dasharray="3 2"
            />
            <line
              :x1="toSvgX(point2.x)"
              :y1="toSvgY(point1.y)"
              :x2="toSvgX(point1.x)"
              :y2="toSvgY(point1.y)"
              stroke="#d97706"
              stroke-width="1.5"
              stroke-dasharray="3 2"
            />
          </g>

          <!-- Active Point (Price, Quantity) -->
          <line
            :x1="toSvgX(currentQty)"
            :y1="toSvgY(novelPrice)"
            :x2="toSvgX(currentQty)"
            :y2="Y0"
            stroke="#6366f1"
            stroke-width="1"
            stroke-dasharray="3 2"
          />
          <line
            :x1="X0"
            :y1="toSvgY(novelPrice)"
            :x2="toSvgX(currentQty)"
            :y2="toSvgY(novelPrice)"
            stroke="#6366f1"
            stroke-width="1"
            stroke-dasharray="3 2"
          />
          <circle
            :cx="toSvgX(currentQty)"
            :cy="toSvgY(novelPrice)"
            r="6"
            fill="#f59e0b"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="2"
          />
          <text
            :x="toSvgX(currentQty) + 8"
            :y="toSvgY(novelPrice) - 6"
            class="fill-slate-900 dark:fill-stone-100 text-[10px] font-bold font-mono"
          >
            ({{ currentQty }}, ${{ novelPrice }})
          </text>
        </svg>
      </div>

      <!-- Controls -->
      <div class="space-y-4">
        <!-- Income Shift (Non-axis variable) -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4">
          <div class="text-xs font-bold text-slate-800 dark:text-stone-200">
            1. 改變年所得（非座標軸變數 → 整條曲線左右移動 Shift）
          </div>
          <div class="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              v-for="inc in EMMA_INCOME_LEVELS"
              :key="inc"
              type="button"
              class="rounded-lg border px-2 py-2 text-xs font-bold transition-all"
              :class="
                selectedIncome === inc
                  ? 'border-indigo-500 bg-indigo-600 text-white'
                  : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
              "
              @click="selectedIncome = inc; emit('complete')"
            >
              ${{ formatNumber(inc) }}
            </button>
          </div>
        </div>

        <!-- Price Movement Along Curve -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4">
          <div class="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-stone-200">
            <span>2. 改變小說價格（座標軸變數 → 沿線移動）</span>
            <span class="font-mono text-indigo-700 dark:text-indigo-300">${{ novelPrice }} → {{ currentQty }} 本</span>
          </div>
          <input
            v-model.number="novelPrice"
            type="range"
            min="5"
            max="10"
            step="1"
            class="econ-slider mt-2"
            @input="emit('complete')"
          />
        </div>

        <!-- Slope Calculator (Figure A-5) -->
        <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-4">
          <div class="text-xs font-bold text-amber-900 dark:text-amber-200">
            3. 直線斜率計算器（在 D1 上任選兩點）
          </div>
          <div class="mt-2.5 grid grid-cols-2 gap-2 text-xs">
            <label class="block">
              <span class="text-slate-600 dark:text-stone-400">點 1 價格：</span>
              <select
                v-model.number="slopePrice1"
                class="mt-1 w-full rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 px-2 py-1 font-mono"
                @change="emit('complete')"
              >
                <option v-for="p in [5, 6, 7, 8, 9, 10]" :key="`p1-${p}`" :value="p">
                  ({{ emmaNovelsDemanded(p, 30000) }}, ${{ p }})
                </option>
              </select>
            </label>
            <label class="block">
              <span class="text-slate-600 dark:text-stone-400">點 2 價格：</span>
              <select
                v-model.number="slopePrice2"
                class="mt-1 w-full rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 px-2 py-1 font-mono"
                @change="emit('complete')"
              >
                <option v-for="p in [5, 6, 7, 8, 9, 10]" :key="`p2-${p}`" :value="p">
                  ({{ emmaNovelsDemanded(p, 30000) }}, ${{ p }})
                </option>
              </select>
            </label>
          </div>

          <div class="mt-3 rounded-lg bg-white dark:bg-stone-900 p-2.5 font-mono text-xs text-slate-800 dark:text-stone-200 border border-amber-200 dark:border-amber-800/70">
            <template v-if="calculatedSlope !== null">
              slope = Δy / Δx = ({{ point1.y }} − {{ point2.y }}) / ({{ point1.x }} − {{ point2.x }})
              = <strong class="text-amber-700 dark:text-amber-300">{{ calculatedSlope.toFixed(2) }}（即 −1/4）</strong>
            </template>
            <template v-else>
              請選擇兩個不同的點以計算斜率！
            </template>
          </div>
        </div>
      </div>
    </div>

    <!-- Part 2: Cause & Effect Traps (Figures A-6 & A-7) -->
    <div class="mt-6 rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2 text-sm font-bold text-rose-900 dark:text-rose-200">
          <AlertTriangle class="h-4 w-4 text-rose-600 dark:text-rose-400" />
          <span>小心圖表裡的因果陷阱：相關 ≠ 因果</span>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="t in traps"
            :key="t.id"
            type="button"
            class="rounded-lg px-3 py-1.5 text-xs font-semibold transition-all"
            :class="
              activeTrap === t.id
                ? 'bg-rose-600 text-white'
                : 'bg-white dark:bg-stone-900 border border-rose-200 dark:border-rose-800/70 text-rose-800 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/35'
            "
            @click="activeTrap = t.id; emit('complete')"
          >
            {{ t.id === 'omitted' ? '遺漏變數 (打火機)' : t.id === 'reverse' ? '反向因果 (警力)' : '預期陷阱 (休旅車)' }}
          </button>
        </div>
      </div>

      <div class="mt-4 grid gap-4 md:grid-cols-[200px_1fr] items-center rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
        <!-- Mini upward-sloping correlation SVG -->
        <svg viewBox="0 0 180 120" class="w-full max-w-[240px] mx-auto md:max-w-none h-auto select-none">
          <line x1="28" y1="96" x2="168" y2="96" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <line x1="28" y1="96" x2="28" y2="14" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <line x1="38" y1="88" x2="154" y2="24" stroke="#e11d48" stroke-width="3" stroke-linecap="round" />
          <text x="32" y="14" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-bold">{{ currentTrap.yAxis }}</text>
          <text x="166" y="112" text-anchor="end" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-bold">{{ currentTrap.xAxis }}</text>
        </svg>

        <div class="space-y-2 text-xs sm:text-sm">
          <div class="inline-block rounded-full bg-rose-100 dark:bg-rose-950/60 px-2.5 py-0.5 text-[11px] font-bold text-rose-800 dark:text-rose-300">
            {{ currentTrap.badge }}
          </div>
          <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">{{ currentTrap.title }}</h3>
          <p class="rounded-lg bg-rose-50 dark:bg-rose-950/35 p-2.5 text-rose-900 dark:text-rose-200 leading-relaxed">
            <strong>錯誤推論：</strong>{{ currentTrap.fallacy }}
          </p>
          <p class="rounded-lg bg-emerald-50 dark:bg-emerald-950/35 p-2.5 text-emerald-900 dark:text-emerald-200 leading-relaxed">
            <strong>經濟學家拆解：</strong>{{ currentTrap.truth }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
