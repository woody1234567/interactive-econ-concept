<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  calcLaborForceMetrics,
  US_2012_BASELINE,
  ECTENIA_EXAMPLE,
  DEMOGRAPHIC_STATS_2012,
  GENDER_LFPR_HISTORY,
  formatPct
} from '~/utils/ch28Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const employed = ref(US_2012_BASELINE.employed)
const unemployed = ref(US_2012_BASELINE.unemployed)
const notInLaborForce = ref(US_2012_BASELINE.notInLaborForce)
const unitLabel = ref('百萬人')
const activeDemographicTab = ref('prime')

const demographicTabs = [
  { label: '青壯年（25–54 歲）', value: 'prime' },
  { label: '青少年（16–19 歲）', value: 'teen' }
]

const metrics = computed(() =>
  calcLaborForceMetrics({
    employed: employed.value,
    unemployed: unemployed.value,
    notInLaborForce: notInLaborForce.value
  })
)

const filteredDemographics = computed(() =>
  DEMOGRAPHIC_STATS_2012.filter(item => item.category === activeDemographicTab.value)
)

const onInteract = () => {
  emit('complete')
}

const applyPreset = (preset: 'us2012' | 'ectenia' | 'recession') => {
  if (preset === 'us2012') {
    employed.value = US_2012_BASELINE.employed
    unemployed.value = US_2012_BASELINE.unemployed
    notInLaborForce.value = US_2012_BASELINE.notInLaborForce
    unitLabel.value = '百萬人'
  } else if (preset === 'ectenia') {
    employed.value = ECTENIA_EXAMPLE.employed
    unemployed.value = ECTENIA_EXAMPLE.unemployed
    notInLaborForce.value = ECTENIA_EXAMPLE.notInLaborForce
    unitLabel.value = '人'
  } else {
    employed.value = 136
    unemployed.value = 19
    notInLaborForce.value = 88.3
    unitLabel.value = '百萬人'
  }
  emit('complete')
}

const resetDefaults = () => {
  applyPreset('us2012')
}

// SVG stacked bar dimensions (adult population breakdown)
const barX = 48
const barY = 18
const barW = 148
const barH = 220

const empH = computed(() => (metrics.value.employedShare / 100) * barH)
const unempH = computed(() => (metrics.value.unemployedShare / 100) * barH)
const nilfH = computed(() => (metrics.value.notInLaborForceShare / 100) * barH)

// Gender LFPR trend SVG (1950–2012)
const chartW = 420
const chartH = 220
const padL = 44
const padR = 18
const padT = 18
const padB = 34
const plotW = chartW - padL - padR
const plotH = chartH - padT - padB

const xYear = (year: number) => padL + ((year - 1950) / (2012 - 1950)) * plotW
const yPct = (pct: number) => padT + ((100 - pct) / 100) * plotH

const menPath = computed(() =>
  GENDER_LFPR_HISTORY.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xYear(p.year).toFixed(1)} ${yPct(p.men).toFixed(1)}`).join(' ')
)
const womenPath = computed(() =>
  GENDER_LFPR_HISTORY.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xYear(p.year).toFixed(1)} ${yPct(p.women).toFixed(1)}`).join(' ')
)
</script>

<template>
  <section
    id="sec-labor-force"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">
            核心衡量 · 成人人口三分法
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          勞動力分類、失業率計算與性別趨勢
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

    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 每月一次的家庭訪查
      </div>
      想像政府統計人員每個月敲開 60,000 個家庭的大門，把每位 16 歲以上的成年人分進三個抽屜：有工作的人是<strong>就業者（Employed）</strong>、沒工作但過去四週積極求職或等待復職的是<strong>失業者（Unemployed）</strong>，而全職學生、家管與退休族則屬於<strong>非勞動力（Not in the Labor Force）</strong>。只有前兩者相加，才構成真正投入職場的<strong>勞動力（Labor Force）</strong>。
    </div>

    <!-- Preset buttons -->
    <div class="mt-4 flex flex-wrap gap-2">
      <UButton size="xs" variant="soft" color="primary" @click="applyPreset('us2012')">
        基準情境（2012 美國數據）
      </UButton>
      <UButton size="xs" variant="soft" color="secondary" @click="applyPreset('ectenia')">
        虛擬小國（100 人練習）
      </UButton>
      <UButton size="xs" variant="soft" color="error" @click="applyPreset('recession')">
        景氣衰退模擬（失業上升）
      </UButton>
    </div>

    <!-- Split Lab -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
      <!-- Controls & KPIs -->
      <div class="lg:col-span-7 min-w-0 space-y-4">
        <div class="space-y-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-stone-300 mb-1.5">
              <span class="flex items-center gap-1.5">
                <span class="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />
                就業者（Employed）
              </span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ employed.toFixed(1) }} {{ unitLabel }}</span>
            </div>
            <USlider
              v-model="employed"
              :min="0"
              :max="unitLabel === '人' ? 100 : 200"
              :step="unitLabel === '人' ? 1 : 0.5"
              color="success"
              @update:model-value="onInteract"
            />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-stone-300 mb-1.5">
              <span class="flex items-center gap-1.5">
                <span class="inline-block h-2.5 w-2.5 rounded-full bg-rose-500" />
                失業者（Unemployed）
              </span>
              <span class="font-bold text-rose-700 dark:text-rose-300">{{ unemployed.toFixed(1) }} {{ unitLabel }}</span>
            </div>
            <USlider
              v-model="unemployed"
              :min="0"
              :max="unitLabel === '人' ? 50 : 40"
              :step="unitLabel === '人' ? 1 : 0.5"
              color="error"
              @update:model-value="onInteract"
            />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-stone-300 mb-1.5">
              <span class="flex items-center gap-1.5">
                <span class="inline-block h-2.5 w-2.5 rounded-full bg-indigo-400" />
                非勞動力（Not in Labor Force）
              </span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ notInLaborForce.toFixed(1) }} {{ unitLabel }}</span>
            </div>
            <USlider
              v-model="notInLaborForce"
              :min="0"
              :max="unitLabel === '人' ? 80 : 140"
              :step="unitLabel === '人' ? 1 : 0.5"
              color="primary"
              @update:model-value="onInteract"
            />
          </div>
        </div>

        <!-- KPI Summary Grid -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">成人總人口（Adult Pop.）</div>
            <div class="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
              {{ metrics.adultPopulation.toFixed(1) }} <span class="text-xs font-normal text-slate-500 dark:text-stone-400">{{ unitLabel }}</span>
            </div>
          </div>
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3">
            <div class="text-xs text-indigo-700 dark:text-indigo-300">勞動力（Labor Force）</div>
            <div class="mt-1 text-lg sm:text-xl font-bold text-indigo-900 dark:text-indigo-200">
              {{ metrics.laborForce.toFixed(1) }} <span class="text-xs font-normal text-indigo-600 dark:text-indigo-400">{{ unitLabel }}</span>
            </div>
          </div>
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-3">
            <div class="text-xs text-rose-700 dark:text-rose-300">失業率（Unemployment Rate）</div>
            <div class="mt-1 text-lg sm:text-xl font-bold text-rose-800 dark:text-rose-300">
              {{ formatPct(metrics.unemploymentRate) }}
            </div>
            <div class="text-[11px] text-rose-600/90 dark:text-rose-400 mt-0.5">失業者 ÷ 勞動力 × 100%</div>
          </div>
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-3">
            <div class="text-xs text-emerald-700 dark:text-emerald-300">勞動參與率（LFPR）</div>
            <div class="mt-1 text-lg sm:text-xl font-bold text-emerald-800 dark:text-emerald-300">
              {{ formatPct(metrics.laborForceParticipationRate) }}
            </div>
            <div class="text-[11px] text-emerald-600/90 dark:text-emerald-400 mt-0.5">勞動力 ÷ 成人人口 × 100%</div>
          </div>
        </div>
      </div>

      <!-- Stacked Population Breakdown SVG -->
      <div class="lg:col-span-5 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="text-xs font-semibold text-slate-600 dark:text-stone-400 mb-2 text-center">成人人口結構堆疊圖</div>
        <svg viewBox="0 0 340 256" class="w-full h-auto max-w-[320px] mx-auto select-none">
          <!-- Stacked bars -->
          <rect
            :x="barX"
            :y="barY"
            :width="barW"
            :height="Math.max(0, empH)"
            fill="#10b981"
            fill-opacity="0.78"
            stroke="#047857"
            stroke-width="1"
          />
          <rect
            :x="barX"
            :y="barY + empH"
            :width="barW"
            :height="Math.max(0, unempH)"
            fill="#f43f5e"
            fill-opacity="0.82"
            stroke="#be123c"
            stroke-width="1"
          />
          <rect
            :x="barX"
            :y="barY + empH + unempH"
            :width="barW"
            :height="Math.max(0, nilfH)"
            fill="#818cf8"
            fill-opacity="0.65"
            stroke="#4338ca"
            stroke-width="1"
          />

          <!-- Inside bar labels -->
          <text
            v-if="empH > 26"
            :x="barX + barW / 2"
            :y="barY + empH / 2 + 4"
            text-anchor="middle"
            class="fill-white font-semibold"
            font-size="11"
          >
            就業者 {{ metrics.employedShare.toFixed(1) }}%
          </text>
          <text
            v-if="unempH > 16"
            :x="barX + barW / 2"
            :y="barY + empH + unempH / 2 + 4"
            text-anchor="middle"
            class="fill-white font-semibold"
            font-size="10.5"
          >
            失業者 {{ metrics.unemployedShare.toFixed(1) }}%
          </text>
          <text
            v-if="nilfH > 26"
            :x="barX + barW / 2"
            :y="barY + empH + unempH + nilfH / 2 + 4"
            text-anchor="middle"
            class="fill-slate-900 dark:fill-stone-100 font-semibold"
            font-size="11"
          >
            非勞動力 {{ metrics.notInLaborForceShare.toFixed(1) }}%
          </text>

          <!-- Right bracket for Labor Force -->
          <line :x1="barX + barW + 10" :y1="barY" :x2="barX + barW + 18" :y2="barY" stroke="#3730a3" stroke-width="1.5" />
          <line
            :x1="barX + barW + 18"
            :y1="barY"
            :x2="barX + barW + 18"
            :y2="barY + empH + unempH"
            stroke="#3730a3"
            stroke-width="1.5"
          />
          <line
            :x1="barX + barW + 10"
            :y1="barY + empH + unempH"
            :x2="barX + barW + 18"
            :y2="barY + empH + unempH"
            stroke="#3730a3"
            stroke-width="1.5"
          />
          <text :x="barX + barW + 25" :y="barY + (empH + unempH) / 2 - 4" class="fill-indigo-900 dark:fill-indigo-200 font-bold" font-size="11.5">
            勞動力
          </text>
          <text :x="barX + barW + 25" :y="barY + (empH + unempH) / 2 + 12" class="fill-indigo-700 dark:fill-indigo-300" font-size="11">
            {{ metrics.laborForce.toFixed(1) }} {{ unitLabel }}
          </text>

          <!-- Left bracket for Adult Population -->
          <line :x1="barX - 10" :y1="barY" :x2="barX - 18" :y2="barY" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <line :x1="barX - 18" :y1="barY" :x2="barX - 18" :y2="barY + barH" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <line :x1="barX - 10" :y1="barY + barH" :x2="barX - 18" :y2="barY + barH" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <text
            :x="barX - 24"
            :y="barY + barH / 2"
            text-anchor="middle"
            class="fill-slate-700 dark:fill-stone-200 font-semibold"
            font-size="11"
            :transform="`rotate(-90 ${barX - 24} ${barY + barH / 2})`"
          >
            成人人口 {{ metrics.adultPopulation.toFixed(1) }} {{ unitLabel }}
          </text>
        </svg>
      </div>
    </div>

    <!-- Demographic breakdown & Gender LFPR trend -->
    <div class="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200">不同族群的勞動市場差異</h3>
          <UTabs
            v-model="activeDemographicTab"
            :items="demographicTabs"
            size="xs"
            @update:model-value="onInteract"
          />
        </div>
        <div class="w-full overflow-x-auto">
          <table class="w-full text-xs sm:text-sm border-collapse min-w-[280px]">
            <thead>
              <tr class="border-b border-stone-200 dark:border-stone-800 text-left text-slate-500 dark:text-stone-400">
                <th class="py-2 pr-3 font-medium">族群</th>
                <th class="py-2 px-2 font-medium text-right">失業率</th>
                <th class="py-2 pl-2 font-medium text-right">勞動參與率</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in filteredDemographics"
                :key="row.group"
                class="border-b border-stone-100 dark:border-stone-800/80 last:border-b-0"
              >
                <td class="py-2.5 pr-3 text-slate-700 dark:text-stone-300 font-medium">{{ row.group }}</td>
                <td class="py-2.5 px-2 text-right font-semibold text-rose-700 dark:text-rose-300">{{ formatPct(row.unemploymentRate) }}</td>
                <td class="py-2.5 pl-2 text-right font-semibold text-indigo-700 dark:text-indigo-300">{{ formatPct(row.lfpr) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="mt-2.5 text-xs leading-relaxed text-slate-500 dark:text-stone-400">
          重點觀察：青少年勞參率遠低於成人，但一旦進入職場，失業率卻高出許多；同為青壯年，男女勞參率不同，但失業率相近。
        </p>
      </div>

      <!-- Gender LFPR 60-year trend -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
        <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200 mb-1">1950 年以來男女勞動參與率的長期變化</h3>
        <p class="text-xs text-slate-500 dark:text-stone-400 mb-2">女性大幅投入職場（33% → 58%），男性則緩步下降（87% → 70%）。</p>
        <svg :viewBox="`0 0 ${chartW} ${chartH}`" class="w-full h-auto max-w-full select-none">
          <!-- Horizontal gridlines -->
          <g v-for="tick in [0, 20, 40, 60, 80, 100]" :key="tick">
            <line
              :x1="padL"
              :y1="yPct(tick)"
              :x2="chartW - padR"
              :y2="yPct(tick)"
              stroke="var(--econ-svg-grid)"
              stroke-width="1"
            />
            <text
              :x="padL - 8"
              :y="yPct(tick) + 4"
              text-anchor="end"
              class="fill-slate-500 dark:fill-stone-400"
              font-size="10.5"
            >
              {{ tick }}%
            </text>
          </g>

          <!-- Axes -->
          <line :x1="padL" :y1="padT" :x2="padL" :y2="chartH - padB" stroke="var(--econ-svg-muted)" stroke-width="1.2" />
          <line :x1="padL" :y1="chartH - padB" :x2="chartW - padR" :y2="chartH - padB" stroke="var(--econ-svg-muted)" stroke-width="1.2" />

          <!-- X labels -->
          <g v-for="yr in [1950, 1965, 1980, 1995, 2012]" :key="yr">
            <text
              :x="xYear(yr)"
              :y="chartH - padB + 16"
              text-anchor="middle"
              class="fill-slate-500 dark:fill-stone-400"
              font-size="10.5"
            >
              {{ yr }}
            </text>
          </g>

          <!-- Lines -->
          <path :d="menPath" fill="none" stroke="#4f46e5" stroke-width="2.5" stroke-linecap="round" />
          <path :d="womenPath" fill="none" stroke="#059669" stroke-width="2.5" stroke-linecap="round" />

          <!-- End labels -->
          <text :x="xYear(2012) - 4" :y="yPct(70) - 8" text-anchor="end" class="fill-indigo-700 dark:fill-indigo-300 font-bold" font-size="11">
            男性 70%
          </text>
          <text :x="xYear(2012) - 4" :y="yPct(58) + 16" text-anchor="end" class="fill-emerald-700 dark:fill-emerald-300 font-bold" font-size="11">
            女性 58%
          </text>
          <text :x="xYear(1950) + 4" :y="yPct(87) - 6" text-anchor="start" class="fill-indigo-600 dark:fill-indigo-400" font-size="10.5">
            87%
          </text>
          <text :x="xYear(1950) + 4" :y="yPct(33) + 14" text-anchor="start" class="fill-emerald-600 dark:fill-emerald-400" font-size="10.5">
            33%
          </text>
        </svg>
        <div class="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-stone-400">
          <div class="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-100 dark:border-emerald-900/60 p-2">
            <strong class="text-emerald-800 dark:text-emerald-300">女性上升：</strong>家電省時、避孕技術普及與社會觀念轉變。
          </div>
          <div class="rounded-lg bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 p-2">
            <strong class="text-indigo-800 dark:text-indigo-300">男性下降：</strong>就學時間延長、提早退休、更多父親留家育兒。
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
