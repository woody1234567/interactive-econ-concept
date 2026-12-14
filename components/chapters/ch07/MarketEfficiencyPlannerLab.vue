<script setup lang="ts">
import {
  DEFAULT_TURKEY_MARKET,
  evaluatePlannerQuantity,
  formatCurrency
} from '~/utils/ch07Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const plannedQuantity = ref<number>(40)

const evaluation = computed(() =>
  evaluatePlannerQuantity(DEFAULT_TURKEY_MARKET, plannedQuantity.value)
)

const svgW = 440
const svgH = 280
const padL = 52
const padR = 26
const padT = 22
const padB = 42
const plotW = svgW - padL - padR
const plotH = svgH - padT - padB
const maxQ = 80
const maxP = 110

function xOfQ(q: number): number {
  return padL + (Math.max(0, Math.min(maxQ, q)) / maxQ) * plotW
}

function yOfP(p: number): number {
  return padT + (1 - Math.max(0, Math.min(maxP, p)) / maxP) * plotH
}

const qEq = computed(() => evaluation.value.equilibrium.qEq)
const pEq = computed(() => evaluation.value.equilibrium.pEq)
const qClamped = computed(() => Math.min(plannedQuantity.value, qEq.value))

// Realized CS + PS up to min(Q, Q*)
const realizedCsPolygon = computed(() => {
  const q = qClamped.value
  const dAtQ = DEFAULT_TURKEY_MARKET.demandIntercept - DEFAULT_TURKEY_MARKET.demandSlope * q
  return `${xOfQ(0)},${yOfP(100)} ${xOfQ(0)},${yOfP(pEq.value)} ${xOfQ(q)},${yOfP(pEq.value)} ${xOfQ(q)},${yOfP(dAtQ)}`
})

const realizedPsPolygon = computed(() => {
  const q = qClamped.value
  const sAtQ = DEFAULT_TURKEY_MARKET.supplyIntercept + DEFAULT_TURKEY_MARKET.supplySlope * q
  return `${xOfQ(0)},${yOfP(20)} ${xOfQ(0)},${yOfP(pEq.value)} ${xOfQ(q)},${yOfP(pEq.value)} ${xOfQ(q)},${yOfP(sAtQ)}`
})

// Welfare Loss Triangle (when Q != Q*)
const welfareLossTriangle = computed(() => {
  const q = plannedQuantity.value
  if (Math.abs(q - qEq.value) < 0.05) return ''
  const dAtQ = DEFAULT_TURKEY_MARKET.demandIntercept - DEFAULT_TURKEY_MARKET.demandSlope * q
  const sAtQ = DEFAULT_TURKEY_MARKET.supplyIntercept + DEFAULT_TURKEY_MARKET.supplySlope * q
  return `${xOfQ(qEq.value)},${yOfP(pEq.value)} ${xOfQ(q)},${yOfP(dAtQ)} ${xOfQ(q)},${yOfP(sAtQ)}`
})

function setPreset(q: number) {
  plannedQuantity.value = q
  emit('complete')
}

function onInteract() {
  emit('complete')
}
</script>

<template>
  <section
    id="sec-market-efficiency"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div class="space-y-1">
        <div class="flex flex-wrap items-center gap-2">
          <UBadge color="success" variant="subtle" size="sm">核心定理 · 市場效率</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">仁慈社會規劃者實驗室</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          仁慈的社會規劃者與市場效率（Market Efficiency）
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="setPreset(40)"
      >
        回到市場均衡
      </UButton>
    </div>

    <div class="rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300 space-y-2">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
        背景故事 · 如果你是一位全知全能、一心為民的「仁慈社會規劃者」
      </div>
      <p>
        想像你扮演一位<strong>仁慈的社會規劃者（Benevolent Social Planner）</strong>：你擁有全部權力，只想把社會整體的經濟大餅——<strong>總剩餘（Total Surplus）</strong>——做到最大。因為買家支付的錢剛好等於賣家收到的錢，兩者相消後：
      </p>
      <p class="font-semibold text-emerald-950 dark:text-emerald-100">
        總剩餘 = 消費者剩餘 + 生產者剩餘 = 買家獲得的價值 − 賣家付出的成本
      </p>
      <p>
        試著拖動下方的「強制產量」滑桿看看：如果你強行減少或增加感恩節火雞的產量，社會總剩餘會變大還是變小？
      </p>
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <span class="text-xs font-medium text-slate-500 dark:text-stone-400">規劃者指令預設：</span>
      <UButton
        size="xs"
        :variant="plannedQuantity === 20 ? 'solid' : 'soft'"
        color="error"
        @click="setPreset(20)"
      >
        生產不足（Q₁ = 20）
      </UButton>
      <UButton
        size="xs"
        :variant="plannedQuantity === 40 ? 'solid' : 'soft'"
        color="success"
        @click="setPreset(40)"
      >
        市場均衡（Q* = 40，放任自由）
      </UButton>
      <UButton
        size="xs"
        :variant="plannedQuantity === 60 ? 'solid' : 'soft'"
        color="error"
        @click="setPreset(60)"
      >
        生產過剩（Q₂ = 60）
      </UButton>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Left Controls & Diagnostics -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="flex items-center justify-between">
            <label class="text-sm font-semibold text-slate-800 dark:text-stone-200">規劃者指定產量（Q）</label>
            <span class="text-base font-bold text-slate-900 dark:text-stone-100">{{ plannedQuantity }} 單位</span>
          </div>
          <USlider
            v-model="plannedQuantity"
            :min="5"
            :max="70"
            :step="1"
            :color="evaluation.status === 'efficient' ? 'success' : 'error'"
            @update:model-value="onInteract"
          />
          <div class="flex justify-between text-[11px] text-slate-500 dark:text-stone-400">
            <span>Q = 5（嚴重不足）</span>
            <span class="font-semibold text-emerald-700 dark:text-emerald-300">均衡 Q* = 40</span>
            <span>Q = 70（嚴重過剩）</span>
          </div>
        </div>

        <!-- Status Alert -->
        <UAlert
          v-if="evaluation.status === 'efficient'"
          icon="i-lucide-check-circle-2"
          color="success"
          variant="subtle"
          title="達成配置效率（Efficient Allocation）！"
          description="在市場均衡 Q* = 40 時，邊際買家價值（$60）恰好等於邊際賣家成本（$60），總剩餘達到最大值 $1,600。社會規劃者最好的策略就是「放任自由（Laissez-faire）」。"
        />
        <UAlert
          v-else-if="evaluation.status === 'underproduction'"
          icon="i-lucide-alert-triangle"
          color="error"
          variant="subtle"
          title="生產不足：錯失雙贏交易！"
          :description="`在 Q = ${plannedQuantity} 時，邊際買家願付 ${formatCurrency(evaluation.marginalValue)}，高於邊際賣家成本 ${formatCurrency(evaluation.marginalCost)}。每多生產 1 單位都能創造 +${formatCurrency(evaluation.marginalNetBenefit)} 的淨社會福利！`"
        />
        <UAlert
          v-else
          icon="i-lucide-alert-octagon"
          color="error"
          variant="subtle"
          title="生產過剩：資源被浪費了！"
          :description="`在 Q = ${plannedQuantity} 時，邊際賣家成本（${formatCurrency(evaluation.marginalCost)}）反而高於邊際買家願付價值（${formatCurrency(evaluation.marginalValue)}），每多生產 1 單位都在毀滅 ${formatCurrency(Math.abs(evaluation.marginalNetBenefit))} 的社會福利！`"
        />

        <!-- KPI Metrics -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3">
            <div class="text-xs text-indigo-700 dark:text-indigo-300">邊際買家價值</div>
            <div class="text-lg font-bold text-indigo-900 dark:text-indigo-200">{{ formatCurrency(evaluation.marginalValue) }}</div>
          </div>
          <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-3">
            <div class="text-xs text-amber-800 dark:text-amber-300">邊際賣家成本</div>
            <div class="text-lg font-bold text-amber-950 dark:text-amber-100">{{ formatCurrency(evaluation.marginalCost) }}</div>
          </div>
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-3">
            <div class="text-xs text-emerald-700 dark:text-emerald-300">目前總剩餘</div>
            <div class="text-lg font-bold text-emerald-900 dark:text-emerald-200">{{ formatCurrency(evaluation.totalSurplus) }}</div>
            <div class="text-[11px] text-slate-500 dark:text-stone-400">最大可能：{{ formatCurrency(evaluation.equilibrium.tsEq) }}</div>
          </div>
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30 p-3">
            <div class="text-xs text-rose-700 dark:text-rose-300">偏離均衡福利損失</div>
            <div class="text-lg font-bold text-rose-900 dark:text-rose-200">-{{ formatCurrency(evaluation.welfareLoss) }}</div>
            <div class="text-[11px] text-slate-500 dark:text-stone-400">{{ evaluation.welfareLoss === 0 ? '零浪費' : '紅色三角形面積' }}</div>
          </div>
        </div>
      </div>

      <!-- Right SVG Diagram -->
      <div class="lg:col-span-7 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg
            :viewBox="`0 0 ${svgW} ${svgH}`"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="市場均衡總剩餘極大化與偏離均衡福利損失圖"
          >
            <g v-for="t in [20, 40, 60, 80, 100]" :key="`eg-${t}`">
              <line :x1="padL" :x2="svgW - padR" :y1="yOfP(t)" :y2="yOfP(t)" stroke="var(--econ-svg-grid)" stroke-dasharray="3 3" />
              <text :x="padL - 8" :y="yOfP(t) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">${{ t }}</text>
            </g>

            <!-- Realized CS & PS -->
            <polygon :points="realizedCsPolygon" fill="#6366f1" fill-opacity="0.22" />
            <polygon :points="realizedPsPolygon" fill="#f59e0b" fill-opacity="0.24" />

            <!-- Welfare Loss Triangle -->
            <polygon
              v-if="welfareLossTriangle"
              :points="welfareLossTriangle"
              fill="#f43f5e"
              fill-opacity="0.34"
              stroke="#e11d48"
              stroke-width="1.5"
              stroke-dasharray="4 2"
            />

            <!-- Axes -->
            <line :x1="padL" :y1="padT" :x2="padL" :y2="svgH - padB" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line :x1="padL" :y1="svgH - padB" :x2="svgW - padR" :y2="svgH - padB" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

            <!-- Demand P = 100 - Q -->
            <line :x1="xOfQ(0)" :y1="yOfP(100)" :x2="xOfQ(80)" :y2="yOfP(20)" stroke="#4f46e5" stroke-width="2.5" />
            <text :x="xOfQ(67)" :y="yOfP(22)" class="fill-indigo-700 dark:fill-indigo-300 text-[12px] font-bold">需求 D（買家價值）</text>

            <!-- Supply P = 20 + Q -->
            <line :x1="xOfQ(0)" :y1="yOfP(20)" :x2="xOfQ(80)" :y2="yOfP(100)" stroke="#d97706" stroke-width="2.5" />
            <text :x="xOfQ(56)" :y="yOfP(96)" class="fill-amber-800 dark:fill-amber-300 text-[12px] font-bold">供給 S（賣家成本）</text>

            <!-- Equilibrium Guides -->
            <line :x1="padL" :x2="xOfQ(qEq)" :y1="yOfP(pEq)" :y2="yOfP(pEq)" stroke="#059669" stroke-dasharray="4 3" stroke-width="1.4" />
            <line :x1="xOfQ(qEq)" :x2="xOfQ(qEq)" :y1="yOfP(pEq)" :y2="svgH - padB" stroke="#059669" stroke-dasharray="4 3" stroke-width="1.4" />
            <circle :cx="xOfQ(qEq)" :cy="yOfP(pEq)" r="5" fill="#059669" />

            <!-- Planned Quantity Vertical Line -->
            <line
              :x1="xOfQ(plannedQuantity)"
              :x2="xOfQ(plannedQuantity)"
              :y1="padT"
              :y2="svgH - padB"
              :stroke="evaluation.status === 'efficient' ? '#059669' : '#e11d48'"
              stroke-width="2"
            />
            <circle :cx="xOfQ(plannedQuantity)" :cy="yOfP(evaluation.marginalValue)" r="4.5" fill="#4f46e5" />
            <circle :cx="xOfQ(plannedQuantity)" :cy="yOfP(evaluation.marginalCost)" r="4.5" fill="#d97706" />

            <!-- Area Labels -->
            <text :x="xOfQ(10)" :y="yOfP(72)" class="fill-indigo-900 dark:fill-indigo-200 text-[11px] font-bold">CS</text>
            <text :x="xOfQ(10)" :y="yOfP(48)" class="fill-amber-950 dark:fill-amber-100 text-[11px] font-bold">PS</text>

            <!-- X Ticks -->
            <text :x="xOfQ(qEq)" :y="svgH - padB + 16" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold">
              Q*={{ qEq }}
            </text>
            <text
              v-if="evaluation.status !== 'efficient'"
              :x="xOfQ(plannedQuantity)"
              :y="svgH - padB + 28"
              text-anchor="middle"
              class="fill-rose-700 dark:fill-rose-300 text-[11px] font-bold"
            >
              Q={{ plannedQuantity }}
            </text>

            <text :x="padL + plotW / 2" :y="svgH - 4" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 text-[12px] font-semibold">
              數量（Quantity）
            </text>
            <text x="16" :y="padT + plotH / 2" text-anchor="middle" :transform="`rotate(-90 16 ${padT + plotH / 2})`" class="fill-slate-700 dark:fill-stone-200 text-[12px] font-semibold">
              價格（Price）
            </text>
          </svg>
        </div>

        <!-- Three Insights + Efficiency vs Equality -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-3.5 space-y-1.5">
            <div class="text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
              <UIcon name="i-lucide-sparkles" class="w-4 h-4" />
              自由市場效率三大洞見
            </div>
            <ul class="text-xs text-slate-700 dark:text-stone-300 space-y-1 list-disc list-inside">
              <li>商品自動分配給<strong>願付價格最高</strong>的買家。</li>
              <li>生產自動交由<strong>成本最低</strong>的賣家負責。</li>
              <li>均衡產量剛好讓<strong>總剩餘極大化</strong>。</li>
            </ul>
          </div>

          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-3.5 space-y-1.5">
            <div class="text-xs font-bold text-slate-800 dark:text-stone-200 flex items-center gap-1.5">
              <UIcon name="i-lucide-pie-chart" class="w-4 h-4 text-amber-600 dark:text-amber-400" />
              效率（Efficiency）vs. 公平（Equality）
            </div>
            <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
              <strong>效率</strong>問的是「社會這塊大餅有沒有做到最大」；<strong>公平</strong>問的是「大餅怎麼切、每人分到多少」。此外，中央計畫經濟之所以困難，是因為沒有任何官員能掌握成千上萬種商品每位買家的價值與賣家的成本——但<strong>看不見的手（Invisible Hand）</strong>透過價格訊號自然做到了！
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
