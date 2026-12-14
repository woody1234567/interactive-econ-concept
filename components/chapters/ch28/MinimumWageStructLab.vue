<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  TEEN_LABOR_MARKET,
  GRADUATE_LABOR_MARKET,
  MIN_WAGE_PROFILE_2011,
  calcLaborMarketWithFloor,
  formatPct
} from '~/utils/ch28Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const marketType = ref('teen')
const wageFloor = ref(12)

const marketTabs = [
  { label: '青少年／低技術市場', value: 'teen' },
  { label: '大學畢業生／高技術市場', value: 'grad' }
]

const params = computed(() => (marketType.value === 'teen' ? TEEN_LABOR_MARKET : GRADUATE_LABOR_MARKET))
const outcome = computed(() => calcLaborMarketWithFloor(params.value, wageFloor.value))

// SVG geometry
const svgW = 420
const svgH = 260
const padL = 48
const padR = 24
const padT = 22
const padB = 38
const plotW = svgW - padL - padR
const plotH = svgH - padT - padB

const maxQ = computed(() => (marketType.value === 'teen' ? 160 : 200))
const maxW = computed(() => (marketType.value === 'teen' ? 20 : 32))

const xQ = (q: number) => padL + (q / maxQ.value) * plotW
const yW = (w: number) => padT + ((maxW.value - w) / maxW.value) * plotH

// Demand line endpoints: from W = 0 (Q = d0) to Q = 0 (W = d0 / d1)
const dStart = computed(() => ({ x: xQ(0), y: yW(params.value.demandIntercept / params.value.demandSlope) }))
const dEnd = computed(() => ({ x: xQ(params.value.demandIntercept), y: yW(0) }))

// Supply line endpoints: from (Q=0, W=0) to maxW or maxQ
const sMaxW = computed(() => Math.min(maxW.value, (maxQ.value - params.value.supplyIntercept) / params.value.supplySlope))
const sEndQ = computed(() => params.value.supplyIntercept + params.value.supplySlope * sMaxW.value)

const resetDefaults = () => {
  marketType.value = 'teen'
  wageFloor.value = 12
}
</script>

<template>
  <section
    id="sec-minimum-wage"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="error" variant="subtle" size="sm">
            成因二 · 結構性失業
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          結構性失業與最低工資勞動市場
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

    <div class="mt-3 rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 為什麼排隊應徵的人很多，店家卻不再徵人？
      </div>
      在一般的競爭市場裡，價格會自動調整讓供需相等。但如果政府規定法定最低工資，或因其他因素使工資<strong>高於均衡水準</strong>，願意工作的人數（勞動供給）就會超過企業願意僱用的職缺數（勞動需求），形成<strong>勞動剩餘＝結構性失業（Structural Unemployment）</strong>。
    </div>

    <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
      <UTabs v-model="marketType" :items="marketTabs" size="sm" @update:model-value="emit('complete')" />
      <UBadge :color="outcome.isBinding ? 'error' : 'success'" variant="soft" size="sm">
        {{ outcome.isBinding ? '具約束力（產生勞動剩餘／失業）' : '不具約束力（維持市場均衡）' }}
      </UBadge>
    </div>

    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <!-- Interactive SVG -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <svg :viewBox="`0 0 ${svgW} ${svgH}`" class="w-full h-auto max-w-full select-none">
          <!-- Axes -->
          <line :x1="padL" :y1="padT" :x2="padL" :y2="svgH - padB" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <line :x1="padL" :y1="svgH - padB" :x2="svgW - padR" :y2="svgH - padB" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <text :x="padL - 8" :y="padT - 6" text-anchor="end" class="fill-slate-600 dark:fill-stone-300 font-semibold" font-size="11">工資 W</text>
          <text :x="svgW - padR" :y="svgH - 10" text-anchor="end" class="fill-slate-600 dark:fill-stone-300 font-semibold" font-size="11">勞動數量 L</text>

          <!-- Equilibrium dashed lines -->
          <line
            :x1="padL"
            :y1="yW(outcome.eqWage)"
            :x2="xQ(outcome.eqQuantity)"
            :y2="yW(outcome.eqWage)"
            stroke="var(--econ-svg-muted-slate)"
            stroke-width="1.2"
            stroke-dasharray="4 3"
          />
          <line
            :x1="xQ(outcome.eqQuantity)"
            :y1="yW(outcome.eqWage)"
            :x2="xQ(outcome.eqQuantity)"
            :y2="svgH - padB"
            stroke="var(--econ-svg-muted-slate)"
            stroke-width="1.2"
            stroke-dasharray="4 3"
          />
          <text :x="padL - 6" :y="yW(outcome.eqWage) + 4" text-anchor="end" class="fill-slate-600 dark:fill-stone-300" font-size="10.5">
            ${{ outcome.eqWage }}
          </text>
          <text :x="xQ(outcome.eqQuantity)" :y="svgH - padB + 16" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300" font-size="10.5">
            Lₑ={{ outcome.eqQuantity }}
          </text>

          <!-- Demand & Supply Curves -->
          <line :x1="dStart.x" :y1="dStart.y" :x2="dEnd.x" :y2="dEnd.y" stroke="#4f46e5" stroke-width="2.5" />
          <text :x="dEnd.x - 16" :y="dEnd.y - 12" class="fill-indigo-700 dark:fill-indigo-300 font-bold" font-size="11">需求 D</text>

          <line :x1="xQ(0)" :y1="yW(0)" :x2="xQ(sEndQ)" :y2="yW(sMaxW)" stroke="#d97706" stroke-width="2.5" />
          <text :x="xQ(sEndQ) - 38" :y="yW(sMaxW) + 14" class="fill-amber-700 dark:fill-amber-300 font-bold" font-size="11">供給 S</text>

          <!-- Wage Floor Line -->
          <line
            :x1="padL"
            :y1="yW(wageFloor)"
            :x2="svgW - padR"
            :y2="yW(wageFloor)"
            stroke="#e11d48"
            stroke-width="2"
            :stroke-dasharray="outcome.isBinding ? 'none' : '5 4'"
          />
          <text :x="svgW - padR - 4" :y="yW(wageFloor) - 6" text-anchor="end" class="fill-rose-700 dark:fill-rose-300 font-bold" font-size="10.5">
            最低工資 ${{ wageFloor }}
          </text>

          <!-- Equilibrium Dot -->
          <circle :cx="xQ(outcome.eqQuantity)" :cy="yW(outcome.eqWage)" r="4.5" fill="#10b981" stroke="white" stroke-width="1.5" />

          <!-- Surplus / Unemployment bracket when binding -->
          <g v-if="outcome.isBinding">
            <line
              :x1="xQ(outcome.quantityDemanded)"
              :y1="yW(wageFloor)"
              :x2="xQ(outcome.quantitySupplied)"
              :y2="yW(wageFloor)"
              stroke="#be123c"
              stroke-width="5"
              stroke-opacity="0.7"
            />
            <line
              :x1="xQ(outcome.quantityDemanded)"
              :y1="yW(wageFloor)"
              :x2="xQ(outcome.quantityDemanded)"
              :y2="svgH - padB"
              stroke="#be123c"
              stroke-width="1.1"
              stroke-dasharray="3 3"
            />
            <line
              :x1="xQ(outcome.quantitySupplied)"
              :y1="yW(wageFloor)"
              :x2="xQ(outcome.quantitySupplied)"
              :y2="svgH - padB"
              stroke="#be123c"
              stroke-width="1.1"
              stroke-dasharray="3 3"
            />
            <circle :cx="xQ(outcome.quantityDemanded)" :cy="yW(wageFloor)" r="4" fill="#4f46e5" stroke="white" stroke-width="1.2" />
            <circle :cx="xQ(outcome.quantitySupplied)" :cy="yW(wageFloor)" r="4" fill="#d97706" stroke="white" stroke-width="1.2" />
            <text
              :x="(xQ(outcome.quantityDemanded) + xQ(outcome.quantitySupplied)) / 2"
              :y="yW(wageFloor) - 10"
              text-anchor="middle"
              class="fill-rose-800 dark:fill-rose-300 font-bold"
              font-size="11"
            >
              失業 = {{ outcome.unemployment }}
            </text>
            <text :x="xQ(outcome.quantityDemanded)" :y="svgH - padB + 28" text-anchor="middle" class="fill-indigo-700 dark:fill-indigo-300 font-semibold" font-size="10.5">
              Lᴅ={{ outcome.quantityDemanded }}
            </text>
            <text :x="xQ(outcome.quantitySupplied)" :y="svgH - padB + 28" text-anchor="middle" class="fill-amber-700 dark:fill-amber-300 font-semibold" font-size="10.5">
              Lꜱ={{ outcome.quantitySupplied }}
            </text>
          </g>
        </svg>
      </div>

      <!-- Slider & KPIs -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-stone-300 mb-2">
            <span>法定最低工資水準（$/小時）</span>
            <span class="font-bold text-rose-700 dark:text-rose-300">${{ wageFloor }}</span>
          </div>
          <USlider
            v-model="wageFloor"
            :min="6"
            :max="26"
            :step="0.5"
            color="error"
            @update:model-value="emit('complete')"
          />
          <p class="mt-2 text-xs text-slate-500 dark:text-stone-400">
            此市場均衡工資為 <strong>${{ outcome.eqWage }}</strong>。當最低工資高於 ${{ outcome.eqWage }} 時，便會限制薪資自由調整。
          </p>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3">
            <div class="text-xs text-indigo-700 dark:text-indigo-300">企業願僱用（Lᴅ）</div>
            <div class="text-lg font-bold text-indigo-900 dark:text-indigo-200">{{ outcome.quantityDemanded }} 人</div>
          </div>
          <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-3">
            <div class="text-xs text-amber-700 dark:text-amber-300">勞工願供給（Lꜱ）</div>
            <div class="text-lg font-bold text-amber-900 dark:text-amber-200">{{ outcome.quantitySupplied }} 人</div>
          </div>
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-3 col-span-2">
            <div class="flex items-center justify-between">
              <div>
                <div class="text-xs text-rose-700 dark:text-rose-300">結構性失業人數（勞動剩餘 Lꜱ − Lᴅ）</div>
                <div class="text-xl font-bold text-rose-800 dark:text-rose-300">{{ outcome.unemployment }} 人</div>
              </div>
              <div class="text-right">
                <div class="text-xs text-rose-700 dark:text-rose-300">失業率</div>
                <div class="text-lg font-bold text-rose-800 dark:text-rose-300">{{ formatPct(outcome.unemploymentRatePct) }}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-2 text-xs">
          <div class="rounded-lg border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/30 p-2.5 text-slate-700 dark:text-stone-300">
            <strong class="text-indigo-800 dark:text-indigo-300">摩擦性失業（搜尋中）：</strong>工資能平衡供需，勞工正在<em>尋找</em>最適合自己的工作。
          </div>
          <div class="rounded-lg border border-rose-100 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/30 p-2.5 text-slate-700 dark:text-stone-300">
            <strong class="text-rose-800 dark:text-rose-300">結構性失業（排隊等待）：</strong>工資高於均衡，勞工只能<em>等待</em>有限的職缺釋出。
          </div>
        </div>
      </div>
    </div>

    <!-- Who earns minimum wage? -->
    <div class="mt-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
      <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200 mb-1">誰最容易受到最低工資影響？（時薪族占比對照）</h3>
      <p class="text-xs text-slate-500 dark:text-stone-400 mb-3">
        多數成年勞工的市場薪資遠高於法定最低工資；真正受約束力影響的，主要是年輕、資淺、學歷較低與兼職族群。
      </p>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          v-for="item in MIN_WAGE_PROFILE_2011"
          :key="item.label"
          class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3"
        >
          <div class="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1">
            <span>{{ item.label }}</span>
            <span class="text-rose-700 dark:text-rose-300 font-bold">{{ item.sharePct }}%</span>
          </div>
          <div class="h-2 w-full rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden">
            <div class="h-full rounded-full bg-rose-500" :style="{ width: `${Math.min(100, item.sharePct * 3)}%` }" />
          </div>
          <div v-if="item.comparisonLabel" class="mt-1 text-[11px] text-slate-500 dark:text-stone-400">
            對照：{{ item.comparisonLabel }}（約 {{ item.comparisonPct }}%）
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
