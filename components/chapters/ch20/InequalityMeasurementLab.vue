<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  HISTORICAL_QUINTILES,
  US_INCOME_CUTOFFS_2011,
  US_MEDIAN_FAMILY_INCOME_2011,
  US_POVERTY_LINE_FAMILY_OF_4_2011,
  WORLD_INEQUALITY_25,
  classifyFamilyIncome,
  formatUSD,
  getQuintileMetrics
} from '~/utils/ch20Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const familyIncome = ref(61000)
const selectedYearIndex = ref(HISTORICAL_QUINTILES.length - 1)
const worldFilter = ref<'all' | 'advanced' | 'developing'>('all')

const onInteract = () => {
  emit('complete')
}

const resetDefaults = () => {
  familyIncome.value = 61000
  selectedYearIndex.value = HISTORICAL_QUINTILES.length - 1
  worldFilter.value = 'all'
  emit('complete')
}

const incomeCheck = computed(() => classifyFamilyIncome(familyIncome.value))

const selectedYear = computed(() => HISTORICAL_QUINTILES[selectedYearIndex.value]?.year ?? 2011)
const yearMetrics = computed(() => getQuintileMetrics(selectedYear.value))

const quintileBars = computed(() => {
  const rec = yearMetrics.value.record
  return [
    { id: 'bottom', label: '後 20%', share: rec.bottom, color: '#f43f5e' },
    { id: 'second', label: '次低 20%', share: rec.second, color: '#fb923c' },
    { id: 'middle', label: '中間 20%', share: rec.middle, color: '#f59e0b' },
    { id: 'fourth', label: '次高 20%', share: rec.fourth, color: '#6366f1' },
    { id: 'top', label: '前 20%', share: rec.top, color: '#4338ca' }
  ]
})

const filteredWorld = computed(() => {
  if (worldFilter.value === 'all') return WORLD_INEQUALITY_25
  return WORLD_INEQUALITY_25.filter((c) => c.group === worldFilter.value)
})

const highlightCountries = computed(() => {
  const list = filteredWorld.value
  const mostEqual = list[0]
  const leastEqual = list[list.length - 1]
  return { mostEqual, leastEqual }
})
</script>

<template>
  <section id="sec-measurement" class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <UBadge color="primary" variant="subtle" size="sm" class="mb-1.5">
          核心概念 · 所得不均的量測
        </UBadge>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          一、誰拿走了經濟大餅？五等分位與全球貧富差距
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

    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 邱吉爾的經濟制度觀察
      </div>
      英國前首相邱吉爾曾說：「資本主義與生俱來的缺點，是財富分配不均；社會主義與生俱來的美德，則是貧窮分配均勻。」市場機制確實能透過價格與誘因把經濟大餅做大，但大餅不會自動平分。在討論政府該不該介入重分配之前，我們必須先像經濟學家一樣問一個實證問題：<strong>現在的貧富差距到底有多大？過去數十年是擴大還是縮小？</strong>
    </div>

    <!-- Part A: Family Income Lookup & Historical Quintiles -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-5 min-w-0 space-y-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
        <div class="space-y-1">
          <div class="text-sm font-bold text-slate-800 dark:text-stone-200 flex items-center gap-1.5">
            <UIcon name="i-lucide-sliders-horizontal" class="text-indigo-600 dark:text-indigo-400" />
            家庭年所得落點定位器
          </div>
          <p class="text-xs text-slate-600 dark:text-stone-400">
            想像把所有家庭依年所得由低到高排成一列，再等分成五組（每組佔 20% 家庭）。拖曳滑桿看看某個家庭年所得會落在哪個區間：
          </p>
        </div>

        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-medium text-slate-700 dark:text-stone-300">模擬家庭年所得（美元）</span>
            <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300 text-base">{{ formatUSD(familyIncome) }}</span>
          </div>
          <USlider
            v-model="familyIncome"
            :min="5000"
            :max="250000"
            :step="1000"
            color="primary"
            @update:model-value="onInteract"
          />
          <div class="flex flex-wrap gap-2 pt-1">
            <UButton size="xs" variant="soft" color="error" @click="familyIncome = 20000; onInteract()">
              低所得 $20k
            </UButton>
            <UButton size="xs" variant="soft" color="neutral" @click="familyIncome = 61000; onInteract()">
              中位數 $61k
            </UButton>
            <UButton size="xs" variant="soft" color="primary" @click="familyIncome = 130000; onInteract()">
              前 20% $130k
            </UButton>
            <UButton size="xs" variant="soft" color="secondary" @click="familyIncome = 220000; onInteract()">
              前 5% $220k
            </UButton>
          </div>
        </div>

        <div class="rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3.5 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs text-slate-500 dark:text-stone-400">所屬分位</span>
            <UBadge
              :color="incomeCheck.isTop5Percent ? 'secondary' : incomeCheck.belowPovertyLine4 ? 'error' : 'primary'"
              variant="soft"
            >
              {{ incomeCheck.quintile.labelZh }}
            </UBadge>
          </div>
          <div class="text-xs text-slate-600 dark:text-stone-400 flex flex-wrap justify-between gap-2">
            <span>區間範圍：{{ incomeCheck.quintile.rangeText }}</span>
            <span>為中位數（{{ formatUSD(US_MEDIAN_FAMILY_INCOME_2011) }}）的 <strong>{{ incomeCheck.ratioToMedian }} 倍</strong></span>
          </div>
          <div v-if="incomeCheck.isTop5Percent" class="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/35 rounded-lg px-2.5 py-1.5">
            此所得已達<strong>最富前 5%（$205,200 以上）</strong>門檻。
          </div>
          <div v-else-if="incomeCheck.belowPovertyLine4" class="text-xs text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/35 rounded-lg px-2.5 py-1.5">
            低於四口之家官方貧窮線（{{ formatUSD(US_POVERTY_LINE_FAMILY_OF_4_2011) }}）。
          </div>
        </div>

        <div class="w-full overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse">
            <thead>
              <tr class="border-b border-stone-200 dark:border-stone-800 text-slate-500 dark:text-stone-400">
                <th class="py-1.5 pr-2 font-semibold">組別</th>
                <th class="py-1.5 text-right font-semibold">年所得區間</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="q in US_INCOME_CUTOFFS_2011"
                :key="q.id"
                class="border-b border-stone-100 dark:border-stone-800/80"
                :class="incomeCheck.quintile.id === q.id ? 'bg-indigo-50/70 dark:bg-indigo-950/40 font-semibold text-indigo-900 dark:text-indigo-200' : 'text-slate-700 dark:text-stone-300'"
              >
                <td class="py-1.5 pr-2">{{ q.labelZh }}</td>
                <td class="py-1.5 text-right font-mono">{{ q.rangeText }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Historical Quintile Shares SVG -->
      <div class="lg:col-span-7 min-w-0 space-y-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <div class="text-sm font-bold text-slate-800 dark:text-stone-200">
              歷史所得分配演變（1935–2011 年）
            </div>
            <p class="text-xs text-slate-600 dark:text-stone-400">
              拖曳年份滑桿觀察各五等分位佔全國稅前總所得的百分比變化
            </p>
          </div>
          <UBadge color="primary" variant="solid" size="md">
            {{ selectedYear }} 年
          </UBadge>
        </div>

        <div class="space-y-1.5">
          <USlider
            v-model="selectedYearIndex"
            :min="0"
            :max="HISTORICAL_QUINTILES.length - 1"
            :step="1"
            color="primary"
            @update:model-value="onInteract"
          />
          <div class="flex justify-between text-[11px] font-mono text-slate-500 dark:text-stone-400">
            <span>1935</span>
            <span>1970（最均等）</span>
            <span>1990</span>
            <span>2011</span>
          </div>
        </div>

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 sm:p-4">
          <svg viewBox="0 0 460 220" class="w-full h-auto max-w-full select-none" role="img" aria-label="各五等分位所得份額長條圖">
            <!-- Horizontal grid lines -->
            <g v-for="tick in [0, 10, 20, 30, 40, 50]" :key="tick">
              <line
                x1="46"
                :y1="185 - tick * 3.1"
                x2="440"
                :y2="185 - tick * 3.1"
                stroke="var(--econ-svg-grid)"
                stroke-dasharray="3,3"
              />
              <text x="40" :y="189 - tick * 3.1" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">
                {{ tick }}%
              </text>
            </g>

            <!-- Bars -->
            <g v-for="(bar, idx) in quintileBars" :key="bar.id">
              <rect
                :x="62 + idx * 74"
                :y="185 - bar.share * 3.1"
                width="48"
                :height="bar.share * 3.1"
                rx="6"
                :fill="bar.color"
              />
              <text
                :x="86 + idx * 74"
                :y="179 - bar.share * 3.1"
                text-anchor="middle"
                class="fill-slate-800 dark:fill-stone-200 text-[12px] font-bold font-mono"
              >
                {{ bar.share.toFixed(1) }}%
              </text>
              <text
                :x="86 + idx * 74"
                y="204"
                text-anchor="middle"
                class="fill-slate-700 dark:fill-stone-200 text-[11px] font-medium"
              >
                {{ bar.label }}
              </text>
            </g>
          </svg>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">前 20% ÷ 後 20% 倍數</div>
            <div class="text-lg font-bold font-mono text-indigo-700 dark:text-indigo-300 mt-0.5">
              {{ yearMetrics.topToBottomRatio }} 倍
            </div>
          </div>
          <div class="rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">最富前 5% 佔比</div>
            <div class="text-lg font-bold font-mono text-amber-700 dark:text-amber-300 mt-0.5">
              {{ yearMetrics.record.top5.toFixed(1) }}%
            </div>
          </div>
          <div class="rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">最窮後 40% 合計</div>
            <div class="text-lg font-bold font-mono text-rose-700 dark:text-rose-300 mt-0.5">
              {{ yearMetrics.bottom40Share.toFixed(1) }}%
            </div>
          </div>
        </div>

        <UAlert
          color="primary"
          variant="subtle"
          icon="i-lucide-trending-up"
          title="趨勢反轉關鍵：1970 年的分水嶺"
          :description="
            selectedYear <= 1970
              ? '1935 至 1970 年間，所得分配逐步趨於平均：後 20% 份額從 4.1% 升至 5.5%，前 20% 則從 51.7% 降至 40.9%。'
              : '1970 年後趨勢反轉：國際貿易增加與技能偏向型科技進步，降低了對非技術勞工的需求並推升技術勞工薪資，使 2011 年前 5% 所得（21.3%）已超越最窮 40% 的總和（13.1%）。'
          "
        />
      </div>
    </div>

    <!-- Part B: World Inequality 25 Countries -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
            全球 25 個人口大國的所得不均比較（前 20% ÷ 後 20%）
          </h3>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
            倍數越低代表分配越平均，倍數越高代表貧富差距越懸殊
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <UButton
            size="xs"
            :variant="worldFilter === 'all' ? 'solid' : 'soft'"
            color="primary"
            @click="worldFilter = 'all'; onInteract()"
          >
            全部 25 國
          </UButton>
          <UButton
            size="xs"
            :variant="worldFilter === 'advanced' ? 'solid' : 'soft'"
            color="primary"
            @click="worldFilter = 'advanced'; onInteract()"
          >
            已開發經濟體
          </UButton>
          <UButton
            size="xs"
            :variant="worldFilter === 'developing' ? 'solid' : 'soft'"
            color="secondary"
            @click="worldFilter = 'developing'; onInteract()"
          >
            開發中經濟體
          </UButton>
        </div>
      </div>

      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 sm:p-4">
        <div class="space-y-2">
          <div
            v-for="country in filteredWorld"
            :key="country.id"
            class="grid grid-cols-12 items-center gap-2 text-xs"
          >
            <div class="col-span-4 sm:col-span-3 truncate font-medium text-slate-700 dark:text-stone-300">
              {{ country.nameZh }}
              <span class="hidden sm:inline text-slate-400 dark:text-stone-500">({{ country.nameEn }})</span>
            </div>
            <div class="col-span-6 sm:col-span-7 bg-stone-100 dark:bg-stone-800 rounded-full h-3.5 overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-300"
                :class="
                  country.id === 'usa'
                    ? 'bg-indigo-600'
                    : country.ratio >= 14
                      ? 'bg-rose-500'
                      : country.group === 'advanced'
                        ? 'bg-emerald-500'
                        : 'bg-amber-500'
                "
                :style="{ width: `${Math.min(100, (country.ratio / 21) * 100)}%` }"
              />
            </div>
            <div class="col-span-2 text-right font-mono font-bold text-slate-800 dark:text-stone-200">
              {{ country.ratio.toFixed(1) }}×
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-stone-300">
        <div class="rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
          <span class="font-bold text-emerald-700 dark:text-emerald-300">目前篩選最均等：</span>
          {{ highlightCountries.mostEqual?.nameZh }}（{{ highlightCountries.mostEqual?.ratio }} 倍）；
          <span class="font-bold text-rose-700 dark:text-rose-300">差距最大：</span>
          {{ highlightCountries.leastEqual?.nameZh }}（{{ highlightCountries.leastEqual?.ratio }} 倍）。
          美國（8.5 倍）比多數已開發國家（如日本、德國）不均，但比巴西、南非等開發中國家平均。
        </div>
        <div class="rounded-xl bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 p-3">
          <span class="font-bold text-amber-900 dark:text-amber-200">跨國比較提醒：</span>
          各國統計口徑並不完全一致——有的國家調查「個人所得」、有的調查「家庭所得」，也有國家以「消費支出」計算。因此跨國差異可能部分反映統計方式不同，而不全是真實經濟差距。
        </div>
      </div>
    </div>
  </section>
</template>
