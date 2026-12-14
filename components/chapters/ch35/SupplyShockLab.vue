<script setup lang="ts">
import { ref, computed } from 'vue'
import { calcSupplyShockOutcome } from '~/utils/ch35Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const shockSize = ref<number>(2.5)
const policyResponse = ref<'none' | 'fight-inflation' | 'accommodate'>('none')

const baseState = calcSupplyShockOutcome(0, 'none')
const outcome = computed(() => calcSupplyShockOutcome(shockSize.value, policyResponse.value))

function applyPreset(shock: number, policy: 'none' | 'fight-inflation' | 'accommodate' = 'none') {
  shockSize.value = shock
  policyResponse.value = policy
  emit('complete')
}

function setPolicy(policy: 'none' | 'fight-inflation' | 'accommodate') {
  policyResponse.value = policy
  emit('complete')
}

function onSliderChange() {
  emit('complete')
}

function resetLab() {
  shockSize.value = 2.5
  policyResponse.value = 'none'
}

// Left SVG: AD-AS (viewBox 0 0 360 250)
const xOut = (y: number) => 52 + ((y - 13800) / 3400) * 280
const yPrice = (p: number) => 210 - ((p - 98) / 14) * 182

// Right SVG: Phillips Curve (viewBox 0 0 360 250)
const xU = (u: number) => 52 + (u / 11) * 280
const yPi = (pi: number) => 210 - (pi / 12) * 182

// Shifted SRAS line: base passes through (15500, 102) with slope +0.004
const shiftedSras = computed(() => {
  // Pure shock point before AD policy shift
  const pure = calcSupplyShockOutcome(shockSize.value, 'none')
  const y1 = 14200
  const y2 = 16800
  const p1 = pure.priceLevel + 0.004 * (y1 - pure.output)
  const p2 = pure.priceLevel + 0.004 * (y2 - pure.output)
  return {
    x1: xOut(y1),
    y1: yPrice(Math.max(98.5, Math.min(111.5, p1))),
    x2: xOut(y2),
    y2: yPrice(Math.max(98.5, Math.min(111.5, p2)))
  }
})

// Shifted AD line if policy != 'none'
const activeAd = computed(() => {
  const y1 = 14200
  const y2 = 16800
  const p1 = outcome.value.priceLevel - 0.004 * (y1 - outcome.value.output)
  const p2 = outcome.value.priceLevel - 0.004 * (y2 - outcome.value.output)
  return {
    x1: xOut(y1),
    y1: yPrice(Math.max(98.5, Math.min(111.5, p1))),
    x2: xOut(y2),
    y2: yPrice(Math.max(98.5, Math.min(111.5, p2)))
  }
})

// Shifted PC line passing through pure shock point with slope -1.25
const shiftedPc = computed(() => {
  const pure = calcSupplyShockOutcome(shockSize.value, 'none')
  const u1 = Math.max(1.2, pure.unemploymentRate - 3.0)
  const u2 = Math.min(10.2, pure.unemploymentRate + 3.0)
  const pi1 = pure.inflationRate - 1.25 * (u1 - pure.unemploymentRate)
  const pi2 = pure.inflationRate - 1.25 * (u2 - pure.unemploymentRate)
  return {
    x1: xU(u1),
    y1: yPi(Math.max(0.2, Math.min(11.5, pi1))),
    x2: xU(u2),
    y2: yPi(Math.max(0.2, Math.min(11.5, pi2)))
  }
})
</script>

<template>
  <section
    id="sec-supply-shocks"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="error" variant="subtle" size="sm">供給衝擊 · 停滯性通膨</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Supply Shocks & Policy Dilemma</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          供給衝擊、停滯性通膨與央行的兩難抉擇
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
    <div class="mt-3 rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 當國際油價在一年內翻倍
      </div>
      1974 年與 1979 年，石油輸出國組織（OPEC）大幅限產使國際油價幾乎翻倍。從貨運油錢、工廠電費到輪胎塑膠，所有生產成本瞬間暴漲。
      企業被迫減產裁員（經濟停滯），同時把成本轉嫁給消費者（物價飆升）——這就是令各國央行最頭痛的<strong>停滯性通膨（Stagflation）</strong>。
      更棘手的是，此時央行無論踩油門或踩煞車，似乎都會讓其中一個問題變得更糟！
    </div>

    <!-- Controls -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div class="lg:col-span-6 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <label class="text-sm font-semibold text-stone-800 dark:text-stone-200">
            1. 供給衝擊方向與強度
          </label>
          <UBadge
            :color="shockSize > 0 ? 'error' : shockSize < 0 ? 'success' : 'neutral'"
            variant="soft"
            size="sm"
          >
            {{ shockSize > 0 ? `負面衝擊 +${shockSize.toFixed(1)}` : shockSize < 0 ? `正面衝擊 ${shockSize.toFixed(1)}` : '無供給衝擊' }}
          </UBadge>
        </div>

        <USlider
          v-model="shockSize"
          :min="-2.5"
          :max="3.5"
          :step="0.5"
          color="error"
          @update:model-value="onSliderChange"
        />

        <div class="flex flex-wrap gap-2">
          <UButton size="xs" variant="soft" color="error" @click="applyPreset(2.5, 'none')">
            油價翻倍（負面衝擊）
          </UButton>
          <UButton size="xs" variant="soft" color="warning" @click="applyPreset(1.5, 'none')">
            農作旱災（輕度負面）
          </UButton>
          <UButton size="xs" variant="soft" color="success" @click="applyPreset(-2.0, 'none')">
            油價腰斬／技術突破（正面衝擊）
          </UButton>
        </div>
      </div>

      <div class="lg:col-span-6 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-sm font-semibold text-stone-800 dark:text-stone-200">
            2. 央行應對策略（移動總合需求 AD）
          </span>
          <UBadge color="primary" variant="soft" size="sm">
            後續預期通膨：{{ outcome.expectedInflationNext.toFixed(1) }}%
          </UBadge>
        </div>

        <div class="flex flex-wrap gap-2">
          <UButton
            size="xs"
            :variant="policyResponse === 'none' ? 'solid' : 'soft'"
            color="neutral"
            @click="setPolicy('none')"
          >
            按兵不動（觀察衝擊）
          </UButton>
          <UButton
            size="xs"
            :variant="policyResponse === 'fight-inflation' ? 'solid' : 'soft'"
            color="primary"
            :disabled="shockSize <= 0"
            @click="setPolicy('fight-inflation')"
          >
            緊縮 AD：全力抗通膨
          </UButton>
          <UButton
            size="xs"
            :variant="policyResponse === 'accommodate' ? 'solid' : 'soft'"
            color="secondary"
            :disabled="shockSize <= 0"
            @click="setPolicy('accommodate')"
          >
            融通衝擊（擴張 AD 保就業）
          </UButton>
        </div>

        <div class="grid grid-cols-2 gap-2 pt-1">
          <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 px-3 py-2">
            <div class="text-xs text-stone-500 dark:text-stone-400">通膨率（基準 2.0%）</div>
            <div class="text-base font-bold text-rose-700 dark:text-rose-300">{{ outcome.inflationRate.toFixed(1) }}%</div>
          </div>
          <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 px-3 py-2">
            <div class="text-xs text-stone-500 dark:text-stone-400">失業率（基準 5.0%）</div>
            <div class="text-base font-bold text-amber-700 dark:text-amber-300">{{ outcome.unemploymentRate.toFixed(1) }}%</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Dual SVGs -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
      <!-- Left: AD-AS -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200 mb-2">
          （左圖）AD-AS 模型：供給曲線移動
        </div>
        <svg viewBox="0 0 360 250" class="w-full h-auto max-w-full select-none">
          <line x1="52" y1="210" x2="340" y2="210" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <line x1="52" y1="210" x2="52" y2="22" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <text x="200" y="242" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)" font-weight="600">
            總產出數量（Y = {{ outcome.output.toLocaleString() }}）
          </text>
          <text x="16" y="116" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)" font-weight="600" transform="rotate(-90 16 116)">
            物價水準（P）
          </text>

          <!-- Original AS1 -->
          <line
            :x1="xOut(14300)"
            :y1="yPrice(97.2 + 1.5)"
            :x2="xOut(16800)"
            :y2="yPrice(107.2)"
            stroke="var(--econ-svg-grid)"
            stroke-width="2"
            stroke-dasharray="4 3"
          />
          <text :x="xOut(16700)" :y="yPrice(107.6)" text-anchor="end" font-size="10.5" fill="var(--econ-svg-muted)">原 AS₁</text>

          <!-- Shifted AS2 -->
          <line
            :x1="shiftedSras.x1"
            :y1="shiftedSras.y1"
            :x2="shiftedSras.x2"
            :y2="shiftedSras.y2"
            :stroke="shockSize >= 0 ? '#e11d48' : '#059669'"
            stroke-width="2.6"
          />
          <text
            :x="shiftedSras.x2 - 4"
            :y="shiftedSras.y2 - 6"
            text-anchor="end"
            font-size="11"
            :fill="shockSize >= 0 ? '#be123c' : '#047857'"
            font-weight="700"
          >
            新 AS₂
          </text>

          <!-- Active AD -->
          <line
            :x1="activeAd.x1"
            :y1="activeAd.y1"
            :x2="activeAd.x2"
            :y2="activeAd.y2"
            stroke="#4f46e5"
            stroke-width="2.5"
          />
          <text :x="activeAd.x2 - 4" :y="activeAd.y2 + 14" text-anchor="end" font-size="11" fill="var(--econ-svg-indigo-text)" font-weight="700">
            AD
          </text>

          <!-- Base point A -->
          <circle :cx="xOut(baseState.output)" :cy="yPrice(baseState.priceLevel)" r="4" fill="var(--econ-svg-muted)" />
          <text :x="xOut(baseState.output) + 8" :y="yPrice(baseState.priceLevel) + 12" font-size="11" fill="var(--econ-svg-muted)" font-weight="700">A</text>

          <!-- Outcome point B -->
          <circle
            :cx="xOut(outcome.output)"
            :cy="yPrice(outcome.priceLevel)"
            r="6.5"
            :fill="shockSize >= 0 ? '#e11d48' : '#059669'"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="2"
          />
          <text
            :x="xOut(outcome.output) - 10"
            :y="yPrice(outcome.priceLevel) - 8"
            font-size="11"
            :fill="shockSize >= 0 ? '#be123c' : '#047857'"
            font-weight="700"
          >
            B
          </text>
        </svg>
      </div>

      <!-- Right: Phillips Curve -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200 mb-2">
          （右圖）短期菲利浦曲線：整條曲線移位
        </div>
        <svg viewBox="0 0 360 250" class="w-full h-auto max-w-full select-none">
          <line x1="52" y1="210" x2="340" y2="210" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <line x1="52" y1="210" x2="52" y2="22" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <text x="200" y="242" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)" font-weight="600">
            失業率（%）
          </text>
          <text x="16" y="116" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)" font-weight="600" transform="rotate(-90 16 116)">
            通貨膨脹率（%）
          </text>

          <g v-for="uTick in [2, 5, 8, 10]" :key="`su-${uTick}`">
            <line :x1="xU(uTick)" y1="210" :x2="xU(uTick)" y2="215" stroke="var(--econ-svg-muted)" />
            <text :x="xU(uTick)" y="227" text-anchor="middle" font-size="10.5" fill="var(--econ-svg-muted)">{{ uTick }}%</text>
          </g>
          <g v-for="pTick in [2, 5, 8, 10]" :key="`sp-${pTick}`">
            <line x1="47" :y1="yPi(pTick)" x2="52" :y2="yPi(pTick)" stroke="var(--econ-svg-muted)" />
            <text x="43" :y="yPi(pTick) + 4" text-anchor="end" font-size="10.5" fill="var(--econ-svg-muted)">{{ pTick }}%</text>
          </g>

          <!-- Original PC1 -->
          <line
            :x1="xU(2.0)"
            :y1="yPi(5.75)"
            :x2="xU(6.6)"
            :y2="yPi(0.0)"
            stroke="#93c5fd"
            stroke-width="2"
            stroke-dasharray="4 3"
          />
          <text :x="xU(6.7)" :y="yPi(0.6)" font-size="10.5" fill="#3b82f6" font-weight="600">原 PC₁</text>

          <!-- Shifted PC2 -->
          <line
            :x1="shiftedPc.x1"
            :y1="shiftedPc.y1"
            :x2="shiftedPc.x2"
            :y2="shiftedPc.y2"
            :stroke="shockSize >= 0 ? '#e11d48' : '#059669'"
            stroke-width="2.6"
          />
          <text
            :x="shiftedPc.x2 - 4"
            :y="shiftedPc.y2 - 6"
            text-anchor="end"
            font-size="11"
            :fill="shockSize >= 0 ? '#be123c' : '#047857'"
            font-weight="700"
          >
            新 PC₂
          </text>

          <!-- Base point A -->
          <circle :cx="xU(baseState.unemploymentRate)" :cy="yPi(baseState.inflationRate)" r="4" fill="var(--econ-svg-muted)" />
          <text :x="xU(baseState.unemploymentRate) + 8" :y="yPi(baseState.inflationRate) + 12" font-size="11" fill="var(--econ-svg-muted)" font-weight="700">A</text>

          <!-- Outcome point B -->
          <circle
            :cx="xU(outcome.unemploymentRate)"
            :cy="yPi(outcome.inflationRate)"
            r="6.5"
            :fill="shockSize >= 0 ? '#e11d48' : '#059669'"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="2"
          />
          <text
            :x="xU(outcome.unemploymentRate) + 9"
            :y="yPi(outcome.inflationRate) - 6"
            font-size="11"
            :fill="shockSize >= 0 ? '#be123c' : '#047857'"
            font-weight="700"
          >
            B ({{ outcome.unemploymentRate }}%, {{ outcome.inflationRate }}%)
          </text>
        </svg>
      </div>
    </div>

    <UAlert
      class="mt-4"
      :color="shockSize > 0 ? 'error' : shockSize < 0 ? 'success' : 'neutral'"
      variant="soft"
      icon="i-lucide-flame"
      :title="`目前狀態：${outcome.regimeLabel}`"
      :description="shockSize > 0
        ? '負面供給衝擊把整張「通膨與失業菜單」變差了。若央行選擇融通（擴張 AD）來避免衰退，雖然短期失業較低，但通膨飆高會把民眾的通膨預期也拉上去，使新曲線長期停留在惡劣位置。'
        : shockSize < 0
          ? '正面供給衝擊（如油價暴跌或技術創新）讓短期菲利浦曲線向左下方移動，政策制定者迎來「低通膨＋低失業」的雙重好消息。'
          : '目前無供給衝擊，經濟停留在基準均衡 A 點。試著拖動滑桿體驗油價飆升或大跌的衝擊。'"
    />
  </section>
</template>
