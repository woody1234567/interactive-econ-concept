<script setup lang="ts">
import { Compass, RotateCcw, Sparkles } from 'lucide-vue-next'
import {
  formatDollar,
  getComparativeStaticsOutcome,
  solveShiftedEquilibrium,
  type OutcomeDirection,
  type ShiftDirection
} from '~/utils/ch04Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Sliders in horizontal cone shift units (-6 to +6)
const shiftD = ref(6)
const shiftS = ref(0)
const activePreset = ref<'fig10' | 'fig11' | 'fig12a' | 'fig12b' | 'custom'>('fig10')

const baseEq = solveShiftedEquilibrium(0, 0) // P* = $2.00, Q* = 7
const newEq = computed(() => solveShiftedEquilibrium(shiftD.value, shiftS.value))

const demandDir = computed<ShiftDirection>(() =>
  shiftD.value > 0 ? 'increase' : shiftD.value < 0 ? 'decrease' : 'none'
)
const supplyDir = computed<ShiftDirection>(() =>
  shiftS.value > 0 ? 'increase' : shiftS.value < 0 ? 'decrease' : 'none'
)

const matrixOutcome = computed(() =>
  getComparativeStaticsOutcome(demandDir.value, supplyDir.value)
)

function applyPreset(preset: 'fig10' | 'fig11' | 'fig12a' | 'fig12b' | 'reset') {
  if (preset === 'fig10') {
    shiftD.value = 6
    shiftS.value = 0
    activePreset.value = 'fig10'
  } else if (preset === 'fig11') {
    shiftD.value = 0
    shiftS.value = -6
    activePreset.value = 'fig11'
  } else if (preset === 'fig12a') {
    shiftD.value = 6
    shiftS.value = -2
    activePreset.value = 'fig12a'
  } else if (preset === 'fig12b') {
    shiftD.value = 2
    shiftS.value = -6
    activePreset.value = 'fig12b'
  } else {
    shiftD.value = 0
    shiftS.value = 0
    activePreset.value = 'custom'
  }
  emit('complete')
}

function selectMatrixCell(d: ShiftDirection, s: ShiftDirection) {
  shiftD.value = d === 'increase' ? 4 : d === 'decrease' ? -4 : 0
  shiftS.value = s === 'increase' ? 4 : s === 'decrease' ? -4 : 0
  activePreset.value = 'custom'
  emit('complete')
}

// SVG helpers (viewBox 0 0 400 260), Q in [0, 18], P in [0, 3.5]
function xPos(q: number) {
  return 54 + (q / 18) * 316
}
function yPos(p: number) {
  return 222 - (p / 3.5) * 194
}

// Endpoints for linear D(P) = 19 - 6P + shiftD, clamped within visible box
function demandLineEndpoints(shift: number) {
  const pTop = Math.min(3.4, (19 + shift) / 6)
  const qTop = Math.max(0, 19 - 6 * pTop + shift)
  const pBot = Math.max(0.1, (19 + shift - 17.5) / 6)
  const qBot = Math.min(17.5, 19 - 6 * pBot + shift)
  return { x1: xPos(qTop), y1: yPos(pTop), x2: xPos(qBot), y2: yPos(pBot) }
}

// Endpoints for linear S(P) = 6P - 5 + shiftS, clamped within visible box
function supplyLineEndpoints(shift: number) {
  const pBot = Math.max(0.2, (5 - shift) / 6)
  const qBot = Math.max(0, 6 * pBot - 5 + shift)
  const pTop = Math.min(3.4, (17.5 + 5 - shift) / 6)
  const qTop = Math.min(17.5, 6 * pTop - 5 + shift)
  return { x1: xPos(qBot), y1: yPos(pBot), x2: xPos(qTop), y2: yPos(pTop) }
}

const d1Line = demandLineEndpoints(0)
const s1Line = supplyLineEndpoints(0)
const d2Line = computed(() => demandLineEndpoints(shiftD.value))
const s2Line = computed(() => supplyLineEndpoints(shiftS.value))

function formatOutcomeBadge(dir: OutcomeDirection): { label: string; cls: string } {
  if (dir === 'up') return { label: '上升 ↑', cls: 'text-emerald-700 dark:text-emerald-300 font-bold' }
  if (dir === 'down') return { label: '下降 ↓', cls: 'text-rose-700 dark:text-rose-300 font-bold' }
  if (dir === 'ambiguous') return { label: '不確定 ?', cls: 'text-amber-700 dark:text-amber-300 font-bold' }
  return { label: '不變 —', cls: 'text-slate-500 dark:text-stone-400' }
}

const directions: Array<{ key: ShiftDirection; label: string }> = [
  { key: 'none', label: '不變' },
  { key: 'increase', label: '增加 (右移)' },
  { key: 'decrease', label: '減少 (左移)' }
]
</script>

<template>
  <section id="sec-comparative" class="scroll-mt-24 space-y-6">
    <!-- Part A: Three Steps + Figures 10, 11, 12 Sandbox -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            <Compass class="h-4 w-4" />
            <span>均衡變動 · 比較靜態三步驟分析法</span>
          </div>
          <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
            均衡變動三步驟與雙曲線移動實驗室
          </h2>
        </div>

        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
          @click="applyPreset('reset')"
        >
          <RotateCcw class="h-3.5 w-3.5" />
          重設為無移動
        </button>
      </div>

      <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
          情境故事 · 當熱浪與颶風同時襲擊冰淇淋市場
        </div>
        原本小鎮的冰淇淋市場平靜地停在均衡點 <strong>E₁（每支 $2.00、成交 7 支）</strong>。突然之間，今年夏天碰上破紀錄的酷熱天氣（大家超想吃冰），或者遠方颶風摧毀甘蔗田導致糖價飆漲（做冰成本暴增），甚至兩件事在同一個月一起發生！面對突發事件，經濟學家都用下面這套「三步驟分析法」來預測新價格與新銷量：
      </div>

      <!-- Table 3: Three Steps Banner -->
      <div class="mt-4 grid gap-3 sm:grid-cols-3">
        <div class="rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/35 p-3.5 text-xs">
          <div class="font-bold text-indigo-800 dark:text-indigo-300">Step 1 · 判斷移動哪條線</div>
          <p class="mt-1 text-slate-700 dark:text-stone-300">事件影響的是供給曲線、需求曲線，還是兩者皆受影響？</p>
        </div>
        <div class="rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/35 p-3.5 text-xs">
          <div class="font-bold text-indigo-800 dark:text-indigo-300">Step 2 · 判斷移動方向</div>
          <p class="mt-1 text-slate-700 dark:text-stone-300">曲線是向右移動（增加）還是向左移動（減少）？</p>
        </div>
        <div class="rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/35 p-3.5 text-xs">
          <div class="font-bold text-indigo-800 dark:text-indigo-300">Step 3 · 比較新舊均衡</div>
          <p class="mt-1 text-slate-700 dark:text-stone-300">對照原均衡 E₁ 與新均衡 E₂，判讀 P* 與 Q* 的變化。</p>
        </div>
      </div>

      <!-- Textbook Presets -->
      <div class="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          class="rounded-lg border px-3 py-2 text-xs font-semibold transition-all"
          :class="
            activePreset === 'fig10'
              ? 'border-indigo-500 bg-indigo-600 text-white shadow-sm'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-700 dark:text-stone-300 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="applyPreset('fig10')"
        >
          情境一：炎熱夏天（需求右移）
        </button>
        <button
          type="button"
          class="rounded-lg border px-3 py-2 text-xs font-semibold transition-all"
          :class="
            activePreset === 'fig11'
              ? 'border-amber-500 bg-amber-600 text-white shadow-sm'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-700 dark:text-stone-300 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="applyPreset('fig11')"
        >
          情境二：颶風糖價大漲（供給左移）
        </button>
        <button
          type="button"
          class="rounded-lg border px-3 py-2 text-xs font-semibold transition-all"
          :class="
            activePreset === 'fig12a'
              ? 'border-emerald-500 bg-emerald-600 text-white shadow-sm'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-700 dark:text-stone-300 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="applyPreset('fig12a')"
        >
          情境三 A：熱浪＋颶風（需求大增、供給小減）
        </button>
        <button
          type="button"
          class="rounded-lg border px-3 py-2 text-xs font-semibold transition-all"
          :class="
            activePreset === 'fig12b'
              ? 'border-rose-500 bg-rose-600 text-white shadow-sm'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-700 dark:text-stone-300 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="applyPreset('fig12b')"
        >
          情境三 B：熱浪＋颶風（需求小增、供給大減）
        </button>
      </div>

      <!-- Sliders + SVG -->
      <div class="mt-5 grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-start">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
          <svg viewBox="0 0 400 260" class="w-full h-auto select-none">
            <line x1="54" y1="20" x2="54" y2="222" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
            <line x1="54" y1="222" x2="380" y2="222" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
            <text x="10" y="16" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-bold">價格 ($)</text>
            <text x="310" y="250" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-bold">冰淇淋數量 (支)</text>

            <!-- Original Curves (dashed when shifted) -->
            <line
              :x1="d1Line.x1"
              :y1="d1Line.y1"
              :x2="d1Line.x2"
              :y2="d1Line.y2"
              stroke="#6366f1"
              :stroke-opacity="shiftD === 0 ? 1 : 0.35"
              :stroke-dasharray="shiftD === 0 ? undefined : '4,3'"
              stroke-width="2.2"
            />
            <line
              :x1="s1Line.x1"
              :y1="s1Line.y1"
              :x2="s1Line.x2"
              :y2="s1Line.y2"
              stroke="#d97706"
              :stroke-opacity="shiftS === 0 ? 1 : 0.35"
              :stroke-dasharray="shiftS === 0 ? undefined : '4,3'"
              stroke-width="2.2"
            />

            <!-- Shifted Demand D2 -->
            <line
              v-if="shiftD !== 0"
              :x1="d2Line.x1"
              :y1="d2Line.y1"
              :x2="d2Line.x2"
              :y2="d2Line.y2"
              stroke="#4f46e5"
              stroke-width="2.8"
            />
            <!-- Shifted Supply S2 -->
            <line
              v-if="shiftS !== 0"
              :x1="s2Line.x1"
              :y1="s2Line.y1"
              :x2="s2Line.x2"
              :y2="s2Line.y2"
              stroke="#d97706"
              stroke-width="2.8"
            />

            <!-- Initial Equilibrium E1 -->
            <line x1="54" :y1="yPos(baseEq.price)" :x2="xPos(baseEq.quantity)" :y2="yPos(baseEq.price)" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="3,3" stroke-width="1" />
            <line :x1="xPos(baseEq.quantity)" :y1="yPos(baseEq.price)" :x2="xPos(baseEq.quantity)" y2="222" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="3,3" stroke-width="1" />
            <circle :cx="xPos(baseEq.quantity)" :cy="yPos(baseEq.price)" r="4.5" fill="var(--econ-svg-muted-slate)" />
            <text :x="xPos(baseEq.quantity) + 6" :y="yPos(baseEq.price) + 12" class="fill-slate-600 dark:fill-stone-300 text-[9px] font-bold">
              E₁ ($2.00, 7)
            </text>

            <!-- New Equilibrium E2 -->
            <template v-if="shiftD !== 0 || shiftS !== 0">
              <line x1="54" :y1="yPos(newEq.price)" :x2="xPos(newEq.quantity)" :y2="yPos(newEq.price)" stroke="#059669" stroke-dasharray="3,3" stroke-width="1.4" />
              <line :x1="xPos(newEq.quantity)" :y1="yPos(newEq.price)" :x2="xPos(newEq.quantity)" y2="222" stroke="#059669" stroke-dasharray="3,3" stroke-width="1.4" />
              <circle :cx="xPos(newEq.quantity)" :cy="yPos(newEq.price)" r="5.5" fill="#059669" stroke="var(--econ-svg-point-stroke)" stroke-width="1.8" />
              <text x="48" :y="yPos(newEq.price) + 3" text-anchor="end" class="fill-emerald-700 dark:fill-emerald-300 text-[9px] font-mono font-bold">
                {{ formatDollar(newEq.price) }}
              </text>
              <text :x="xPos(newEq.quantity)" y="236" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 text-[9px] font-mono font-bold">
                {{ newEq.quantity }}
              </text>
              <text :x="xPos(newEq.quantity) + 8" :y="yPos(newEq.price) - 6" class="fill-emerald-800 dark:fill-emerald-300 text-[10px] font-bold">
                E₂
              </text>
            </template>
          </svg>
        </div>

        <!-- Sliders & Readout -->
        <div class="space-y-4">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
            <div>
              <div class="flex justify-between text-xs font-bold text-indigo-800 dark:text-indigo-300">
                <span>需求曲線移動幅度 (ΔD)</span>
                <span class="font-mono">{{ shiftD > 0 ? `+${shiftD}` : shiftD }} 支</span>
              </div>
              <input
                v-model.number="shiftD"
                type="range"
                min="-6"
                max="6"
                step="1"
                class="econ-slider mt-2"
                @input="activePreset = 'custom'; emit('complete')"
              >
              <div class="mt-1 flex justify-between text-[10px] text-slate-400 dark:text-stone-500">
                <span>左移 (減少)</span>
                <span>0</span>
                <span>右移 (增加)</span>
              </div>
            </div>

            <div>
              <div class="flex justify-between text-xs font-bold text-amber-800 dark:text-amber-300">
                <span>供給曲線移動幅度 (ΔS)</span>
                <span class="font-mono">{{ shiftS > 0 ? `+${shiftS}` : shiftS }} 支</span>
              </div>
              <input
                v-model.number="shiftS"
                type="range"
                min="-6"
                max="6"
                step="1"
                class="econ-slider-amber mt-2"
                @input="activePreset = 'custom'; emit('complete')"
              >
              <div class="mt-1 flex justify-between text-[10px] text-slate-400 dark:text-stone-500">
                <span>左移 (減少)</span>
                <span>0</span>
                <span>右移 (增加)</span>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
              <div class="text-[11px] font-bold text-slate-500 dark:text-stone-400">新均衡價格 (P*)</div>
              <div class="mt-1 font-mono text-xl font-extrabold text-slate-900 dark:text-stone-100">
                {{ formatDollar(newEq.price) }}
              </div>
              <div class="text-[11px] text-slate-500 dark:text-stone-400">
                原為 $2.00（理論方向：<span :class="formatOutcomeBadge(matrixOutcome.priceEffect).cls">{{ formatOutcomeBadge(matrixOutcome.priceEffect).label }}</span>）
              </div>
            </div>
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
              <div class="text-[11px] font-bold text-slate-500 dark:text-stone-400">新均衡數量 (Q*)</div>
              <div class="mt-1 font-mono text-xl font-extrabold text-slate-900 dark:text-stone-100">
                {{ newEq.quantity }} <span class="text-xs font-normal">支</span>
              </div>
              <div class="text-[11px] text-slate-500 dark:text-stone-400">
                原為 7 支（理論方向：<span :class="formatOutcomeBadge(matrixOutcome.quantityEffect).cls">{{ formatOutcomeBadge(matrixOutcome.quantityEffect).label }}</span>）
              </div>
            </div>
          </div>

          <div class="rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/35 p-3.5 text-xs leading-relaxed text-slate-700 dark:text-stone-300">
            <div class="flex items-center gap-1.5 font-bold text-indigo-900 dark:text-indigo-200 mb-1">
              <Sparkles class="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              經濟學解讀
            </div>
            {{ matrixOutcome.summaryZh }}
          </div>
        </div>
      </div>
    </div>

    <!-- Part B: Table 4 Interactive 3x3 Matrix -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
        比較靜態速查 · 供需變動結果總整理矩陣
      </div>
      <h3 class="mt-1 text-xl font-bold text-slate-900 dark:text-stone-100">
        點選九宮格任意情境，即時連動上方圖表
      </h3>

      <div class="mt-4 overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
        <table class="w-full text-center text-xs">
          <thead class="bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300">
            <tr>
              <th class="px-3 py-3 text-left font-bold">需求 ＼ 供給</th>
              <th v-for="col in directions" :key="col.key" class="px-3 py-3 font-bold">
                供給{{ col.label }}
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-200 dark:divide-stone-800 bg-white dark:bg-stone-900">
            <tr v-for="row in directions" :key="row.key">
              <th class="bg-stone-50 dark:bg-stone-800/60 px-3 py-3 text-left font-bold text-slate-700 dark:text-stone-300">
                需求{{ row.label }}
              </th>
              <td
                v-for="col in directions"
                :key="col.key"
                class="p-2"
              >
                <button
                  type="button"
                  class="w-full rounded-lg border px-2.5 py-2.5 text-xs transition-all"
                  :class="
                    demandDir === row.key && supplyDir === col.key
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 ring-2 ring-indigo-200 dark:ring-indigo-800'
                      : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-stone-50 dark:hover:bg-stone-800/60'
                  "
                  @click="selectMatrixCell(row.key, col.key)"
                >
                  <div>
                    P:
                    <span :class="formatOutcomeBadge(getComparativeStaticsOutcome(row.key, col.key).priceEffect).cls">
                      {{ formatOutcomeBadge(getComparativeStaticsOutcome(row.key, col.key).priceEffect).label }}
                    </span>
                  </div>
                  <div class="mt-0.5">
                    Q:
                    <span :class="formatOutcomeBadge(getComparativeStaticsOutcome(row.key, col.key).quantityEffect).cls">
                      {{ formatOutcomeBadge(getComparativeStaticsOutcome(row.key, col.key).quantityEffect).label }}
                    </span>
                  </div>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
