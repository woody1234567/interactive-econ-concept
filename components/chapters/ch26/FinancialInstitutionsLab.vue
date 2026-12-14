<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  computeBondYield,
  computeFundGrowthSeries,
  computeStockMetrics,
  type CreditTier
} from '~/utils/ch26Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref('bond')
const tabItems = [
  { label: '債券市場', value: 'bond', icon: 'i-lucide-file-text' },
  { label: '股票市場', value: 'stock', icon: 'i-lucide-trending-up' },
  { label: '銀行中介', value: 'bank', icon: 'i-lucide-landmark' },
  { label: '共同基金', value: 'fund', icon: 'i-lucide-pie-chart' }
]

// Bond simulator state
const termYears = ref(10)
const isPerpetuity = ref(false)
const creditTier = ref<CreditTier>('treasury')
const taxExempt = ref(false)

const bondResult = computed(() =>
  computeBondYield({
    termYears: termYears.value,
    isPerpetuity: isPerpetuity.value,
    creditTier: creditTier.value,
    taxExempt: taxExempt.value
  })
)

function applyBondPreset(preset: 'short-treasury' | 'long-treasury' | 'muni' | 'junk') {
  if (preset === 'short-treasury') {
    termYears.value = 1
    isPerpetuity.value = false
    creditTier.value = 'treasury'
    taxExempt.value = false
  } else if (preset === 'long-treasury') {
    termYears.value = 30
    isPerpetuity.value = false
    creditTier.value = 'treasury'
    taxExempt.value = false
  } else if (preset === 'muni') {
    termYears.value = 10
    isPerpetuity.value = false
    creditTier.value = 'treasury'
    taxExempt.value = true
  } else {
    termYears.value = 10
    isPerpetuity.value = false
    creditTier.value = 'high_yield'
    taxExempt.value = false
  }
  emit('complete')
}

// Stock watcher state
const stockPrice = ref(60)
const stockEps = ref(4)
const stockDividend = ref(1.5)

const stockMetrics = computed(() =>
  computeStockMetrics(stockPrice.value, stockEps.value, stockDividend.value)
)

// Mutual fund vs Index fund state
const fundInitial = ref(10000)
const grossReturnPct = ref(8)
const activeFeePct = ref(1.5)
const indexFeePct = ref(0.1)
const horizonYears = ref(30)

const fundSummary = computed(() =>
  computeFundGrowthSeries(
    fundInitial.value,
    grossReturnPct.value,
    activeFeePct.value,
    indexFeePct.value,
    horizonYears.value
  )
)

const fundSvgPaths = computed(() => {
  const w = 420
  const h = 220
  const padL = 52
  const padR = 18
  const padT = 20
  const padB = 34
  const plotW = w - padL - padR
  const plotH = h - padT - padB
  const maxVal = Math.max(fundSummary.value.finalIndex, fundSummary.value.finalActive, 15000) * 1.08

  const toX = (yr: number) => padL + (yr / Math.max(1, horizonYears.value)) * plotW
  const toY = (val: number) => padT + plotH - (val / maxVal) * plotH

  const indexPts = fundSummary.value.series
    .map((p) => `${toX(p.year).toFixed(1)},${toY(p.indexValue).toFixed(1)}`)
    .join(' ')
  const activePts = fundSummary.value.series
    .map((p) => `${toX(p.year).toFixed(1)},${toY(p.activeValue).toFixed(1)}`)
    .join(' ')

  return {
    w,
    h,
    padL,
    padR,
    padT,
    padB,
    plotW,
    plotH,
    maxVal,
    indexPts,
    activePts,
    endX: toX(horizonYears.value),
    endIndexY: toY(fundSummary.value.finalIndex),
    endActiveY: toY(fundSummary.value.finalActive)
  }
})

// Bank spread state
const depositRate = ref(2.0)
const loanRate = ref(5.5)
const bankSpread = computed(() => Number((loanRate.value - depositRate.value).toFixed(2)))

function resetAll() {
  termYears.value = 10
  isPerpetuity.value = false
  creditTier.value = 'treasury'
  taxExempt.value = false
  stockPrice.value = 60
  stockEps.value = 4
  stockDividend.value = 1.5
  fundInitial.value = 10000
  grossReturnPct.value = 8
  activeFeePct.value = 1.5
  indexFeePct.value = 0.1
  horizonYears.value = 30
  depositRate.value = 2.0
  loanRate.value = 5.5
}

const educationAccordion = [
  {
    label: '延伸思考：大學生可以改用「股權分潤」取代傳統學貸嗎？',
    icon: 'i-lucide-graduation-cap',
    content:
      '傳統政府擔保助學貸款屬於「債權融資」：無論畢業後薪水高低，學生都得按時還本付息，且學校與貸款機構缺乏控管學費與把關教學品質的誘因。有經濟學家提出以「股權契約（所得分潤）」資助大學學費——投資人先墊付學費，換取畢業生未來數年一定比例的收入（或相較高中畢業生的薪資增額），並由稅務系統代為扣繳。這能把單一學生的就業風險分散給整個投資組合、避免畢業生只為還債而放棄理想工作，也讓投資人更有動機幫學生挑選真正有價值的學校與科系。'
  }
]
</script>

<template>
  <section
    id="sec-institutions"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          核心架構 · 金融體系（Financial System）
        </div>
        <h2 class="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          金融體系地圖與籌資抉擇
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

    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 剛畢業的創業難題
      </div>
      想像你剛從大學畢業，決定創辦一家經濟預測顧問公司。在接到第一位客戶之前，你必須先購買電腦、辦公桌椅與檔案櫃——這些用來生產服務的設備，在經濟學上稱為「資本財（Capital）」。但你手頭存款不夠，該怎麼辦？你可以向銀行或親友借錢並承諾付利息（<strong>債權融資 Debt Finance</strong>），也可以說服投資人出資並分享未來利潤（<strong>股權融資 Equity Finance</strong>）。無論選哪一種，都是把「別人的儲蓄」轉化成「你的投資」，而負責居中媒合的整個架構，就是<strong>金融體系（Financial System）</strong>。
    </div>

    <!-- Direct vs Indirect summary cards -->
    <div class="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
      <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4">
        <div class="flex items-center gap-2">
          <UBadge color="primary" variant="soft" size="sm">直接金融</UBadge>
          <span class="text-sm font-bold text-slate-900 dark:text-stone-100">金融市場（Financial Markets）</span>
        </div>
        <p class="mt-2 text-xs sm:text-sm text-slate-600 dark:text-stone-400 leading-relaxed">
          儲蓄者<strong>直接</strong>把資金提供給大型企業或政府等借款人，最核心的兩大舞台是<strong>債券市場</strong>與<strong>股票市場</strong>。
        </p>
      </div>
      <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-4">
        <div class="flex items-center gap-2">
          <UBadge color="secondary" variant="soft" size="sm">間接金融</UBadge>
          <span class="text-sm font-bold text-slate-900 dark:text-stone-100">金融中介機構（Financial Intermediaries）</span>
        </div>
        <p class="mt-2 text-xs sm:text-sm text-slate-600 dark:text-stone-400 leading-relaxed">
          站在儲蓄者與借款人中間，讓小額存款人能<strong>間接</strong>把資金貸給中小企業或分散持有數百家公司，代表機構為<strong>銀行</strong>與<strong>共同基金</strong>。
        </p>
      </div>
    </div>

    <!-- Interactive Tabs -->
    <div class="mt-6">
      <UTabs
        v-model="activeTab"
        :items="tabItems"
        color="primary"
        variant="pill"
        @update:model-value="emit('complete')"
      >
        <template #content="{ item }">
          <!-- TAB 1: BOND MARKET -->
          <div v-if="item.value === 'bond'" class="mt-4 space-y-4">
            <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 leading-relaxed">
              <strong>債券（Bond）</strong>本質上是一張正式的借據（IOU），載明了償還本金（Principal）的<strong>到期日（Date of Maturity）</strong>以及期間定期支付的利息。不同債券的利率差異，主要取決於以下<strong>三大特性</strong>：
            </p>

            <div class="flex flex-wrap gap-2">
              <UButton size="xs" variant="soft" color="primary" @click="applyBondPreset('short-treasury')">
                1 年期安全國債
              </UButton>
              <UButton size="xs" variant="soft" color="primary" @click="applyBondPreset('long-treasury')">
                30 年期長期國債
              </UButton>
              <UButton size="xs" variant="soft" color="success" @click="applyBondPreset('muni')">
                免稅地方市政債
              </UButton>
              <UButton size="xs" variant="soft" color="error" @click="applyBondPreset('junk')">
                高風險垃圾債（Junk Bond）
              </UButton>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
              <div class="lg:col-span-5 space-y-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
                <div>
                  <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1.5">
                    <span>1. 到期期限（Term）</span>
                    <span class="font-mono text-indigo-700 dark:text-indigo-300">
                      {{ isPerpetuity ? '永續債（永不到期）' : `${termYears} 年` }}
                    </span>
                  </div>
                  <USlider
                    v-model="termYears"
                    :min="1"
                    :max="30"
                    :step="1"
                    :disabled="isPerpetuity"
                    color="primary"
                    @update:model-value="emit('complete')"
                  />
                  <div class="mt-2">
                    <UButton
                      size="xs"
                      :variant="isPerpetuity ? 'solid' : 'outline'"
                      color="neutral"
                      @click="isPerpetuity = !isPerpetuity; emit('complete')"
                    >
                      {{ isPerpetuity ? '✓ 永續債模式（僅付息不還本）' : '切換為永續債（Perpetuity）' }}
                    </UButton>
                  </div>
                </div>

                <div>
                  <div class="text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1.5">
                    2. 信用風險（Credit Risk / 違約機率）
                  </div>
                  <div class="flex flex-wrap gap-2">
                    <UButton
                      size="xs"
                      :variant="creditTier === 'treasury' ? 'solid' : 'outline'"
                      color="success"
                      @click="creditTier = 'treasury'; emit('complete')"
                    >
                      中央政府公債（極安全）
                    </UButton>
                    <UButton
                      size="xs"
                      :variant="creditTier === 'investment_grade' ? 'solid' : 'outline'"
                      color="secondary"
                      @click="creditTier = 'investment_grade'; emit('complete')"
                    >
                      大型企業債（中低風險）
                    </UButton>
                    <UButton
                      size="xs"
                      :variant="creditTier === 'high_yield' ? 'solid' : 'outline'"
                      color="error"
                      @click="creditTier = 'high_yield'; emit('complete')"
                    >
                      財務脆弱垃圾債（高違約）
                    </UButton>
                  </div>
                </div>

                <div>
                  <div class="text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1.5">
                    3. 租稅待遇（Tax Treatment）
                  </div>
                  <div class="flex flex-wrap gap-2">
                    <UButton
                      size="xs"
                      :variant="!taxExempt ? 'solid' : 'outline'"
                      color="neutral"
                      @click="taxExempt = false; emit('complete')"
                    >
                      一般應稅債券
                    </UButton>
                    <UButton
                      size="xs"
                      :variant="taxExempt ? 'solid' : 'outline'"
                      color="primary"
                      @click="taxExempt = true; emit('complete')"
                    >
                      免徵聯邦所得稅（市政債 Municipal Bond）
                    </UButton>
                  </div>
                </div>
              </div>

              <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span class="text-xs font-bold text-slate-700 dark:text-stone-300">債券殖利率風險拆解（示意模型）</span>
                  <div class="flex items-center gap-2">
                    <UBadge color="primary" variant="solid" size="md">
                      票面利率 {{ bondResult.nominalYieldPct.toFixed(2) }}%
                    </UBadge>
                    <UBadge color="neutral" variant="soft" size="sm">
                      稅後實得 {{ bondResult.afterTaxYieldPct.toFixed(2) }}%
                    </UBadge>
                  </div>
                </div>

                <svg viewBox="0 0 420 175" class="w-full h-auto max-w-full select-none" role="img" aria-label="債券利率拆解長條圖">
                  <!-- Axis -->
                  <line x1="110" y1="15" x2="110" y2="145" stroke="var(--econ-svg-grid-slate)" stroke-width="1.5" />
                  <line x1="110" y1="145" x2="400" y2="145" stroke="var(--econ-svg-grid-slate)" stroke-width="1.5" />

                  <!-- Base rate -->
                  <text x="102" y="38" text-anchor="end" font-size="11" fill="var(--econ-svg-text)" font-weight="600">基準無風險利率</text>
                  <rect x="110" y="25" :width="bondResult.baseRatePct * 26" height="18" rx="4" fill="#6366f1" />
                  <text :x="116 + bondResult.baseRatePct * 26" y="38" font-size="11" fill="var(--econ-svg-indigo-text)" font-weight="700">
                    +{{ bondResult.baseRatePct.toFixed(2) }}%
                  </text>

                  <!-- Term premium -->
                  <text x="102" y="68" text-anchor="end" font-size="11" fill="var(--econ-svg-text)" font-weight="600">到期期限溢酬</text>
                  <rect x="110" y="55" :width="bondResult.termPremiumPct * 26" height="18" rx="4" fill="#f59e0b" />
                  <text :x="116 + bondResult.termPremiumPct * 26" y="68" font-size="11" fill="var(--econ-svg-amber-text)" font-weight="700">
                    +{{ bondResult.termPremiumPct.toFixed(2) }}%
                  </text>

                  <!-- Credit premium -->
                  <text x="102" y="98" text-anchor="end" font-size="11" fill="var(--econ-svg-text)" font-weight="600">信用違約溢酬</text>
                  <rect x="110" y="85" :width="Math.max(2, bondResult.creditPremiumPct * 26)" height="18" rx="4" fill="#e11d48" />
                  <text :x="116 + bondResult.creditPremiumPct * 26" y="98" font-size="11" fill="var(--econ-svg-rose-text)" font-weight="700">
                    +{{ bondResult.creditPremiumPct.toFixed(2) }}%
                  </text>

                  <!-- Tax discount -->
                  <text x="102" y="128" text-anchor="end" font-size="11" fill="var(--econ-svg-text)" font-weight="600">免稅優惠折減</text>
                  <rect x="110" y="115" :width="Math.max(2, bondResult.taxDiscountPct * 26)" height="18" rx="4" fill="#10b981" />
                  <text :x="116 + bondResult.taxDiscountPct * 26" y="128" font-size="11" fill="var(--econ-svg-emerald-text)" font-weight="700">
                    -{{ bondResult.taxDiscountPct.toFixed(2) }}%
                  </text>

                  <!-- Scale labels -->
                  <text x="110" y="162" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted-slate)">0%</text>
                  <text x="240" y="162" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted-slate)">5%</text>
                  <text x="370" y="162" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted-slate)">10%</text>
                </svg>

                <UAlert
                  class="mt-3"
                  color="primary"
                  variant="soft"
                  icon="i-lucide-lightbulb"
                  title="定價直覺"
                  :description="
                    taxExempt
                      ? '市政債因利息享有免稅優勢，即使票面利率較低，投資人稅後實得仍具競爭力，因此地方政府能用較低利率籌資。'
                      : creditTier === 'high_yield'
                        ? '財務體質較弱的企業違約風險高，債權人會要求顯著更高的利率作為風險補償（即高收益債／垃圾債）。'
                        : '期限越長，持有人等待還本的時間越久、中途急需現金被迫折價轉賣的風險越高，因此長天期債券利率通常高於短天期。'
                  "
                />
              </div>
            </div>
          </div>

          <!-- TAB 2: STOCK MARKET -->
          <div v-else-if="item.value === 'stock'" class="mt-4 space-y-4">
            <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 leading-relaxed">
              <strong>股票（Stock）</strong>代表公司的部分所有權（例如總股數 100 萬股，每股即擁有公司百萬分之一的利潤分配權）。相較債權人，股東承擔更高風險（公司倒閉時須先償還債權人），但也享有高獲利時的完整成長果實。股票掛牌後在次級交易所（如 NYSE、NASDAQ）轉手交易時，公司本身不會收到新資金，但股價反映市場對公司未來獲利能力的預期。
            </p>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
              <div class="lg:col-span-5 space-y-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
                <div class="text-xs font-bold text-slate-700 dark:text-stone-300">看盤三大關鍵數字計算機</div>
                <div>
                  <div class="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1">
                    <span>每股股價（Price）</span>
                    <span class="font-mono text-indigo-700 dark:text-indigo-300">${{ stockPrice }}</span>
                  </div>
                  <USlider v-model="stockPrice" :min="10" :max="200" :step="2" color="primary" @update:model-value="emit('complete')" />
                </div>
                <div>
                  <div class="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1">
                    <span>每股盈餘（EPS）</span>
                    <span class="font-mono text-indigo-700 dark:text-indigo-300">${{ stockEps.toFixed(1) }}</span>
                  </div>
                  <USlider v-model="stockEps" :min="1" :max="15" :step="0.5" color="primary" @update:model-value="emit('complete')" />
                </div>
                <div>
                  <div class="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1">
                    <span>年度每股股利（Dividend）</span>
                    <span class="font-mono text-emerald-700 dark:text-emerald-300">${{ stockDividend.toFixed(1) }}</span>
                  </div>
                  <USlider v-model="stockDividend" :min="0" :max="stockEps" :step="0.5" color="success" @update:model-value="emit('complete')" />
                </div>
              </div>

              <div class="lg:col-span-7 min-w-0 space-y-3">
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3.5">
                    <div class="text-xs text-slate-500 dark:text-stone-400">本益比（P/E Ratio）</div>
                    <div class="mt-1 text-2xl font-extrabold font-mono text-indigo-700 dark:text-indigo-300">
                      {{ stockMetrics.peRatio }}x
                    </div>
                    <div class="mt-1 text-[11px] text-slate-500 dark:text-stone-400">歷史典型值約 15 倍</div>
                  </div>
                  <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-3.5">
                    <div class="text-xs text-slate-500 dark:text-stone-400">股利殖利率（Dividend Yield）</div>
                    <div class="mt-1 text-2xl font-extrabold font-mono text-emerald-700 dark:text-emerald-300">
                      {{ stockMetrics.dividendYieldPct }}%
                    </div>
                    <div class="mt-1 text-[11px] text-slate-500 dark:text-stone-400">股利 ÷ 股價</div>
                  </div>
                  <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-3.5">
                    <div class="text-xs text-slate-500 dark:text-stone-400">每股保留盈餘（Retained）</div>
                    <div class="mt-1 text-2xl font-extrabold font-mono text-amber-700 dark:text-amber-300">
                      ${{ stockMetrics.retainedEarningsPerShare }}
                    </div>
                    <div class="mt-1 text-[11px] text-slate-500 dark:text-stone-400">留作企業再投資用</div>
                  </div>
                </div>

                <UAlert
                  color="neutral"
                  variant="soft"
                  icon="i-lucide-activity"
                  :title="`估值解讀：${stockMetrics.valuationLabel}`"
                  description="高本益比代表投資人願意為每 1 元近期盈餘付出更高股價，可能反映市場預期未來獲利大幅成長，也可能代表股價偏高；道瓊工業指數（DJIA）與標普 500（S&P 500）等股價指數，常被視為未來景氣的領先指標。"
                />
              </div>
            </div>
          </div>

          <!-- TAB 3: BANKS -->
          <div v-else-if="item.value === 'bank'" class="mt-4 space-y-4">
            <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 leading-relaxed">
              大型晶片廠能直接發債或上市募資，但巷口的小雜貨店很難吸引大眾直接買它的股票或債券。<strong>銀行（Banks）</strong>透過吸收存款、發放貸款來賺取<strong>利差</strong>，同時還扮演另一項獨特角色：讓存戶能開立支票或刷金融卡（Debit Card），創造出方便交易的<strong>交易媒介（Medium of Exchange）</strong>。
            </p>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div class="lg:col-span-5 space-y-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
                <div>
                  <div class="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1">
                    <span>存款利率（付給儲蓄者）</span>
                    <span class="font-mono text-emerald-700 dark:text-emerald-300">{{ depositRate.toFixed(1) }}%</span>
                  </div>
                  <USlider v-model="depositRate" :min="0.5" :max="4.5" :step="0.5" color="success" @update:model-value="emit('complete')" />
                </div>
                <div>
                  <div class="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1">
                    <span>放款利率（向借款人收取）</span>
                    <span class="font-mono text-amber-700 dark:text-amber-300">{{ loanRate.toFixed(1) }}%</span>
                  </div>
                  <USlider v-model="loanRate" :min="3.0" :max="9.0" :step="0.5" color="secondary" @update:model-value="emit('complete')" />
                </div>
              </div>

              <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                  <div class="rounded-xl bg-white dark:bg-stone-900 border border-emerald-200 dark:border-emerald-800/70 p-3">
                    <UIcon name="i-lucide-piggy-bank" class="h-6 w-6 text-emerald-600 dark:text-emerald-400 mx-auto" />
                    <div class="mt-1 text-xs font-bold text-slate-800 dark:text-stone-200">小額存戶</div>
                    <div class="text-xs text-emerald-700 dark:text-emerald-300 font-mono mt-0.5">獲得 {{ depositRate.toFixed(1) }}% 利息</div>
                    <div class="text-[11px] text-slate-500 dark:text-stone-400 mt-1">兼享支票／金融卡便利</div>
                  </div>
                  <div class="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/70 p-3">
                    <UIcon name="i-lucide-landmark" class="h-6 w-6 text-indigo-600 dark:text-indigo-400 mx-auto" />
                    <div class="mt-1 text-xs font-bold text-slate-800 dark:text-stone-200">銀行中介</div>
                    <div class="text-xs font-mono font-bold mt-0.5" :class="bankSpread > 0 ? 'text-indigo-700 dark:text-indigo-300' : 'text-rose-600 dark:text-rose-400'">
                      利差 {{ bankSpread > 0 ? '+' : '' }}{{ bankSpread.toFixed(1) }}%
                    </div>
                    <div class="text-[11px] text-slate-500 dark:text-stone-400 mt-1">支應營運成本與銀行利潤</div>
                  </div>
                  <div class="rounded-xl bg-white dark:bg-stone-900 border border-amber-200 dark:border-amber-800/70 p-3">
                    <UIcon name="i-lucide-store" class="h-6 w-6 text-amber-600 dark:text-amber-400 mx-auto" />
                    <div class="mt-1 text-xs font-bold text-slate-800 dark:text-stone-200">小雜貨店借款人</div>
                    <div class="text-xs text-amber-700 dark:text-amber-300 font-mono mt-0.5">支付 {{ loanRate.toFixed(1) }}% 利息</div>
                    <div class="text-[11px] text-slate-500 dark:text-stone-400 mt-1">取得店面擴建資本</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- TAB 4: MUTUAL FUNDS -->
          <div v-else class="mt-4 space-y-4">
            <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 leading-relaxed">
              <strong>共同基金（Mutual Fund）</strong>向大眾募集資金並買進一籃子股票與債券，最大好處是讓小資族也能輕鬆落實「不要把所有雞蛋放在同一個籃子裡」的<strong>風險分散（Diversification）</strong>。然而，金融經濟學家發現：由專業經理人頻繁選股的「主動基金」通常收取 0.5%–2.0% 年費，長期平均績效反而落後低費用的<strong>指數型基金（Index Funds）</strong>。
            </p>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
              <div class="lg:col-span-5 space-y-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
                <div>
                  <div class="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1">
                    <span>主動基金年管理費</span>
                    <span class="font-mono text-amber-700 dark:text-amber-300">{{ activeFeePct.toFixed(1) }}%</span>
                  </div>
                  <USlider v-model="activeFeePct" :min="0.5" :max="2.5" :step="0.1" color="secondary" @update:model-value="emit('complete')" />
                </div>
                <div>
                  <div class="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1">
                    <span>指數型基金年管理費</span>
                    <span class="font-mono text-emerald-700 dark:text-emerald-300">{{ indexFeePct.toFixed(1) }}%</span>
                  </div>
                  <USlider v-model="indexFeePct" :min="0.05" :max="0.5" :step="0.05" color="success" @update:model-value="emit('complete')" />
                </div>
                <div>
                  <div class="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1">
                    <span>投資期間（假設毛報酬 {{ grossReturnPct }}%）</span>
                    <span class="font-mono text-indigo-700 dark:text-indigo-300">{{ horizonYears }} 年</span>
                  </div>
                  <USlider v-model="horizonYears" :min="5" :max="40" :step="5" color="primary" @update:model-value="emit('complete')" />
                </div>

                <div class="grid grid-cols-2 gap-2 pt-1">
                  <div class="rounded-lg bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 p-2.5">
                    <div class="text-[11px] text-emerald-800 dark:text-emerald-300">指數基金期末</div>
                    <div class="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-300">
                      ${{ fundSummary.finalIndex.toLocaleString() }}
                    </div>
                  </div>
                  <div class="rounded-lg bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 p-2.5">
                    <div class="text-[11px] text-amber-800 dark:text-amber-300">主動基金期末</div>
                    <div class="font-mono text-sm font-bold text-amber-700 dark:text-amber-300">
                      ${{ fundSummary.finalActive.toLocaleString() }}
                    </div>
                  </div>
                </div>
                <div class="text-xs text-rose-700 dark:text-rose-300 font-semibold">
                  長期費用吃掉的複利差距：${{ fundSummary.totalFeeGap.toLocaleString() }}
                </div>
              </div>

              <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
                <div class="text-xs font-bold text-slate-700 dark:text-stone-300 mb-2">
                  期初投入 $10,000：指數型基金 vs. 主動型基金複利曲線
                </div>
                <svg :viewBox="`0 0 ${fundSvgPaths.w} ${fundSvgPaths.h}`" class="w-full h-auto max-w-full select-none" role="img" aria-label="指數基金與主動基金長期複利比較圖">
                  <line
                    :x1="fundSvgPaths.padL"
                    :y1="fundSvgPaths.padT"
                    :x2="fundSvgPaths.padL"
                    :y2="fundSvgPaths.padT + fundSvgPaths.plotH"
                    stroke="var(--econ-svg-muted-slate)"
                    stroke-width="1.5"
                  />
                  <line
                    :x1="fundSvgPaths.padL"
                    :y1="fundSvgPaths.padT + fundSvgPaths.plotH"
                    :x2="fundSvgPaths.w - fundSvgPaths.padR"
                    :y2="fundSvgPaths.padT + fundSvgPaths.plotH"
                    stroke="var(--econ-svg-muted-slate)"
                    stroke-width="1.5"
                  />

                  <!-- Curves -->
                  <polyline
                    :points="fundSvgPaths.indexPts"
                    fill="none"
                    stroke="#10b981"
                    stroke-width="3"
                    stroke-linecap="round"
                  />
                  <polyline
                    :points="fundSvgPaths.activePts"
                    fill="none"
                    stroke="#f59e0b"
                    stroke-width="3"
                    stroke-dasharray="6 4"
                    stroke-linecap="round"
                  />

                  <!-- End markers -->
                  <circle :cx="fundSvgPaths.endX" :cy="fundSvgPaths.endIndexY" r="4.5" fill="#10b981" />
                  <circle :cx="fundSvgPaths.endX" :cy="fundSvgPaths.endActiveY" r="4.5" fill="#f59e0b" />

                  <text :x="fundSvgPaths.padL + 8" :y="fundSvgPaths.padT + 14" font-size="11" fill="var(--econ-svg-emerald-text)" font-weight="700">
                    — 指數基金（年費 {{ indexFeePct.toFixed(1) }}%）
                  </text>
                  <text :x="fundSvgPaths.padL + 8" :y="fundSvgPaths.padT + 30" font-size="11" fill="var(--econ-svg-amber-text)" font-weight="700">
                    --- 主動基金（年費 {{ activeFeePct.toFixed(1) }}%）
                  </text>

                  <text :x="fundSvgPaths.padL" :y="fundSvgPaths.h - 10" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted-slate)">第 0 年</text>
                  <text :x="fundSvgPaths.endX" :y="fundSvgPaths.h - 10" text-anchor="end" font-size="11" fill="var(--econ-svg-muted-slate)">第 {{ horizonYears }} 年</text>
                  <text :x="fundSvgPaths.padL - 6" :y="fundSvgPaths.padT + 8" text-anchor="end" font-size="11" fill="var(--econ-svg-muted-slate)">
                    ${{ Math.round(fundSvgPaths.maxVal / 1000) }}k
                  </text>
                  <text :x="fundSvgPaths.padL - 6" :y="fundSvgPaths.padT + fundSvgPaths.plotH" text-anchor="end" font-size="11" fill="var(--econ-svg-muted-slate)">
                    $0
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </template>
      </UTabs>
    </div>

    <div class="mt-5">
      <UAccordion :items="educationAccordion" />
    </div>
  </section>
</template>
