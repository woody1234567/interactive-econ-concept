<script setup lang="ts">
import {
  ISOLAND_TEXTILE_MARKET,
  KAWMIN_JELLYBEAN_MARKET,
  calculateTariffWelfare,
  compareTariffAndQuotaRegimes,
  formatMoney,
  formatSignedMoney,
  type QuotaRegime
} from '~/utils/ch09Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const scenario = ref<'isoland' | 'kawmin'>('isoland')
const worldPrice = ref<number>(30)
const tariff = ref<number>(15)
const selectedRegime = ref<QuotaRegime>('tariff')

const activeMarket = computed(() =>
  scenario.value === 'isoland' ? ISOLAND_TEXTILE_MARKET : KAWMIN_JELLYBEAN_MARKET
)

const sliderBounds = computed(() =>
  scenario.value === 'isoland'
    ? { pMin: 25, pMax: 55, pStep: 5, tMax: 35, tStep: 1, maxQ: 80, maxP: 100 }
    : { pMin: 1, pMax: 3.5, pStep: 0.5, tMax: 4, tStep: 0.5, maxQ: 8, maxP: 8 }
)

const res = computed(() => calculateTariffWelfare(activeMarket.value, worldPrice.value, tariff.value))
const regimeList = computed(() => compareTariffAndQuotaRegimes(res.value))
const activeRegimeInfo = computed(
  () => regimeList.value.find(r => r.regime === selectedRegime.value) ?? regimeList.value[0]
)

const regimeTabs = [
  { label: '進口關稅', value: 'tariff' },
  { label: '拍賣配額執照', value: 'auctioned-quota' },
  { label: '免費國內配額', value: 'domestic-quota' },
  { label: '外國自願設限 (VER)', value: 'ver' }
]

// SVG coordinates
const PAD_L = 50
const PAD_R = 24
const PAD_T = 22
const PAD_B = 42
const W = 440
const H = 300
const PLOT_W = W - PAD_L - PAD_R
const PLOT_H = H - PAD_T - PAD_B

const xOf = (q: number) => PAD_L + (q / sliderBounds.value.maxQ) * PLOT_W
const yOf = (p: number) => PAD_T + (1 - p / sliderBounds.value.maxP) * PLOT_H

const pFree = computed(() => res.value.worldPrice)
const pTariff = computed(() => res.value.priceWithTariff)
const qs1 = computed(() => res.value.qSupplyFree)
const qs2 = computed(() => res.value.qSupplyTariff)
const qd2 = computed(() => res.value.qDemandTariff)
const qd1 = computed(() => res.value.qDemandFree)

// A-G Polygons
const polyAB = computed(
  () => `${xOf(0)},${yOf(activeMarket.value.demandIntercept)} ${xOf(qd2.value)},${yOf(pTariff.value)} ${xOf(0)},${yOf(pTariff.value)}`
)
const polyC = computed(
  () => `${xOf(0)},${yOf(pTariff.value)} ${xOf(qs2.value)},${yOf(pTariff.value)} ${xOf(qs1.value)},${yOf(pFree.value)} ${xOf(0)},${yOf(pFree.value)}`
)
const polyD = computed(
  () => `${xOf(qs1.value)},${yOf(pFree.value)} ${xOf(qs2.value)},${yOf(pTariff.value)} ${xOf(qs2.value)},${yOf(pFree.value)}`
)
const polyE = computed(
  () => `${xOf(qs2.value)},${yOf(pTariff.value)} ${xOf(qd2.value)},${yOf(pTariff.value)} ${xOf(qd2.value)},${yOf(pFree.value)} ${xOf(qs2.value)},${yOf(pFree.value)}`
)
const polyF = computed(
  () => `${xOf(qd2.value)},${yOf(pTariff.value)} ${xOf(qd1.value)},${yOf(pFree.value)} ${xOf(qd2.value)},${yOf(pFree.value)}`
)
const polyG = computed(
  () => `${xOf(0)},${yOf(activeMarket.value.supplyIntercept)} ${xOf(qs1.value)},${yOf(pFree.value)} ${xOf(0)},${yOf(pFree.value)}`
)

const areaEFill = computed(() => {
  if (selectedRegime.value === 'ver') return '#f43f5e' // lost to foreign producers
  if (selectedRegime.value === 'domestic-quota') return '#0ea5e9' // domestic importer rent
  return '#10b981' // government revenue
})

const areaELabel = computed(() => {
  if (selectedRegime.value === 'ver') return 'E (外商租金)'
  if (selectedRegime.value === 'domestic-quota') return 'E (執照租金)'
  return 'E (政府稅收)'
})

function switchScenario(next: 'isoland' | 'kawmin') {
  scenario.value = next
  if (next === 'isoland') {
    worldPrice.value = 30
    tariff.value = 15
  } else {
    worldPrice.value = 1
    tariff.value = 1
  }
  emit('complete')
}

function setProhibitiveTariff() {
  tariff.value = scenario.value === 'isoland' ? 35 : 3.5
  emit('complete')
}

function resetDefaults() {
  scenario.value = 'isoland'
  worldPrice.value = 30
  tariff.value = 15
  selectedRegime.value = 'tariff'
  emit('complete')
}
</script>

<template>
  <section id="sec-tariff-quota" class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="error" variant="subtle" size="sm">互動實驗 · 關稅與進口配額</UBadge>
          <UBadge v-if="res.isProhibitive" color="warning" variant="soft" size="sm">
            已達禁止性關稅（進口歸零）
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          關稅與進口配額實驗室：無謂損失與政策比較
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
        背景故事 · 紡織業的關稅請願書
      </div>
      如果孤島國成為紡織品進口國，國內紡織廠因不敵低價外國貨而紛紛向政府請願，要求對進口布料課徵<strong>關稅（Tariff）</strong>——也就是對國外生產、在國內銷售的商品課稅（註：若是出口國，進口關稅完全無效）。關稅會同時推升進口與國產紡織品的售價，究竟是保護了國家，還是製造了效率黑洞？
    </div>

    <!-- Scenario Presets -->
    <div class="mt-4 flex flex-wrap gap-2">
      <UButton
        size="xs"
        :variant="scenario === 'isoland' && !res.isProhibitive ? 'solid' : 'soft'"
        color="primary"
        @click="switchScenario('isoland')"
      >
        孤島國紡織品（Pw=$30, T=$15）
      </UButton>
      <UButton
        size="xs"
        :variant="scenario === 'kawmin' ? 'solid' : 'soft'"
        color="secondary"
        @click="switchScenario('kawmin')"
      >
        軟糖小國數值案例（Qd=8−P, Qs=P）
      </UButton>
      <UButton
        size="xs"
        :variant="res.isProhibitive ? 'solid' : 'soft'"
        color="error"
        @click="setProhibitiveTariff"
      >
        禁止性關稅（進口歸零）
      </UButton>
    </div>

    <div class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Left: SVG Chart + Sliders -->
      <div class="lg:col-span-7 min-w-0 space-y-3">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">
              進口市場關稅福利拆解（A–G 區域）
            </span>
            <div class="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-stone-400">
              <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-amber-400/50 inline-block" /> C (廠商增量)</span>
              <span class="inline-flex items-center gap-1">
                <span
                  class="w-2.5 h-2.5 rounded-sm inline-block"
                  :style="{ backgroundColor: areaEFill, opacity: 0.55 }"
                />
                {{ areaELabel }}
              </span>
              <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-rose-500/55 inline-block" /> D+F (無謂損失)</span>
            </div>
          </div>

          <svg viewBox="0 0 440 300" class="w-full h-auto max-w-full select-none" role="img" aria-label="關稅與進口配額福利分析圖">
            <!-- Polygons -->
            <polygon :points="polyAB" fill="#6366f1" fill-opacity="0.16" />
            <polygon :points="polyG" fill="#f59e0b" fill-opacity="0.16" />
            <polygon v-if="res.effectiveTariff > 0" :points="polyC" fill="#f59e0b" fill-opacity="0.35" />
            <polygon v-if="res.effectiveTariff > 0" :points="polyD" fill="#e11d48" fill-opacity="0.45" />
            <polygon v-if="res.effectiveTariff > 0 && res.importsTariff > 0" :points="polyE" :fill="areaEFill" fill-opacity="0.34" />
            <polygon v-if="res.effectiveTariff > 0" :points="polyF" fill="#e11d48" fill-opacity="0.45" />

            <!-- Axes -->
            <line :x1="PAD_L" :y1="PAD_T" :x2="PAD_L" :y2="H - PAD_B" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line :x1="PAD_L" :y1="H - PAD_B" :x2="W - PAD_R" :y2="H - PAD_B" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

            <!-- Ticks -->
            <g fill="var(--econ-svg-muted-slate)" font-size="11" text-anchor="end">
              <text
                v-for="frac in [0.25, 0.5, 0.75, 1]"
                :key="`tp3-${frac}`"
                :x="PAD_L - 6"
                :y="yOf(sliderBounds.maxP * frac) + 4"
              >
                ${{ sliderBounds.maxP * frac }}
              </text>
            </g>
            <g fill="var(--econ-svg-muted-slate)" font-size="11" text-anchor="middle">
              <text
                v-for="frac in [0, 0.25, 0.5, 0.75, 1]"
                :key="`tq3-${frac}`"
                :x="xOf(sliderBounds.maxQ * frac)"
                :y="H - PAD_B + 16"
              >
                {{ sliderBounds.maxQ * frac }}
              </text>
            </g>
            <text :x="PAD_L - 8" :y="PAD_T - 8" fill="var(--econ-svg-text)" font-size="11" font-weight="600">價格 (P)</text>
            <text :x="W - PAD_R" :y="H - 6" fill="var(--econ-svg-text)" font-size="11" font-weight="600" text-anchor="end">數量 (Q)</text>

            <!-- Curves -->
            <line
              :x1="xOf(0)"
              :y1="yOf(activeMarket.demandIntercept)"
              :x2="xOf(Math.min(sliderBounds.maxQ, activeMarket.demandIntercept / activeMarket.demandSlope))"
              :y2="yOf(Math.max(0, activeMarket.demandIntercept - activeMarket.demandSlope * sliderBounds.maxQ))"
              stroke="#4f46e5"
              stroke-width="2.5"
            />
            <line
              :x1="xOf(0)"
              :y1="yOf(activeMarket.supplyIntercept)"
              :x2="xOf(Math.min(sliderBounds.maxQ, (sliderBounds.maxP - activeMarket.supplyIntercept) / activeMarket.supplySlope))"
              :y2="yOf(Math.min(sliderBounds.maxP, activeMarket.supplyIntercept + activeMarket.supplySlope * sliderBounds.maxQ))"
              stroke="#d97706"
              stroke-width="2.5"
            />

            <!-- Autarky point -->
            <circle :cx="xOf(res.autarkyQuantity)" :cy="yOf(res.autarkyPrice)" r="4" fill="var(--econ-svg-text)" />

            <!-- Free trade world price line -->
            <line :x1="PAD_L" :y1="yOf(pFree)" :x2="W - PAD_R" :y2="yOf(pFree)" stroke="var(--econ-svg-muted-slate)" stroke-width="1.8" stroke-dasharray="5 3" />
            <!-- Tariff price line -->
            <line :x1="PAD_L" :y1="yOf(pTariff)" :x2="W - PAD_R" :y2="yOf(pTariff)" stroke="#e11d48" stroke-width="2.2" />

            <!-- Drop lines for Qs1, Qs2, Qd2, Qd1 -->
            <line :x1="xOf(qs1)" :y1="yOf(pFree)" :x2="xOf(qs1)" :y2="H - PAD_B" stroke="var(--econ-svg-muted-slate)" stroke-width="1" stroke-dasharray="3 3" />
            <line :x1="xOf(qd1)" :y1="yOf(pFree)" :x2="xOf(qd1)" :y2="H - PAD_B" stroke="var(--econ-svg-muted-slate)" stroke-width="1" stroke-dasharray="3 3" />
            <line v-if="res.effectiveTariff > 0" :x1="xOf(qs2)" :y1="yOf(pTariff)" :x2="xOf(qs2)" :y2="H - PAD_B" stroke="#e11d48" stroke-width="1.2" stroke-dasharray="3 3" />
            <line v-if="res.effectiveTariff > 0" :x1="xOf(qd2)" :y1="yOf(pTariff)" :x2="xOf(qd2)" :y2="H - PAD_B" stroke="#e11d48" stroke-width="1.2" stroke-dasharray="3 3" />

            <!-- Area Labels -->
            <g font-size="11" font-weight="800" text-anchor="middle">
              <text :x="xOf(qd2 * 0.32)" :y="yOf((activeMarket.demandIntercept + pTariff) * 0.5)" fill="var(--econ-svg-indigo-text)">A + B</text>
              <text v-if="res.effectiveTariff > 0 && res.areas.C > 0" :x="xOf((qs1 + qs2) * 0.25)" :y="yOf((pFree + pTariff) / 2 + 1)" fill="var(--econ-svg-amber-text)">C</text>
              <text v-if="res.effectiveTariff > 0 && res.areas.D > 0" :x="xOf(qs1 + (qs2 - qs1) * 0.65)" :y="yOf(pFree + (pTariff - pFree) * 0.35)" fill="var(--econ-svg-rose-text)">D</text>
              <text v-if="res.effectiveTariff > 0 && res.importsTariff > 0" :x="xOf((qs2 + qd2) / 2)" :y="yOf((pFree + pTariff) / 2 + 1)" :fill="selectedRegime === 'ver' ? '#9f1239' : '#065f46'">E</text>
              <text v-if="res.effectiveTariff > 0 && res.areas.F > 0" :x="xOf(qd2 + (qd1 - qd2) * 0.35)" :y="yOf(pFree + (pTariff - pFree) * 0.35)" fill="var(--econ-svg-rose-text)">F</text>
              <text v-if="qs1 > 0" :x="xOf(qs1 * 0.38)" :y="yOf((activeMarket.supplyIntercept + pFree) * 0.52)" fill="var(--econ-svg-amber-text)">G</text>
            </g>

            <!-- Price labels on right -->
            <text :x="W - PAD_R - 2" :y="yOf(pTariff) - 5" fill="var(--econ-svg-rose-text)" font-size="11" font-weight="700" text-anchor="end">
              課稅後 {{ formatMoney(pTariff) }}
            </text>
            <text :x="W - PAD_R - 2" :y="yOf(pFree) + 13" fill="var(--econ-svg-text)" font-size="11" font-weight="600" text-anchor="end">
              Pw = {{ formatMoney(pFree) }}
            </text>
          </svg>
        </div>

        <!-- Sliders -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
              <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">
                關稅稅額（Tariff, T）
              </span>
              <span class="text-sm font-bold text-rose-700 dark:text-rose-300 tabular-nums">
                {{ formatMoney(tariff) }}
                <span v-if="res.isProhibitive" class="text-xs font-normal text-amber-700 dark:text-amber-300">
                  （實際有效稅額 {{ formatMoney(res.effectiveTariff) }}）
                </span>
              </span>
            </div>
            <USlider
              v-model="tariff"
              :min="0"
              :max="sliderBounds.tMax"
              :step="sliderBounds.tStep"
              color="error"
              class="w-full"
              @update:model-value="emit('complete')"
            />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
              <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">
                世界價格（World Price, P<sub>W</sub>）
              </span>
              <span class="text-sm font-bold text-indigo-700 dark:text-indigo-300 tabular-nums">{{ formatMoney(worldPrice) }}</span>
            </div>
            <USlider
              v-model="worldPrice"
              :min="sliderBounds.pMin"
              :max="sliderBounds.pMax"
              :step="sliderBounds.pStep"
              color="primary"
              class="w-full"
              @update:model-value="emit('complete')"
            />
          </div>
        </div>
      </div>

      <!-- Right: Welfare Accounting + Quota Comparison -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <!-- Key Quantity & DWL KPIs -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">進口量變化</div>
            <div class="mt-1 text-base font-bold text-slate-900 dark:text-stone-100 tabular-nums">
              {{ res.importsFree }} → {{ res.importsTariff }}
            </div>
            <div class="text-xs text-slate-500 dark:text-stone-400">
              國內生產 {{ res.qSupplyFree }} → {{ res.qSupplyTariff }}
            </div>
          </div>
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-3">
            <div class="text-xs text-rose-700 dark:text-rose-300 font-medium">無謂損失 (D + F)</div>
            <div class="mt-1 text-base font-bold text-rose-700 dark:text-rose-300 tabular-nums">
              {{ formatMoney(res.totalDwl) }}
            </div>
            <div class="text-xs text-rose-600 dark:text-rose-400">
              過度生產 D={{ formatMoney(res.dwlOverproduction) }} · 消費不足 F={{ formatMoney(res.dwlUnderconsumption) }}
            </div>
          </div>
        </div>

        <!-- Welfare Table -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 overflow-hidden">
          <div class="bg-stone-50 dark:bg-stone-800/60 px-4 py-2 border-b border-stone-200 dark:border-stone-800 text-xs sm:text-sm font-bold text-slate-800 dark:text-stone-200">
            關稅前後福利拆解表
          </div>
          <div class="w-full overflow-x-auto">
            <table class="w-full text-xs sm:text-sm text-left">
              <thead class="bg-stone-50/70 dark:bg-stone-800/60 text-slate-600 dark:text-stone-400 border-b border-stone-200 dark:border-stone-800">
                <tr>
                  <th class="py-2 px-3 font-semibold">項目</th>
                  <th class="py-2 px-3 font-semibold">課稅前</th>
                  <th class="py-2 px-3 font-semibold">課稅後</th>
                  <th class="py-2 px-3 font-semibold">變動</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100 dark:divide-stone-800 tabular-nums">
                <tr>
                  <td class="py-2 px-3 font-medium text-indigo-800 dark:text-indigo-300">消費者剩餘</td>
                  <td class="py-2 px-3 text-slate-600 dark:text-stone-400">{{ formatMoney(res.csBefore) }}</td>
                  <td class="py-2 px-3 text-slate-700 dark:text-stone-300">{{ formatMoney(res.csAfter) }}</td>
                  <td class="py-2 px-3 font-bold text-rose-600 dark:text-rose-400">{{ formatSignedMoney(res.csChange) }}</td>
                </tr>
                <tr>
                  <td class="py-2 px-3 font-medium text-amber-800 dark:text-amber-300">生產者剩餘</td>
                  <td class="py-2 px-3 text-slate-600 dark:text-stone-400">{{ formatMoney(res.psBefore) }}</td>
                  <td class="py-2 px-3 text-slate-700 dark:text-stone-300">{{ formatMoney(res.psAfter) }}</td>
                  <td class="py-2 px-3 font-bold text-emerald-700 dark:text-emerald-300">{{ formatSignedMoney(res.psChange) }}</td>
                </tr>
                <tr>
                  <td class="py-2 px-3 font-medium text-emerald-800 dark:text-emerald-300">政府稅收 (E)</td>
                  <td class="py-2 px-3 text-slate-600 dark:text-stone-400">$0</td>
                  <td class="py-2 px-3 text-slate-700 dark:text-stone-300">{{ formatMoney(res.govRevAfter) }}</td>
                  <td class="py-2 px-3 font-bold text-emerald-700 dark:text-emerald-300">{{ formatSignedMoney(res.govRevChange) }}</td>
                </tr>
                <tr class="bg-rose-50/50 dark:bg-rose-950/30">
                  <td class="py-2 px-3 font-bold text-slate-900 dark:text-stone-100">社會總剩餘</td>
                  <td class="py-2 px-3 text-slate-700 dark:text-stone-300">{{ formatMoney(res.tsBefore) }}</td>
                  <td class="py-2 px-3 font-semibold text-slate-900 dark:text-stone-100">{{ formatMoney(res.tsAfter) }}</td>
                  <td class="py-2 px-3 font-bold text-rose-700 dark:text-rose-300">{{ formatSignedMoney(res.tsChange) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Tariff vs Import Quota Switcher -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-3.5 space-y-3">
          <div class="text-xs sm:text-sm font-bold text-slate-800 dark:text-stone-200 flex items-center gap-1.5">
            <UIcon name="i-lucide-layers" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            延伸比較：如果改用「進口配額（Import Quota）」呢？
          </div>
          <UTabs
            v-model="selectedRegime"
            :items="regimeTabs"
            size="xs"
            color="primary"
            variant="pill"
            @update:model-value="emit('complete')"
          />
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 text-xs sm:text-sm space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="font-semibold text-slate-800 dark:text-stone-200">{{ activeRegimeInfo.labelZh }}</span>
              <UBadge :color="selectedRegime === 'ver' ? 'error' : 'neutral'" variant="soft" size="xs">
                本國總福利損失 {{ formatMoney(activeRegimeInfo.domesticWelfareLossVsFreeTrade) }}
              </UBadge>
            </div>
            <p v-if="selectedRegime === 'tariff'" class="text-slate-600 dark:text-stone-400 leading-relaxed">
              進口關稅把矩形面積 <strong>E（{{ formatMoney(res.areas.E) }}）</strong>收歸國庫；本國總剩餘為 <strong>{{ formatMoney(activeRegimeInfo.domesticTotalSurplus) }}</strong>，淨損失為 D + F。
            </p>
            <p v-else-if="selectedRegime === 'auctioned-quota'" class="text-slate-600 dark:text-stone-400 leading-relaxed">
              若政府設定進口配額並以「國內外價差」拍賣進口執照，所有執照利潤 <strong>E（{{ formatMoney(res.areas.E) }}）</strong>都歸國庫，經濟效果與關稅<strong>完全相同</strong>！
            </p>
            <p v-else-if="selectedRegime === 'domestic-quota'" class="text-slate-600 dark:text-stone-400 leading-relaxed">
              若政府免費把配額執照發給本國進口商，面積 <strong>E（{{ formatMoney(res.areas.E) }}）</strong>變成進口商的套利利潤（低價自國外買入、高價在國內賣出），政府稅收為 $0，但本國總剩餘仍與關稅相同。
            </p>
            <p v-else class="text-rose-700 dark:text-rose-300 leading-relaxed">
              歷史上常見強迫外國「自願出口設限（VER，例如限制日本汽車銷美）」，此時配額執照由外國廠商握有，面積 <strong>E（{{ formatMoney(res.areas.E) }}）</strong>白白流向外國企業！本國福利損失暴增為 <strong>D + E + F = {{ formatMoney(activeRegimeInfo.domesticWelfareLossVsFreeTrade) }}</strong>，比課關稅更糟。
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
