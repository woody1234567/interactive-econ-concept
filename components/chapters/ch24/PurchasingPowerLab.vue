<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  HOLLYWOOD_BOX_OFFICE,
  computeColaIndexation,
  computeWorkMinutesForGood,
  convertDollarsAcrossTime,
  formatCh24Currency
} from '~/utils/ch24Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

interface HistoricalPreset {
  id: string
  label: string
  pastYear: number
  currentYear: number
  pastAmount: number
  pastCpi: number
  currentCpi: number
  benchmarkLabel: string
  benchmarkAmount: number
  story: string
}

const presets: HistoricalPreset[] = [
  {
    id: 'babe-ruth',
    label: 'Babe Ruth 年薪 (1931)',
    pastYear: 1931,
    currentYear: 2012,
    pastAmount: 80000,
    pastCpi: 15.2,
    currentCpi: 229.5,
    benchmarkLabel: '2012 洋基中位數年薪',
    benchmarkAmount: 1900000,
    story: '換算後 Babe Ruth 的實質年薪約 121 萬美元，雖屬高薪，但比 2012 年洋基球員中位數還低三分之一，更僅約 Alex Rodriguez（3,000 萬美元）的 4%。'
  },
  {
    id: 'hoover',
    label: 'Hoover 總統年薪 (1931)',
    pastYear: 1931,
    currentYear: 2012,
    pastAmount: 75000,
    pastCpi: 15.2,
    currentCpi: 229.5,
    benchmarkLabel: '2012 Obama 總統年薪',
    benchmarkAmount: 400000,
    story: '換算成 2012 年幣值，Hoover 總統的實質年薪高達約 113 萬美元，遠高於 2012 年 Obama 總統的 40 萬美元！看來 Hoover 的待遇其實非常優渥。'
  },
  {
    id: 'ford',
    label: 'Henry Ford 日薪 (1914)',
    pastYear: 1914,
    currentYear: 2012,
    pastAmount: 5,
    pastCpi: 10,
    currentCpi: 230,
    benchmarkLabel: '2012 等值日薪基準',
    benchmarkAmount: 115,
    story: '1914 年福特汽車震驚全美的「日薪 5 美元」，乘上物價倍數 23 倍後，相當於 2012 年的日薪 115 美元。'
  }
]

const activePresetId = ref<string>('babe-ruth')
const pastAmount = ref<number>(80000)
const pastCpi = ref<number>(15.2)
const currentCpi = ref<number>(229.5)

// Hollywood Box Office toggle
const boxOfficeMode = ref<'real' | 'nominal'>('real')

// COLA Indexation simulator
const colaInflationPct = ref<number>(6)
const colaIndexationShare = ref<number>(100)
const baseSalary = 50000

const markInteracted = () => {
  emit('complete')
}

const applyPreset = (p: HistoricalPreset) => {
  activePresetId.value = p.id
  pastAmount.value = p.pastAmount
  pastCpi.value = p.pastCpi
  currentCpi.value = p.currentCpi
  markInteracted()
}

const resetDefaults = () => {
  applyPreset(presets[0]!)
  boxOfficeMode.value = 'real'
  colaInflationPct.value = 6
  colaIndexationShare.value = 100
}

const activePreset = computed(() => presets.find((p) => p.id === activePresetId.value))

const conversion = computed(() =>
  convertDollarsAcrossTime(pastAmount.value, pastCpi.value, currentCpi.value)
)

const sortedMovies = computed(() => {
  const list = [...HOLLYWOOD_BOX_OFFICE]
  return boxOfficeMode.value === 'real'
    ? list.sort((a, b) => b.realMillions - a.realMillions)
    : list.sort((a, b) => b.nominalMillions - a.nominalMillions)
})

const maxMovieGross = computed(() =>
  boxOfficeMode.value === 'real' ? 1700 : 850
)

const colaResult = computed(() =>
  computeColaIndexation(baseSalary, colaInflationPct.value, colaIndexationShare.value)
)

const nyt1970Min = computeWorkMinutesForGood(0.15, 3.36)
const nyt2011Min = computeWorkMinutesForGood(2.0, 23.09)
</script>

<template>
  <section id="sec-inflation-correction" class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">通膨校正 · 跨期比較</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">購買力換算 &amp; 指數化</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          四、跨時空購買力換算：從 Babe Ruth、影史票房到 COLA 指數化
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

    <!-- Self-Contained Narrative Story -->
    <div class="mt-4 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 把不同年代的錢放進同一把秤裡量
      </div>
      衡量物價水準的核心目的，是讓我們能把「過去的金額」換算成「今天的購買力」。公式非常直觀：<strong class="text-slate-900 dark:text-stone-100">今日等值金額 = 過去金額 × (今日 CPI ÷ 過去 CPI)</strong>。現在就讓我們回到開場的棒球巨星與總統年薪之謎，並揭開好萊塢影史最賣座電影的真相！
    </div>

    <!-- Part A: Dollar Time Machine -->
    <div class="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-4 min-w-0">
        <div class="flex flex-wrap gap-2">
          <UButton
            v-for="p in presets"
            :key="p.id"
            size="xs"
            :color="activePresetId === p.id ? 'primary' : 'neutral'"
            :variant="activePresetId === p.id ? 'solid' : 'outline'"
            @click="applyPreset(p)"
          >
            {{ p.label }}
          </UButton>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1">過去金額 ($)</label>
            <UInput
              v-model.number="pastAmount"
              type="number"
              :min="1"
              size="sm"
              @update:model-value="activePresetId = ''; markInteracted()"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1">過去年份 CPI</label>
            <UInput
              v-model.number="pastCpi"
              type="number"
              :min="1"
              step="0.1"
              size="sm"
              @update:model-value="activePresetId = ''; markInteracted()"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1">今日年份 CPI</label>
            <UInput
              v-model.number="currentCpi"
              type="number"
              :min="1"
              step="0.1"
              size="sm"
              @update:model-value="activePresetId = ''; markInteracted()"
            />
          </div>
        </div>

        <div class="rounded-xl bg-white dark:bg-stone-900 border border-indigo-200 dark:border-indigo-800/70 p-4 space-y-2">
          <div class="text-xs text-slate-500 dark:text-stone-400">
            換算公式：{{ formatCh24Currency(pastAmount) }} × ({{ currentCpi }} ÷ {{ pastCpi }})
          </div>
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <span class="text-xs font-bold text-slate-700 dark:text-stone-300">折合今日等值購買力：</span>
            <span class="text-2xl font-extrabold text-indigo-700 dark:text-indigo-300">
              {{ formatCh24Currency(conversion.equivalentToday) }}
            </span>
          </div>
          <div class="text-xs text-slate-600 dark:text-stone-400">
            整體物價膨脹為原來的 <strong>{{ conversion.priceMultiplier.toFixed(2) }} 倍</strong>（累積通膨 {{ conversion.cumulativeInflationPct >= 0 ? '+' : '' }}{{ conversion.cumulativeInflationPct.toFixed(1) }}%）
          </div>
        </div>

        <p v-if="activePreset" class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 rounded-lg p-3">
          <strong>歷史解讀：</strong>{{ activePreset.story }}
        </p>
      </div>

      <!-- Part B: Hollywood Box Office Nominal vs Real -->
      <div class="lg:col-span-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3 min-w-0">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
              好萊塢影史最賣座電影：名目 vs. 通膨校正
            </h3>
            <p class="text-xs text-slate-500 dark:text-stone-400">
              1939 年電影票僅 25 美分，通膨讓新片在名目票房榜佔盡優勢！
            </p>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <UButton
              size="xs"
              :color="boxOfficeMode === 'nominal' ? 'secondary' : 'neutral'"
              :variant="boxOfficeMode === 'nominal' ? 'solid' : 'outline'"
              @click="boxOfficeMode = 'nominal'; markInteracted()"
            >
              名目票房
            </UButton>
            <UButton
              size="xs"
              :color="boxOfficeMode === 'real' ? 'primary' : 'neutral'"
              :variant="boxOfficeMode === 'real' ? 'solid' : 'outline'"
              @click="boxOfficeMode = 'real'; markInteracted()"
            >
              通膨校正實質票房
            </UButton>
          </div>
        </div>

        <svg
          viewBox="0 0 460 225"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="好萊塢影史票房名目與實質比較橫向長條圖"
        >
          <g v-for="(movie, idx) in sortedMovies" :key="movie.id">
            <text
              x="126"
              :y="28 + idx * 34"
              text-anchor="end"
              class="fill-slate-800 dark:fill-stone-200 text-[11px] font-bold"
            >
              {{ movie.titleZh }} ({{ movie.year }})
            </text>
            <rect
              x="134"
              :y="14 + idx * 34"
              :width="Math.max(10, ((boxOfficeMode === 'real' ? movie.realMillions : movie.nominalMillions) / maxMovieGross) * 245)"
              height="20"
              rx="4"
              :fill="movie.id === 'gone-with-the-wind' ? '#4f46e5' : movie.id === 'avatar' ? '#d97706' : '#94a3b8'"
            />
            <text
              :x="142 + Math.max(10, ((boxOfficeMode === 'real' ? movie.realMillions : movie.nominalMillions) / maxMovieGross) * 245)"
              :y="28 + idx * 34"
              class="fill-slate-700 dark:fill-stone-200 text-[11px] font-bold"
            >
              ${{ boxOfficeMode === 'real' ? movie.realMillions.toLocaleString() : movie.nominalMillions.toLocaleString() }}M
            </text>
          </g>
        </svg>

        <p class="text-[11px] text-slate-600 dark:text-stone-400 leading-relaxed">
          未校正通膨時，<strong>《阿凡達》</strong>（$7.61 億）高居第一、《亂世佳人》甚至排不進前 50；經通膨校正後，<strong>《亂世佳人》</strong>（$16.04 億）奪冠，《阿凡達》則退居第 14 名。
        </p>
      </div>
    </div>

    <!-- Part C: Indexation (COLA) + Work-Time Purchasing Power -->
    <div class="mt-6 pt-6 border-t border-stone-200 dark:border-stone-800 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-7 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3 min-w-0">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
            <UIcon name="i-lucide-shield-check" class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            指數化（Indexation）與生活成本調整（COLA）模擬器
          </h3>
          <UBadge color="success" variant="subtle" size="xs">年薪基準 $50,000</UBadge>
        </div>
        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          當法律或合約規定金額隨物價指數自動調整時，稱為<strong>指數化（Indexation）</strong>，例如工會合約中的<strong>生活成本津貼（Cost-of-Living Allowance, COLA）</strong>、社會安全退休金與聯邦所得稅級距。
        </p>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <div class="flex justify-between text-xs text-slate-700 dark:text-stone-300 mb-1">
              <span>當年通貨膨脹率</span>
              <span class="font-bold text-rose-600 dark:text-rose-400">+{{ colaInflationPct }}%</span>
            </div>
            <USlider
              v-model="colaInflationPct"
              :min="0"
              :max="12"
              :step="1"
              color="error"
              @update:model-value="markInteracted"
            />
          </div>
          <div>
            <div class="flex justify-between text-xs text-slate-700 dark:text-stone-300 mb-1">
              <span>合約 COLA 指數化比例</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ colaIndexationShare }}%</span>
            </div>
            <USlider
              v-model="colaIndexationShare"
              :min="0"
              :max="100"
              :step="25"
              color="success"
              @update:model-value="markInteracted"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs pt-2">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">調整後名目年薪</div>
            <div class="text-sm font-bold text-slate-900 dark:text-stone-100 mt-0.5">
              {{ formatCh24Currency(colaResult.newNominalWage) }}
            </div>
            <div class="text-[11px] text-indigo-600 dark:text-indigo-400">名目 +{{ colaResult.nominalChangePct.toFixed(1) }}%</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">折合原幣值實質薪資</div>
            <div class="text-sm font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
              {{ formatCh24Currency(colaResult.newRealWage) }}
            </div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">實質購買力變化</div>
            <div
              class="text-sm font-extrabold mt-0.5"
              :class="colaResult.realChangePct >= -0.05 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'"
            >
              {{ colaResult.realChangePct >= -0.05 ? '0.0%（完整保值）' : `${colaResult.realChangePct.toFixed(1)}%（縮水）` }}
            </div>
          </div>
        </div>
      </div>

      <div class="lg:col-span-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3 min-w-0">
        <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
          <UIcon name="i-lucide-clock" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          另一種直覺衡量：要工作幾分鐘才買得起？
        </h3>
        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          以《紐約時報》與美國製造業平均時薪為例：1970 年報紙 $0.15、時薪 $3.36；2011 年報紙漲至 $2.00（+1,233%）、時薪漲至 $23.09（+587%）。
        </p>
        <div class="grid grid-cols-2 gap-2 text-xs">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
            <div class="text-slate-500 dark:text-stone-400">1970 年所需工時</div>
            <div class="text-lg font-extrabold text-emerald-700 dark:text-emerald-300 mt-0.5">{{ nyt1970Min.toFixed(2) }} 分鐘</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
            <div class="text-slate-500 dark:text-stone-400">2011 年所需工時</div>
            <div class="text-lg font-extrabold text-rose-600 dark:text-rose-400 mt-0.5">{{ nyt2011Min.toFixed(2) }} 分鐘</div>
          </div>
        </div>
        <p class="text-[11px] text-slate-600 dark:text-stone-400 leading-relaxed">
          因為報紙價格漲幅遠超過工資漲幅，2011 年勞工需要多花近一倍的工作時間才能買一份報紙，代表以報紙衡量的購買力反而下降了。
        </p>
      </div>
    </div>
  </section>
</template>
