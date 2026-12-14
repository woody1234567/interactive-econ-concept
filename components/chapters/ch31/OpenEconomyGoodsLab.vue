<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  computeTradeBalance,
  computeVisaOfficerRoi,
  GOODS_TRANSACTION_SAMPLES,
  HISTORICAL_OPENNESS_SERIES
} from '~/utils/ch31Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref<string>('sandbox')
const tabs = [
  { label: '貿易餘額記帳沙盒', value: 'sandbox', icon: 'i-lucide-scale' },
  { label: '全球化趨勢圖表', value: 'history', icon: 'i-lucide-trending-up' },
  { label: '服務業「新出口」', value: 'services', icon: 'i-lucide-plane' }
]

const exportsVal = ref<number>(240)
const importsVal = ref<number>(220)
const selectedSampleId = ref<string>(GOODS_TRANSACTION_SAMPLES[0]!.id)
const selectedYear = ref<number>(2012)
const officersAdded = ref<number>(1)

const tradeResult = computed(() => computeTradeBalance(exportsVal.value, importsVal.value))
const selectedSample = computed(
  () => GOODS_TRANSACTION_SAMPLES.find(s => s.id === selectedSampleId.value) ?? GOODS_TRANSACTION_SAMPLES[0]!
)
const selectedHistoryPoint = computed(
  () => HISTORICAL_OPENNESS_SERIES.find(p => p.year === selectedYear.value) ?? HISTORICAL_OPENNESS_SERIES[HISTORICAL_OPENNESS_SERIES.length - 1]!
)
const visaRoi = computed(() => computeVisaOfficerRoi(officersAdded.value))

const nxDeterminants = [
  { title: '消費者偏好', desc: '國內外消費者對本國與外國商品的喜愛程度' },
  { title: '國內外物價', desc: '本國商品與外國商品各自的標價水準' },
  { title: '名目匯率', desc: '本國貨幣能兌換多少外國貨幣的比率' },
  { title: '國內外所得', desc: '本國與外國消費者的購買力與景氣好壞' },
  { title: '跨國運費', desc: '海運、空運與物流基礎建設的運輸成本' },
  { title: '貿易政策', desc: '關稅、進口配額與自由貿易協定等政府規範' }
]

function applySample(id: string) {
  const sample = GOODS_TRANSACTION_SAMPLES.find(s => s.id === id)
  if (!sample) return
  selectedSampleId.value = id
  if (sample.direction === 'export') {
    exportsVal.value = Math.min(500, exportsVal.value + sample.amountBillions)
  } else {
    importsVal.value = Math.min(500, importsVal.value + sample.amountBillions)
  }
  emit('complete')
}

function resetDefaults() {
  exportsVal.value = 240
  importsVal.value = 220
  selectedSampleId.value = GOODS_TRANSACTION_SAMPLES[0]!.id
  selectedYear.value = 2012
  officersAdded.value = 1
}

// SVG helpers for 1950-2012 Openness Chart (viewBox 0 0 460 250)
const chartW = 460
const chartH = 250
const padL = 44
const padR = 20
const padT = 22
const padB = 34

function xForYear(year: number): number {
  return padL + ((year - 1950) / (2012 - 1950)) * (chartW - padL - padR)
}

function yForPct(pct: number): number {
  return chartH - padB - (pct / 20) * (chartH - padT - padB)
}

const exportsPath = computed(() =>
  HISTORICAL_OPENNESS_SERIES.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xForYear(p.year).toFixed(1)} ${yForPct(p.exportsPctGdp).toFixed(1)}`).join(' ')
)

const importsPath = computed(() =>
  HISTORICAL_OPENNESS_SERIES.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xForYear(p.year).toFixed(1)} ${yForPct(p.importsPctGdp).toFixed(1)}`).join(' ')
)
</script>

<template>
  <section
    id="sec-open-goods"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">核心概念 · 國際商品流</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Exports, Imports &amp; Net Exports</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          開放經濟與商品貿易流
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
        背景故事 · 從買車、度假到一場籃球熱潮
      </div>
      當你決定買車時，可能會比較福特與豐田；規劃假期時，會猶豫要去佛羅里達還是墨西哥海灘；連外國旅客飛來現場看一場籃球賽、或海外球迷買一件球衣，都在無形中推動跨國貿易。不與世界往來的稱為<strong>封閉經濟體（Closed Economy）</strong>，而能自由買賣跨國商品與金融資產的則是<strong>開放經濟體（Open Economy）</strong>。讓我們先從跨國商品與服務的進出開始算起。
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

    <!-- Tab 1: Trade Balance Sandbox -->
    <div v-if="activeTab === 'sandbox'" class="mt-5 space-y-5">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <div class="lg:col-span-6 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-sm mb-1.5">
                <span class="font-semibold text-indigo-700 dark:text-indigo-300">出口總值（Exports, EX）</span>
                <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">${{ exportsVal }}B</span>
              </div>
              <USlider
                v-model="exportsVal"
                :min="0"
                :max="500"
                :step="10"
                color="primary"
                @update:model-value="emit('complete')"
              />
            </div>

            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-sm mb-1.5">
                <span class="font-semibold text-amber-700 dark:text-amber-300">進口總值（Imports, IM）</span>
                <span class="font-mono font-bold text-amber-700 dark:text-amber-300">${{ importsVal }}B</span>
              </div>
              <USlider
                v-model="importsVal"
                :min="0"
                :max="500"
                :step="10"
                color="warning"
                @update:model-value="emit('complete')"
              />
            </div>
          </div>

          <div class="space-y-2">
            <div class="text-xs font-semibold text-stone-600 dark:text-stone-400">
              點擊加入真實跨國交易事件，觀察淨出口變化：
            </div>
            <div class="flex flex-wrap gap-2">
              <UButton
                v-for="sample in GOODS_TRANSACTION_SAMPLES"
                :key="sample.id"
                size="xs"
                :color="sample.direction === 'export' ? 'primary' : 'warning'"
                :variant="selectedSampleId === sample.id ? 'solid' : 'soft'"
                @click="applySample(sample.id)"
              >
                {{ sample.direction === 'export' ? '出口 +' : '進口 +' }}${{ sample.amountBillions }}B · {{ sample.title }}
              </UButton>
            </div>
            <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 text-xs text-stone-600 dark:text-stone-400">
              <span class="font-bold text-stone-800 dark:text-stone-200">{{ selectedSample.title }}：</span>
              {{ selectedSample.description }}
            </div>
          </div>
        </div>

        <div class="lg:col-span-6 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span class="text-xs font-bold text-stone-600 dark:text-stone-400">淨出口（Net Exports / Trade Balance）</span>
              <UBadge
                :color="tradeResult.status === 'surplus' ? 'success' : tradeResult.status === 'deficit' ? 'error' : 'neutral'"
                variant="soft"
                size="sm"
              >
                {{ tradeResult.statusLabelZh }}
              </UBadge>
            </div>

            <div class="grid grid-cols-2 gap-3 mb-4">
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
                <div class="text-xs text-stone-500 dark:text-stone-400">公式：NX = EX − IM</div>
                <div
                  class="mt-1 text-xl sm:text-2xl font-mono font-bold"
                  :class="tradeResult.netExports > 0 ? 'text-emerald-600 dark:text-emerald-400' : tradeResult.netExports < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-stone-700 dark:text-stone-300'"
                >
                  {{ tradeResult.netExports >= 0 ? '+' : '' }}${{ tradeResult.netExports }}B
                </div>
              </div>
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
                <div class="text-xs text-stone-500 dark:text-stone-400">世界市場角色</div>
                <div class="mt-1 text-sm font-bold text-stone-800 dark:text-stone-200">
                  {{ tradeResult.status === 'surplus' ? '淨賣家（賣出大於買入）' : tradeResult.status === 'deficit' ? '淨買家（買入大於賣出）' : '買賣剛好打平' }}
                </div>
              </div>
            </div>

            <svg viewBox="0 0 360 120" class="w-full h-auto max-w-full select-none">
              <text x="8" y="28" font-size="11" font-weight="600" fill="var(--econ-svg-indigo-text)">出口 EX</text>
              <rect x="70" y="15" :width="Math.max(4, (exportsVal / 500) * 230)" height="18" rx="4" fill="#6366f1" />
              <text :x="76 + Math.max(4, (exportsVal / 500) * 230)" y="28" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">
                ${{ exportsVal }}B
              </text>

              <text x="8" y="64" font-size="11" font-weight="600" fill="var(--econ-svg-amber-text)">進口 IM</text>
              <rect x="70" y="51" :width="Math.max(4, (importsVal / 500) * 230)" height="18" rx="4" fill="#f59e0b" />
              <text :x="76 + Math.max(4, (importsVal / 500) * 230)" y="64" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">
                ${{ importsVal }}B
              </text>

              <line x1="70" y1="84" x2="345" y2="84" stroke="var(--econ-svg-grid)" stroke-dasharray="3 3" />
              <text x="8" y="106" font-size="11" font-weight="700" fill="var(--econ-svg-text)">淨出口 NX</text>
              <rect
                x="70"
                y="93"
                :width="Math.max(4, (Math.abs(tradeResult.netExports) / 500) * 230)"
                height="18"
                rx="4"
                :fill="tradeResult.netExports >= 0 ? '#10b981' : '#f43f5e'"
              />
              <text
                :x="76 + Math.max(4, (Math.abs(tradeResult.netExports) / 500) * 230)"
                y="106"
                font-size="11"
                font-weight="700"
                :fill="tradeResult.netExports >= 0 ? '#065f46' : '#9f1239'"
              >
                {{ tradeResult.netExports >= 0 ? '+' : '' }}${{ tradeResult.netExports }}B
              </text>
            </svg>
          </div>
        </div>
      </div>

      <div>
        <h3 class="text-sm font-bold text-stone-800 dark:text-stone-200 mb-2">影響一國淨出口（NX）的六大關鍵因素</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div
            v-for="item in nxDeterminants"
            :key="item.title"
            class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3"
          >
            <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300">{{ item.title }}</div>
            <p class="mt-1 text-xs text-stone-600 dark:text-stone-400 leading-relaxed">{{ item.desc }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 2: Historical Openness Trend -->
    <div v-else-if="activeTab === 'history'" class="mt-5 space-y-4">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <div class="lg:col-span-8 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span class="text-xs font-bold text-stone-700 dark:text-stone-300">美國進出口佔 GDP 比重演變（1950–2012）</span>
              <div class="flex items-center gap-3 text-xs">
                <span class="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-semibold">
                  <span class="h-2.5 w-2.5 rounded-full bg-amber-500" /> 進口 Imports
                </span>
                <span class="inline-flex items-center gap-1 text-indigo-700 dark:text-indigo-300 font-semibold">
                  <span class="h-2.5 w-2.5 rounded-full bg-indigo-600" /> 出口 Exports
                </span>
              </div>
            </div>

            <svg :viewBox="`0 0 ${chartW} ${chartH}`" class="w-full h-auto max-w-full select-none">
              <g v-for="tick in [0, 5, 10, 15, 20]" :key="tick">
                <line
                  :x1="padL"
                  :x2="chartW - padR"
                  :y1="yForPct(tick)"
                  :y2="yForPct(tick)"
                  stroke="var(--econ-svg-grid)"
                  stroke-dasharray="3 3"
                />
                <text :x="padL - 8" :y="yForPct(tick) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">
                  {{ tick }}%
                </text>
              </g>

              <g v-for="yr in [1950, 1965, 1980, 1995, 2010]" :key="yr">
                <text :x="xForYear(yr)" :y="chartH - 10" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)">
                  {{ yr }}
                </text>
              </g>

              <path :d="importsPath" fill="none" stroke="#f59e0b" stroke-width="2.5" />
              <path :d="exportsPath" fill="none" stroke="#4f46e5" stroke-width="2.5" />

              <line
                :x1="xForYear(selectedHistoryPoint.year)"
                :x2="xForYear(selectedHistoryPoint.year)"
                :y1="padT"
                :y2="chartH - padB"
                stroke="var(--econ-svg-axis)"
                stroke-width="1.2"
                stroke-dasharray="4 3"
              />
              <circle
                :cx="xForYear(selectedHistoryPoint.year)"
                :cy="yForPct(selectedHistoryPoint.importsPctGdp)"
                r="5"
                fill="#f59e0b"
                stroke="var(--econ-svg-point-stroke)"
                stroke-width="1.5"
              />
              <circle
                :cx="xForYear(selectedHistoryPoint.year)"
                :cy="yForPct(selectedHistoryPoint.exportsPctGdp)"
                r="5"
                fill="#4f46e5"
                stroke="var(--econ-svg-point-stroke)"
                stroke-width="1.5"
              />
            </svg>
          </div>
        </div>

        <div class="lg:col-span-4 space-y-3 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
            <div class="text-xs font-bold text-stone-700 dark:text-stone-300">選擇年份檢視全球化里程碑</div>
            <div class="flex flex-wrap gap-1.5">
              <UButton
                v-for="pt in HISTORICAL_OPENNESS_SERIES.filter(p => p.milestone)"
                :key="pt.year"
                size="xs"
                :color="selectedYear === pt.year ? 'primary' : 'neutral'"
                :variant="selectedYear === pt.year ? 'solid' : 'soft'"
                @click="selectedYear = pt.year; emit('complete')"
              >
                {{ pt.year }}
              </UButton>
            </div>

            <div class="grid grid-cols-2 gap-2 pt-2 border-t border-stone-200 dark:border-stone-800">
              <div class="rounded-lg bg-white dark:bg-stone-900 p-2.5 border border-stone-200 dark:border-stone-800">
                <div class="text-xs text-stone-500 dark:text-stone-400">出口 / GDP</div>
                <div class="text-lg font-mono font-bold text-indigo-700 dark:text-indigo-300">
                  {{ selectedHistoryPoint.exportsPctGdp }}%
                </div>
              </div>
              <div class="rounded-lg bg-white dark:bg-stone-900 p-2.5 border border-stone-200 dark:border-stone-800">
                <div class="text-xs text-stone-500 dark:text-stone-400">進口 / GDP</div>
                <div class="text-lg font-mono font-bold text-amber-700 dark:text-amber-300">
                  {{ selectedHistoryPoint.importsPctGdp }}%
                </div>
              </div>
            </div>

            <p v-if="selectedHistoryPoint.milestone" class="text-xs text-stone-700 dark:text-stone-300 leading-relaxed bg-white dark:bg-stone-900 rounded-lg p-3 border border-stone-200 dark:border-stone-800">
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ selectedHistoryPoint.year }} 年關鍵推動力：</span>
              {{ selectedHistoryPoint.milestone }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 3: Service "New Exports" -->
    <div v-else class="mt-5 space-y-4">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <div class="lg:col-span-6 space-y-3 min-w-0">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-stone-300">
            <div class="font-bold text-indigo-900 dark:text-indigo-200">為什麼外國人來觀光、留學或看球賽也算「出口」？</div>
            <p class="leading-relaxed">
              出口不只限於貨櫃裡裝載的汽車或機械。當海外旅客來訪入住飯店、留學生繳交大學學費、外國企業購買數位廣告，或海外球迷購買球衣與轉播授權時，都是「國內生產的服務賣給外國人」，在總體帳上全數計入服務業出口（New Exports）。
            </p>
            <div class="grid grid-cols-2 gap-2 pt-2">
              <div class="rounded-lg bg-white dark:bg-stone-900 p-2.5 border border-indigo-100 dark:border-indigo-900/60">
                <div class="text-xs text-stone-500 dark:text-stone-400">服務業年出口額</div>
                <div class="text-base font-mono font-bold text-indigo-700 dark:text-indigo-300">&gt; $6,000 億</div>
              </div>
              <div class="rounded-lg bg-white dark:bg-stone-900 p-2.5 border border-indigo-100 dark:border-indigo-900/60">
                <div class="text-xs text-stone-500 dark:text-stone-400">服務業貿易順差</div>
                <div class="text-base font-mono font-bold text-emerald-700 dark:text-emerald-300">+$1,790 億</div>
              </div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-6 space-y-3 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span class="font-bold text-stone-800 dark:text-stone-200">觀光簽證官投入與服務出口估算</span>
              <UBadge color="success" variant="soft" size="sm">
                每 $1 成本帶動 ${{ visaRoi.exportsPerCostDollar }} 出口
              </UBadge>
            </div>
            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
                <span class="text-stone-600 dark:text-stone-400">增派海外領事簽證官人數（平均每位旅客消費 $5,000）</span>
                <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ officersAdded }} 名</span>
              </div>
              <USlider
                v-model="officersAdded"
                :min="1"
                :max="10"
                :step="1"
                color="primary"
                @update:model-value="emit('complete')"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
                <div class="text-xs text-stone-500 dark:text-stone-400">政府年度人事成本</div>
                <div class="text-sm font-mono font-bold text-stone-800 dark:text-stone-200">
                  ${{ (visaRoi.annualCostUsd / 10000).toFixed(0) }} 萬
                </div>
              </div>
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
                <div class="text-xs text-stone-500 dark:text-stone-400">帶動觀光服務出口</div>
                <div class="text-sm font-mono font-bold text-emerald-700 dark:text-emerald-300">
                  ${{ (visaRoi.travelExportsUsd / 1000000).toFixed(0) }} 百萬
                </div>
              </div>
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
                <div class="text-xs text-stone-500 dark:text-stone-400">額外簽證規費收入</div>
                <div class="text-sm font-mono font-bold text-indigo-700 dark:text-indigo-300">
                  ${{ (visaRoi.visaFeesUsd / 1000000).toFixed(1) }} 百萬
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
