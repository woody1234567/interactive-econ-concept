<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  DEFAULT_FIRM_PARAMS,
  computeDemandShiftDynamics,
  computeScarceLandLongRunPrice,
  evaluateHeterogeneousPainters,
  formatCh14Currency,
  generateFirmCurvePoints
} from '~/utils/ch14Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const hasInteracted = ref(false)
const markDone = () => {
  if (!hasInteracted.value) {
    hasInteracted.value = true
    emit('complete')
  }
}

// Part 1: 3-stage Demand Shift Theater
const shockType = ref<'increase' | 'decrease'>('increase')
const activeStage = ref<'initial' | 'short-run' | 'long-run'>('short-run')

const dynamics = computed(() =>
  computeDemandShiftDynamics(shockType.value === 'increase' ? 400 : -400, DEFAULT_FIRM_PARAMS)
)

const currentStageData = computed(() => {
  if (activeStage.value === 'initial') return dynamics.value.initial
  if (activeStage.value === 'short-run') return dynamics.value.shortRun
  return dynamics.value.longRun
})

// Market SVG coordinates (viewBox 0 0 280 210)
const mBox = { left: 42, right: 262, top: 18, bottom: 174 }
const mapMQ = (Q: number) => mBox.left + (Math.min(1800, Math.max(0, Q)) / 1800) * (mBox.right - mBox.left)
const mapMP = (P: number) => mBox.bottom - (Math.min(16, Math.max(0, P)) / 16) * (mBox.bottom - mBox.top)

// Demand lines: D1: P = (1800 - Q)/100, D2: P = (1800 + shift - Q)/100
const d1Line = { x1: mapMQ(200), y1: mapMP(16), x2: mapMQ(1600), y2: mapMP(2) }
const d2Line = computed(() => {
  const shift = shockType.value === 'increase' ? 400 : -400
  // P = 16 -> Q = 200 + shift; P = 2 -> Q = 1600 + shift (clamp to view)
  const qTop = Math.max(0, 200 + shift)
  const pTop = (1800 + shift - qTop) / 100
  const qBot = Math.min(1800, 1600 + shift)
  const pBot = (1800 + shift - qBot) / 100
  return { x1: mapMQ(qTop), y1: mapMP(pTop), x2: mapMQ(qBot), y2: mapMP(pBot) }
})

// Short-run supply S1 passes through (1000, 8) and (srQ, srP) approximately linearly for clean visual
const s1Line = computed(() => {
  // Using firm MC slope around q=10: dP/dq = 1.8 => market dP/dQ = 0.018 => P = 8 + 0.018*(Q-1000)
  const qLow = 650
  const pLow = 8 + 0.018 * (qLow - 1000)
  const qHigh = 1400
  const pHigh = 8 + 0.018 * (qHigh - 1000)
  return { x1: mapMQ(qLow), y1: mapMP(pLow), x2: mapMQ(qHigh), y2: mapMP(pHigh) }
})

const s2Line = computed(() => {
  const targetQ = dynamics.value.longRun.marketQuantity
  const qLow = Math.max(100, targetQ - 350)
  const pLow = 8 + 0.018 * (qLow - targetQ)
  const qHigh = Math.min(1800, targetQ + 350)
  const pHigh = 8 + 0.018 * (qHigh - targetQ)
  return { x1: mapMQ(qLow), y1: mapMP(pLow), x2: mapMQ(qHigh), y2: mapMP(pHigh) }
})

// Firm SVG coordinates (viewBox 0 0 280 210)
const fCurvePoints = generateFirmCurvePoints(3, 13.5, 0.25, DEFAULT_FIRM_PARAMS)
const mapFQ = (q: number) => mBox.left + (q / 14) * (mBox.right - mBox.left)
const buildFPath = (extractor: (pt: (typeof fCurvePoints)[number]) => number) => {
  const valid = fCurvePoints.filter((pt) => extractor(pt) <= 16)
  return valid.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${mapFQ(pt.q).toFixed(1)} ${mapMP(extractor(pt)).toFixed(1)}`).join(' ')
}
const fMcPath = buildFPath((pt) => pt.mc)
const fAtcPath = buildFPath((pt) => pt.atc)

const firmRect = computed(() => {
  const s = currentStageData.value
  if (Math.abs(s.firmProfit) < 0.05) return null
  const topP = Math.max(s.marketPrice, s.firmAtc)
  const botP = Math.min(s.marketPrice, s.firmAtc)
  return {
    x: mBox.left,
    y: mapMP(topP),
    width: Math.max(0, mapFQ(s.firmQuantity) - mBox.left),
    height: Math.max(0, mapMP(botP) - mapMP(topP)),
    isProfit: s.firmProfit > 0
  }
})

const stageNarrative = computed(() => {
  const inc = shockType.value === 'increase'
  if (activeStage.value === 'initial') {
    return {
      color: 'primary' as const,
      title: '階段 A：初始長期均衡（零經濟利潤）',
      desc: '市場一開始在點 A 處於長期均衡：價格 P₁ = $8.00 剛好等於最低 ATC，100 家農場各自以有效率規模（10 單位）生產，總產量 1,000，經濟利潤為 $0。'
    }
  }
  if (activeStage.value === 'short-run') {
    return {
      color: inc ? ('success' as const) : ('error' as const),
      title: inc
        ? '階段 B（短期）：需求右移推升價格，現有農場賺取超額利潤！'
        : '階段 B（短期）：需求左移壓低價格，現有農場陷入虧損！',
      desc: inc
        ? `醫學新發現讓需求線右移至 D₂。短期內廠商數固定在 100 家，均衡跳到點 B，價格漲至 ${formatCh14Currency(dynamics.value.shortRun.marketPrice, 2)}，每家農場順著 MC 增產並獲得正經濟利潤 ${formatCh14Currency(dynamics.value.shortRun.firmProfit, 2)}。`
        : `替代飲品崛起讓需求線左移至 D₂。短期內廠商數固定在 100 家，均衡滑落到點 B，價格跌至 ${formatCh14Currency(dynamics.value.shortRun.marketPrice, 2)}，每家農場被迫承受經濟虧損 ${formatCh14Currency(dynamics.value.shortRun.firmProfit, 2)}。`
    }
  }
  return {
    color: 'info' as const,
    title: inc
      ? '階段 C（長期）：新廠商湧入使供給右移，價格回落 $8.00、總產量更大！'
      : '階段 C（長期）：部分廠商退出使供給左移，價格回升 $8.00、總產量縮減！',
    desc: inc
      ? `短期利潤吸引 40 家新農場加入（總數增至 140 家），短期供給線右移至 S₂。均衡移至點 C，價格回到 $8.00、經濟利潤再度歸零，但市場總產量擴張到 1,400！`
      : `短期虧損迫使 40 家農場退出（總數減至 60 家），短期供給線左移至 S₂。均衡移至點 C，價格回升至 $8.00、留存廠商恢復零利潤，市場總產量縮減為 600。`
  }
})

// Part 2: Why Long-Run Supply Might Slope Upward
const upwardTab = ref('painters')
const upwardTabItems = [
  { label: '原因一：廠商成本各異（油漆工階梯）', value: 'painters', icon: 'i-lucide-paintbrush' },
  { label: '原因二：稀缺要素漲價（農地有限）', value: 'land', icon: 'i-lucide-sprout' }
]

const painterPrice = ref(45)
const painterMarket = computed(() => evaluateHeterogeneousPainters(painterPrice.value))

const farmTargetQty = ref(1500)
const scarceLandPrice = computed(() => computeScarceLandLongRunPrice(farmTargetQty.value, 8, 0.004))

const resetDefaults = () => {
  shockType.value = 'increase'
  activeStage.value = 'short-run'
  upwardTab.value = 'painters'
  painterPrice.value = 45
  farmTargetQty.value = 1500
}
</script>

<template>
  <section
    id="sec-demand-shift-upward"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
          動態調整 · 需求衝擊與正斜率長期供給
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          5. 需求變動的短長期連動與正斜率長期供給曲線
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

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 當牛奶被發現具有驚人保健效果之後
      </div>
      假設科學家突然公布重大研究：「每天喝鮮乳能大幅延長壽命！」全台牛奶需求一夕暴增。短期內乳牛來不及多養、新牧場來不及蓋，牛奶價格飆漲、現有牧場荷包滿滿；但過了兩三年後，價格還會停在高檔嗎？另外，在現實生活中，如果土地有限或每位從業者的成本不同，長期供給曲線又會呈現什麼形狀？
    </div>

    <!-- Interactive 1: 3-Stage Demand Shift Theater -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div class="flex flex-wrap gap-2">
          <UButton
            size="xs"
            :color="shockType === 'increase' ? 'success' : 'neutral'"
            :variant="shockType === 'increase' ? 'solid' : 'soft'"
            icon="i-lucide-trending-up"
            @click="shockType = 'increase'; markDone()"
          >
            情境：需求增加（保健新發現）
          </UButton>
          <UButton
            size="xs"
            :color="shockType === 'decrease' ? 'error' : 'neutral'"
            :variant="shockType === 'decrease' ? 'solid' : 'soft'"
            icon="i-lucide-trending-down"
            @click="shockType = 'decrease'; markDone()"
          >
            情境：需求減少（替代品崛起）
          </UButton>
        </div>

        <div class="flex flex-wrap gap-1.5">
          <UButton
            size="xs"
            :color="activeStage === 'initial' ? 'primary' : 'neutral'"
            :variant="activeStage === 'initial' ? 'solid' : 'outline'"
            @click="activeStage = 'initial'; markDone()"
          >
            1. 初始均衡 A
          </UButton>
          <UButton
            size="xs"
            :color="activeStage === 'short-run' ? 'primary' : 'neutral'"
            :variant="activeStage === 'short-run' ? 'solid' : 'outline'"
            @click="activeStage = 'short-run'; markDone()"
          >
            2. 短期衝擊 B
          </UButton>
          <UButton
            size="xs"
            :color="activeStage === 'long-run' ? 'primary' : 'neutral'"
            :variant="activeStage === 'long-run' ? 'solid' : 'outline'"
            @click="activeStage = 'long-run'; markDone()"
          >
            3. 長期調整 C
          </UButton>
        </div>
      </div>

      <!-- Dual SVG Panels -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- Market Panel -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 sm:p-4 min-w-0">
          <div class="text-xs font-bold text-slate-700 dark:text-stone-300 mb-1.5">
            市場整體：P = {{ formatCh14Currency(currentStageData.marketPrice, 2) }}，總量 Q = {{ currentStageData.marketQuantity.toLocaleString() }}（{{ currentStageData.firmCount }} 家廠商）
          </div>
          <svg viewBox="0 0 280 210" class="w-full h-auto max-w-full select-none" role="img" aria-label="需求衝擊市場供需變動圖">
            <line :x1="mBox.left" :y1="mBox.top" :x2="mBox.left" :y2="mBox.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line :x1="mBox.left" :y1="mBox.bottom" :x2="mBox.right" :y2="mBox.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <text :x="mBox.left - 6" :y="mapMP(8) + 4" text-anchor="end" class="fill-slate-600 dark:fill-stone-300 text-[11px]">$8</text>
            <text :x="(mBox.left + mBox.right) / 2" y="202" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">市場總量 Q</text>

            <!-- Long-run horizontal supply -->
            <line :x1="mBox.left" :x2="mBox.right - 6" :y1="mapMP(8)" :y2="mapMP(8)" stroke="var(--econ-svg-muted-slate)" stroke-width="1.8" stroke-dasharray="5 3" />
            <text :x="mBox.right - 6" :y="mapMP(8) - 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px]">長期供給</text>

            <!-- D1 & S1 -->
            <line :x1="d1Line.x1" :y1="d1Line.y1" :x2="d1Line.x2" :y2="d1Line.y2" stroke="#93c5fd" stroke-width="2" />
            <text :x="d1Line.x2 - 4" :y="d1Line.y2 - 6" class="fill-blue-400 text-[10px] font-bold">D₁</text>
            <line :x1="s1Line.x1" :y1="s1Line.y1" :x2="s1Line.x2" :y2="s1Line.y2" stroke="#fca5a5" stroke-width="2" />
            <text :x="s1Line.x2 + 2" :y="s1Line.y2 + 4" class="fill-red-400 text-[10px] font-bold">S₁</text>

            <!-- D2 (shown in SR & LR) -->
            <g v-if="activeStage !== 'initial'">
              <line :x1="d2Line.x1" :y1="d2Line.y1" :x2="d2Line.x2" :y2="d2Line.y2" stroke="#2563eb" stroke-width="2.5" />
              <text :x="d2Line.x2 - 14" :y="d2Line.y2 - 6" class="fill-blue-700 dark:fill-blue-300 text-[11px] font-bold">D₂</text>
            </g>

            <!-- S2 (shown in LR) -->
            <g v-if="activeStage === 'long-run'">
              <line :x1="s2Line.x1" :y1="s2Line.y1" :x2="s2Line.x2" :y2="s2Line.y2" stroke="#dc2626" stroke-width="2.5" />
              <text :x="Math.min(mBox.right - 16, s2Line.x2 + 2)" :y="s2Line.y2 + 4" class="fill-red-600 dark:fill-red-400 text-[11px] font-bold">S₂</text>
            </g>

            <!-- Equilibrium Points A, B, C -->
            <circle :cx="mapMQ(dynamics.initial.marketQuantity)" :cy="mapMP(8)" r="4.5" fill="var(--econ-svg-text)" />
            <text :x="mapMQ(dynamics.initial.marketQuantity) - 10" :y="mapMP(8) - 7" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-bold">A</text>

            <g v-if="activeStage !== 'initial'">
              <circle
                :cx="mapMQ(dynamics.shortRun.marketQuantity)"
                :cy="mapMP(dynamics.shortRun.marketPrice)"
                r="5"
                :fill="shockType === 'increase' ? '#059669' : '#e11d48'"
                stroke="var(--econ-svg-point-stroke)"
                stroke-width="1.5"
              />
              <text
                :x="mapMQ(dynamics.shortRun.marketQuantity) + 8"
                :y="mapMP(dynamics.shortRun.marketPrice) - 4"
                :class="shockType === 'increase' ? 'fill-emerald-700 dark:fill-emerald-300' : 'fill-rose-600 dark:fill-rose-400'"
                class="text-[11px] font-bold"
              >
                B
              </text>
            </g>

            <g v-if="activeStage === 'long-run'">
              <circle
                :cx="mapMQ(dynamics.longRun.marketQuantity)"
                :cy="mapMP(8)"
                r="5.5"
                fill="#4f46e5"
                stroke="var(--econ-svg-point-stroke)"
                stroke-width="1.5"
              />
              <text :x="mapMQ(dynamics.longRun.marketQuantity) + 8" :y="mapMP(8) + 14" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">C</text>
            </g>
          </svg>
        </div>

        <!-- Firm Panel -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 sm:p-4 min-w-0">
          <div class="text-xs font-bold text-slate-700 dark:text-stone-300 mb-1.5">
            單一廠商：q = {{ currentStageData.firmQuantity.toFixed(1) }}，單廠經濟利潤 =
            <span
              :class="
                currentStageData.firmProfit > 0
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : currentStageData.firmProfit < 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-indigo-700 dark:text-indigo-300'
              "
            >
              {{ formatCh14Currency(currentStageData.firmProfit, 2) }}
            </span>
          </div>
          <svg viewBox="0 0 280 210" class="w-full h-auto max-w-full select-none" role="img" aria-label="需求衝擊個別廠商盈虧圖">
            <line :x1="mBox.left" :y1="mBox.top" :x2="mBox.left" :y2="mBox.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line :x1="mBox.left" :y1="mBox.bottom" :x2="mBox.right" :y2="mBox.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <text :x="mBox.left - 6" :y="mapMP(8) + 4" text-anchor="end" class="fill-slate-600 dark:fill-stone-300 text-[11px]">$8</text>
            <text :x="(mBox.left + mBox.right) / 2" y="202" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">個別產量 q</text>

            <!-- Profit / Loss Box -->
            <rect
              v-if="firmRect"
              :x="firmRect.x"
              :y="firmRect.y"
              :width="firmRect.width"
              :height="firmRect.height"
              :fill="firmRect.isProfit ? '#10b981' : '#f43f5e'"
              fill-opacity="0.22"
              :stroke="firmRect.isProfit ? '#059669' : '#e11d48'"
              stroke-width="1"
            />

            <!-- Curves -->
            <path :d="fAtcPath" fill="none" stroke="#2563eb" stroke-width="2.2" />
            <path :d="fMcPath" fill="none" stroke="#dc2626" stroke-width="2.4" />
            <text :x="mapFQ(12.6)" :y="mapMP(14.5)" class="fill-red-600 dark:fill-red-400 text-[11px] font-bold">MC</text>
            <text :x="mapFQ(12.6)" :y="mapMP(10.2)" class="fill-blue-600 dark:fill-blue-400 text-[11px] font-bold">ATC</text>

            <!-- Active Price Line -->
            <line
              :x1="mBox.left"
              :x2="mBox.right - 8"
              :y1="mapMP(currentStageData.marketPrice)"
              :y2="mapMP(currentStageData.marketPrice)"
              stroke="#4f46e5"
              stroke-width="2.2"
            />
            <circle
              :cx="mapFQ(currentStageData.firmQuantity)"
              :cy="mapMP(currentStageData.marketPrice)"
              r="5"
              fill="#4f46e5"
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="1.5"
            />
          </svg>
        </div>
      </div>

      <UAlert
        :color="stageNarrative.color"
        variant="subtle"
        icon="i-lucide-activity"
        :title="stageNarrative.title"
        :description="stageNarrative.desc"
      />
    </div>

    <!-- Interactive 2: Why Long-Run Supply Might Slope Upward -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3">
      <div class="text-sm font-bold text-slate-900 dark:text-stone-100">
        進階探討：為什麼現實中的長期供給曲線常常向右上方傾斜？
      </div>
      <UTabs v-model="upwardTab" :items="upwardTabItems" color="primary" @update:model-value="markDone">
        <template #content="{ item }">
          <!-- Reason 1: Heterogeneous Costs (Painters) -->
          <div v-if="item.value === 'painters'" class="pt-4 space-y-4">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 space-y-2">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span class="font-semibold text-slate-700 dark:text-stone-300">市場粉刷行情價（每間房 P）</span>
                <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh14Currency(painterPrice) }} / 間</span>
              </div>
              <USlider
                v-model="painterPrice"
                :min="20"
                :max="70"
                :step="5"
                color="primary"
                @update:model-value="markDone"
              />
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-stone-400 pt-1">
                <span>進場人數：<strong>{{ painterMarket.activeCount }} / 5 位</strong>（總供給 {{ painterMarket.totalRoomsSupplied }} 間／週）</span>
                <span>邊際廠商：<strong>{{ painterMarket.marginalFirmName ?? '無（價格過低）' }}</strong></span>
              </div>
            </div>

            <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900">
              <table class="w-full text-xs text-left border-collapse">
                <thead class="bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300">
                  <tr>
                    <th class="px-3 py-2 font-semibold">油漆工</th>
                    <th class="px-3 py-2 font-semibold">個人特性</th>
                    <th class="px-3 py-2 font-semibold">平均成本 ATC</th>
                    <th class="px-3 py-2 font-semibold">狀態</th>
                    <th class="px-3 py-2 font-semibold">每週長期經濟利潤</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-stone-100 dark:divide-stone-800">
                  <tr
                    v-for="p in painterMarket.entries"
                    :key="p.id"
                    :class="p.active ? 'bg-emerald-50/40 dark:bg-emerald-950/30 text-slate-800 dark:text-stone-200' : 'text-slate-400 dark:text-stone-500'"
                  >
                    <td class="px-3 py-2 font-semibold whitespace-nowrap">{{ p.name }}</td>
                    <td class="px-3 py-2">{{ p.trait }}</td>
                    <td class="px-3 py-2 font-semibold">{{ formatCh14Currency(p.atc) }}</td>
                    <td class="px-3 py-2 whitespace-nowrap">
                      <UBadge
                        v-if="p.isMarginal"
                        color="warning"
                        variant="subtle"
                        size="xs"
                      >
                        邊際廠商（門檻）
                      </UBadge>
                      <UBadge
                        v-else-if="p.active"
                        color="success"
                        variant="subtle"
                        size="xs"
                      >
                        進場接案
                      </UBadge>
                      <UBadge v-else color="neutral" variant="soft" size="xs">
                        留在場外
                      </UBadge>
                    </td>
                    <td
                      class="px-3 py-2 font-bold"
                      :class="p.weeklyProfit > 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-stone-400'"
                    >
                      {{ p.active ? formatCh14Currency(p.weeklyProfit) : '—' }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <UAlert
              color="primary"
              variant="subtle"
              icon="i-lucide-sparkles"
              title="邊際廠商零利潤，但低成本廠商在長期依然賺取正經濟利潤！"
              description="想讓市場供給更多粉刷服務，就必須提高價格以吸引成本較高的新手進場，因此長期供給線呈正斜率。即便在長期均衡，成本最低的安娜依然享有正經濟利潤，因為場外潛在競爭者的成本都比她高，無法把她的利潤壓成零。"
            />
          </div>

          <!-- Reason 2: Scarce Input Resource (Farmland) -->
          <div v-else class="pt-4 space-y-4">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 space-y-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span class="font-semibold text-slate-700 dark:text-stone-300">農產品市場長期總需求量 Q</span>
                <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ farmTargetQty.toLocaleString() }} 單位</span>
              </div>
              <USlider
                v-model="farmTargetQty"
                :min="1000"
                :max="2500"
                :step="100"
                color="success"
                @update:model-value="markDone"
              />
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
                <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 p-2.5">
                  <div class="text-slate-500 dark:text-stone-400">原始基準成本（Q = 1,000）</div>
                  <div class="font-bold text-slate-800 dark:text-stone-200 text-sm mt-0.5">$8.00</div>
                </div>
                <div class="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 p-2.5">
                  <div class="text-amber-800 dark:text-amber-300">搶地推升的單位成本</div>
                  <div class="font-bold text-amber-700 dark:text-amber-300 text-sm mt-0.5">
                    +{{ formatCh14Currency(scarceLandPrice - 8, 2) }}
                  </div>
                </div>
                <div class="rounded-lg border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-2.5">
                  <div class="text-indigo-800 dark:text-indigo-300">新長期均衡價格（最低 ATC）</div>
                  <div class="font-bold text-indigo-700 dark:text-indigo-300 text-sm mt-0.5">
                    {{ formatCh14Currency(scarceLandPrice, 2) }}
                  </div>
                </div>
              </div>
            </div>

            <UAlert
              color="warning"
              variant="subtle"
              icon="i-lucide-mountain"
              title="即使長期供給線向上傾斜，長期彈性依然大於短期彈性"
              description="當更多農夫想進場搶買有限的農地，地價上漲會拉高所有農場的成本曲線，使長期均衡價格墊高。但因為長期仍允許廠商自由進出，市場調整產量的能力（供給彈性）仍遠高於廠商數固定的短期。"
            />
          </div>
        </template>
      </UTabs>
    </div>
  </section>
</template>
