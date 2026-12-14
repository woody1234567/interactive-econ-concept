<script setup lang="ts">
import { Scale, GraduationCap, RotateCcw, PieChart, Trophy } from 'lucide-vue-next'
import {
  computeCollegeOpportunityCost,
  computeEfficiencyEqualityPie,
  DEFAULT_COLLEGE_INPUT,
  formatUsd,
  PRO_ATHLETE_COLLEGE_INPUT
} from '~/utils/ch01Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Part 1: Principle 1 — Efficiency vs Equality Pie Simulator
const redistributionLevel = ref(25)

const pieModel = computed(() => computeEfficiencyEqualityPie(redistributionLevel.value))

// Compute SVG pie wedge paths dynamically based on pieSize (radius) and sliceShares
const pieRadius = computed(() => 34 + (pieModel.value.pieSize / 100) * 56)

const sliceColors = ['#4f46e5', '#6366f1', '#f59e0b', '#10b981']
const sliceLabels = ['最高所得 25%', '次高所得 25%', '次低所得 25%', '最低所得 25%']

const piePaths = computed(() => {
  const cx = 110
  const cy = 110
  const r = pieRadius.value
  let startAngle = -Math.PI / 2

  return pieModel.value.sliceShares.map((share, idx) => {
    const angle = (share / 100) * Math.PI * 2
    const endAngle = startAngle + angle
    const x1 = cx + r * Math.cos(startAngle)
    const y1 = cy + r * Math.sin(startAngle)
    const x2 = cx + r * Math.cos(endAngle)
    const y2 = cy + r * Math.sin(endAngle)
    const largeArc = angle > Math.PI ? 1 : 0
    const d = `M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`

    const midAngle = startAngle + angle / 2
    const lx = cx + r * 0.62 * Math.cos(midAngle)
    const ly = cy + r * 0.62 * Math.sin(midAngle)

    startAngle = endAngle
    return {
      d,
      color: sliceColors[idx],
      label: sliceLabels[idx],
      share,
      value: pieModel.value.sliceValues[idx],
      lx: lx.toFixed(1),
      ly: ly.toFixed(1)
    }
  })
})

function onPieChange() {
  emit('complete')
}

function resetPie() {
  redistributionLevel.value = 25
}

// Part 2: Principle 2 — College Opportunity Cost Calculator
const tuition = ref(DEFAULT_COLLEGE_INPUT.tuition)
const books = ref(DEFAULT_COLLEGE_INPUT.books)
const collegeRoomBoard = ref(DEFAULT_COLLEGE_INPUT.collegeRoomBoard)
const homeRoomBoard = ref(DEFAULT_COLLEGE_INPUT.homeRoomBoard)
const forgoneWages = ref(DEFAULT_COLLEGE_INPUT.forgoneWages)
const isAthletePreset = ref(false)

const collegeCost = computed(() =>
  computeCollegeOpportunityCost({
    tuition: tuition.value,
    books: books.value,
    collegeRoomBoard: collegeRoomBoard.value,
    homeRoomBoard: homeRoomBoard.value,
    forgoneWages: forgoneWages.value
  })
)

function applyCollegePreset(mode: 'default' | 'athlete') {
  const src = mode === 'athlete' ? PRO_ATHLETE_COLLEGE_INPUT : DEFAULT_COLLEGE_INPUT
  tuition.value = src.tuition
  books.value = src.books
  collegeRoomBoard.value = src.collegeRoomBoard
  homeRoomBoard.value = src.homeRoomBoard
  forgoneWages.value = src.forgoneWages
  isAthletePreset.value = mode === 'athlete'
  emit('complete')
}

function onCostChange() {
  isAthletePreset.value = false
  emit('complete')
}
</script>

<template>
  <section id="sec-tradeoffs" class="scroll-mt-24 space-y-6">
    <!-- Principle 1 Card -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          <Scale class="h-4 w-4" />
          <span>原理 1 · People Face Trade-offs</span>
        </div>
        <button
          type="button"
          class="inline-flex items-center gap-1 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
          @click="resetPie"
        >
          <RotateCcw class="h-3 w-3" />
          重設預設值
        </button>
      </div>

      <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
        天下沒有白吃的午餐：效率（Efficiency）與公平（Equality）的權衡
      </h2>

      <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
          背景故事 · 為什麼得到一樣東西，總得放棄另一樣？
        </div>
        想想一個大學生的週末：多花 1 小時讀經濟學，就少 1 小時讀心理學、打工或睡覺。放大到國家層級也是如此：政府常面臨經典的<strong>「大砲與奶油（Guns and Butter）」</strong>取捨——花越多預算買國防武器（大砲），能用來改善民生消費（奶油）的資源就越少；同樣地，嚴格的環保法規能換來乾淨空氣，卻也可能提高企業成本、壓低薪資與利潤。
      </div>

      <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
        在所有社會取捨中，最常引發政策辯論的是<strong class="text-indigo-700 dark:text-indigo-300">效率（Efficiency）</strong>與<strong class="text-emerald-700 dark:text-emerald-300">公平（Equality）</strong>：把整個經濟想像成一塊大餅，<strong>效率</strong>決定大餅能烤得多大，而<strong>公平</strong>決定大餅切得多均勻。當政府課徵高額累進所得稅、再發放福利補貼給低收入者時，雖然能把餅切得更平均，卻可能降低人們加班與投資的意願——<strong>切得越平均，整塊大餅往往會跟著縮水</strong>。試著拖曳下方滑桿感受這個權衡：
      </p>

      <div class="mt-6 grid gap-6 lg:grid-cols-[240px_1fr] lg:items-center">
        <!-- SVG Pie Visualization -->
        <div class="flex flex-col items-center rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4">
          <svg viewBox="0 0 220 220" class="w-48 h-48 select-none">
            <!-- Reference max pie outline -->
            <circle
              cx="110"
              cy="110"
              r="90"
              fill="none"
              stroke="var(--econ-svg-grid-slate)"
              stroke-width="1.5"
              stroke-dasharray="4 4"
            />
            <g v-for="(slice, idx) in piePaths" :key="idx">
              <path
                :d="slice.d"
                :fill="slice.color"
                stroke="var(--econ-svg-point-stroke)"
                stroke-width="2"
                class="transition-all duration-200"
              />
              <text
                :x="slice.lx"
                :y="slice.ly"
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-white text-[10px] font-bold"
              >
                {{ slice.share }}%
              </text>
            </g>
          </svg>
          <div class="mt-1 text-[11px] text-slate-500 dark:text-stone-400 text-center">
            虛線圓＝最大潛在經濟大餅（100）
          </div>
        </div>

        <!-- Controls & Metrics -->
        <div class="space-y-4">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
            <div class="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-stone-200">
              <span class="flex items-center gap-1.5">
                <PieChart class="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                所得重分配政策強度（累進稅與社會福利）
              </span>
              <span class="font-mono text-indigo-700 dark:text-indigo-300">{{ redistributionLevel }}%</span>
            </div>
            <input
              v-model.number="redistributionLevel"
              type="range"
              min="0"
              max="100"
              step="5"
              class="econ-slider mt-3 w-full"
              @input="onPieChange"
            />
            <div class="mt-1 flex justify-between text-[11px] text-slate-500 dark:text-stone-400">
              <span>0%（純市場分配）</span>
              <span>50%（中度福利國家）</span>
              <span>100%（高度平均主義）</span>
            </div>
          </div>

          <div class="grid gap-3 sm:grid-cols-2">
            <div class="rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/40 p-3.5">
              <div class="text-xs font-semibold text-indigo-700 dark:text-indigo-300">效率指標（經濟大餅總量）</div>
              <div class="mt-1 flex items-baseline gap-2">
                <span class="text-2xl font-extrabold font-mono text-indigo-950 dark:text-indigo-100">{{ pieModel.pieSize }}</span>
                <span class="text-xs text-indigo-600 dark:text-indigo-400">/ 100</span>
              </div>
              <div class="mt-2 h-1.5 w-full rounded-full bg-indigo-200/60 dark:bg-indigo-900/40 overflow-hidden">
                <div class="h-full bg-indigo-600 transition-all" :style="{ width: `${pieModel.pieSize}%` }" />
              </div>
            </div>

            <div class="rounded-xl border border-emerald-100 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/35 p-3.5">
              <div class="text-xs font-semibold text-emerald-700 dark:text-emerald-300">公平指標（分配均勻度）</div>
              <div class="mt-1 flex items-baseline gap-2">
                <span class="text-2xl font-extrabold font-mono text-emerald-950 dark:text-emerald-100">{{ pieModel.equalityIndex }}</span>
                <span class="text-xs text-emerald-600 dark:text-emerald-400">/ 100</span>
              </div>
              <div class="mt-2 h-1.5 w-full rounded-full bg-emerald-200/60 dark:bg-emerald-900/40 overflow-hidden">
                <div class="h-full bg-emerald-600 transition-all" :style="{ width: `${pieModel.equalityIndex}%` }" />
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div
              v-for="(slice, idx) in piePaths"
              :key="idx"
              class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-2.5 text-center"
            >
              <div class="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-stone-400">
                <span class="h-2 w-2 rounded-full" :style="{ backgroundColor: slice.color }" />
                <span>{{ slice.label }}</span>
              </div>
              <div class="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-stone-100">{{ slice.value }}</div>
              <div class="text-[10px] text-slate-400 dark:text-stone-500">占比 {{ slice.share }}%</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Principle 2 Card -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
          <GraduationCap class="h-4 w-4" />
          <span>原理 2 · Opportunity Cost 機會成本</span>
        </div>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors"
            :class="!isAthletePreset ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300' : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'"
            @click="applyCollegePreset('default')"
          >
            <RotateCcw class="h-3 w-3" />
            一般大學生情境
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors"
            :class="isAthletePreset ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/35 text-amber-800 dark:text-amber-300' : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-600 dark:text-stone-400 hover:bg-amber-50 dark:hover:bg-amber-950/35'"
            @click="applyCollegePreset('athlete')"
          >
            <Trophy class="h-3 w-3" />
            真實案例：職業運動員新秀
          </button>
        </div>
      </div>

      <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
        讀一年大學的真實代價：機會成本（Opportunity Cost）計算機
      </h2>

      <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/50 dark:bg-amber-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
        <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
          背景故事 · 為什麼頂尖籃球新秀常常直接棄學進 NBA？
        </div>
        當一位高中畢業生思考「要不要花四年讀大學」時，直覺上會先算學費、書本費與宿舍食宿費。但如果只看帳單，你可能完全算錯了！一方面，就算不去讀大學，你一樣得吃飯睡覺，所以基本生活費本來就要花；另一方面，坐在教室裡聽課意味著你放棄了一整年全職工作的薪水。對像 LeBron James 或 Kobe Bryant 這樣的頂尖運動員而言，不讀大學就能立刻簽下數百萬美元合約——這讓他們讀大學的真實代價高得驚人。
      </div>

      <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
        經濟學將這種「為了得到某樣東西而必須放棄的一切」稱為<strong class="text-slate-900 dark:text-stone-100">機會成本（Opportunity Cost）</strong>。試著調整下方各項金額，或切換「職業運動員新秀」情境，比較一般人常算錯的帳面支出與真實機會成本：
      </p>

      <div class="mt-6 grid gap-6 lg:grid-cols-2">
        <!-- Sliders -->
        <div class="space-y-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
          <div>
            <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
              <span>學費（Tuition）</span>
              <span class="font-mono text-slate-900 dark:text-stone-100">{{ formatUsd(tuition) }}</span>
            </div>
            <input v-model.number="tuition" type="range" min="2000" max="50000" step="1000" class="econ-slider mt-1.5 w-full" @input="onCostChange" />
          </div>

          <div>
            <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
              <span>書籍與雜費（Books）</span>
              <span class="font-mono text-slate-900 dark:text-stone-100">{{ formatUsd(books) }}</span>
            </div>
            <input v-model.number="books" type="range" min="0" max="4000" step="200" class="econ-slider mt-1.5 w-full" @input="onCostChange" />
          </div>

          <div class="grid gap-3 sm:grid-cols-2">
            <div>
              <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
                <span>在校住宿與伙食</span>
                <span class="font-mono text-slate-900 dark:text-stone-100">{{ formatUsd(collegeRoomBoard) }}</span>
              </div>
              <input v-model.number="collegeRoomBoard" type="range" min="4000" max="20000" step="500" class="econ-slider mt-1.5 w-full" @input="onCostChange" />
            </div>

            <div>
              <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
                <span>若不讀書原本的食宿費</span>
                <span class="font-mono text-slate-900 dark:text-stone-100">{{ formatUsd(homeRoomBoard) }}</span>
              </div>
              <input v-model.number="homeRoomBoard" type="range" min="4000" max="20000" step="500" class="econ-slider-emerald mt-1.5 w-full" @input="onCostChange" />
            </div>
          </div>

          <div>
            <div class="flex justify-between text-xs font-semibold text-amber-800 dark:text-amber-300">
              <span>放棄的工作年薪（Forgone Wages）</span>
              <span class="font-mono font-bold text-amber-700 dark:text-amber-300">{{ formatUsd(forgoneWages) }}</span>
            </div>
            <input
              v-model.number="forgoneWages"
              type="range"
              min="0"
              :max="isAthletePreset ? 2500000 : 100000"
              :step="isAthletePreset ? 50000 : 2000"
              class="econ-slider-amber mt-1.5 w-full"
              @input="onCostChange"
            />
          </div>
        </div>

        <!-- Comparison Breakdown -->
        <div class="flex flex-col justify-between gap-4">
          <div class="grid gap-3 sm:grid-cols-2">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 p-4">
              <div class="text-xs font-semibold text-slate-500 dark:text-stone-400">直覺帳面支出（會計成本）</div>
              <div class="mt-1 text-2xl font-extrabold font-mono text-slate-800 dark:text-stone-200">
                {{ formatUsd(collegeCost.accountingOutlay) }}
              </div>
              <p class="mt-1 text-[11px] text-slate-500 dark:text-stone-400">
                誤將原本就要花的食宿 {{ formatUsd(collegeCost.nonEconomicRoomBoard) }} 計入，卻漏算了時間成本。
              </p>
            </div>

            <div class="rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50/80 dark:bg-amber-950/40 p-4">
              <div class="text-xs font-bold text-amber-800 dark:text-amber-300">真實經濟機會成本</div>
              <div class="mt-1 text-2xl font-extrabold font-mono text-amber-950 dark:text-amber-100">
                {{ formatUsd(collegeCost.trueOpportunityCost) }}
              </div>
              <p class="mt-1 text-[11px] text-amber-800 dark:text-amber-300">
                其中「放棄的工作年薪」占總機會成本的 <strong>{{ collegeCost.forgoneWagesSharePct }}%</strong>！
              </p>
            </div>
          </div>

          <!-- Stacked breakdown bar -->
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
            <div class="text-xs font-bold text-slate-800 dark:text-stone-200 mb-2">真實機會成本結構拆解</div>
            <div class="space-y-2 text-xs">
              <div class="flex items-center justify-between">
                <span class="text-slate-600 dark:text-stone-400">學費 + 書籍</span>
                <span class="font-mono font-semibold text-slate-800 dark:text-stone-200">{{ formatUsd(tuition + books) }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-slate-600 dark:text-stone-400">額外食宿差額（max(0, 在校 − 原本)）</span>
                <span class="font-mono font-semibold text-indigo-700 dark:text-indigo-300">{{ formatUsd(collegeCost.extraRoomBoard) }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-amber-700 dark:text-amber-300 font-semibold">放棄的工作薪資（最大隱性成本）</span>
                <span class="font-mono font-bold text-amber-700 dark:text-amber-300">{{ formatUsd(forgoneWages) }}</span>
              </div>
            </div>

            <div v-if="isAthletePreset" class="mt-3 rounded-lg bg-amber-50 dark:bg-amber-950/35 p-2.5 text-xs text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800/70">
              <strong>關鍵洞見：</strong>像 NBA / MLB 頂尖運動員若棄學可年賺數百萬美元，讀大學的機會成本極高，因此他們選擇提前投入職業聯盟完全符合經濟理性！
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
