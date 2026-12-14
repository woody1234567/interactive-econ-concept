<script setup lang="ts">
import {
  GDP_INCLUSION_CASES,
  computeValueAddedChain,
  computeIncomeWaterfall,
  BARRY_BARBER_DEFAULT,
  formatCh23Usd
} from '~/utils/ch23Economy'

const emit = defineEmits<{ (e: 'complete'): void }>()

const activeTab = ref('definition')
const tabItems = [
  { label: 'GDP 定義檢核挑戰', value: 'definition', icon: 'i-lucide-list-checks' },
  { label: '附加價值與重複計算', value: 'value-added', icon: 'i-lucide-layers' },
  { label: '五大國民所得瀑布', value: 'waterfall', icon: 'i-lucide-bar-chart-3' }
]

// Tab 1: Inclusion Checker
const userDecisions = ref<Record<string, 'included' | 'excluded'>>({})
const selectedCaseCount = computed(() => Object.keys(userDecisions.value).length)
const correctCaseCount = computed(() =>
  GDP_INCLUSION_CASES.filter((c) => {
    const pick = userDecisions.value[c.id]
    if (!pick) return false
    if (c.includedInGdp === 'inventory-exception') return pick === 'included'
    return pick === c.includedInGdp
  }).length
)

function pickDecision(id: string, choice: 'included' | 'excluded') {
  userDecisions.value = { ...userDecisions.value, [id]: choice }
  emit('complete')
}

// Tab 2: Value Added Chain
const wheatPrice = ref(100)
const flourPrice = ref(150)
const breadPrice = ref(180)

watch(wheatPrice, (val) => {
  if (flourPrice.value < val) flourPrice.value = val
})
watch(flourPrice, (val) => {
  if (breadPrice.value < val) breadPrice.value = val
})

const valueAddedSummary = computed(() =>
  computeValueAddedChain(wheatPrice.value, flourPrice.value, breadPrice.value)
)

// Tab 3: Income Waterfall (Barry the Barber)
const barryGdp = ref(BARRY_BARBER_DEFAULT.gdp)
const barryDepreciation = ref(BARRY_BARBER_DEFAULT.depreciation)
const barrySalesTax = ref(BARRY_BARBER_DEFAULT.indirectBusinessTaxes)
const barryRetained = ref(BARRY_BARBER_DEFAULT.retainedEarnings)
const barryPersonalTax = ref(BARRY_BARBER_DEFAULT.personalTaxes)

const waterfallResult = computed(() =>
  computeIncomeWaterfall({
    ...BARRY_BARBER_DEFAULT,
    gdp: barryGdp.value,
    depreciation: barryDepreciation.value,
    indirectBusinessTaxes: barrySalesTax.value,
    retainedEarnings: barryRetained.value,
    personalTaxes: barryPersonalTax.value
  })
)

const waterfallBars = computed(() => {
  const r = waterfallResult.value
  const maxVal = Math.max(r.gdp, 100)
  return [
    { label: 'GDP 國內生產毛額', value: r.gdp, color: '#4f46e5', note: '當期總營收' },
    { label: 'NNP 國民生產淨額', value: r.nnp, color: '#6366f1', note: `扣除折舊 ${formatCh23Usd(barryDepreciation.value)}` },
    { label: 'NI 國民所得', value: r.nationalIncome, color: '#0ea5e9', note: '與 NNP 僅差統計誤差' },
    { label: 'PI 個人所得', value: r.personalIncome, color: '#10b981', note: `扣營業稅與保留盈餘` },
    { label: 'DPI 可支配個人所得', value: r.disposablePersonalIncome, color: '#f59e0b', note: `扣個人所得稅 ${formatCh23Usd(barryPersonalTax.value)}` }
  ].map((b) => ({
    ...b,
    widthPct: Math.max(0, Math.min(100, (b.value / maxVal) * 100))
  }))
})

function resetDefaults() {
  userDecisions.value = {}
  wheatPrice.value = 100
  flourPrice.value = 150
  breadPrice.value = 180
  barryGdp.value = BARRY_BARBER_DEFAULT.gdp
  barryDepreciation.value = BARRY_BARBER_DEFAULT.depreciation
  barrySalesTax.value = BARRY_BARBER_DEFAULT.indirectBusinessTaxes
  barryRetained.value = BARRY_BARBER_DEFAULT.retainedEarnings
  barryPersonalTax.value = BARRY_BARBER_DEFAULT.personalTaxes
}
</script>

<template>
  <section
    id="sec-gdp-measurement"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">核心定義 · GDP 衡量規則</UBadge>
          <UBadge color="secondary" variant="soft" size="sm">附加價值與所得階梯</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          哪些交易算進 GDP？拆解定義、存貨特例與五大所得指標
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

    <!-- Self-contained Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 統計局新人的難題與「結婚讓 GDP 下降」的悖論
      </div>
      假設你是國家統計局的新進分析師，任務是算出全國一整年的經濟產出。你立刻遇到一連串棘手問題：蘋果和柳丁怎麼相加？二手車轉售算不算？小琳和阿德結婚後，阿德依然每週幫家裡割草但不再收費，這筆服務還算 GDP 嗎？答案全藏在 GDP 的精確定義裡：<strong>在特定期間內、一國境內所生產之所有最終財貨與勞務的市場價值</strong>（每季公布的 GDP 通常會「年化 × 4」並做季節調整，以消除年底購物旺季干擾）。
    </div>

    <div class="mt-5">
      <UTabs v-model="activeTab" :items="tabItems" color="primary" @update:model-value="emit('complete')">
        <template #content="{ item }">
          <!-- TAB 1: 7-Phrase GDP Inclusion Checker -->
          <div v-if="item.value === 'definition'" class="pt-4 space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400">
                逐一審核以下 9 個生活情境，判斷該筆活動是否計入<strong>本國當期 GDP</strong>（存貨增加請選「計入 GDP」）：
              </p>
              <UBadge :color="correctCaseCount === GDP_INCLUSION_CASES.length ? 'success' : 'primary'" variant="subtle">
                進度 {{ selectedCaseCount }}/{{ GDP_INCLUSION_CASES.length }} · 正確 {{ correctCaseCount }} 題
              </UBadge>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div
                v-for="c in GDP_INCLUSION_CASES"
                :key="c.id"
                class="rounded-xl border p-3.5 flex flex-col justify-between gap-3 transition-colors"
                :class="
                  !userDecisions[c.id]
                    ? 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40'
                    : (c.includedInGdp === 'excluded' ? userDecisions[c.id] === 'excluded' : userDecisions[c.id] === 'included')
                      ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/30'
                      : 'border-rose-300 dark:border-rose-700 bg-rose-50/40 dark:bg-rose-950/30'
                "
              >
                <div class="space-y-1.5">
                  <UBadge color="neutral" variant="soft" size="xs">{{ c.phraseLabel }}</UBadge>
                  <div class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ c.title }}</div>
                  <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">{{ c.scenario }}</p>
                </div>

                <div class="space-y-2">
                  <div class="flex flex-wrap gap-2">
                    <UButton
                      size="xs"
                      :color="userDecisions[c.id] === 'included' ? (c.includedInGdp !== 'excluded' ? 'success' : 'error') : 'neutral'"
                      :variant="userDecisions[c.id] === 'included' ? 'solid' : 'outline'"
                      @click="pickDecision(c.id, 'included')"
                    >
                      計入當期 GDP
                    </UButton>
                    <UButton
                      size="xs"
                      :color="userDecisions[c.id] === 'excluded' ? (c.includedInGdp === 'excluded' ? 'success' : 'error') : 'neutral'"
                      :variant="userDecisions[c.id] === 'excluded' ? 'solid' : 'outline'"
                      @click="pickDecision(c.id, 'excluded')"
                    >
                      不計入當期 GDP
                    </UButton>
                  </div>
                  <p
                    v-if="userDecisions[c.id]"
                    class="text-xs leading-relaxed"
                    :class="
                      (c.includedInGdp === 'excluded' ? userDecisions[c.id] === 'excluded' : userDecisions[c.id] === 'included')
                        ? 'text-emerald-800 dark:text-emerald-300'
                        : 'text-rose-800 dark:text-rose-300'
                    "
                  >
                    {{ c.explanation }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- TAB 2: Value Added vs Double Counting -->
          <div v-else-if="item.value === 'value-added'" class="pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
            <div class="lg:col-span-5 min-w-0 space-y-4">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-4">
                <div class="text-sm font-bold text-slate-800 dark:text-stone-200">
                  小麥 → 麵粉 → 麵包：調整各階段售價
                </div>

                <div class="space-y-1.5">
                  <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <span class="font-medium text-slate-700 dark:text-stone-300">1. 小麥農夫賣給麵粉廠</span>
                    <span class="font-bold text-amber-700 dark:text-amber-300">{{ formatCh23Usd(wheatPrice) }}</span>
                  </div>
                  <USlider
                    v-model="wheatPrice"
                    :min="20"
                    :max="200"
                    :step="10"
                    color="secondary"
                    @update:model-value="emit('complete')"
                  />
                </div>

                <div class="space-y-1.5">
                  <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <span class="font-medium text-slate-700 dark:text-stone-300">2. 麵粉廠賣給麵包店</span>
                    <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh23Usd(flourPrice) }}</span>
                  </div>
                  <USlider
                    v-model="flourPrice"
                    :min="wheatPrice"
                    :max="260"
                    :step="10"
                    color="primary"
                    @update:model-value="emit('complete')"
                  />
                </div>

                <div class="space-y-1.5">
                  <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <span class="font-medium text-slate-700 dark:text-stone-300">3. 麵包店賣給消費者（最終財）</span>
                    <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ formatCh23Usd(breadPrice) }}</span>
                  </div>
                  <USlider
                    v-model="breadPrice"
                    :min="flourPrice"
                    :max="320"
                    :step="10"
                    color="success"
                    @update:model-value="emit('complete')"
                  />
                </div>
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35 p-3">
                  <div class="text-xs font-medium text-emerald-700 dark:text-emerald-300">正確 GDP（附加價值總和）</div>
                  <div class="mt-1 text-xl font-extrabold text-emerald-900 dark:text-emerald-200">
                    {{ formatCh23Usd(valueAddedSummary.totalValueAdded) }}
                  </div>
                  <div class="text-xs text-emerald-700/80 dark:text-emerald-300/80">= 最終麵包售價</div>
                </div>
                <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/60 dark:bg-rose-950/35 p-3">
                  <div class="text-xs font-medium text-rose-700 dark:text-rose-300">錯誤直接加總（重複計算）</div>
                  <div class="mt-1 text-xl font-extrabold text-rose-900 dark:text-rose-200">
                    {{ formatCh23Usd(valueAddedSummary.naiveDoubleCountedSum) }}
                  </div>
                  <div class="text-xs text-rose-700/80 dark:text-rose-300/80">
                    高估 {{ formatCh23Usd(valueAddedSummary.overcountAmount) }}
                  </div>
                </div>
              </div>
            </div>

            <div class="lg:col-span-7 min-w-0 space-y-3">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
                <div class="text-xs font-semibold text-slate-600 dark:text-stone-400 mb-2">
                  附加價值（Value Added = 產出售價 − 中間投入成本）堆疊圖
                </div>
                <svg
                  viewBox="0 0 440 190"
                  class="w-full h-auto max-w-full select-none"
                  role="img"
                  aria-label="三階段生產附加價值堆疊對照圖"
                >
                  <!-- Stacked Final GDP Bar -->
                  <text x="16" y="34" class="fill-slate-800 dark:fill-stone-200 font-bold" style="font-size: 12px;">
                    正確計法：各階段附加價值相加 = {{ formatCh23Usd(valueAddedSummary.finalGdp) }}
                  </text>
                  <g transform="translate(16, 46)">
                    <rect
                      x="0"
                      y="0"
                      :width="(valueAddedSummary.stages[0].valueAdded / Math.max(valueAddedSummary.finalGdp, 1)) * 408"
                      height="36"
                      rx="4"
                      fill="#f59e0b"
                    />
                    <rect
                      :x="(valueAddedSummary.stages[0].valueAdded / Math.max(valueAddedSummary.finalGdp, 1)) * 408"
                      y="0"
                      :width="(valueAddedSummary.stages[1].valueAdded / Math.max(valueAddedSummary.finalGdp, 1)) * 408"
                      height="36"
                      rx="4"
                      fill="#6366f1"
                    />
                    <rect
                      :x="((valueAddedSummary.stages[0].valueAdded + valueAddedSummary.stages[1].valueAdded) / Math.max(valueAddedSummary.finalGdp, 1)) * 408"
                      y="0"
                      :width="(valueAddedSummary.stages[2].valueAdded / Math.max(valueAddedSummary.finalGdp, 1)) * 408"
                      height="36"
                      rx="4"
                      fill="#10b981"
                    />
                  </g>

                  <!-- Legend -->
                  <g transform="translate(16, 98)">
                    <rect x="0" y="0" width="12" height="12" rx="2" fill="#f59e0b" />
                    <text x="18" y="10" class="fill-slate-700 dark:fill-stone-200" style="font-size: 11px;">
                      農夫 +{{ formatCh23Usd(valueAddedSummary.stages[0].valueAdded) }}
                    </text>

                    <rect x="130" y="0" width="12" height="12" rx="2" fill="#6366f1" />
                    <text x="148" y="10" class="fill-slate-700 dark:fill-stone-200" style="font-size: 11px;">
                      麵粉廠 +{{ formatCh23Usd(valueAddedSummary.stages[1].valueAdded) }}
                    </text>

                    <rect x="275" y="0" width="12" height="12" rx="2" fill="#10b981" />
                    <text x="293" y="10" class="fill-slate-700 dark:fill-stone-200" style="font-size: 11px;">
                      麵包店 +{{ formatCh23Usd(valueAddedSummary.stages[2].valueAdded) }}
                    </text>
                  </g>

                  <!-- Naive bar comparison -->
                  <text x="16" y="138" class="fill-rose-700 dark:fill-rose-300 font-bold" style="font-size: 12px;">
                    若把中間財全加總：{{ formatCh23Usd(wheatPrice) }} + {{ formatCh23Usd(flourPrice) }} + {{ formatCh23Usd(breadPrice) }} = {{ formatCh23Usd(valueAddedSummary.naiveDoubleCountedSum) }}（重複計算！）
                  </text>
                  <rect x="16" y="148" width="408" height="24" rx="4" fill="var(--econ-svg-area-rose)" stroke="#fb7185" stroke-width="1.5" />
                  <rect
                    x="16"
                    y="148"
                    :width="(valueAddedSummary.finalGdp / Math.max(valueAddedSummary.naiveDoubleCountedSum, 1)) * 408"
                    height="24"
                    rx="4"
                    fill="#10b981"
                  />
                  <text x="24" y="164" class="fill-white font-bold" style="font-size: 11px;">真實 GDP</text>
                  <text x="416" y="164" text-anchor="end" class="fill-rose-700 dark:fill-rose-300 font-bold" style="font-size: 11px;">
                    重複灌水 {{ formatCh23Usd(valueAddedSummary.overcountAmount) }}
                  </text>
                </svg>
              </div>

              <div class="w-full overflow-x-auto">
                <table class="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr class="border-b border-stone-200 dark:border-stone-800 text-slate-500 dark:text-stone-400">
                      <th class="py-2 pr-3 font-semibold">階段與生產者</th>
                      <th class="py-2 px-3 font-semibold text-right">產出售價</th>
                      <th class="py-2 px-3 font-semibold text-right">中間投入</th>
                      <th class="py-2 pl-3 font-semibold text-right">附加價值</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="s in valueAddedSummary.stages"
                      :key="s.stage"
                      class="border-b border-stone-100 dark:border-stone-800/80"
                    >
                      <td class="py-2 pr-3 font-medium text-slate-800 dark:text-stone-200">{{ s.producer }}</td>
                      <td class="py-2 px-3 text-right text-slate-700 dark:text-stone-300">{{ formatCh23Usd(s.outputPrice) }}</td>
                      <td class="py-2 px-3 text-right text-slate-500 dark:text-stone-400">{{ formatCh23Usd(s.intermediateCost) }}</td>
                      <td class="py-2 pl-3 text-right font-bold text-emerald-700 dark:text-emerald-300">{{ formatCh23Usd(s.valueAdded) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- TAB 3: Other Measures of Income Waterfall -->
          <div v-else class="pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
            <div class="lg:col-span-5 min-w-0 space-y-3">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3.5">
                <div class="text-sm font-bold text-slate-800 dark:text-stone-200">
                  巴瑞理髮店一日帳本（調整各項扣除額）
                </div>
                <p class="text-xs text-slate-600 dark:text-stone-400">
                  理髮師巴瑞一天收了 {{ formatCh23Usd(barryGdp) }} 剪髮費，觀察從 GDP 一路扣減到「真正能自由花用的可支配個人所得」的過程：
                </p>

                <div class="space-y-1">
                  <div class="flex flex-wrap justify-between text-xs">
                    <span class="text-slate-700 dark:text-stone-300">單日理髮營收（GDP）</span>
                    <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh23Usd(barryGdp) }}</span>
                  </div>
                  <USlider v-model="barryGdp" :min="200" :max="600" :step="20" color="primary" @update:model-value="emit('complete')" />
                </div>

                <div class="space-y-1">
                  <div class="flex flex-wrap justify-between text-xs">
                    <span class="text-slate-700 dark:text-stone-300">設備折舊（Depreciation）</span>
                    <span class="font-bold text-slate-700 dark:text-stone-300">-{{ formatCh23Usd(barryDepreciation) }}</span>
                  </div>
                  <USlider v-model="barryDepreciation" :min="0" :max="120" :step="10" color="neutral" @update:model-value="emit('complete')" />
                </div>

                <div class="space-y-1">
                  <div class="flex flex-wrap justify-between text-xs">
                    <span class="text-slate-700 dark:text-stone-300">銷售稅／間接營業稅</span>
                    <span class="font-bold text-slate-700 dark:text-stone-300">-{{ formatCh23Usd(barrySalesTax) }}</span>
                  </div>
                  <USlider v-model="barrySalesTax" :min="0" :max="80" :step="10" color="neutral" @update:model-value="emit('complete')" />
                </div>

                <div class="space-y-1">
                  <div class="flex flex-wrap justify-between text-xs">
                    <span class="text-slate-700 dark:text-stone-300">企業保留盈餘（留待買新設備）</span>
                    <span class="font-bold text-slate-700 dark:text-stone-300">-{{ formatCh23Usd(barryRetained) }}</span>
                  </div>
                  <USlider v-model="barryRetained" :min="0" :max="150" :step="10" color="neutral" @update:model-value="emit('complete')" />
                </div>

                <div class="space-y-1">
                  <div class="flex flex-wrap justify-between text-xs">
                    <span class="text-slate-700 dark:text-stone-300">個人所得稅（Personal Taxes）</span>
                    <span class="font-bold text-amber-700 dark:text-amber-300">-{{ formatCh23Usd(barryPersonalTax) }}</span>
                  </div>
                  <USlider v-model="barryPersonalTax" :min="0" :max="120" :step="10" color="secondary" @update:model-value="emit('complete')" />
                </div>
              </div>
            </div>

            <div class="lg:col-span-7 min-w-0 space-y-3">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3">
                <div class="text-xs font-semibold text-slate-600 dark:text-stone-400">
                  國民所得會計五大指標階梯（從大到小）
                </div>

                <div v-for="bar in waterfallBars" :key="bar.label" class="space-y-1">
                  <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <span class="font-semibold text-slate-800 dark:text-stone-200">{{ bar.label }}</span>
                    <span class="font-bold text-slate-900 dark:text-stone-100">
                      {{ formatCh23Usd(bar.value) }}
                      <span class="text-xs font-normal text-slate-500 dark:text-stone-400 ml-1">({{ bar.note }})</span>
                    </span>
                  </div>
                  <div class="h-4 w-full rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden">
                    <div
                      class="h-full rounded-full transition-all duration-300"
                      :style="{ width: `${bar.widthPct}%`, backgroundColor: bar.color }"
                    />
                  </div>
                </div>
              </div>

              <UAlert
                color="primary"
                variant="subtle"
                icon="i-lucide-globe"
                title="GDP 與 GNP（國民生產毛額）的差別"
                description="GDP 採「屬地原則」（境內所有生產）；GNP 採「屬人原則」（本國永久居民在全球的總所得）。大多數國家的 GDP 與 GNP 非常接近，且景氣起伏趨勢高度一致。"
              />
            </div>
          </div>
        </template>
      </UTabs>
    </div>
  </section>
</template>
