<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  CPI_BASKET_CATEGORIES,
  DEFAULT_CPI_BASKET,
  DEFAULT_CPI_PRICES,
  computeCpiSeries,
  computeWeightedCategoryShock,
  type CpiYearPrice
} from '~/utils/ch24Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const hotDogQty = ref(DEFAULT_CPI_BASKET.hotDogQty)
const hamburgerQty = ref(DEFAULT_CPI_BASKET.hamburgerQty)
const baseYear = ref(2013)

const prices = ref<CpiYearPrice[]>(DEFAULT_CPI_PRICES.map((p) => ({ ...p })))

const selectedCategoryId = ref<string>('housing')
const categoryShockPct = ref<number>(10)

const markInteracted = () => {
  emit('complete')
}

const resetDefaults = () => {
  hotDogQty.value = DEFAULT_CPI_BASKET.hotDogQty
  hamburgerQty.value = DEFAULT_CPI_BASKET.hamburgerQty
  baseYear.value = 2013
  prices.value = DEFAULT_CPI_PRICES.map((p) => ({ ...p }))
  selectedCategoryId.value = 'housing'
  categoryShockPct.value = 10
  markInteracted()
}

const cpiSeries = computed(() =>
  computeCpiSeries(
    { hotDogQty: hotDogQty.value, hamburgerQty: hamburgerQty.value },
    prices.value,
    baseYear.value
  )
)

const maxCpi = computed(() => Math.max(260, ...cpiSeries.value.map((r) => r.cpi * 1.15)))

const selectedCategory = computed(
  () => CPI_BASKET_CATEGORIES.find((c) => c.id === selectedCategoryId.value) ?? CPI_BASKET_CATEGORIES[0]!
)

const shockImpact = computed(() =>
  computeWeightedCategoryShock(selectedCategoryId.value, categoryShockPct.value)
)

// Donut chart geometry (viewBox 0 0 240 240, center 120,120, radius 82)
const donutRadius = 82
const donutCircumference = 2 * Math.PI * donutRadius

const donutSegments = computed(() => {
  let cumulative = 0
  return CPI_BASKET_CATEGORIES.map((cat) => {
    const dash = (cat.weightPct / 100) * donutCircumference
    const offset = -cumulative
    cumulative += dash
    return {
      ...cat,
      dash,
      offset
    }
  })
})

const selectCategory = (id: string) => {
  selectedCategoryId.value = id
  markInteracted()
}
</script>

<template>
  <section id="sec-cpi-builder" class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">核心概念 · 消費者物價指數</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">CPI 五步驟 &amp; 生活購物籃</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          一、消費者物價指數（CPI）如何衡量生活成本？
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
        背景故事 · 1931 年的 8 萬美元與今日的三千萬美元
      </div>
      1931 年大蕭條期間，紐約洋基隊傳奇球星 Babe Ruth 領著 80,000 美元年薪，甚至比當時的美國總統 Herbert Hoover（75,000 美元）還高；記者問他這是否合理，他笑答：「我今年表現得比總統好！」到了 2012 年，洋基球員的中位數年薪已達 190 萬美元，頂尖球星更拿到 3,000 萬美元。但 1931 年只要 5 美分就能買一支冰淇淋、25 美分就能看一場電影！要真正比較不同年代的<strong class="text-slate-900 dark:text-stone-100">實質購買力（Purchasing Power）</strong>，我們必須先學會用<strong class="text-slate-900 dark:text-stone-100">消費者物價指數（Consumer Price Index, CPI）</strong>衡量整體生活成本。
    </div>

    <!-- Part A: 5-Step CPI Interactive Builder -->
    <div class="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-4">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
              <UIcon name="i-lucide-shopping-basket" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              步驟 1：固定消費購物籃（Fix the Basket）
            </h3>
          </div>

          <div class="space-y-3">
            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 dark:text-stone-300 mb-1">
                <span>熱狗數量（Hot Dogs）</span>
                <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ hotDogQty }} 根</span>
              </div>
              <USlider
                v-model="hotDogQty"
                :min="1"
                :max="10"
                :step="1"
                color="primary"
                @update:model-value="markInteracted"
              />
            </div>

            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 dark:text-stone-300 mb-1">
                <span>漢堡數量（Hamburgers）</span>
                <span class="font-bold text-amber-700 dark:text-amber-300">{{ hamburgerQty }} 個</span>
              </div>
              <USlider
                v-model="hamburgerQty"
                :min="1"
                :max="10"
                :step="1"
                color="secondary"
                @update:model-value="markInteracted"
              />
            </div>
          </div>

          <div class="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-3">
            <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
              <UIcon name="i-lucide-tags" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              步驟 2：設定各年度物價（Find the Prices）
            </h3>

            <div
              v-for="(row, idx) in prices"
              :key="row.year"
              class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 space-y-2"
            >
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-slate-800 dark:text-stone-200">{{ row.year }} 年</span>
                <UBadge v-if="baseYear === row.year" color="primary" variant="subtle" size="xs">
                  基期 Base Year
                </UBadge>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <div class="flex justify-between text-[11px] text-slate-600 dark:text-stone-400 mb-1">
                    <span>熱狗單價</span>
                    <span class="font-semibold text-indigo-700 dark:text-indigo-300">${{ row.hotDogPrice }}</span>
                  </div>
                  <USlider
                    v-model="prices[idx]!.hotDogPrice"
                    :min="1"
                    :max="8"
                    :step="0.5"
                    color="primary"
                    size="xs"
                    @update:model-value="markInteracted"
                  />
                </div>
                <div>
                  <div class="flex justify-between text-[11px] text-slate-600 dark:text-stone-400 mb-1">
                    <span>漢堡單價</span>
                    <span class="font-semibold text-amber-700 dark:text-amber-300">${{ row.hamburgerPrice }}</span>
                  </div>
                  <USlider
                    v-model="prices[idx]!.hamburgerPrice"
                    :min="1"
                    :max="8"
                    :step="0.5"
                    color="secondary"
                    size="xs"
                    @update:model-value="markInteracted"
                  />
                </div>
              </div>
            </div>
          </div>

          <div class="pt-3 border-t border-stone-200 dark:border-stone-800">
            <div class="text-xs font-bold text-slate-800 dark:text-stone-200 mb-2">
              步驟 4：選擇基期年份（Choose Base Year）
            </div>
            <div class="flex flex-wrap gap-2">
              <UButton
                v-for="row in prices"
                :key="row.year"
                size="xs"
                :color="baseYear === row.year ? 'primary' : 'neutral'"
                :variant="baseYear === row.year ? 'solid' : 'outline'"
                @click="baseYear = row.year; markInteracted()"
              >
                以 {{ row.year }} 為基期 (=100)
              </UButton>
            </div>
            <p class="mt-2 text-[11px] text-slate-600 dark:text-stone-400 leading-relaxed">
              試著切換基期年份：CPI 數值會整體縮放，但<strong class="text-emerald-700 dark:text-emerald-300">每年的通貨膨脹率完全不變</strong>！
            </p>
          </div>
        </div>
      </div>

      <!-- Right: Calculation Table & SVG Chart -->
      <div class="lg:col-span-7 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
              步驟 3–5：購物籃成本、CPI 與通貨膨脹率走勢
            </h3>
            <span class="text-xs text-slate-500 dark:text-stone-400">
              CPI = (當期成本 ÷ 基期成本) × 100
            </span>
          </div>

          <svg
            viewBox="0 0 460 220"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="CPI 與通貨膨脹率三年變化長條圖"
          >
            <!-- Horizontal grid lines -->
            <line x1="56" y1="30" x2="436" y2="30" stroke="var(--econ-svg-grid)" stroke-dasharray="3 3" />
            <line x1="56" y1="75" x2="436" y2="75" stroke="var(--econ-svg-grid)" stroke-dasharray="3 3" />
            <line x1="56" y1="120" x2="436" y2="120" stroke="var(--econ-svg-grid)" stroke-dasharray="3 3" />
            <line x1="56" y1="165" x2="436" y2="165" stroke="var(--econ-svg-muted)" stroke-width="1.5" />

            <!-- Y axis labels -->
            <text x="48" y="169" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">0</text>
            <text x="48" y="124" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">{{ Math.round(maxCpi / 3) }}</text>
            <text x="48" y="79" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">{{ Math.round((maxCpi * 2) / 3) }}</text>
            <text x="48" y="34" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">{{ Math.round(maxCpi) }}</text>
            <text x="16" y="100" text-anchor="middle" transform="rotate(-90 16 100)" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">CPI 指數</text>

            <!-- Base 100 reference line -->
            <line
              x1="56"
              :y1="165 - (100 / maxCpi) * 135"
              x2="436"
              :y2="165 - (100 / maxCpi) * 135"
              stroke="#6366f1"
              stroke-width="1.2"
              stroke-dasharray="4 3"
            />
            <text
              x="434"
              :y="161 - (100 / maxCpi) * 135"
              text-anchor="end"
              class="fill-indigo-600 dark:fill-indigo-400 text-[10px] font-semibold"
            >
              基期線 = 100
            </text>

            <!-- Bars for each year -->
            <g v-for="(item, i) in cpiSeries" :key="item.year">
              <rect
                :x="92 + i * 120"
                :y="165 - Math.min(135, (item.cpi / maxCpi) * 135)"
                width="64"
                :height="Math.max(4, Math.min(135, (item.cpi / maxCpi) * 135))"
                rx="6"
                :fill="item.year === baseYear ? '#4f46e5' : '#818cf8'"
              />
              <text
                :x="124 + i * 120"
                :y="158 - Math.min(135, (item.cpi / maxCpi) * 135)"
                text-anchor="middle"
                class="fill-slate-900 dark:fill-stone-100 text-[12px] font-bold"
              >
                {{ item.cpi.toFixed(1) }}
              </text>
              <text
                :x="124 + i * 120"
                y="184"
                text-anchor="middle"
                class="fill-slate-800 dark:fill-stone-200 text-[12px] font-bold"
              >
                {{ item.year }} 年
              </text>
              <text
                :x="124 + i * 120"
                y="202"
                text-anchor="middle"
                :class="item.inflationRate === null ? 'fill-slate-400 dark:fill-stone-500 text-[11px]' : item.inflationRate >= 0 ? 'fill-rose-600 dark:fill-rose-400 text-[11px] font-bold' : 'fill-emerald-600 dark:fill-emerald-400 text-[11px] font-bold'"
              >
                {{ item.inflationRate === null ? '首年基準' : `通膨 ${item.inflationRate >= 0 ? '+' : ''}${item.inflationRate.toFixed(1)}%` }}
              </text>
            </g>
          </svg>
        </div>

        <!-- Step-by-step table -->
        <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
          <table class="w-full text-left text-xs sm:text-sm border-collapse">
            <thead class="bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300">
              <tr>
                <th class="py-2.5 px-3 font-bold">年份</th>
                <th class="py-2.5 px-3 font-bold">購物籃成本</th>
                <th class="py-2.5 px-3 font-bold">CPI（{{ baseYear }}=100）</th>
                <th class="py-2.5 px-3 font-bold">年通貨膨脹率</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-stone-200 dark:divide-stone-800 bg-white dark:bg-stone-900">
              <tr v-for="row in cpiSeries" :key="row.year">
                <td class="py-2.5 px-3 font-semibold text-slate-900 dark:text-stone-100">
                  {{ row.year }}
                </td>
                <td class="py-2.5 px-3 text-slate-700 dark:text-stone-300">
                  ${{ row.basketCost.toFixed(2) }}
                </td>
                <td class="py-2.5 px-3 font-bold text-indigo-700 dark:text-indigo-300">
                  {{ row.cpi.toFixed(1) }}
                </td>
                <td class="py-2.5 px-3 font-bold" :class="row.inflationRate === null ? 'text-slate-400 dark:text-stone-500' : row.inflationRate >= 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'">
                  {{ row.inflationRate === null ? '—' : `${row.inflationRate >= 0 ? '+' : ''}${row.inflationRate.toFixed(1)}%` }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Part B: Typical Consumer Basket Donut + Weighted Shock + PPI -->
    <div class="mt-6 pt-6 border-t border-stone-200 dark:border-stone-800">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
        <div>
          <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
            真實家庭的 CPI 購物籃裡裝了什麼？
          </h3>
          <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 mt-0.5">
            統計機關依家庭實際支出比重（Relative Importance）賦予權重。點選類別觀察其細項，並模擬該類別漲價對整體 CPI 的衝擊。
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center">
        <!-- SVG Donut Chart -->
        <div class="lg:col-span-5 flex flex-col items-center min-w-0">
          <div class="w-full max-w-[240px] mx-auto md:max-w-[260px]">
            <svg viewBox="0 0 240 240" class="w-full h-auto max-w-full select-none" role="img" aria-label="典型消費者購物籃權重分布圖">
              <g transform="rotate(-90 120 120)">
                <circle
                  v-for="seg in donutSegments"
                  :key="seg.id"
                  cx="120"
                  cy="120"
                  :r="donutRadius"
                  fill="transparent"
                  :stroke="seg.color"
                  :stroke-width="selectedCategoryId === seg.id ? 34 : 26"
                  :stroke-dasharray="`${seg.dash} ${donutCircumference - seg.dash}`"
                  :stroke-dashoffset="seg.offset"
                  class="cursor-pointer transition-all duration-200"
                  @click="selectCategory(seg.id)"
                />
              </g>
              <text x="120" y="112" text-anchor="middle" class="fill-slate-900 dark:fill-stone-100 text-[22px] font-extrabold">
                {{ selectedCategory.weightPct }}%
              </text>
              <text x="120" y="133" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[12px] font-bold">
                {{ selectedCategory.labelZh }}
              </text>
              <text x="120" y="149" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[10px]">
                點擊區塊切換
              </text>
            </svg>
          </div>
        </div>

        <!-- Category selector & shock simulator -->
        <div class="lg:col-span-7 space-y-4 min-w-0">
          <div class="flex flex-wrap gap-2">
            <UButton
              v-for="cat in CPI_BASKET_CATEGORIES"
              :key="cat.id"
              size="xs"
              :variant="selectedCategoryId === cat.id ? 'solid' : 'outline'"
              :color="selectedCategoryId === cat.id ? 'primary' : 'neutral'"
              @click="selectCategory(cat.id)"
            >
              <span
                class="inline-block w-2 h-2 rounded-full mr-1"
                :style="{ backgroundColor: cat.color }"
              />
              {{ cat.labelZh }} {{ cat.weightPct }}%
            </UButton>
          </div>

          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="font-bold text-sm text-slate-900 dark:text-stone-100">
                {{ selectedCategory.labelZh }}（{{ selectedCategory.labelEn }}）
              </div>
              <UBadge color="primary" variant="subtle" size="sm">
                權重 {{ selectedCategory.weightPct }}%
              </UBadge>
            </div>
            <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
              <strong>主要包含項目：</strong>{{ selectedCategory.subItems }}
            </p>

            <div class="pt-2 border-t border-stone-200 dark:border-stone-800">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 dark:text-stone-300 mb-1">
                <span>模擬此類別價格變動幅度</span>
                <span class="font-bold" :class="categoryShockPct >= 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'">
                  {{ categoryShockPct >= 0 ? '+' : '' }}{{ categoryShockPct }}%
                </span>
              </div>
              <USlider
                v-model="categoryShockPct"
                :min="-20"
                :max="30"
                :step="1"
                color="primary"
                @update:model-value="markInteracted"
              />
              <div class="mt-3 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs text-slate-700 dark:text-stone-300">
                  在其他類別價格不變下，對<strong>整體 CPI</strong> 的拉動幅度：
                </span>
                <span class="text-base font-extrabold" :class="shockImpact.overallCpiImpactPct >= 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'">
                  {{ shockImpact.overallCpiImpactPct >= 0 ? '+' : '' }}{{ shockImpact.overallCpiImpactPct.toFixed(2) }}%
                </span>
              </div>
              <p class="mt-2 text-[11px] text-slate-500 dark:text-stone-400">
                經濟直覺：雞肉或房租漲 10% 對整體 CPI 的影響，遠大於魚子醬或珠寶漲 10%，因為前者在一般家庭預算中佔比高得多。
              </p>
            </div>
          </div>

          <UAlert
            color="primary"
            variant="soft"
            icon="i-lucide-factory"
            title="延伸指標：生產者物價指數（Producer Price Index, PPI）"
            description="除了消費者購買的購物籃，統計機關也編製「廠商購買原物料與中間財」的生產者物價指數（PPI）。由於廠商最終往往會將成本轉嫁給消費者，PPI 的變動常被視為預測未來 CPI 走勢的領先指標。"
          />
        </div>
      </div>
    </div>
  </section>
</template>
