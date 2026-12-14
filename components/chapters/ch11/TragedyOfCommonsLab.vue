<script setup lang="ts">
import {
  computeWiknamState,
  getWiknamSchedule,
  solveWiknamEquilibrium,
  WIKNAM_FARM_YIELD
} from '~/utils/ch11Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const mode = ref<'manual' | 'tax'>('manual')
const lakeFishersM = ref(4) // Default: Freedom Party free-access equilibrium
const fishingTax = ref(0)

const currentState = computed(() =>
  mode.value === 'manual'
    ? computeWiknamState(lakeFishersM.value, 0)
    : solveWiknamEquilibrium(fishingTax.value)
)

const schedule = getWiknamSchedule()

function applyPolicyPreset(preset: 'freedom' | 'optimal' | 'tax') {
  if (preset === 'freedom') {
    mode.value = 'manual'
    lakeFishersM.value = 4
    fishingTax.value = 0
  } else if (preset === 'optimal') {
    mode.value = 'manual'
    lakeFishersM.value = 2
    fishingTax.value = 0
  } else {
    mode.value = 'tax'
    fishingTax.value = 2
    lakeFishersM.value = 2
  }
  emit('complete')
}

function onManualChange() {
  mode.value = 'manual'
  emit('complete')
}

function onTaxChange() {
  mode.value = 'tax'
  emit('complete')
}

// SVG 1: Average Product X = 6 - N, Marginal Product = 6 - 2N, Farm Yield = 2
// X: N from 0 to 5 -> 48 to 318; Y: fish from -2 to 6 -> 178 to 26
function x1(n: number): number {
  return 48 + (n / 5) * 265
}
function y1(val: number): number {
  const clamped = Math.min(6, Math.max(-2, val))
  return 178 - ((clamped + 2) / 8) * 150
}

// SVG 2: Total Fish Output = 10 + 4N - N^2 (range 5 to 14)
// X: N from 0 to 5 -> 48 to 313; Y: 0 to 16 -> 178 to 28
function y2(totalFish: number): number {
  const clamped = Math.min(16, Math.max(0, totalFish))
  return 178 - (clamped / 16) * 150
}

const totalCurvePath = computed(() => {
  const pts: string[] = []
  for (let i = 0; i <= 50; i++) {
    const n = i * 0.1
    const st = computeWiknamState(n, 0)
    pts.push(`${i === 0 ? 'M' : 'L'} ${x1(n).toFixed(1)} ${y2(st.totalFishM).toFixed(1)}`)
  }
  return pts.join(' ')
})

function resetLab() {
  applyPolicyPreset('freedom')
}
</script>

<template>
  <section
    id="sec-tragedy-of-commons"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="error" variant="subtle" size="sm">共有資源 · 共有財悲劇</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">Tragedy of the Commons</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          共有財悲劇：為什麼「大家都能免費使用」最後卻毀了資源？
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetLab"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained narrative hook -->
    <div class="rounded-xl border-l-4 border-rose-400 bg-rose-50/60 dark:bg-rose-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 中世紀公共牧場與維克南（Wiknam）湖泊漁場
      </div>
      在中世紀小鎮裡，居民共同擁有一片公共牧場（Town Common），起初牧草豐美，誰放羊都不影響別人；但隨著人口增加、羊群變多，每一戶多養一隻羊都會啃掉別人家羊群的草，卻沒有單一家庭願意主動縮減羊群，最終草地徹底荒蕪。同樣的邏輯也發生在 <strong>500 萬人口的維克南國</strong>：居民可在「養殖魚場」穩定每天生產 <strong>2 條魚</strong>，或去「公共湖泊」免費捕魚——但湖裡捕魚的人越多（設為 $N$ 百萬人），每個人每天捕到的魚就越少（<strong>X = 6 − N</strong> 條）。讓我們用互動模擬看看自由開放與課稅管制的驚人差距！
    </div>

    <!-- Preset buttons -->
    <div class="flex flex-wrap gap-2">
      <UButton
        size="xs"
        :color="mode === 'manual' && currentState.lakeFishersM === 4 ? 'error' : 'neutral'"
        :variant="mode === 'manual' && currentState.lakeFishersM === 4 ? 'solid' : 'soft'"
        @click="applyPolicyPreset('freedom')"
      >
        自由開放均衡（自由黨 · N = 400 萬）
      </UButton>
      <UButton
        size="xs"
        :color="mode === 'manual' && currentState.lakeFishersM === 2 ? 'primary' : 'neutral'"
        :variant="mode === 'manual' && currentState.lakeFishersM === 2 ? 'solid' : 'soft'"
        @click="applyPolicyPreset('optimal')"
      >
        總產出最大（效率黨 · N = 200 萬）
      </UButton>
      <UButton
        size="xs"
        :color="mode === 'tax' && fishingTax === 2 ? 'success' : 'neutral'"
        :variant="mode === 'tax' && fishingTax === 2 ? 'solid' : 'soft'"
        @click="applyPolicyPreset('tax')"
      >
        捕魚矯正稅 T = 2 條 + 全民退稅（帕累托改善）
      </UButton>
    </div>

    <!-- Controls -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
      <div class="space-y-1.5 min-w-0">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-stone-300">
          <span>手動調整湖泊捕魚人數（N）</span>
          <span class="font-bold text-indigo-700 dark:text-indigo-300">
            湖泊 {{ currentState.lakeFishersM.toFixed(1) }} 百萬人 ／ 魚場 {{ currentState.farmWorkersM.toFixed(1) }} 百萬人
          </span>
        </div>
        <USlider
          v-model="lakeFishersM"
          :min="0"
          :max="5"
          :step="0.5"
          color="primary"
          @update:model-value="onManualChange"
        />
        <p class="text-xs text-slate-500 dark:text-stone-400">
          自由開放時，只要湖泊人均漁獲 &gt; 2 條，大家就會持續湧入湖泊，直到人均漁獲跌到與魚場相同的 2 條（N = 4）。
        </p>
      </div>

      <div class="space-y-1.5 min-w-0">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-stone-300">
          <span>對湖泊捕魚課徵矯正稅（T，稅收全民均分）</span>
          <span class="font-bold text-emerald-700 dark:text-emerald-300">每名漁夫課稅 {{ fishingTax.toFixed(1) }} 條／日</span>
        </div>
        <USlider
          v-model="fishingTax"
          :min="0"
          :max="4"
          :step="0.5"
          color="success"
          @update:model-value="onTaxChange"
        />
        <p class="text-xs text-slate-500 dark:text-stone-400">
          課稅後湖泊稅後報酬 = 6 − N − T，人們會移動直到 6 − N − T = 2（即 N = 4 − T）。
        </p>
      </div>
    </div>

    <!-- Dual SVG Charts -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <!-- SVG 1: Average vs Marginal Product -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="text-xs font-bold text-slate-700 dark:text-stone-300 mb-2">
          圖 A · 湖泊人均漁獲（私人誘因）vs. 邊際社會產出
        </div>
        <svg
          viewBox="0 0 340 210"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="湖泊人均漁獲與邊際社會產出交點圖"
        >
          <!-- Axes -->
          <line x1="48" y1="24" x2="48" y2="178" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
          <line x1="48" :y1="y1(0)" x2="322" :y2="y1(0)" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />

          <!-- Y ticks -->
          <text x="42" :y="y1(6) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10">6</text>
          <text x="42" :y="y1(4) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10">4</text>
          <text x="42" :y="y1(2) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10">2</text>
          <text x="42" :y="y1(0) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10">0</text>
          <text x="42" :y="y1(-2) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10">-2</text>

          <!-- X ticks -->
          <text
            v-for="n in [0, 1, 2, 3, 4, 5]"
            :key="n"
            :x="x1(n)"
            y="194"
            text-anchor="middle"
            class="fill-slate-500 dark:fill-stone-400"
            font-size="10"
          >
            {{ n }}M
          </text>
          <text x="184" y="207" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 font-semibold" font-size="10">
            湖泊捕魚人數 N（百萬人）
          </text>

          <!-- Farm yield horizontal line (y = 2) -->
          <line
            x1="48"
            :y1="y1(WIKNAM_FARM_YIELD)"
            x2="313"
            :y2="y1(WIKNAM_FARM_YIELD)"
            stroke="#d97706"
            stroke-width="2"
            stroke-dasharray="5 3"
          />
          <text x="313" :y="y1(2) - 5" text-anchor="end" class="fill-amber-700 dark:fill-amber-300 font-bold" font-size="10">
            魚場固定產出 = 2
          </text>

          <!-- Average Product line X = 6 - N -->
          <line :x1="x1(0)" :y1="y1(6)" :x2="x1(5)" :y2="y1(1)" stroke="#4f46e5" stroke-width="2.5" />
          <text :x="x1(3.8)" :y="y1(2.8)" class="fill-indigo-700 dark:fill-indigo-300 font-bold" font-size="10">
            人均漁獲 6−N
          </text>

          <!-- Marginal Social Product line MP = 6 - 2N (from N=0 to N=4) -->
          <line :x1="x1(0)" :y1="y1(6)" :x2="x1(4)" :y2="y1(-2)" stroke="#e11d48" stroke-width="2" stroke-dasharray="4 3" />
          <text :x="x1(2.2)" :y="y1(0.4)" class="fill-rose-700 dark:fill-rose-300 font-bold" font-size="10">
            邊際產出 6−2N
          </text>

          <!-- Active vertical marker -->
          <line
            :x1="x1(currentState.lakeFishersM)"
            y1="26"
            :x2="x1(currentState.lakeFishersM)"
            y2="178"
            stroke="var(--econ-svg-axis)"
            stroke-width="1.2"
            stroke-dasharray="3 3"
          />
          <circle
            :cx="x1(currentState.lakeFishersM)"
            :cy="y1(currentState.lakeAvgCatch)"
            r="5.5"
            fill="#4f46e5"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="1.5"
          />
        </svg>
      </div>

      <!-- SVG 2: Total Fish Output Inverted-U -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="text-xs font-bold text-slate-700 dark:text-stone-300 mb-2">
          圖 B · 全國每日總漁獲量（湖泊 + 魚場）
        </div>
        <svg
          viewBox="0 0 340 210"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="全國每日總漁獲量倒 U 曲線圖"
        >
          <!-- Axes -->
          <line x1="48" y1="24" x2="48" y2="178" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
          <line x1="48" y1="178" x2="322" y2="178" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />

          <!-- Y ticks -->
          <text x="42" :y="y2(16) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10">16M</text>
          <text x="42" :y="y2(12) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10">12M</text>
          <text x="42" :y="y2(8) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10">8M</text>
          <text x="42" :y="y2(4) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10">4M</text>
          <text x="42" :y="y2(0) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10">0</text>

          <!-- X ticks -->
          <text
            v-for="n in [0, 1, 2, 3, 4, 5]"
            :key="n"
            :x="x1(n)"
            y="194"
            text-anchor="middle"
            class="fill-slate-500 dark:fill-stone-400"
            font-size="10"
          >
            {{ n }}M
          </text>
          <text x="184" y="207" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 font-semibold" font-size="10">
            湖泊捕魚人數 N（百萬人）
          </text>

          <!-- Inverted-U Curve -->
          <path :d="totalCurvePath" fill="none" stroke="#10b981" stroke-width="2.8" />

          <!-- Peak marker at N=2, Total=14 -->
          <circle :cx="x1(2)" :cy="y2(14)" r="4" fill="#059669" />
          <text :x="x1(2)" :y="y2(14) - 8" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 font-bold" font-size="10">
            最適高峰 14M（N=2）
          </text>

          <!-- Current marker -->
          <line
            :x1="x1(currentState.lakeFishersM)"
            y1="178"
            :x2="x1(currentState.lakeFishersM)"
            :y2="y2(currentState.totalFishM)"
            stroke="var(--econ-svg-axis)"
            stroke-width="1.2"
            stroke-dasharray="3 3"
          />
          <circle
            :cx="x1(currentState.lakeFishersM)"
            :cy="y2(currentState.totalFishM)"
            r="6"
            :fill="currentState.totalFishM >= 14 ? '#059669' : '#e11d48'"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="2"
          />
        </svg>
      </div>
    </div>

    <!-- Live KPI Tiles -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
        <div class="text-xs text-slate-500 dark:text-stone-400">全國每日總漁獲</div>
        <div class="text-base sm:text-lg font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
          {{ currentState.totalFishM.toFixed(1) }} 百萬條
        </div>
        <div class="text-xs text-slate-500 dark:text-stone-400">
          湖泊 {{ currentState.lakeTotalFishM.toFixed(1) }}M + 魚場 {{ currentState.farmTotalFishM.toFixed(1) }}M
        </div>
      </div>
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
        <div class="text-xs text-slate-500 dark:text-stone-400">湖泊人均捕獲（稅前）</div>
        <div class="text-base sm:text-lg font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">
          {{ currentState.lakeAvgCatch.toFixed(1) }} 條／日
        </div>
        <div class="text-xs text-slate-500 dark:text-stone-400">
          邊際社會產出 {{ currentState.lakeMarginalProduct.toFixed(1) }} 條
        </div>
      </div>
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
        <div class="text-xs text-slate-500 dark:text-stone-400">每人稅收退稅（全民均分）</div>
        <div class="text-base sm:text-lg font-bold text-amber-700 dark:text-amber-300 mt-0.5">
          +{{ currentState.rebatePerResident.toFixed(2) }} 條／日
        </div>
        <div class="text-xs text-slate-500 dark:text-stone-400">總稅收 {{ currentState.taxRevenueM.toFixed(1) }}M 條</div>
      </div>
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
        <div class="text-xs text-slate-500 dark:text-stone-400">居民實得報酬（含退稅）</div>
        <div class="text-base sm:text-lg font-bold text-slate-900 dark:text-stone-100 mt-0.5">
          {{ currentState.netIncomeFarmWorker.toFixed(2) }} 條／日
        </div>
        <div class="text-xs text-slate-500 dark:text-stone-400">
          {{
            currentState.netIncomeFarmWorker > 2
              ? '比自由放任（2.0 條）人人都更富有！'
              : '等同於自由放任水準'
          }}
        </div>
      </div>
    </div>

    <!-- Schedule Table -->
    <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
      <table class="w-full text-xs sm:text-sm text-left border-collapse">
        <thead class="bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300">
          <tr>
            <th class="px-3 py-2 font-semibold">湖泊人數 N</th>
            <th class="px-3 py-2 font-semibold">魚場人數</th>
            <th class="px-3 py-2 font-semibold">湖泊人均 (6−N)</th>
            <th class="px-3 py-2 font-semibold">湖泊總產出</th>
            <th class="px-3 py-2 font-semibold">魚場總產出</th>
            <th class="px-3 py-2 font-semibold text-emerald-700 dark:text-emerald-300">全國總產出</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-stone-200 dark:divide-stone-800 bg-white dark:bg-stone-900">
          <tr
            v-for="row in schedule"
            :key="row.lakeFishersM"
            :class="[
              row.lakeFishersM === 2 ? 'bg-emerald-50/50 dark:bg-emerald-950/30 font-semibold' : '',
              row.lakeFishersM === 4 ? 'bg-rose-50/40 dark:bg-rose-950/30' : ''
            ]"
          >
            <td class="px-3 py-2">
              {{ row.lakeFishersM }}M
              <UBadge v-if="row.lakeFishersM === 2" color="success" variant="subtle" size="xs" class="ml-1">
                效率最適
              </UBadge>
              <UBadge v-if="row.lakeFishersM === 4" color="error" variant="subtle" size="xs" class="ml-1">
                自由均衡
              </UBadge>
            </td>
            <td class="px-3 py-2">{{ row.farmWorkersM }}M</td>
            <td class="px-3 py-2">{{ row.lakeAvgCatch }} 條</td>
            <td class="px-3 py-2">{{ row.lakeTotalFishM }}M</td>
            <td class="px-3 py-2">{{ row.farmTotalFishM }}M</td>
            <td class="px-3 py-2 font-bold text-emerald-700 dark:text-emerald-300">{{ row.totalFishM }}M</td>
          </tr>
        </tbody>
      </table>
    </div>

    <UAlert
      color="primary"
      variant="subtle"
      icon="i-lucide-fence"
      title="破解共有財悲劇的四種方法（含 17 世紀英國圈地運動）"
      description="除了像維克南這樣對過度使用者「課徵矯正稅」，政府也能透過「直接管制使用上限」、「拍賣限量使用許可證」，或者乾脆像 17 世紀英國圈地運動一樣「劃分產權、圍上柵欄」，把公共牧場變成私有財——正如亞里斯多德兩千多年前所說：『眾人共有的事物最不受照顧，因為人們對屬於自己的財產遠比共有的更上心。』"
    />
  </section>
</template>
