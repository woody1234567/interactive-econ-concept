<script setup lang="ts">
import {
  HISTORICAL_TOP_MARGINAL_RATES,
  computeLuxuryTaxIncidence,
  computeTaxExpenditureEquivalence
} from '~/utils/ch12Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// 1. Flypaper Theory: Fur Coat & Corporate Tax
const incidenceTab = ref('corporate')
const incidenceTabs = [
  { label: '企業所得稅（汽車業）', value: 'corporate', icon: 'i-lucide-factory' },
  { label: '奢侈稅（毛皮大衣）', value: 'fur', icon: 'i-lucide-sparkles' }
]

const corpHorizon = ref<'short' | 'long'>('long')
const furBuyerElasticity = ref(3.0)
const furSellerElasticity = ref(1.0)
const furIncidence = computed(() =>
  computeLuxuryTaxIncidence(furBuyerElasticity.value, furSellerElasticity.value, 1000)
)

// 2. Tax Expenditure Equivalence
const huntUnits = ref(5)
const taxExpResult = computed(() => computeTaxExpenditureEquivalence(huntUnits.value, 100, 50000, 0.2))

// 3. Historical Top Marginal Rate SVG (viewBox 0 0 420 200)
const selectedEraYear = ref(2013)
const selectedEra = computed(
  () =>
    HISTORICAL_TOP_MARGINAL_RATES.find((e) => e.year === selectedEraYear.value) ??
    HISTORICAL_TOP_MARGINAL_RATES[4]
)

const hW = 420
const hH = 190
function xEra(year: number) {
  return 44 + ((year - 1980) / (2013 - 1980)) * (hW - 66)
}
function yEra(ratePct: number) {
  return 20 + (1 - (ratePct - 20) / 40) * (hH - 54)
}
const eraPath = HISTORICAL_TOP_MARGINAL_RATES.map(
  (pt, i) => `${i === 0 ? 'M' : 'L'} ${xEra(pt.year).toFixed(1)},${yEra(pt.topEarnedRatePct).toFixed(1)}`
).join(' ')

function resetDefaults() {
  incidenceTab.value = 'corporate'
  corpHorizon.value = 'long'
  furBuyerElasticity.value = 3.0
  furSellerElasticity.value = 1.0
  huntUnits.value = 5
  selectedEraYear.value = 2013
}

function handleInteract() {
  emit('complete')
}
</script>

<template>
  <section
    id="sec-incidence-tradeoff"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="soft" size="sm">單元 5 · 租稅歸宿與權衡</UBadge>
          <UBadge color="error" variant="subtle" size="sm">蒼蠅紙謬誤與稅式支出</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          誰真的在繳稅？蒼蠅紙謬誤、稅式支出與效率公平權衡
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

    <div class="mt-3 rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 企業不是人，所有稅最終都由「人」承擔
      </div>
      選民普遍喜歡「對大企業加稅」或「對昂貴毛皮大衣課奢侈稅」，以為稅單開給誰、誰就會乖乖承擔——經濟學家戲稱這叫<strong>蒼蠅紙理論（Flypaper Theory）</strong>，彷彿稅負像蒼蠅一樣黏在最初落腳的地方不動。
      但市場價格會調整！真正承擔稅負的往往不是收到稅單的人，而是員工與消費者。此外，我們也會揭開「減稅優惠其實就是隱藏版政府支出」的真相，並回顧效率與公平的歷史鐘擺。
    </div>

    <!-- Part 1: Flypaper Theory Lab -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
          1. 破除「蒼蠅紙理論」：租稅歸宿（Tax Incidence）如何影響公平？
        </h3>
        <UTabs
          v-model="incidenceTab"
          :items="incidenceTabs"
          color="primary"
          variant="pill"
          size="xs"
          @update:model-value="handleInteract"
        />
      </div>

      <!-- Corporate Tax Tab -->
      <div v-if="incidenceTab === 'corporate'" class="space-y-3">
        <div class="flex flex-wrap gap-2">
          <UButton
            size="xs"
            :color="corpHorizon === 'short' ? 'warning' : 'neutral'"
            :variant="corpHorizon === 'short' ? 'solid' : 'soft'"
            @click="corpHorizon = 'short'; handleInteract()"
          >
            短期衝擊（課稅當下）
          </UButton>
          <UButton
            size="xs"
            :color="corpHorizon === 'long' ? 'error' : 'neutral'"
            :variant="corpHorizon === 'long' ? 'solid' : 'soft'"
            @click="corpHorizon = 'long'; handleInteract()"
          >
            長期連鎖效應（資本重新配置後）
          </UButton>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
            <div class="flex items-center gap-1.5 text-xs font-bold text-indigo-800 dark:text-indigo-300 mb-1">
              <UIcon name="i-lucide-building-2" />
              企業股東（Owners）
            </div>
            <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
              <template v-if="corpHorizon === 'short'">
                短期內資本無法立刻撤離，汽車公司利潤下降，<strong>主要由股東承受衝擊</strong>。
              </template>
              <template v-else>
                長期而言，股東發現蓋汽車廠報酬率下降，便<strong>減少投資</strong>，將資金轉往海外、不動產或其他產業。
              </template>
            </p>
          </div>

          <div
            class="rounded-xl border p-3.5 transition"
            :class="corpHorizon === 'long' ? 'border-rose-300 dark:border-rose-700 bg-rose-50/60 dark:bg-rose-950/35' : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900'"
          >
            <div class="flex items-center gap-1.5 text-xs font-bold text-rose-800 dark:text-rose-300 mb-1">
              <UIcon name="i-lucide-hard-hat" />
              汽車工人（Workers）
            </div>
            <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
              <template v-if="corpHorizon === 'short'">
                短期內工廠照常運作，薪資尚未立刻變動。
              </template>
              <template v-else>
                新建汽車工廠變少 → 對汽車工人的勞動需求下滑 → <strong>工人薪資被迫下降</strong>，藍領勞工默默分擔了企業稅！
              </template>
            </p>
          </div>

          <div
            class="rounded-xl border p-3.5 transition"
            :class="corpHorizon === 'long' ? 'border-amber-300 dark:border-amber-700 bg-amber-50/60 dark:bg-amber-950/35' : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900'"
          >
            <div class="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300 mb-1">
              <UIcon name="i-lucide-car" />
              買車消費者（Customers）
            </div>
            <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
              <template v-if="corpHorizon === 'short'">
                短期內市場車價變化不大。
              </template>
              <template v-else>
                汽車產能與供給減少 → <strong>汽車售價上漲</strong>，一般購車民眾也透過較高車價負擔了一部分企業稅。
              </template>
            </p>
          </div>
        </div>

        <UAlert
          color="warning"
          variant="soft"
          icon="i-lucide-alert-triangle"
          title="公司只是「代收稅者（Tax Collector）」"
          description="企業所得稅之所以受選民歡迎，是因為大家以為是冷冰冰的大公司在付錢；但長期來看，絕大多數負擔往往落回並非富豪的工人與消費者身上。"
        />
      </div>

      <!-- Fur Coat Luxury Tax Tab -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div class="lg:col-span-6 min-w-0 space-y-3">
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
            對每件毛皮大衣課徵 <strong>$1,000 奢侈稅</strong>。直覺上買家都是富人，應該很符合垂直公平？試著提高「富人轉買其他奢侈品的彈性」，看看誰真正買單：
          </p>
          <div>
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="text-slate-700 dark:text-stone-300 font-medium">富人買家需求彈性（替代容易度）</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ furBuyerElasticity.toFixed(1) }}</span>
            </div>
            <USlider v-model="furBuyerElasticity" :min="0.5" :max="5" :step="0.5" color="primary" @update:model-value="handleInteract" />
          </div>
          <div>
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="text-slate-700 dark:text-stone-300 font-medium">製衣工人與廠商供給彈性</span>
              <span class="font-bold text-rose-700 dark:text-rose-300">{{ furSellerElasticity.toFixed(1) }}</span>
            </div>
            <USlider v-model="furSellerElasticity" :min="0.5" :max="5" :step="0.5" color="error" @update:model-value="handleInteract" />
          </div>
        </div>

        <div class="lg:col-span-6 min-w-0 space-y-2.5">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
            <div class="flex items-center justify-between text-xs mb-1.5">
              <span class="font-semibold text-indigo-700 dark:text-indigo-300">富人買家實際負擔：{{ furIncidence.buyerSharePct }}%（${{ furIncidence.buyerBurdenDollars }}）</span>
              <span class="font-semibold text-rose-700 dark:text-rose-300">製衣工人／賣方負擔：{{ furIncidence.workerSellerSharePct }}%（${{ furIncidence.workerSellerBurdenDollars }}）</span>
            </div>
            <div class="h-4 w-full rounded-full overflow-hidden flex bg-stone-200 dark:bg-stone-700">
              <div class="bg-indigo-500 h-full transition-all" :style="{ width: `${furIncidence.buyerSharePct}%` }" />
              <div class="bg-rose-500 h-full transition-all" :style="{ width: `${furIncidence.workerSellerSharePct}%` }" />
            </div>
            <p class="mt-2 text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
              當富人可以輕鬆改買名錶、珠寶或豪車（需求彈性大），稅負就會透過銷量與價格暴跌轉嫁給<strong>並不富裕的製衣工人</strong>，結果反而與垂直公平背道而馳！
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Part 2: Tax Expenditures Equivalence -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <div>
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
            2. 稅式支出（Tax Expenditures）：直接發補助 vs. 給抵稅額，本質完全一樣！
          </h3>
          <p class="text-xs text-slate-600 dark:text-stone-400">
            假設國會想鼓勵某項活動（每完成 1 次給予 $100 獎勵，納稅人稅前年所得 $50,000、稅率 20%）。比較兩位議員的提案：
          </p>
        </div>
        <div class="flex items-center gap-2 text-xs">
          <span class="text-slate-600 dark:text-stone-400">完成次數：</span>
          <strong class="text-indigo-700 dark:text-indigo-300">{{ huntUnits }} 次（共 ${{ taxExpResult.totalBenefitToActor }}）</strong>
        </div>
      </div>

      <USlider v-model="huntUnits" :min="1" :max="15" :step="1" color="primary" class="mb-4" @update:model-value="handleInteract" />

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-white dark:bg-stone-900 p-3.5">
          <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300 mb-1">方案 A：直接發放政府補貼</div>
          <div class="text-xs text-slate-600 dark:text-stone-400 space-y-1">
            <div>會計帳面分類：<strong>政府支出增加 +${{ taxExpResult.subsidyPlan.govReportedSpendingChange }}</strong></div>
            <div>國庫淨財政影響：<strong class="text-rose-700 dark:text-rose-300">-${{ Math.abs(taxExpResult.subsidyPlan.netBudgetImpact) }}</strong></div>
            <div>當事人稅後淨所得：<strong class="text-emerald-700 dark:text-emerald-300">${{ taxExpResult.subsidyPlan.actorNetIncome.toLocaleString() }}</strong></div>
          </div>
        </div>
        <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-white dark:bg-stone-900 p-3.5">
          <div class="text-xs font-bold text-amber-800 dark:text-amber-300 mb-1">方案 B：給予同額租稅抵減（稅式支出）</div>
          <div class="text-xs text-slate-600 dark:text-stone-400 space-y-1">
            <div>會計帳面分類：<strong>政府稅收減少 -${{ Math.abs(taxExpResult.taxCreditPlan.govReportedRevenueChange) }}</strong></div>
            <div>國庫淨財政影響：<strong class="text-rose-700 dark:text-rose-300">-${{ Math.abs(taxExpResult.taxCreditPlan.netBudgetImpact) }}</strong></div>
            <div>當事人稅後淨所得：<strong class="text-emerald-700 dark:text-emerald-300">${{ taxExpResult.taxCreditPlan.actorNetIncome.toLocaleString() }}</strong></div>
          </div>
        </div>
      </div>
      <p class="mt-2.5 text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
        <strong>稅改核心公式</strong>：取消各項房貸利息扣除額等「隱藏版支出」（<strong>擴大稅基</strong>），就能同時<strong>降低邊際稅率</strong>、減少對經濟行為的扭曲並改善財政永續。
      </p>
    </div>

    <!-- Part 3: Efficiency vs Equity Historical Pendulum -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center">
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="text-sm font-bold text-slate-900 dark:text-stone-100 mb-2">
          3. 效率與公平的歷史鐘擺：美國最高邊際所得稅率演變（點選節點）
        </div>
        <svg :viewBox="`0 0 ${hW} ${hH}`" class="w-full h-auto max-w-full select-none">
          <g v-for="r in [25, 30, 35, 40, 45, 50]" :key="r">
            <line :x1="44" :y1="yEra(r)" :x2="hW - 22" :y2="yEra(r)" stroke="var(--econ-svg-grid)" />
            <text x="38" :y="yEra(r) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px]">
              {{ r }}%
            </text>
          </g>
          <path :d="eraPath" fill="none" stroke="#4f46e5" stroke-width="2.6" />
          <g
            v-for="pt in HISTORICAL_TOP_MARGINAL_RATES"
            :key="pt.year"
            class="cursor-pointer"
            @click="selectedEraYear = pt.year; handleInteract()"
          >
            <circle
              :cx="xEra(pt.year)"
              :cy="yEra(pt.topEarnedRatePct)"
              :r="selectedEraYear === pt.year ? 6.5 : 4.5"
              :fill="pt.emphasis === 'efficiency' ? '#d97706' : '#4f46e5'"
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="1.5"
            />
            <text
              :x="xEra(pt.year)"
              :y="yEra(pt.topEarnedRatePct) - 10"
              text-anchor="middle"
              class="fill-slate-800 dark:fill-stone-200 text-[10px] font-bold"
            >
              {{ pt.topEarnedRatePct }}%
            </text>
            <text
              :x="xEra(pt.year)"
              :y="hH - 8"
              text-anchor="middle"
              class="fill-slate-600 dark:fill-stone-300 text-[10px]"
            >
              {{ pt.year }}
            </text>
          </g>
        </svg>
      </div>

      <div class="lg:col-span-5 min-w-0 space-y-3">
        <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-4">
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ selectedEra.eraLabel }}</span>
            <UBadge
              :color="selectedEra.emphasis === 'efficiency' ? 'warning' : 'primary'"
              variant="soft"
              size="xs"
            >
              {{ selectedEra.emphasis === 'efficiency' ? '偏重效率與誘因' : '偏重垂直公平' }}
            </UBadge>
          </div>
          <div class="text-2xl font-extrabold text-indigo-800 dark:text-indigo-300 my-1">
            {{ selectedEra.topEarnedRatePct }}%
          </div>
          <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
            {{ selectedEra.summary }}
          </p>
        </div>

        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          <strong>本章總結</strong>：單靠經濟學無法決定「效率」與「公平」之間哪一個配比最完美，這需要政治哲學與社會共識；但經濟學能幫助我們看清每一次稅改背後的權衡，避免選出「犧牲效率卻也沒帶來公平」的糟糕政策。
        </p>
      </div>
    </div>
  </section>
</template>
