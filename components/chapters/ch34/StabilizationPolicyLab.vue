<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  simulateBusinessCycle,
  type CycleShockType
} from '~/utils/ch34Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const shockType = ref<CycleShockType>('pessimism')
const lagQuarters = ref<number>(4)
const showLagged = ref<boolean>(true)
const showAutoStabilizer = ref<boolean>(true)
const showBalancedBudget = ref<boolean>(false)

const series = computed(() => simulateBusinessCycle(shockType.value, lagQuarters.value))

function onInteract() {
  emit('complete')
}

function resetDefaults() {
  shockType.value = 'pessimism'
  lagQuarters.value = 4
  showLagged.value = true
  showAutoStabilizer.value = true
  showBalancedBudget.value = false
}

// SVG plotting helpers (viewBox 0 0 460 250)
const plot = { left: 48, right: 440, top: 22, bottom: 208 }
const minGap = -6
const maxGap = 6

function mapX(qIdx: number): number {
  return plot.left + (qIdx / 11) * (plot.right - plot.left)
}

function mapY(gap: number): number {
  const clamped = Math.max(minGap, Math.min(maxGap, gap))
  return plot.bottom - ((clamped - minGap) / (maxGap - minGap)) * (plot.bottom - plot.top)
}

function buildPolyline(key: 'noPolicy' | 'timelyActive' | 'laggedActive' | 'autoStabilizer' | 'balancedBudgetRule'): string {
  return series.value
    .map((pt, idx) => `${mapX(idx).toFixed(1)},${mapY(pt[key]).toFixed(1)}`)
    .join(' ')
}

const shockDescription = computed(() => {
  if (shockType.value === 'pessimism') {
    return '悲觀的「動物精神（Animal Spirits）」席捲市場，家庭縮減消費、企業延後投資，總合需求急縮導致產出跌破自然水準。'
  }
  if (shockType.value === 'optimism') {
    return '過度樂觀的狂熱席捲市場，消費與投資暴衝推升總合需求超過自然產出，引發通膨壓力（前央行主席曾比喻：央行得在派對正熱時「端走調酒盆」）。'
  }
  return '回到開場問題：國會與政府決定加稅以平衡預算，導致民間消費減少、總合需求左移。若央行想抵銷這項財政緊縮，可採行擴張性貨幣政策（買債降息）來守住產出與就業！'
})
</script>

<template>
  <section
    id="sec-stabilization-policy"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="success" variant="subtle" size="sm">政策思辨 · 穩定與落差</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Active Stabilization, Policy Lags & Automatic Stabilizers</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          主動穩定政策之辯、時間落差與自動穩定器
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

    <div class="mt-4 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 當「經濟振興法案」終於通過時，衰退卻已經結束了？
      </div>
      既然貨幣與財政政策都能移動總合需求，政府是否該像駕駛一樣隨時微調油門與煞車？
      支持者認為，民間常受非理性的樂觀與悲觀浪潮（凱因斯稱之為<strong>動物精神</strong>）左右，政府不出手會釀成嚴重失業；
      但反對者警告，貨幣政策見效至少需 6 個月以上、財政法案更常在國會卡關數季，<strong>時間落差（Lags）</strong>加上預測不準，可能讓救市政策變成「事後火上加油」。
    </div>

    <!-- Shock selector & toggles -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
      <div>
        <div class="text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">1. 選擇經濟衝擊情境</div>
        <div class="flex flex-wrap gap-2">
          <UButton
            size="xs"
            :variant="shockType === 'pessimism' ? 'solid' : 'soft'"
            color="error"
            @click="shockType = 'pessimism'; onInteract()"
          >
            悲觀浪潮（衰退衝擊）
          </UButton>
          <UButton
            size="xs"
            :variant="shockType === 'optimism' ? 'solid' : 'soft'"
            color="warning"
            @click="shockType = 'optimism'; onInteract()"
          >
            過度樂觀（過熱衝擊）
          </UButton>
          <UButton
            size="xs"
            :variant="shockType === 'tax_hike' ? 'solid' : 'soft'"
            color="primary"
            @click="shockType = 'tax_hike'; onInteract()"
          >
            開場情境：國會加稅（需政策協調）
          </UButton>
        </div>
        <p class="mt-2 text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
          {{ shockDescription }}
        </p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-stone-200 dark:border-stone-800">
        <div>
          <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <label class="text-xs font-semibold text-stone-800 dark:text-stone-200">主動政策生效落差（季）</label>
            <UBadge color="warning" variant="solid" size="sm">延遲 {{ lagQuarters }} 季</UBadge>
          </div>
          <USlider
            v-model="lagQuarters"
            :min="1"
            :max="5"
            :step="1"
            color="warning"
            @update:model-value="onInteract"
          />
        </div>

        <div class="space-y-2">
          <div class="text-xs font-semibold text-stone-800 dark:text-stone-200">顯示對照曲線</div>
          <div class="flex flex-wrap gap-2">
            <UButton
              size="xs"
              :variant="showLagged ? 'solid' : 'outline'"
              color="warning"
              @click="showLagged = !showLagged; onInteract()"
            >
              有落差的主動政策
            </UButton>
            <UButton
              size="xs"
              :variant="showAutoStabilizer ? 'solid' : 'outline'"
              color="success"
              @click="showAutoStabilizer = !showAutoStabilizer; onInteract()"
            >
              自動穩定器（零落差）
            </UButton>
            <UButton
              size="xs"
              :variant="showBalancedBudget ? 'solid' : 'outline'"
              color="error"
              @click="showBalancedBudget = !showBalancedBudget; onInteract()"
            >
              強制平衡預算規則
            </UButton>
          </div>
        </div>
      </div>
    </div>

    <!-- 12-Quarter Trajectory SVG -->
    <div class="mt-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span class="text-xs font-bold text-stone-800 dark:text-stone-200">12 季產出缺口軌跡模擬（0% = 自然充分就業產出）</span>
        <div class="flex flex-wrap items-center gap-3 text-xs">
          <span class="inline-flex items-center gap-1 text-stone-600 dark:text-stone-400">
            <span class="w-3 h-0.5 bg-stone-500 inline-block" /> 無政策干預
          </span>
          <span v-if="showLagged" class="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-medium">
            <span class="w-3 h-0.5 bg-amber-500 inline-block" /> 延遲主動政策
          </span>
          <span v-if="showAutoStabilizer" class="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-medium">
            <span class="w-3 h-0.5 bg-emerald-600 inline-block" /> 自動穩定器
          </span>
          <span v-if="showBalancedBudget" class="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300 font-medium">
            <span class="w-3 h-0.5 bg-rose-600 inline-block" /> 強制平衡預算
          </span>
        </div>
      </div>

      <svg
        viewBox="0 0 460 250"
        class="w-full h-auto max-w-full select-none"
        role="img"
        aria-label="不同穩定政策下的產出缺口時間軌跡圖"
      >
        <!-- Zero equilibrium line -->
        <line
          :x1="plot.left"
          :y1="mapY(0)"
          :x2="plot.right"
          :y2="mapY(0)"
          stroke="var(--econ-svg-axis)"
          stroke-width="1.5"
          stroke-dasharray="4 4"
        />
        <text :x="plot.right - 2" :y="mapY(0) - 5" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">
          充分就業水準 (0%)
        </text>

        <!-- Axes -->
        <line :x1="plot.left" :y1="plot.top" :x2="plot.left" :y2="plot.bottom" stroke="var(--econ-svg-axis)" stroke-width="2" />
        <line :x1="plot.left" :y1="plot.bottom" :x2="plot.right" :y2="plot.bottom" stroke="var(--econ-svg-axis)" stroke-width="2" />

        <!-- Y ticks -->
        <g v-for="yTick in [-4, -2, 0, 2, 4]" :key="`gy-${yTick}`">
          <text :x="plot.left - 8" :y="mapY(yTick) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">
            {{ yTick > 0 ? `+${yTick}%` : `${yTick}%` }}
          </text>
        </g>

        <!-- X ticks -->
        <g v-for="(pt, idx) in series" :key="`gx-${pt.quarter}`">
          <text :x="mapX(idx)" :y="plot.bottom + 18" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)">
            {{ pt.label }}
          </text>
        </g>

        <!-- No Policy -->
        <polyline
          :points="buildPolyline('noPolicy')"
          fill="none"
          stroke="var(--econ-svg-muted)"
          stroke-width="2.2"
          stroke-dasharray="5 3"
        />

        <!-- Balanced Budget Rule -->
        <polyline
          v-if="showBalancedBudget"
          :points="buildPolyline('balancedBudgetRule')"
          fill="none"
          stroke="#e11d48"
          stroke-width="2.5"
        />

        <!-- Lagged Active Policy -->
        <polyline
          v-if="showLagged"
          :points="buildPolyline('laggedActive')"
          fill="none"
          stroke="#f59e0b"
          stroke-width="2.8"
        />

        <!-- Automatic Stabilizer -->
        <polyline
          v-if="showAutoStabilizer"
          :points="buildPolyline('autoStabilizer')"
          fill="none"
          stroke="#059669"
          stroke-width="3"
        />
      </svg>
    </div>

    <!-- Takeaways Grid -->
    <div class="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 space-y-1.5 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
        <div class="font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
          <UIcon name="i-lucide-shield-check" class="w-4 h-4" />
          兩大自動穩定器（Automatic Stabilizers）
        </div>
        <p><strong>1. 稅制本身：</strong>衰退時個人所得、薪資與企業利潤下滑，所得稅與營所稅自動減少，形同零落差的自動減稅。</p>
        <p><strong>2. 政府移轉支出：</strong>裁員增加時，更多人自動符合失業保險與社會救助資格，資金即時流入最需要消費的家庭。</p>
      </div>

      <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-4 space-y-1.5 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
        <div class="font-bold text-rose-900 dark:text-rose-200 flex items-center gap-1.5">
          <UIcon name="i-lucide-alert-octagon" class="w-4 h-4" />
          為何多數經濟學家反對「強制每年平衡預算」？
        </div>
        <p>
          景氣衰退時，稅收自動減少、失業給付自動增加，政府預算自然會轉為赤字。
          若法律硬性規定每年預算必須平衡，政府就會被迫在衰退期間<strong>加稅或砍支出</strong>，直接摧毀自動穩定器，讓衰退雪上加霜（可點擊上方「強制平衡預算規則」觀察紅線振幅擴大）。
        </p>
      </div>
    </div>
  </section>
</template>
