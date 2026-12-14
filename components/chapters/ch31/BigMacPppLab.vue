<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  BIG_MAC_COUNTRIES,
  US_BIG_MAC_PRICE_2013,
  computeBigMacPpp,
  computeBigMacCrossRate
} from '~/utils/ch31Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref<string>('bigmac')
const tabs = [
  { label: '大麥克指數跨國實測', value: 'bigmac', icon: 'i-lucide-globe' },
  { label: 'PPP 的兩大現實限制', value: 'limitations', icon: 'i-lucide-shield-alert' }
]

const usBigMacPrice = ref<number>(US_BIG_MAC_PRICE_2013)
const selectedCountryId = ref<string>('japan')
const crossCountryAId = ref<string>('hungary')
const crossCountryBId = ref<string>('canada')

const allAnalyses = computed(() =>
  BIG_MAC_COUNTRIES.map(c => computeBigMacPpp(c, usBigMacPrice.value))
)

const selectedAnalysis = computed(
  () => allAnalyses.value.find(a => a.country.id === selectedCountryId.value) ?? allAnalyses.value[0]!
)

const crossCountryA = computed(
  () => BIG_MAC_COUNTRIES.find(c => c.id === crossCountryAId.value) ?? BIG_MAC_COUNTRIES[8]!
)
const crossCountryB = computed(
  () => BIG_MAC_COUNTRIES.find(c => c.id === crossCountryBId.value) ?? BIG_MAC_COUNTRIES[11]!
)
const crossRate = computed(() => computeBigMacCrossRate(crossCountryA.value, crossCountryB.value))

// Limitations tab
const activeLimitation = ref<'nontradable' | 'substitutes'>('nontradable')

function resetDefaults() {
  usBigMacPrice.value = US_BIG_MAC_PRICE_2013
  selectedCountryId.value = 'japan'
  crossCountryAId.value = 'hungary'
  crossCountryBId.value = 'canada'
  activeLimitation.value = 'nontradable'
}

function formatRate(val: number): string {
  return val >= 100 ? val.toFixed(0) : val >= 10 ? val.toFixed(1) : val.toFixed(2)
}
</script>

<template>
  <section
    id="sec-big-mac"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">實證檢驗 · 漢堡標準</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Big Mac Index &amp; Limits of PPP</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          大麥克指數與購買力平價的現實限制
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

    <div class="mt-3 rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 一顆麥當勞漢堡能預測全球匯率嗎？
      </div>
      《經濟學人》雜誌每隔一段時間就會蒐集全球各國麥當勞「大麥克漢堡」的當地售價，用這個配方幾乎相同的單一商品來檢驗<strong>購買力平價（PPP）</strong>。如果大麥克在美國賣 $4.37、在日本賣 320 日圓，PPP 預測匯率應為 73 日圓／美元，但現實市場卻是 91 日圓／美元！這顆漢堡告訴我們：PPP 是一個不錯的長期粗估，但現實世界仍存在兩大限制。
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

    <!-- Tab 1: Big Mac Index Explorer -->
    <div v-if="activeTab === 'bigmac'" class="mt-5 space-y-5">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <div class="lg:col-span-5 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
                <span class="font-semibold text-indigo-700 dark:text-indigo-300">美國大麥克基準售價</span>
                <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">${{ usBigMacPrice.toFixed(2) }}</span>
              </div>
              <USlider
                v-model="usBigMacPrice"
                :min="3.0"
                :max="7.0"
                :step="0.01"
                color="primary"
                @update:model-value="emit('complete')"
              />
            </div>

            <div class="pt-2 border-t border-stone-200 dark:border-stone-800 space-y-2">
              <div class="text-xs font-bold text-stone-700 dark:text-stone-300">點選國家檢視 PPP 預測 vs. 實際匯率</div>
              <div class="flex flex-wrap gap-1.5">
                <UButton
                  v-for="item in BIG_MAC_COUNTRIES"
                  :key="item.id"
                  size="xs"
                  :color="selectedCountryId === item.id ? 'primary' : 'neutral'"
                  :variant="selectedCountryId === item.id ? 'solid' : 'soft'"
                  @click="selectedCountryId = item.id; emit('complete')"
                >
                  {{ item.countryZh }}
                </UButton>
              </div>
            </div>
          </div>

          <!-- Selected Country Spotlight -->
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-sm font-bold text-indigo-950 dark:text-indigo-100">
                {{ selectedAnalysis.country.countryZh }}（{{ selectedAnalysis.country.currencyUnit }}）
              </span>
              <UBadge
                :color="selectedAnalysis.valuationPct > 5 ? 'warning' : selectedAnalysis.valuationPct < -5 ? 'primary' : 'success'"
                variant="soft"
                size="xs"
              >
                {{ selectedAnalysis.valuationLabelZh }}
              </UBadge>
            </div>
            <div class="grid grid-cols-2 gap-2 text-xs">
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-indigo-100 dark:border-indigo-900/60 p-2.5">
                <div class="text-stone-500 dark:text-stone-400">當地大麥克售價</div>
                <div class="font-mono font-bold text-stone-800 dark:text-stone-200 mt-0.5">
                  {{ selectedAnalysis.country.localPrice.toLocaleString() }} {{ selectedAnalysis.country.currencyUnit }}
                </div>
              </div>
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-indigo-100 dark:border-indigo-900/60 p-2.5">
                <div class="text-stone-500 dark:text-stone-400">折合美元售價</div>
                <div class="font-mono font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">
                  ${{ selectedAnalysis.impliedUsdPrice.toFixed(2) }}
                </div>
              </div>
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-indigo-100 dark:border-indigo-900/60 p-2.5">
                <div class="text-stone-500 dark:text-stone-400">PPP 預測匯率</div>
                <div class="font-mono font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
                  {{ formatRate(selectedAnalysis.predictedRatePerUsd) }} / $
                </div>
              </div>
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-indigo-100 dark:border-indigo-900/60 p-2.5">
                <div class="text-stone-500 dark:text-stone-400">市場實際匯率</div>
                <div class="font-mono font-bold text-amber-700 dark:text-amber-300 mt-0.5">
                  {{ formatRate(selectedAnalysis.country.actualRatePerUsd) }} / $
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-7 space-y-4 min-w-0">
          <!-- Valuation Deviation Bar Chart SVG -->
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
            <div class="text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">
              12 國貨幣相對美元之大麥克高估（+）／低估（−）幅度
            </div>
            <svg viewBox="0 0 460 275" class="w-full h-auto max-w-full select-none">
              <line x1="255" y1="12" x2="255" y2="258" stroke="var(--econ-svg-muted)" stroke-width="1.2" />
              <text x="175" y="12" text-anchor="middle" font-size="11" fill="var(--econ-svg-indigo-text)">← 相對美元低估</text>
              <text x="345" y="12" text-anchor="middle" font-size="11" fill="var(--econ-svg-amber-text)">相對美元高估 →</text>

              <g v-for="(item, idx) in allAnalyses" :key="item.country.id">
                <text
                  x="68"
                  :y="34 + idx * 20"
                  text-anchor="end"
                  font-size="11"
                  :font-weight="item.country.id === selectedCountryId ? '700' : '500'"
                  :fill="item.country.id === selectedCountryId ? '#312e81' : '#57534e'"
                >
                  {{ item.country.countryZh }}
                </text>
                <rect
                  :x="item.valuationPct >= 0 ? 255 : 255 - Math.min(160, Math.abs(item.valuationPct) * 1.9)"
                  :y="23 + idx * 20"
                  :width="Math.max(3, Math.min(160, Math.abs(item.valuationPct) * 1.9))"
                  height="13"
                  rx="3"
                  :fill="item.valuationPct >= 0 ? '#f59e0b' : '#6366f1'"
                  :opacity="item.country.id === selectedCountryId ? 1 : 0.72"
                />
                <text
                  :x="item.valuationPct >= 0 ? 260 + Math.min(160, Math.abs(item.valuationPct) * 1.9) : 250 - Math.min(160, Math.abs(item.valuationPct) * 1.9)"
                  :y="34 + idx * 20"
                  :text-anchor="item.valuationPct >= 0 ? 'start' : 'end'"
                  font-size="11"
                  font-weight="600"
                  fill="var(--econ-svg-text)"
                >
                  {{ item.valuationPct >= 0 ? '+' : '' }}{{ item.valuationPct }}%
                </text>
              </g>
            </svg>
          </div>

          <!-- Cross-Rate Mini Calculator -->
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-2.5">
            <div class="text-xs font-bold text-stone-800 dark:text-stone-200">
              兩國交叉匯率試算（例如：匈牙利福林 vs. 加拿大幣）
            </div>
            <div class="flex flex-wrap items-center gap-2 text-xs">
              <span class="text-stone-600 dark:text-stone-400">比較：</span>
              <UButton
                v-for="pair in [
                  { a: 'hungary', b: 'canada', label: '匈牙利 / 加拿大' },
                  { a: 'japan', b: 'britain', label: '日本 / 英國' },
                  { a: 'mexico', b: 'euro-area', label: '墨西哥 / 歐元區' }
                ]"
                :key="pair.label"
                size="xs"
                :color="crossCountryAId === pair.a && crossCountryBId === pair.b ? 'primary' : 'neutral'"
                :variant="crossCountryAId === pair.a && crossCountryBId === pair.b ? 'solid' : 'soft'"
                @click="crossCountryAId = pair.a; crossCountryBId = pair.b; emit('complete')"
              >
                {{ pair.label }}
              </UButton>
            </div>
            <div class="grid grid-cols-2 gap-3 text-xs pt-1">
              <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 p-2.5">
                <div class="text-stone-500 dark:text-stone-400">PPP 預測交叉匯率</div>
                <div class="font-mono font-bold text-emerald-700 dark:text-emerald-300 text-sm mt-0.5">
                  {{ crossRate.predictedCrossRate }} {{ crossCountryA.currencyUnit }} / {{ crossCountryB.currencyUnit }}
                </div>
              </div>
              <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 p-2.5">
                <div class="text-stone-500 dark:text-stone-400">市場實際交叉匯率</div>
                <div class="font-mono font-bold text-amber-700 dark:text-amber-300 text-sm mt-0.5">
                  {{ crossRate.actualCrossRate }} {{ crossCountryA.currencyUnit }} / {{ crossCountryB.currencyUnit }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 2: Two Limitations of PPP -->
    <div v-else class="mt-5 space-y-4">
      <div class="flex flex-wrap gap-2">
        <UButton
          size="sm"
          :color="activeLimitation === 'nontradable' ? 'primary' : 'neutral'"
          :variant="activeLimitation === 'nontradable' ? 'solid' : 'soft'"
          @click="activeLimitation = 'nontradable'; emit('complete')"
        >
          限制一：許多商品無法跨國貿易（巴黎理髮）
        </UButton>
        <UButton
          size="sm"
          :color="activeLimitation === 'substitutes' ? 'warning' : 'neutral'"
          :variant="activeLimitation === 'substitutes' ? 'solid' : 'soft'"
          @click="activeLimitation = 'substitutes'; emit('complete')"
        >
          限制二：可貿易商品並非完全替代品（德系車 vs. 美系車）
        </UButton>
      </div>

      <div v-if="activeLimitation === 'nontradable'" class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-stone-300">
        <div class="font-bold text-indigo-900 dark:text-indigo-200">為什麼巴黎剪頭髮比紐約貴，卻沒人去套利？</div>
        <p class="leading-relaxed">
          理髮、餐廳內用、房屋租金與現地服務屬於<strong>不可貿易財（Non-tradable Goods）</strong>。即使巴黎理髮比紐約貴一倍，消費者不太可能專程搭飛機去紐約剪頭髮，理髮師也很難大規模跨國移動。由於套利成本過高，這類商品的跨國價差會長期存在——這也是大麥克（內含當地店租與員工薪資）在不同國家折合美元價格有所落差的重要原因。
        </p>
      </div>

      <div v-else class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-4 space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-stone-300">
        <div class="font-bold text-amber-900 dark:text-amber-200">同樣是汽車，為什麼德國車漲價時大家不全部改買美國車？</div>
        <p class="leading-relaxed">
          即使商品可以輕鬆裝船跨國運輸，不同國家生產的產品往往<strong>不是完全替代品（Imperfect Substitutes）</strong>。有些消費者偏愛德國車的操控感，有些偏愛美國車的空間。當德國車突然大受歡迎導致相對價格上升時，並不會出現無風險套利機會把價格拉回一致，因此實質匯率會隨偏好與供給衝擊而波動。
        </p>
      </div>

      <UAlert
        color="success"
        variant="subtle"
        icon="i-lucide-compass"
        title="總結：PPP 雖不完美，卻是長期匯率的重要錨點"
        description="只要實質匯率偏離購買力平價太遠，跨國移動商品的誘因就會大幅增強。因此實質匯率的變動通常較小或屬暫時性；長期且劇烈的名目匯率走勢，背後幾乎都反映兩國物價與通膨水準的差異。"
      />
    </div>
  </section>
</template>
