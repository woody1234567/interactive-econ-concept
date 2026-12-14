<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  simulateDebtSustainability,
  calculateSustainableDeficitBillions,
  calculateDebtLifetimeShare
} from '~/utils/ch36Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const initialDebtPct = ref<number>(70)
const realGrowthPct = ref<number>(3)
const inflationPct = ref<number>(2)
const deficitPct = ref<number>(3.5)

// Intergenerational classifier
const genSelections = ref<Record<string, 'young-to-old' | 'old-to-young' | null>>({
  deficit: null,
  education: null,
  highways: null,
  socialSecurity: null
})

const genPolicies = [
  {
    id: 'deficit',
    title: '擴大政府預算赤字',
    correct: 'young-to-old' as const,
    explain: '當代享受低稅或高支出，把還債與較低資本存量的重擔留給年輕與未來世代（年輕 → 年長）。'
  },
  {
    id: 'education',
    title: '擴大公共教育與助學貸款補貼',
    correct: 'old-to-young' as const,
    explain: '由當代納稅人出資提升下一代的人力資本與未來薪資；若為了平衡預算而砍教育，下一代反而吃虧（年長 → 年輕）。'
  },
  {
    id: 'highways',
    title: '投資公路、橋樑與基礎設施',
    correct: 'old-to-young' as const,
    explain: '建設成本由當代分攤，但完工後的基礎設施服務數十年，長期造福年輕世代（年長 → 年輕）。'
  },
  {
    id: 'socialSecurity',
    title: '加徵薪資稅以調高退休年金',
    correct: 'young-to-old' as const,
    explain: '就算預算完全平衡（零赤字），仍直接從工作中的年輕人收稅發給退休長者（年輕 → 年長）。'
  }
]

const debtSim = computed(() =>
  simulateDebtSustainability({
    initialDebtToGdpPct: initialDebtPct.value,
    realGrowthPct: realGrowthPct.value,
    inflationPct: inflationPct.value,
    deficitToGdpPct: deficitPct.value,
    years: 20
  })
)

const sustainableDollarDeficit = computed(() =>
  calculateSustainableDeficitBillions(11.3, realGrowthPct.value, inflationPct.value)
)

const lifetimeShare = computed(() => calculateDebtLifetimeShare(36000, 50000, 40))

function selectGen(id: string, dir: 'young-to-old' | 'old-to-young') {
  genSelections.value = { ...genSelections.value, [id]: dir }
  emit('complete')
}

function applyPreset(preset: 'balanced' | 'sustainable' | 'crisis') {
  if (preset === 'balanced') {
    initialDebtPct.value = 70
    realGrowthPct.value = 3
    inflationPct.value = 2
    deficitPct.value = 0
  } else if (preset === 'sustainable') {
    initialDebtPct.value = 70
    realGrowthPct.value = 3
    inflationPct.value = 2
    deficitPct.value = 3.5
  } else {
    initialDebtPct.value = 70
    realGrowthPct.value = 3
    inflationPct.value = 2
    deficitPct.value = 12
  }
  emit('complete')
}

function resetDefaults() {
  initialDebtPct.value = 70
  realGrowthPct.value = 3
  inflationPct.value = 2
  deficitPct.value = 3.5
}

// SVG mapping (viewBox 0 0 420 220)
const W = 420
const H = 220
const padL = 48
const padR = 20
const padT = 18
const padB = 32
const plotW = W - padL - padR
const plotH = H - padT - padB
const maxY = 200

function xYr(yr: number): number {
  return padL + (yr / 20) * plotW
}

function yDebt(pct: number): number {
  const clamped = Math.max(0, Math.min(maxY, pct))
  return padT + ((maxY - clamped) / maxY) * plotH
}

const debtPath = computed(() =>
  debtSim.value.trajectory
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xYr(pt.year).toFixed(1)} ${yDebt(pt.debtToGdpPct).toFixed(1)}`)
    .join(' ')
)
</script>

<template>
  <section
    id="sec-balanced-budget"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="secondary" variant="subtle" size="sm">辯論五 · 政府債務與赤字</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Balanced Budget vs. Sustainable Deficits</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          政府應該將「平衡預算」列為首要目標嗎？
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="resetDefaults"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 剛出生的嬰兒一落地就背負 $36,000 國債，這筆帳會壓垮未來嗎？
      </div>
      當政府支出大於稅收時，必須發行公債彌補預算赤字。支持平衡預算者指出：龐大國債不只讓下一代面臨加稅，還會減少國民儲蓄、推高實質利率、排擠民間投資，讓未來勞工生在資本更少、薪資更低的經濟體。但反對者提醒：若以一位工作 40 年、年薪 $50,000 的上班族來看，終身所得達 <strong>$2,000,000</strong>，$36,000 國債只佔不到 <strong>{{ lifetimeShare.sharePct }}%</strong>；而且只要國債成長慢於名目 GDP 成長，政府其實可以永遠維持適度赤字而不必歸零！
    </div>

    <!-- Presets -->
    <div class="mt-4 flex flex-wrap gap-2">
      <UButton size="xs" variant="soft" color="success" @click="applyPreset('balanced')">
        嚴格平衡預算（0% 赤字）
      </UButton>
      <UButton size="xs" variant="soft" color="primary" @click="applyPreset('sustainable')">
        穩定永續門檻（3.5% 赤字）
      </UButton>
      <UButton size="xs" variant="soft" color="error" @click="applyPreset('crisis')">
        高赤字危機情境（12% 赤字）
      </UButton>
    </div>

    <!-- Main Debt Sustainability Simulator -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
              <span class="font-semibold text-stone-800 dark:text-stone-200">年度預算赤字佔 GDP 比例</span>
              <span class="font-bold text-rose-700 dark:text-rose-300">{{ deficitPct.toFixed(1) }}%</span>
            </div>
            <USlider v-model="deficitPct" :min="0" :max="14" :step="0.5" color="error" @update:model-value="emit('complete')" />
            <p class="mt-1 text-xs text-stone-500 dark:text-stone-400">
              維持債務比例不上升的門檻：{{ debtSim.stableDeficitToGdpPct }}% GDP
            </p>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <div class="text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">實質成長 ({{ realGrowthPct }}%)</div>
              <USlider v-model="realGrowthPct" :min="0" :max="5" :step="0.5" color="success" @update:model-value="emit('complete')" />
            </div>
            <div>
              <div class="text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">通膨率 ({{ inflationPct }}%)</div>
              <USlider v-model="inflationPct" :min="0" :max="5" :step="0.5" color="secondary" @update:model-value="emit('complete')" />
            </div>
          </div>

          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 text-xs text-stone-700 dark:text-stone-300">
            名目 GDP 年成長率 = <strong>{{ debtSim.nominalGrowthPct }}%</strong>。<br>
            以 $11.3 兆國債規模換算，每年赤字只要不超過 <strong class="text-indigo-700 dark:text-indigo-300">${{ sustainableDollarDeficit }}B</strong>，債務／GDP 比例就不會上升。
          </div>
        </div>

        <UAlert
          :color="
            debtSim.status === 'explosive'
              ? 'error'
              : debtSim.status === 'rising'
                ? 'warning'
                : 'success'
          "
          variant="soft"
          :title="
            debtSim.status === 'explosive'
              ? '警訊：債務比例失控發散，恐觸發財政危機！'
              : debtSim.status === 'rising'
                ? '債務佔 GDP 比率持續攀升'
                : debtSim.status === 'shrinking'
                  ? '債務佔 GDP 比率逐步下降'
                  : '債務佔 GDP 比率維持永續穩定'
          "
          :description="
            debtSim.status === 'explosive'
              ? `20 年後債務將飆升至 GDP 的 ${debtSim.finalDebtToGdpPct}%（長期收斂至 ${debtSim.steadyStateDebtToGdpPct}%）。投資人一旦喪失信心、要求更高公債利率，將陷入利息滾雪球的惡性循環，被迫實施劇烈增稅與刪減社福。`
              : `20 年後債務佔 GDP 比率為 ${debtSim.finalDebtToGdpPct}%（相較起始 ${initialDebtPct}% 變化 ${debtSim.deltaDebtToGdpPct > 0 ? '+' : ''}${debtSim.deltaDebtToGdpPct}%）。`
          "
        />
      </div>

      <!-- SVG Chart -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="text-xs font-semibold text-stone-700 dark:text-stone-300">未來 20 年「國債 / GDP 比率」走勢模擬</span>
          <span class="text-xs text-stone-500 dark:text-stone-400">起始國債 = {{ initialDebtPct }}% GDP</span>
        </div>

        <svg
          :viewBox="`0 0 ${W} ${H}`"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="未來 20 年國債佔 GDP 比例走勢圖"
        >
          <!-- Danger Zone (> 130%) -->
          <rect :x="padL" :y="padT" :width="plotW" :height="yDebt(130) - padT" fill="var(--econ-svg-area-rose)" opacity="0.5" />
          <text :x="W - padR - 4" :y="padT + 14" text-anchor="end" font-size="11" fill="var(--econ-svg-rose-text)">
            債市信心警戒區 (&gt;130%)
          </text>

          <!-- Gridlines -->
          <g v-for="v in [0, 50, 100, 150, 200]" :key="v">
            <line :x1="padL" :y1="yDebt(v)" :x2="W - padR" :y2="yDebt(v)" stroke="var(--econ-svg-grid)" stroke-width="1" />
            <text :x="padL - 6" :y="yDebt(v) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">{{ v }}%</text>
          </g>
          <g v-for="yr in [0, 5, 10, 15, 20]" :key="yr">
            <text :x="xYr(yr)" :y="H - 10" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)">第{{ yr }}年</text>
          </g>

          <!-- Baseline 70% reference -->
          <line
            :x1="padL"
            :y1="yDebt(initialDebtPct)"
            :x2="W - padR"
            :y2="yDebt(initialDebtPct)"
            stroke="var(--econ-svg-muted)"
            stroke-width="1.5"
            stroke-dasharray="4 4"
          />

          <!-- Trajectory Line -->
          <path
            :d="debtPath"
            fill="none"
            :stroke="debtSim.status === 'explosive' ? '#e11d48' : debtSim.status === 'rising' ? '#d97706' : '#4f46e5'"
            stroke-width="2.8"
          />

          <!-- End point dot -->
          <circle
            :cx="xYr(20)"
            :cy="yDebt(debtSim.finalDebtToGdpPct)"
            r="5"
            :fill="debtSim.status === 'explosive' ? '#e11d48' : '#4f46e5'"
          />
        </svg>

        <div class="mt-2 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
          <strong>兩大公認合理的赤字例外：</strong>① <strong>戰爭</strong>（歷史上國債暴增最主要原因，舉債可避免戰時稅率暴漲造成巨大扭曲與不公）；② <strong>景氣衰退</strong>（衰退期稅收自動下滑，若硬要加稅或砍支出平衡預算，反而會把衰退推入深淵）。
        </div>
      </div>
    </div>

    <!-- Intergenerational Ledger Mini-Challenge -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
      <div class="text-sm font-bold text-stone-900 dark:text-stone-100 mb-1">
        互動檢驗：跨世代所得重分配（別只盯著赤字看！）
      </div>
      <p class="text-xs text-stone-600 dark:text-stone-400 mb-3">
        判斷以下四項財政政策分別是把資源從「年輕 → 年長」，還是「年長 → 年輕」移轉？
      </p>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          v-for="item in genPolicies"
          :key="item.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 space-y-2.5"
        >
          <div class="text-sm font-bold text-stone-800 dark:text-stone-200">{{ item.title }}</div>
          <div class="flex flex-wrap gap-2">
            <UButton
              size="xs"
              :color="genSelections[item.id] === 'young-to-old' ? (item.correct === 'young-to-old' ? 'success' : 'error') : 'neutral'"
              :variant="genSelections[item.id] === 'young-to-old' ? 'solid' : 'soft'"
              @click="selectGen(item.id, 'young-to-old')"
            >
              年輕 → 年長
            </UButton>
            <UButton
              size="xs"
              :color="genSelections[item.id] === 'old-to-young' ? (item.correct === 'old-to-young' ? 'success' : 'error') : 'neutral'"
              :variant="genSelections[item.id] === 'old-to-young' ? 'solid' : 'soft'"
              @click="selectGen(item.id, 'old-to-young')"
            >
              年長 → 年輕
            </UButton>
          </div>
          <p v-if="genSelections[item.id]" class="text-xs text-stone-600 dark:text-stone-400 leading-relaxed border-t border-stone-100 dark:border-stone-800/80 pt-2">
            {{ genSelections[item.id] === item.correct ? '✓ 答對！' : '✕ 再想想：' }}{{ item.explain }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
