<script setup lang="ts">
import { Factory, RotateCcw, TrendingUp } from 'lucide-vue-next'
import {
  benSupply,
  formatDollar,
  getSupplySchedule,
  jerrySupply,
  marketSupply
} from '~/utils/ch04Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Part A: Figure 5 & 6 Individual vs Market Supply
const selectedPrice = ref(2.0)
const schedule = getSupplySchedule()

const benQ = computed(() => benSupply(selectedPrice.value))
const jerryQ = computed(() => jerrySupply(selectedPrice.value))
const mktQ = computed(() => marketSupply(selectedPrice.value))

// SVG helpers (viewBox 0 0 240 190)
function xInd(q: number) {
  return 38 + (q / 10) * 180
}
function xMkt(q: number) {
  return 38 + (q / 14) * 180
}
function yP(p: number) {
  return 155 - (p / 3.0) * 130
}

function handlePriceChange() {
  emit('complete')
}

// Part B: Table 2 & Figure 7 — Shifts in Supply vs Movement along Supply
interface SupplyFactor {
  id: string
  nameZh: string
  nameEn: string
  effectType: 'movement' | 'shift'
  shiftDir: 'none' | 'right' | 'left'
  scenario: string
  explanation: string
}

const supplyFactors: SupplyFactor[] = [
  {
    id: 'price-up',
    nameZh: '冰淇淋本身價格上升',
    nameEn: 'Price of the Good Itself',
    effectType: 'movement',
    shiftDir: 'none',
    scenario: '冰淇淋價格由 $1.50 漲至 $2.50',
    explanation: '商品價格標示在縱軸上，價格上升使賣家更有利可圖，因此「沿著原供給曲線向上移動」，屬於供給量（Quantity Supplied）增加，供給曲線本身不移動。'
  },
  {
    id: 'input-down',
    nameZh: '投入要素價格下降（糖價下跌）',
    nameEn: 'Input Prices',
    effectType: 'shift',
    shiftDir: 'right',
    scenario: '原料糖價大幅下跌',
    explanation: '鮮奶油、糖、人工與機器都是生產投入。原料成本下降使生產更有利可圖，賣家在每個價格下都願意供給更多，供給曲線向右移動（供給增加）。'
  },
  {
    id: 'input-up',
    nameZh: '投入要素價格上升（糖價飆漲）',
    nameEn: 'Input Prices',
    effectType: 'shift',
    shiftDir: 'left',
    scenario: '颶風導致甘蔗減產、糖價大漲',
    explanation: '原料成本上升壓縮利潤，廠商在每個價格下的供給意願都降低，供給曲線向左移動（供給減少）。'
  },
  {
    id: 'tech',
    nameZh: '生產技術進步（自動化機器）',
    nameEn: 'Technology',
    effectType: 'shift',
    shiftDir: 'right',
    scenario: '發明自動化冰淇淋機，節省大量人力',
    explanation: '技術革新降低單位生產成本，使供給曲線向右移動（供給增加）。'
  },
  {
    id: 'expectations',
    nameZh: '預期未來漲價',
    nameEn: 'Expectations',
    effectType: 'shift',
    shiftDir: 'left',
    scenario: '廠商預期下個月冰淇淋價格會大漲',
    explanation: '廠商會先把部分現有產量存入冷凍庫留待未來高價出售，導致今日市場的供給曲線向左移動。'
  },
  {
    id: 'sellers',
    nameZh: '賣家數目減少（Ben 退休）',
    nameEn: 'Number of Sellers',
    effectType: 'shift',
    shiftDir: 'left',
    scenario: 'Ben 決定退休退出冰淇淋市場',
    explanation: '市場供給是個別供給的水平加總。當賣家退出市場，每個價格下的總供給量都減少，市場供給曲線向左移動。'
  }
]

const selectedFactorId = ref<string>('price-up')
const activeFactor = computed(
  () => supplyFactors.find((f) => f.id === selectedFactorId.value) ?? supplyFactors[0]
)

function selectFactor(id: string) {
  selectedFactorId.value = id
  emit('complete')
}

function resetSupplyLab() {
  selectedPrice.value = 2.0
  selectedFactorId.value = 'price-up'
}
</script>

<template>
  <section id="sec-supply" class="scroll-mt-24 space-y-6">
    <!-- Part A: Figure 5 & 6 Individual vs Market Supply -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            <TrendingUp class="h-4 w-4" />
            <span>供給基礎 · 供給法則與水平加總</span>
          </div>
          <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
            個別供給與市場供給實驗室
          </h2>
        </div>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
          @click="resetSupplyLab"
        >
          <RotateCcw class="h-3.5 w-3.5" />
          重設預設值
        </button>
      </div>

      <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/50 dark:bg-amber-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
        <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
          情境故事 · 換個角度看櫃檯後方：冰淇淋店老闆 Ben 與 Jerry
        </div>
        看完了買家 Catherine 與 Nicholas，現在我們走到櫃檯後方，認識小鎮上兩家冰淇淋店的老闆——<strong>Ben</strong> 與 <strong>Jerry</strong>。如果每支冰淇淋只能賣 $0.50，連鮮奶油和電費都賺不回來，兩人乾脆關店休息；當市價漲到 $1.00 以上，生意越來越划算，兩人就願意加開冰櫃、多挖更多支冰淇淋來賣！
      </div>

      <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
        這就是<strong>供給法則（Law of Supply）</strong>：其他條件不變下，商品價格上升時，<strong>供給量（Quantity Supplied）</strong>隨之上升，故供給曲線正斜率向上。注意 Jerry 因為成本較高，在價格 $1.00 以下不願生產，因此將兩人水平加總後的市場供給曲線在 $1.00 處會出現一個有趣的轉折！
      </p>

      <!-- Price Slider -->
      <div class="mt-5 rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 p-4">
        <div class="flex items-center justify-between text-xs font-bold text-amber-900 dark:text-amber-200">
          <span>拖曳調整冰淇淋價格（Price of Ice-Cream Cone）</span>
          <span class="rounded-md bg-white dark:bg-stone-900 px-2.5 py-1 font-mono text-sm text-amber-700 dark:text-amber-300 shadow-sm">
            {{ formatDollar(selectedPrice) }}
          </span>
        </div>
        <input
          v-model.number="selectedPrice"
          type="range"
          min="0"
          max="3"
          step="0.5"
          class="econ-slider-amber mt-2.5"
          @input="handlePriceChange"
        >
        <div class="mt-1 flex justify-between text-[11px] font-mono text-slate-500 dark:text-stone-400">
          <span>$0.00</span>
          <span>$1.00 (Jerry 開始供給)</span>
          <span>$2.00 (均衡價)</span>
          <span>$3.00</span>
        </div>
      </div>

      <!-- Horizontal Summation Formula -->
      <div class="mt-4 flex flex-wrap items-center justify-center gap-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 px-4 py-3 text-xs sm:text-sm font-medium text-slate-700 dark:text-stone-300">
        <span>在價格 <strong class="font-mono text-amber-700 dark:text-amber-300">{{ formatDollar(selectedPrice) }}</strong> 時：</span>
        <span class="rounded-md bg-white dark:bg-stone-900 px-2.5 py-1 border border-stone-200 dark:border-stone-800">
          Ben <strong class="font-mono text-indigo-600 dark:text-indigo-400">{{ benQ }}</strong> 支
        </span>
        <span class="font-bold text-slate-400 dark:text-stone-500">+</span>
        <span class="rounded-md bg-white dark:bg-stone-900 px-2.5 py-1 border border-stone-200 dark:border-stone-800">
          Jerry <strong class="font-mono text-amber-600 dark:text-amber-400">{{ jerryQ }}</strong> 支
        </span>
        <span class="font-bold text-slate-400 dark:text-stone-500">=</span>
        <span class="rounded-md bg-amber-600 px-3 py-1 font-bold text-white">
          市場供給量 {{ mktQ }} 支
        </span>
      </div>

      <!-- 3 Side-by-Side SVG Supply Curves -->
      <div class="mt-5 grid gap-4 md:grid-cols-3">
        <!-- Ben -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3">
          <div class="text-center text-xs font-bold text-slate-800 dark:text-stone-200">Ben 的供給 (S_Ben)</div>
          <svg viewBox="0 0 240 190" class="mt-1 w-full h-auto select-none">
            <line x1="38" y1="20" x2="38" y2="155" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line x1="38" y1="155" x2="225" y2="155" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <text x="10" y="16" class="fill-slate-500 dark:fill-stone-400 text-[9px] font-semibold">價格 ($)</text>
            <text x="180" y="182" class="fill-slate-500 dark:fill-stone-400 text-[9px] font-semibold">數量 (支)</text>
            <text x="32" y="29" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">$3</text>
            <text x="32" y="72" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">$2</text>
            <text x="32" y="115" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">$1</text>
            <text :x="xInd(2)" y="167" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">2</text>
            <text :x="xInd(5)" y="167" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">5</text>
            <text :x="xInd(8)" y="167" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">8</text>
            <!-- Ben: (0, $0.50) to (5, $3.00) -->
            <line :x1="xInd(0)" :y1="yP(0.5)" :x2="xInd(5)" :y2="yP(3)" stroke="#4f46e5" stroke-width="2.5" />
            <line :x1="38" :y1="yP(selectedPrice)" :x2="xInd(benQ)" :y2="yP(selectedPrice)" stroke="#4f46e5" stroke-dasharray="3,3" stroke-width="1.2" />
            <line :x1="xInd(benQ)" :y1="yP(selectedPrice)" :x2="xInd(benQ)" :y2="155" stroke="#4f46e5" stroke-dasharray="3,3" stroke-width="1.2" />
            <circle :cx="xInd(benQ)" :cy="yP(selectedPrice)" r="4.5" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
          </svg>
        </div>

        <!-- Jerry -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3">
          <div class="text-center text-xs font-bold text-slate-800 dark:text-stone-200">Jerry 的供給 (S_Jerry)</div>
          <svg viewBox="0 0 240 190" class="mt-1 w-full h-auto select-none">
            <line x1="38" y1="20" x2="38" y2="155" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line x1="38" y1="155" x2="225" y2="155" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <text x="10" y="16" class="fill-slate-500 dark:fill-stone-400 text-[9px] font-semibold">價格 ($)</text>
            <text x="180" y="182" class="fill-slate-500 dark:fill-stone-400 text-[9px] font-semibold">數量 (支)</text>
            <text x="32" y="29" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">$3</text>
            <text x="32" y="72" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">$2</text>
            <text x="32" y="115" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">$1</text>
            <text :x="xInd(2)" y="167" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">2</text>
            <text :x="xInd(5)" y="167" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">5</text>
            <text :x="xInd(8)" y="167" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">8</text>
            <!-- Jerry: (0, $1.00) to (8, $3.00) -->
            <line :x1="xInd(0)" :y1="yP(1.0)" :x2="xInd(8)" :y2="yP(3)" stroke="#d97706" stroke-width="2.5" />
            <line :x1="38" :y1="yP(selectedPrice)" :x2="xInd(jerryQ)" :y2="yP(selectedPrice)" stroke="#d97706" stroke-dasharray="3,3" stroke-width="1.2" />
            <line :x1="xInd(jerryQ)" :y1="yP(selectedPrice)" :x2="xInd(jerryQ)" :y2="155" stroke="#d97706" stroke-dasharray="3,3" stroke-width="1.2" />
            <circle :cx="xInd(jerryQ)" :cy="yP(selectedPrice)" r="4.5" fill="#d97706" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
          </svg>
        </div>

        <!-- Market Supply -->
        <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/30 dark:bg-amber-950/25 p-3">
          <div class="text-center text-xs font-bold text-amber-900 dark:text-amber-200">市場供給 (S_Market)</div>
          <svg viewBox="0 0 240 190" class="mt-1 w-full h-auto select-none">
            <line x1="38" y1="20" x2="38" y2="155" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line x1="38" y1="155" x2="225" y2="155" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <text x="10" y="16" class="fill-slate-500 dark:fill-stone-400 text-[9px] font-semibold">價格 ($)</text>
            <text x="180" y="182" class="fill-slate-500 dark:fill-stone-400 text-[9px] font-semibold">數量 (支)</text>
            <text x="32" y="29" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">$3</text>
            <text x="32" y="72" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">$2</text>
            <text x="32" y="115" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">$1</text>
            <text :x="xMkt(4)" y="167" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">4</text>
            <text :x="xMkt(7)" y="167" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">7</text>
            <text :x="xMkt(13)" y="167" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">13</text>
            <!-- Kinked Market Supply: (0, $0.50) -> (1, $1.00) -> (13, $3.00) -->
            <polyline
              :points="`${xMkt(0)},${yP(0.5)} ${xMkt(1)},${yP(1.0)} ${xMkt(13)},${yP(3.0)}`"
              fill="none"
              stroke="#d97706"
              stroke-width="2.5"
            />
            <line :x1="38" :y1="yP(selectedPrice)" :x2="xMkt(mktQ)" :y2="yP(selectedPrice)" stroke="#d97706" stroke-dasharray="3,3" stroke-width="1.2" />
            <line :x1="xMkt(mktQ)" :y1="yP(selectedPrice)" :x2="xMkt(mktQ)" :y2="155" stroke="#d97706" stroke-dasharray="3,3" stroke-width="1.2" />
            <circle :cx="xMkt(mktQ)" :cy="yP(selectedPrice)" r="4.5" fill="#d97706" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
          </svg>
        </div>
      </div>

      <!-- Synchronized Supply Schedule Table -->
      <div class="mt-5 overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
        <table class="w-full text-left text-xs">
          <thead class="bg-stone-100 dark:bg-stone-800 text-slate-600 dark:text-stone-400">
            <tr>
              <th class="px-3.5 py-2.5 font-bold">價格 (Price)</th>
              <th class="px-3.5 py-2.5 font-bold">Ben</th>
              <th class="px-3.5 py-2.5 font-bold">Jerry</th>
              <th class="px-3.5 py-2.5 font-bold text-amber-700 dark:text-amber-300">市場供給 (Market)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-100 dark:divide-stone-800 bg-white dark:bg-stone-900">
            <tr
              v-for="row in schedule"
              :key="row.price"
              class="cursor-pointer transition-colors"
              :class="row.price === selectedPrice ? 'bg-amber-50 dark:bg-amber-950/35 font-bold text-amber-900 dark:text-amber-200' : 'hover:bg-stone-50 dark:hover:bg-stone-800/60'"
              @click="selectedPrice = row.price; handlePriceChange()"
            >
              <td class="px-3.5 py-2 font-mono">{{ formatDollar(row.price) }}</td>
              <td class="px-3.5 py-2 font-mono">{{ row.ben }}</td>
              <td class="px-3.5 py-2 font-mono">{{ row.jerry }}</td>
              <td class="px-3.5 py-2 font-mono text-amber-700 dark:text-amber-300">{{ row.market }} 支</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Part B: Table 2 & Figure 7 — Shift vs. Movement -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
        <Factory class="h-4 w-4" />
        <span>供給變動 · 供給曲線移動 vs. 沿線移動</span>
      </div>
      <h3 class="mt-1 text-xl font-bold text-slate-900 dark:text-stone-100">
        影響賣家決策的五大變數
      </h3>

      <div class="mt-5 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
        <div class="space-y-3">
          <div class="flex flex-wrap gap-2">
            <button
              v-for="factor in supplyFactors"
              :key="factor.id"
              type="button"
              class="rounded-lg border px-3 py-2 text-xs font-semibold transition-all"
              :class="
                selectedFactorId === factor.id
                  ? 'border-amber-500 bg-amber-600 text-white shadow-sm'
                  : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-700 dark:text-stone-300 hover:border-amber-300 dark:hover:border-amber-700 hover:bg-white dark:hover:bg-stone-900'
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
                    ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300'
                    : activeFactor.shiftDir === 'right'
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                "
              >
                {{
                  activeFactor.effectType === 'movement'
                    ? '沿供給曲線移動（供給量變動）'
                    : activeFactor.shiftDir === 'right'
                      ? '供給曲線右移（供給增加）'
                      : '供給曲線左移（供給減少）'
                }}
              </span>
            </div>
            <p class="text-xs font-semibold text-amber-700 dark:text-amber-300">情境：{{ activeFactor.scenario }}</p>
            <p class="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">{{ activeFactor.explanation }}</p>
          </div>
        </div>

        <!-- Dynamic Figure 7 SVG -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
          <svg viewBox="0 0 280 210" class="w-full h-auto select-none">
            <line x1="36" y1="20" x2="36" y2="180" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line x1="36" y1="180" x2="262" y2="180" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <text x="12" y="16" class="fill-slate-500 dark:fill-stone-400 text-[10px] font-bold">價格 (P)</text>
            <text x="220" y="198" class="fill-slate-500 dark:fill-stone-400 text-[10px] font-bold">數量 (Q)</text>

            <!-- Base S1 -->
            <line x1="85" y1="165" x2="205" y2="40" stroke="#d97706" stroke-width="2.5" />
            <text x="208" y="38" class="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">S₁</text>

            <!-- Movement along curve -->
            <template v-if="activeFactor.effectType === 'movement'">
              <circle cx="121" cy="127" r="4.5" fill="#d97706" />
              <text x="129" y="133" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-bold">A ($1.50)</text>
              <circle cx="169" cy="77" r="5" fill="#4f46e5" />
              <text x="177" y="80" class="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-bold">B ($2.50)</text>
              <line x1="127" y1="121" x2="162" y2="85" stroke="#4f46e5" stroke-width="2" stroke-dasharray="3,2" />
            </template>

            <!-- Shift Right -->
            <template v-else-if="activeFactor.shiftDir === 'right'">
              <line x1="130" y1="165" x2="250" y2="40" stroke="#059669" stroke-width="2.5" />
              <text x="253" y="38" class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold">S₂</text>
              <line x1="138" y1="110" x2="180" y2="110" stroke="#059669" stroke-width="2" />
              <polygon points="186,110 177,105 177,115" fill="#059669" />
              <text x="160" y="102" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-bold">供給增加</text>
            </template>

            <!-- Shift Left -->
            <template v-else>
              <line x1="45" y1="165" x2="165" y2="40" stroke="#e11d48" stroke-width="2.5" />
              <text x="168" y="38" class="fill-rose-700 dark:fill-rose-300 text-[11px] font-bold">S₃</text>
              <line x1="145" y1="100" x2="108" y2="100" stroke="#e11d48" stroke-width="2" />
              <polygon points="102,100 111,95 111,105" fill="#e11d48" />
              <text x="124" y="92" text-anchor="middle" class="fill-rose-700 dark:fill-rose-300 text-[10px] font-bold">供給減少</text>
            </template>
          </svg>
        </div>
      </div>
    </div>
  </section>
</template>
