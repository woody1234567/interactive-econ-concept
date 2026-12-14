<script setup lang="ts">
import { ref, computed } from 'vue'
import { calcAdAsPhillipsState, getMiseryAssessment } from '~/utils/ch35Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// 25 = Low AD (Point A: Y=15000, P=102, pi=2%, u=7%)
// 75 = High AD (Point B: Y=16000, P=106, pi=6%, u=4%)
const adLevel = ref<number>(25)

const state = computed(() => calcAdAsPhillipsState(adLevel.value))
const pointA = calcAdAsPhillipsState(25)
const pointB = calcAdAsPhillipsState(75)
const miseryInfo = computed(() => getMiseryAssessment(state.value.miseryIndex))

function selectPreset(val: number) {
  adLevel.value = val
  emit('complete')
}

function onSliderChange() {
  emit('complete')
}

function resetLab() {
  adLevel.value = 25
}

// Left SVG: AD-AS (viewBox 0 0 360 250)
// Output X: 14000 -> 17000 maps to x: 52 -> 332
// Price Y: 98 -> 110 maps to y: 210 -> 28
const xOut = (y: number) => 52 + ((y - 14000) / 3000) * 280
const yPrice = (p: number) => 210 - ((p - 98) / 12) * 182

// Dynamic AD line passing through (state.output, state.priceLevel) with slope dP/dY = -0.004
const adLine = computed(() => {
  const y1 = 14350
  const y2 = 16650
  const p1 = state.value.priceLevel - 0.004 * (y1 - state.value.output)
  const p2 = state.value.priceLevel - 0.004 * (y2 - state.value.output)
  return {
    x1: xOut(y1),
    y1: yPrice(Math.min(109.5, Math.max(98.5, p1))),
    x2: xOut(y2),
    y2: yPrice(Math.min(109.5, Math.max(98.5, p2)))
  }
})

// Right SVG: Phillips Curve (viewBox 0 0 360 250)
// Unemployment X: 0% -> 10% maps to x: 52 -> 332
// Inflation Y: 0% -> 10% maps to y: 210 -> 28
const xUnemp = (u: number) => 52 + (u / 10) * 280
const yInfl = (pi: number) => 210 - (pi / 10) * 182

// Phillips curve line from u=2% (pi=8.67%) to u=8.5% (pi=0%)
const pcLine = {
  x1: xUnemp(2.2),
  y1: yInfl(8.4),
  x2: xUnemp(8.5),
  y2: yInfl(0)
}
</script>

<template>
  <section
    id="sec-phillips-adas"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">核心機制 · 短期權衡</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Phillips Curve & AD-AS Linkage</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          菲利浦曲線與總合供需的雙圖連動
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
    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 政策制定者的「痛苦指數」難題
      </div>
      每個月政府公布最新物價與就業報告時，評論家常把<strong>通貨膨脹率</strong>與<strong>失業率</strong>相加，稱為「痛苦指數（Misery Index）」。
      理想中每個人都希望物價平穩又人人有工作，但短期內一旦政府刺激買氣，企業加速生產、失業率下降的同時，搶工與搶料卻會推升物價。
      透過下方的雙圖實驗室，觀察總合需求（Aggregate Demand）如何同時牽動產出、物價，並畫出著名的<strong>菲利浦曲線（Phillips Curve）</strong>。
    </div>

    <!-- Controls & Misery Index Dashboard -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <label class="text-sm font-semibold text-stone-800 dark:text-stone-200">
            總合需求強度（Aggregate Demand）
          </label>
          <UBadge color="primary" variant="soft" size="sm">
            AD 強度：{{ adLevel }} / 100
          </UBadge>
        </div>

        <USlider
          v-model="adLevel"
          :min="0"
          :max="100"
          :step="1"
          color="primary"
          @update:model-value="onSliderChange"
        />

        <div class="flex flex-wrap gap-2">
          <UButton
            size="xs"
            :variant="adLevel === 25 ? 'solid' : 'soft'"
            color="primary"
            @click="selectPreset(25)"
          >
            情境 A：低總合需求（7% 失業 / 2% 通膨）
          </UButton>
          <UButton
            size="xs"
            :variant="adLevel === 75 ? 'solid' : 'soft'"
            color="secondary"
            @click="selectPreset(75)"
          >
            情境 B：高總合需求（4% 失業 / 6% 通膨）
          </UButton>
          <UButton
            size="xs"
            :variant="adLevel === 50 ? 'solid' : 'soft'"
            color="neutral"
            @click="selectPreset(50)"
          >
            溫和需求（5.5% 失業 / 4% 通膨）
          </UButton>
        </div>

        <p class="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
          基準年（去年）物價水準設為 <strong>100</strong>。今年當央行增加貨幣供給或政府擴大支出時，總合需求曲線向右移，經濟沿著短期總合供給曲線（SRAS）往上走。
        </p>
      </div>

      <!-- KPI & Misery Index -->
      <div class="lg:col-span-5 min-w-0 grid grid-cols-2 gap-3">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
          <div class="text-xs text-stone-500 dark:text-stone-400">今年總產出（Y）</div>
          <div class="text-lg sm:text-xl font-bold text-indigo-700 dark:text-indigo-300 mt-1">
            {{ state.output.toLocaleString() }}
          </div>
          <div class="text-xs text-stone-500 dark:text-stone-400 mt-0.5">物價水準：{{ state.priceLevel }}</div>
        </div>
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
          <div class="text-xs text-stone-500 dark:text-stone-400">失業率（u）</div>
          <div class="text-lg sm:text-xl font-bold text-amber-700 dark:text-amber-300 mt-1">
            {{ state.unemploymentRate.toFixed(1) }}%
          </div>
          <div class="text-xs text-stone-500 dark:text-stone-400 mt-0.5">產出越高、失業越低</div>
        </div>
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
          <div class="text-xs text-stone-500 dark:text-stone-400">通貨膨脹率（π）</div>
          <div class="text-lg sm:text-xl font-bold text-rose-700 dark:text-rose-300 mt-1">
            {{ state.inflationRate.toFixed(1) }}%
          </div>
          <div class="text-xs text-stone-500 dark:text-stone-400 mt-0.5">相較基準年物價 100</div>
        </div>
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
          <div class="flex items-center justify-between gap-1">
            <span class="text-xs text-stone-500 dark:text-stone-400">痛苦指數</span>
            <UBadge :color="miseryInfo.color" variant="subtle" size="xs">
              {{ miseryInfo.label }}
            </UBadge>
          </div>
          <div class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100 mt-1">
            {{ state.miseryIndex.toFixed(1) }}
          </div>
          <div class="text-xs text-stone-500 dark:text-stone-400 mt-0.5">通膨率 + 失業率</div>
        </div>
      </div>
    </div>

    <!-- Dual Linked SVG Diagrams -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
      <!-- Panel A: AD-AS -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200 mb-2">
          （左圖）總合需求與短期總合供給（AD-AS 模型）
        </div>
        <svg viewBox="0 0 360 250" class="w-full h-auto max-w-full select-none">
          <!-- Axes -->
          <line x1="52" y1="210" x2="340" y2="210" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <line x1="52" y1="210" x2="52" y2="22" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <text x="200" y="242" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)" font-weight="600">
            總產出數量（Output）
          </text>
          <text x="16" y="116" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)" font-weight="600" transform="rotate(-90 16 116)">
            物價水準（Price Level）
          </text>

          <!-- Reference ticks for A & B -->
          <line :x1="xOut(15000)" y1="210" :x2="xOut(15000)" y2="215" stroke="var(--econ-svg-muted)" />
          <text :x="xOut(15000)" y="227" text-anchor="middle" font-size="10.5" fill="var(--econ-svg-muted)">15,000</text>
          <line :x1="xOut(16000)" y1="210" :x2="xOut(16000)" y2="215" stroke="var(--econ-svg-muted)" />
          <text :x="xOut(16000)" y="227" text-anchor="middle" font-size="10.5" fill="var(--econ-svg-muted)">16,000</text>

          <line x1="47" :y1="yPrice(102)" x2="52" :y2="yPrice(102)" stroke="var(--econ-svg-muted)" />
          <text x="43" :y="yPrice(102) + 4" text-anchor="end" font-size="10.5" fill="var(--econ-svg-muted)">102</text>
          <line x1="47" :y1="yPrice(106)" x2="52" :y2="yPrice(106)" stroke="var(--econ-svg-muted)" />
          <text x="43" :y="yPrice(106) + 4" text-anchor="end" font-size="10.5" fill="var(--econ-svg-muted)">106</text>

          <!-- SRAS curve -->
          <line
            :x1="xOut(14300)"
            :y1="yPrice(99.2)"
            :x2="xOut(16700)"
            :y2="yPrice(108.8)"
            stroke="#d97706"
            stroke-width="2.5"
          />
          <text :x="xOut(16550)" :y="yPrice(109.1)" text-anchor="end" font-size="11" fill="var(--econ-svg-amber-text)" font-weight="700">
            SRAS（短期總合供給）
          </text>

          <!-- Reference Low/High AD dashed -->
          <line
            :x1="xOut(14350)"
            :y1="yPrice(104.6)"
            :x2="xOut(15850)"
            :y2="yPrice(98.6)"
            stroke="#a5b4fc"
            stroke-width="1.3"
            stroke-dasharray="4 3"
          />
          <line
            :x1="xOut(15150)"
            :y1="yPrice(109.4)"
            :x2="xOut(16650)"
            :y2="yPrice(103.4)"
            stroke="#a5b4fc"
            stroke-width="1.3"
            stroke-dasharray="4 3"
          />

          <!-- Current AD curve -->
          <line
            :x1="adLine.x1"
            :y1="adLine.y1"
            :x2="adLine.x2"
            :y2="adLine.y2"
            stroke="#4f46e5"
            stroke-width="2.6"
          />
          <text :x="adLine.x2 - 4" :y="adLine.y2 - 8" text-anchor="end" font-size="11" fill="var(--econ-svg-indigo-text)" font-weight="700">
            當前 AD
          </text>

          <!-- Guide lines for current equilibrium -->
          <line
            :x1="xOut(state.output)"
            :y1="yPrice(state.priceLevel)"
            :x2="xOut(state.output)"
            y2="210"
            stroke="#6366f1"
            stroke-width="1.2"
            stroke-dasharray="3 3"
          />
          <line
            x1="52"
            :y1="yPrice(state.priceLevel)"
            :x2="xOut(state.output)"
            :y2="yPrice(state.priceLevel)"
            stroke="#6366f1"
            stroke-width="1.2"
            stroke-dasharray="3 3"
          />

          <!-- Reference points A and B -->
          <circle :cx="xOut(pointA.output)" :cy="yPrice(pointA.priceLevel)" r="4" fill="var(--econ-svg-muted)" />
          <text :x="xOut(pointA.output) + 8" :y="yPrice(pointA.priceLevel) + 12" font-size="11" fill="var(--econ-svg-muted)" font-weight="700">A</text>
          <circle :cx="xOut(pointB.output)" :cy="yPrice(pointB.priceLevel)" r="4" fill="var(--econ-svg-muted)" />
          <text :x="xOut(pointB.output) + 8" :y="yPrice(pointB.priceLevel) + 12" font-size="11" fill="var(--econ-svg-muted)" font-weight="700">B</text>

          <!-- Active equilibrium dot -->
          <circle
            :cx="xOut(state.output)"
            :cy="yPrice(state.priceLevel)"
            r="6.5"
            fill="#4f46e5"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="2"
          />
        </svg>
      </div>

      <!-- Panel B: Short-Run Phillips Curve -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200 mb-2">
          （右圖）短期菲利浦曲線（Short-Run Phillips Curve）
        </div>
        <svg viewBox="0 0 360 250" class="w-full h-auto max-w-full select-none">
          <!-- Axes -->
          <line x1="52" y1="210" x2="340" y2="210" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <line x1="52" y1="210" x2="52" y2="22" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <text x="200" y="242" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)" font-weight="600">
            失業率（Unemployment Rate, %）
          </text>
          <text x="16" y="116" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)" font-weight="600" transform="rotate(-90 16 116)">
            通貨膨脹率（Inflation, %）
          </text>

          <!-- Ticks -->
          <g v-for="uTick in [2, 4, 7, 9]" :key="`u-${uTick}`">
            <line :x1="xUnemp(uTick)" y1="210" :x2="xUnemp(uTick)" y2="215" stroke="var(--econ-svg-muted)" />
            <text :x="xUnemp(uTick)" y="227" text-anchor="middle" font-size="10.5" fill="var(--econ-svg-muted)">{{ uTick }}%</text>
          </g>
          <g v-for="pTick in [2, 4, 6, 8]" :key="`p-${pTick}`">
            <line x1="47" :y1="yInfl(pTick)" x2="52" :y2="yInfl(pTick)" stroke="var(--econ-svg-muted)" />
            <text x="43" :y="yInfl(pTick) + 4" text-anchor="end" font-size="10.5" fill="var(--econ-svg-muted)">{{ pTick }}%</text>
          </g>

          <!-- Phillips curve -->
          <line
            :x1="pcLine.x1"
            :y1="pcLine.y1"
            :x2="pcLine.x2"
            :y2="pcLine.y2"
            stroke="#e11d48"
            stroke-width="2.6"
          />
          <text :x="xUnemp(8.5)" :y="yInfl(0.8)" text-anchor="end" font-size="11" fill="var(--econ-svg-rose-text)" font-weight="700">
            短期菲利浦曲線
          </text>

          <!-- Guide lines for current point -->
          <line
            :x1="xUnemp(state.unemploymentRate)"
            :y1="yInfl(state.inflationRate)"
            :x2="xUnemp(state.unemploymentRate)"
            y2="210"
            stroke="#e11d48"
            stroke-width="1.2"
            stroke-dasharray="3 3"
          />
          <line
            x1="52"
            :y1="yInfl(state.inflationRate)"
            :x2="xUnemp(state.unemploymentRate)"
            :y2="yInfl(state.inflationRate)"
            stroke="#e11d48"
            stroke-width="1.2"
            stroke-dasharray="3 3"
          />

          <!-- Reference points A & B -->
          <circle :cx="xUnemp(7)" :cy="yInfl(2)" r="4" fill="var(--econ-svg-muted)" />
          <text :x="xUnemp(7) + 9" :y="yInfl(2) - 4" font-size="11" fill="var(--econ-svg-muted)" font-weight="700">A (7%, 2%)</text>
          <circle :cx="xUnemp(4)" :cy="yInfl(6)" r="4" fill="var(--econ-svg-muted)" />
          <text :x="xUnemp(4) + 9" :y="yInfl(6) - 4" font-size="11" fill="var(--econ-svg-muted)" font-weight="700">B (4%, 6%)</text>

          <!-- Active point -->
          <circle
            :cx="xUnemp(state.unemploymentRate)"
            :cy="yInfl(state.inflationRate)"
            r="6.5"
            fill="#e11d48"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="2"
          />
        </svg>
      </div>
    </div>

    <UAlert
      class="mt-4"
      color="primary"
      variant="soft"
      icon="i-lucide-lightbulb"
      title="核心直覺：兩張圖其實在講同一件事"
      description="總合需求（AD）增加時，企業增產需要更多員工（失業率下降），但同時推高物價（通膨率上升）。因此，擴張或緊縮貨幣／財政政策，短期內只是讓經濟沿著同一條菲利浦曲線在「高通膨低失業」與「低通膨高失業」這份菜單之間滑動。"
    />
  </section>
</template>
