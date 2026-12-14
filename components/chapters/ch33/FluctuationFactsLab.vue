<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  US_FLUCTUATION_SERIES,
  RECESSION_BANDS,
  INVESTMENT_VOLATILITY_STATS,
  DOWNTURN_SOCIAL_EFFECTS
} from '~/utils/ch33Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const selectedIndex = ref<number>(28) // 2009 Great Recession peak impact
const activeSocialTab = ref<string>('leisure')

const selectedPoint = computed(() => US_FLUCTUATION_SERIES[selectedIndex.value] ?? US_FLUCTUATION_SERIES[0]!)
const prevPoint = computed(() =>
  selectedIndex.value > 0 ? US_FLUCTUATION_SERIES[selectedIndex.value - 1]! : selectedPoint.value
)

const gdpYoyPct = computed(() => {
  if (selectedIndex.value === 0) return 0
  return Number((((selectedPoint.value.realGdp - prevPoint.value.realGdp) / prevPoint.value.realGdp) * 100).toFixed(1))
})

const invYoyPct = computed(() => {
  if (selectedIndex.value === 0) return 0
  return Number((((selectedPoint.value.investment - prevPoint.value.investment) / prevPoint.value.investment) * 100).toFixed(1))
})

const activeRecession = computed(() => {
  const yr = selectedPoint.value.year
  return RECESSION_BANDS.find(b => yr >= Math.floor(b.startYear) && yr <= Math.ceil(b.endYear)) ?? null
})

// SVG coordinate helpers (viewBox 0 0 460 115 per panel)
const X_LEFT = 46
const X_RIGHT = 444
const MIN_YEAR = 1965
const MAX_YEAR = 2013

function yearToX(year: number): number {
  return X_LEFT + ((year - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * (X_RIGHT - X_LEFT)
}

function makePath(
  getValue: (p: typeof US_FLUCTUATION_SERIES[number]) => number,
  minVal: number,
  maxVal: number,
  yTop = 14,
  yBottom = 92
): string {
  return US_FLUCTUATION_SERIES.map((p, idx) => {
    const x = yearToX(p.year).toFixed(1)
    const y = (yBottom - ((getValue(p) - minVal) / (maxVal - minVal)) * (yBottom - yTop)).toFixed(1)
    return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`
  }).join(' ')
}

function valToY(val: number, minVal: number, maxVal: number, yTop = 14, yBottom = 92): number {
  return yBottom - ((val - minVal) / (maxVal - minVal)) * (yBottom - yTop)
}

const gdpPath = computed(() => makePath(p => p.realGdp, 2000, 14500))
const invPath = computed(() => makePath(p => p.investment, 0, 2500))
const unempPath = computed(() => makePath(p => p.unemployment, 0, 12))

const selectedX = computed(() => yearToX(selectedPoint.value.year))
const selectedGdpY = computed(() => valToY(selectedPoint.value.realGdp, 2000, 14500))
const selectedInvY = computed(() => valToY(selectedPoint.value.investment, 0, 2500))
const selectedUnempY = computed(() => valToY(selectedPoint.value.unemployment, 0, 12))

const quickEras = [
  { label: '1975 石油衰退', year: 1975 },
  { label: '1982 雙底衰退', year: 1982 },
  { label: '1991–2000 十年擴張', year: 2000 },
  { label: '2009 金融海嘯', year: 2009 }
]

function jumpToYear(year: number) {
  const idx = US_FLUCTUATION_SERIES.findIndex(p => p.year === year)
  if (idx >= 0) {
    selectedIndex.value = idx
    emit('complete')
  }
}

function resetLab() {
  selectedIndex.value = 28
  activeSocialTab.value = 'leisure'
}

const socialTabs = DOWNTURN_SOCIAL_EFFECTS.map(item => ({
  label: item.title,
  value: item.id
}))

const activeSocial = computed(
  () => DOWNTURN_SOCIAL_EFFECTS.find(item => item.id === activeSocialTab.value) ?? DOWNTURN_SOCIAL_EFFECTS[0]!
)
</script>

<template>
  <section
    id="sec-fluctuation-facts"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">核心現象 · 景氣波動</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Three Key Facts about Economic Fluctuations</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          景氣波動的三大關鍵事實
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

    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 2008–2009 年畢業生的求職寒冬
      </div>
      過去半世紀，美國實質 GDP 平均每年成長約 3%，讓生活水準不斷提升。但在 2007 年底至 2009 年中，經濟突然急轉直下：實質 GDP 萎縮 4.7%，失業率從 4.4% 飆升至 10.0%，無數剛出社會的畢業生找不到工作。經濟學稱這種實質所得下降與失業上升的時期為<strong>經濟衰退（Recession）</strong>，若特別嚴重持久則稱為<strong>經濟蕭條（Depression）</strong>。究竟景氣起伏有哪些規律？
    </div>

    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <!-- Left controls & KPIs -->
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-200">探索年份</span>
            <UBadge :color="activeRecession ? 'error' : 'success'" variant="soft" size="sm">
              {{ selectedPoint.year }} 年 · {{ activeRecession ? activeRecession.label : '經濟擴張期' }}
            </UBadge>
          </div>
          <USlider
            v-model="selectedIndex"
            :min="0"
            :max="US_FLUCTUATION_SERIES.length - 1"
            :step="1"
            color="primary"
            @update:model-value="emit('complete')"
          />
          <div class="flex flex-wrap gap-2 pt-1">
            <UButton
              v-for="era in quickEras"
              :key="era.year"
              size="xs"
              variant="soft"
              :color="selectedPoint.year === era.year ? 'primary' : 'neutral'"
              @click="jumpToYear(era.year)"
            >
              {{ era.label }}
            </UButton>
          </div>
        </div>

        <!-- KPI tiles -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-3">
            <div class="text-xs text-indigo-700 dark:text-indigo-300 font-medium">實質 GDP（Real GDP）</div>
            <div class="text-lg font-bold text-indigo-950 dark:text-indigo-100 mt-0.5">
              ${{ selectedPoint.realGdp.toLocaleString() }}B
            </div>
            <div class="text-xs mt-0.5" :class="gdpYoyPct < 0 ? 'text-rose-600 dark:text-rose-400 font-semibold' : 'text-emerald-700 dark:text-emerald-300'">
              較前期：{{ gdpYoyPct >= 0 ? '+' : '' }}{{ gdpYoyPct }}%
            </div>
          </div>
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-3">
            <div class="text-xs text-emerald-700 dark:text-emerald-300 font-medium">投資支出（Investment）</div>
            <div class="text-lg font-bold text-emerald-950 dark:text-emerald-100 mt-0.5">
              ${{ selectedPoint.investment.toLocaleString() }}B
            </div>
            <div class="text-xs mt-0.5" :class="invYoyPct < 0 ? 'text-rose-600 dark:text-rose-400 font-semibold' : 'text-emerald-700 dark:text-emerald-300'">
              較前期：{{ invYoyPct >= 0 ? '+' : '' }}{{ invYoyPct }}%
            </div>
          </div>
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30 p-3 col-span-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-xs text-rose-700 dark:text-rose-300 font-medium">失業率（Unemployment Rate）</span>
              <span class="text-xs text-stone-500 dark:text-stone-400">自然失業率參考區間：約 5%–6%</span>
            </div>
            <div class="text-xl font-bold text-rose-900 dark:text-rose-200 mt-0.5">
              {{ selectedPoint.unemployment.toFixed(1) }}%
            </div>
          </div>
        </div>

        <UAlert
          v-if="activeRecession"
          color="error"
          variant="soft"
          icon="i-lucide-trending-down"
          :title="`衰退觀察：${activeRecession.label}`"
          :description="activeRecession.summary"
        />
        <UAlert
          v-else
          color="success"
          variant="soft"
          icon="i-lucide-trending-up"
          title="經濟擴張期"
          description="企業訂單充足、實質 GDP 與投資穩步擴張，失業率則逐步回落至自然水準附近。"
        />

        <!-- Investment volatility callout -->
        <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 p-3.5 space-y-2.5">
          <div class="text-xs font-bold text-amber-900 dark:text-amber-200">
            關鍵反差：投資支出是景氣波動的「放大器」
          </div>
          <div class="space-y-1.5 text-xs text-stone-700 dark:text-stone-300">
            <div class="flex items-center justify-between">
              <span>投資佔整體 GDP 平均比重</span>
              <span class="font-bold text-stone-900 dark:text-stone-100">約 1/7（{{ INVESTMENT_VOLATILITY_STATS.avgShareOfGdpPercent }}%）</span>
            </div>
            <div class="w-full h-2.5 rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden">
              <div class="h-full bg-indigo-500 rounded-full" style="width: 14.3%" />
            </div>
            <div class="flex items-center justify-between pt-1">
              <span>衰退期 GDP 跌幅中由投資減少貢獻的比重</span>
              <span class="font-bold text-rose-700 dark:text-rose-300">約 2/3（{{ INVESTMENT_VOLATILITY_STATS.recessionDropContributionPercent }}%）</span>
            </div>
            <div class="w-full h-2.5 rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden">
              <div class="h-full bg-rose-500 rounded-full" style="width: 66.7%" />
            </div>
          </div>
        </div>
      </div>

      <!-- Right 3-panel synchronized SVG charts -->
      <div class="lg:col-span-7 space-y-3 min-w-0">
        <!-- Panel 1: Real GDP -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3">
          <div class="flex items-center justify-between mb-1">
            <span class="text-xs font-bold text-indigo-800 dark:text-indigo-300">（1）實質 GDP（十億美元，2005 年幣值）</span>
            <span class="text-xs text-stone-500 dark:text-stone-400">粉紅陰影 = 衰退期</span>
          </div>
          <svg viewBox="0 0 460 112" class="w-full h-auto max-w-full select-none">
            <rect
              v-for="band in RECESSION_BANDS"
              :key="`gdp-${band.id}`"
              :x="yearToX(band.startYear)"
              y="12"
              :width="Math.max(4, yearToX(band.endYear) - yearToX(band.startYear))"
              height="80"
              fill="var(--econ-svg-area-rose)"
              opacity="0.55"
            />
            <line x1="46" y1="92" x2="444" y2="92" stroke="var(--econ-svg-muted)" stroke-width="1" />
            <line x1="46" y1="12" x2="46" y2="92" stroke="var(--econ-svg-muted)" stroke-width="1" />
            <text x="42" y="20" text-anchor="end" font-size="10.5" fill="var(--econ-svg-muted)">14k</text>
            <text x="42" y="56" text-anchor="end" font-size="10.5" fill="var(--econ-svg-muted)">8k</text>
            <text x="42" y="92" text-anchor="end" font-size="10.5" fill="var(--econ-svg-muted)">2k</text>
            <path :d="gdpPath" fill="none" stroke="#4f46e5" stroke-width="2.5" stroke-linejoin="round" />
            <line :x1="selectedX" y1="12" :x2="selectedX" y2="92" stroke="#1e1b4b" stroke-width="1.2" stroke-dasharray="3 3" />
            <circle :cx="selectedX" :cy="selectedGdpY" r="4.5" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            <text x="52" y="106" font-size="10.5" fill="var(--econ-svg-muted)">1965</text>
            <text x="165" y="106" font-size="10.5" fill="var(--econ-svg-muted)">1980</text>
            <text x="290" y="106" font-size="10.5" fill="var(--econ-svg-muted)">1995</text>
            <text x="415" y="106" font-size="10.5" fill="var(--econ-svg-muted)">2010</text>
          </svg>
        </div>

        <!-- Panel 2: Investment Spending -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3">
          <div class="flex items-center justify-between mb-1">
            <span class="text-xs font-bold text-emerald-800 dark:text-emerald-300">（2）投資支出（廠房、住宅與存貨）</span>
            <span class="text-xs text-stone-500 dark:text-stone-400">衰退時跌幅最劇烈</span>
          </div>
          <svg viewBox="0 0 460 112" class="w-full h-auto max-w-full select-none">
            <rect
              v-for="band in RECESSION_BANDS"
              :key="`inv-${band.id}`"
              :x="yearToX(band.startYear)"
              y="12"
              :width="Math.max(4, yearToX(band.endYear) - yearToX(band.startYear))"
              height="80"
              fill="var(--econ-svg-area-rose)"
              opacity="0.55"
            />
            <line x1="46" y1="92" x2="444" y2="92" stroke="var(--econ-svg-muted)" stroke-width="1" />
            <line x1="46" y1="12" x2="46" y2="92" stroke="var(--econ-svg-muted)" stroke-width="1" />
            <text x="42" y="20" text-anchor="end" font-size="10.5" fill="var(--econ-svg-muted)">2.5k</text>
            <text x="42" y="56" text-anchor="end" font-size="10.5" fill="var(--econ-svg-muted)">1.2k</text>
            <text x="42" y="92" text-anchor="end" font-size="10.5" fill="var(--econ-svg-muted)">0</text>
            <path :d="invPath" fill="none" stroke="#059669" stroke-width="2.5" stroke-linejoin="round" />
            <line :x1="selectedX" y1="12" :x2="selectedX" y2="92" stroke="#064e3b" stroke-width="1.2" stroke-dasharray="3 3" />
            <circle :cx="selectedX" :cy="selectedInvY" r="4.5" fill="#059669" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            <text x="52" y="106" font-size="10.5" fill="var(--econ-svg-muted)">1965</text>
            <text x="165" y="106" font-size="10.5" fill="var(--econ-svg-muted)">1980</text>
            <text x="290" y="106" font-size="10.5" fill="var(--econ-svg-muted)">1995</text>
            <text x="415" y="106" font-size="10.5" fill="var(--econ-svg-muted)">2010</text>
          </svg>
        </div>

        <!-- Panel 3: Unemployment Rate -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3">
          <div class="flex items-center justify-between mb-1">
            <span class="text-xs font-bold text-rose-800 dark:text-rose-300">（3）失業率（佔勞動力百分比）</span>
            <span class="text-xs text-stone-500 dark:text-stone-400">產出下跌時失業率同步跳升</span>
          </div>
          <svg viewBox="0 0 460 112" class="w-full h-auto max-w-full select-none">
            <rect
              v-for="band in RECESSION_BANDS"
              :key="`unemp-${band.id}`"
              :x="yearToX(band.startYear)"
              y="12"
              :width="Math.max(4, yearToX(band.endYear) - yearToX(band.startYear))"
              height="80"
              fill="var(--econ-svg-area-rose)"
              opacity="0.55"
            />
            <line x1="46" y1="92" x2="444" y2="92" stroke="var(--econ-svg-muted)" stroke-width="1" />
            <line x1="46" y1="12" x2="46" y2="92" stroke="var(--econ-svg-muted)" stroke-width="1" />
            <!-- Natural rate reference band (~5-6%) -->
            <line x1="46" y1="55" x2="444" y2="55" stroke="#d97706" stroke-width="1" stroke-dasharray="4 4" />
            <text x="42" y="20" text-anchor="end" font-size="10.5" fill="var(--econ-svg-muted)">12%</text>
            <text x="42" y="56" text-anchor="end" font-size="10.5" fill="var(--econ-svg-muted)">6%</text>
            <text x="42" y="92" text-anchor="end" font-size="10.5" fill="var(--econ-svg-muted)">0%</text>
            <path :d="unempPath" fill="none" stroke="#e11d48" stroke-width="2.5" stroke-linejoin="round" />
            <line :x1="selectedX" y1="12" :x2="selectedX" y2="92" stroke="#881337" stroke-width="1.2" stroke-dasharray="3 3" />
            <circle :cx="selectedX" :cy="selectedUnempY" r="4.5" fill="#e11d48" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            <text x="52" y="106" font-size="10.5" fill="var(--econ-svg-muted)">1965</text>
            <text x="165" y="106" font-size="10.5" fill="var(--econ-svg-muted)">1980</text>
            <text x="290" y="106" font-size="10.5" fill="var(--econ-svg-muted)">1995</text>
            <text x="415" y="106" font-size="10.5" fill="var(--econ-svg-muted)">2010</text>
          </svg>
        </div>
      </div>
    </div>

    <!-- Three Facts Summary -->
    <div class="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5">
        <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300 mb-1">事實一 · 不規則且難預測</div>
        <p class="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
          「景氣循環（Business Cycle）」容易讓人誤以為有固定週期；事實上衰退有時緊接發生（1980、1982），有時隔了十年（1991–2001）。
        </p>
      </div>
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5">
        <div class="text-xs font-bold text-emerald-700 dark:text-emerald-300 mb-1">事實二 · 總體數量同步波動</div>
        <p class="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
          衰退時實質 GDP、企業利潤、消費與零售齊跌，但波動幅度不同——廠房、住宅與存貨等投資支出的跌幅最為劇烈。
        </p>
      </div>
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5">
        <div class="text-xs font-bold text-rose-700 dark:text-rose-300 mb-1">事實三 · 產出跌則失業升</div>
        <p class="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
          企業減產便裁員，失業率在每次衰退皆大幅飆升，永不會降到零，而是圍繞約 5%–6% 的自然失業率上下擺盪。
        </p>
      </div>
    </div>

    <!-- Social Influences of Economic Downturns -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
      <div class="text-xs font-bold text-stone-800 dark:text-stone-200 mb-2">
        延伸視角 · 經濟衰退如何改變社會與生活習慣？
      </div>
      <UTabs
        v-model="activeSocialTab"
        :items="socialTabs"
        color="secondary"
        variant="pill"
        @update:model-value="emit('complete')"
      />
      <div class="mt-3 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3.5 space-y-1.5">
        <div class="text-sm font-bold text-stone-900 dark:text-stone-100">{{ activeSocial.subtitle }}</div>
        <p class="text-xs sm:text-sm font-medium text-indigo-800 dark:text-indigo-300">{{ activeSocial.takeaway }}</p>
        <p class="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">{{ activeSocial.details }}</p>
      </div>
    </div>
  </section>
</template>
