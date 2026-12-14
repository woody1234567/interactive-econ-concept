<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  calcFisherEffect,
  US_FISHER_HISTORY
} from '~/utils/ch30Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const realRatePct = ref(4)
const expectedInflationPct = ref(3)
const surpriseMode = ref(false)
const actualInflationPct = ref(5)

const fisher = computed(() =>
  calcFisherEffect(
    realRatePct.value,
    expectedInflationPct.value,
    surpriseMode.value ? actualInflationPct.value : expectedInflationPct.value
  )
)

// Historical US Nominal Rate vs CPI Inflation SVG (1960–2012)
const padL = 42
const padR = 18
const padT = 18
const padB = 34
const w = 420 - padL - padR
const h = 220 - padT - padB

function xYear(yr: number): number {
  return padL + ((yr - 1960) / (2012 - 1960)) * w
}
function yPct(pct: number): number {
  // Range: -3% to 16%
  return padT + h - ((pct - (-3)) / (16 - (-3))) * h
}

const nominalPath = computed(() =>
  US_FISHER_HISTORY.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xYear(p.year).toFixed(1)} ${yPct(p.nominalRatePct).toFixed(1)}`).join(' ')
)
const inflationPath = computed(() =>
  US_FISHER_HISTORY.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xYear(p.year).toFixed(1)} ${yPct(p.inflationPct).toFixed(1)}`).join(' ')
)

function reset() {
  realRatePct.value = 4
  expectedInflationPct.value = 3
  surpriseMode.value = false
  actualInflationPct.value = 5
}
</script>

<template>
  <section
    id="sec-fisher-effect"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">貨幣中立應用 · 費雪效果</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">The Fisher Effect</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          費雪效果：通膨與名目利率的一對一連動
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
        背景故事 · 7% 銀行定存，真實購買力只漲了 4%
      </div>
      銀行公告的定存年利率稱為<strong>名目利率（Nominal Interest Rate）</strong>，代表帳戶裡的「美元數字」每年成長多快；但若同時發生 3% 的通貨膨脹，你存款的「真實購買力」一年其實只增加 4%（<strong>實質利率 = 名目利率 − 通膨率</strong>）。由於實質利率是實質變數（由儲蓄與投資的可貸資金市場決定），長期不受印鈔影響，因此當央行加速印鈔推升通膨時，名目利率會隨預期通膨率進行<strong>一對一（one-for-one）同幅上升</strong>——這就是經濟學家歐文・費雪發現的<strong>費雪效果（Fisher Effect）</strong>。
    </div>

    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Interactive Fisher Calculator -->
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
          <div class="space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-medium text-stone-700 dark:text-stone-300">長期實質利率（r，由可貸資金決定）</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ realRatePct.toFixed(1) }}%</span>
            </div>
            <USlider v-model="realRatePct" :min="1" :max="8" :step="0.5" color="success" @update:model-value="emit('complete')" />
          </div>

          <div class="space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-medium text-stone-700 dark:text-stone-300">長期預期通膨率（πᵉ，由貨幣成長決定）</span>
              <span class="font-bold text-rose-700 dark:text-rose-300">{{ expectedInflationPct.toFixed(1) }}%</span>
            </div>
            <USlider v-model="expectedInflationPct" :min="-2" :max="12" :step="0.5" color="error" @update:model-value="emit('complete')" />
          </div>

          <div class="pt-2 border-t border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-semibold text-stone-700 dark:text-stone-300">模擬短期「未預期通膨衝擊」？</span>
            <UButton
              size="xs"
              :color="surpriseMode ? 'secondary' : 'neutral'"
              :variant="surpriseMode ? 'solid' : 'outline'"
              @click="surpriseMode = !surpriseMode; emit('complete')"
            >
              {{ surpriseMode ? '已開啟短期衝擊' : '開啟短期衝擊模擬' }}
            </UButton>
          </div>

          <div v-if="surpriseMode" class="space-y-2 pt-1">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-medium text-amber-800 dark:text-amber-300">事後實際通膨率（π）</span>
              <span class="font-bold text-amber-700 dark:text-amber-300">{{ actualInflationPct.toFixed(1) }}%</span>
            </div>
            <USlider v-model="actualInflationPct" :min="-2" :max="12" :step="0.5" color="secondary" @update:model-value="emit('complete')" />
          </div>
        </div>

        <!-- Visual Stacked Bar -->
        <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 space-y-2">
          <div class="flex items-center justify-between text-xs font-semibold text-indigo-900 dark:text-indigo-200">
            <span>銀行名目利率 (i = r + πᵉ)</span>
            <span class="text-base font-extrabold">{{ fisher.nominalRatePct.toFixed(1) }}%</span>
          </div>
          <div class="w-full h-6 rounded-lg overflow-hidden flex bg-stone-200 dark:bg-stone-700 text-[11px] font-bold text-white">
            <div
              class="bg-emerald-600 flex items-center justify-center transition-all"
              :style="{ width: `${Math.max(15, (realRatePct / Math.max(1, Math.abs(realRatePct) + Math.max(0, expectedInflationPct))) * 100)}%` }"
            >
              r={{ realRatePct }}%
            </div>
            <div
              v-if="expectedInflationPct > 0"
              class="bg-rose-500 flex items-center justify-center transition-all"
              :style="{ width: `${Math.max(15, (expectedInflationPct / Math.max(1, realRatePct + expectedInflationPct)) * 100)}%` }"
            >
              πᵉ={{ expectedInflationPct }}%
            </div>
          </div>
          <div v-if="surpriseMode" class="text-xs text-stone-700 dark:text-stone-300 pt-1">
            因借貸合約早已鎖定名目利率 <strong>{{ fisher.nominalRatePct.toFixed(1) }}%</strong>，當實際通膨變為 <strong>{{ fisher.actualInflationPct.toFixed(1) }}%</strong> 時，事後實質利率變成
            <strong :class="fisher.realizedRealRatePct < realRatePct ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'">
              {{ fisher.realizedRealRatePct.toFixed(1) }}%
            </strong>（通膨意外 {{ fisher.inflationSurprisePct >= 0 ? '+' : '' }}{{ fisher.inflationSurprisePct.toFixed(1) }}%）。
          </div>
        </div>
      </div>

      <!-- Historical US Chart (1960–2012) -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs">
          <span class="font-semibold text-stone-700 dark:text-stone-300">1960–2012 三個月國庫券名目利率 vs. 通膨率（%）</span>
          <div class="flex gap-3 text-[11px]">
            <span class="flex items-center gap-1 text-indigo-700 dark:text-indigo-300 font-semibold">
              <span class="inline-block w-2.5 h-2.5 rounded-full bg-indigo-600" />名目利率
            </span>
            <span class="flex items-center gap-1 text-rose-700 dark:text-rose-300 font-semibold">
              <span class="inline-block w-2.5 h-2.5 rounded-full bg-rose-600" />通膨率
            </span>
          </div>
        </div>

        <svg viewBox="0 0 420 220" class="w-full h-auto max-w-full select-none">
          <line :x1="padL" :y1="padT" :x2="padL" :y2="padT + h" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <line :x1="padL" :y1="yPct(0)" :x2="padL + w" :y2="yPct(0)" stroke="var(--econ-svg-muted)" stroke-width="1.2" />

          <g v-for="tick in [-3, 0, 3, 6, 9, 12, 15]" :key="tick">
            <line :x1="padL" :y1="yPct(tick)" :x2="padL + w" :y2="yPct(tick)" stroke="var(--econ-svg-grid)" stroke-dasharray="3 3" />
            <text :x="padL - 6" :y="yPct(tick) + 4" text-anchor="end" class="fill-stone-500 dark:fill-stone-400 text-[10px]">
              {{ tick }}%
            </text>
          </g>

          <g v-for="yr in [1960, 1970, 1980, 1990, 2000, 2010]" :key="yr">
            <text :x="xYear(yr)" :y="padT + h + 16" text-anchor="middle" class="fill-stone-500 dark:fill-stone-400 text-[10px]">
              {{ yr }}
            </text>
          </g>

          <path :d="inflationPath" fill="none" stroke="#e11d48" stroke-width="2.2" />
          <path :d="nominalPath" fill="none" stroke="#4f46e5" stroke-width="2.4" />
        </svg>

        <p class="text-xs text-stone-600 dark:text-stone-400 mt-2 leading-relaxed">
          從 1960 年代到 1980 年代初，隨著通膨率一路飆升至雙位數，國庫券名目利率也同步衝上 14%；而在 1980 年代後央行壓低通膨，名目利率便跟著回落，充分印證了長期的費雪效果。
        </p>
      </div>
    </div>
  </section>
</template>
