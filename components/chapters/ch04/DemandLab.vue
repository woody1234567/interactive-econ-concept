<script setup lang="ts">
import { Cigarette, RotateCcw, TrendingDown, Users } from 'lucide-vue-next'
import {
  catherineDemand,
  cigaretteDemand,
  formatDollar,
  getDemandSchedule,
  marketDemand,
  nicholasDemand,
  peterDemand
} from '~/utils/ch04Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Part A: Figure 1 & 2 Horizontal Summation Lab
const selectedPrice = ref(2.0)
const includePeter = ref(false)

const schedule = computed(() => getDemandSchedule(includePeter.value))
const cathQ = computed(() => catherineDemand(selectedPrice.value))
const nichQ = computed(() => nicholasDemand(selectedPrice.value))
const peterQ = computed(() => (includePeter.value ? peterDemand(selectedPrice.value) : 0))
const marketQ = computed(() => marketDemand(selectedPrice.value, includePeter.value))

// SVG coordinate helpers for small individual & market demand charts
// viewBox: 0 0 240 190
function xInd(q: number) {
  return 38 + (q / 12) * 180
}
function xMkt(q: number) {
  return 38 + (q / 25) * 180
}
function yP(p: number) {
  return 155 - (p / 3.0) * 130
}

function handlePriceChange() {
  emit('complete')
}

function togglePeter() {
  includePeter.value = !includePeter.value
  emit('complete')
}

// Part B: Table 1 & Figure 3 — Shift vs. Movement Along the Demand Curve
interface DemandFactor {
  id: string
  nameZh: string
  nameEn: string
  effectType: 'movement' | 'shift'
  shiftDir: 'none' | 'right' | 'left'
  scenario: string
  explanation: string
}

const demandFactors: DemandFactor[] = [
  {
    id: 'price-down',
    nameZh: '冰淇淋本身價格下降',
    nameEn: 'Price of the Good Itself',
    effectType: 'movement',
    shiftDir: 'none',
    scenario: '冰淇淋從 $2.00 降價到 $1.00',
    explanation: '價格標示在縱軸上，因此商品本身價格變動只會造成「沿著同一條需求曲線移動（Movement along the demand curve）」，屬於需求量（Quantity Demanded）增加，整條線不移動！'
  },
  {
    id: 'income-normal',
    nameZh: '所得增加（正常財）',
    nameEn: 'Income — Normal Good',
    effectType: 'shift',
    shiftDir: 'right',
    scenario: '暑假打工加薪，冰淇淋屬於正常財（Normal Good）',
    explanation: '所得並非座標軸上的變數。對正常財而言，所得增加使消費者在每一種價格下都想買更多，整條需求曲線向右移動（需求增加）。'
  },
  {
    id: 'income-inferior',
    nameZh: '所得減少（劣等財）',
    nameEn: 'Income — Inferior Good',
    effectType: 'shift',
    shiftDir: 'right',
    scenario: '所得減少時改搭公車（劣等財 Inferior Good）',
    explanation: '劣等財是指所得下降時需求反而上升的商品（如公車搭乘）。所得減少使劣等財的需求曲線向右移動。'
  },
  {
    id: 'substitute',
    nameZh: '替代品價格下降（優格冰）',
    nameEn: 'Price of Substitutes',
    effectType: 'shift',
    shiftDir: 'left',
    scenario: '霜凍優格（Frozen Yogurt）大特價',
    explanation: '霜凍優格與冰淇淋互為替代品（Substitutes）。優格降價讓消費者改買優格，導致冰淇淋的需求曲線向左移動。'
  },
  {
    id: 'complement',
    nameZh: '互補品價格下降（熱巧克力醬）',
    nameEn: 'Price of Complements',
    effectType: 'shift',
    shiftDir: 'right',
    scenario: '熱巧克力醬（Hot Fudge）降價促銷',
    explanation: '熱巧克力醬與冰淇淋常一起享用，互為互補品（Complements）。巧克力醬變便宜，帶動冰淇淋需求曲線向右移動。'
  },
  {
    id: 'tastes',
    nameZh: '偏好改變（健康研究報告）',
    nameEn: 'Tastes',
    effectType: 'shift',
    shiftDir: 'right',
    scenario: '美國醫學會宣布常吃冰淇淋有助長壽',
    explanation: '偏好提升讓消費者在任何價格下都更想買冰淇淋，需求曲線向右移動。'
  },
  {
    id: 'expectations',
    nameZh: '預期未來降價',
    nameEn: 'Expectations',
    effectType: 'shift',
    shiftDir: 'left',
    scenario: '預期明天冰淇淋會全面半價',
    explanation: '若預期明天會降價，今天願意購買的意願下降，導致今日需求曲線向左移動。'
  }
]

const selectedFactorId = ref<string>('price-down')
const activeFactor = computed(
  () => demandFactors.find((f) => f.id === selectedFactorId.value) ?? demandFactors[0]
)

function selectFactor(id: string) {
  selectedFactorId.value = id
  emit('complete')
}

// Part C: Case Study Figure 4 — Two Ways to Reduce Smoking
const smokingPolicy = ref<'baseline' | 'warning' | 'tax'>('baseline')
const cigPrice = computed(() => (smokingPolicy.value === 'tax' ? 4.0 : 2.0))
const cigCampaign = computed(() => smokingPolicy.value === 'warning')
const cigQty = computed(() => cigaretteDemand(cigPrice.value, cigCampaign.value))

// Cigarette SVG helpers (viewBox 0 0 320 210)
function xCig(q: number) {
  return 46 + (q / 28) * 240
}
function yCig(p: number) {
  return 175 - (p / 6.0) * 145
}

function resetDemandLab() {
  selectedPrice.value = 2.0
  includePeter.value = false
  selectedFactorId.value = 'price-down'
  smokingPolicy.value = 'baseline'
}
</script>

<template>
  <section id="sec-demand" class="scroll-mt-24 space-y-6">
    <!-- Part A: Figure 1 & 2 Individual vs Market Demand -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            <TrendingDown class="h-4 w-4" />
            <span>需求基礎 · 需求法則與水平加總</span>
          </div>
          <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
            個人需求與市場需求實驗室
          </h2>
        </div>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
          @click="resetDemandLab"
        >
          <RotateCcw class="h-3.5 w-3.5" />
          重設預設值
        </button>
      </div>

      <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
          情境故事 · 炎炎夏日的小鎮冰淇淋店：Catherine 與 Nicholas
        </div>
        想像一個炎熱的夏天，我們走進小鎮的冰淇淋市場。為了看清「個人選擇」如何匯聚成「整個市場的購買力」，先假設全鎮只有兩位愛吃冰淇淋的顧客——<strong>Catherine</strong> 與 <strong>Nicholas</strong>。如果冰淇淋免費（$0），Catherine 一個月能吃 12 支、Nicholas 吃 7 支；但如果每支漲到 $2.00，兩人都會少買一些。把他們在同一個價格下想買的數量加起來，就是整個小鎮的市場需求！
      </div>

      <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
        這體現了<strong>需求法則（Law of Demand）</strong>：其他條件不變下，商品價格上升時，<strong>需求量（Quantity Demanded）</strong>下降，因此需求曲線負斜率向下。市場需求則是將所有個別買家的需求曲線進行<strong>水平加總（Horizontal Summation）</strong>。拖曳下方價格滑桿，並試著加入第三位新居民 Peter 看看變化：
      </p>

      <!-- Controls -->
      <div class="mt-5 grid gap-4 rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <div class="flex items-center justify-between text-xs font-bold text-indigo-900 dark:text-indigo-200">
            <span>拖曳調整冰淇淋價格（Price of Ice-Cream Cone）</span>
            <span class="rounded-md bg-white dark:bg-stone-900 px-2.5 py-1 font-mono text-sm text-indigo-700 dark:text-indigo-300 shadow-sm">
              {{ formatDollar(selectedPrice) }}
            </span>
          </div>
          <input
            v-model.number="selectedPrice"
            type="range"
            min="0"
            max="3"
            step="0.5"
            class="econ-slider mt-2.5"
            @input="handlePriceChange"
          >
          <div class="mt-1 flex justify-between text-[11px] font-mono text-slate-500 dark:text-stone-400">
            <span>$0.00</span>
            <span>$1.00</span>
            <span>$2.00 (均衡價)</span>
            <span>$3.00</span>
          </div>
        </div>

        <button
          type="button"
          class="inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-all"
          :class="
            includePeter
              ? 'border-emerald-500 bg-emerald-600 text-white shadow-sm'
              : 'border-indigo-200 dark:border-indigo-800/70 bg-white dark:bg-stone-900 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40'
          "
          @click="togglePeter"
        >
          <Users class="h-4 w-4" />
          {{ includePeter ? '已加入第 3 位買家 Peter' : '+ 加入第 3 位買家 Peter' }}
        </button>
      </div>

      <!-- Horizontal Summation Formula Strip -->
      <div class="mt-4 flex flex-wrap items-center justify-center gap-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 px-4 py-3 text-xs sm:text-sm font-medium text-slate-700 dark:text-stone-300">
        <span>在價格 <strong class="font-mono text-indigo-700 dark:text-indigo-300">{{ formatDollar(selectedPrice) }}</strong> 時：</span>
        <span class="rounded-md bg-white dark:bg-stone-900 px-2.5 py-1 border border-stone-200 dark:border-stone-800">
          Catherine <strong class="font-mono text-indigo-600 dark:text-indigo-400">{{ cathQ }}</strong> 支
        </span>
        <span class="font-bold text-slate-400 dark:text-stone-500">+</span>
        <span class="rounded-md bg-white dark:bg-stone-900 px-2.5 py-1 border border-stone-200 dark:border-stone-800">
          Nicholas <strong class="font-mono text-amber-600 dark:text-amber-400">{{ nichQ }}</strong> 支
        </span>
        <template v-if="includePeter">
          <span class="font-bold text-slate-400 dark:text-stone-500">+</span>
          <span class="rounded-md bg-emerald-50 dark:bg-emerald-950/35 px-2.5 py-1 border border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-300">
            Peter <strong class="font-mono">{{ peterQ }}</strong> 支
          </span>
        </template>
        <span class="font-bold text-slate-400 dark:text-stone-500">=</span>
        <span class="rounded-md bg-indigo-600 px-3 py-1 font-bold text-white">
          市場需求量 {{ marketQ }} 支
        </span>
      </div>

      <!-- 3 Side-by-Side SVG Graphs (Figure 2) -->
      <div class="mt-5 grid gap-4 md:grid-cols-3">
        <!-- Catherine -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3">
          <div class="text-center text-xs font-bold text-slate-800 dark:text-stone-200">Catherine 的需求 (D_C)</div>
          <svg viewBox="0 0 240 190" class="mt-1 w-full h-auto select-none">
            <line x1="38" y1="20" x2="38" y2="155" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line x1="38" y1="155" x2="225" y2="155" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <text x="10" y="16" class="fill-slate-500 dark:fill-stone-400 text-[9px] font-semibold">價格 ($)</text>
            <text x="180" y="182" class="fill-slate-500 dark:fill-stone-400 text-[9px] font-semibold">數量 (支)</text>
            <!-- Y ticks -->
            <text x="32" y="29" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">$3</text>
            <text x="32" y="72" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">$2</text>
            <text x="32" y="115" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">$1</text>
            <text x="32" y="158" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">0</text>
            <!-- X ticks -->
            <text :x="xInd(4)" y="167" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">4</text>
            <text :x="xInd(8)" y="167" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">8</text>
            <text :x="xInd(12)" y="167" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">12</text>
            <!-- Curve -->
            <line :x1="xInd(0)" :y1="yP(3)" :x2="xInd(12)" :y2="yP(0)" stroke="#4f46e5" stroke-width="2.5" />
            <!-- Dashed guides -->
            <line :x1="38" :y1="yP(selectedPrice)" :x2="xInd(cathQ)" :y2="yP(selectedPrice)" stroke="#6366f1" stroke-dasharray="3,3" stroke-width="1.2" />
            <line :x1="xInd(cathQ)" :y1="yP(selectedPrice)" :x2="xInd(cathQ)" :y2="155" stroke="#6366f1" stroke-dasharray="3,3" stroke-width="1.2" />
            <circle :cx="xInd(cathQ)" :cy="yP(selectedPrice)" r="4.5" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
          </svg>
        </div>

        <!-- Nicholas -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3">
          <div class="text-center text-xs font-bold text-slate-800 dark:text-stone-200">Nicholas 的需求 (D_N)</div>
          <svg viewBox="0 0 240 190" class="mt-1 w-full h-auto select-none">
            <line x1="38" y1="20" x2="38" y2="155" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line x1="38" y1="155" x2="225" y2="155" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <text x="10" y="16" class="fill-slate-500 dark:fill-stone-400 text-[9px] font-semibold">價格 ($)</text>
            <text x="180" y="182" class="fill-slate-500 dark:fill-stone-400 text-[9px] font-semibold">數量 (支)</text>
            <text x="32" y="29" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">$3</text>
            <text x="32" y="72" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">$2</text>
            <text x="32" y="115" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">$1</text>
            <text x="32" y="158" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">0</text>
            <text :x="xInd(4)" y="167" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">4</text>
            <text :x="xInd(8)" y="167" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">8</text>
            <text :x="xInd(12)" y="167" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">12</text>
            <!-- Curve: (1, $3) to (7, $0) -->
            <line :x1="xInd(1)" :y1="yP(3)" :x2="xInd(7)" :y2="yP(0)" stroke="#d97706" stroke-width="2.5" />
            <line :x1="38" :y1="yP(selectedPrice)" :x2="xInd(nichQ)" :y2="yP(selectedPrice)" stroke="#d97706" stroke-dasharray="3,3" stroke-width="1.2" />
            <line :x1="xInd(nichQ)" :y1="yP(selectedPrice)" :x2="xInd(nichQ)" :y2="155" stroke="#d97706" stroke-dasharray="3,3" stroke-width="1.2" />
            <circle :cx="xInd(nichQ)" :cy="yP(selectedPrice)" r="4.5" fill="#d97706" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
          </svg>
        </div>

        <!-- Market Demand -->
        <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/30 dark:bg-indigo-950/30 p-3">
          <div class="text-center text-xs font-bold text-indigo-900 dark:text-indigo-200">市場需求 (D_Market)</div>
          <svg viewBox="0 0 240 190" class="mt-1 w-full h-auto select-none">
            <line x1="38" y1="20" x2="38" y2="155" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line x1="38" y1="155" x2="225" y2="155" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <text x="10" y="16" class="fill-slate-500 dark:fill-stone-400 text-[9px] font-semibold">價格 ($)</text>
            <text x="180" y="182" class="fill-slate-500 dark:fill-stone-400 text-[9px] font-semibold">數量 (支)</text>
            <text x="32" y="29" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">$3</text>
            <text x="32" y="72" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">$2</text>
            <text x="32" y="115" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">$1</text>
            <text x="32" y="158" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">0</text>
            <text :x="xMkt(7)" y="167" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">7</text>
            <text :x="xMkt(13)" y="167" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">13</text>
            <text :x="xMkt(19)" y="167" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">19</text>
            <!-- Baseline Market Curve -->
            <line
              :x1="xMkt(1)"
              :y1="yP(3)"
              :x2="xMkt(19)"
              :y2="yP(0)"
              :stroke="includePeter ? '#94a3b8' : '#e11d48'"
              :stroke-dasharray="includePeter ? '4,3' : undefined"
              stroke-width="2.5"
            />
            <!-- Shifted Market Curve when Peter joins -->
            <line
              v-if="includePeter"
              :x1="xMkt(1)"
              :y1="yP(3)"
              :x2="xMkt(25)"
              :y2="yP(0)"
              stroke="#059669"
              stroke-width="2.5"
            />
            <line :x1="38" :y1="yP(selectedPrice)" :x2="xMkt(marketQ)" :y2="yP(selectedPrice)" stroke="#e11d48" stroke-dasharray="3,3" stroke-width="1.2" />
            <line :x1="xMkt(marketQ)" :y1="yP(selectedPrice)" :x2="xMkt(marketQ)" :y2="155" stroke="#e11d48" stroke-dasharray="3,3" stroke-width="1.2" />
            <circle :cx="xMkt(marketQ)" :cy="yP(selectedPrice)" r="4.5" :fill="includePeter ? '#059669' : '#e11d48'" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
          </svg>
        </div>
      </div>

      <!-- Synchronized Demand Schedule Table -->
      <div class="mt-5 overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
        <table class="w-full text-left text-xs">
          <thead class="bg-stone-100 dark:bg-stone-800 text-slate-600 dark:text-stone-400">
            <tr>
              <th class="px-3.5 py-2.5 font-bold">價格 (Price)</th>
              <th class="px-3.5 py-2.5 font-bold">Catherine</th>
              <th class="px-3.5 py-2.5 font-bold">Nicholas</th>
              <th v-if="includePeter" class="px-3.5 py-2.5 font-bold text-emerald-700 dark:text-emerald-300">Peter</th>
              <th class="px-3.5 py-2.5 font-bold text-indigo-700 dark:text-indigo-300">市場需求 (Market)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-100 dark:divide-stone-800 bg-white dark:bg-stone-900">
            <tr
              v-for="row in schedule"
              :key="row.price"
              class="cursor-pointer transition-colors"
              :class="row.price === selectedPrice ? 'bg-indigo-50 dark:bg-indigo-950/40 font-bold text-indigo-900 dark:text-indigo-200' : 'hover:bg-stone-50 dark:hover:bg-stone-800/60'"
              @click="selectedPrice = row.price; handlePriceChange()"
            >
              <td class="px-3.5 py-2 font-mono">{{ formatDollar(row.price) }}</td>
              <td class="px-3.5 py-2 font-mono">{{ row.catherine }}</td>
              <td class="px-3.5 py-2 font-mono">{{ row.nicholas }}</td>
              <td v-if="includePeter" class="px-3.5 py-2 font-mono text-emerald-700 dark:text-emerald-300">{{ row.peter }}</td>
              <td class="px-3.5 py-2 font-mono text-indigo-700 dark:text-indigo-300">{{ row.market }} 支</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Part B: Table 1 & Figure 3 — Shift vs. Movement -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
        需求變動 · 需求曲線移動 vs. 沿線移動
      </div>
      <h3 class="mt-1 text-xl font-bold text-slate-900 dark:text-stone-100">
        哪些因素會讓需求曲線「整條移動」？
      </h3>
      <p class="mt-1 text-sm text-slate-600 dark:text-stone-400">
        如果冰淇淋價格沒變，但你突然加薪、或者隔壁的霜凍優格大特價，你在每個價格下想買的冰淇淋數量都會跟著改變——這時整條需求曲線會左右平移。點選下方不同變數，觀察圖形上發生的是「沿線移動（需求量變動）」還是「整條線左／右移（需求變動）」：
      </p>

      <div class="mt-5 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
        <div class="space-y-3">
          <div class="flex flex-wrap gap-2">
            <button
              v-for="factor in demandFactors"
              :key="factor.id"
              type="button"
              class="rounded-lg border px-3 py-2 text-xs font-semibold transition-all"
              :class="
                selectedFactorId === factor.id
                  ? 'border-indigo-500 bg-indigo-600 text-white shadow-sm'
                  : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
              "
              @click="selectFactor(factor.id)"
            >
              {{ factor.nameZh }}
            </button>
          </div>

          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ activeFactor.nameZh }}</span>
              <span class="text-xs text-slate-500 dark:text-stone-400">({{ activeFactor.nameEn }})</span>
              <span
                class="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                :class="
                  activeFactor.effectType === 'movement'
                    ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                    : activeFactor.shiftDir === 'right'
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                "
              >
                {{
                  activeFactor.effectType === 'movement'
                    ? '沿需求曲線移動（需求量變動）'
                    : activeFactor.shiftDir === 'right'
                      ? '需求曲線右移（需求增加）'
                      : '需求曲線左移（需求減少）'
                }}
              </span>
            </div>
            <p class="text-xs font-semibold text-indigo-700 dark:text-indigo-300">情境：{{ activeFactor.scenario }}</p>
            <p class="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">{{ activeFactor.explanation }}</p>
          </div>
        </div>

        <!-- Dynamic Figure 3 SVG -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
          <svg viewBox="0 0 280 210" class="w-full h-auto select-none">
            <line x1="36" y1="20" x2="36" y2="180" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line x1="36" y1="180" x2="262" y2="180" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <text x="12" y="16" class="fill-slate-500 dark:fill-stone-400 text-[10px] font-bold">價格 (P)</text>
            <text x="220" y="198" class="fill-slate-500 dark:fill-stone-400 text-[10px] font-bold">數量 (Q)</text>

            <!-- Base D1 -->
            <line x1="90" y1="40" x2="200" y2="165" stroke="#4f46e5" stroke-width="2.5" />
            <text x="204" y="170" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">D₁</text>

            <!-- Movement along curve -->
            <template v-if="activeFactor.effectType === 'movement'">
              <circle cx="122" cy="76" r="4.5" fill="#4f46e5" />
              <text x="130" y="74" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-bold">A ($2.00)</text>
              <circle cx="166" cy="126" r="5" fill="#d97706" />
              <text x="174" y="126" class="fill-amber-700 dark:fill-amber-300 text-[10px] font-bold">B ($1.00)</text>
              <line x1="128" y1="84" x2="158" y2="118" stroke="#d97706" stroke-width="2" stroke-dasharray="3,2" />
            </template>

            <!-- Shift Right -->
            <template v-else-if="activeFactor.shiftDir === 'right'">
              <line x1="135" y1="40" x2="245" y2="165" stroke="#059669" stroke-width="2.5" />
              <text x="248" y="170" class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold">D₂</text>
              <line x1="132" y1="95" x2="176" y2="95" stroke="#059669" stroke-width="2" />
              <polygon points="182,95 173,90 173,100" fill="#059669" />
              <text x="155" y="86" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-bold">需求增加</text>
            </template>

            <!-- Shift Left -->
            <template v-else>
              <line x1="50" y1="40" x2="160" y2="165" stroke="#e11d48" stroke-width="2.5" />
              <text x="163" y="170" class="fill-rose-700 dark:fill-rose-300 text-[11px] font-bold">D₃</text>
              <line x1="140" y1="95" x2="100" y2="95" stroke="#e11d48" stroke-width="2" />
              <polygon points="94,95 103,90 103,100" fill="#e11d48" />
              <text x="120" y="86" text-anchor="middle" class="fill-rose-700 dark:fill-rose-300 text-[10px] font-bold">需求減少</text>
            </template>
          </svg>
        </div>
      </div>
    </div>

    <!-- Part C: Case Study — Two Ways to Reduce Smoking (Figure 4, p. 72) -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
        <Cigarette class="h-4 w-4" />
        <span>案例分析 · 減少吸菸量的兩種公共政策</span>
      </div>
      <h3 class="mt-1 text-xl font-bold text-slate-900 dark:text-stone-100">
        反菸宣導 vs. 課徵菸稅：圖形上有何不同？
      </h3>
      <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
        <strong>政策背景：</strong>各國公衛機構都想降低吸菸率，最常見的做法有兩種——一種是在菸盒印上警示圖、播放反菸廣告來改變人們對吸菸的看法；另一種是直接對香菸課徵高額菸稅、拉高零售價格。這兩種手段都能減少吸菸支數，但在需求圖上運作的機制截然不同！切換下方按鈕觀察差異：
      </p>

      <div class="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          class="rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all"
          :class="
            smokingPolicy === 'baseline'
              ? 'border-indigo-500 bg-indigo-600 text-white'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-700 dark:text-stone-300 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="smokingPolicy = 'baseline'"
        >
          原始狀態 (A 點：$2 / 20 支)
        </button>
        <button
          type="button"
          class="rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all"
          :class="
            smokingPolicy === 'warning'
              ? 'border-rose-500 bg-rose-600 text-white'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-700 dark:text-stone-300 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="smokingPolicy = 'warning'; emit('complete')"
        >
          政策 (a)：菸盒警語與禁播廣告（需求左移）
        </button>
        <button
          type="button"
          class="rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all"
          :class="
            smokingPolicy === 'tax'
              ? 'border-amber-500 bg-amber-600 text-white'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-700 dark:text-stone-300 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="smokingPolicy = 'tax'; emit('complete')"
        >
          政策 (b)：課徵菸稅推升價格（沿線移動）
        </button>
      </div>

      <div class="mt-5 grid gap-6 md:grid-cols-[320px_1fr] md:items-center">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-3">
          <svg viewBox="0 0 320 210" class="w-full h-auto select-none">
            <line x1="46" y1="20" x2="46" y2="175" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line x1="46" y1="175" x2="296" y2="175" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <text x="10" y="16" class="fill-slate-500 dark:fill-stone-400 text-[9px] font-bold">每包香菸價格</text>
            <text x="200" y="200" class="fill-slate-500 dark:fill-stone-400 text-[9px] font-bold">每日吸菸支數</text>

            <!-- D1: (4, $6) to (28, $0) -->
            <line :x1="xCig(4)" :y1="yCig(6)" :x2="xCig(28)" :y2="yCig(0)" stroke="#4f46e5" stroke-width="2.5" />
            <text :x="xCig(26)" :y="yCig(0.5)" class="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-bold">D₁</text>

            <!-- D2 when warning active: (0, $4.5) to (18, $0) -->
            <template v-if="smokingPolicy === 'warning'">
              <line :x1="xCig(0)" :y1="yCig(4.5)" :x2="xCig(18)" :y2="yCig(0)" stroke="#e11d48" stroke-width="2.5" />
              <text :x="xCig(16.5)" :y="yCig(0.5)" class="fill-rose-700 dark:fill-rose-300 text-[10px] font-bold">D₂</text>
              <line :x1="xCig(19)" :y1="yCig(2.2)" :x2="xCig(12)" :y2="yCig(2.2)" stroke="#e11d48" stroke-width="1.8" />
              <polygon :points="`${xCig(11)},${yCig(2.2)} ${xCig(13)},${yCig(2.4)} ${xCig(13)},${yCig(2.0)}`" fill="#e11d48" />
            </template>

            <!-- Baseline Point A (20, $2.00) -->
            <circle :cx="xCig(20)" :cy="yCig(2)" r="4" fill="#4f46e5" />
            <text :x="xCig(20) + 6" :y="yCig(2) - 4" class="fill-indigo-800 dark:fill-indigo-300 text-[10px] font-bold">A</text>

            <!-- Active point -->
            <line x1="46" :y1="yCig(cigPrice)" :x2="xCig(cigQty)" :y2="yCig(cigPrice)" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="3,3" stroke-width="1.2" />
            <line :x1="xCig(cigQty)" :y1="yCig(cigPrice)" :x2="xCig(cigQty)" y2="175" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="3,3" stroke-width="1.2" />
            <circle
              :cx="xCig(cigQty)"
              :cy="yCig(cigPrice)"
              r="5"
              :fill="smokingPolicy === 'warning' ? '#e11d48' : smokingPolicy === 'tax' ? '#d97706' : '#4f46e5'"
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="1.5"
            />
            <text x="41" :y="yCig(cigPrice) + 3" text-anchor="end" class="fill-slate-700 dark:fill-stone-200 text-[9px] font-mono font-bold">
              {{ formatDollar(cigPrice) }}
            </text>
            <text :x="xCig(cigQty)" y="188" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 text-[9px] font-mono font-bold">
              {{ cigQty }}
            </text>
          </svg>
        </div>

        <div class="space-y-3 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
          <div class="rounded-xl bg-stone-50 dark:bg-stone-800/60 p-4 border border-stone-200 dark:border-stone-800">
            <div class="font-bold text-slate-900 dark:text-stone-100">
              目前結果：價格 {{ formatDollar(cigPrice) }} / 包 → 每日吸菸量 {{ cigQty }} 支
            </div>
            <p v-if="smokingPolicy === 'baseline'" class="mt-1">
              基準狀態位於 A 點：每包香菸 $2.00 時，吸菸者平均每天抽 20 支。
            </p>
            <p v-else-if="smokingPolicy === 'warning'" class="mt-1">
              公益廣告、菸盒健康警語與禁止電視廣告改變了偏好，使需求曲線從 D₁ <strong>向左移動</strong>至 D₂。在價格維持 $2.00 下，每日吸菸量由 20 支降至 10 支（A → B）。
            </p>
            <p v-else class="mt-1">
              課徵菸稅使零售價由 $2.00 升至 $4.00。這並未移動需求曲線，而是<strong>沿著原需求曲線 D₁ 向上移動</strong>（A → C），每日吸菸量由 20 支降至 12 支。
            </p>
          </div>

          <div class="rounded-xl bg-indigo-50/60 dark:bg-indigo-950/40 p-3.5 border border-indigo-100 dark:border-indigo-900/60 text-xs text-slate-700 dark:text-stone-300">
            <strong class="text-indigo-900 dark:text-indigo-200">實證數據延伸：</strong>
            經濟學家發現香菸價格每上漲 10%，總吸菸量約減少 <strong>4%</strong>，青少年吸菸量更減少 <strong>12%</strong>。此外，實證研究顯示較低菸價常伴隨較高大麻使用率，代表香菸與大麻更像是<strong>互補品（Complements）</strong>而非替代品。
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
