<script setup lang="ts">
import { evaluateProfitComparison, formatCh13Currency } from '~/utils/ch13Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const hasInteracted = ref(false)
function markDone() {
  if (!hasInteracted.value) {
    hasInteracted.value = true
    emit('complete')
  }
}

type PresetKey = 'caroline-savings' | 'caroline-loan' | 'caroline-high-wage' | 'mcdonald-banjo'

const activePreset = ref<PresetKey>('caroline-savings')
const totalRevenue = ref(300000)
const explicitOperatingCost = ref(150000)
const forgoneWagePerHour = ref(100)
const ownerHours = ref(1000)
const totalCapitalInvested = ref(300000)
const borrowedCapital = ref(0)
const interestRatePct = ref(5)

const scenarioPresets: {
  key: PresetKey
  label: string
  note: string
  values: {
    totalRevenue: number
    explicitOperatingCost: number
    forgoneWagePerHour: number
    ownerHours: number
    totalCapitalInvested: number
    borrowedCapital: number
    interestRatePct: number
  }
}[] = [
  {
    key: 'caroline-savings',
    label: '全自籌資金（$300,000）',
    note: 'Caroline 全額拿出存款買廠，沒有銀行利息支出，因此會計師只計入原料與薪資；經濟學家則把放棄的 5% 定存利息（$15,000）與程式設計師薪資一併計入。',
    values: {
      totalRevenue: 300000,
      explicitOperatingCost: 150000,
      forgoneWagePerHour: 100,
      ownerHours: 1000,
      totalCapitalInvested: 300000,
      borrowedCapital: 0,
      interestRatePct: 5
    }
  },
  {
    key: 'caroline-loan',
    label: '存款 $100k + 貸款 $200k',
    note: '改向銀行貸款 $200,000（年息 5% = $10,000）。會計利潤因銀行利息流出而減少 $10,000，但經濟學家算出的總資本機會成本仍是 $15,000，經濟利潤完全不變！',
    values: {
      totalRevenue: 300000,
      explicitOperatingCost: 150000,
      forgoneWagePerHour: 100,
      ownerHours: 1000,
      totalCapitalInvested: 300000,
      borrowedCapital: 200000,
      interestRatePct: 5
    }
  },
  {
    key: 'caroline-high-wage',
    label: '程式時薪漲至 $200',
    note: '當 Caroline 當工程師的市場身價翻倍，帳面會計利潤雖然仍有 $150,000，但經濟利潤已轉負（-$65,000），顯示繼續經營餅乾廠並不划算。',
    values: {
      totalRevenue: 300000,
      explicitOperatingCost: 150000,
      forgoneWagePerHour: 200,
      ownerHours: 1000,
      totalCapitalInvested: 300000,
      borrowedCapital: 0,
      interestRatePct: 5
    }
  },
  {
    key: 'mcdonald-banjo',
    label: '農夫教班卓琴 vs. 種田',
    note: '農夫花 10 小時種下 $100 種子並收成 $200，放棄了時薪 $20 的班卓琴教學（$200）。會計利潤賺 $100，經濟利潤卻虧損 $100。',
    values: {
      totalRevenue: 200,
      explicitOperatingCost: 100,
      forgoneWagePerHour: 20,
      ownerHours: 10,
      totalCapitalInvested: 0,
      borrowedCapital: 0,
      interestRatePct: 0
    }
  }
]

function applyPreset(key: PresetKey) {
  const preset = scenarioPresets.find((p) => p.key === key)
  if (!preset) return
  activePreset.value = key
  totalRevenue.value = preset.values.totalRevenue
  explicitOperatingCost.value = preset.values.explicitOperatingCost
  forgoneWagePerHour.value = preset.values.forgoneWagePerHour
  ownerHours.value = preset.values.ownerHours
  totalCapitalInvested.value = preset.values.totalCapitalInvested
  borrowedCapital.value = preset.values.borrowedCapital
  interestRatePct.value = preset.values.interestRatePct
  markDone()
}

function resetDefault() {
  applyPreset('caroline-savings')
}

const isSmallScale = computed(() => activePreset.value === 'mcdonald-banjo')

const result = computed(() =>
  evaluateProfitComparison({
    totalRevenue: totalRevenue.value,
    explicitOperatingCost: explicitOperatingCost.value,
    forgoneWagePerHour: forgoneWagePerHour.value,
    ownerHours: ownerHours.value,
    totalCapitalInvested: totalCapitalInvested.value,
    borrowedCapital: borrowedCapital.value,
    interestRatePct: interestRatePct.value
  })
)

const activeNote = computed(
  () => scenarioPresets.find((p) => p.key === activePreset.value)?.note ?? ''
)

// SVG stacked bar coordinates (viewBox 0 0 420 260)
const svgBarTop = 36
const svgBarBottom = 216
const svgBarHeight = svgBarBottom - svgBarTop

const scaleMax = computed(() => {
  const maxVal = Math.max(
    result.value.totalRevenue,
    result.value.totalOpportunityCost,
    result.value.totalExplicitCost,
    1
  )
  return maxVal * 1.12
})

function barH(amount: number): number {
  return Math.max(0, (Math.max(0, amount) / scaleMax.value) * svgBarHeight)
}

const econBars = computed(() => {
  const r = result.value
  const hExplicit = barH(r.totalExplicitCost)
  const hImplicit = barH(r.totalImplicitCost)
  const hProfit = barH(r.economicProfit)
  const hLoss = barH(-r.economicProfit)

  const yExplicit = svgBarBottom - hExplicit
  const yImplicit = yExplicit - hImplicit
  const yProfit = yImplicit - hProfit
  const yRevenueLine = svgBarBottom - barH(r.totalRevenue)

  return { hExplicit, hImplicit, hProfit, hLoss, yExplicit, yImplicit, yProfit, yRevenueLine }
})

const acctBars = computed(() => {
  const r = result.value
  const hExplicit = barH(r.totalExplicitCost)
  const hProfit = barH(r.accountingProfit)
  const yExplicit = svgBarBottom - hExplicit
  const yProfit = yExplicit - hProfit
  return { hExplicit, hProfit, yExplicit, yProfit }
})
</script>

<template>
  <section
    id="sec-what-are-costs"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <UBadge color="primary" variant="subtle">核心概念 · 機會成本與利潤</UBadge>
          <UBadge color="neutral" variant="soft">產業組織起點</UBadge>
        </div>
        <h2 class="mt-2 text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          什麼是成本？經濟利潤 vs. 會計利潤
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        color="neutral"
        variant="soft"
        size="xs"
        @click="resetDefault"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · Caroline 的餅乾工廠帳本之謎
      </div>
      Caroline 經營一家手工餅乾工廠，目標是讓<strong>利潤（Profit = 總收益 − 總成本）</strong>最大化。她除了花錢買麵粉、奶油與雇用員工（<strong>外顯成本 Explicit Costs</strong>），本身還是一位時薪 $100 的程式設計師，且當初拿出 $300,000 存款買下工廠，放棄了原本年利率 5% 的定存利息（<strong>隱含成本 Implicit Costs</strong>）。會計師只記錄現金流出，經濟學家卻把所有<strong>機會成本（Opportunity Costs）</strong>都算進去——究竟哪一份報表才能告訴 Caroline「這家工廠值不值得繼續開」？
    </div>

    <!-- Scenario Presets -->
    <div class="mt-4 flex flex-wrap gap-2">
      <UButton
        v-for="preset in scenarioPresets"
        :key="preset.key"
        size="xs"
        :color="activePreset === preset.key ? 'primary' : 'neutral'"
        :variant="activePreset === preset.key ? 'solid' : 'outline'"
        @click="applyPreset(preset.key)"
      >
        {{ preset.label }}
      </UButton>
    </div>

    <!-- Main Split Lab -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Controls -->
      <div class="lg:col-span-5 min-w-0 space-y-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
        <div class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-stone-400">
          調整收支與資金結構
        </div>

        <div v-if="!isSmallScale" class="space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1">
              <span class="font-medium text-slate-700 dark:text-stone-300">年總收益（Total Revenue）</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh13Currency(totalRevenue) }}</span>
            </div>
            <USlider
              v-model="totalRevenue"
              :min="150000"
              :max="450000"
              :step="10000"
              color="primary"
              @update:model-value="markDone"
            />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1">
              <span class="font-medium text-slate-700 dark:text-stone-300">原料與薪資（外顯營運成本）</span>
              <span class="font-mono font-bold text-rose-700 dark:text-rose-300">{{ formatCh13Currency(explicitOperatingCost) }}</span>
            </div>
            <USlider
              v-model="explicitOperatingCost"
              :min="80000"
              :max="260000"
              :step="10000"
              color="error"
              @update:model-value="markDone"
            />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1">
              <span class="font-medium text-slate-700 dark:text-stone-300">放棄的程式設計師時薪（× 1,000 小時）</span>
              <span class="font-mono font-bold text-amber-700 dark:text-amber-300">${{ forgoneWagePerHour }}/hr</span>
            </div>
            <USlider
              v-model="forgoneWagePerHour"
              :min="40"
              :max="250"
              :step="10"
              color="secondary"
              @update:model-value="markDone"
            />
          </div>

          <div class="pt-2 border-t border-stone-200 dark:border-stone-800">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1">
              <span class="font-medium text-slate-700 dark:text-stone-300">購廠 $300,000 中向銀行貸款金額</span>
              <span class="font-mono font-bold text-slate-800 dark:text-stone-200">{{ formatCh13Currency(borrowedCapital) }}</span>
            </div>
            <USlider
              v-model="borrowedCapital"
              :min="0"
              :max="300000"
              :step="50000"
              color="neutral"
              @update:model-value="markDone"
            />
            <div class="mt-2 flex flex-wrap justify-between gap-2 text-xs text-slate-600 dark:text-stone-400">
              <span>銀行利息（外顯）：<strong class="text-rose-700 dark:text-rose-300">{{ formatCh13Currency(result.loanInterestExplicit) }}</strong></span>
              <span>放棄定存息（隱含）：<strong class="text-amber-700 dark:text-amber-300">{{ formatCh13Currency(result.forgoneSavingsInterestImplicit) }}</strong></span>
            </div>
          </div>
        </div>

        <div v-else class="space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1">
              <span class="font-medium text-slate-700 dark:text-stone-300">農作物總收益（TR）</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh13Currency(totalRevenue) }}</span>
            </div>
            <USlider
              v-model="totalRevenue"
              :min="100"
              :max="400"
              :step="20"
              color="primary"
              @update:model-value="markDone"
            />
          </div>
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1">
              <span class="font-medium text-slate-700 dark:text-stone-300">種子花費（外顯成本）</span>
              <span class="font-mono font-bold text-rose-700 dark:text-rose-300">{{ formatCh13Currency(explicitOperatingCost) }}</span>
            </div>
            <USlider
              v-model="explicitOperatingCost"
              :min="50"
              :max="200"
              :step="10"
              color="error"
              @update:model-value="markDone"
            />
          </div>
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1">
              <span class="font-medium text-slate-700 dark:text-stone-300">班卓琴教學時薪（× 10 小時）</span>
              <span class="font-mono font-bold text-amber-700 dark:text-amber-300">${{ forgoneWagePerHour }}/hr</span>
            </div>
            <USlider
              v-model="forgoneWagePerHour"
              :min="10"
              :max="40"
              :step="5"
              color="secondary"
              @update:model-value="markDone"
            />
          </div>
        </div>

        <UAlert
          :color="result.decision === 'stay' ? 'success' : result.decision === 'exit' ? 'error' : 'warning'"
          variant="subtle"
          :icon="result.decision === 'stay' ? 'i-lucide-trending-up' : 'i-lucide-alert-triangle'"
          :title="
            result.decision === 'stay'
              ? '經濟利潤為正：值得繼續經營'
              : result.decision === 'exit'
                ? '經濟利潤為負：應考慮退出市場'
                : '經濟利潤為零：剛好彌補所有機會成本'
          "
          :description="activeNote"
        />
      </div>

      <!-- SVG Comparison + KPIs -->
      <div class="lg:col-span-7 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg viewBox="0 0 420 260" class="w-full h-auto max-w-full select-none" role="img" aria-label="經濟學家與會計師利潤視角對照圖">
            <!-- Baseline -->
            <line x1="36" :y1="svgBarBottom" x2="390" :y2="svgBarBottom" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />

            <!-- Revenue reference dashed line -->
            <line
              x1="44"
              :y1="econBars.yRevenueLine"
              x2="384"
              :y2="econBars.yRevenueLine"
              stroke="#4f46e5"
              stroke-width="1.5"
              stroke-dasharray="5 4"
            />
            <text
              x="384"
              :y="Math.max(18, econBars.yRevenueLine - 6)"
              text-anchor="end"
              fill="var(--econ-svg-indigo-text)"
              font-size="11"
              font-weight="700"
            >
              總收益 TR = {{ formatCh13Currency(result.totalRevenue) }}
            </text>

            <!-- Left Column: Economist View -->
            <text x="128" y="236" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700">
              經濟學家視角
            </text>
            <text x="128" y="251" text-anchor="middle" fill="var(--econ-svg-muted-slate)" font-size="11">
              (含外顯 + 隱含成本)
            </text>

            <!-- Explicit Cost -->
            <rect
              x="76"
              :y="econBars.yExplicit"
              width="104"
              :height="econBars.hExplicit"
              fill="#fda4af"
              stroke="#e11d48"
              stroke-width="1.2"
              rx="3"
            />
            <text
              v-if="econBars.hExplicit >= 18"
              x="128"
              :y="econBars.yExplicit + econBars.hExplicit / 2 + 4"
              text-anchor="middle"
              fill="var(--econ-svg-rose-text)"
              font-size="11"
              font-weight="600"
            >
              外顯成本
            </text>

            <!-- Implicit Cost -->
            <rect
              x="76"
              :y="econBars.yImplicit"
              width="104"
              :height="econBars.hImplicit"
              fill="#fcd34d"
              stroke="#d97706"
              stroke-width="1.2"
              rx="3"
            />
            <text
              v-if="econBars.hImplicit >= 18"
              x="128"
              :y="econBars.yImplicit + econBars.hImplicit / 2 + 4"
              text-anchor="middle"
              fill="var(--econ-svg-amber-text)"
              font-size="11"
              font-weight="600"
            >
              隱含成本
            </text>

            <!-- Economic Profit (if positive) -->
            <rect
              v-if="result.economicProfit > 0"
              x="76"
              :y="econBars.yProfit"
              width="104"
              :height="econBars.hProfit"
              fill="#6ee7b7"
              stroke="#059669"
              stroke-width="1.2"
              rx="3"
            />
            <text
              v-if="result.economicProfit > 0 && econBars.hProfit >= 16"
              x="128"
              :y="econBars.yProfit + econBars.hProfit / 2 + 4"
              text-anchor="middle"
              fill="var(--econ-svg-emerald-text)"
              font-size="11"
              font-weight="700"
            >
              經濟利潤
            </text>

            <!-- Economic Loss callout if negative -->
            <g v-if="result.economicProfit < 0">
              <rect
                x="76"
                :y="econBars.yImplicit"
                width="104"
                :height="Math.max(4, econBars.yRevenueLine - econBars.yImplicit)"
                fill="none"
                stroke="#dc2626"
                stroke-width="2"
                stroke-dasharray="4 3"
                rx="3"
              />
              <text
                x="128"
                :y="Math.max(18, econBars.yImplicit - 6)"
                text-anchor="middle"
                fill="#dc2626"
                font-size="11"
                font-weight="700"
              >
                經濟虧損 {{ formatCh13Currency(result.economicProfit) }}
              </text>
            </g>

            <!-- Right Column: Accountant View -->
            <text x="292" y="236" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700">
              會計師視角
            </text>
            <text x="292" y="251" text-anchor="middle" fill="var(--econ-svg-muted-slate)" font-size="11">
              (僅計入現金外顯成本)
            </text>

            <!-- Explicit Cost -->
            <rect
              x="240"
              :y="acctBars.yExplicit"
              width="104"
              :height="acctBars.hExplicit"
              fill="#fda4af"
              stroke="#e11d48"
              stroke-width="1.2"
              rx="3"
            />
            <text
              v-if="acctBars.hExplicit >= 18"
              x="292"
              :y="acctBars.yExplicit + acctBars.hExplicit / 2 + 4"
              text-anchor="middle"
              fill="var(--econ-svg-rose-text)"
              font-size="11"
              font-weight="600"
            >
              外顯成本
            </text>

            <!-- Accounting Profit -->
            <rect
              v-if="result.accountingProfit > 0"
              x="240"
              :y="acctBars.yProfit"
              width="104"
              :height="acctBars.hProfit"
              fill="#a5b4fc"
              stroke="#4f46e5"
              stroke-width="1.2"
              rx="3"
            />
            <text
              v-if="result.accountingProfit > 0 && acctBars.hProfit >= 18"
              x="292"
              :y="acctBars.yProfit + acctBars.hProfit / 2 + 4"
              text-anchor="middle"
              fill="var(--econ-svg-indigo-text)"
              font-size="11"
              font-weight="700"
            >
              會計利潤
            </text>
          </svg>
        </div>

        <!-- KPI Summary Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-3.5">
            <div class="text-xs font-medium text-indigo-700 dark:text-indigo-300">會計利潤（Accounting Profit）</div>
            <div class="mt-1 text-xl font-bold font-mono text-indigo-900 dark:text-indigo-200">
              {{ formatCh13Currency(result.accountingProfit) }}
            </div>
            <div class="mt-1 text-xs text-slate-600 dark:text-stone-400">
              總收益 − 外顯成本 {{ formatCh13Currency(result.totalExplicitCost) }}
            </div>
          </div>

          <div
            class="rounded-xl border p-3.5"
            :class="
              result.economicProfit >= 0
                ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30'
                : 'border-rose-200 dark:border-rose-800/70 bg-rose-50/60 dark:bg-rose-950/35'
            "
          >
            <div
              class="text-xs font-medium"
              :class="result.economicProfit >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'"
            >
              經濟利潤（Economic Profit）
            </div>
            <div
              class="mt-1 text-xl font-bold font-mono"
              :class="result.economicProfit >= 0 ? 'text-emerald-900 dark:text-emerald-200' : 'text-rose-900 dark:text-rose-200'"
            >
              {{ formatCh13Currency(result.economicProfit) }}
            </div>
            <div class="mt-1 text-xs text-slate-600 dark:text-stone-400">
              扣除總機會成本 {{ formatCh13Currency(result.totalOpportunityCost) }}（含隱含 {{ formatCh13Currency(result.totalImplicitCost) }}）
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
