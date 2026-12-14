<script setup lang="ts">
import {
  DEFAULT_LINEAR_DEMAND,
  decomposeConsumerSurplusChange,
  formatCurrency
} from '~/utils/ch07Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const p1 = ref<number>(60)
const p2 = ref<number>(40)

const result = computed(() =>
  decomposeConsumerSurplusChange(DEFAULT_LINEAR_DEMAND, p1.value, p2.value)
)

// SVG geometry (viewBox 0 0 420 270)
const svgW = 420
const svgH = 270
const padL = 52
const padR = 26
const padT = 22
const padB = 42
const plotW = svgW - padL - padR
const plotH = svgH - padT - padB
const maxAxis = 100

function xOfQ(q: number): number {
  return padL + (Math.max(0, Math.min(maxAxis, q)) / maxAxis) * plotW
}

function yOfP(p: number): number {
  return padT + (1 - Math.max(0, Math.min(maxAxis, p)) / maxAxis) * plotH
}

const pHigh = computed(() => Math.max(p1.value, p2.value))
const pLow = computed(() => Math.min(p1.value, p2.value))
const qAtHigh = computed(() => Math.max(0, maxAxis - pHigh.value))
const qAtLow = computed(() => Math.max(0, maxAxis - pLow.value))

// Polygon points
const baseTrianglePoints = computed(() => {
  return `${xOfQ(0)},${yOfP(100)} ${xOfQ(0)},${yOfP(pHigh.value)} ${xOfQ(qAtHigh.value)},${yOfP(pHigh.value)}`
})

const existingRect = computed(() => ({
  x: xOfQ(0),
  y: yOfP(pHigh.value),
  w: Math.max(0, xOfQ(qAtHigh.value) - xOfQ(0)),
  h: Math.max(0, yOfP(pLow.value) - yOfP(pHigh.value))
}))

const newBuyerTrianglePoints = computed(() => {
  return `${xOfQ(qAtHigh.value)},${yOfP(pHigh.value)} ${xOfQ(qAtHigh.value)},${yOfP(pLow.value)} ${xOfQ(qAtLow.value)},${yOfP(pLow.value)}`
})

function applyScenario(nextP1: number, nextP2: number) {
  p1.value = nextP1
  p2.value = nextP2
  emit('complete')
}

function onInteract() {
  emit('complete')
}
</script>

<template>
  <section
    id="sec-cs-price-lab"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div class="space-y-1">
        <div class="flex flex-wrap items-center gap-2">
          <UBadge color="primary" variant="subtle" size="sm">互動實驗 · 平滑需求曲線</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">價格變動面積拆解</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          降價如何增加消費者剩餘？拆解「原有買家」與「新進買家」
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="applyScenario(60, 40)"
      >
        重設預設值
      </UButton>
    </div>

    <div class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 從 4 人拍賣到成千上萬名顧客的日常市場
      </div>
      當市場上有成千上萬名買家（例如全國的感恩節火雞市場），每位買家退出造成的階梯極度細微，需求曲線便成為一條平滑向下傾斜的線。若市場價格從 <strong>P₁</strong> 降到 <strong>P₂</strong>，消費者總福祉會增加多少？答案可以精準拆成兩塊：<strong>原本就會買的顧客省下的錢（矩形）</strong>，加上<strong>因為變便宜才吸引進場的新顧客所得剩餘（三角形）</strong>。
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <span class="text-xs font-medium text-slate-500 dark:text-stone-400">快速切換情境：</span>
      <UButton size="xs" variant="soft" color="primary" @click="applyScenario(60, 40)">
        促銷降價（$60 → $40）
      </UButton>
      <UButton size="xs" variant="soft" color="primary" @click="applyScenario(75, 35)">
        大幅降價（$75 → $35）
      </UButton>
      <UButton size="xs" variant="soft" color="error" @click="applyScenario(40, 65)">
        成本上漲漲價（$40 → $65）
      </UButton>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Controls & Decomposition Cards -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-4">
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-sm">
              <span class="font-semibold text-slate-800 dark:text-stone-200">初始價格 P₁</span>
              <span class="font-bold text-slate-900 dark:text-stone-100">{{ formatCurrency(p1) }}（Q₁ = {{ result.q1 }}）</span>
            </div>
            <USlider v-model="p1" :min="10" :max="95" :step="5" color="neutral" @update:model-value="onInteract" />
          </div>

          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-sm">
              <span class="font-semibold text-slate-800 dark:text-stone-200">新價格 P₂</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ formatCurrency(p2) }}（Q₂ = {{ result.q2 }}）</span>
            </div>
            <USlider v-model="p2" :min="10" :max="95" :step="5" color="primary" @update:model-value="onInteract" />
          </div>
        </div>

        <!-- Decomposition Readout -->
        <div class="space-y-2.5">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 flex items-center justify-between">
            <div>
              <div class="text-xs font-semibold text-slate-500 dark:text-stone-400">初始消費者剩餘（P₁ 時）</div>
              <div class="text-xs text-slate-500 dark:text-stone-400">½ × (100 − {{ p1 }}) × {{ result.q1 }}</div>
            </div>
            <div class="text-lg font-bold text-slate-900 dark:text-stone-100">{{ formatCurrency(result.cs1) }}</div>
          </div>

          <div
            class="rounded-xl border p-3.5 flex items-center justify-between"
            :class="result.direction === 'price-rise' ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30' : 'border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35'"
          >
            <div>
              <div class="text-xs font-semibold" :class="result.direction === 'price-rise' ? 'text-rose-800 dark:text-rose-300' : 'text-indigo-800 dark:text-indigo-300'">
                {{ result.direction === 'price-rise' ? '① 仍繼續購買者多付的支出（矩形）' : '① 原有買家省下的支出（矩形）' }}
              </div>
              <div class="text-xs text-slate-600 dark:text-stone-400">
                {{ result.direction === 'price-rise' ? `(${p1} − ${p2}) × ${result.q2}` : `(${p1} − ${p2}) × ${result.q1}` }}
              </div>
            </div>
            <div class="text-lg font-bold" :class="result.direction === 'price-rise' ? 'text-rose-700 dark:text-rose-300' : 'text-indigo-800 dark:text-indigo-300'">
              {{ result.existingBuyersDelta >= 0 ? '+' : '' }}{{ formatCurrency(result.existingBuyersDelta) }}
            </div>
          </div>

          <div
            class="rounded-xl border p-3.5 flex items-center justify-between"
            :class="result.direction === 'price-rise' ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50/30 dark:bg-rose-950/25' : 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30'"
          >
            <div>
              <div class="text-xs font-semibold" :class="result.direction === 'price-rise' ? 'text-rose-800 dark:text-rose-300' : 'text-emerald-800 dark:text-emerald-300'">
                {{ result.direction === 'price-rise' ? '② 因漲價退出市場者損失（三角形）' : '② 新進場買家獲得的剩餘（三角形）' }}
              </div>
              <div class="text-xs text-slate-600 dark:text-stone-400">
                ½ × |{{ p1 }} − {{ p2 }}| × |{{ result.q2 }} − {{ result.q1 }}|
              </div>
            </div>
            <div class="text-lg font-bold" :class="result.direction === 'price-rise' ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-800 dark:text-emerald-300'">
              {{ result.newBuyersDelta >= 0 ? '+' : '' }}{{ formatCurrency(result.newBuyersDelta) }}
            </div>
          </div>

          <div class="rounded-xl border border-slate-300 dark:border-stone-700 bg-slate-900 text-white p-3.5 flex items-center justify-between">
            <div>
              <div class="text-xs text-slate-300">新價格 P₂ 下的總消費者剩餘</div>
              <div class="text-xs text-slate-400 dark:text-stone-500">
                淨變動 ΔCS = {{ result.deltaCS >= 0 ? '+' : '' }}{{ formatCurrency(result.deltaCS) }}
              </div>
            </div>
            <div class="text-xl font-bold">{{ formatCurrency(result.cs2) }}</div>
          </div>
        </div>
      </div>

      <!-- Right SVG Diagram -->
      <div class="lg:col-span-7 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg
            :viewBox="`0 0 ${svgW} ${svgH}`"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="平滑需求曲線與價格變動對消費者剩餘影響圖"
          >
            <!-- Grid lines -->
            <g v-for="t in [20, 40, 60, 80, 100]" :key="`g-${t}`">
              <line :x1="padL" :x2="svgW - padR" :y1="yOfP(t)" :y2="yOfP(t)" stroke="var(--econ-svg-grid)" stroke-dasharray="3 3" />
              <text :x="padL - 8" :y="yOfP(t) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">${{ t }}</text>
            </g>

            <!-- Base Triangle (always above max(p1, p2)) -->
            <polygon :points="baseTrianglePoints" fill="#6366f1" fill-opacity="0.18" />

            <!-- Change Rectangle (Existing Buyers) -->
            <rect
              v-if="p1 !== p2"
              :x="existingRect.x"
              :y="existingRect.y"
              :width="existingRect.w"
              :height="existingRect.h"
              :fill="result.direction === 'price-rise' ? '#f43f5e' : '#4f46e5'"
              fill-opacity="0.28"
            />

            <!-- Change Triangle (New / Exiting Buyers) -->
            <polygon
              v-if="p1 !== p2"
              :points="newBuyerTrianglePoints"
              :fill="result.direction === 'price-rise' ? '#fb7185' : '#10b981'"
              fill-opacity="0.32"
            />

            <!-- Axes -->
            <line :x1="padL" :y1="padT" :x2="padL" :y2="svgH - padB" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line :x1="padL" :y1="svgH - padB" :x2="svgW - padR" :y2="svgH - padB" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

            <!-- Demand Line P = 100 - Q -->
            <line
              :x1="xOfQ(0)"
              :y1="yOfP(100)"
              :x2="xOfQ(100)"
              :y2="yOfP(0)"
              stroke="#4f46e5"
              stroke-width="2.5"
            />
            <text :x="xOfQ(86)" :y="yOfP(19)" class="fill-indigo-700 dark:fill-indigo-300 text-[12px] font-bold">需求曲線 D</text>

            <!-- P1 & P2 Dashed Guide Lines -->
            <line :x1="padL" :x2="xOfQ(result.q1)" :y1="yOfP(p1)" :y2="yOfP(p1)" stroke="var(--econ-svg-axis)" stroke-dasharray="4 3" stroke-width="1.4" />
            <line :x1="xOfQ(result.q1)" :x2="xOfQ(result.q1)" :y1="yOfP(p1)" :y2="svgH - padB" stroke="var(--econ-svg-axis)" stroke-dasharray="4 3" stroke-width="1.2" />

            <line :x1="padL" :x2="xOfQ(result.q2)" :y1="yOfP(p2)" :y2="yOfP(p2)" stroke="#4f46e5" stroke-dasharray="4 3" stroke-width="1.6" />
            <line :x1="xOfQ(result.q2)" :x2="xOfQ(result.q2)" :y1="yOfP(p2)" :y2="svgH - padB" stroke="#4f46e5" stroke-dasharray="4 3" stroke-width="1.2" />

            <!-- Points -->
            <circle :cx="xOfQ(result.q1)" :cy="yOfP(p1)" r="4.5" fill="var(--econ-svg-text)" />
            <circle :cx="xOfQ(result.q2)" :cy="yOfP(p2)" r="4.5" fill="#4f46e5" />

            <!-- Price labels on Y-axis -->
            <text :x="padL + 6" :y="yOfP(p1) - 4" class="fill-slate-800 dark:fill-stone-200 text-[11px] font-bold">P₁=${{ p1 }}</text>
            <text v-if="p1 !== p2" :x="padL + 6" :y="yOfP(p2) - 4" class="fill-indigo-800 dark:fill-indigo-300 text-[11px] font-bold">P₂=${{ p2 }}</text>

            <!-- Quantity Labels -->
            <text :x="xOfQ(result.q1)" :y="svgH - padB + 16" text-anchor="middle" class="fill-slate-800 dark:fill-stone-200 text-[11px] font-semibold">
              Q₁={{ result.q1 }}
            </text>
            <text
              v-if="p1 !== p2"
              :x="xOfQ(result.q2)"
              :y="svgH - padB + 28"
              text-anchor="middle"
              class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-semibold"
            >
              Q₂={{ result.q2 }}
            </text>

            <!-- Axis Titles -->
            <text :x="padL + plotW / 2" :y="svgH - 4" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 text-[12px] font-semibold">
              數量（Quantity）
            </text>
            <text x="16" :y="padT + plotH / 2" text-anchor="middle" :transform="`rotate(-90 16 ${padT + plotH / 2})`" class="fill-slate-700 dark:fill-stone-200 text-[12px] font-semibold">
              價格（Price）
            </text>
          </svg>

          <!-- Legend -->
          <div class="mt-3 flex flex-wrap gap-3 text-xs text-slate-600 dark:text-stone-400">
            <span class="inline-flex items-center gap-1.5">
              <span class="h-3 w-3 rounded-sm bg-indigo-500/25 border border-indigo-400"></span>
              基本消費者剩餘
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span
                class="h-3 w-3 rounded-sm"
                :class="result.direction === 'price-rise' ? 'bg-rose-500/40 border border-rose-500' : 'bg-indigo-600/40 border border-indigo-600'"
              ></span>
              {{ result.direction === 'price-rise' ? '留存買家多付支出' : '原有買家省下支出（矩形）' }}
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span
                class="h-3 w-3 rounded-sm"
                :class="result.direction === 'price-rise' ? 'bg-rose-400/40 border border-rose-400' : 'bg-emerald-500/40 border border-emerald-500'"
              ></span>
              {{ result.direction === 'price-rise' ? '退出買家損失' : '新進場買家剩餘（三角形）' }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
