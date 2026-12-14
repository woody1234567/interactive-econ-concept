<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  WORLD_GROWTH_DATA,
  LIVING_STANDARDS_SNAPSHOT,
  calculateRuleOf70,
  calculateCompoundTrajectory,
  findCrossoverYear,
  formatCurrencyUsd
} from '~/utils/ch25Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// 13-country table sort state
type SortKey = 'growthRatePct' | 'startGdp' | 'endGdp'
const sortBy = ref<SortKey>('growthRatePct')
const selectedCountryId = ref<string>('japan')

const sortedCountries = computed(() => {
  return [...WORLD_GROWTH_DATA].sort((a, b) => b[sortBy.value] - a[sortBy.value])
})

const selectedCountry = computed(() => {
  return WORLD_GROWTH_DATA.find((c) => c.id === selectedCountryId.value) ?? WORLD_GROWTH_DATA[0]
})

const setSort = (key: SortKey) => {
  sortBy.value = key
  emit('complete')
}

const selectCountry = (id: string) => {
  selectedCountryId.value = id
  emit('complete')
}

// Compound growth race simulator (Country A vs Country B)
const initialA = ref(4000)
const rateA = ref(2.0)
const initialB = ref(1500)
const rateB = ref(4.5)
const horizonYears = ref(80)

const applyPreset = (preset: 'us-eastasia' | 'uk-japan' | 'slow-fast') => {
  if (preset === 'us-eastasia') {
    initialA.value = 10000
    rateA.value = 2.0
    initialB.value = 1500
    rateB.value = 7.0
    horizonYears.value = 50
  } else if (preset === 'uk-japan') {
    initialA.value = 4853
    rateA.value = 1.4
    initialB.value = 1517
    rateB.value = 2.7
    horizonYears.value = 100
  } else {
    initialA.value = 4000
    rateA.value = 2.0
    initialB.value = 1500
    rateB.value = 4.5
    horizonYears.value = 80
  }
  emit('complete')
}

const resetRace = () => {
  initialA.value = 4000
  rateA.value = 2.0
  initialB.value = 1500
  rateB.value = 4.5
  horizonYears.value = 80
}

const pathA = computed(() => calculateCompoundTrajectory(initialA.value, rateA.value, horizonYears.value, 4))
const pathB = computed(() => calculateCompoundTrajectory(initialB.value, rateB.value, horizonYears.value, 4))

const endGdpA = computed(() => pathA.value[pathA.value.length - 1]?.gdp ?? initialA.value)
const endGdpB = computed(() => pathB.value[pathB.value.length - 1]?.gdp ?? initialB.value)
const doublingA = computed(() => calculateRuleOf70(rateA.value))
const doublingB = computed(() => calculateRuleOf70(rateB.value))
const crossoverYear = computed(() =>
  findCrossoverYear(initialA.value, rateA.value, initialB.value, rateB.value, horizonYears.value)
)

// SVG coordinates
const svgW = 460
const svgH = 250
const padL = 62
const padR = 20
const padT = 20
const padB = 38
const plotW = svgW - padL - padR
const plotH = svgH - padT - padB

const maxGdp = computed(() => {
  const peak = Math.max(endGdpA.value, endGdpB.value, initialA.value, initialB.value, 10000)
  return Math.ceil(peak / 5000) * 5000
})

const toX = (year: number) => padL + (year / horizonYears.value) * plotW
const toY = (gdp: number) => padT + plotH - (gdp / maxGdp.value) * plotH

const pointsStrA = computed(() => pathA.value.map((p) => `${toX(p.year).toFixed(1)},${toY(p.gdp).toFixed(1)}`).join(' '))
const pointsStrB = computed(() => pathB.value.map((p) => `${toX(p.year).toFixed(1)},${toY(p.gdp).toFixed(1)}`).join(' '))

const crossoverPoint = computed(() => {
  if (crossoverYear.value === null) return null
  const gdpAtCross = initialA.value * Math.pow(1 + rateA.value / 100, crossoverYear.value)
  return {
    x: toX(crossoverYear.value),
    y: toY(gdpAtCross),
    gdp: Math.round(gdpAtCross)
  }
})

// Rockefeller thought experiment
const rockefellerChoice = ref<'keep-modern' | 'take-200b' | null>(null)
const pickRockefeller = (choice: 'keep-modern' | 'take-200b') => {
  rockefellerChoice.value = choice
  emit('complete')
}
</script>

<template>
  <section id="sec-world-growth" class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">核心現象 · 跨國差距與複利</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">全球經濟成長與複利奇蹟</h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetRace"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 跨國旅行的震撼
      </div>
      當你搭飛機環遊世界時，會立刻感受到各國生活水準（Standard of Living）的巨大落差：美國、日本與德國的平均所得，是印度、印尼或奈及利亞的十倍以上。這不只是銀行帳面上的數字，更直接體現在營養、醫療、住房與壽命上。更驚人的是，過去一百年來，有些原本貧窮的國家靠著看似微小的「年成長率差距」，在短短數十年間徹底逆轉命運——經濟學家稱這股長期力量為<strong>經濟成長的複利奇蹟</strong>。
    </div>

    <!-- Part A: Three-country living standards snapshot -->
    <div class="space-y-3">
      <div class="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-stone-200">
        <UIcon name="i-lucide-globe-2" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        <span>數字背後的人生：三個國家的生活品質對照</span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div
          v-for="item in LIVING_STANDARDS_SNAPSHOT"
          :key="item.id"
          class="rounded-xl border p-4 space-y-2.5"
          :class="{
            'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30': item.tone === 'emerald',
            'border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30': item.tone === 'amber',
            'border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30': item.tone === 'rose'
          }"
        >
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="font-bold text-slate-900 dark:text-stone-100">{{ item.countryZh }}</div>
              <div class="text-xs text-slate-500 dark:text-stone-400">{{ item.countryEn }}</div>
            </div>
            <UBadge
              :color="item.tone === 'emerald' ? 'success' : item.tone === 'amber' ? 'warning' : 'error'"
              variant="subtle"
              size="xs"
            >
              {{ item.tierZh }}
            </UBadge>
          </div>
          <div class="text-xl font-extrabold text-slate-900 dark:text-stone-100">
            {{ formatCurrencyUsd(item.gdpPerPerson) }}
            <span class="text-xs font-normal text-slate-500 dark:text-stone-400">/ 人均實質 GDP</span>
          </div>
          <div class="space-y-1 text-xs text-slate-700 dark:text-stone-300 pt-1 border-t border-stone-200/70 dark:border-stone-800/70">
            <div class="flex justify-between gap-2">
              <span class="text-slate-500 dark:text-stone-400">日均低於 $2（極端貧窮）</span>
              <span class="font-semibold">{{ item.extremePovertyLabel }}</span>
            </div>
            <div class="flex justify-between gap-2">
              <span class="text-slate-500 dark:text-stone-400">5 歲以下死亡率（每千人）</span>
              <span class="font-semibold">{{ item.underFiveMortalityPer1000 }} 人</span>
            </div>
            <div class="flex justify-between gap-2">
              <span class="text-slate-500 dark:text-stone-400">高中適齡就學率</span>
              <span class="font-semibold">{{ item.highSchoolEnrollmentPct }}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Part B: Compound Growth & Rule of 70 SVG Simulator -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">互動實驗：70 法則與百年複利賽跑</h3>
          <p class="text-xs text-slate-600 dark:text-stone-400">
            調整兩國的初始所得與年均成長率，觀察「倍增年數（約 70 ÷ 成長率）」如何決定誰在數十年後勝出。
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <UButton size="xs" variant="soft" color="primary" @click="applyPreset('us-eastasia')">
            美國 2% vs 東亞 7%
          </UButton>
          <UButton size="xs" variant="soft" color="secondary" @click="applyPreset('uk-japan')">
            英國 1.4% vs 日本 2.7%
          </UButton>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <!-- Controls -->
        <div class="lg:col-span-5 space-y-4 min-w-0">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-white dark:bg-stone-900 p-3.5 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-indigo-700 dark:text-indigo-300">甲國（高起點・穩健型）</span>
              <UBadge color="primary" variant="subtle" size="xs">約 {{ doublingA }} 年倍增</UBadge>
            </div>
            <div class="space-y-1">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span class="text-slate-600 dark:text-stone-400">初始人均 GDP</span>
                <span class="font-bold text-slate-900 dark:text-stone-100">{{ formatCurrencyUsd(initialA) }}</span>
              </div>
              <USlider v-model="initialA" :min="500" :max="15000" :step="250" color="primary" @update:model-value="emit('complete')" />
            </div>
            <div class="space-y-1">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span class="text-slate-600 dark:text-stone-400">年均實質成長率</span>
                <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ rateA.toFixed(1) }}% / 年</span>
              </div>
              <USlider v-model="rateA" :min="0.5" :max="8" :step="0.1" color="primary" @update:model-value="emit('complete')" />
            </div>
          </div>

          <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-white dark:bg-stone-900 p-3.5 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-amber-700 dark:text-amber-300">乙國（低起點・追趕型）</span>
              <UBadge color="warning" variant="subtle" size="xs">約 {{ doublingB }} 年倍增</UBadge>
            </div>
            <div class="space-y-1">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span class="text-slate-600 dark:text-stone-400">初始人均 GDP</span>
                <span class="font-bold text-slate-900 dark:text-stone-100">{{ formatCurrencyUsd(initialB) }}</span>
              </div>
              <USlider v-model="initialB" :min="500" :max="15000" :step="250" color="warning" @update:model-value="emit('complete')" />
            </div>
            <div class="space-y-1">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span class="text-slate-600 dark:text-stone-400">年均實質成長率</span>
                <span class="font-bold text-amber-700 dark:text-amber-300">{{ rateB.toFixed(1) }}% / 年</span>
              </div>
              <USlider v-model="rateB" :min="0.5" :max="10" :step="0.1" color="warning" @update:model-value="emit('complete')" />
            </div>
          </div>

          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="text-slate-600 dark:text-stone-400">模擬時間跨度</span>
              <span class="font-bold text-slate-900 dark:text-stone-100">{{ horizonYears }} 年</span>
            </div>
            <USlider v-model="horizonYears" :min="20" :max="120" :step="10" color="neutral" @update:model-value="emit('complete')" />
          </div>
        </div>

        <!-- SVG Chart + KPIs -->
        <div class="lg:col-span-7 space-y-3 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 sm:p-4">
            <svg :viewBox="`0 0 ${svgW} ${svgH}`" class="w-full h-auto max-w-full select-none">
              <!-- Horizontal Grid -->
              <g v-for="i in 4" :key="i">
                <line
                  :x1="padL"
                  :x2="svgW - padR"
                  :y1="padT + (plotH * i) / 4"
                  :y2="padT + (plotH * i) / 4"
                  stroke="var(--econ-svg-grid)"
                  stroke-dasharray="3 3"
                />
                <text
                  :x="padL - 6"
                  :y="padT + (plotH * i) / 4 + 4"
                  text-anchor="end"
                  class="fill-slate-500 dark:fill-stone-400 text-[11px]"
                >
                  ${{ Math.round((maxGdp * (4 - i)) / 4 / 1000) }}k
                </text>
              </g>
              <text :x="padL - 6" :y="padT + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">
                ${{ Math.round(maxGdp / 1000) }}k
              </text>

              <!-- Axes -->
              <line :x1="padL" :x2="padL" :y1="padT" :y2="padT + plotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
              <line :x1="padL" :x2="svgW - padR" :y1="padT + plotH" :y2="padT + plotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />

              <!-- X ticks -->
              <text :x="padL" :y="svgH - 14" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">第 0 年</text>
              <text :x="padL + plotW / 2" :y="svgH - 14" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">
                第 {{ Math.round(horizonYears / 2) }} 年
              </text>
              <text :x="svgW - padR" :y="svgH - 14" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">
                第 {{ horizonYears }} 年
              </text>

              <!-- Curves -->
              <polyline :points="pointsStrA" fill="none" stroke="#4f46e5" stroke-width="3" stroke-linecap="round" />
              <polyline :points="pointsStrB" fill="none" stroke="#d97706" stroke-width="3" stroke-linecap="round" />

              <!-- End dots -->
              <circle :cx="toX(horizonYears)" :cy="toY(endGdpA)" r="4.5" fill="#4f46e5" />
              <circle :cx="toX(horizonYears)" :cy="toY(endGdpB)" r="4.5" fill="#d97706" />

              <!-- Crossover Marker -->
              <g v-if="crossoverPoint">
                <line
                  :x1="crossoverPoint.x"
                  :x2="crossoverPoint.x"
                  :y1="crossoverPoint.y"
                  :y2="padT + plotH"
                  stroke="#059669"
                  stroke-dasharray="4 3"
                  stroke-width="1.5"
                />
                <circle :cx="crossoverPoint.x" :cy="crossoverPoint.y" r="5.5" fill="#059669" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />
                <text
                  :x="Math.min(crossoverPoint.x + 8, svgW - 110)"
                  :y="Math.max(crossoverPoint.y - 10, padT + 14)"
                  class="fill-emerald-700 dark:fill-emerald-300 font-bold text-[11px]"
                >
                  第 {{ crossoverYear }} 年超車！
                </text>
              </g>
            </svg>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3">
              <div class="text-xs text-indigo-700 dark:text-indigo-300 font-semibold">甲國第 {{ horizonYears }} 年所得</div>
              <div class="text-lg font-extrabold text-slate-900 dark:text-stone-100 mt-0.5">{{ formatCurrencyUsd(endGdpA) }}</div>
            </div>
            <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-3">
              <div class="text-xs text-amber-700 dark:text-amber-300 font-semibold">乙國第 {{ horizonYears }} 年所得</div>
              <div class="text-lg font-extrabold text-slate-900 dark:text-stone-100 mt-0.5">{{ formatCurrencyUsd(endGdpB) }}</div>
            </div>
          </div>

          <UAlert
            :color="crossoverYear !== null ? 'success' : 'neutral'"
            variant="subtle"
            :icon="crossoverYear !== null ? 'i-lucide-trending-up' : 'i-lucide-info'"
            :title="
              crossoverYear !== null
                ? `黃金交叉：約在第 ${crossoverYear} 年完成逆轉！`
                : '在此時間跨度內尚未出現排名反轉'
            "
            :description="
              crossoverYear !== null
                ? `雖然起點較低，但較高的複利成長率讓後進國在第 ${crossoverYear} 年追上並超越領先國。這正是戰後日本、台灣、南韓與新加坡上演的成長奇蹟。`
                : '試著調高乙國的年均成長率，或拉長模擬年數，觀察複利如何改寫各國財富排名。'
            "
          />
        </div>
      </div>
    </div>

    <!-- Part C: 13-Country Historical Table -->
    <div class="space-y-3">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">百年跨國成長排行榜（13 個代表經濟體）</h3>
          <p class="text-xs text-slate-600 dark:text-stone-400">點擊上方排序按鈕或點選任一國家，觀察「期初首富」與「百年後排名」的驚人洗牌。</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <UButton size="xs" :variant="sortBy === 'growthRatePct' ? 'solid' : 'outline'" color="primary" @click="setSort('growthRatePct')">
            依年均成長率
          </UButton>
          <UButton size="xs" :variant="sortBy === 'startGdp' ? 'solid' : 'outline'" color="primary" @click="setSort('startGdp')">
            依期初人均 GDP
          </UButton>
          <UButton size="xs" :variant="sortBy === 'endGdp' ? 'solid' : 'outline'" color="primary" @click="setSort('endGdp')">
            依期末人均 GDP
          </UButton>
        </div>
      </div>

      <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
        <table class="w-full text-left text-xs sm:text-sm border-collapse">
          <thead class="bg-stone-100/80 dark:bg-stone-800/80 text-slate-700 dark:text-stone-300">
            <tr>
              <th class="px-3 py-2.5 font-semibold whitespace-nowrap">國家</th>
              <th class="px-3 py-2.5 font-semibold whitespace-nowrap">統計期間</th>
              <th class="px-3 py-2.5 font-semibold whitespace-nowrap text-right">期初人均實質 GDP</th>
              <th class="px-3 py-2.5 font-semibold whitespace-nowrap text-right">期末人均實質 GDP</th>
              <th class="px-3 py-2.5 font-semibold whitespace-nowrap text-right">年均成長率</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-200 dark:divide-stone-800 bg-white dark:bg-stone-900">
            <tr
              v-for="country in sortedCountries"
              :key="country.id"
              class="cursor-pointer transition-colors hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30"
              :class="selectedCountryId === country.id ? 'bg-indigo-50/70 dark:bg-indigo-950/40' : ''"
              @click="selectCountry(country.id)"
            >
              <td class="px-3 py-2 font-semibold text-slate-900 dark:text-stone-100 whitespace-nowrap">
                {{ country.nameZh }}
                <span class="text-xs font-normal text-slate-500 dark:text-stone-400">({{ country.nameEn }})</span>
              </td>
              <td class="px-3 py-2 text-slate-600 dark:text-stone-400 whitespace-nowrap">{{ country.period }}</td>
              <td class="px-3 py-2 text-right font-mono text-slate-700 dark:text-stone-300 whitespace-nowrap">{{ formatCurrencyUsd(country.startGdp) }}</td>
              <td class="px-3 py-2 text-right font-mono font-semibold text-slate-900 dark:text-stone-100 whitespace-nowrap">{{ formatCurrencyUsd(country.endGdp) }}</td>
              <td class="px-3 py-2 text-right whitespace-nowrap">
                <UBadge
                  :color="country.growthRatePct >= 2.1 ? 'success' : country.growthRatePct >= 1.5 ? 'primary' : 'warning'"
                  variant="subtle"
                  size="xs"
                >
                  {{ country.growthRatePct.toFixed(2) }}%
                </UBadge>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="selectedCountry.highlight" class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-3.5 text-xs sm:text-sm text-indigo-950 dark:text-indigo-100">
        <span class="font-bold">{{ selectedCountry.nameZh }}焦點解讀：</span>{{ selectedCountry.highlight }}
      </div>
    </div>

    <!-- Part D: Rockefeller Thought Experiment -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
      <div class="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-stone-100">
        <UIcon name="i-lucide-sparkles" class="w-4 h-4 text-amber-600 dark:text-amber-400" />
        <span>思辨小實驗：你比史上最富有的石油大亨更富有嗎？</span>
      </div>
      <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
        石油大亨洛克斐勒（John D. Rockefeller，1839–1937）的財富換算至今高達 <strong>2,000 億美元</strong>。但他一輩子沒有冷氣、抗生素、網路、智慧型手機，大半生也沒有飛機與電話。如果有人給你 2,000 億美元，條件是餘生必須放棄所有現代科技與醫療，你願意交換嗎？
      </p>
      <div class="flex flex-wrap gap-2">
        <UButton
          size="xs"
          :variant="rockefellerChoice === 'keep-modern' ? 'solid' : 'outline'"
          color="primary"
          @click="pickRockefeller('keep-modern')"
        >
          不願意，我要保留現代生活！
        </UButton>
        <UButton
          size="xs"
          :variant="rockefellerChoice === 'take-200b' ? 'solid' : 'outline'"
          color="secondary"
          @click="pickRockefeller('take-200b')"
        >
          願意，給我 2,000 億美元！
        </UButton>
      </div>
      <UAlert
        v-if="rockefellerChoice"
        color="primary"
        variant="subtle"
        icon="i-lucide-lightbulb"
        title="經濟學家的啟示：實質成長其實被低估了"
        description="標準物價指數在比較跨時代購買力時，往往難以充分反映「全新商品（如抗生素、網際網路）」帶來的巨大福利躍升，因此通膨率可能被高估、而長期的實質經濟成長率則被低估。從生活品質來看，現代普通人某種程度上比百年前的首富還要富有！"
      />
    </div>
  </section>
</template>
