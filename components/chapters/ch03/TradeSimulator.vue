<script setup lang="ts">
import { ArrowRightLeft, CheckCircle2, RotateCcw, Sparkles, TriangleAlert } from 'lucide-vue-next'
import {
  DEFAULT_FRANK,
  DEFAULT_ROSE,
  getMaxOutputs,
  simulateTrade
} from '~/utils/ch03Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const frankTradeMeatHours = ref(0) // Textbook: 0h meat, 8h potatoes -> 32 potatoes
const roseTradeMeatHours = ref(6)  // Textbook: 6h meat, 2h potatoes -> 18 meat, 12 potatoes
const meatFromRoseToFrank = ref(5)
const potatoesFromFrankToRose = ref(15)

const frankMax = getMaxOutputs(DEFAULT_FRANK)
const roseMax = getMaxOutputs(DEFAULT_ROSE)

const sim = computed(() =>
  simulateTrade({
    frank: DEFAULT_FRANK,
    rose: DEFAULT_ROSE,
    frankAutarkyMeatHours: 4,
    roseAutarkyMeatHours: 4,
    frankTradeMeatHours: frankTradeMeatHours.value,
    roseTradeMeatHours: roseTradeMeatHours.value,
    meatFromRoseToFrank: meatFromRoseToFrank.value,
    potatoesFromFrankToRose: potatoesFromFrankToRose.value
  })
)

const impliedPrice = computed(() => {
  if (meatFromRoseToFrank.value <= 0) return '—'
  return (potatoesFromFrankToRose.value / meatFromRoseToFrank.value).toFixed(2).replace(/\.?0+$/, '')
})

function applyTextbookDeal() {
  frankTradeMeatHours.value = 0
  roseTradeMeatHours.value = 6
  meatFromRoseToFrank.value = 5
  potatoesFromFrankToRose.value = 15
  emit('complete')
}

function formatDelta(val: number) {
  if (val > 0) return `+${val} oz`
  if (val < 0) return `${val} oz`
  return '0 oz'
}

// SVG helpers
const PAD_L = 42
const PAD_R = 18
const PAD_T = 18
const PAD_B = 34
const W = 320
const H = 220
const PLOT_W = W - PAD_L - PAD_R
const PLOT_H = H - PAD_T - PAD_B

function mapX(val: number, maxVal: number) {
  return PAD_L + (Math.max(0, val) / maxVal) * PLOT_W
}
function mapY(val: number, maxVal: number) {
  return H - PAD_B - (Math.max(0, val) / maxVal) * PLOT_H
}
</script>

<template>
  <section id="sec-trade" class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          專業化與貿易 · Specialization and Trade
        </div>
        <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
          專業化與貿易模擬器：如何突破 PPF？
        </h2>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-950/60"
        @click="applyTextbookDeal"
      >
        <RotateCcw class="h-3.5 w-3.5" />
        套用 Rose 的經典提案
      </button>
    </div>

    <div class="mt-4 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        故事轉折 · Rose 敲響了 Frank 的門
      </div>
      原本兩人互不往來，各自每天花 4 小時養牛、4 小時種馬鈴薯：Frank 每天吃到 <strong>4 oz 肉 + 16 oz 馬鈴薯（點 A）</strong>，Rose 吃到 <strong>12 oz 肉 + 24 oz 馬鈴薯（點 B）</strong>。某天早上，Rose 主動敲門向 Frank 提議：「你別再辛苦養牛了！把全部 8 小時專心拿去種馬鈴薯（種出 32 oz）；我改花 6 小時養牛、2 小時種馬鈴薯（產出 18 oz 肉與 12 oz 馬鈴薯）。晚上你拿 <strong>15 oz 馬鈴薯</strong>跟我換 <strong>5 oz 肉</strong>！」Frank 半信半疑——Rose 什麼都比自己快，這筆交易真的不會讓自己吃虧嗎？
    </div>

    <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
      試著動手調整下方工時與交換數量拉桿，親自驗算這個提案，看看兩人的最終消費點 <strong>A*</strong> 與 <strong>B*</strong> 如何奇蹟般地跳出原本的 PPF！
    </p>

    <!-- Status Banner -->
    <div
      class="mt-5 flex items-center gap-3 rounded-xl border p-4 text-sm font-medium"
      :class="
        !sim.isFeasible
          ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50 dark:bg-rose-950/35 text-rose-800 dark:text-rose-300'
          : sim.bothBetterOff
            ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200'
            : 'border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/35 text-amber-900 dark:text-amber-200'
      "
    >
      <CheckCircle2 v-if="sim.bothBetterOff" class="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
      <TriangleAlert v-else class="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
      <div>
        <template v-if="!sim.isFeasible">
          貿易量超過生產量！某一方的消費量變為負值，請調整交換數量或生產工時。
        </template>
        <template v-else-if="sim.bothBetterOff">
          <strong>雙贏貿易（Mutually Beneficial）！</strong>在不增加任何工作時間的前提下，Frank 與 Rose 雙方都消費到了比原本更多的食物，整體經濟大餅從 ({{ sim.totalBefore.meat }} oz 肉, {{ sim.totalBefore.potatoes }} oz 馬鈴薯) 擴大至 ({{ sim.totalAfter.meat }} oz 肉, {{ sim.totalAfter.potatoes }} oz 馬鈴薯)！
        </template>
        <template v-else>
          目前設定尚未讓雙方都比自給自足時更好。試著讓 Frank 多種馬鈴薯、Rose 多產肉，並將交換比例控制在 1 oz 肉換 2~4 oz 馬鈴薯之間！
        </template>
      </div>
    </div>

    <!-- Interactive Controls -->
    <div class="mt-5 grid gap-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 p-4 md:grid-cols-2">
      <div class="space-y-3">
        <div class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-stone-400">步驟 1：調整專業化生產工時</div>
        <div>
          <div class="flex justify-between text-xs font-medium text-slate-700 dark:text-stone-300 mb-1">
            <span>Frank 產肉工時：<strong>{{ frankTradeMeatHours }}h</strong>（種馬鈴薯 {{ 8 - frankTradeMeatHours }}h）</span>
            <span class="font-mono text-indigo-700 dark:text-indigo-300">產出：{{ sim.frankProduction.meat }}肉, {{ sim.frankProduction.potatoes }}薯</span>
          </div>
          <input v-model.number="frankTradeMeatHours" type="range" min="0" max="8" step="0.5" class="econ-slider" @input="emit('complete')" />
        </div>
        <div>
          <div class="flex justify-between text-xs font-medium text-slate-700 dark:text-stone-300 mb-1">
            <span>Rose 產肉工時：<strong>{{ roseTradeMeatHours }}h</strong>（種馬鈴薯 {{ 8 - roseTradeMeatHours }}h）</span>
            <span class="font-mono text-amber-700 dark:text-amber-300">產出：{{ sim.roseProduction.meat }}肉, {{ sim.roseProduction.potatoes }}薯</span>
          </div>
          <input v-model.number="roseTradeMeatHours" type="range" min="0" max="8" step="0.5" class="econ-slider-amber" @input="emit('complete')" />
        </div>
      </div>

      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-stone-400">步驟 2：調整雙方貿易條件</span>
          <span class="inline-flex items-center gap-1 rounded-full bg-white dark:bg-stone-900 px-2.5 py-0.5 text-xs font-mono font-semibold text-slate-700 dark:text-stone-300 border border-stone-200 dark:border-stone-800">
            <ArrowRightLeft class="h-3 w-3 text-indigo-600 dark:text-indigo-400" />
            隱含肉價：{{ impliedPrice }} oz 薯/肉
          </span>
        </div>
        <div>
          <div class="flex justify-between text-xs font-medium text-slate-700 dark:text-stone-300 mb-1">
            <span>Rose 給 Frank 的肉量</span>
            <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">{{ meatFromRoseToFrank }} oz 肉</span>
          </div>
          <input v-model.number="meatFromRoseToFrank" type="range" min="0" max="12" step="0.5" class="econ-slider-emerald" @input="emit('complete')" />
        </div>
        <div>
          <div class="flex justify-between text-xs font-medium text-slate-700 dark:text-stone-300 mb-1">
            <span>Frank 給 Rose 的馬鈴薯量</span>
            <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">{{ potatoesFromFrankToRose }} oz 馬鈴薯</span>
          </div>
          <input v-model.number="potatoesFromFrankToRose" type="range" min="0" max="32" step="1" class="econ-slider-emerald" @input="emit('complete')" />
        </div>
      </div>
    </div>

    <!-- Dual Figure 2 SVG Diagrams -->
    <div class="mt-6 grid gap-6 lg:grid-cols-2">
      <!-- Frank Figure 2(a) -->
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
        <div class="flex items-center justify-between text-xs">
          <span class="font-bold text-indigo-900 dark:text-indigo-200">Frank 的生產與消費</span>
          <span class="font-mono text-emerald-700 dark:text-emerald-300 font-bold">
            A* ({{ sim.frankConsumption.potatoes }}, {{ sim.frankConsumption.meat }})
          </span>
        </div>
        <svg :viewBox="`0 0 ${W} ${H}`" class="mt-2 w-full h-auto">
          <line :x1="PAD_L" :y1="PAD_T" :x2="PAD_L" :y2="H - PAD_B" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <line :x1="PAD_L" :y1="H - PAD_B" :x2="W - PAD_R" :y2="H - PAD_B" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

          <!-- PPF -->
          <line
            :x1="PAD_L"
            :y1="mapY(frankMax.meat, 10)"
            :x2="mapX(frankMax.potatoes, 36)"
            :y2="H - PAD_B"
            stroke="#4f46e5"
            stroke-width="2.5"
          />

          <!-- Trade vector arrow line (Production -> Consumption) -->
          <line
            v-if="sim.isFeasible"
            :x1="mapX(sim.frankProduction.potatoes, 36)"
            :y1="mapY(sim.frankProduction.meat, 10)"
            :x2="mapX(sim.frankConsumption.potatoes, 36)"
            :y2="mapY(sim.frankConsumption.meat, 10)"
            stroke="#10b981"
            stroke-width="2"
            stroke-dasharray="4 3"
          />

          <!-- Point A (No trade) -->
          <circle :cx="mapX(16, 36)" :cy="mapY(4, 10)" r="4.5" fill="var(--econ-svg-muted-slate)" />
          <text :x="mapX(16, 36) - 12" :y="mapY(4, 10) + 12" class="fill-slate-500 dark:fill-stone-400 text-[10px] font-bold">A</text>

          <!-- Production point -->
          <circle
            :cx="mapX(sim.frankProduction.potatoes, 36)"
            :cy="mapY(sim.frankProduction.meat, 10)"
            r="5"
            fill="#f59e0b"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="1.5"
          />

          <!-- Consumption point A* -->
          <circle
            v-if="sim.isFeasible"
            :cx="mapX(sim.frankConsumption.potatoes, 36)"
            :cy="mapY(sim.frankConsumption.meat, 10)"
            r="6"
            fill="#10b981"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="2"
          />
          <text
            v-if="sim.isFeasible"
            :x="mapX(sim.frankConsumption.potatoes, 36) + 8"
            :y="mapY(sim.frankConsumption.meat, 10) - 6"
            class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold"
          >
            A*
          </text>

          <text :x="PAD_L - 6" :y="mapY(8, 10) + 3" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px] font-mono">8</text>
          <text :x="mapX(32, 36)" :y="H - PAD_B + 14" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[10px] font-mono">32</text>
          <text :x="PAD_L" :y="12" class="fill-slate-600 dark:fill-stone-300 text-[10px]">肉類 (oz)</text>
          <text :x="W - PAD_R" :y="H - 5" text-anchor="end" class="fill-slate-600 dark:fill-stone-300 text-[10px]">馬鈴薯 (oz)</text>
        </svg>
        <div class="mt-2 flex flex-wrap gap-3 text-[11px] text-slate-600 dark:text-stone-400">
          <span class="inline-flex items-center gap-1"><span class="h-2.5 w-2.5 rounded-full bg-slate-400 dark:bg-stone-600" /> 無貿易點 A</span>
          <span class="inline-flex items-center gap-1"><span class="h-2.5 w-2.5 rounded-full bg-amber-500" /> 貿易後生產點</span>
          <span class="inline-flex items-center gap-1"><span class="h-2.5 w-2.5 rounded-full bg-emerald-500" /> 貿易後消費點 A*</span>
        </div>
      </div>

      <!-- Rose Figure 2(b) -->
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
        <div class="flex items-center justify-between text-xs">
          <span class="font-bold text-amber-900 dark:text-amber-200">Rose 的生產與消費</span>
          <span class="font-mono text-emerald-700 dark:text-emerald-300 font-bold">
            B* ({{ sim.roseConsumption.potatoes }}, {{ sim.roseConsumption.meat }})
          </span>
        </div>
        <svg :viewBox="`0 0 ${W} ${H}`" class="mt-2 w-full h-auto">
          <line :x1="PAD_L" :y1="PAD_T" :x2="PAD_L" :y2="H - PAD_B" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <line :x1="PAD_L" :y1="H - PAD_B" :x2="W - PAD_R" :y2="H - PAD_B" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

          <!-- PPF -->
          <line
            :x1="PAD_L"
            :y1="mapY(roseMax.meat, 28)"
            :x2="mapX(roseMax.potatoes, 54)"
            :y2="H - PAD_B"
            stroke="#d97706"
            stroke-width="2.5"
          />

          <!-- Trade vector arrow line -->
          <line
            v-if="sim.isFeasible"
            :x1="mapX(sim.roseProduction.potatoes, 54)"
            :y1="mapY(sim.roseProduction.meat, 28)"
            :x2="mapX(sim.roseConsumption.potatoes, 54)"
            :y2="mapY(sim.roseConsumption.meat, 28)"
            stroke="#10b981"
            stroke-width="2"
            stroke-dasharray="4 3"
          />

          <!-- Point B (No trade) -->
          <circle :cx="mapX(24, 54)" :cy="mapY(12, 28)" r="4.5" fill="var(--econ-svg-muted-slate)" />
          <text :x="mapX(24, 54) - 12" :y="mapY(12, 28) + 12" class="fill-slate-500 dark:fill-stone-400 text-[10px] font-bold">B</text>

          <!-- Production point -->
          <circle
            :cx="mapX(sim.roseProduction.potatoes, 54)"
            :cy="mapY(sim.roseProduction.meat, 28)"
            r="5"
            fill="#f59e0b"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="1.5"
          />

          <!-- Consumption point B* -->
          <circle
            v-if="sim.isFeasible"
            :cx="mapX(sim.roseConsumption.potatoes, 54)"
            :cy="mapY(sim.roseConsumption.meat, 28)"
            r="6"
            fill="#10b981"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="2"
          />
          <text
            v-if="sim.isFeasible"
            :x="mapX(sim.roseConsumption.potatoes, 54) + 8"
            :y="mapY(sim.roseConsumption.meat, 28) - 6"
            class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold"
          >
            B*
          </text>

          <text :x="PAD_L - 6" :y="mapY(24, 28) + 3" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px] font-mono">24</text>
          <text :x="mapX(48, 54)" :y="H - PAD_B + 14" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[10px] font-mono">48</text>
          <text :x="PAD_L" :y="12" class="fill-slate-600 dark:fill-stone-300 text-[10px]">肉類 (oz)</text>
          <text :x="W - PAD_R" :y="H - 5" text-anchor="end" class="fill-slate-600 dark:fill-stone-300 text-[10px]">馬鈴薯 (oz)</text>
        </svg>
        <div class="mt-2 flex flex-wrap gap-3 text-[11px] text-slate-600 dark:text-stone-400">
          <span class="inline-flex items-center gap-1"><span class="h-2.5 w-2.5 rounded-full bg-slate-400 dark:bg-stone-600" /> 無貿易點 B</span>
          <span class="inline-flex items-center gap-1"><span class="h-2.5 w-2.5 rounded-full bg-amber-500" /> 貿易後生產點</span>
          <span class="inline-flex items-center gap-1"><span class="h-2.5 w-2.5 rounded-full bg-emerald-500" /> 貿易後消費點 B*</span>
        </div>
      </div>
    </div>

    <!-- Figure 2(c) Summary Table -->
    <div class="mt-6 overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
      <div class="bg-stone-50 dark:bg-stone-800/60 px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-stone-300 border-b border-stone-200 dark:border-stone-800 flex items-center gap-1.5">
        <Sparkles class="h-4 w-4 text-amber-500" />
        貿易利得總表（The Gains from Trade: A Summary）
      </div>
      <table class="w-full text-left text-sm">
        <thead class="bg-stone-50/60 dark:bg-stone-800/60 text-xs text-slate-500 dark:text-stone-400 border-b border-stone-200 dark:border-stone-800">
          <tr>
            <th class="px-4 py-2.5">項目</th>
            <th class="px-4 py-2.5 text-indigo-700 dark:text-indigo-300">Frank：肉類</th>
            <th class="px-4 py-2.5 text-indigo-700 dark:text-indigo-300">Frank：馬鈴薯</th>
            <th class="px-4 py-2.5 text-amber-700 dark:text-amber-300">Rose：肉類</th>
            <th class="px-4 py-2.5 text-amber-700 dark:text-amber-300">Rose：馬鈴薯</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-stone-100 dark:divide-stone-800 font-mono text-xs sm:text-sm">
          <tr>
            <td class="px-4 py-2.5 font-sans font-medium text-slate-700 dark:text-stone-300">無貿易：生產與消費</td>
            <td class="px-4 py-2.5">{{ sim.frankWithoutTrade.meat }} oz</td>
            <td class="px-4 py-2.5">{{ sim.frankWithoutTrade.potatoes }} oz</td>
            <td class="px-4 py-2.5">{{ sim.roseWithoutTrade.meat }} oz</td>
            <td class="px-4 py-2.5">{{ sim.roseWithoutTrade.potatoes }} oz</td>
          </tr>
          <tr>
            <td class="px-4 py-2.5 font-sans font-medium text-slate-700 dark:text-stone-300">有貿易：生產</td>
            <td class="px-4 py-2.5">{{ sim.frankProduction.meat }} oz</td>
            <td class="px-4 py-2.5">{{ sim.frankProduction.potatoes }} oz</td>
            <td class="px-4 py-2.5">{{ sim.roseProduction.meat }} oz</td>
            <td class="px-4 py-2.5">{{ sim.roseProduction.potatoes }} oz</td>
          </tr>
          <tr>
            <td class="px-4 py-2.5 font-sans font-medium text-slate-700 dark:text-stone-300">貿易交換</td>
            <td class="px-4 py-2.5 text-emerald-700 dark:text-emerald-300">獲得 {{ meatFromRoseToFrank }} oz</td>
            <td class="px-4 py-2.5 text-rose-600 dark:text-rose-400">付出 {{ potatoesFromFrankToRose }} oz</td>
            <td class="px-4 py-2.5 text-rose-600 dark:text-rose-400">付出 {{ meatFromRoseToFrank }} oz</td>
            <td class="px-4 py-2.5 text-emerald-700 dark:text-emerald-300">獲得 {{ potatoesFromFrankToRose }} oz</td>
          </tr>
          <tr class="bg-stone-50/50 dark:bg-stone-800/50 font-semibold">
            <td class="px-4 py-2.5 font-sans text-slate-900 dark:text-stone-100">有貿易：最終消費</td>
            <td class="px-4 py-2.5">{{ sim.frankConsumption.meat }} oz</td>
            <td class="px-4 py-2.5">{{ sim.frankConsumption.potatoes }} oz</td>
            <td class="px-4 py-2.5">{{ sim.roseConsumption.meat }} oz</td>
            <td class="px-4 py-2.5">{{ sim.roseConsumption.potatoes }} oz</td>
          </tr>
          <tr class="bg-emerald-50/40 dark:bg-emerald-950/30 font-bold">
            <td class="px-4 py-3 font-sans text-emerald-900 dark:text-emerald-200">貿易利得（消費淨增加）</td>
            <td class="px-4 py-3" :class="sim.frankGain.meat >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'">
              {{ formatDelta(sim.frankGain.meat) }}
            </td>
            <td class="px-4 py-3" :class="sim.frankGain.potatoes >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'">
              {{ formatDelta(sim.frankGain.potatoes) }}
            </td>
            <td class="px-4 py-3" :class="sim.roseGain.meat >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'">
              {{ formatDelta(sim.roseGain.meat) }}
            </td>
            <td class="px-4 py-3" :class="sim.roseGain.potatoes >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'">
              {{ formatDelta(sim.roseGain.potatoes) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
