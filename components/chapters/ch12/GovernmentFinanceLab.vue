<script setup lang="ts">
import {
  DEMOGRAPHIC_FISCAL_PROJECTION,
  FEDERAL_RECEIPTS,
  FEDERAL_SPENDING,
  HISTORICAL_GOV_REVENUE_SERIES,
  OECD_TAX_BURDEN,
  STATE_LOCAL_RECEIPTS,
  STATE_LOCAL_SPENDING,
  computeBudgetBalance,
  simulateFiscalReform
} from '~/utils/ch12Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref('trend')
const tabItems = [
  { label: '百年稅負演變', value: 'trend', icon: 'i-lucide-trending-up' },
  { label: '國際稅負比較', value: 'oecd', icon: 'i-lucide-globe' },
  { label: '中央與地方收支', value: 'budget', icon: 'i-lucide-landmark' },
  { label: '高齡化財政模擬', value: 'aging', icon: 'i-lucide-users' }
]

const selectedCountryId = ref('us')
const selectedCountry = computed(
  () => OECD_TAX_BURDEN.find((c) => c.id === selectedCountryId.value) ?? OECD_TAX_BURDEN[11]
)

const govLevel = ref<'federal' | 'state'>('federal')
const selectedLineId = ref<string | null>(null)

const currentReceipts = computed(() =>
  govLevel.value === 'federal' ? FEDERAL_RECEIPTS : STATE_LOCAL_RECEIPTS
)
const currentSpending = computed(() =>
  govLevel.value === 'federal' ? FEDERAL_SPENDING : STATE_LOCAL_SPENDING
)

const currentBalance = computed(() => {
  const rec = currentReceipts.value.reduce((acc, i) => acc + i.amountBillions, 0)
  const spd = currentSpending.value.reduce((acc, i) => acc + i.amountBillions, 0)
  return computeBudgetBalance(rec, spd)
})

const selectedLineNote = computed(() => {
  const all = [...currentReceipts.value, ...currentSpending.value]
  return all.find((item) => item.id === selectedLineId.value) ?? currentReceipts.value[0]
})

// Aging fiscal reform sliders
const taxIncreasePctGdp = ref(3.5)
const benefitTrimPct = ref(15)
const retirementDelayYears = ref(2)

const reformResult = computed(() =>
  simulateFiscalReform(taxIncreasePctGdp.value, benefitTrimPct.value, retirementDelayYears.value)
)

// SVG helpers for Historical Trend (viewBox 0 0 420 220)
const trendW = 420
const trendH = 220
const padL = 44
const padR = 16
const padT = 18
const padB = 34
const plotW = trendW - padL - padR
const plotH = trendH - padT - padB

function xTrend(year: number) {
  return padL + ((year - 1902) / (2011 - 1902)) * plotW
}
function yTrend(pct: number) {
  return padT + plotH - (pct / 35) * plotH
}

const federalAreaPath = computed(() => {
  const pts = HISTORICAL_GOV_REVENUE_SERIES.map((d) => `${xTrend(d.year).toFixed(1)},${yTrend(d.federalPct).toFixed(1)}`)
  const firstX = xTrend(1902).toFixed(1)
  const lastX = xTrend(2011).toFixed(1)
  const baseY = yTrend(0).toFixed(1)
  return `M ${firstX},${baseY} L ${pts.join(' L ')} L ${lastX},${baseY} Z`
})

const totalAreaPath = computed(() => {
  const topPts = HISTORICAL_GOV_REVENUE_SERIES.map(
    (d) => `${xTrend(d.year).toFixed(1)},${yTrend(d.totalPct).toFixed(1)}`
  )
  const botPts = [...HISTORICAL_GOV_REVENUE_SERIES]
    .reverse()
    .map((d) => `${xTrend(d.year).toFixed(1)},${yTrend(d.federalPct).toFixed(1)}`)
  return `M ${topPts.join(' L ')} L ${botPts.join(' L ')} Z`
})

const totalLinePath = computed(() =>
  HISTORICAL_GOV_REVENUE_SERIES.map(
    (d, i) => `${i === 0 ? 'M' : 'L'} ${xTrend(d.year).toFixed(1)},${yTrend(d.totalPct).toFixed(1)}`
  ).join(' ')
)

// SVG helpers for Aging Projection (viewBox 0 0 380 200)
const ageW = 380
const ageH = 200
function xAge(year: number) {
  return 44 + ((year - 1950) / (2070 - 1950)) * (ageW - 60)
}
function yElderly(pct: number) {
  return 18 + (1 - pct / 50) * (ageH - 52)
}
function ySpend(pct: number) {
  return 18 + (1 - pct / 25) * (ageH - 52)
}

const elderlyLinePath = computed(() =>
  DEMOGRAPHIC_FISCAL_PROJECTION.map(
    (d, i) => `${i === 0 ? 'M' : 'L'} ${xAge(d.year).toFixed(1)},${yElderly(d.elderlyPctOfWorkingAge).toFixed(1)}`
  ).join(' ')
)

const spendLinePath = computed(() =>
  DEMOGRAPHIC_FISCAL_PROJECTION.map(
    (d, i) => `${i === 0 ? 'M' : 'L'} ${xAge(d.year).toFixed(1)},${ySpend(d.socialHealthPctGdp).toFixed(1)}`
  ).join(' ')
)

function resetDefaults() {
  activeTab.value = 'trend'
  selectedCountryId.value = 'us'
  govLevel.value = 'federal'
  selectedLineId.value = null
  taxIncreasePctGdp.value = 3.5
  benefitTrimPct.value = 15
  retirementDelayYears.value = 2
}

function handleInteract() {
  emit('complete')
}
</script>

<template>
  <section
    id="sec-gov-finance"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="soft" size="sm">單元 1 · 政府財政全貌</UBadge>
          <UBadge color="neutral" variant="subtle" size="sm">收支結構與高齡化挑戰</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          政府的錢從哪裡來、花去哪裡？與高齡化財政危機
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetDefaults"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 連黑幫老大都躲不掉的帳單
      </div>
      1920 年代臭名昭著的芝加哥黑幫老大艾爾·卡彭（Al Capone）從未因暴力罪行入獄，最後卻因「逃稅」鋃鐺入獄，正如富蘭克林名言：「世上唯有死亡與納稅不可避免。」
      1789 年時，一般美國人繳納的稅負還不到所得的 5%；但到了現代，各級政府課徵的稅收合計已接近全國總所得（GDP）的三成。政府為什麼越收越多？這些錢又花到哪裡去？當人口快速高齡化，未來的稅制將面臨什麼衝擊？
    </div>

    <div class="mt-5">
      <UTabs
        v-model="activeTab"
        :items="tabItems"
        color="primary"
        variant="pill"
        @update:model-value="handleInteract"
      />
    </div>

    <!-- Tab 1: Historical Trend -->
    <div v-if="activeTab === 'trend'" class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-8 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="text-sm font-semibold text-slate-800 dark:text-stone-200">
            政府總收入佔 GDP 百分比（1902–2011）
          </span>
          <div class="flex flex-wrap items-center gap-3 text-xs">
            <span class="inline-flex items-center gap-1.5 text-indigo-700 dark:text-indigo-300">
              <span class="h-2.5 w-2.5 rounded-sm bg-indigo-400" />中央政府（Federal）
            </span>
            <span class="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-300">
              <span class="h-2.5 w-2.5 rounded-sm bg-rose-300" />州與地方政府（State &amp; Local）
            </span>
          </div>
        </div>

        <svg
          :viewBox="`0 0 ${trendW} ${trendH}`"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="政府總收入佔 GDP 百年趨勢圖"
        >
          <!-- Horizontal Grid -->
          <g v-for="tick in [0, 5, 10, 15, 20, 25, 30, 35]" :key="tick">
            <line
              :x1="padL"
              :y1="yTrend(tick)"
              :x2="trendW - padR"
              :y2="yTrend(tick)"
              stroke="var(--econ-svg-grid)"
              stroke-width="1"
            />
            <text
              :x="padL - 6"
              :y="yTrend(tick) + 4"
              text-anchor="end"
              class="fill-slate-500 dark:fill-stone-400 text-[10px]"
            >
              {{ tick }}%
            </text>
          </g>

          <!-- Stacked Areas -->
          <path :d="federalAreaPath" fill="#818cf8" fill-opacity="0.45" />
          <path :d="totalAreaPath" fill="#fda4af" fill-opacity="0.55" />
          <path :d="totalLinePath" fill="none" stroke="#be123c" stroke-width="2.2" />

          <!-- Key Data Markers -->
          <g v-for="pt in [HISTORICAL_GOV_REVENUE_SERIES[0], HISTORICAL_GOV_REVENUE_SERIES[4], HISTORICAL_GOV_REVENUE_SERIES[10], HISTORICAL_GOV_REVENUE_SERIES[11]]" :key="pt.year">
            <circle
              :cx="xTrend(pt.year)"
              :cy="yTrend(pt.totalPct)"
              r="3.5"
              fill="var(--econ-svg-rose-text)"
            />
            <text
              :x="xTrend(pt.year)"
              :y="yTrend(pt.totalPct) - 8"
              text-anchor="middle"
              class="fill-rose-800 dark:fill-rose-300 text-[10px] font-semibold"
            >
              {{ pt.totalPct.toFixed(0) }}%
            </text>
          </g>

          <!-- X-axis labels -->
          <g v-for="yr in [1902, 1922, 1941, 1961, 1981, 2001, 2011]" :key="yr">
            <text
              :x="xTrend(yr)"
              :y="trendH - 10"
              text-anchor="middle"
              class="fill-slate-600 dark:fill-stone-300 text-[10px]"
            >
              {{ yr }}
            </text>
          </g>
        </svg>
      </div>

      <div class="lg:col-span-4 min-w-0 space-y-3">
        <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-4">
          <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300 mb-1">百年關鍵變化</div>
          <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
            1902 年政府收入僅佔全國總所得（GDP）約 <strong>7%</strong>；隨社會安全網、國防與公共服務擴張，近年已攀升至接近 <strong>30%</strong>，成長速度甚至快過經濟本身。
          </p>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">中央政府佔比</div>
            <div class="text-lg font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">約 2/3</div>
            <div class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">全國主要稅源</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">地方政府佔比</div>
            <div class="text-lg font-bold text-rose-700 dark:text-rose-300 mt-0.5">約 1/3</div>
            <div class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">主責教育與治安</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 2: OECD International Comparison -->
    <div v-else-if="activeTab === 'oecd'" class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-8 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="text-sm font-semibold text-slate-800 dark:text-stone-200 mb-3">
          主要國家政府稅收佔 GDP 比例（點選國家查看特色）
        </div>
        <div class="space-y-2">
          <button
            v-for="country in OECD_TAX_BURDEN"
            :key="country.id"
            type="button"
            class="w-full text-left flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition"
            :class="
              selectedCountryId === country.id
                ? 'bg-indigo-50 dark:bg-indigo-950/40 ring-1 ring-indigo-300'
                : 'hover:bg-stone-100 dark:hover:bg-stone-800'
            "
            @click="selectedCountryId = country.id; handleInteract()"
          >
            <span class="w-20 shrink-0 text-xs font-medium text-slate-700 dark:text-stone-300 truncate">
              {{ country.nameZh }}
            </span>
            <div class="flex-1 min-w-0 h-5 rounded-md bg-stone-200/70 dark:bg-stone-700/70 overflow-hidden">
              <div
                class="h-full rounded-md transition-all"
                :class="
                  country.id === 'us'
                    ? 'bg-amber-500'
                    : country.region === 'europe'
                      ? 'bg-indigo-500'
                      : 'bg-emerald-500'
                "
                :style="{ width: `${(country.taxPctGdp / 52) * 100}%` }"
              />
            </div>
            <span class="w-10 shrink-0 text-right text-xs font-bold text-slate-800 dark:text-stone-200">
              {{ country.taxPctGdp }}%
            </span>
          </button>
        </div>
      </div>

      <div class="lg:col-span-4 min-w-0 space-y-3">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-xs">
          <div class="text-xs text-slate-500 dark:text-stone-400">已選國家</div>
          <div class="text-lg font-bold text-slate-900 dark:text-stone-100 mt-0.5">
            {{ selectedCountry.nameZh }}（{{ selectedCountry.nameEn }}）
          </div>
          <div class="mt-2 text-2xl font-extrabold text-indigo-700 dark:text-indigo-300">
            {{ selectedCountry.taxPctGdp }}% <span class="text-xs font-normal text-slate-500 dark:text-stone-400">of GDP</span>
          </div>
          <p class="mt-2 text-xs sm:text-sm text-slate-600 dark:text-stone-400 leading-relaxed">
            <template v-if="selectedCountry.taxPctGdp >= 36">
              屬於<strong>高稅負、高福利</strong>模式。多數歐洲國家透過較高稅收支應全民公費醫療、優渥失業給付與低收入生活保障。
            </template>
            <template v-else-if="selectedCountry.id === 'us'">
              在已開發先進國家中，美國的整體稅負佔 GDP 比例相對偏低（25%），公共醫療與社會安全網支出規模較歐洲國家小。
            </template>
            <template v-else>
              屬於<strong>中低稅負</strong>區間，政府介入所得重分配與公共服務的規模較北歐與西歐國家精簡。
            </template>
          </p>
        </div>
        <UAlert
          color="info"
          variant="soft"
          icon="i-lucide-scale"
          title="高稅負 vs. 低稅負沒有標準答案"
          description="高稅率換取更完整的社會安全網，但也可能帶來較高的效率代價；這正是每個國家政治與社會選擇的權衡。"
        />
      </div>
    </div>

    <!-- Tab 3: Federal vs State & Local Budget -->
    <div v-else-if="activeTab === 'budget'" class="mt-5 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap gap-2">
          <UButton
            :color="govLevel === 'federal' ? 'primary' : 'neutral'"
            :variant="govLevel === 'federal' ? 'solid' : 'soft'"
            size="sm"
            @click="govLevel = 'federal'; selectedLineId = null; handleInteract()"
          >
            中央（聯邦）政府收支
          </UButton>
          <UButton
            :color="govLevel === 'state' ? 'primary' : 'neutral'"
            :variant="govLevel === 'state' ? 'solid' : 'soft'"
            size="sm"
            @click="govLevel = 'state'; selectedLineId = null; handleInteract()"
          >
            州與地方政府收支
          </UButton>
        </div>

        <UBadge
          :color="currentBalance.status === 'deficit' ? 'error' : 'success'"
          variant="soft"
          size="md"
        >
          {{ currentBalance.status === 'deficit' ? '預算赤字（Budget Deficit）' : '預算盈餘（Budget Surplus）' }}：
          ${{ currentBalance.absBalanceBillions.toLocaleString() }}B
        </UBadge>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- Receipts -->
        <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">收入來源（Receipts）</h3>
            <span class="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              總計 ${{ currentBalance.receiptsBillions.toLocaleString() }}B
            </span>
          </div>
          <div class="space-y-2">
            <button
              v-for="item in currentReceipts"
              :key="item.id"
              type="button"
              class="w-full text-left rounded-lg p-2 transition border"
              :class="
                selectedLineNote.id === item.id
                  ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/70 dark:bg-indigo-950/40'
                  : 'border-transparent hover:bg-white dark:hover:bg-stone-900'
              "
              @click="selectedLineId = item.id; handleInteract()"
            >
              <div class="flex items-center justify-between text-xs mb-1">
                <span class="font-semibold text-slate-800 dark:text-stone-200">{{ item.labelZh }}</span>
                <span class="text-slate-600 dark:text-stone-400">
                  {{ item.percent }}%（人均 ${{ item.amountPerPerson.toLocaleString() }}）
                </span>
              </div>
              <div class="h-2.5 w-full rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden">
                <div
                  class="h-full rounded-full bg-indigo-500"
                  :style="{ width: `${item.percent}%` }"
                />
              </div>
            </button>
          </div>
        </div>

        <!-- Spending -->
        <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">支出項目（Spending）</h3>
            <span class="text-xs font-semibold text-rose-700 dark:text-rose-300">
              總計 ${{ currentBalance.spendingBillions.toLocaleString() }}B
            </span>
          </div>
          <div class="space-y-2">
            <button
              v-for="item in currentSpending"
              :key="item.id"
              type="button"
              class="w-full text-left rounded-lg p-2 transition border"
              :class="
                selectedLineNote.id === item.id
                  ? 'border-rose-300 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/35'
                  : 'border-transparent hover:bg-white dark:hover:bg-stone-900'
              "
              @click="selectedLineId = item.id; handleInteract()"
            >
              <div class="flex items-center justify-between text-xs mb-1">
                <span class="font-semibold text-slate-800 dark:text-stone-200">{{ item.labelZh }}</span>
                <span class="text-slate-600 dark:text-stone-400">
                  {{ item.percent }}%（人均 ${{ item.amountPerPerson.toLocaleString() }}）
                </span>
              </div>
              <div class="h-2.5 w-full rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden">
                <div
                  class="h-full rounded-full bg-rose-500"
                  :style="{ width: `${item.percent}%` }"
                />
              </div>
            </button>
          </div>
        </div>
      </div>

      <UAlert
        color="primary"
        variant="soft"
        icon="i-lucide-info"
        :title="`${selectedLineNote.labelZh}（${selectedLineNote.labelEn}）`"
        :description="selectedLineNote.note"
      />
    </div>

    <!-- Tab 4: Aging Population & Fiscal Challenge -->
    <div v-else class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-7 min-w-0 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <!-- Elderly Ratio SVG -->
          <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3">
            <div class="text-xs font-semibold text-slate-800 dark:text-stone-200 mb-1">
              65 歲以上佔勞動人口（20–64 歲）比例
            </div>
            <svg :viewBox="`0 0 ${ageW} ${ageH}`" class="w-full h-auto max-w-full select-none">
              <g v-for="t in [10, 20, 30, 40, 50]" :key="t">
                <line :x1="44" :y1="yElderly(t)" :x2="ageW - 16" :y2="yElderly(t)" stroke="var(--econ-svg-grid)" />
                <text x="38" :y="yElderly(t) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px]">
                  {{ t }}%
                </text>
              </g>
              <path :d="elderlyLinePath" fill="none" stroke="#e11d48" stroke-width="2.8" />
              <circle :cx="xAge(1950)" :cy="yElderly(14)" r="4" fill="#e11d48" />
              <text :x="xAge(1950) + 6" :y="yElderly(14) - 8" class="fill-rose-700 dark:fill-rose-300 text-[10px] font-bold">
                1950: 14% (7人養1老)
              </text>
              <circle :cx="xAge(2050)" :cy="yElderly(40)" r="4" fill="#e11d48" />
              <text :x="xAge(2050) - 8" :y="yElderly(40) - 10" text-anchor="end" class="fill-rose-700 dark:fill-rose-300 text-[10px] font-bold">
                2050: 40% (2.5人養1老)
              </text>
              <g v-for="yr in [1950, 1990, 2030, 2070]" :key="yr">
                <text :x="xAge(yr)" :y="ageH - 8" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[10px]">
                  {{ yr }}
                </text>
              </g>
            </svg>
          </div>

          <!-- Social & Health Spending SVG -->
          <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3">
            <div class="text-xs font-semibold text-slate-800 dark:text-stone-200 mb-1">
              年金與醫療支出佔 GDP 比例（現行法推估）
            </div>
            <svg :viewBox="`0 0 ${ageW} ${ageH}`" class="w-full h-auto max-w-full select-none">
              <g v-for="t in [0, 5, 10, 15, 20, 25]" :key="t">
                <line :x1="44" :y1="ySpend(t)" :x2="ageW - 16" :y2="ySpend(t)" stroke="var(--econ-svg-grid)" />
                <text x="38" :y="ySpend(t) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px]">
                  {{ t }}%
                </text>
              </g>
              <path :d="spendLinePath" fill="none" stroke="#4f46e5" stroke-width="2.8" />
              <circle :cx="xAge(2010)" :cy="ySpend(10.2)" r="4" fill="#4f46e5" />
              <text :x="xAge(2010) - 6" :y="ySpend(10.2) - 8" text-anchor="end" class="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-bold">
                ~10%
              </text>
              <circle :cx="xAge(2070)" :cy="ySpend(22)" r="4" fill="#4f46e5" />
              <text :x="xAge(2070) - 6" :y="ySpend(22) + 14" text-anchor="end" class="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-bold">
                >20% GDP
              </text>
              <g v-for="yr in [1950, 1990, 2030, 2070]" :key="yr">
                <text :x="xAge(yr)" :y="ageH - 8" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[10px]">
                  {{ yr }}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      <div class="lg:col-span-5 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
        <div>
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100">長期財政缺口（約 10% GDP）解方實驗</div>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-1">
            長期不能無限舉債（赤字只是把帳單留給下一代）。試著調整政策組合，填補未來增加的 10 個百分點 GDP 支出缺口：
          </p>
        </div>

        <div class="space-y-3">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
              <span class="font-medium text-slate-700 dark:text-stone-300">調高整體稅負（佔 GDP 百分點）</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">+{{ taxIncreasePctGdp.toFixed(1) }}% GDP（稅收增幅 {{ reformResult.taxHikeRelativePct }}%）</span>
            </div>
            <USlider
              v-model="taxIncreasePctGdp"
              :min="0"
              :max="10"
              :step="0.5"
              color="primary"
              @update:model-value="handleInteract"
            />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
              <span class="font-medium text-slate-700 dark:text-stone-300">適度調降未來社福給付承諾</span>
              <span class="font-bold text-amber-700 dark:text-amber-300">-{{ benefitTrimPct }}%</span>
            </div>
            <USlider
              v-model="benefitTrimPct"
              :min="0"
              :max="30"
              :step="5"
              color="warning"
              @update:model-value="handleInteract"
            />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
              <span class="font-medium text-slate-700 dark:text-stone-300">延後法定退休年齡（鼓勵自行儲蓄）</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">+{{ retirementDelayYears }} 年</span>
            </div>
            <USlider
              v-model="retirementDelayYears"
              :min="0"
              :max="5"
              :step="1"
              color="success"
              @update:model-value="handleInteract"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5 pt-2 border-t border-stone-200 dark:border-stone-800">
          <div class="rounded-lg bg-white dark:bg-stone-900 p-2.5 border border-stone-200 dark:border-stone-800">
            <div class="text-xs text-slate-500 dark:text-stone-400">增稅後總稅負佔 GDP</div>
            <div class="text-base font-bold text-indigo-700 dark:text-indigo-300">{{ reformResult.effectiveTaxRatePctGdp }}%</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 p-2.5 border border-stone-200 dark:border-stone-800">
            <div class="text-xs text-slate-500 dark:text-stone-400">尚餘長期財政缺口</div>
            <div
              class="text-base font-bold"
              :class="reformResult.remainingGapPctGdp === 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'"
            >
              {{ reformResult.remainingGapPctGdp === 0 ? '已完全平衡！' : `${reformResult.remainingGapPctGdp}% GDP` }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
