<script setup lang="ts">
import {
  CAROLINE_COOKIE_OUTPUTS,
  FARMER_JONES_WHEAT_OUTPUTS,
  buildProductionSchedule,
  formatCh13Currency
} from '~/utils/ch13Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const hasInteracted = ref(false)
function markDone() {
  if (!hasInteracted.value) {
    hasInteracted.value = true
    emit('complete')
  }
}

type Mode = 'caroline' | 'jones'
const mode = ref<Mode>('caroline')
const selectedInput = ref(3)
const factoryFixedCost = ref(30)
const workerWage = ref(10)

function switchMode(next: Mode) {
  mode.value = next
  if (next === 'caroline') {
    factoryFixedCost.value = 30
    workerWage.value = 10
    selectedInput.value = 3
  } else {
    factoryFixedCost.value = 0
    workerWage.value = 100
    selectedInput.value = 2
  }
  markDone()
}

function resetDefault() {
  switchMode('caroline')
}

const maxInput = computed(() => (mode.value === 'caroline' ? 6 : 3))

const schedule = computed(() => {
  const outputs = mode.value === 'caroline' ? CAROLINE_COOKIE_OUTPUTS : FARMER_JONES_WHEAT_OUTPUTS
  return buildProductionSchedule(outputs, factoryFixedCost.value, workerWage.value)
})

const currentRow = computed(() => schedule.value[Math.min(selectedInput.value, schedule.value.length - 1)])
const prevRow = computed(() => (selectedInput.value > 0 ? schedule.value[selectedInput.value - 1] : null))

// Left SVG: Production Function (viewBox 0 0 340 230)
const padL = 46
const padR = 20
const padT = 20
const padB = 38
const plotW = 340 - padL - padR
const plotH = 230 - padT - padB

const maxQ = computed(() => (mode.value === 'caroline' ? 160 : 7))
const maxTC = computed(() => {
  const peak = schedule.value[schedule.value.length - 1]?.totalCost ?? 90
  return Math.max(peak * 1.12, mode.value === 'caroline' ? 100 : 350)
})

function pxInput(l: number): number {
  return padL + (l / maxInput.value) * plotW
}
function pyOutput(q: number): number {
  return padT + plotH - (q / maxQ.value) * plotH
}
function pxOutput(q: number): number {
  return padL + (q / maxQ.value) * plotW
}
function pyTC(tc: number): number {
  return padT + plotH - (tc / maxTC.value) * plotH
}

const pfPath = computed(() =>
  schedule.value
    .map((r, i) => `${i === 0 ? 'M' : 'L'} ${pxInput(r.inputQty).toFixed(1)} ${pyOutput(r.output).toFixed(1)}`)
    .join(' ')
)

const tcPath = computed(() =>
  schedule.value
    .map((r, i) => `${i === 0 ? 'M' : 'L'} ${pxOutput(r.output).toFixed(1)} ${pyTC(r.totalCost).toFixed(1)}`)
    .join(' ')
)

const unitLabels = computed(() =>
  mode.value === 'caroline'
    ? { input: '員工數（人）', output: '餅乾產量（片/小時）', outputShort: '片' }
    : { input: '種子袋數（袋）', output: '小麥收成（蒲式耳）', outputShort: '蒲式耳' }
)
</script>

<template>
  <section
    id="sec-production-function"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <UBadge color="primary" variant="subtle">短期生產與成本連結</UBadge>
          <UBadge color="secondary" variant="soft">邊際產量遞減</UBadge>
        </div>
        <h2 class="mt-2 text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          生產函數與總成本曲線：一體兩面的斜率變化
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        color="neutral"
        variant="soft"
        size="xs"
        @click="resetDefault"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 越來越擁擠的餅乾廚房
      </div>
      在短期內，Caroline 無法一夜之間蓋出更大的工廠，烤箱與廚房租金每小時固定為 $30，她只能透過多請員工（每人每小時 $10）來增加餅乾產量。第 1 位員工一人獨享整間廚房，每小時能烤出 50 片；但當廚房塞進第 4、第 5、第 6 位員工時，大家必須輪流排隊用烤箱、彼此碰撞，導致每位新增員工帶來的額外產量越來越少——這就是<strong>邊際產量遞減（Diminishing Marginal Product）</strong>。
    </div>

    <!-- Mode Switch + Slider -->
    <div class="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div class="flex flex-wrap gap-2">
        <UButton
          size="xs"
          :color="mode === 'caroline' ? 'primary' : 'neutral'"
          :variant="mode === 'caroline' ? 'solid' : 'outline'"
          @click="switchMode('caroline')"
        >
          Caroline 餅乾工廠（烤箱固定）
        </UButton>
        <UButton
          size="xs"
          :color="mode === 'jones' ? 'primary' : 'neutral'"
          :variant="mode === 'jones' ? 'solid' : 'outline'"
          @click="switchMode('jones')"
        >
          農夫 Jones 種小麥（土地固定）
        </UButton>
      </div>
      <div class="text-xs text-slate-500 dark:text-stone-400">
        固定成本 {{ formatCh13Currency(factoryFixedCost) }} · 每單位變動投入 {{ formatCh13Currency(workerWage) }}
      </div>
    </div>

    <!-- Interactive Slider Bar -->
    <div class="mt-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4">
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-2">
        <span class="font-semibold text-slate-800 dark:text-stone-200">
          調整投入數量：{{ unitLabels.input }}
        </span>
        <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">
          {{ selectedInput }} {{ mode === 'caroline' ? '位員工' : '袋種子' }} → 產量 {{ currentRow.output }} {{ unitLabels.outputShort }} · 總成本 {{ formatCh13Currency(currentRow.totalCost) }}
        </span>
      </div>
      <USlider
        v-model="selectedInput"
        :min="0"
        :max="maxInput"
        :step="1"
        color="primary"
        @update:model-value="markDone"
      />
      <div class="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
          <div class="text-slate-500 dark:text-stone-400">本階段邊際產量（MP）</div>
          <div class="mt-0.5 text-base font-bold font-mono text-indigo-700 dark:text-indigo-300">
            {{ currentRow.marginalProduct !== null ? `+${currentRow.marginalProduct} ${unitLabels.outputShort}` : '—（尚無投入）' }}
          </div>
        </div>
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
          <div class="text-slate-500 dark:text-stone-400">本階段總成本（TC）</div>
          <div class="mt-0.5 text-base font-bold font-mono text-amber-700 dark:text-amber-300">
            {{ formatCh13Currency(currentRow.totalCost) }}
          </div>
        </div>
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
          <div class="text-slate-500 dark:text-stone-400">每多產 1 單位的邊際成本</div>
          <div class="mt-0.5 text-base font-bold font-mono text-rose-700 dark:text-rose-300">
            {{ currentRow.marginalCostOfStep !== null ? `$${currentRow.marginalCostOfStep.toFixed(2)} / ${unitLabels.outputShort}` : '—' }}
          </div>
        </div>
      </div>
    </div>

    <!-- Dual Linked SVGs -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
      <!-- Left: Production Function -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="flex items-center justify-between mb-2">
          <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200">生產函數（Production Function）</h3>
          <UBadge color="primary" variant="soft" size="xs">斜率 = 邊際產量（漸平）</UBadge>
        </div>
        <svg viewBox="0 0 340 230" class="w-full h-auto max-w-full select-none" role="img" aria-label="生產函數圖">
          <!-- Grid lines -->
          <line :x1="padL" :y1="padT" :x2="padL" :y2="padT + plotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
          <line :x1="padL" :y1="padT + plotH" :x2="padL + plotW" :y2="padT + plotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />

          <!-- Highlighted step segment -->
          <line
            v-if="prevRow"
            :x1="pxInput(prevRow.inputQty)"
            :y1="pyOutput(prevRow.output)"
            :x2="pxInput(currentRow.inputQty)"
            :y2="pyOutput(currentRow.output)"
            stroke="#f59e0b"
            stroke-width="5"
            stroke-linecap="round"
            opacity="0.45"
          />

          <!-- Curve -->
          <path :d="pfPath" fill="none" stroke="#4f46e5" stroke-width="2.5" />

          <!-- Points -->
          <circle
            v-for="row in schedule"
            :key="`pf-${row.inputQty}`"
            :cx="pxInput(row.inputQty)"
            :cy="pyOutput(row.output)"
            :r="row.inputQty === selectedInput ? 6 : 3.5"
            :fill="row.inputQty === selectedInput ? '#4f46e5' : '#ffffff'"
            stroke="#4f46e5"
            stroke-width="2"
            class="cursor-pointer"
            @click="selectedInput = row.inputQty; markDone()"
          />

          <!-- Active guide lines -->
          <line
            :x1="pxInput(currentRow.inputQty)"
            :y1="pyOutput(currentRow.output)"
            :x2="pxInput(currentRow.inputQty)"
            :y2="padT + plotH"
            stroke="#6366f1"
            stroke-dasharray="4 3"
            stroke-width="1.2"
          />
          <line
            :x1="padL"
            :y1="pyOutput(currentRow.output)"
            :x2="pxInput(currentRow.inputQty)"
            :y2="pyOutput(currentRow.output)"
            stroke="#6366f1"
            stroke-dasharray="4 3"
            stroke-width="1.2"
          />

          <!-- Active point label -->
          <text
            :x="Math.min(268, pxInput(currentRow.inputQty) + 8)"
            :y="Math.max(16, pyOutput(currentRow.output) - 10)"
            fill="var(--econ-svg-indigo-text)"
            font-size="11"
            font-weight="700"
          >
            ({{ currentRow.inputQty }}, {{ currentRow.output }})
          </text>

          <!-- X ticks -->
          <text
            v-for="row in schedule"
            :key="`xt-${row.inputQty}`"
            :x="pxInput(row.inputQty)"
            :y="padT + plotH + 15"
            text-anchor="middle"
            fill="var(--econ-svg-text)"
            font-size="11"
          >
            {{ row.inputQty }}
          </text>
          <text :x="padL + plotW / 2" y="224" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="600">
            {{ unitLabels.input }}
          </text>
          <text x="12" y="14" fill="var(--econ-svg-text)" font-size="11" font-weight="600">
            {{ unitLabels.output }}
          </text>
        </svg>
      </div>

      <!-- Right: Total-Cost Curve -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="flex items-center justify-between mb-2">
          <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200">總成本曲線（Total-Cost Curve）</h3>
          <UBadge color="error" variant="soft" size="xs">斜率 = 邊際成本（漸陡）</UBadge>
        </div>
        <svg viewBox="0 0 340 230" class="w-full h-auto max-w-full select-none" role="img" aria-label="總成本曲線圖">
          <!-- Axes -->
          <line :x1="padL" :y1="padT" :x2="padL" :y2="padT + plotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
          <line :x1="padL" :y1="padT + plotH" :x2="padL + plotW" :y2="padT + plotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />

          <!-- Highlighted step segment -->
          <line
            v-if="prevRow"
            :x1="pxOutput(prevRow.output)"
            :y1="pyTC(prevRow.totalCost)"
            :x2="pxOutput(currentRow.output)"
            :y2="pyTC(currentRow.totalCost)"
            stroke="#f59e0b"
            stroke-width="5"
            stroke-linecap="round"
            opacity="0.45"
          />

          <!-- Curve -->
          <path :d="tcPath" fill="none" stroke="#d97706" stroke-width="2.5" />

          <!-- Points -->
          <circle
            v-for="row in schedule"
            :key="`tc-${row.inputQty}`"
            :cx="pxOutput(row.output)"
            :cy="pyTC(row.totalCost)"
            :r="row.inputQty === selectedInput ? 6 : 3.5"
            :fill="row.inputQty === selectedInput ? '#d97706' : '#ffffff'"
            stroke="#d97706"
            stroke-width="2"
            class="cursor-pointer"
            @click="selectedInput = row.inputQty; markDone()"
          />

          <!-- Active guide lines -->
          <line
            :x1="pxOutput(currentRow.output)"
            :y1="pyTC(currentRow.totalCost)"
            :x2="pxOutput(currentRow.output)"
            :y2="padT + plotH"
            stroke="#d97706"
            stroke-dasharray="4 3"
            stroke-width="1.2"
          />
          <line
            :x1="padL"
            :y1="pyTC(currentRow.totalCost)"
            :x2="pxOutput(currentRow.output)"
            :y2="pyTC(currentRow.totalCost)"
            stroke="#d97706"
            stroke-dasharray="4 3"
            stroke-width="1.2"
          />

          <!-- Active label -->
          <text
            :x="Math.min(248, pxOutput(currentRow.output) + 8)"
            :y="Math.max(16, pyTC(currentRow.totalCost) - 10)"
            fill="var(--econ-svg-amber-text)"
            font-size="11"
            font-weight="700"
          >
            ({{ currentRow.output }}, {{ formatCh13Currency(currentRow.totalCost) }})
          </text>

          <!-- Y ticks -->
          <text :x="padL - 6" :y="pyTC(factoryFixedCost) + 4" text-anchor="end" fill="var(--econ-svg-muted-slate)" font-size="11">
            {{ formatCh13Currency(factoryFixedCost) }}
          </text>
          <text
            :x="padL - 6"
            :y="pyTC(schedule[schedule.length - 1].totalCost) + 4"
            text-anchor="end"
            fill="var(--econ-svg-muted-slate)"
            font-size="11"
          >
            {{ formatCh13Currency(schedule[schedule.length - 1].totalCost) }}
          </text>

          <text :x="padL + plotW / 2" y="224" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="600">
            {{ unitLabels.output }}
          </text>
          <text x="12" y="14" fill="var(--econ-svg-text)" font-size="11" font-weight="600">
            總成本 ($)
          </text>
        </svg>
      </div>
    </div>

    <!-- Schedule Table -->
    <div class="mt-4 w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
      <table class="w-full text-xs sm:text-sm text-left border-collapse">
        <thead class="bg-stone-50 dark:bg-stone-800/60 text-slate-600 dark:text-stone-400 border-b border-stone-200 dark:border-stone-800">
          <tr>
            <th class="px-3 py-2 font-semibold">{{ unitLabels.input }}</th>
            <th class="px-3 py-2 font-semibold">{{ unitLabels.output }}</th>
            <th class="px-3 py-2 font-semibold">邊際產量 (MP)</th>
            <th class="px-3 py-2 font-semibold">固定成本 (FC)</th>
            <th class="px-3 py-2 font-semibold">變動成本 (VC)</th>
            <th class="px-3 py-2 font-semibold">總成本 (TC)</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-stone-100 dark:divide-stone-800">
          <tr
            v-for="row in schedule"
            :key="row.inputQty"
            class="cursor-pointer transition-colors"
            :class="row.inputQty === selectedInput ? 'bg-indigo-50/80 dark:bg-indigo-950/45 font-semibold text-indigo-950 dark:text-indigo-100' : 'hover:bg-stone-50 dark:hover:bg-stone-800/60 text-slate-700 dark:text-stone-300'"
            @click="selectedInput = row.inputQty; markDone()"
          >
            <td class="px-3 py-2 font-mono">{{ row.inputQty }}</td>
            <td class="px-3 py-2 font-mono">{{ row.output }}</td>
            <td class="px-3 py-2 font-mono text-indigo-700 dark:text-indigo-300">
              {{ row.marginalProduct !== null ? row.marginalProduct : '—' }}
            </td>
            <td class="px-3 py-2 font-mono">{{ formatCh13Currency(row.fixedCost) }}</td>
            <td class="px-3 py-2 font-mono">{{ formatCh13Currency(row.variableCost) }}</td>
            <td class="px-3 py-2 font-mono font-bold text-amber-800 dark:text-amber-300">{{ formatCh13Currency(row.totalCost) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
