<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  calcMoneyMarketEquilibrium,
  getMoneyDemandCurvePoints,
  calcMoneyMarketDisequilibrium
} from '~/utils/ch30Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const moneySupply = ref(100)
const demandFactor = ref(50)
const adjustmentStep = ref(0)

const baseEq = calcMoneyMarketEquilibrium(100, 50)
const currentEq = computed(() => calcMoneyMarketEquilibrium(moneySupply.value, demandFactor.value))
const immediateDiseq = computed(() =>
  calcMoneyMarketDisequilibrium(moneySupply.value, demandFactor.value, baseEq.priceLevel)
)

// SVG coordinates: x maps M in [0, 320], y maps valueOfMoney (1/P) in [0, 1.05]
const padL = 56
const padR = 56
const padT = 24
const padB = 40
const chartW = 420 - padL - padR
const chartH = 260 - padT - padB

function xOfM(m: number): number {
  const clamped = Math.max(0, Math.min(300, m))
  return padL + (clamped / 300) * chartW
}

function yOfVal(v: number): number {
  const clamped = Math.max(0.05, Math.min(1.05, v))
  return padT + chartH - (clamped / 1.05) * chartH
}

const mdPath = computed(() => {
  const pts = getMoneyDemandCurvePoints(demandFactor.value, 0.17, 1.0, 36)
  return pts
    .filter(p => p.m <= 300)
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOfM(p.m).toFixed(1)} ${yOfVal(p.valueOfMoney).toFixed(1)}`)
    .join(' ')
})

const baseMdPath = computed(() => {
  const pts = getMoneyDemandCurvePoints(50, 0.17, 1.0, 36)
  return pts
    .filter(p => p.m <= 300)
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOfM(p.m).toFixed(1)} ${yOfVal(p.valueOfMoney).toFixed(1)}`)
    .join(' ')
})

const yTicks = [
  { val: 1.0, valLabel: '1', pLabel: '1.0' },
  { val: 0.75, valLabel: '3/4', pLabel: '1.33' },
  { val: 0.5, valLabel: '1/2', pLabel: '2.0' },
  { val: 0.25, valLabel: '1/4', pLabel: '4.0' }
]

const adjustmentSteps = [
  {
    title: '步驟 1：央行注入新貨幣（MS 右移）',
    desc: '假設原本處於均衡 A（P = 2，1/P = 1/2），央行透過公開市場買進公債（或直升機撒錢）讓貨幣供給從 100 翻倍至 200。'
  },
  {
    title: '步驟 2：舊物價水準下出現「超額貨幣供給」',
    desc: '在物價仍為 2 時，民眾手上的現金超過日常交易所需。大家會把多餘現金拿去買商品、買債券或存銀行（銀行再放款給別人消費），全面推升對商品與服務的需求。'
  },
  {
    title: '步驟 3：產能不變下物價上漲，回到新均衡 B',
    desc: '經濟體的實體產出取決於勞動、資本與技術，不會因印鈔而增加。更強的商品需求推升物價從 2 漲到 4（貨幣價值從 1/2 跌至 1/4），直到每筆交易需要更多鈔票、貨幣供需重新平衡。'
  }
]

function applyScenario(ms: number, k: number, step: number = 0) {
  moneySupply.value = ms
  demandFactor.value = k
  adjustmentStep.value = step
  emit('complete')
}

function reset() {
  moneySupply.value = 100
  demandFactor.value = 50
  adjustmentStep.value = 0
}
</script>

<template>
  <section
    id="sec-money-market"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">核心模型 · 貨幣市場均衡</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Value of Money & Monetary Injection</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          貨幣供給、貨幣需求與物價水準的決定
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="reset"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 直升機撒錢與貨幣的購買力
      </div>
      物價水準（<span class="font-semibold">P</span>）有兩種解讀：它既是一籃商品的價格，其倒數（<span class="font-semibold">1/P</span>）更是「1 美元能買到多少商品」的<strong>貨幣價值（Value of Money）</strong>。當一支冰淇淋從 $2 漲到 $3，1 美元的價值就從半支縮水成三分之一支。試著想像央行開直升機在全國撒下新鈔讓貨幣供給翻倍，或是信用卡普及讓大家少帶現金，看看雙縱軸圖上的物價與貨幣價值如何重新達成長期均衡！
    </div>

    <!-- Preset buttons -->
    <div class="mt-4 flex flex-wrap gap-2">
      <UButton size="xs" variant="soft" color="neutral" @click="applyScenario(100, 50, 0)">
        基準均衡 A (MS=100)
      </UButton>
      <UButton size="xs" variant="soft" color="error" @click="applyScenario(200, 50, 2)">
        直升機撒錢：貨幣翻倍 (MS=200)
      </UButton>
      <UButton size="xs" variant="soft" color="secondary" @click="applyScenario(100, 35, 0)">
        信用卡普及：貨幣需求減少 (MD左移)
      </UButton>
      <UButton size="xs" variant="soft" color="success" @click="applyScenario(70, 35, 0)">
        央行緊縮抵銷信用卡衝擊
      </UButton>
    </div>

    <div class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Controls & Readouts -->
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
          <div class="space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-medium text-stone-700 dark:text-stone-300">央行貨幣供給（MS）</span>
              <span class="font-bold text-rose-700 dark:text-rose-300">{{ moneySupply }}</span>
            </div>
            <USlider
              v-model="moneySupply"
              :min="50"
              :max="250"
              :step="10"
              color="error"
              @update:model-value="emit('complete')"
            />
          </div>

          <div class="space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-medium text-stone-700 dark:text-stone-300">貨幣需求強度（MD 係數）</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ demandFactor }}</span>
            </div>
            <USlider
              v-model="demandFactor"
              :min="25"
              :max="75"
              :step="5"
              color="primary"
              @update:model-value="emit('complete')"
            />
            <p class="text-xs text-stone-500 dark:text-stone-400">
              當 ATM 或信用卡越普及，人們需要留在錢包的現金越少，MD 向左移。
            </p>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/60 dark:bg-indigo-950/40 p-3">
            <div class="text-xs text-indigo-700 dark:text-indigo-300 font-medium">均衡貨幣價值 (1/P)</div>
            <div class="text-lg sm:text-xl font-bold text-indigo-950 dark:text-indigo-100 mt-0.5">
              {{ currentEq.valueOfMoney.toFixed(2) }}
            </div>
            <div class="text-xs text-stone-500 dark:text-stone-400 mt-0.5">每 $1 可換商品量</div>
          </div>
          <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-3">
            <div class="text-xs text-amber-800 dark:text-amber-300 font-medium">均衡物價水準 (P)</div>
            <div class="text-lg sm:text-xl font-bold text-amber-950 dark:text-amber-100 mt-0.5">
              {{ currentEq.priceLevel.toFixed(2) }}
            </div>
            <div class="text-xs text-stone-500 dark:text-stone-400 mt-0.5">基準點 A 為 2.00</div>
          </div>
        </div>

        <UAlert
          v-if="immediateDiseq.status !== 'equilibrium'"
          :color="immediateDiseq.status === 'excess-supply' ? 'warning' : 'primary'"
          variant="subtle"
          icon="i-lucide-activity"
          :title="immediateDiseq.status === 'excess-supply' ? '舊物價 P = 2.0 下出現超額貨幣供給' : '舊物價 P = 2.0 下出現超額貨幣需求'"
          :description="immediateDiseq.status === 'excess-supply'
            ? `在原物價 P = 2 下，供給 ${immediateDiseq.quantitySupplied} 大於需求 ${immediateDiseq.quantityDemanded.toFixed(0)}，多餘現金流入消費市場，推升物價至 P = ${currentEq.priceLevel.toFixed(2)}。`
            : `在原物價 P = 2 下，供給 ${immediateDiseq.quantitySupplied} 小於需求 ${immediateDiseq.quantityDemanded.toFixed(0)}，支出收縮壓低物價至 P = ${currentEq.priceLevel.toFixed(2)}。`"
        />
      </div>

      <!-- Dual-Axis Interactive SVG -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs text-stone-600 dark:text-stone-400">
          <span class="font-semibold">長期貨幣市場均衡（注意右側物價軸為倒置！）</span>
          <span class="text-stone-500 dark:text-stone-400">左軸 1/P 向上增 · 右軸 P 向下增</span>
        </div>
        <svg viewBox="0 0 420 260" class="w-full h-auto max-w-full select-none">
          <!-- Left Axis (1/P) -->
          <line :x1="padL" :y1="padT" :x2="padL" :y2="padT + chartH" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <!-- Right Axis (Inverted P) -->
          <line :x1="padL + chartW" :y1="padT" :x2="padL + chartW" :y2="padT + chartH" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <!-- Bottom Axis (Quantity of Money) -->
          <line :x1="padL" :y1="padT + chartH" :x2="padL + chartW" :y2="padT + chartH" stroke="var(--econ-svg-muted)" stroke-width="1.5" />

          <!-- Axis Titles -->
          <text :x="padL - 6" y="15" text-anchor="middle" class="fill-indigo-800 dark:fill-indigo-300 text-[11px] font-bold">
            貨幣價值 1/P
          </text>
          <text :x="padL + chartW + 4" y="15" text-anchor="middle" class="fill-amber-800 dark:fill-amber-300 text-[11px] font-bold">
            物價水準 P
          </text>
          <text :x="padL + chartW / 2" y="250" text-anchor="middle" class="fill-stone-700 dark:fill-stone-200 text-[11px] font-semibold">
            貨幣數量（Quantity of Money）
          </text>

          <!-- Horizontal Reference Ticks -->
          <g v-for="t in yTicks" :key="t.val">
            <line
              :x1="padL"
              :y1="yOfVal(t.val)"
              :x2="padL + chartW"
              :y2="yOfVal(t.val)"
              stroke="var(--econ-svg-grid)"
              stroke-dasharray="3 3"
              stroke-width="1"
            />
            <text :x="padL - 8" :y="yOfVal(t.val) + 4" text-anchor="end" class="fill-indigo-700 dark:fill-indigo-300 text-[11px]">
              {{ t.valLabel }}
            </text>
            <text :x="padL + chartW + 8" :y="yOfVal(t.val) + 4" text-anchor="start" class="fill-amber-700 dark:fill-amber-300 text-[11px]">
              {{ t.pLabel }}
            </text>
          </g>

          <!-- Baseline MD (dashed if shifted) -->
          <path
            v-if="demandFactor !== 50"
            :d="baseMdPath"
            fill="none"
            stroke="#a5b4fc"
            stroke-width="1.8"
            stroke-dasharray="5 4"
          />

          <!-- Current MD Curve -->
          <path
            :d="mdPath"
            fill="none"
            stroke="#4f46e5"
            stroke-width="2.5"
            stroke-linecap="round"
          />
          <text
            :x="padL + chartW - 12"
            :y="yOfVal(Math.max(0.18, demandFactor / 285)) - 6"
            text-anchor="end"
            class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold"
          >
            MD
          </text>

          <!-- Baseline MS1 (dashed if shifted) -->
          <line
            v-if="moneySupply !== 100"
            :x1="xOfM(100)"
            :y1="padT"
            :x2="xOfM(100)"
            :y2="padT + chartH"
            stroke="var(--econ-svg-muted-slate)"
            stroke-width="1.8"
            stroke-dasharray="5 4"
          />
          <text
            v-if="moneySupply !== 100"
            :x="xOfM(100)"
            :y="padT + chartH + 14"
            text-anchor="middle"
            class="fill-stone-500 dark:fill-stone-400 text-[10px]"
          >
            M1=100
          </text>

          <!-- Current MS Line -->
          <line
            :x1="xOfM(moneySupply)"
            :y1="padT"
            :x2="xOfM(moneySupply)"
            :y2="padT + chartH"
            stroke="#e11d48"
            stroke-width="2.5"
          />
          <text
            :x="xOfM(moneySupply)"
            :y="padT + 14"
            dx="6"
            class="fill-rose-700 dark:fill-rose-300 text-[11px] font-bold"
          >
            MS
          </text>
          <text
            :x="xOfM(moneySupply)"
            :y="padT + chartH + 14"
            text-anchor="middle"
            class="fill-rose-700 dark:fill-rose-300 text-[10px] font-bold"
          >
            M={{ moneySupply }}
          </text>

          <!-- Baseline Point A -->
          <circle :cx="xOfM(100)" :cy="yOfVal(0.5)" r="4" fill="var(--econ-svg-muted-slate)" />
          <text :x="xOfM(100) + 7" :y="yOfVal(0.5) - 6" class="fill-stone-600 dark:fill-stone-300 text-[11px] font-bold">A</text>

          <!-- Current Equilibrium Horizontal Guide & Point -->
          <line
            :x1="padL"
            :y1="yOfVal(currentEq.valueOfMoney)"
            :x2="padL + chartW"
            :y2="yOfVal(currentEq.valueOfMoney)"
            stroke="#10b981"
            stroke-dasharray="4 3"
            stroke-width="1.5"
          />
          <circle
            :cx="xOfM(currentEq.moneySupply)"
            :cy="yOfVal(currentEq.valueOfMoney)"
            r="5.5"
            fill="#10b981"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="1.5"
          />
          <text
            :x="xOfM(currentEq.moneySupply) + 8"
            :y="yOfVal(currentEq.valueOfMoney) + 4"
            class="fill-emerald-800 dark:fill-emerald-300 text-[11px] font-bold"
          >
            {{ moneySupply === 100 && demandFactor === 50 ? '均衡 A' : '新均衡 B' }}
          </text>
        </svg>
      </div>
    </div>

    <!-- Step-by-step Adjustment Process -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200">
          動態調整歷程：印鈔後如何從 A 走到 B？
        </span>
        <div class="flex flex-wrap gap-1.5">
          <UButton
            v-for="(s, idx) in adjustmentSteps"
            :key="idx"
            size="xs"
            :color="adjustmentStep === idx ? 'primary' : 'neutral'"
            :variant="adjustmentStep === idx ? 'solid' : 'soft'"
            @click="adjustmentStep = idx; emit('complete')"
          >
            步驟 {{ idx + 1 }}
          </UButton>
        </div>
      </div>
      <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
        <div class="text-xs sm:text-sm font-bold text-indigo-800 dark:text-indigo-300">
          {{ adjustmentSteps[adjustmentStep].title }}
        </div>
        <p class="text-xs sm:text-sm text-stone-700 dark:text-stone-300 mt-1 leading-relaxed">
          {{ adjustmentSteps[adjustmentStep].desc }}
        </p>
      </div>
    </div>
  </section>
</template>
