<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  DEFAULT_OPEN_ECONOMY_PARAMS,
  evaluateOpenLoanableFundsAtRate,
  evaluateFxMarketAtRate,
  nationalSavingAtRate,
  loanableFundsDemandAtRate,
  netExportsAtExchangeRate
} from '~/utils/ch32Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeMarket = ref<string>('lf')
const marketTabs = [
  { label: '可貸資金市場 (S = I + NCO)', value: 'lf', icon: 'i-lucide-landmark' },
  { label: '外匯市場 (NCO = NX)', value: 'fx', icon: 'i-lucide-arrow-left-right' }
]

const testRate = ref(5.0)
const testExchange = ref(1.0)
const pppMode = ref(false)
const showClassificationMode = ref<'standard' | 'alt'>('standard')

const lfState = computed(() => evaluateOpenLoanableFundsAtRate(testRate.value))
const fxState = computed(() =>
  evaluateFxMarketAtRate(testExchange.value, { pppMode: pppMode.value, pppRate: 1.0 })
)

function onInteract() {
  emit('complete')
}

function resetDefaults() {
  testRate.value = 5.0
  testExchange.value = 1.0
  pppMode.value = false
  showClassificationMode.value = 'standard'
}

// SVG helpers for Panel LF (viewBox 0 0 380 240)
const xLF = (q: number) => 56 + ((Math.max(400, Math.min(1600, q)) - 400) / 1200) * 290
const yLF = (r: number) => 200 - (Math.max(0, Math.min(10, r)) / 10) * 165

const lfSupplyPts = computed(() => {
  const pts: string[] = []
  for (let r = 0; r <= 10; r += 0.5) {
    const q = nationalSavingAtRate(r, DEFAULT_OPEN_ECONOMY_PARAMS)
    if (q >= 400 && q <= 1600) pts.push(`${xLF(q).toFixed(1)},${yLF(r).toFixed(1)}`)
  }
  return pts.join(' ')
})

const lfDemandPts = computed(() => {
  const pts: string[] = []
  for (let r = 0; r <= 10; r += 0.5) {
    const q = loanableFundsDemandAtRate(r, DEFAULT_OPEN_ECONOMY_PARAMS)
    if (q >= 400 && q <= 1600) pts.push(`${xLF(q).toFixed(1)},${yLF(r).toFixed(1)}`)
  }
  return pts.join(' ')
})

// SVG helpers for Panel FX (viewBox 0 0 380 240)
const xFX = (q: number) => 56 + ((Math.max(-100, Math.min(500, q)) + 100) / 600) * 290
const yFX = (e: number) => 200 - ((Math.max(0.2, Math.min(1.8, e)) - 0.2) / 1.6) * 165

const fxDemandPts = computed(() => {
  if (pppMode.value) {
    const y = yFX(1.0).toFixed(1)
    return `70,${y} 336,${y}`
  }
  const pts: string[] = []
  for (let e = 0.25; e <= 1.75; e += 0.05) {
    const q = netExportsAtExchangeRate(e, DEFAULT_OPEN_ECONOMY_PARAMS)
    if (q >= -100 && q <= 500) pts.push(`${xFX(q).toFixed(1)},${yFX(e).toFixed(1)}`)
  }
  return pts.join(' ')
})
</script>

<template>
  <section
    id="sec-open-markets"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">核心模型 · 雙市場基礎</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Loanable Funds & Foreign-Currency Exchange</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          如果我是總統：貿易逆差與開放經濟的兩大市場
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

    <!-- Self-contained Background Story -->
    <div class="mt-4 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 總統桌上的貿易逆差難題
      </div>
      過去三十年來，美國進口的商品與服務持續多於出口，長期處於<strong>貿易逆差（Trade Deficit, NX &lt; 0）</strong>。許多企業領袖主張這是「外國不公平競爭」所致，呼籲政府對外國汽車或紡織品設限。想像你剛當選總統，想解決貿易逆差：你該直接禁止進口，還是先看懂國內儲蓄、跨國資金與匯率背後的兩大市場？本單元將透過「<strong>可貸資金市場</strong>」與「<strong>外匯市場</strong>」，在給定實質 GDP 與物價水準的前提下，帶你拆解開放經濟如何同時決定利率與匯率。
    </div>

    <div class="mt-5">
      <UTabs
        v-model="activeMarket"
        :items="marketTabs"
        color="primary"
        variant="pill"
        @update:model-value="onInteract"
      />
    </div>

    <!-- TAB 1: Market for Loanable Funds -->
    <div v-if="activeMarket === 'lf'" class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">
              測試實質利率（Real Interest Rate, r）
            </span>
            <UBadge color="primary" variant="solid" size="sm" class="font-mono">
              {{ testRate.toFixed(1) }}%
            </UBadge>
          </div>
          <USlider
            v-model="testRate"
            :min="1"
            :max="10"
            :step="0.5"
            color="primary"
            class="w-full"
            @update:model-value="onInteract"
          />
          <div class="flex justify-between text-[11px] text-stone-500 dark:text-stone-400 font-mono">
            <span>1.0%（低利率）</span>
            <span>均衡 5.0%</span>
            <span>10.0%（高利率）</span>
          </div>
        </div>

        <!-- KPI breakdown -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 p-3">
            <div class="text-[11px] font-semibold text-amber-800 dark:text-amber-300">資金供給（國民儲蓄 S）</div>
            <div class="mt-1 text-lg font-bold font-mono text-amber-900 dark:text-amber-200">${{ lfState.supply }}B</div>
          </div>
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-3">
            <div class="text-[11px] font-semibold text-indigo-800 dark:text-indigo-300">資金總需求（I + NCO）</div>
            <div class="mt-1 text-lg font-bold font-mono text-indigo-900 dark:text-indigo-200">${{ lfState.demand }}B</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-[11px] font-semibold text-stone-600 dark:text-stone-400">國內投資（I）</div>
            <div class="mt-1 text-base font-bold font-mono text-slate-800 dark:text-stone-200">${{ lfState.investment }}B</div>
          </div>
          <div class="rounded-xl border border-sky-200 dark:border-sky-800/70 bg-sky-50/50 dark:bg-sky-950/30 p-3">
            <div class="text-[11px] font-semibold text-sky-800 dark:text-sky-300">淨資本流出（NCO）</div>
            <div class="mt-1 text-base font-bold font-mono" :class="lfState.nco >= 0 ? 'text-sky-900 dark:text-sky-200' : 'text-rose-700 dark:text-rose-300'">
              {{ lfState.nco >= 0 ? `$${lfState.nco}B（淨流出）` : `-$${Math.abs(lfState.nco)}B（淨流入）` }}
            </div>
          </div>
        </div>

        <UAlert
          :color="lfState.status === 'equilibrium' ? 'success' : lfState.status === 'shortage' ? 'error' : 'warning'"
          variant="soft"
          :icon="lfState.status === 'equilibrium' ? 'i-lucide-check-circle-2' : 'i-lucide-alert-triangle'"
          :title="lfState.status === 'equilibrium' ? '可貸資金市場達成均衡！' : lfState.status === 'shortage' ? '資金短缺（Shortage）→ 利率將上升' : '資金剩餘（Surplus）→ 利率將下降'"
          :description="lfState.status === 'equilibrium'
            ? '在 r = 5.0% 時，國民儲蓄（$1000B）剛好等於國內投資（$800B）加上淨資本流出（$200B）。'
            : lfState.status === 'shortage'
              ? `資金需求比儲蓄供給多出 $${Math.abs(lfState.gap)}B，借款競爭將把實質利率往上推回 5.0%。`
              : `儲蓄供給比資金需求多出 $${Math.abs(lfState.gap)}B，過剩資金將把實質利率往下壓回 5.0%。`"
        />

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 p-3.5 text-xs leading-relaxed text-slate-600 dark:text-stone-400">
          <strong class="text-slate-800 dark:text-stone-200">美德共同基金直覺：</strong>當美國實質利率上升時，美國公債相較德國公債更有吸引力。美國基金減少買德債、德國基金增加買美債，兩股力量同時壓低美國的淨資本流出（NCO）；若利率高到超過 9%，NCO 甚至會轉負（外資淨流入）。
        </div>
      </div>

      <div class="lg:col-span-7 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg
            viewBox="0 0 380 240"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="可貸資金市場供需互動圖"
          >
            <line x1="56" y1="28" x2="56" y2="200" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line x1="56" y1="200" x2="352" y2="200" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <text x="20" y="42" font-size="11" font-weight="700" fill="var(--econ-svg-text)">實質</text>
            <text x="20" y="56" font-size="11" font-weight="700" fill="var(--econ-svg-text)">利率 r</text>
            <text x="204" y="226" text-anchor="middle" font-size="11.5" font-weight="600" fill="var(--econ-svg-text)">
              可貸資金量（十億美元）
            </text>

            <!-- Curves -->
            <polyline :points="lfSupplyPts" fill="none" stroke="#d97706" stroke-width="2.8" />
            <polyline :points="lfDemandPts" fill="none" stroke="#4f46e5" stroke-width="2.8" />
            <text x="295" y="48" font-size="11.5" font-weight="700" fill="var(--econ-svg-amber-text)">供給 (S)</text>
            <text x="278" y="186" font-size="11.5" font-weight="700" fill="var(--econ-svg-indigo-text)">需求 (I+NCO)</text>

            <!-- Equilibrium marker -->
            <circle :cx="xLF(1000)" :cy="yLF(5)" r="4.5" fill="#10b981" />

            <!-- Current test rate horizontal bar -->
            <line
              x1="56"
              :y1="yLF(testRate)"
              :x2="Math.max(xLF(lfState.supply), xLF(lfState.demand))"
              :y2="yLF(testRate)"
              stroke="var(--econ-svg-muted-slate)"
              stroke-width="1.4"
              stroke-dasharray="4 3"
            />
            <line
              v-if="lfState.status !== 'equilibrium'"
              :x1="xLF(lfState.supply)"
              :y1="yLF(testRate)"
              :x2="xLF(lfState.demand)"
              :y2="yLF(testRate)"
              :stroke="lfState.status === 'shortage' ? '#e11d48' : '#d97706'"
              stroke-width="4"
              stroke-linecap="round"
            />
            <circle :cx="xLF(lfState.supply)" :cy="yLF(testRate)" r="5" fill="#d97706" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            <circle :cx="xLF(lfState.demand)" :cy="yLF(testRate)" r="5" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            <text x="50" :y="yLF(testRate) + 4" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-text)">
              {{ testRate.toFixed(1) }}%
            </text>
          </svg>
        </div>
      </div>
    </div>

    <!-- TAB 2: Market for Foreign-Currency Exchange -->
    <div v-else class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">
              測試實質匯率（Real Exchange Rate, E）
            </span>
            <UBadge color="primary" variant="solid" size="sm" class="font-mono">
              {{ testExchange.toFixed(2) }}
            </UBadge>
          </div>
          <USlider
            v-model="testExchange"
            :min="0.4"
            :max="1.6"
            :step="0.05"
            color="primary"
            class="w-full"
            @update:model-value="onInteract"
          />
          <div class="flex justify-between text-[11px] text-stone-500 dark:text-stone-400 font-mono">
            <span>0.40（弱勢貶值）</span>
            <span>均衡 1.00</span>
            <span>1.60（強勢升值）</span>
          </div>

          <div class="pt-2 border-t border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">購買力平價（PPP）特例模式</span>
            <UButton
              size="xs"
              :color="pppMode ? 'primary' : 'neutral'"
              :variant="pppMode ? 'solid' : 'outline'"
              @click="pppMode = !pppMode; onInteract()"
            >
              {{ pppMode ? '已開啟：水平需求線 (PPP)' : '切換至 PPP 水平需求線' }}
            </UButton>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 p-3">
            <div class="text-[11px] font-semibold text-amber-800 dark:text-amber-300">美元供給（固定 NCO）</div>
            <div class="mt-1 text-lg font-bold font-mono text-amber-900 dark:text-amber-200">${{ fxState.supply }}B</div>
          </div>
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-3">
            <div class="text-[11px] font-semibold text-indigo-800 dark:text-indigo-300">美元需求（淨出口 NX）</div>
            <div class="mt-1 text-lg font-bold font-mono text-indigo-900 dark:text-indigo-200">
              {{ pppMode && fxState.status !== 'equilibrium' ? (fxState.status === 'shortage' ? '極大 (∞)' : '極小 (-∞)') : `$${fxState.demand}B` }}
            </div>
          </div>
        </div>

        <UAlert
          :color="fxState.status === 'equilibrium' ? 'success' : fxState.status === 'shortage' ? 'error' : 'warning'"
          variant="soft"
          :icon="fxState.status === 'equilibrium' ? 'i-lucide-check-circle-2' : 'i-lucide-alert-triangle'"
          :title="fxState.status === 'equilibrium' ? '外匯市場達成均衡！' : fxState.status === 'shortage' ? '美元短缺 → 匯率將升值' : '美元剩餘 → 匯率將貶值'"
          :description="fxState.status === 'equilibrium'
            ? '在 E = 1.00 時，美國人為買海外資產而供給的美元（NCO = $200B），剛好等於外國人為買美國淨出口而需求的美元（NX = $200B）。'
            : fxState.status === 'shortage'
              ? '偏低的匯率讓美國商品超值，外國人對美元的需求大於供給，將把實質匯率往上推升。'
              : '偏高的匯率讓美國商品過貴，外國人對美元的需求小於供給，美元過剩將把匯率往下壓低。'"
        />

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 p-3.5 text-xs leading-relaxed text-slate-600 dark:text-stone-400 space-y-1.5">
          <div>
            <strong class="text-slate-800 dark:text-stone-200">為何外匯供給線（NCO）是垂直的？</strong>
            強勢美元雖讓美國人買日本股票的「入場成本」變便宜，但未來配發的日圓股利換回美元時也會縮水，成本與收益正好抵銷，因此 NCO 只取決於實質利率 r，不取決於匯率 E。
          </div>
          <div v-if="pppMode" class="text-indigo-800 dark:text-indigo-300 font-medium">
            <strong>PPP 特例：</strong>若國際貿易對微小價差極度敏感，任何偏離 1.00 的匯率都會引發巨量套利貿易，使外匯需求線呈現水平，實質匯率固定不變。
          </div>
        </div>
      </div>

      <div class="lg:col-span-7 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg
            viewBox="0 0 380 240"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="外匯市場供需互動圖"
          >
            <line x1="56" y1="28" x2="56" y2="200" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line x1="56" y1="200" x2="352" y2="200" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <text x="18" y="42" font-size="11" font-weight="700" fill="var(--econ-svg-text)">實質</text>
            <text x="18" y="56" font-size="11" font-weight="700" fill="var(--econ-svg-text)">匯率 E</text>
            <text x="204" y="226" text-anchor="middle" font-size="11.5" font-weight="600" fill="var(--econ-svg-text)">
              美元兌換量（十億美元）
            </text>

            <!-- Vertical Supply (NCO = 200) -->
            <line :x1="xFX(200)" y1="36" :x2="xFX(200)" y2="200" stroke="#d97706" stroke-width="2.8" />
            <text :x="xFX(200) + 6" y="48" font-size="11.5" font-weight="700" fill="var(--econ-svg-amber-text)">
              供給 (NCO)
            </text>

            <!-- Demand (NX) -->
            <polyline :points="fxDemandPts" fill="none" stroke="#4f46e5" stroke-width="2.8" />
            <text x="275" :y="pppMode ? yFX(1.0) - 8 : 186" font-size="11.5" font-weight="700" fill="var(--econ-svg-indigo-text)">
              {{ pppMode ? 'PPP 水平需求' : '需求 (NX)' }}
            </text>

            <!-- Equilibrium marker -->
            <circle :cx="xFX(200)" :cy="yFX(1.0)" r="4.5" fill="#10b981" />

            <!-- Test E horizontal line -->
            <line
              x1="56"
              :y1="yFX(testExchange)"
              x2="340"
              :y2="yFX(testExchange)"
              stroke="var(--econ-svg-muted-slate)"
              stroke-width="1.3"
              stroke-dasharray="4 3"
            />
            <circle :cx="xFX(fxState.supply)" :cy="yFX(testExchange)" r="5" fill="#d97706" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            <circle
              v-if="!pppMode"
              :cx="xFX(fxState.demand)"
              :cy="yFX(testExchange)"
              r="5"
              fill="#4f46e5"
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="1.5"
            />
            <text x="50" :y="yFX(testExchange) + 4" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-text)">
              {{ testExchange.toFixed(2) }}
            </text>
          </svg>
        </div>
      </div>
    </div>

    <!-- Disentangling Supply & Demand FYI Interactive Box -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div class="flex items-center gap-2">
          <UIcon name="i-lucide-apple" class="h-4 w-4 text-rose-500 shrink-0" />
          <span class="text-xs sm:text-sm font-bold text-slate-800 dark:text-stone-200">
            延伸釐清：果園主人吃自家蘋果——「供給」與「需求」的歸類方式
          </span>
        </div>
        <div class="flex flex-wrap gap-2">
          <UButton
            size="xs"
            :variant="showClassificationMode === 'standard' ? 'solid' : 'outline'"
            color="primary"
            @click="showClassificationMode = 'standard'; onInteract()"
          >
            標準寫法：S = I + NCO
          </UButton>
          <UButton
            size="xs"
            :variant="showClassificationMode === 'alt' ? 'solid' : 'outline'"
            color="neutral"
            @click="showClassificationMode = 'alt'; onInteract()"
          >
            移項寫法：S − NCO = I
          </UButton>
        </div>
      </div>
      <p class="mt-2.5 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-stone-400">
        <template v-if="showClassificationMode === 'standard'">
          就像果園主人吃掉自家蘋果既可視為「需求增加」也可視為「供給減少」，經濟模型對歸類的劃分只要前後一致，結論完全相同。本章採用 <strong>S = I + NCO</strong>（強調國內產生的儲蓄可供國內或海外投資），並在外匯市場規定：美國人進口日本車視為「<strong>美元需求減少</strong>（NX 下降）」，日本人買美國公債視為「<strong>美元供給減少</strong>（NCO 下降）」。
        </template>
        <template v-else>
          若將恆等式改寫為 <strong>S − NCO = I</strong>，則資本流向海外看起來就像是「國內可用於投資的可貸資金供給減少」。這種寫法強調國內投資的資金來源（無論來自本國或外國），與標準寫法僅是語意差別，對利率、匯率與貿易餘額的預測結果完全一致！
        </template>
      </p>
    </div>
  </section>
</template>
