<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  analyzeNominalExchangeRate,
  computeRealExchangeRate,
  REAL_RATE_PRESETS
} from '~/utils/ch31Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref<string>('real')
const tabs = [
  { label: '實質匯率比價實驗室', value: 'real', icon: 'i-lucide-shopping-basket' },
  { label: '名目匯率升貶與影響', value: 'nominal', icon: 'i-lucide-coins' },
  { label: '單一貨幣權衡（歐元）', value: 'euro', icon: 'i-lucide-landmark' }
]

// Nominal exchange rate lab (yen per dollar, base = 80)
const yenPerDollar = ref<number>(80)
const nominalAnalysis = computed(() => analyzeNominalExchangeRate(yenPerDollar.value, 80))

const stakeholderEffects = computed(() => {
  const status = nominalAnalysis.value.domesticStatus
  if (status === 'appreciated') {
    return [
      { group: '美國製造業出口商', mood: '受損', color: 'error' as const, note: '美元變貴，外國買家購買美國貨的成本上升，出口減少。' },
      { group: '赴日旅遊的美國人', mood: '受惠', color: 'success' as const, note: '每 1 美元可換到更多日圓，在海外住宿與購物變便宜。' },
      { group: '持有美債的海外基金', mood: '受惠', color: 'success' as const, note: '美元資產換回本國貨幣時，帳面價值上升。' },
      { group: '計畫赴美旅遊的外國客', mood: '受損', color: 'error' as const, note: '外幣換到的美元變少，赴美旅遊負擔加重。' }
    ]
  }
  if (status === 'depreciated') {
    return [
      { group: '美國製造業出口商', mood: '受惠', color: 'success' as const, note: '美元變便宜，美國產品在外國市場更有價格競爭力。' },
      { group: '赴日旅遊的美國人', mood: '受損', color: 'error' as const, note: '每 1 美元換到的日圓變少，出國旅費變貴。' },
      { group: '持有美債的海外基金', mood: '受損', color: 'error' as const, note: '美元資產換回外幣時發生匯損。' },
      { group: '計畫赴美旅遊的外國客', mood: '受惠', color: 'success' as const, note: '外幣可換得更多美元，赴美消費更划算。' }
    ]
  }
  return [
    { group: '美國製造業出口商', mood: '基準', color: 'neutral' as const, note: '拖曳上方滑桿觀察美元升值或貶值如何改變出口競爭力。' },
    { group: '赴日旅遊的美國人', mood: '基準', color: 'neutral' as const, note: '1 美元目前可換得 80 日圓。' },
    { group: '持有美債的海外基金', mood: '基準', color: 'neutral' as const, note: '匯率尚未偏離基準水準。' },
    { group: '計畫赴美旅遊的外國客', mood: '基準', color: 'neutral' as const, note: '每 1 日圓目前可換得 0.0125 美元。' }
  ]
})

// Real exchange rate lab
const presetId = ref<string>(REAL_RATE_PRESETS[0]!.id)
const activePreset = computed(
  () => REAL_RATE_PRESETS.find(p => p.id === presetId.value) ?? REAL_RATE_PRESETS[0]!
)

const realNominalRate = ref<number>(REAL_RATE_PRESETS[0]!.nominalRate)
const domesticPrice = ref<number>(REAL_RATE_PRESETS[0]!.domesticPrice)
const foreignPrice = ref<number>(REAL_RATE_PRESETS[0]!.foreignPrice)

const realResult = computed(() =>
  computeRealExchangeRate(realNominalRate.value, domesticPrice.value, foreignPrice.value)
)

function selectPreset(id: string) {
  const found = REAL_RATE_PRESETS.find(p => p.id === id)
  if (!found) return
  presetId.value = found.id
  realNominalRate.value = found.nominalRate
  domesticPrice.value = found.domesticPrice
  foreignPrice.value = found.foreignPrice
  emit('complete')
}

function resetDefaults() {
  yenPerDollar.value = 80
  selectPreset(REAL_RATE_PRESETS[0]!.id)
}

// Balance scale tilt angle (-18 to +18 deg) based on real exchange rate
const scaleTiltDeg = computed(() => {
  const diff = realResult.value.realExchangeRate - 1
  return Math.max(-18, Math.min(18, diff * 20))
})
</script>

<template>
  <section
    id="sec-exchange-rates"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">國際價格 · 匯率機制</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Nominal &amp; Real Exchange Rates</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          名目與實質匯率實驗室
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

    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 邁阿密還是坎昆？美國米還是日本米？
      </div>
      當食品公司決定要採購美國米（每蒲式耳 $100）還是日本米（每蒲式耳 16,000 日圓），或者你正在比較邁阿密（美元計價）與坎昆（披索計價）的海邊飯店時，單看銀行的<strong>名目匯率（Nominal Exchange Rate）</strong>並不夠，必須把兩國商品換算成同一種貨幣來比較——這就是決定一國商品競爭力的<strong>實質匯率（Real Exchange Rate）</strong>。
    </div>

    <div class="mt-5">
      <UTabs
        v-model="activeTab"
        :items="tabs"
        color="primary"
        variant="pill"
        @update:model-value="emit('complete')"
      />
    </div>

    <!-- Tab 1: Real Exchange Rate Lab -->
    <div v-if="activeTab === 'real'" class="mt-5 space-y-4">
      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="p in REAL_RATE_PRESETS"
          :key="p.id"
          size="xs"
          :color="presetId === p.id ? 'primary' : 'neutral'"
          :variant="presetId === p.id ? 'solid' : 'soft'"
          @click="selectPreset(p.id)"
        >
          {{ p.label }}
        </UButton>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <div class="lg:col-span-6 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
                <span class="font-semibold text-indigo-700 dark:text-indigo-300">
                  名目匯率 e（{{ activePreset.foreignCurrency }} / {{ activePreset.domesticCurrency }}）
                </span>
                <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ realNominalRate }}</span>
              </div>
              <USlider
                v-model="realNominalRate"
                :min="activePreset.nominalMin"
                :max="activePreset.nominalMax"
                :step="activePreset.nominalStep"
                color="primary"
                @update:model-value="emit('complete')"
              />
            </div>

            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
                <span class="font-semibold text-emerald-700 dark:text-emerald-300">{{ activePreset.domesticItem }}（P）</span>
                <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                  {{ domesticPrice }} {{ activePreset.domesticCurrency }}
                </span>
              </div>
              <USlider
                v-model="domesticPrice"
                :min="activePreset.pMin"
                :max="activePreset.pMax"
                :step="activePreset.pStep"
                color="success"
                @update:model-value="emit('complete')"
              />
            </div>

            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
                <span class="font-semibold text-amber-700 dark:text-amber-300">{{ activePreset.foreignItem }}（P*）</span>
                <span class="font-mono font-bold text-amber-700 dark:text-amber-300">
                  {{ foreignPrice.toLocaleString() }} {{ activePreset.foreignCurrency }}
                </span>
              </div>
              <USlider
                v-model="foreignPrice"
                :min="activePreset.pStarMin"
                :max="activePreset.pStarMax"
                :step="activePreset.pStarStep"
                color="warning"
                @update:model-value="emit('complete')"
              />
            </div>
          </div>

          <UAlert
            :color="realResult.competitiveness === 'domestic-cheaper' ? 'success' : realResult.competitiveness === 'foreign-cheaper' ? 'error' : 'neutral'"
            variant="subtle"
            icon="i-lucide-trending-up"
            title="對淨出口（NX）的實質影響"
            :description="realResult.nxDirectionZh"
          />
        </div>

        <div class="lg:col-span-6 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
            <div class="text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">
              公式：實質匯率 ε = (e × P) / P*
            </div>

            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 text-center space-y-1 mb-3">
              <div class="text-xs text-stone-500 dark:text-stone-400 font-mono">
                ({{ realNominalRate }} × {{ domesticPrice }}) / {{ foreignPrice.toLocaleString() }}
                = {{ realResult.domesticPriceInForeignCurrency.toLocaleString() }} / {{ foreignPrice.toLocaleString() }}
              </div>
              <div class="text-2xl font-mono font-bold text-indigo-700 dark:text-indigo-300">
                ε = {{ realResult.realExchangeRate }}
              </div>
              <div class="text-xs text-stone-600 dark:text-stone-400">{{ activePreset.unitLabel }}</div>
            </div>

            <!-- Interactive Balance Scale SVG -->
            <svg viewBox="0 0 360 155" class="w-full h-auto max-w-full select-none">
              <polygon points="180,126 164,148 196,148" fill="var(--econ-svg-muted)" />
              <g :transform="`rotate(${scaleTiltDeg} 180 96)`">
                <line x1="65" y1="96" x2="295" y2="96" stroke="var(--econ-svg-axis)" stroke-width="4" stroke-linecap="round" />
                <circle cx="180" cy="96" r="6" fill="#4f46e5" />

                <!-- Left pan: Domestic item converted to foreign currency -->
                <rect x="30" y="42" width="110" height="44" rx="8" fill="var(--econ-svg-area-indigo)" stroke="#6366f1" stroke-width="1.5" />
                <text x="85" y="60" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">
                  本國商品折合外幣
                </text>
                <text x="85" y="77" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">
                  {{ realResult.domesticPriceInForeignCurrency.toLocaleString() }} {{ activePreset.foreignCurrency }}
                </text>

                <!-- Right pan: Foreign item -->
                <rect x="220" y="42" width="110" height="44" rx="8" fill="var(--econ-svg-area-amber)" stroke="#f59e0b" stroke-width="1.5" />
                <text x="275" y="60" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">
                  外國商品價格
                </text>
                <text x="275" y="77" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">
                  {{ foreignPrice.toLocaleString() }} {{ activePreset.foreignCurrency }}
                </text>
              </g>
              <text x="180" y="18" text-anchor="middle" font-size="11" font-weight="600" fill="var(--econ-svg-muted)">
                {{ realResult.realExchangeRate < 1 ? '本國商品較便宜（ε < 1）' : realResult.realExchangeRate > 1 ? '本國商品較昂貴（ε > 1）' : '兩國商品實質等價（ε = 1）' }}
              </text>
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 2: Nominal Exchange Rate & Appreciation/Depreciation -->
    <div v-else-if="activeTab === 'nominal'" class="mt-5 space-y-4">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-sm font-bold text-stone-800 dark:text-stone-200">
            調整名目匯率（基準值：80 日圓／美元）
          </span>
          <div class="flex flex-wrap gap-1.5">
            <UButton size="xs" variant="soft" color="error" @click="yenPerDollar = 70; emit('complete')">
              貶值至 70
            </UButton>
            <UButton size="xs" variant="soft" color="neutral" @click="yenPerDollar = 80; emit('complete')">
              基準 80
            </UButton>
            <UButton size="xs" variant="soft" color="success" @click="yenPerDollar = 90; emit('complete')">
              升值至 90
            </UButton>
            <UButton size="xs" variant="soft" color="primary" @click="yenPerDollar = 120; emit('complete')">
              強勢美元 120
            </UButton>
          </div>
        </div>

        <div>
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
            <span class="font-semibold text-indigo-700 dark:text-indigo-300">1 美元可兌換日圓數（e）</span>
            <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ yenPerDollar }} 日圓 / 美元</span>
          </div>
          <USlider
            v-model="yenPerDollar"
            :min="50"
            :max="150"
            :step="2"
            color="primary"
            @update:model-value="emit('complete')"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
            <div class="text-xs text-stone-500 dark:text-stone-400">美元狀態</div>
            <div class="mt-1 text-sm font-bold text-indigo-700 dark:text-indigo-300">{{ nominalAnalysis.domesticStatusZh }}</div>
            <div class="text-xs text-stone-500 dark:text-stone-400 font-mono mt-0.5">
              較基準 {{ nominalAnalysis.pctChangeFromBase >= 0 ? '+' : '' }}{{ nominalAnalysis.pctChangeFromBase }}%
            </div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
            <div class="text-xs text-stone-500 dark:text-stone-400">日圓狀態（必然相反）</div>
            <div class="mt-1 text-sm font-bold text-amber-700 dark:text-amber-300">{{ nominalAnalysis.foreignStatusZh }}</div>
            <div class="text-xs text-stone-500 dark:text-stone-400 mt-0.5">一種貨幣升值，另一種必貶值</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
            <div class="text-xs text-stone-500 dark:text-stone-400">倒數報價（美元 / 日圓）</div>
            <div class="mt-1 text-base font-mono font-bold text-stone-800 dark:text-stone-200">
              ${{ nominalAnalysis.rateDomesticPerForeign }}
            </div>
            <div class="text-xs text-stone-500 dark:text-stone-400 mt-0.5">1 / {{ yenPerDollar }} 美元可換 1 日圓</div>
          </div>
        </div>
      </div>

      <div>
        <h3 class="text-sm font-bold text-stone-800 dark:text-stone-200 mb-2">匯率變動時，不同群體誰開心、誰煩惱？</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div
            v-for="s in stakeholderEffects"
            :key="s.group"
            class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5"
          >
            <div class="flex items-center justify-between gap-2 mb-1">
              <span class="text-sm font-bold text-stone-800 dark:text-stone-200">{{ s.group }}</span>
              <UBadge :color="s.color" variant="subtle" size="xs">{{ s.mood }}</UBadge>
            </div>
            <p class="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">{{ s.note }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 3: Common Currency Trade-off (The Euro) -->
    <div v-else class="mt-5 space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 space-y-2">
          <div class="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-sm">
            <UIcon name="i-lucide-check-circle-2" class="size-4" />
            採用共同貨幣（如歐元）的好處
          </div>
          <ul class="space-y-1.5 text-xs sm:text-sm text-stone-700 dark:text-stone-300 list-disc pl-4 leading-relaxed">
            <li>消除跨國換匯手續費與匯率波動不確定性，大幅促進區域內貿易（如同美國 50 州共用美元）。</li>
            <li>有助於深化歐洲各國的經濟整合與共同政治認同。</li>
          </ul>
        </div>

        <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-4 space-y-2">
          <div class="flex items-center gap-2 text-rose-800 dark:text-rose-300 font-bold text-sm">
            <UIcon name="i-lucide-alert-triangle" class="size-4" />
            採用共同貨幣的代價
          </div>
          <ul class="space-y-1.5 text-xs sm:text-sm text-stone-700 dark:text-stone-300 list-disc pl-4 leading-relaxed">
            <li>整個歐元區只能有<strong>單一貨幣政策</strong>（由歐洲央行 ECB 統一決定），無法針對單一國家量身調整利率或匯率。</li>
            <li>2010–2012 年希臘主權債務危機時，因缺乏本國獨立貨幣與貶值空間，被迫採取劇烈加稅與刪減支出的財政緊縮。</li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>
