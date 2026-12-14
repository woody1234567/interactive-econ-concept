<script setup lang="ts">
import { ref, computed } from 'vue'
import { calcLongRunState, LONG_RUN_LABOR_POLICIES } from '~/utils/ch35Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const moneyGrowth = ref<number>(3)
const selectedPolicyId = ref<string>('baseline')

const activePolicy = computed(
  () => LONG_RUN_LABOR_POLICIES.find(p => p.id === selectedPolicyId.value) ?? LONG_RUN_LABOR_POLICIES[0]
)

const state = computed(() =>
  calcLongRunState(moneyGrowth.value, activePolicy.value.naturalUnemployment)
)

function selectPolicy(id: string) {
  selectedPolicyId.value = id
  emit('complete')
}

function onMoneyChange() {
  emit('complete')
}

function resetLab() {
  moneyGrowth.value = 3
  selectedPolicyId.value = 'baseline'
}

// Left SVG: LRAS (viewBox 0 0 360 250)
const xOut = (y: number) => 52 + ((y - 14500) / 2000) * 280
const yPrice = (p: number) => 210 - ((p - 98) / 16) * 182

// AD curve passing through (naturalOutput, priceLevel)
const adSegment = computed(() => {
  const y1 = Math.max(14650, state.value.naturalOutput - 550)
  const y2 = Math.min(16350, state.value.naturalOutput + 550)
  const p1 = state.value.priceLevel - 0.006 * (y1 - state.value.naturalOutput)
  const p2 = state.value.priceLevel - 0.006 * (y2 - state.value.naturalOutput)
  return {
    x1: xOut(y1),
    y1: yPrice(Math.min(113, Math.max(99, p1))),
    x2: xOut(y2),
    y2: yPrice(Math.min(113, Math.max(99, p2)))
  }
})

// Right SVG: LRPC (viewBox 0 0 360 250)
const xUnemp = (u: number) => 52 + (u / 10) * 280
const yInfl = (pi: number) => 210 - (pi / 12) * 182
</script>

<template>
  <section
    id="sec-long-run-phillips"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="success" variant="subtle" size="sm">長期均衡 · 貨幣中立性</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Long-Run Phillips Curve</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          長期垂直菲利浦曲線與「自然」失業率
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="resetLab"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 印鈔票能永遠消滅失業嗎？
      </div>
      1960 年代許多官員曾樂觀地相信：只要央行願意每年多印一點鈔票、容忍較高的通膨，就能把失業率永久壓在低檔。
      然而 1968 年經濟學家傅利曼（Milton Friedman）與菲爾普斯（Edmund Phelps）提出反駁：央行能控制的只是<strong>名目變數</strong>（貨幣與物價），
      長期下來工資與物價會同比例調整，決定長期失業率的其實是勞動市場的結構（如職業媒合效率、工會與最低工資），而非印鈔速度。
    </div>

    <!-- Controls -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div class="lg:col-span-6 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <label class="text-sm font-semibold text-stone-800 dark:text-stone-200">
            1. 央行長期貨幣供給成長率
          </label>
          <UBadge color="primary" variant="soft" size="sm">
            年增 {{ moneyGrowth.toFixed(1) }}%
          </UBadge>
        </div>
        <USlider
          v-model="moneyGrowth"
          :min="1"
          :max="10"
          :step="0.5"
          color="primary"
          @update:model-value="onMoneyChange"
        />
        <p class="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
          試著把貨幣成長率從 2% 拉到 9%：你會看到右圖的均衡點沿著<strong>垂直線</strong>直直往上移動——通膨飆升，但失業率紋絲不動！
        </p>
      </div>

      <div class="lg:col-span-6 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-sm font-semibold text-stone-800 dark:text-stone-200">
            2. 改變勞動市場結構政策（移動自然失業率）
          </span>
          <UBadge color="success" variant="soft" size="sm">
            自然失業率 {{ state.naturalUnemployment.toFixed(1) }}%
          </UBadge>
        </div>
        <div class="flex flex-wrap gap-2">
          <UButton
            v-for="policy in LONG_RUN_LABOR_POLICIES"
            :key="policy.id"
            size="xs"
            :variant="selectedPolicyId === policy.id ? 'solid' : 'soft'"
            :color="policy.category === 'lower' ? 'success' : policy.category === 'higher' ? 'error' : 'neutral'"
            @click="selectPolicy(policy.id)"
          >
            {{ policy.label }}
          </UButton>
        </div>
        <p class="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
          {{ activePolicy.summary }}
        </p>
      </div>
    </div>

    <!-- Dual SVG -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
      <!-- Left: Vertical LRAS -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200 mb-2">
          （左圖）長期總合供給曲線（LRAS）
        </div>
        <svg viewBox="0 0 360 250" class="w-full h-auto max-w-full select-none">
          <line x1="52" y1="210" x2="340" y2="210" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <line x1="52" y1="210" x2="52" y2="22" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <text x="200" y="242" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)" font-weight="600">
            總產出數量（自然產出 = {{ state.naturalOutput.toLocaleString() }}）
          </text>
          <text x="16" y="116" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)" font-weight="600" transform="rotate(-90 16 116)">
            物價水準（P）
          </text>

          <!-- Baseline LRAS ghost -->
          <line
            :x1="xOut(15500)"
            y1="30"
            :x2="xOut(15500)"
            y2="210"
            stroke="var(--econ-svg-grid)"
            stroke-width="1.5"
            stroke-dasharray="4 3"
          />

          <!-- Active LRAS -->
          <line
            :x1="xOut(state.naturalOutput)"
            y1="30"
            :x2="xOut(state.naturalOutput)"
            y2="210"
            stroke="#059669"
            stroke-width="3"
          />
          <text :x="xOut(state.naturalOutput)" y="22" text-anchor="middle" font-size="11" fill="var(--econ-svg-emerald-text)" font-weight="700">
            LRAS
          </text>

          <!-- AD curve -->
          <line
            :x1="adSegment.x1"
            :y1="adSegment.y1"
            :x2="adSegment.x2"
            :y2="adSegment.y2"
            stroke="#4f46e5"
            stroke-width="2.4"
          />

          <!-- Price guide -->
          <line
            x1="52"
            :y1="yPrice(state.priceLevel)"
            :x2="xOut(state.naturalOutput)"
            :y2="yPrice(state.priceLevel)"
            stroke="#4f46e5"
            stroke-width="1.2"
            stroke-dasharray="3 3"
          />
          <text x="45" :y="yPrice(state.priceLevel) + 4" text-anchor="end" font-size="10.5" fill="var(--econ-svg-indigo-text)" font-weight="600">
            {{ state.priceLevel.toFixed(0) }}
          </text>

          <!-- Equilibrium Dot -->
          <circle
            :cx="xOut(state.naturalOutput)"
            :cy="yPrice(state.priceLevel)"
            r="6.5"
            fill="#4f46e5"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="2"
          />
        </svg>
      </div>

      <!-- Right: Vertical LRPC -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200 mb-2">
          （右圖）長期菲利浦曲線（LRPC）
        </div>
        <svg viewBox="0 0 360 250" class="w-full h-auto max-w-full select-none">
          <line x1="52" y1="210" x2="340" y2="210" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <line x1="52" y1="210" x2="52" y2="22" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <text x="200" y="242" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)" font-weight="600">
            失業率（自然失業率 = {{ state.naturalUnemployment.toFixed(1) }}%）
          </text>
          <text x="16" y="116" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)" font-weight="600" transform="rotate(-90 16 116)">
            通貨膨脹率（%）
          </text>

          <g v-for="uTick in [2, 4, 6, 8]" :key="`lu-${uTick}`">
            <line :x1="xUnemp(uTick)" y1="210" :x2="xUnemp(uTick)" y2="215" stroke="var(--econ-svg-muted)" />
            <text :x="xUnemp(uTick)" y="227" text-anchor="middle" font-size="10.5" fill="var(--econ-svg-muted)">{{ uTick }}%</text>
          </g>
          <g v-for="pTick in [2, 5, 8, 10]" :key="`lp-${pTick}`">
            <line x1="47" :y1="yInfl(pTick)" x2="52" :y2="yInfl(pTick)" stroke="var(--econ-svg-muted)" />
            <text x="43" :y="yInfl(pTick) + 4" text-anchor="end" font-size="10.5" fill="var(--econ-svg-muted)">{{ pTick }}%</text>
          </g>

          <!-- Baseline LRPC ghost -->
          <line
            :x1="xUnemp(5.0)"
            y1="30"
            :x2="xUnemp(5.0)"
            y2="210"
            stroke="var(--econ-svg-grid)"
            stroke-width="1.5"
            stroke-dasharray="4 3"
          />

          <!-- Active LRPC -->
          <line
            :x1="xUnemp(state.naturalUnemployment)"
            y1="30"
            :x2="xUnemp(state.naturalUnemployment)"
            y2="210"
            stroke="#059669"
            stroke-width="3"
          />
          <text :x="xUnemp(state.naturalUnemployment)" y="22" text-anchor="middle" font-size="11" fill="var(--econ-svg-emerald-text)" font-weight="700">
            LRPC
          </text>

          <!-- Inflation guide -->
          <line
            x1="52"
            :y1="yInfl(state.inflationRate)"
            :x2="xUnemp(state.naturalUnemployment)"
            :y2="yInfl(state.inflationRate)"
            stroke="#e11d48"
            stroke-width="1.2"
            stroke-dasharray="3 3"
          />

          <!-- Active dot -->
          <circle
            :cx="xUnemp(state.naturalUnemployment)"
            :cy="yInfl(state.inflationRate)"
            r="6.5"
            fill="#e11d48"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="2"
          />
          <text
            :x="xUnemp(state.naturalUnemployment) + 10"
            :y="yInfl(state.inflationRate) + 4"
            font-size="11"
            fill="var(--econ-svg-rose-text)"
            font-weight="700"
          >
            π = {{ state.inflationRate.toFixed(1) }}%
          </text>
        </svg>
      </div>
    </div>

    <UAlert
      class="mt-4"
      color="success"
      variant="soft"
      icon="i-lucide-info"
      title="「自然」不等於「完美理想」，也不會永遠固定"
      :description="activePolicy.mechanism"
    />
  </section>
</template>
