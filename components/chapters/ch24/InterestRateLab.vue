<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  HISTORICAL_INTEREST_SERIES,
  computeInterestRateOutcome,
  computeLoanRedistribution,
  formatCh24Currency,
  formatCh24SignedPct
} from '~/utils/ch24Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Sally Saver's $1,000 deposit & $10 DVD lab
const nominalRatePct = ref(10)
const inflationPct = ref(6)

// Historical 1965-2012 chart cursor
const selectedHistIdx = ref(6) // 1980 negative real rate

// Unexpected inflation loan redistribution sandbox
const loanNominalRate = ref(6)
const expectedInflation = ref(2)
const actualInflation = ref(7)
const loanPrincipal = 100000

const markInteracted = () => {
  emit('complete')
}

const sallyPresets = [
  { label: '0% 通膨（物價穩定）', nominal: 10, inflation: 0 },
  { label: '6% 通膨（溫和上漲）', nominal: 10, inflation: 6 },
  { label: '10% 通膨（剛好抵銷）', nominal: 10, inflation: 10 },
  { label: '12% 通膨（購買力縮水）', nominal: 10, inflation: 12 },
  { label: '2% 通縮（物價下跌）', nominal: 10, inflation: -2 }
]

const applySallyPreset = (nominal: number, inflation: number) => {
  nominalRatePct.value = nominal
  inflationPct.value = inflation
  markInteracted()
}

const resetDefaults = () => {
  nominalRatePct.value = 10
  inflationPct.value = 6
  selectedHistIdx.value = 6
  loanNominalRate.value = 6
  expectedInflation.value = 2
  actualInflation.value = 7
  markInteracted()
}

const sallyOutcome = computed(() =>
  computeInterestRateOutcome(1000, nominalRatePct.value, inflationPct.value, 10)
)

const loanOutcome = computed(() =>
  computeLoanRedistribution(loanPrincipal, loanNominalRate.value, expectedInflation.value, actualInflation.value)
)

// Historical interest rate SVG mapping (viewBox 0 0 500 240)
const minYear = 1965
const maxYear = 2012
const minRate = -5
const maxRate = 15

const xForYear = (year: number) => 52 + ((year - minYear) / (maxYear - minYear)) * 424
const yForRate = (rate: number) => 196 - ((rate - minRate) / (maxRate - minRate)) * 168

const nominalPath = computed(() =>
  HISTORICAL_INTEREST_SERIES.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xForYear(pt.year).toFixed(1)} ${yForRate(pt.nominalRate).toFixed(1)}`).join(' ')
)

const realPath = computed(() =>
  HISTORICAL_INTEREST_SERIES.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xForYear(pt.year).toFixed(1)} ${yForRate(pt.realRate).toFixed(1)}`).join(' ')
)

const selectedHistPoint = computed(
  () => HISTORICAL_INTEREST_SERIES[selectedHistIdx.value] ?? HISTORICAL_INTEREST_SERIES[0]!
)
</script>

<template>
  <section id="sec-interest-rates" class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">核心公式 · 利率校正</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">名目利率 vs. 實質利率</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          五、名目利率與實質利率：存款變多，真的代表你變富有了嗎？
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
    <div class="mt-4 rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 電影迷 Sally 的一年定存實驗
      </div>
      熱愛電影的 Sally 把 <strong>$1,000</strong> 存入年利率 <strong>10%</strong> 的銀行帳戶，一年後領回 <strong>$1,100</strong>。存錢那天，一片 DVD 售價 $10，代表她的 $1,000 剛好可以買 <strong>100 片 DVD</strong>。一年過去，她的帳戶多了 $100，但她真正在意的是「能買幾片 DVD」——而這完全取決於這一年間物價漲了多少！
    </div>

    <!-- Part A: Sally's DVD Purchasing Power Lab -->
    <div class="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-4 min-w-0">
        <div>
          <div class="text-xs font-bold text-slate-800 dark:text-stone-200 mb-2">快速切換五大經典物價情境：</div>
          <div class="flex flex-wrap gap-1.5">
            <UButton
              v-for="preset in sallyPresets"
              :key="preset.label"
              size="xs"
              :color="nominalRatePct === preset.nominal && inflationPct === preset.inflation ? 'primary' : 'neutral'"
              :variant="nominalRatePct === preset.nominal && inflationPct === preset.inflation ? 'solid' : 'outline'"
              @click="applySallyPreset(preset.nominal, preset.inflation)"
            >
              {{ preset.label }}
            </UButton>
          </div>
        </div>

        <div class="space-y-3 pt-2 border-t border-stone-200 dark:border-stone-800">
          <div>
            <div class="flex justify-between text-xs text-slate-700 dark:text-stone-300 mb-1">
              <span>名目利率（Nominal Interest Rate, i）</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ nominalRatePct }}%</span>
            </div>
            <USlider
              v-model="nominalRatePct"
              :min="0"
              :max="15"
              :step="1"
              color="primary"
              @update:model-value="markInteracted"
            />
          </div>

          <div>
            <div class="flex justify-between text-xs text-slate-700 dark:text-stone-300 mb-1">
              <span>年通貨膨脹率（Inflation Rate, π）</span>
              <span class="font-bold" :class="inflationPct < 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'">
                {{ inflationPct }}% {{ inflationPct < 0 ? '（通縮）' : '' }}
              </span>
            </div>
            <USlider
              v-model="inflationPct"
              :min="-5"
              :max="15"
              :step="1"
              color="error"
              @update:model-value="markInteracted"
            />
          </div>
        </div>

        <div class="rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3.5 space-y-1.5 text-xs">
          <div class="font-bold text-slate-900 dark:text-stone-100">實質利率核心公式</div>
          <div class="font-mono text-indigo-700 dark:text-indigo-300 font-bold text-sm">
            實質利率 ≈ 名目利率 − 通膨率 = {{ nominalRatePct }}% − ({{ inflationPct }}%) = {{ formatCh24SignedPct(sallyOutcome.approxRealRatePct, 1) }}
          </div>
          <div class="text-[11px] text-slate-500 dark:text-stone-400">
            名目利率告訴你「帳戶裡的美元數字」增加多快；實質利率則告訴你「實質購買力」增加多快。
          </div>
        </div>
      </div>

      <!-- Right: SVG Purchasing Power Visual & KPIs -->
      <div class="lg:col-span-7 space-y-4 min-w-0">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">一年後帳戶餘額</div>
            <div class="text-lg font-extrabold text-indigo-700 dark:text-indigo-300 mt-0.5">
              {{ formatCh24Currency(sallyOutcome.finalNominalDollars) }}
            </div>
            <div class="text-[11px] text-slate-500 dark:text-stone-400">名目成長 +{{ nominalRatePct }}%</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">一年後 DVD 單價</div>
            <div class="text-lg font-extrabold text-slate-900 dark:text-stone-100 mt-0.5">
              ${{ sallyOutcome.itemPriceEnd.toFixed(2) }}
            </div>
            <div class="text-[11px] text-slate-500 dark:text-stone-400">原價 $10.00 / 片</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">一年後可買 DVD 數量</div>
            <div
              class="text-lg font-extrabold mt-0.5"
              :class="sallyOutcome.unitsEnd >= 100.05 ? 'text-emerald-700 dark:text-emerald-300' : sallyOutcome.unitsEnd <= 99.95 ? 'text-rose-600 dark:text-rose-400' : 'text-amber-700 dark:text-amber-300'"
            >
              約 {{ sallyOutcome.unitsEnd.toFixed(1) }} 片
            </div>
            <div class="text-[11px] text-slate-500 dark:text-stone-400">
              原可買 100 片（實質 {{ formatCh24SignedPct(sallyOutcome.exactRealRatePct, 1) }}）
            </div>
          </div>
        </div>

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
              DVD 購買力變化視覺化（基準：100 片）
            </h3>
            <UBadge
              :color="sallyOutcome.regime === 'negative-real' ? 'error' : sallyOutcome.regime === 'zero-real' ? 'warning' : 'success'"
              variant="subtle"
              size="sm"
            >
              {{
                sallyOutcome.regime === 'deflation'
                  ? '通縮加成：實質利率 > 名目利率'
                  : sallyOutcome.regime === 'positive-real'
                    ? '正實質利率：購買力上升'
                    : sallyOutcome.regime === 'zero-real'
                      ? '零實質利率：購買力持平'
                      : '負實質利率：購買力反降！'
              }}
            </UBadge>
          </div>

          <svg
            viewBox="0 0 460 155"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="Sally 存款前後可購買 DVD 片數對照圖"
          >
            <!-- 100 DVD benchmark line -->
            <line x1="330" y1="18" x2="330" y2="128" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="4 3" stroke-width="1.2" />
            <text x="330" y="144" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">原始基準 100 片</text>

            <!-- Start bar (100 DVDs) -->
            <text x="118" y="50" text-anchor="end" class="fill-slate-700 dark:fill-stone-200 text-[12px] font-bold">存款當下</text>
            <rect x="126" y="34" width="204" height="24" rx="5" fill="var(--econ-svg-muted-slate)" />
            <text x="338" y="50" class="fill-slate-700 dark:fill-stone-200 text-[12px] font-bold">100.0 片</text>

            <!-- End bar -->
            <text x="118" y="102" text-anchor="end" class="fill-slate-900 dark:fill-stone-100 text-[12px] font-bold">一年後領回</text>
            <rect
              x="126"
              y="86"
              :width="Math.max(12, Math.min(280, (sallyOutcome.unitsEnd / 100) * 204))"
              height="24"
              rx="5"
              :fill="sallyOutcome.unitsEnd >= 100.05 ? '#10b981' : sallyOutcome.unitsEnd <= 99.95 ? '#e11d48' : '#d97706'"
            />
            <text
              :x="134 + Math.max(12, Math.min(280, (sallyOutcome.unitsEnd / 100) * 204))"
              y="102"
              :class="sallyOutcome.unitsEnd >= 100.05 ? 'fill-emerald-700 dark:fill-emerald-300 text-[12px] font-extrabold' : sallyOutcome.unitsEnd <= 99.95 ? 'fill-rose-700 dark:fill-rose-300 text-[12px] font-extrabold' : 'fill-amber-700 dark:fill-amber-300 text-[12px] font-extrabold'"
            >
              {{ sallyOutcome.unitsEnd.toFixed(1) }} 片
            </text>
          </svg>
        </div>
      </div>
    </div>

    <!-- Part B: Historical Nominal vs Real Interest Rates + Unexpected Inflation Loan Sandbox -->
    <div class="mt-6 pt-6 border-t border-stone-200 dark:border-stone-800 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-7 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 space-y-2 min-w-0">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
            1965–2012 年美國三個月國庫券名目 vs. 實質利率
          </h3>
          <div class="flex items-center gap-3 text-xs">
            <span class="flex items-center gap-1 font-semibold text-indigo-700 dark:text-indigo-300">
              <span class="inline-block w-3 h-0.5 bg-indigo-600" /> 名目利率
            </span>
            <span class="flex items-center gap-1 font-semibold text-rose-700 dark:text-rose-300">
              <span class="inline-block w-3 h-0.5 bg-rose-600" /> 實質利率
            </span>
          </div>
        </div>

        <svg
          viewBox="0 0 500 240"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="1965 至 2012 年美國名目利率與實質利率折線圖"
        >
          <g v-for="rate in [15, 10, 5, 0, -5]" :key="rate">
            <line
              x1="52"
              :y1="yForRate(rate)"
              x2="476"
              :y2="yForRate(rate)"
              :stroke="rate === 0 ? '#78716c' : '#e7e5e4'"
              :stroke-dasharray="rate === 0 ? '' : '3 3'"
            />
            <text x="44" :y="yForRate(rate) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">
              {{ rate }}%
            </text>
          </g>

          <g v-for="yr in [1965, 1975, 1985, 1995, 2005, 2012]" :key="yr">
            <text :x="xForYear(yr)" y="218" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">
              {{ yr }}
            </text>
          </g>

          <line
            :x1="xForYear(selectedHistPoint.year)"
            y1="24"
            :x2="xForYear(selectedHistPoint.year)"
            y2="196"
            stroke="var(--econ-svg-muted-slate)"
            stroke-dasharray="3 3"
          />

          <path :d="nominalPath" fill="none" stroke="#4f46e5" stroke-width="2.5" stroke-linejoin="round" />
          <path :d="realPath" fill="none" stroke="#e11d48" stroke-width="2.5" stroke-linejoin="round" />

          <g v-for="(pt, idx) in HISTORICAL_INTEREST_SERIES" :key="pt.year">
            <circle
              :cx="xForYear(pt.year)"
              :cy="yForRate(pt.nominalRate)"
              :r="selectedHistIdx === idx ? 5.5 : 3"
              fill="#4f46e5"
              class="cursor-pointer"
              @click="selectedHistIdx = idx; markInteracted()"
            />
            <circle
              :cx="xForYear(pt.year)"
              :cy="yForRate(pt.realRate)"
              :r="selectedHistIdx === idx ? 5.5 : 3"
              fill="#e11d48"
              class="cursor-pointer"
              @click="selectedHistIdx = idx; markInteracted()"
            />
          </g>
        </svg>

        <div class="pt-2 border-t border-stone-200 dark:border-stone-800 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span class="font-bold text-slate-900 dark:text-stone-100">檢視年份：{{ selectedHistPoint.year }} 年</span>
            <div class="flex flex-wrap gap-3">
              <span class="font-bold text-indigo-700 dark:text-indigo-300">名目：{{ selectedHistPoint.nominalRate.toFixed(1) }}%</span>
              <span class="font-bold text-rose-700 dark:text-rose-300">實質：{{ selectedHistPoint.realRate.toFixed(1) }}%</span>
            </div>
          </div>
          <USlider
            v-model="selectedHistIdx"
            :min="0"
            :max="HISTORICAL_INTEREST_SERIES.length - 1"
            :step="1"
            color="primary"
            @update:model-value="markInteracted"
          />
          <p v-if="selectedHistPoint.note" class="text-xs text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/35 rounded-lg px-3 py-2 border border-rose-200 dark:border-rose-800/70">
            <strong>歷史註記：</strong>{{ selectedHistPoint.note }}
          </p>
        </div>
      </div>

      <!-- Unexpected Inflation Borrower vs Lender Sandbox -->
      <div class="lg:col-span-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3 min-w-0">
        <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
          <UIcon name="i-lucide-scale" class="w-4 h-4 text-amber-600 dark:text-amber-400" />
          未預期通膨沙盒：固定利率房貸誰賺誰賠？
        </h3>
        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          假設房貸借款人與銀行簽訂 <strong>$100,000</strong> 固定名目利率貸款，如果實際通膨與當初預期不同，財富會在借貸雙方間重新分配：
        </p>

        <div class="space-y-3">
          <div>
            <div class="flex justify-between text-xs text-slate-700 dark:text-stone-300 mb-1">
              <span>合約固定名目利率</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ loanNominalRate }}%</span>
            </div>
            <USlider
              v-model="loanNominalRate"
              :min="2"
              :max="12"
              :step="1"
              color="primary"
              @update:model-value="markInteracted"
            />
          </div>
          <div>
            <div class="flex justify-between text-xs text-slate-700 dark:text-stone-300 mb-1">
              <span>簽約時雙方預期通膨率</span>
              <span class="font-bold text-slate-700 dark:text-stone-300">{{ expectedInflation }}%</span>
            </div>
            <USlider
              v-model="expectedInflation"
              :min="0"
              :max="10"
              :step="1"
              color="neutral"
              @update:model-value="markInteracted"
            />
          </div>
          <div>
            <div class="flex justify-between text-xs text-slate-700 dark:text-stone-300 mb-1">
              <span>後來發生的實際通膨率</span>
              <span class="font-bold text-rose-600 dark:text-rose-400">{{ actualInflation }}%</span>
            </div>
            <USlider
              v-model="actualInflation"
              :min="0"
              :max="14"
              :step="1"
              color="error"
              @update:model-value="markInteracted"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2 text-xs">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">預期實質利率</div>
            <div class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ formatCh24SignedPct(loanOutcome.expectedRealRatePct, 1) }}</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">實際實質利率</div>
            <div class="text-sm font-bold" :class="loanOutcome.actualRealRatePct < loanOutcome.expectedRealRatePct ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'">
              {{ formatCh24SignedPct(loanOutcome.actualRealRatePct, 1) }}
            </div>
          </div>
        </div>

        <UAlert
          :color="loanOutcome.winner === 'borrower' ? 'success' : loanOutcome.winner === 'lender' ? 'warning' : 'neutral'"
          variant="soft"
          :icon="loanOutcome.winner === 'borrower' ? 'i-lucide-home' : loanOutcome.winner === 'lender' ? 'i-lucide-building-2' : 'i-lucide-equal'"
          :title="
            loanOutcome.winner === 'borrower'
              ? '借款人（房貸戶）得利、銀行受損'
              : loanOutcome.winner === 'lender'
                ? '放款人（銀行）得利、借款人受損'
                : '符合預期：雙方無意外財富移轉'
          "
          :description="
            loanOutcome.winner === 'borrower'
              ? `實際通膨高於預期 ${loanOutcome.unexpectedInflationPct.toFixed(1)} 個百分點，借款人用購買力縮水的錢還債，每年實質負擔約減少 ${formatCh24Currency(loanOutcome.annualRealTransferDollars)}。這正是 1970 年代高通膨讓 1960 年代固定利率房貸戶大賺的主因。`
              : loanOutcome.winner === 'lender'
                ? `實際通膨低於預期 ${Math.abs(loanOutcome.unexpectedInflationPct).toFixed(1)} 個百分點，實質利率高於原先約定，銀行每年多收約 ${formatCh24Currency(loanOutcome.annualRealTransferDollars)} 的實質購買力。`
                : '實際通膨與預期一致，實質利率完全符合合約原本的風險定價。'
          "
        />
      </div>
    </div>
  </section>
</template>
