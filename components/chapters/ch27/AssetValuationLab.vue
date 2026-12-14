<script setup lang="ts">
import { computed, ref } from 'vue'
import { calcStockIntrinsicValue, classifyStockValuation } from '~/utils/ch27Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const annualDividend = ref(5)
const holdingYears = ref(3)
const expectedSalePrice = ref(120)
const discountRatePct = ref(8)
const marketPrice = ref(110)

const valuation = computed(() =>
  calcStockIntrinsicValue(
    annualDividend.value,
    holdingYears.value,
    expectedSalePrice.value,
    discountRatePct.value / 100
  )
)

const status = computed(() =>
  classifyStockValuation(marketPrice.value, valuation.value.intrinsicValue)
)

const priceGap = computed(() => valuation.value.intrinsicValue - marketPrice.value)

const statusMeta = computed(() => {
  if (status.value === 'undervalued') {
    return {
      color: 'success' as const,
      badge: '被低估（Undervalued）',
      title: '市價低於內在價值：這是一筆划算的買進機會！',
      desc: `依折現計算，這檔股票的合理價值約為 $${valuation.value.intrinsicValue.toFixed(2)}，比目前市價 $${marketPrice.value} 高出 $${Math.abs(priceGap.value).toFixed(2)}，相當於「打折買進企業」。`
    }
  }
  if (status.value === 'overvalued') {
    return {
      color: 'error' as const,
      badge: '被高估（Overvalued）',
      title: '市價高於內在價值：不如把錢放進銀行或另尋標的！',
      desc: `依 ${discountRatePct.value}% 機會成本折現，這檔股票的合理價值僅 $${valuation.value.intrinsicValue.toFixed(2)}，低於目前市價 $${marketPrice.value}（貴了 $${Math.abs(priceGap.value).toFixed(2)}）。`
    }
  }
  return {
    color: 'primary' as const,
    badge: '合理定價（Fairly Valued）',
    title: '市價與內在價值相符：符合市場均衡定價',
    desc: `折現後的內在價值約 $${valuation.value.intrinsicValue.toFixed(2)}，與目前市價 $${marketPrice.value} 幾乎一致，買賣雙方處於平衡。`
  }
})

// SVG Bar chart comparing Market Price vs Intrinsic Value (Dividends PV + Sale Price PV)
const chart = { w: 380, h: 215, padL: 48, padR: 20, padT: 22, padB: 38 }
const maxBarVal = computed(() =>
  Math.max(marketPrice.value, valuation.value.intrinsicValue, 140) * 1.15
)
const by = (val: number) =>
  chart.h - chart.padB - (val / maxBarVal.value) * (chart.h - chart.padT - chart.padB)
const bh = (val: number) =>
  (val / maxBarVal.value) * (chart.h - chart.padT - chart.padB)

const fundamentalFactors = [
  { icon: 'i-lucide-shopping-bag', title: '產品需求與顧客忠誠度', desc: '商品是否具備長期需求與難以取代的品牌護城河。' },
  { icon: 'i-lucide-swords', title: '產業競爭激烈程度', desc: '對手多寡與進入門檻決定企業能否維持高利潤率。' },
  { icon: 'i-lucide-factory', title: '資本設備與勞動成本', desc: '現有資本投入、生產效率以及工會與人力成本結構。' },
  { icon: 'i-lucide-landmark', title: '政府法規與租稅環境', desc: '產業監管、環保規範與企業稅負皆直接影響稅後盈餘。' }
]

const resetAll = () => {
  annualDividend.value = 5
  holdingYears.value = 3
  expectedSalePrice.value = 120
  discountRatePct.value = 8
  marketPrice.value = 110
}
</script>

<template>
  <section
    id="sec-valuation"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="success" variant="subtle" size="sm">核心工具 4 · 資產評價</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">基本面分析 / 現金流折現</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          資產評價與基本面分析
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetAll"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 面對數千家上市公司，如何判斷一檔股票是「撿便宜」還是「買貴了」？
      </div>
      假設你已經決定把 60% 的儲蓄投入股市，並挑選 20 檔股票來分散風險。買股票本質上是買下企業的一部分所有權，因此你必須比較兩件事：
      <strong>市價（Price）</strong>與企業的<strong>內在價值（Value）</strong>。
      查股價只要一秒鐘，但估算企業真正值多少錢卻是一門大學問——透過研究公司財報與未來展望來估算股票價值的做法，稱為<strong>基本面分析（Fundamental Analysis）</strong>。
    </div>

    <!-- Interactive Stock Valuation Calculator -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3.5">
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-slate-700 dark:text-stone-300">目前市場股價（P）</span>
              <span class="font-mono font-bold text-slate-900 dark:text-stone-100">${{ marketPrice }}</span>
            </div>
            <USlider v-model="marketPrice" :min="60" :max="180" :step="2" color="neutral" @update:model-value="emit('complete')" />
          </div>

          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-slate-700 dark:text-stone-300">每年預期股利（Dividend）</span>
              <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">${{ annualDividend }} / 年</span>
            </div>
            <USlider v-model="annualDividend" :min="0" :max="15" :step="1" color="success" @update:model-value="emit('complete')" />
          </div>

          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-slate-700 dark:text-stone-300">預計持有年數（N）</span>
              <span class="font-mono font-bold text-slate-900 dark:text-stone-100">{{ holdingYears }} 年</span>
            </div>
            <USlider v-model="holdingYears" :min="1" :max="5" :step="1" color="primary" @update:model-value="emit('complete')" />
          </div>

          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-slate-700 dark:text-stone-300">第 {{ holdingYears }} 年底預期賣出價</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">${{ expectedSalePrice }}</span>
            </div>
            <USlider v-model="expectedSalePrice" :min="80" :max="200" :step="5" color="primary" @update:model-value="emit('complete')" />
          </div>

          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-slate-700 dark:text-stone-300">機會成本利率 / 折現率（r）</span>
              <span class="font-mono font-bold text-amber-700 dark:text-amber-300">{{ discountRatePct }}%</span>
            </div>
            <USlider v-model="discountRatePct" :min="2" :max="14" :step="1" color="secondary" @update:model-value="emit('complete')" />
          </div>
        </div>

        <UAlert
          :color="statusMeta.color"
          variant="subtle"
          icon="i-lucide-badge-dollar-sign"
          :title="statusMeta.title"
          :description="statusMeta.desc"
        />
      </div>

      <div class="lg:col-span-7 space-y-4 min-w-0">
        <!-- SVG Comparison Bar Chart -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="text-xs font-bold text-slate-700 dark:text-stone-300">股票內在價值 ＝ 未來股利現值總和 ＋ 期末售價現值</span>
            <UBadge :color="statusMeta.color" variant="soft" size="xs">{{ statusMeta.badge }}</UBadge>
          </div>
          <svg
            :viewBox="`0 0 ${chart.w} ${chart.h}`"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="市場股價與基本面折現內在價值對照圖"
          >
            <!-- Gridlines -->
            <g v-for="frac in [0, 0.25, 0.5, 0.75, 1]" :key="frac">
              <line
                :x1="chart.padL"
                :x2="chart.w - chart.padR"
                :y1="by(maxBarVal * frac)"
                :y2="by(maxBarVal * frac)"
                stroke="var(--econ-svg-grid)"
                stroke-width="1"
              />
              <text
                :x="chart.padL - 8"
                :y="by(maxBarVal * frac) + 4"
                text-anchor="end"
                class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono"
              >
                ${{ Math.round(maxBarVal * frac) }}
              </text>
            </g>

            <!-- Axes -->
            <line
              :x1="chart.padL"
              :y1="chart.padT"
              :x2="chart.padL"
              :y2="chart.h - chart.padB"
              stroke="var(--econ-svg-muted-slate)"
              stroke-width="1.5"
            />
            <line
              :x1="chart.padL"
              :y1="chart.h - chart.padB"
              :x2="chart.w - chart.padR"
              :y2="chart.h - chart.padB"
              stroke="var(--econ-svg-muted-slate)"
              stroke-width="1.5"
            />

            <!-- Bar 1: Market Price -->
            <rect
              x="95"
              :y="by(marketPrice)"
              width="72"
              :height="bh(marketPrice)"
              rx="6"
              fill="var(--econ-svg-muted-slate)"
            />
            <text x="131" :y="by(marketPrice) - 7" text-anchor="middle" class="fill-slate-800 dark:fill-stone-200 text-[12px] font-bold font-mono">
              ${{ marketPrice.toFixed(0) }}
            </text>
            <text x="131" :y="chart.h - chart.padB + 18" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-semibold">
              目前市場股價
            </text>

            <!-- Bar 2: Stacked Intrinsic Value (Sale Price PV bottom + Dividends PV top) -->
            <rect
              x="220"
              :y="by(valuation.salePricePv)"
              width="72"
              :height="bh(valuation.salePricePv)"
              rx="4"
              fill="#4f46e5"
            />
            <rect
              x="220"
              :y="by(valuation.intrinsicValue)"
              width="72"
              :height="bh(valuation.totalDividendsPv)"
              rx="4"
              fill="#10b981"
            />
            <text x="256" :y="by(valuation.intrinsicValue) - 7" text-anchor="middle" class="fill-indigo-800 dark:fill-indigo-300 text-[12px] font-bold font-mono">
              ${{ valuation.intrinsicValue.toFixed(2) }}
            </text>
            <text x="256" :y="chart.h - chart.padB + 18" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-semibold">
              折現內在價值
            </text>
          </svg>
          <div class="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600 dark:text-stone-400 mt-1">
            <span class="flex items-center gap-1.5">
              <span class="inline-block w-3 h-3 rounded-sm bg-emerald-500" />
              股利現值合計：${{ valuation.totalDividendsPv.toFixed(2) }}
            </span>
            <span class="flex items-center gap-1.5">
              <span class="inline-block w-3 h-3 rounded-sm bg-indigo-600" />
              期末售價現值：${{ valuation.salePricePv.toFixed(2) }}
            </span>
          </div>
        </div>

        <!-- Cash Flow Breakdown Table -->
        <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
          <table class="w-full text-xs text-left border-collapse">
            <thead class="bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300">
              <tr>
                <th class="py-2 px-3 font-semibold">時間點</th>
                <th class="py-2 px-3 font-semibold">現金流項目</th>
                <th class="py-2 px-3 font-semibold text-right">名目金額</th>
                <th class="py-2 px-3 font-semibold text-right">折現現值（r={{ discountRatePct }}%）</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-stone-200 dark:divide-stone-800 bg-white dark:bg-stone-900">
              <tr v-for="cf in valuation.dividendCashFlows" :key="cf.year">
                <td class="py-2 px-3 font-mono">第 {{ cf.year }} 年底</td>
                <td class="py-2 px-3 text-slate-600 dark:text-stone-400">年度股利</td>
                <td class="py-2 px-3 text-right font-mono">${{ cf.dividend.toFixed(2) }}</td>
                <td class="py-2 px-3 text-right font-mono font-semibold text-emerald-700 dark:text-emerald-300">${{ cf.presentValue.toFixed(2) }}</td>
              </tr>
              <tr>
                <td class="py-2 px-3 font-mono">第 {{ holdingYears }} 年底</td>
                <td class="py-2 px-3 text-slate-600 dark:text-stone-400">預期賣出股價</td>
                <td class="py-2 px-3 text-right font-mono">${{ expectedSalePrice.toFixed(2) }}</td>
                <td class="py-2 px-3 text-right font-mono font-semibold text-indigo-700 dark:text-indigo-300">${{ valuation.salePricePv.toFixed(2) }}</td>
              </tr>
              <tr class="bg-stone-50 dark:bg-stone-800/60 font-bold">
                <td colspan="3" class="py-2 px-3 text-slate-900 dark:text-stone-100">合計內在價值（Intrinsic Value）</td>
                <td class="py-2 px-3 text-right font-mono text-indigo-800 dark:text-indigo-300">${{ valuation.intrinsicValue.toFixed(2) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Fundamental Analysis Factors -->
    <div class="space-y-3">
      <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">基本面分析關注什麼？三種實踐管道</h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div
          v-for="f in fundamentalFactors"
          :key="f.title"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5 space-y-1.5"
        >
          <div class="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-stone-100">
            <UIcon :name="f.icon" class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            {{ f.title }}
          </div>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">{{ f.desc }}</p>
        </div>
      </div>
      <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
        一般投資人進行基本面選股通常有三條路：① <strong>自行研究</strong>企業年報與財報；② <strong>參考分析師建議</strong>；③ <strong>買進共同基金（Mutual Fund）</strong>，由專業經理人代為選股。但下一節我們將看到：花大把時間與費用挑選「被低估的股票」，真的能打敗大盤嗎？
      </p>
    </div>
  </section>
</template>
