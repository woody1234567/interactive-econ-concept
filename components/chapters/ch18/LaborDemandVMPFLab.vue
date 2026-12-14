<script setup lang="ts">
import { computed, ref } from 'vue'
import { buildOrchardSchedule, continuousVMPL, formatCh18Currency } from '~/utils/ch18Economy'

const emit = defineEmits<{ (e: 'complete'): void }>()

const outputPrice = ref(10)
const wage = ref(500)
const techMultiplier = ref(1.0)
const showEquivalence = ref(false)

const schedule = computed(() =>
  buildOrchardSchedule(outputPrice.value, wage.value, techMultiplier.value)
)

const presets = [
  { label: '標準果園（P=$10, W=$500）', p: 10, w: 500, tech: 1.0 },
  { label: '蘋果大漲（P=$14）', p: 14, w: 500, tech: 1.0 },
  { label: '勞動增進型科技（+30%）', p: 10, w: 500, tech: 1.3 },
  { label: '梯子短缺／勞動節省（-30%）', p: 10, w: 500, tech: 0.7 },
  { label: '市場工資上漲（W=$700）', p: 10, w: 700, tech: 1.0 }
]

// Production Function SVG: L in [0, 5.5], Q in [0, 450]
const px = (l: number) => 46 + (l / 5.5) * 246
const py = (q: number) => 200 - (Math.min(450, q) / 450) * 168

const prodPath = computed(() =>
  schedule.value.rows
    .map((r, i) => `${i === 0 ? 'M' : 'L'} ${px(r.workers)} ${py(r.output)}`)
    .join(' ')
)

// VMPL SVG: L in [0, 5.5], V in [0, 1800]
const vx = (l: number) => 46 + (l / 5.5) * 246
const vy = (v: number) => 200 - (Math.min(1800, Math.max(0, v)) / 1800) * 168

const vmplLine = computed(() => {
  const v0 = continuousVMPL(0, outputPrice.value, techMultiplier.value)
  const v5 = continuousVMPL(5.5, outputPrice.value, techMultiplier.value)
  const startL = v0 > 1800 ? (110 - 1800 / (outputPrice.value * techMultiplier.value)) / 20 : 0
  return {
    x1: vx(Math.max(0, startL)),
    y1: vy(Math.min(1800, v0)),
    x2: vx(5.5),
    y2: vy(v5)
  }
})

const baseVmplLine = computed(() => ({
  x1: vx(0),
  y1: vy(continuousVMPL(0, 10, 1)),
  x2: vx(5.5),
  y2: vy(continuousVMPL(5.5, 10, 1))
}))

function applyPreset(p: number, w: number, tech: number) {
  outputPrice.value = p
  wage.value = w
  techMultiplier.value = tech
  emit('complete')
}

function resetLab() {
  outputPrice.value = 10
  wage.value = 500
  techMultiplier.value = 1.0
  showEquivalence.value = false
}

function onPriceChange(v: number | undefined) {
  if (typeof v === 'number') {
    outputPrice.value = v
    emit('complete')
  }
}

function onWageChange(v: number | undefined) {
  if (typeof v === 'number') {
    wage.value = v
    emit('complete')
  }
}

function onTechChange(v: number | undefined) {
  if (typeof v === 'number') {
    techMultiplier.value = v
    emit('complete')
  }
}
</script>

<template>
  <section id="sec-labor-demand" class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">互動實驗 · 廠商的勞動需求</UBadge>
          <UBadge color="success" variant="soft" size="sm">利潤最大化決策</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          生產函數、邊際產量價值（VMPL）與最適僱用量
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto shrink-0"
        @click="resetLab"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 競爭果園的每週徵才難題
      </div>
      想像你經營一座完全競爭的蘋果果園：市場上有無數果園賣蘋果、也有無數人找採果工作，因此你只能接受市場決定的蘋果售價與工人週薪（價格接受者）。剛開始人少時，第一位工人隨手就能摘下低處果實，一週採收 100 蒲式耳；但隨著人手增加，後來的工人得架高梯、爬上樹梢尋找果實，每位新增工人帶來的額外產量——<strong>勞動邊際產量（Marginal Product of Labor, MPL）</strong>——會越來越少，這就是<strong>邊際產量遞減（Diminishing Marginal Product）</strong>。究竟該請幾位工人，才能讓果園利潤最高？
    </div>

    <!-- Preset buttons -->
    <div class="mt-4 flex flex-wrap gap-2">
      <UButton
        v-for="item in presets"
        :key="item.label"
        size="xs"
        :color="outputPrice === item.p && wage === item.w && techMultiplier === item.tech ? 'primary' : 'neutral'"
        :variant="outputPrice === item.p && wage === item.w && techMultiplier === item.tech ? 'solid' : 'soft'"
        @click="applyPreset(item.p, item.w, item.tech)"
      >
        {{ item.label }}
      </UButton>
    </div>

    <!-- Sliders -->
    <div class="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3 min-w-0">
        <div class="flex flex-wrap items-center justify-between gap-1 mb-2">
          <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">蘋果售價 P（$/蒲式耳）</span>
          <UBadge color="primary" variant="subtle" size="xs">${{ outputPrice }}</UBadge>
        </div>
        <USlider :model-value="outputPrice" :min="6" :max="16" :step="1" color="primary" @update:model-value="onPriceChange" />
      </div>

      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3 min-w-0">
        <div class="flex flex-wrap items-center justify-between gap-1 mb-2">
          <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">市場週薪 W（$/週）</span>
          <UBadge color="warning" variant="subtle" size="xs">${{ wage }}</UBadge>
        </div>
        <USlider :model-value="wage" :min="200" :max="900" :step="50" color="warning" @update:model-value="onWageChange" />
      </div>

      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3 min-w-0">
        <div class="flex flex-wrap items-center justify-between gap-1 mb-2">
          <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">技術／工具倍率（影響 MPL）</span>
          <UBadge color="success" variant="subtle" size="xs">{{ Math.round(techMultiplier * 100) }}%</UBadge>
        </div>
        <USlider :model-value="techMultiplier" :min="0.7" :max="1.4" :step="0.1" color="success" @update:model-value="onTechChange" />
      </div>
    </div>

    <!-- KPI summary -->
    <div class="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
      <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35 p-3">
        <div class="text-xs text-emerald-700 dark:text-emerald-300 font-medium">最適僱用人數</div>
        <div class="text-lg sm:text-xl font-extrabold text-emerald-900 dark:text-emerald-200 mt-0.5">{{ schedule.optimalWorkers }} 人</div>
      </div>
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-3">
        <div class="text-xs text-slate-600 dark:text-stone-400 font-medium">每週總產量 Q</div>
        <div class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-stone-100 mt-0.5">{{ schedule.totalOutput }} 蒲式耳</div>
      </div>
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-3">
        <div class="text-xs text-slate-600 dark:text-stone-400 font-medium">每週總收益 TR</div>
        <div class="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-stone-100 mt-0.5">{{ formatCh18Currency(schedule.totalRevenue) }}</div>
      </div>
      <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/60 dark:bg-indigo-950/40 p-3">
        <div class="text-xs text-indigo-700 dark:text-indigo-300 font-medium">最大營業利潤（TR − 工資）</div>
        <div class="text-lg sm:text-xl font-extrabold text-indigo-900 dark:text-indigo-200 mt-0.5">{{ formatCh18Currency(schedule.maxVariableProfit) }}</div>
      </div>
    </div>

    <!-- Dual SVGs -->
    <div class="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
      <!-- SVG 1: Production Function -->
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 min-w-0">
        <div class="flex items-center justify-between gap-2 mb-2">
          <span class="text-xs sm:text-sm font-bold text-slate-800 dark:text-stone-200">生產函數（Production Function）</span>
          <span class="text-xs text-slate-500 dark:text-stone-400">斜率 = MPL（愈趨平緩）</span>
        </div>
        <svg viewBox="0 0 320 230" class="w-full h-auto max-w-full select-none" role="img" aria-label="果園生產函數圖">
          <line x1="46" y1="22" x2="46" y2="200" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
          <line x1="46" y1="200" x2="300" y2="200" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
          <text x="8" y="18" font-size="11" font-weight="600" fill="var(--econ-svg-text)">蘋果產量 Q</text>
          <text x="210" y="222" font-size="11" font-weight="600" fill="var(--econ-svg-text)">採果工人數 L</text>

          <!-- Y grid ticks -->
          <g v-for="tick in [100, 200, 300, 400]" :key="tick">
            <line x1="46" :y1="py(tick)" x2="292" :y2="py(tick)" stroke="var(--econ-svg-grid-slate)" stroke-width="1" />
            <text x="12" :y="py(tick) + 4" font-size="10" fill="var(--econ-svg-muted-slate)">{{ tick }}</text>
          </g>

          <!-- X ticks -->
          <g v-for="l in [1, 2, 3, 4, 5]" :key="l">
            <line :x1="px(l)" y1="200" :x2="px(l)" y2="205" stroke="var(--econ-svg-muted-slate)" stroke-width="1.2" />
            <text :x="px(l) - 3" y="216" font-size="11" fill="var(--econ-svg-text)">{{ l }}</text>
          </g>

          <!-- Curve -->
          <path :d="prodPath" fill="none" stroke="#4f46e5" stroke-width="2.6" />

          <!-- Points -->
          <g v-for="row in schedule.rows" :key="row.workers">
            <circle
              :cx="px(row.workers)"
              :cy="py(row.output)"
              :r="row.workers === schedule.optimalWorkers ? 6 : 4"
              :fill="row.workers === schedule.optimalWorkers ? '#059669' : '#4f46e5'"
            />
            <text
              v-if="row.workers > 0"
              :x="px(row.workers) - 10"
              :y="py(row.output) - 9"
              font-size="10"
              font-weight="600"
              :fill="row.workers === schedule.optimalWorkers ? '#047857' : '#334155'"
            >
              {{ row.output }}
            </text>
          </g>
        </svg>
      </div>

      <!-- SVG 2: VMPL = Labor Demand -->
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 min-w-0">
        <div class="flex items-center justify-between gap-2 mb-2">
          <span class="text-xs sm:text-sm font-bold text-slate-800 dark:text-stone-200">邊際產量價值曲線（VMPL = 勞動需求線）</span>
          <span class="text-xs text-emerald-700 dark:text-emerald-300 font-semibold">交點：VMPL = W</span>
        </div>
        <svg viewBox="0 0 320 230" class="w-full h-auto max-w-full select-none" role="img" aria-label="邊際產量價值與勞動需求圖">
          <line x1="46" y1="22" x2="46" y2="200" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
          <line x1="46" y1="200" x2="300" y2="200" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
          <text x="6" y="18" font-size="11" font-weight="600" fill="var(--econ-svg-text)">VMPL / 工資</text>
          <text x="210" y="222" font-size="11" font-weight="600" fill="var(--econ-svg-text)">採果工人數 L</text>

          <!-- Y grid ticks -->
          <g v-for="tick in [400, 800, 1200, 1600]" :key="tick">
            <line x1="46" :y1="vy(tick)" x2="292" :y2="vy(tick)" stroke="var(--econ-svg-grid-slate)" stroke-width="1" />
            <text x="6" :y="vy(tick) + 4" font-size="10" fill="var(--econ-svg-muted-slate)">${{ tick }}</text>
          </g>

          <!-- X ticks -->
          <g v-for="l in [1, 2, 3, 4, 5]" :key="l">
            <line :x1="vx(l)" y1="200" :x2="vx(l)" y2="205" stroke="var(--econ-svg-muted-slate)" stroke-width="1.2" />
            <text :x="vx(l) - 3" y="216" font-size="11" fill="var(--econ-svg-text)">{{ l }}</text>
          </g>

          <!-- Base reference VMPL when shifted -->
          <line
            v-if="outputPrice !== 10 || techMultiplier !== 1"
            :x1="baseVmplLine.x1"
            :y1="baseVmplLine.y1"
            :x2="baseVmplLine.x2"
            :y2="baseVmplLine.y2"
            stroke="var(--econ-svg-muted-slate)"
            stroke-width="1.5"
            stroke-dasharray="4 4"
          />

          <!-- Current VMPL curve -->
          <line
            :x1="vmplLine.x1"
            :y1="vmplLine.y1"
            :x2="vmplLine.x2"
            :y2="vmplLine.y2"
            stroke="#4f46e5"
            stroke-width="2.6"
          />
          <text :x="vx(3.55)" :y="Math.max(36, vy(continuousVMPL(3.5, outputPrice, techMultiplier)) - 12)" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">
            VMPL (D_L)
          </text>

          <!-- Horizontal Market Wage line -->
          <line x1="46" :y1="vy(wage)" x2="292" :y2="vy(wage)" stroke="#d97706" stroke-width="2.2" stroke-dasharray="6 3" />
          <text x="230" :y="vy(wage) - 6" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">W = ${{ wage }}</text>

          <!-- Discrete VMPL midpoint markers -->
          <circle
            v-for="row in schedule.rows.filter(r => r.vmpl !== null)"
            :key="row.workers"
            :cx="vx(row.workers - 0.5)"
            :cy="vy(row.vmpl!)"
            r="3.5"
            :fill="row.vmpl! >= wage ? '#059669' : '#e11d48'"
          />

          <!-- Optimal intersection -->
          <line
            :x1="vx(schedule.continuousOptimalWorkers)"
            :y1="vy(wage)"
            :x2="vx(schedule.continuousOptimalWorkers)"
            :y2="200"
            stroke="#059669"
            stroke-width="1.5"
            stroke-dasharray="4 3"
          />
          <circle
            :cx="vx(schedule.continuousOptimalWorkers)"
            :cy="vy(wage)"
            r="5.5"
            fill="#059669"
          />
        </svg>
      </div>
    </div>

    <!-- Interactive Hiring Decision Table -->
    <div class="mt-4 w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
      <table class="w-full text-left text-xs sm:text-sm border-collapse">
        <thead>
          <tr class="bg-stone-100/80 dark:bg-stone-800/80 text-slate-700 dark:text-stone-300 border-b border-stone-200 dark:border-stone-800">
            <th class="py-2.5 px-3 font-semibold whitespace-nowrap">工人數 L</th>
            <th class="py-2.5 px-3 font-semibold whitespace-nowrap">總產量 Q</th>
            <th class="py-2.5 px-3 font-semibold whitespace-nowrap">邊際產量 MPL</th>
            <th class="py-2.5 px-3 font-semibold whitespace-nowrap">邊際產量價值 VMPL</th>
            <th class="py-2.5 px-3 font-semibold whitespace-nowrap">週薪 W</th>
            <th class="py-2.5 px-3 font-semibold whitespace-nowrap">邊際利潤 (VMPL − W)</th>
            <th class="py-2.5 px-3 font-semibold whitespace-nowrap">決策判定</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in schedule.rows"
            :key="row.workers"
            class="border-b border-stone-100 dark:border-stone-800/80 last:border-b-0"
            :class="row.workers === schedule.optimalWorkers ? 'bg-emerald-50/70 dark:bg-emerald-950/35 font-semibold' : 'bg-white dark:bg-stone-900'"
          >
            <td class="py-2 px-3 whitespace-nowrap">{{ row.workers }} 人</td>
            <td class="py-2 px-3 whitespace-nowrap">{{ row.output }} 蒲式耳</td>
            <td class="py-2 px-3 whitespace-nowrap">{{ row.mpl !== null ? `${row.mpl} 蒲式耳` : '—' }}</td>
            <td class="py-2 px-3 whitespace-nowrap">{{ row.vmpl !== null ? formatCh18Currency(row.vmpl) : '—' }}</td>
            <td class="py-2 px-3 whitespace-nowrap">{{ row.workers > 0 ? formatCh18Currency(row.wage) : '—' }}</td>
            <td
              class="py-2 px-3 whitespace-nowrap"
              :class="row.marginalProfit === null ? 'text-slate-400 dark:text-stone-500' : row.marginalProfit >= 0 ? 'text-emerald-700 dark:text-emerald-300 font-semibold' : 'text-rose-600 dark:text-rose-400 font-semibold'"
            >
              {{ row.marginalProfit !== null ? formatCh18Currency(row.marginalProfit) : '—' }}
            </td>
            <td class="py-2 px-3 whitespace-nowrap">
              <UBadge v-if="row.workers === 0" color="neutral" variant="soft" size="xs">起點</UBadge>
              <UBadge v-else-if="row.workers === schedule.optimalWorkers" color="success" variant="solid" size="xs">
                最適僱用停損點
              </UBadge>
              <UBadge v-else-if="row.marginalProfit! >= 0" color="success" variant="subtle" size="xs">
                值得僱用（增加利潤）
              </UBadge>
              <UBadge v-else color="error" variant="subtle" size="xs">
                不應僱用（拉低利潤）
              </UBadge>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Two Sides of the Same Coin toggle -->
    <div class="mt-4 rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div class="flex items-center gap-2">
          <UIcon name="i-lucide-repeat" class="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span class="text-xs sm:text-sm font-bold text-indigo-900 dark:text-indigo-200">
            深度連結：投入需求（VMPL = W）與產出供給（P = MC）是一體兩面
          </span>
        </div>
        <UButton
          size="xs"
          color="primary"
          variant="soft"
          @click="showEquivalence = !showEquivalence; emit('complete')"
        >
          {{ showEquivalence ? '收合推導' : '展開代數驗證' }}
        </UButton>
      </div>
      <div v-if="showEquivalence" class="mt-3 text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-2 leading-relaxed">
        <p>
          如果多僱用一位工人要花工資 <strong>W = ${{ wage }}</strong>，能多生產 <strong>MPL</strong> 單位蘋果，那麼多生產 1 蒲式耳蘋果的邊際成本就是 <code>MC = W / MPL</code>。隨著果園越來越擠，<code>MPL</code> 下降，<code>MC</code> 必然上升（邊際產量遞減 ⇔ 邊際成本遞增）。
        </p>
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-indigo-100 dark:border-indigo-900/60 p-3 font-mono text-xs sm:text-sm text-indigo-900 dark:text-indigo-200 overflow-x-auto">
          P × MPL = W  ⇒  P = W / MPL  ⇒  P = MC
        </div>
        <p class="text-xs text-slate-600 dark:text-stone-400">
          以目前設定為例：第 3 位工人的邊際成本為 <strong>{{ schedule.rows[3]?.marginalCost !== null ? formatCh18Currency(schedule.rows[3]!.marginalCost!) : '—' }}/蒲式耳</strong>，第 4 位工人的邊際成本為 <strong>{{ schedule.rows[4]?.marginalCost !== null ? formatCh18Currency(schedule.rows[4]!.marginalCost!) : '—' }}/蒲式耳</strong>。只要 <code>MC ≤ P (${{ outputPrice }})</code> 就應該增產僱人，兩套規則得出完全相同的答案！
        </p>
      </div>
    </div>
  </section>
</template>
