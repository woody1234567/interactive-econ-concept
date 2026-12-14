<script setup lang="ts">
import { RotateCcw, TrendingUp } from 'lucide-vue-next'
import {
  DEFAULT_PPF_PARAMS,
  TEXTBOOK_PPF_POINTS,
  formatNumber,
  generatePpfCurvePoints,
  ppfAverageOpportunityCostOfCar,
  ppfComputersForCars,
  ppfMarginalOpportunityCostOfCar
} from '~/utils/ch02Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const carsSlider = ref(600)
const computerTechMax = ref(DEFAULT_PPF_PARAMS.maxComputers) // 3000 -> 4000 for Figure 3
const selectedPointId = ref<'A' | 'B' | 'C' | 'D' | 'E' | 'F' | null>('A')

const currentParams = computed(() => ({
  maxCars: DEFAULT_PPF_PARAMS.maxCars,
  maxComputers: computerTechMax.value
}))

const hasTechShift = computed(() => computerTechMax.value > DEFAULT_PPF_PARAMS.maxComputers)

const currentComputers = computed(() =>
  Math.round(ppfComputersForCars(carsSlider.value, currentParams.value))
)

const marginalOc = computed(() =>
  ppfMarginalOpportunityCostOfCar(carsSlider.value, currentParams.value)
)

const abAvgOc = computed(() =>
  ppfAverageOpportunityCostOfCar(600, 700, DEFAULT_PPF_PARAMS)
)

const selectedTextbookPoint = computed(() =>
  TEXTBOOK_PPF_POINTS.find((p) => p.id === selectedPointId.value) ?? null
)

// SVG coordinate mapping (viewBox 0 0 420 290)
const X0 = 56
const Y0 = 244
const PLOT_W = 330
const PLOT_H = 212
const MAX_X_AXIS = 1100
const MAX_Y_AXIS = 4200

function toSvgX(cars: number): number {
  return X0 + (cars / MAX_X_AXIS) * PLOT_W
}

function toSvgY(computers: number): number {
  return Y0 - (computers / MAX_Y_AXIS) * PLOT_H
}

const baseCurvePath = computed(() => {
  const pts = generatePpfCurvePoints(DEFAULT_PPF_PARAMS, 60)
  return pts
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(p.cars).toFixed(1)} ${toSvgY(p.computers).toFixed(1)}`)
    .join(' ')
})

const baseAreaPath = computed(() => {
  return `${baseCurvePath.value} L ${toSvgX(1000).toFixed(1)} ${Y0} L ${X0} ${Y0} Z`
})

const shiftedCurvePath = computed(() => {
  const pts = generatePpfCurvePoints(currentParams.value, 60)
  return pts
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(p.cars).toFixed(1)} ${toSvgY(p.computers).toFixed(1)}`)
    .join(' ')
})

// Tangent line segment at current slider position
const tangentLine = computed(() => {
  const x = carsSlider.value
  const y = ppfComputersForCars(x, currentParams.value)
  const slope = -marginalOc.value
  const dx = 140
  const x1 = Math.max(0, x - dx)
  const y1 = y + slope * (x1 - x)
  const x2 = Math.min(MAX_X_AXIS, x + dx)
  const y2 = y + slope * (x2 - x)
  return {
    x1: toSvgX(x1),
    y1: toSvgY(Math.min(MAX_Y_AXIS, Math.max(0, y1))),
    x2: toSvgX(x2),
    y2: toSvgY(Math.min(MAX_Y_AXIS, Math.max(0, y2)))
  }
})

function selectPoint(id: 'A' | 'B' | 'C' | 'D' | 'E' | 'F') {
  selectedPointId.value = id
  const pt = TEXTBOOK_PPF_POINTS.find((p) => p.id === id)
  if (pt && pt.status === 'efficient') {
    carsSlider.value = pt.cars
  }
  emit('complete')
}

function triggerFigure3Shift() {
  computerTechMax.value = 4000
  carsSlider.value = 650
  selectedPointId.value = null
  emit('complete')
}

function resetDefaults() {
  carsSlider.value = 600
  computerTechMax.value = DEFAULT_PPF_PARAMS.maxComputers
  selectedPointId.value = 'A'
}
</script>

<template>
  <section id="sec-ppf" class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          <TrendingUp class="h-4 w-4" />
          <span>經濟模型二 · 生產可能邊界 (Production Possibilities Frontier)</span>
        </div>
        <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
          第二個經濟模型：生產可能邊界（PPF）與機會成本
        </h2>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
        @click="resetDefaults"
      >
        <RotateCcw class="h-3.5 w-3.5" />
        重設預設值
      </button>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        情境故事 · 假設全國只有「汽車」與「電腦」兩個產業
      </div>
      真實經濟體生產成千上萬種商品，很難直接畫成圖。讓我們做一個簡化假設：想像一個國家把所有的工人、工廠與機器，全部只投入生產<strong>汽車</strong>與<strong>電腦</strong>。如果全國全力造車，最多能造 1,000 輛（但電腦為 0）；如果全力造電腦，最多能造 3,000 台（但汽車為 0）。有趣的是，當我們想在兩者間重新分配資源時，把原本最擅長組裝汽車的技師調去寫程式，或把電腦工程師硬拉去裝輪胎，轉換效率會越來越差——這就是為什麼邊界會是一條<strong>向外彎曲的弧線</strong>，而不是直線！
    </div>

    <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
      這條弧線稱為<strong>生產可能邊界（Production Possibilities Frontier, PPF）</strong>，代表經濟體在現有資源與技術下的產出極限。線上的點代表「有效率」、線內代表「無效率（有資源閒置）」、線外則是「目前做不到」。因為資源具專業化特性，PPF 向外凸出代表<strong>機會成本遞增</strong>：從 A(600, 2,200) 移至 B(700, 2,000) 時，平均每多造 1 輛車須放棄 {{ abAvgOc.toFixed(1) }} 台電腦。
    </p>

    <div class="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-start">
      <!-- Interactive SVG Graph -->
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
        <svg viewBox="0 0 420 290" class="w-full h-auto select-none">
          <!-- Grid lines -->
          <g stroke="var(--econ-svg-grid)" stroke-dasharray="3 3" stroke-width="1">
            <line :x1="X0" :y1="toSvgY(1000)" :x2="X0 + PLOT_W" :y2="toSvgY(1000)" />
            <line :x1="X0" :y1="toSvgY(2000)" :x2="X0 + PLOT_W" :y2="toSvgY(2000)" />
            <line :x1="X0" :y1="toSvgY(3000)" :x2="X0 + PLOT_W" :y2="toSvgY(3000)" />
            <line :x1="X0" :y1="toSvgY(4000)" :x2="X0 + PLOT_W" :y2="toSvgY(4000)" />
            <line :x1="toSvgX(300)" :y1="Y0" :x2="toSvgX(300)" :y2="Y0 - PLOT_H" />
            <line :x1="toSvgX(600)" :y1="Y0" :x2="toSvgX(600)" :y2="Y0 - PLOT_H" />
            <line :x1="toSvgX(1000)" :y1="Y0" :x2="toSvgX(1000)" :y2="Y0 - PLOT_H" />
          </g>

          <!-- Feasible shaded region -->
          <path :d="baseAreaPath" fill="var(--econ-svg-area-indigo)" fill-opacity="0.35" />

          <!-- Axes -->
          <line :x1="X0" :y1="Y0" :x2="X0 + PLOT_W + 10" :y2="Y0" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
          <line :x1="X0" :y1="Y0" :x2="X0" :y2="Y0 - PLOT_H - 12" stroke="var(--econ-svg-axis)" stroke-width="1.8" />

          <!-- Axis ticks & labels -->
          <text x="20" y="22" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-bold">電腦產量 (台)</text>
          <text :x="X0 + PLOT_W" :y="Y0 + 34" text-anchor="end" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-bold">
            汽車產量 (輛)
          </text>

          <g class="fill-slate-500 dark:fill-stone-400 text-[9px] font-mono">
            <text :x="X0 - 6" :y="Y0 + 3" text-anchor="end">0</text>
            <text :x="X0 - 6" :y="toSvgY(1000) + 3" text-anchor="end">1,000</text>
            <text :x="X0 - 6" :y="toSvgY(2000) + 3" text-anchor="end">2,000</text>
            <text :x="X0 - 6" :y="toSvgY(3000) + 3" text-anchor="end">3,000</text>
            <text :x="X0 - 6" :y="toSvgY(4000) + 3" text-anchor="end">4,000</text>

            <text :x="toSvgX(300)" :y="Y0 + 14" text-anchor="middle">300</text>
            <text :x="toSvgX(600)" :y="Y0 + 14" text-anchor="middle">600</text>
            <text :x="toSvgX(700)" :y="Y0 + 14" text-anchor="middle">700</text>
            <text :x="toSvgX(1000)" :y="Y0 + 14" text-anchor="middle">1,000</text>
          </g>

          <!-- Original PPF Curve -->
          <path
            :d="baseCurvePath"
            fill="none"
            stroke="#4f46e5"
            :stroke-width="hasTechShift ? 2 : 3"
            :stroke-dasharray="hasTechShift ? '5 4' : undefined"
          />

          <!-- Shifted PPF Curve (Figure 3) -->
          <path
            v-if="hasTechShift"
            :d="shiftedCurvePath"
            fill="none"
            stroke="#059669"
            stroke-width="3"
          />

          <!-- Tangent Slope Line -->
          <line
            :x1="tangentLine.x1"
            :y1="tangentLine.y1"
            :x2="tangentLine.x2"
            :y2="tangentLine.y2"
            stroke="#d97706"
            stroke-width="1.6"
            stroke-dasharray="4 3"
          />

          <!-- Dashed guide lines for active slider point -->
          <line
            :x1="toSvgX(carsSlider)"
            :y1="toSvgY(currentComputers)"
            :x2="toSvgX(carsSlider)"
            :y2="Y0"
            stroke="#6366f1"
            stroke-width="1"
            stroke-dasharray="3 2"
          />
          <line
            :x1="X0"
            :y1="toSvgY(currentComputers)"
            :x2="toSvgX(carsSlider)"
            :y2="toSvgY(currentComputers)"
            stroke="#6366f1"
            stroke-width="1"
            stroke-dasharray="3 2"
          />

          <!-- Textbook Points A, B, C, D, E, F -->
          <g v-for="pt in TEXTBOOK_PPF_POINTS" :key="pt.id" class="cursor-pointer" @click="selectPoint(pt.id)">
            <circle
              :cx="toSvgX(pt.cars)"
              :cy="toSvgY(pt.computers)"
              :r="selectedPointId === pt.id ? 6 : 4"
              :fill="
                pt.status === 'infeasible'
                  ? '#e11d48'
                  : pt.status === 'inefficient'
                    ? '#d97706'
                    : '#4f46e5'
              "
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="1.5"
            />
            <text
              :x="toSvgX(pt.cars) + (pt.id === 'E' ? 9 : 7)"
              :y="toSvgY(pt.computers) - 6"
              class="text-[10px] font-bold"
              :class="
                pt.status === 'infeasible'
                  ? 'fill-rose-700 dark:fill-rose-300'
                  : pt.status === 'inefficient'
                    ? 'fill-amber-700 dark:fill-amber-300'
                    : 'fill-slate-800 dark:fill-stone-200'
              "
            >
              {{ pt.id }}
            </text>
          </g>

          <!-- Figure 3 Point G(650, 2300) when shifted -->
          <g v-if="hasTechShift">
            <circle
              :cx="toSvgX(650)"
              :cy="toSvgY(2300)"
              r="5.5"
              fill="#059669"
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="1.5"
            />
            <text :x="toSvgX(650) + 8" :y="toSvgY(2300) - 6" class="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-bold">
              G (650, 2300)
            </text>
          </g>

          <!-- Active Slider Handle Point -->
          <circle
            :cx="toSvgX(carsSlider)"
            :cy="toSvgY(currentComputers)"
            r="6.5"
            fill="#f59e0b"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="2"
          />
        </svg>

        <div class="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-stone-400">
          <span>虛線橘線 = 切線斜率（邊際機會成本）</span>
          <span v-if="hasTechShift" class="font-semibold text-emerald-700 dark:text-emerald-300">
            綠線 = 電腦科技進步後的新 PPF
          </span>
        </div>
      </div>

      <!-- Controls & Readouts -->
      <div class="space-y-4">
        <!-- Slider 1: Move along PPF -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4">
          <div class="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-stone-200">
            <span>沿著 PPF 移動：汽車產量</span>
            <span class="font-mono text-indigo-700 dark:text-indigo-300">{{ formatNumber(carsSlider) }} 輛</span>
          </div>
          <input
            v-model.number="carsSlider"
            type="range"
            min="0"
            max="1000"
            step="10"
            class="econ-slider mt-2"
            @input="selectedPointId = null; emit('complete')"
          />

          <div class="mt-3 grid grid-cols-2 gap-2.5">
            <div class="rounded-lg bg-white dark:bg-stone-900 p-2.5 border border-stone-200 dark:border-stone-800">
              <div class="text-[11px] text-slate-500 dark:text-stone-400">對應電腦最大產量</div>
              <div class="mt-0.5 font-mono text-base font-extrabold text-indigo-700 dark:text-indigo-300">
                {{ formatNumber(currentComputers) }} 台
              </div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 p-2.5 border border-amber-200 dark:border-amber-800/70">
              <div class="text-[11px] text-amber-700 dark:text-amber-300">多造 1 輛車的機會成本</div>
              <div class="mt-0.5 font-mono text-base font-extrabold text-amber-700 dark:text-amber-300">
                {{ marginalOc.toFixed(2) }} 台電腦
              </div>
            </div>
          </div>
        </div>

        <!-- Slider 2: Computer Tech Advance (Figure 3) -->
        <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-4">
          <div class="flex items-center justify-between text-xs font-bold text-emerald-900 dark:text-emerald-200">
            <span>模擬：電腦產業技術進步</span>
            <span class="font-mono">{{ formatNumber(computerTechMax) }} 台上限</span>
          </div>
          <input
            v-model.number="computerTechMax"
            type="range"
            min="3000"
            max="4000"
            step="100"
            class="econ-slider-emerald mt-2"
            @input="emit('complete')"
          />
          <div class="mt-2 flex items-center justify-between gap-2">
            <p class="text-[11px] text-emerald-800 dark:text-emerald-300 leading-relaxed">
              汽車上限維持 1,000 輛，但電腦產能外移使社會能從 A 成長至 G，兩種商品同時增加！
            </p>
            <button
              type="button"
              class="shrink-0 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
              @click="triggerFigure3Shift"
            >
              套用技術進步
            </button>
          </div>
        </div>

        <!-- Textbook Points A-F Inspector -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
          <div class="text-xs font-bold text-slate-800 dark:text-stone-200 mb-2">點擊檢視圖上各關鍵點位（有效率／無效率／不可行）：</div>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="pt in TEXTBOOK_PPF_POINTS"
              :key="pt.id"
              type="button"
              class="rounded-lg border px-2.5 py-1 text-xs font-bold transition-all"
              :class="
                selectedPointId === pt.id
                  ? 'border-indigo-500 bg-indigo-600 text-white'
                  : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
              "
              @click="selectPoint(pt.id)"
            >
              點 {{ pt.id }}
            </button>
          </div>

          <div
            v-if="selectedTextbookPoint"
            class="mt-3 rounded-lg p-3 text-xs leading-relaxed border"
            :class="
              selectedTextbookPoint.status === 'efficient'
                ? 'border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/60 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100'
                : selectedTextbookPoint.status === 'inefficient'
                  ? 'border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/35 text-amber-950 dark:text-amber-100'
                  : 'border-rose-200 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/35 text-rose-950 dark:text-rose-100'
            "
          >
            <div class="font-bold">{{ selectedTextbookPoint.label }}</div>
            <p class="mt-1">{{ selectedTextbookPoint.description }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
