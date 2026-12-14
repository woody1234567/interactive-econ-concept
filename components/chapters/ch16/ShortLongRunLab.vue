<script setup lang="ts">
import {
  CONSULTANT_CASES,
  CH16_DEFAULT_FIRM_PARAMS,
  calcDemandPrice,
  calcMarginalCost,
  calcMarginalRevenue,
  ch16Round2 as round2,
  sampleATCCurve,
  solveFirmEquilibrium
} from '~/utils/ch16Economy'

const emit = defineEmits<{ (e: 'complete'): void }>()

const firmCount = ref<number>(CH16_DEFAULT_FIRM_PARAMS.firmCount)
const selectedCaseId = ref<string>(CONSULTANT_CASES[0].id)
const revealedCases = ref<Record<string, boolean>>({})

const A = CH16_DEFAULT_FIRM_PARAMS.marketDemandScale // 100
const F = CH16_DEFAULT_FIRM_PARAMS.fixedCost // 50

const metrics = computed(() => solveFirmEquilibrium(firmCount.value, A, F))

// SVG coordinate mapping (viewBox 0 0 460 300)
const padL = 48
const padR = 24
const padT = 22
const padB = 42
const plotW = 460 - padL - padR
const plotH = 300 - padT - padB
const maxQ = 14
const maxP = 45

function xOf(q: number): number {
  return padL + (Math.min(maxQ, Math.max(0, q)) / maxQ) * plotW
}

function yOf(p: number): number {
  return padT + (1 - Math.min(maxP, Math.max(0, p)) / maxP) * plotH
}

const atcPath = computed(() => {
  const pts = sampleATCCurve(1.2, 13.5, F, 70).filter((pt) => pt.p <= maxP)
  return pts
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xOf(pt.q).toFixed(1)} ${yOf(pt.p).toFixed(1)}`)
    .join(' ')
})

const mcPath = computed(() => {
  const qEnd = Math.min(maxQ, maxP / 2)
  return `M ${xOf(0).toFixed(1)} ${yOf(0).toFixed(1)} L ${xOf(qEnd).toFixed(1)} ${yOf(calcMarginalCost(qEnd)).toFixed(1)}`
})

const demandPath = computed(() => {
  const intercept = A / firmCount.value
  const qStart = intercept > maxP ? intercept - maxP : 0
  const pStart = calcDemandPrice(qStart, A, firmCount.value)
  const qEnd = Math.min(maxQ, intercept)
  const pEnd = calcDemandPrice(qEnd, A, firmCount.value)
  return `M ${xOf(qStart).toFixed(1)} ${yOf(pStart).toFixed(1)} L ${xOf(qEnd).toFixed(1)} ${yOf(pEnd).toFixed(1)}`
})

const mrPath = computed(() => {
  const intercept = A / firmCount.value
  const qStart = intercept > maxP ? (intercept - maxP) / 2 : 0
  const pStart = calcMarginalRevenue(qStart, A, firmCount.value)
  const qEnd = Math.min(maxQ, intercept / 2)
  const pEnd = calcMarginalRevenue(qEnd, A, firmCount.value)
  return `M ${xOf(qStart).toFixed(1)} ${yOf(pStart).toFixed(1)} L ${xOf(qEnd).toFixed(1)} ${yOf(pEnd).toFixed(1)}`
})

const profitRect = computed(() => {
  const m = metrics.value
  const topP = Math.min(maxP, Math.max(m.price, m.averageTotalCost))
  const botP = Math.min(maxP, Math.min(m.price, m.averageTotalCost))
  return {
    x: xOf(0),
    y: yOf(topP),
    width: Math.max(0, xOf(m.profitMaxQ) - xOf(0)),
    height: Math.max(0, yOf(botP) - yOf(topP))
  }
})

function setFirmCount(n: number) {
  firmCount.value = n
  emit('complete')
}

function stepTowardLongRun() {
  if (firmCount.value < 5) {
    firmCount.value = Math.min(5, +(firmCount.value + 0.5).toFixed(1))
  } else if (firmCount.value > 5) {
    firmCount.value = Math.max(5, +(firmCount.value - 0.5).toFixed(1))
  }
  emit('complete')
}

function resetDefaults() {
  firmCount.value = 5
}

const activeConsultantCase = computed(
  () => CONSULTANT_CASES.find((c) => c.id === selectedCaseId.value) ?? CONSULTANT_CASES[0]
)

function revealConsultant(id: string) {
  revealedCases.value = { ...revealedCases.value, [id]: true }
  emit('complete')
}
</script>

<template>
  <section
    id="sec-short-long-run"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">互動實驗 · 短期與長期均衡</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">自由進出與相切條件</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          短期獲利、新店湧入與長期零利潤相切均衡
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetDefaults"
      >
        重設預設值 (N = 5)
      </UButton>
    </div>

    <!-- Self-Contained Background Story -->
    <div
      class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300"
    >
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 街角手沖咖啡館的創業週期
      </div>
      假設你在社區開了一家主打自家烘焙的特色咖啡館。由於風味與裝潢獨具特色，你就像小型獨占者一樣面對<strong>負斜率需求曲線</strong>，依循
      <strong class="text-slate-900 dark:text-stone-100">邊際收益 = 邊際成本（MR = MC）</strong>決定最適杯數並訂出售價。但好景不常：只要大家發現開咖啡館能賺到豐厚的經濟利潤，新店家就會不斷湧入同一條街，瓜分你的客源（需求線左移）；反之若開太多店導致集體虧損，撐不住的店家會關門退出（留存店家的需求線右移）。拖動下方「市場廠商數量 N」，親眼見證市場如何自動收斂到<strong>零經濟利潤的相切均衡</strong>！
    </div>

    <!-- Main Split: Controls + Interactive SVG -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Left Controls -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label class="text-xs sm:text-sm font-bold text-slate-800 dark:text-stone-200">
                市場上的競爭廠商數（N）
              </label>
              <span class="font-mono text-base font-bold text-indigo-700 dark:text-indigo-300">
                {{ firmCount }} 家
              </span>
            </div>
            <USlider
              v-model="firmCount"
              :min="2.5"
              :max="9"
              :step="0.5"
              color="primary"
              @update:model-value="emit('complete')"
            />
            <div class="flex justify-between text-xs text-slate-500 dark:text-stone-400 mt-1">
              <span>2.5 家（少數競爭・高利潤）</span>
              <span>9 家（過度擁擠・虧損）</span>
            </div>
          </div>

          <div class="flex flex-wrap gap-2">
            <UButton
              size="xs"
              :variant="firmCount === 3 ? 'solid' : 'soft'"
              color="success"
              @click="setFirmCount(3)"
            >
              短期獲利 (N = 3)
            </UButton>
            <UButton
              size="xs"
              :variant="firmCount === 5 ? 'solid' : 'soft'"
              color="primary"
              @click="setFirmCount(5)"
            >
              長期均衡 (N = 5)
            </UButton>
            <UButton
              size="xs"
              :variant="firmCount === 8 ? 'solid' : 'soft'"
              color="error"
              @click="setFirmCount(8)"
            >
              短期虧損 (N = 8)
            </UButton>
            <UButton
              v-if="firmCount !== 5"
              size="xs"
              variant="outline"
              color="neutral"
              icon="i-lucide-arrow-right-circle"
              @click="stepTowardLongRun"
            >
              {{ firmCount < 5 ? '模擬新廠商進入 (+0.5)' : '模擬虧損廠商退出 (-0.5)' }}
            </UButton>
          </div>
        </div>

        <!-- Live Regime Alert -->
        <UAlert
          :color="
            metrics.regime === 'profit'
              ? 'success'
              : metrics.regime === 'loss'
                ? 'error'
                : 'primary'
          "
          variant="subtle"
          :icon="
            metrics.regime === 'profit'
              ? 'i-lucide-trending-up'
              : metrics.regime === 'loss'
                ? 'i-lucide-trending-down'
                : 'i-lucide-check-circle-2'
          "
          :title="
            metrics.regime === 'profit'
              ? '短期賺取正經濟利潤 → 吸引新廠商進入！'
              : metrics.regime === 'loss'
                ? '短期發生經濟虧損 → 迫使部分廠商退出！'
                : '長期均衡達成：D 與 ATC 完美相切（零經濟利潤）'
          "
          :description="
            metrics.regime === 'profit'
              ? `售價 P = $${round2(metrics.price)} 高於平均總成本 ATC = $${round2(metrics.averageTotalCost)}，每家賺取 $${round2(metrics.profit)}。新廠商湧入將使既有廠商的需求線 D 與 MR 持續左移。`
              : metrics.regime === 'loss'
                ? `售價 P = $${round2(metrics.price)} 低於平均總成本 ATC = $${round2(metrics.averageTotalCost)}，每家虧損 $${round2(Math.abs(metrics.profit))}。廠商退出將減少替代品，使留存業者的需求線右移。`
                : `此時 N* = 5，P = ATC = $15（經濟利潤 = $0），新廠商沒有進入誘因、現有廠商也不想退出。但請注意：售價 $15 依然大於邊際成本 MC = $10！`
          "
        />

        <!-- Numeric KPI Grid -->
        <div class="grid grid-cols-2 gap-2.5 text-xs">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-3">
            <div class="text-slate-500 dark:text-stone-400">最適產量 Q* (MR = MC)</div>
            <div class="font-mono text-base font-bold text-slate-900 dark:text-stone-100 mt-0.5">
              {{ round2(metrics.profitMaxQ) }} 單位
            </div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-3">
            <div class="text-slate-500 dark:text-stone-400">定價 P* vs. 平均成本 ATC</div>
            <div class="font-mono text-base font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">
              ${{ round2(metrics.price) }} / ${{ round2(metrics.averageTotalCost) }}
            </div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-3">
            <div class="text-slate-500 dark:text-stone-400">邊際成本 MC（加價 Markup）</div>
            <div class="font-mono text-base font-bold text-amber-700 dark:text-amber-300 mt-0.5">
              ${{ round2(metrics.marginalCost) }} (+${{ round2(metrics.markup) }})
            </div>
          </div>
          <div
            class="rounded-xl border p-3"
            :class="
              metrics.regime === 'profit'
                ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35'
                : metrics.regime === 'loss'
                  ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50/60 dark:bg-rose-950/35'
                  : 'border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/60 dark:bg-indigo-950/40'
            "
          >
            <div class="text-slate-600 dark:text-stone-400">單一廠商經濟利潤 π</div>
            <div
              class="font-mono text-base font-bold mt-0.5"
              :class="
                metrics.regime === 'profit'
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : metrics.regime === 'loss'
                    ? 'text-rose-700 dark:text-rose-300'
                    : 'text-indigo-700 dark:text-indigo-300'
              "
            >
              {{ metrics.profit >= 0 ? '+' : '-' }}${{ round2(Math.abs(metrics.profit)) }}
            </div>
          </div>
        </div>
      </div>

      <!-- Right Interactive SVG -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs">
          <span class="font-semibold text-slate-700 dark:text-stone-300">單一獨占性競爭廠商的成本與需求圖</span>
          <div class="flex flex-wrap items-center gap-3 text-slate-600 dark:text-stone-400">
            <span class="inline-flex items-center gap-1">
              <span class="w-3 h-0.5 bg-indigo-600 inline-block" /> Demand (D)
            </span>
            <span class="inline-flex items-center gap-1">
              <span class="w-3 h-0.5 bg-indigo-400 border-b border-dashed inline-block" /> MR
            </span>
            <span class="inline-flex items-center gap-1">
              <span class="w-3 h-0.5 bg-rose-600 inline-block" /> MC
            </span>
            <span class="inline-flex items-center gap-1">
              <span class="w-3 h-0.5 bg-amber-600 inline-block" /> ATC
            </span>
          </div>
        </div>

        <svg
          viewBox="0 0 460 300"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="獨占性競爭廠商短期與長期均衡圖"
        >
          <!-- Grid lines -->
          <g stroke="var(--econ-svg-grid)" stroke-width="1">
            <line v-for="p in [10, 20, 30, 40]" :key="`gp-${p}`" :x1="padL" :y1="yOf(p)" :x2="460 - padR" :y2="yOf(p)" />
            <line v-for="q in [2, 4, 6, 8, 10, 12]" :key="`gq-${q}`" :x1="xOf(q)" :y1="padT" :x2="xOf(q)" :y2="300 - padB" />
          </g>

          <!-- Profit / Loss Shaded Rectangle -->
          <rect
            v-if="Math.abs(metrics.profit) > 0.5 && metrics.averageTotalCost <= maxP"
            :x="profitRect.x"
            :y="profitRect.y"
            :width="profitRect.width"
            :height="profitRect.height"
            :fill="metrics.profit > 0 ? '#10b981' : '#f43f5e'"
            fill-opacity="0.2"
          />

          <!-- Axes -->
          <line :x1="padL" :y1="padT" :x2="padL" :y2="300 - padB" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <line :x1="padL" :y1="300 - padB" :x2="460 - padR" :y2="300 - padB" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

          <!-- Axis Ticks -->
          <g class="fill-slate-500 dark:fill-stone-400 text-[11px]">
            <text v-for="p in [0, 10, 20, 30, 40]" :key="`tp-${p}`" :x="padL - 8" :y="yOf(p) + 4" text-anchor="end">
              ${{ p }}
            </text>
            <text v-for="q in [0, 2, 4, 6, 8, 10, 12]" :key="`tq-${q}`" :x="xOf(q)" :y="300 - padB + 16" text-anchor="middle">
              {{ q }}
            </text>
          </g>

          <text :x="padL - 6" :y="padT - 8" text-anchor="start" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-bold">
            價格 / 成本 ($)
          </text>
          <text :x="460 - padR" :y="292" text-anchor="end" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-bold">
            單一廠商產量 (Q)
          </text>

          <!-- Curves -->
          <path :d="atcPath" fill="none" stroke="#d97706" stroke-width="2.5" />
          <path :d="mcPath" fill="none" stroke="#e11d48" stroke-width="2.5" />
          <path :d="demandPath" fill="none" stroke="#4f46e5" stroke-width="2.5" />
          <path :d="mrPath" fill="none" stroke="#6366f1" stroke-width="2" stroke-dasharray="5 4" />

          <!-- Guide Lines for Q*, P*, ATC -->
          <line
            :x1="xOf(metrics.profitMaxQ)"
            :y1="yOf(Math.min(maxP, Math.max(metrics.price, metrics.averageTotalCost)))"
            :x2="xOf(metrics.profitMaxQ)"
            :y2="300 - padB"
            stroke="var(--econ-svg-muted-slate)"
            stroke-width="1.2"
            stroke-dasharray="4 3"
          />
          <line
            :x1="padL"
            :y1="yOf(metrics.price)"
            :x2="xOf(metrics.profitMaxQ)"
            :y2="yOf(metrics.price)"
            stroke="#4f46e5"
            stroke-width="1.2"
            stroke-dasharray="4 3"
          />
          <line
            v-if="metrics.averageTotalCost <= maxP"
            :x1="padL"
            :y1="yOf(metrics.averageTotalCost)"
            :x2="xOf(metrics.profitMaxQ)"
            :y2="yOf(metrics.averageTotalCost)"
            stroke="#d97706"
            stroke-width="1.2"
            stroke-dasharray="4 3"
          />

          <!-- Key Points -->
          <!-- MR = MC Point -->
          <circle
            :cx="xOf(metrics.profitMaxQ)"
            :cy="yOf(metrics.marginalCost)"
            r="4.5"
            fill="#e11d48"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="1.5"
          />
          <!-- Price Point on Demand -->
          <circle
            :cx="xOf(metrics.profitMaxQ)"
            :cy="yOf(metrics.price)"
            r="5"
            fill="#4f46e5"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="1.5"
          />
          <!-- Efficient Scale Dot (min ATC) -->
          <circle
            :cx="xOf(metrics.efficientScaleQ)"
            :cy="yOf(metrics.minATC)"
            r="3.5"
            fill="#d97706"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="1.2"
          />

          <!-- Curve End Labels -->
          <text :x="xOf(12.2)" :y="yOf(calcATC(12.2, F)) - 8" class="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">
            ATC
          </text>
          <text :x="xOf(12.2)" :y="yOf(calcMarginalCost(12.2)) - 6" class="fill-rose-700 dark:fill-rose-300 text-[11px] font-bold">
            MC
          </text>
          <text
            :x="xOf(Math.min(12.8, A / firmCount - 1))"
            :y="yOf(Math.max(2, calcDemandPrice(Math.min(12.8, A / firmCount - 1), A, firmCount))) - 6"
            class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold"
          >
            D
          </text>
          <text
            :x="xOf(Math.min(12, A / (2 * firmCount))) + 4"
            :y="300 - padB - 6"
            class="fill-indigo-500 text-[11px] font-bold"
          >
            MR
          </text>

          <!-- Dynamic Point Annotations -->
          <text
            :x="xOf(metrics.profitMaxQ) + 8"
            :y="yOf(metrics.price) - 6"
            class="fill-indigo-800 dark:fill-indigo-300 text-[11px] font-bold"
          >
            P*={{ round2(metrics.price) }}
          </text>
          <text
            v-if="metrics.regime === 'zero-profit'"
            :x="xOf(metrics.profitMaxQ) + 8"
            :y="yOf(metrics.price) + 12"
            class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold"
          >
            相切點 (P=ATC)
          </text>
          <text
            v-else-if="Math.abs(metrics.profit) > 0.5 && metrics.averageTotalCost <= maxP"
            :x="xOf(metrics.profitMaxQ / 2)"
            :y="(yOf(metrics.price) + yOf(metrics.averageTotalCost)) / 2 + 4"
            text-anchor="middle"
            :class="metrics.profit > 0 ? 'fill-emerald-800 dark:fill-emerald-300' : 'fill-rose-800 dark:fill-rose-300'"
            class="text-[11px] font-bold"
          >
            {{ metrics.profit > 0 ? '經濟利潤' : '經濟虧損' }}
          </text>
        </svg>

        <p class="text-xs text-slate-500 dark:text-stone-400 mt-2 leading-relaxed">
          模型設定：單店需求 <code class="font-mono text-slate-700 dark:text-stone-300">P = 100/N − Q</code>、邊際收益
          <code class="font-mono text-slate-700 dark:text-stone-300">MR = 100/N − 2Q</code>、總成本
          <code class="font-mono text-slate-700 dark:text-stone-300">TC = 50 + Q²</code>。注意在長期均衡
          <code class="font-mono text-slate-700 dark:text-stone-300">N* = 5</code> 時，需求曲線剛好與 ATC 曲線相切於
          <code class="font-mono text-slate-700 dark:text-stone-300">Q* = 5</code>，且該點正好對齊下方
          <code class="font-mono text-slate-700 dark:text-stone-300">MR = MC</code> 的交點！
        </p>
      </div>
    </div>

    <!-- Business Consultant Diagnosis Mini-Lab -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3">
      <div>
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
          商業顧問急診室：根據價格與成本關係，診斷這家廠商該怎麼做？
        </h3>
        <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
          點選四種常見財務現況，先在心中判斷「它可能已達利潤極大嗎？處於長期均衡嗎？」，再點擊展開專業診斷。
        </p>
      </div>

      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="c in CONSULTANT_CASES"
          :key="c.id"
          size="xs"
          :color="selectedCaseId === c.id ? 'primary' : 'neutral'"
          :variant="selectedCaseId === c.id ? 'solid' : 'outline'"
          @click="selectedCaseId = c.id"
        >
          {{ c.conditionLabel }}
        </UButton>
      </div>

      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          <div class="rounded-lg bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 p-2.5">
            <span class="text-slate-500 dark:text-stone-400">目前售價 P</span>
            <div class="font-mono text-base font-bold text-indigo-700 dark:text-indigo-300">${{ activeConsultantCase.price }}</div>
          </div>
          <div class="rounded-lg bg-rose-50/60 dark:bg-rose-950/35 border border-rose-100 dark:border-rose-900/60 p-2.5">
            <span class="text-slate-500 dark:text-stone-400">邊際成本 MC</span>
            <div class="font-mono text-base font-bold text-rose-700 dark:text-rose-300">${{ activeConsultantCase.mc }}</div>
          </div>
          <div class="rounded-lg bg-amber-50/60 dark:bg-amber-950/35 border border-amber-100 dark:border-amber-900/60 p-2.5">
            <span class="text-slate-500 dark:text-stone-400">平均總成本 ATC</span>
            <div class="font-mono text-base font-bold text-amber-700 dark:text-amber-300">${{ activeConsultantCase.atc }}</div>
          </div>
        </div>

        <div v-if="!revealedCases[activeConsultantCase.id]">
          <UButton
            size="sm"
            color="primary"
            icon="i-lucide-stethoscope"
            @click="revealConsultant(activeConsultantCase.id)"
          >
            檢視顧問診斷結果
          </UButton>
        </div>
        <div v-else class="space-y-2 text-xs sm:text-sm">
          <div class="flex flex-wrap gap-2">
            <UBadge :color="activeConsultantCase.canBeProfitMax ? 'success' : 'error'" variant="subtle">
              {{ activeConsultantCase.canBeProfitMax ? '可能已達利潤極大化' : '不可能達利潤極大化' }}
            </UBadge>
            <UBadge :color="activeConsultantCase.isLongRunEq ? 'primary' : 'secondary'" variant="subtle">
              {{ activeConsultantCase.isLongRunEq ? '處於長期均衡' : '尚未達長期均衡' }}
            </UBadge>
          </div>
          <p class="text-slate-700 dark:text-stone-300 leading-relaxed">{{ activeConsultantCase.advice }}</p>
          <p class="text-slate-600 dark:text-stone-400 leading-relaxed">{{ activeConsultantCase.longRunDynamics }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
