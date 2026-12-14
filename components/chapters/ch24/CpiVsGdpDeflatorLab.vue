<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  HISTORICAL_INFLATION_SERIES,
  computeCpiVsGdpDeflator
} from '~/utils/ch24Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

interface DivergenceCase {
  id: string
  title: string
  badge: string
  description: string
  affectsCpi: 'yes' | 'no' | 'strong'
  affectsGdp: 'yes' | 'no' | 'mild'
  cpiLabel: string
  gdpLabel: string
  reason: string
}

const divergenceCases: DivergenceCase[] = [
  {
    id: 'boeing',
    title: '波音公司賣給美國空軍的軍用戰機漲價',
    badge: '國內生產 · 非家庭消費',
    description: '美國本土製造商波音調高軍用飛機售價並交付給政府軍方。',
    affectsCpi: 'no',
    affectsGdp: 'yes',
    cpiLabel: '不受影響',
    gdpLabel: '上升',
    reason: '軍用戰機在國內生產，屬於國內生產毛額（GDP）的一部分，因此推升 GDP 平減指數；但一般家庭不會買戰機，故不影響 CPI。'
  },
  {
    id: 'volvo',
    title: '瑞典製造的 Volvo 進口車在美國漲價',
    badge: '國外進口 · 家庭消費',
    description: '瑞典車廠 Volvo 調高出口至美國市場的轎車售價，美國消費者仍會購買。',
    affectsCpi: 'yes',
    affectsGdp: 'no',
    cpiLabel: '上升',
    gdpLabel: '不受影響',
    reason: '進口車不是美國國內生產，因此不計入美國 GDP 平減指數；但美國家庭會購買進口車，所以會直接反映在 CPI 中。'
  },
  {
    id: 'oil',
    title: '國際原油與進口汽油價格翻倍飆升',
    badge: '大量進口 · 高民生權重',
    description: '美國雖有部分產油，但大量石油依賴進口，且汽油與取暖油在家庭預算中佔比遠高於其在國內產值的比重。',
    affectsCpi: 'strong',
    affectsGdp: 'mild',
    cpiLabel: '大幅飆升',
    gdpLabel: '溫和上升',
    reason: '能源在消費購物籃中的權重遠大於其在國內 GDP 的權重，因此像 1979–1980 年石油危機時，CPI 通膨率會明顯高於 GDP 平減指數。'
  }
]

const selectedCaseId = ref<string>('boeing')
const selectedCase = computed(
  () => divergenceCases.find((c) => c.id === selectedCaseId.value) ?? divergenceCases[0]!
)

// Interactive 2-good fixed basket vs current output basket (Karaoke & CDs)
const karaokePrice2015 = ref(60)
const cdPrice2015 = ref(12)
const cdQty2015 = ref(50)

const selectedHistIndex = ref<number>(7) // 1980 oil shock peak

const markInteracted = () => {
  emit('complete')
}

const resetDefaults = () => {
  selectedCaseId.value = 'boeing'
  karaokePrice2015.value = 60
  cdPrice2015.value = 12
  cdQty2015.value = 50
  selectedHistIndex.value = 7
  markInteracted()
}

const twoGoodResult = computed(() =>
  computeCpiVsGdpDeflator({
    q1Base: 10,
    p1Base: 40,
    q2Base: 30,
    p2Base: 10,
    q1Curr: 12,
    p1Curr: karaokePrice2015.value,
    q2Curr: cdQty2015.value,
    p2Curr: cdPrice2015.value
  })
)

// Historical SVG chart mapping (viewBox 0 0 500 240)
const minYear = 1965
const maxYear = 2012
const minRate = -2
const maxRate = 15

const xForYear = (year: number) => 52 + ((year - minYear) / (maxYear - minYear)) * 424
const yForRate = (rate: number) => 196 - ((rate - minRate) / (maxRate - minRate)) * 168

const cpiPath = computed(() =>
  HISTORICAL_INFLATION_SERIES.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xForYear(pt.year).toFixed(1)} ${yForRate(pt.cpiInflation).toFixed(1)}`).join(' ')
)

const gdpPath = computed(() =>
  HISTORICAL_INFLATION_SERIES.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xForYear(pt.year).toFixed(1)} ${yForRate(pt.gdpDeflatorInflation).toFixed(1)}`).join(' ')
)

const selectedHistPoint = computed(
  () => HISTORICAL_INFLATION_SERIES[selectedHistIndex.value] ?? HISTORICAL_INFLATION_SERIES[0]!
)
</script>

<template>
  <section id="sec-cpi-vs-gdp" class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">指標比較 · 兩把物價尺</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">CPI vs. GDP 平減指數</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          三、CPI 與 GDP 平減指數：為何兩把通膨尺有時會分道揚鑣？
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
    <div class="mt-4 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 國內生產與家庭消費的兩道鏡頭
      </div>
      除了 CPI 之外，經濟學家還常使用<strong class="text-slate-900 dark:text-stone-100">GDP 平減指數（GDP Deflator）</strong>，它等於「名目 GDP ÷ 實質 GDP × 100」，用來衡量一國境內「所有生產出來的商品與服務」的整體物價水準。大多數時候，這兩把尺走勢幾乎同步，但有兩個關鍵差異——<strong>「國內生產 vs. 家庭消費」</strong>以及<strong>「變動產出 vs. 固定籃子」</strong>——會讓它們在特定事件下出現顯著分歧。
    </div>

    <!-- Part A: Scope Difference Tester -->
    <div class="mt-6 space-y-4">
      <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
        差異一：涵蓋商品範圍不同（點擊情境觀察哪一把尺會跳動）
      </h3>

      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="item in divergenceCases"
          :key="item.id"
          size="xs"
          :color="selectedCaseId === item.id ? 'primary' : 'neutral'"
          :variant="selectedCaseId === item.id ? 'solid' : 'outline'"
          @click="selectedCaseId = item.id; markInteracted()"
        >
          {{ item.title }}
        </UButton>
      </div>

      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ selectedCase.title }}</div>
          <UBadge color="neutral" variant="soft" size="sm">{{ selectedCase.badge }}</UBadge>
        </div>
        <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400">{{ selectedCase.description }}</p>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 flex items-center justify-between">
            <div>
              <div class="text-xs text-slate-500 dark:text-stone-400">消費者物價指數（CPI）</div>
              <div class="text-xs text-slate-400 dark:text-stone-500">衡量家庭購買的消費品</div>
            </div>
            <UBadge
              :color="selectedCase.affectsCpi === 'no' ? 'neutral' : selectedCase.affectsCpi === 'strong' ? 'error' : 'primary'"
              variant="solid"
              size="sm"
            >
              {{ selectedCase.cpiLabel }}
            </UBadge>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 flex items-center justify-between">
            <div>
              <div class="text-xs text-slate-500 dark:text-stone-400">GDP 平減指數</div>
              <div class="text-xs text-slate-400 dark:text-stone-500">衡量國內生產的所有最終財</div>
            </div>
            <UBadge
              :color="selectedCase.affectsGdp === 'no' ? 'neutral' : selectedCase.affectsGdp === 'mild' ? 'warning' : 'secondary'"
              variant="solid"
              size="sm"
            >
              {{ selectedCase.gdpLabel }}
            </UBadge>
          </div>
        </div>

        <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed bg-white dark:bg-stone-900 rounded-lg border border-stone-200 dark:border-stone-800 p-3">
          <strong>原理解析：</strong>{{ selectedCase.reason }}
        </p>
      </div>
    </div>

    <!-- Part B: Fixed Basket vs. Automatically Changing Basket -->
    <div class="mt-6 pt-6 border-t border-stone-200 dark:border-stone-800 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3 min-w-0">
        <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
          <UIcon name="i-lucide-sliders-horizontal" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          差異二：固定購物籃 vs. 當期產出權重
        </h3>
        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          假設一個熱愛歌唱選秀的小國只生產並消費<strong>卡拉 OK 機</strong>與<strong>音樂 CD</strong>。2014 年（基期）產量為 10 台卡拉 OK（$40）與 30 張 CD（$10）。2015 年卡拉 OK 增產至 12 台，拖動下方滑桿觀察兩種通膨率為何不同：
        </p>

        <div class="space-y-3">
          <div>
            <div class="flex justify-between text-xs text-slate-700 dark:text-stone-300 mb-1">
              <span>2015 年卡拉 OK 價格（原 $40）</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">${{ karaokePrice2015 }}</span>
            </div>
            <USlider
              v-model="karaokePrice2015"
              :min="40"
              :max="80"
              :step="5"
              color="primary"
              @update:model-value="markInteracted"
            />
          </div>

          <div>
            <div class="flex justify-between text-xs text-slate-700 dark:text-stone-300 mb-1">
              <span>2015 年 CD 價格（原 $10）</span>
              <span class="font-bold text-amber-700 dark:text-amber-300">${{ cdPrice2015 }}</span>
            </div>
            <USlider
              v-model="cdPrice2015"
              :min="10"
              :max="20"
              :step="1"
              color="secondary"
              @update:model-value="markInteracted"
            />
          </div>

          <div>
            <div class="flex justify-between text-xs text-slate-700 dark:text-stone-300 mb-1">
              <span>2015 年 CD 產量（原 30 張）</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ cdQty2015 }} 張</span>
            </div>
            <USlider
              v-model="cdQty2015"
              :min="20"
              :max="80"
              :step="5"
              color="success"
              @update:model-value="markInteracted"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2 pt-2 border-t border-stone-200 dark:border-stone-800 text-xs">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">CPI 通膨率（固定籃子）</div>
            <div class="text-base font-extrabold text-indigo-700 dark:text-indigo-300 mt-0.5">
              +{{ twoGoodResult.cpiInflationPct.toFixed(1) }}%
            </div>
            <div class="text-[11px] text-slate-400 dark:text-stone-500">依 2014 固定數量加權</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">GDP 平減指數通膨率</div>
            <div class="text-base font-extrabold text-amber-700 dark:text-amber-300 mt-0.5">
              +{{ twoGoodResult.gdpDeflatorInflationPct.toFixed(1) }}%
            </div>
            <div class="text-[11px] text-slate-400 dark:text-stone-500">依 2015 當期產量加權</div>
          </div>
        </div>
      </div>

      <!-- Historical 1965-2012 SVG Line Chart -->
      <div class="lg:col-span-7 space-y-3 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
              1965–2012 年美國雙軌通膨率歷史走勢
            </h3>
            <div class="flex items-center gap-3 text-xs">
              <span class="flex items-center gap-1 font-semibold text-indigo-700 dark:text-indigo-300">
                <span class="inline-block w-3 h-0.5 bg-indigo-600" /> CPI
              </span>
              <span class="flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-300">
                <span class="inline-block w-3 h-0.5 bg-amber-600" /> GDP 平減指數
              </span>
            </div>
          </div>

          <svg
            viewBox="0 0 500 240"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="1965 至 2012 年 CPI 與 GDP 平減指數通膨率折線圖"
          >
            <!-- Horizontal grid lines -->
            <g v-for="rate in [15, 10, 5, 0, -2]" :key="rate">
              <line
                x1="52"
                :y1="yForRate(rate)"
                x2="476"
                :y2="yForRate(rate)"
                :stroke="rate === 0 ? '#78716c' : '#e7e5e4'"
                :stroke-dasharray="rate === 0 ? '' : '3 3'"
              />
              <text
                x="44"
                :y="yForRate(rate) + 4"
                text-anchor="end"
                class="fill-slate-500 dark:fill-stone-400 text-[11px]"
              >
                {{ rate }}%
              </text>
            </g>

            <!-- Year axis labels -->
            <g v-for="yr in [1965, 1975, 1985, 1995, 2005, 2012]" :key="yr">
              <text
                :x="xForYear(yr)"
                y="218"
                text-anchor="middle"
                class="fill-slate-500 dark:fill-stone-400 text-[11px]"
              >
                {{ yr }}
              </text>
            </g>

            <!-- Selected vertical cursor -->
            <line
              :x1="xForYear(selectedHistPoint.year)"
              y1="24"
              :x2="xForYear(selectedHistPoint.year)"
              y2="196"
              stroke="var(--econ-svg-muted-slate)"
              stroke-dasharray="3 3"
            />

            <!-- Lines -->
            <path :d="gdpPath" fill="none" stroke="#d97706" stroke-width="2.5" stroke-linejoin="round" />
            <path :d="cpiPath" fill="none" stroke="#4f46e5" stroke-width="2.5" stroke-linejoin="round" />

            <!-- Clickable data points -->
            <g v-for="(pt, idx) in HISTORICAL_INFLATION_SERIES" :key="pt.year">
              <circle
                :cx="xForYear(pt.year)"
                :cy="yForRate(pt.cpiInflation)"
                :r="selectedHistIndex === idx ? 5.5 : 3"
                fill="#4f46e5"
                class="cursor-pointer"
                @click="selectedHistIndex = idx; markInteracted()"
              />
              <circle
                :cx="xForYear(pt.year)"
                :cy="yForRate(pt.gdpDeflatorInflation)"
                :r="selectedHistIndex === idx ? 5.5 : 3"
                fill="#d97706"
                class="cursor-pointer"
                @click="selectedHistIndex = idx; markInteracted()"
              />
            </g>
          </svg>

          <!-- Year scrubber -->
          <div class="mt-2 pt-2 border-t border-stone-200 dark:border-stone-800 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-bold text-slate-900 dark:text-stone-100">檢視年份：{{ selectedHistPoint.year }} 年</span>
              <div class="flex flex-wrap gap-3">
                <span class="font-bold text-indigo-700 dark:text-indigo-300">CPI：{{ selectedHistPoint.cpiInflation.toFixed(1) }}%</span>
                <span class="font-bold text-amber-700 dark:text-amber-300">GDP 平減：{{ selectedHistPoint.gdpDeflatorInflation.toFixed(1) }}%</span>
              </div>
            </div>
            <USlider
              v-model="selectedHistIndex"
              :min="0"
              :max="HISTORICAL_INFLATION_SERIES.length - 1"
              :step="1"
              color="primary"
              @update:model-value="markInteracted"
            />
            <p v-if="selectedHistPoint.note" class="text-xs text-indigo-800 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/40 rounded-lg px-3 py-2 border border-indigo-200 dark:border-indigo-800/70">
              <strong>歷史註記：</strong>{{ selectedHistPoint.note }}
            </p>
            <p v-else class="text-xs text-slate-500 dark:text-stone-400">
              拖動滑桿或點擊圖上圓點，特別留意 1974、1979–1980 石油危機與 2009 年金融海嘯時期的兩線分歧。
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
