<script setup lang="ts">
import {
  DEFAULT_LINEAR_SUPPLY,
  DEFAULT_PAINTER_SELLERS,
  buildStepSupplySchedule,
  decomposeProducerSurplusChange,
  evaluateSellerAuction,
  formatCurrency,
  getReverseAuctionClearingPriceForJobs,
  type DiscreteSeller
} from '~/utils/ch07Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref<string>('auction')
const tabItems = [
  { label: '油漆工逆向競標（階梯供給）', value: 'auction', icon: 'i-lucide-paint-roller' },
  { label: '平滑供給曲線與漲價拆解', value: 'smooth', icon: 'i-lucide-trending-up' }
]

// Tab 1: Discrete Painter Reverse Auction
const sellers = ref<DiscreteSeller[]>(DEFAULT_PAINTER_SELLERS.map((s) => ({ ...s })))
const jobPrice = ref<number>(600)

const sellerResult = computed(() => evaluateSellerAuction(sellers.value, jobPrice.value))
const supplySchedule = computed(() => buildStepSupplySchedule(sellers.value))
const maxCostAxis = computed(() => Math.max(1000, ...sellers.value.map((s) => s.cost + 100)))

const svgW = 420
const svgH = 270
const padL = 58
const padR = 24
const padT = 22
const padB = 42
const plotW = svgW - padL - padR
const plotH = svgH - padT - padB

function xStepQ(q: number): number {
  return padL + (q / 4) * plotW
}

function yStepP(p: number): number {
  const clamped = Math.max(0, Math.min(maxCostAxis.value, p))
  return padT + (1 - clamped / maxCostAxis.value) * plotH
}

const stepSupplyPathD = computed(() => {
  const sorted = sellerResult.value.outcomes
  if (sorted.length === 0) return ''
  const parts: string[] = []
  parts.push(`M ${xStepQ(0)} ${yStepP(0)}`)
  parts.push(`L ${xStepQ(0)} ${yStepP(sorted[0].cost)}`)
  sorted.forEach((seller, idx) => {
    const xRight = xStepQ(idx + 1)
    parts.push(`L ${xRight} ${yStepP(seller.cost)}`)
    const nextCost = sorted[idx + 1]?.cost
    if (nextCost !== undefined) {
      parts.push(`L ${xRight} ${yStepP(nextCost)}`)
    } else {
      parts.push(`L ${xRight} ${yStepP(maxCostAxis.value)}`)
    }
  })
  return parts.join(' ')
})

const psRects = computed(() =>
  sellerResult.value.outcomes
    .map((seller, idx) => {
      if (seller.status !== 'seller') return null
      const x = xStepQ(idx)
      const w = xStepQ(idx + 1) - x
      const yTop = yStepP(jobPrice.value)
      const yBot = yStepP(seller.cost)
      return {
        id: seller.id,
        name: seller.name,
        surplus: seller.surplus,
        x,
        y: yTop,
        w,
        h: Math.max(0, yBot - yTop)
      }
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
)

// Tab 2: Smooth Linear Supply Curve
const sp1 = ref<number>(40)
const sp2 = ref<number>(60)
const smoothResult = computed(() =>
  decomposeProducerSurplusChange(DEFAULT_LINEAR_SUPPLY, sp1.value, sp2.value)
)

function xSmoothQ(q: number): number {
  return padL + (Math.max(0, Math.min(100, q)) / 100) * plotW
}

function ySmoothP(p: number): number {
  return padT + (1 - Math.max(0, Math.min(100, p)) / 100) * plotH
}

const pLowSmooth = computed(() => Math.min(sp1.value, sp2.value))
const pHighSmooth = computed(() => Math.max(sp1.value, sp2.value))
const qLowSmooth = computed(() => Math.max(0, pLowSmooth.value - DEFAULT_LINEAR_SUPPLY.intercept))
const qHighSmooth = computed(() => Math.max(0, pHighSmooth.value - DEFAULT_LINEAR_SUPPLY.intercept))

const basePsTriangle = computed(() => {
  return `${xSmoothQ(0)},${ySmoothP(10)} ${xSmoothQ(0)},${ySmoothP(pLowSmooth.value)} ${xSmoothQ(qLowSmooth.value)},${ySmoothP(pLowSmooth.value)}`
})

const existingSellerRect = computed(() => ({
  x: xSmoothQ(0),
  y: ySmoothP(pHighSmooth.value),
  w: Math.max(0, xSmoothQ(qLowSmooth.value) - xSmoothQ(0)),
  h: Math.max(0, ySmoothP(pLowSmooth.value) - ySmoothP(pHighSmooth.value))
}))

const newSellerTriangle = computed(() => {
  return `${xSmoothQ(qLowSmooth.value)},${ySmoothP(pLowSmooth.value)} ${xSmoothQ(qLowSmooth.value)},${ySmoothP(pHighSmooth.value)} ${xSmoothQ(qHighSmooth.value)},${ySmoothP(pHighSmooth.value)}`
})

function applyJobPreset(jobs: number) {
  jobPrice.value = getReverseAuctionClearingPriceForJobs(sellers.value, jobs)
  emit('complete')
}

function resetAll() {
  sellers.value = DEFAULT_PAINTER_SELLERS.map((s) => ({ ...s }))
  jobPrice.value = 600
  sp1.value = 40
  sp2.value = 60
  emit('complete')
}

function onInteract() {
  emit('complete')
}
</script>

<template>
  <section
    id="sec-producer-surplus"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div class="space-y-1">
        <div class="flex flex-wrap items-center gap-2">
          <UBadge color="secondary" variant="subtle" size="sm">核心概念 · 生產者剩餘</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">成本與供給曲線面積</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          機會成本與生產者剩餘（Producer Surplus）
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

    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 屋主招標粉刷房子，四位油漆師傅誰來接案？
      </div>
      現在換到賣方視角！假設你是屋主，想把房子重新粉刷一遍，找來四位油漆師傅報價：Mary、Frida、Georgia 與 Grandma。每位師傅都有自己的<strong>成本（Cost）</strong>——這不只是油漆和刷子的現金花費，還包含她們放棄其他時間與機會的<strong>機會成本（Opportunity Cost）</strong>，也就是她願意接案的最低底價。當實際收到的報酬高於她的成本，多出來的淨好處就是<strong>生產者剩餘（Producer Surplus）</strong>。
    </div>

    <UTabs
      v-model="activeTab"
      :items="tabItems"
      color="secondary"
      @update:model-value="onInteract"
    />

    <!-- TAB 1: Discrete Painter Auction -->
    <div v-if="activeTab === 'auction'" class="space-y-4">
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-xs font-medium text-slate-500 dark:text-stone-400">快速招標情境：</span>
        <UButton
          size="xs"
          :variant="jobPrice === 600 ? 'solid' : 'soft'"
          color="secondary"
          @click="applyJobPreset(1)"
        >
          粉刷 1 間屋（$600 決標）
        </UButton>
        <UButton
          size="xs"
          :variant="jobPrice === 800 ? 'solid' : 'soft'"
          color="secondary"
          @click="applyJobPreset(2)"
        >
          粉刷 2 間屋（$800 決標）
        </UButton>
        <UButton
          size="xs"
          :variant="jobPrice === 900 ? 'solid' : 'soft'"
          color="secondary"
          @click="applyJobPreset(3)"
        >
          粉刷 3 間屋（$900 決標）
        </UButton>
        <UButton
          size="xs"
          :variant="jobPrice === 950 ? 'solid' : 'soft'"
          color="neutral"
          @click="() => { jobPrice = 950; onInteract() }"
        >
          高價 $950（全員接案）
        </UButton>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <div class="lg:col-span-5 min-w-0 space-y-4">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
            <div class="flex items-center justify-between">
              <label class="text-sm font-semibold text-slate-800 dark:text-stone-200">市場粉刷成交價</label>
              <span class="text-base font-bold text-amber-700 dark:text-amber-300">{{ formatCurrency(jobPrice) }}</span>
            </div>
            <USlider
              v-model="jobPrice"
              :min="400"
              :max="1000"
              :step="50"
              color="secondary"
              @update:model-value="onInteract"
            />
            <p class="text-xs text-slate-600 dark:text-stone-400">
              成本<strong>低於</strong>市場價格的賣家會接案並獲得生產者剩餘；成本剛好等於市場價格的則是<strong>邊際賣家（Marginal Seller）</strong>。
            </p>
          </div>

          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-stone-400">
                四位師傅機會成本（可調整）
              </h3>
              <span class="text-xs text-slate-500 dark:text-stone-400">P − Cost = PS</span>
            </div>
            <div v-for="seller in sellers" :key="seller.id" class="space-y-1">
              <div class="flex items-center justify-between text-xs">
                <span class="font-semibold text-slate-800 dark:text-stone-200">{{ seller.name }}</span>
                <div class="flex items-center gap-2">
                  <span class="text-slate-600 dark:text-stone-400">成本 {{ formatCurrency(seller.cost) }}</span>
                  <UBadge v-if="seller.cost < jobPrice" color="secondary" variant="subtle" size="xs">
                    接案 · PS {{ formatCurrency(jobPrice - seller.cost) }}
                  </UBadge>
                  <UBadge v-else-if="seller.cost === jobPrice" color="warning" variant="subtle" size="xs">
                    邊際無差異 · $0
                  </UBadge>
                  <UBadge v-else color="neutral" variant="soft" size="xs">
                    不接案
                  </UBadge>
                </div>
              </div>
              <USlider
                v-model="seller.cost"
                :min="400"
                :max="950"
                :step="50"
                color="neutral"
                size="xs"
                @update:model-value="onInteract"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 p-3">
              <div class="text-xs text-amber-800 dark:text-amber-300 font-medium">供給數量（Q）</div>
              <div class="text-xl font-bold text-amber-900 dark:text-amber-200 mt-0.5">
                {{ sellerResult.quantitySupplied }} 間
              </div>
              <div class="text-[11px] text-slate-600 dark:text-stone-400 mt-0.5">
                邊際賣家：{{ sellerResult.marginalSellerName ?? '無' }}
              </div>
            </div>
            <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-3">
              <div class="text-xs text-emerald-700 dark:text-emerald-300 font-medium">總生產者剩餘（Total PS）</div>
              <div class="text-xl font-bold text-emerald-900 dark:text-emerald-200 mt-0.5">
                {{ formatCurrency(sellerResult.totalProducerSurplus) }}
              </div>
              <div class="text-[11px] text-slate-600 dark:text-stone-400 mt-0.5">
                價格線下、供給曲線上面積
              </div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-7 min-w-0 space-y-4">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
            <svg
              :viewBox="`0 0 ${svgW} ${svgH}`"
              class="w-full h-auto max-w-full select-none"
              role="img"
              aria-label="階梯狀供給曲線與生產者剩餘面積圖"
            >
              <g v-for="tick in [0, 200, 400, 600, 800, 1000]" :key="`st-${tick}`">
                <line :x1="padL" :x2="svgW - padR" :y1="yStepP(tick)" :y2="yStepP(tick)" stroke="var(--econ-svg-grid)" stroke-dasharray="3 3" />
                <text :x="padL - 8" :y="yStepP(tick) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">${{ tick }}</text>
              </g>

              <!-- Producer Surplus Rectangles -->
              <g v-for="rect in psRects" :key="rect.id">
                <rect
                  :x="rect.x"
                  :y="rect.y"
                  :width="rect.w"
                  :height="rect.h"
                  fill="#f59e0b"
                  fill-opacity="0.25"
                  stroke="#d97706"
                  stroke-width="1"
                />
                <text
                  v-if="rect.h >= 18"
                  :x="rect.x + rect.w / 2"
                  :y="rect.y + rect.h / 2 + 4"
                  text-anchor="middle"
                  class="fill-amber-950 dark:fill-amber-100 text-[11px] font-bold"
                >
                  {{ rect.name }} ${{ rect.surplus }}
                </text>
              </g>

              <!-- Axes -->
              <line :x1="padL" :y1="padT" :x2="padL" :y2="svgH - padB" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
              <line :x1="padL" :y1="svgH - padB" :x2="svgW - padR" :y2="svgH - padB" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

              <!-- Step Supply Curve -->
              <path
                :d="stepSupplyPathD"
                fill="none"
                stroke="#d97706"
                stroke-width="2.5"
                stroke-linejoin="round"
              />

              <!-- Seller Labels -->
              <g v-for="(seller, idx) in sellerResult.outcomes" :key="`sl-${seller.id}`">
                <text
                  :x="xStepQ(idx) + (xStepQ(idx + 1) - xStepQ(idx)) / 2"
                  :y="yStepP(seller.cost) + 14"
                  text-anchor="middle"
                  class="fill-slate-700 dark:fill-stone-200 text-[11px] font-medium"
                >
                  {{ seller.name }} (${{ seller.cost }})
                </text>
              </g>

              <!-- Market Price Line -->
              <line
                :x1="padL"
                :x2="svgW - padR"
                :y1="yStepP(jobPrice)"
                :y2="yStepP(jobPrice)"
                stroke="var(--econ-svg-axis)"
                stroke-width="1.8"
                stroke-dasharray="5 4"
              />
              <rect
                :x="svgW - padR - 78"
                :y="yStepP(jobPrice) - 18"
                width="76"
                height="16"
                rx="4"
                fill="var(--econ-svg-text)"
              />
              <text
                :x="svgW - padR - 40"
                :y="yStepP(jobPrice) - 6"
                text-anchor="middle"
                class="fill-white text-[11px] font-semibold"
              >
                P = ${{ jobPrice }}
              </text>

              <g v-for="q in [0, 1, 2, 3, 4]" :key="`sq-${q}`">
                <line :x1="xStepQ(q)" :x2="xStepQ(q)" :y1="svgH - padB" :y2="svgH - padB + 5" stroke="var(--econ-svg-axis)" />
                <text :x="xStepQ(q)" :y="svgH - padB + 18" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px]">{{ q }}</text>
              </g>

              <text :x="padL + plotW / 2" :y="svgH - 6" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 text-[12px] font-semibold">
                粉刷房屋數量（Quantity of Houses）
              </text>
              <text x="16" :y="padT + plotH / 2" text-anchor="middle" :transform="`rotate(-90 16 ${padT + plotH / 2})`" class="fill-slate-700 dark:fill-stone-200 text-[12px] font-semibold">
                價格（Price）
              </text>
            </svg>
          </div>

          <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
            <table class="w-full text-xs sm:text-sm text-left border-collapse">
              <thead class="bg-stone-50 dark:bg-stone-800/60 text-slate-600 dark:text-stone-400 border-b border-stone-200 dark:border-stone-800">
                <tr>
                  <th class="px-3 py-2 font-semibold">價格區間</th>
                  <th class="px-3 py-2 font-semibold">願意接案者</th>
                  <th class="px-3 py-2 font-semibold text-right">供給量（間）</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100 dark:divide-stone-800">
                <tr
                  v-for="row in supplySchedule"
                  :key="row.quantity"
                  :class="row.quantity === sellerResult.quantitySupplied ? 'bg-amber-50/80 dark:bg-amber-950/40 font-semibold text-amber-950 dark:text-amber-100' : 'text-slate-700 dark:text-stone-300'"
                >
                  <td class="px-3 py-2">{{ row.priceRange }}</td>
                  <td class="px-3 py-2">{{ row.participants }}</td>
                  <td class="px-3 py-2 text-right">{{ row.quantity }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: Smooth Supply Curve & Price Rise Decomposition -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-4">
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-sm">
              <span class="font-semibold text-slate-800 dark:text-stone-200">初始價格 P₁</span>
              <span class="font-bold text-slate-900 dark:text-stone-100">{{ formatCurrency(sp1) }}（Q₁ = {{ smoothResult.q1 }}）</span>
            </div>
            <USlider v-model="sp1" :min="15" :max="95" :step="5" color="neutral" @update:model-value="onInteract" />
          </div>
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-sm">
              <span class="font-semibold text-slate-800 dark:text-stone-200">新價格 P₂</span>
              <span class="font-bold text-amber-700 dark:text-amber-300">{{ formatCurrency(sp2) }}（Q₂ = {{ smoothResult.q2 }}）</span>
            </div>
            <USlider v-model="sp2" :min="15" :max="95" :step="5" color="secondary" @update:model-value="onInteract" />
          </div>
        </div>

        <div class="space-y-2.5">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 flex items-center justify-between">
            <span class="text-xs font-semibold text-slate-600 dark:text-stone-400">初始生產者剩餘（P₁）</span>
            <span class="text-lg font-bold text-slate-900 dark:text-stone-100">{{ formatCurrency(smoothResult.ps1) }}</span>
          </div>
          <div
            class="rounded-xl border p-3.5 flex items-center justify-between"
            :class="smoothResult.direction === 'price-drop' ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30' : 'border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35'"
          >
            <span class="text-xs font-semibold" :class="smoothResult.direction === 'price-drop' ? 'text-rose-800 dark:text-rose-300' : 'text-amber-900 dark:text-amber-200'">
              {{ smoothResult.direction === 'price-drop' ? '① 留存賣家少賺的收益（矩形）' : '① 原有賣家多賺的收益（矩形）' }}
            </span>
            <span class="text-lg font-bold" :class="smoothResult.direction === 'price-drop' ? 'text-rose-700 dark:text-rose-300' : 'text-amber-800 dark:text-amber-300'">
              {{ smoothResult.existingSellersDelta >= 0 ? '+' : '' }}{{ formatCurrency(smoothResult.existingSellersDelta) }}
            </span>
          </div>
          <div
            class="rounded-xl border p-3.5 flex items-center justify-between"
            :class="smoothResult.direction === 'price-drop' ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50/30 dark:bg-rose-950/25' : 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30'"
          >
            <span class="text-xs font-semibold" :class="smoothResult.direction === 'price-drop' ? 'text-rose-800 dark:text-rose-300' : 'text-emerald-800 dark:text-emerald-300'">
              {{ smoothResult.direction === 'price-drop' ? '② 退出市場賣家損失（三角形）' : '② 新進場賣家獲得剩餘（三角形）' }}
            </span>
            <span class="text-lg font-bold" :class="smoothResult.direction === 'price-drop' ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-800 dark:text-emerald-300'">
              {{ smoothResult.newSellersDelta >= 0 ? '+' : '' }}{{ formatCurrency(smoothResult.newSellersDelta) }}
            </span>
          </div>
          <div class="rounded-xl border border-slate-300 dark:border-stone-700 bg-slate-900 text-white p-3.5 flex items-center justify-between">
            <div>
              <div class="text-xs text-slate-300">新價格 P₂ 下的總生產者剩餘</div>
              <div class="text-xs text-slate-400 dark:text-stone-500">
                淨變動 ΔPS = {{ smoothResult.deltaPS >= 0 ? '+' : '' }}{{ formatCurrency(smoothResult.deltaPS) }}
              </div>
            </div>
            <div class="text-xl font-bold">{{ formatCurrency(smoothResult.ps2) }}</div>
          </div>
        </div>
      </div>

      <div class="lg:col-span-7 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg
            :viewBox="`0 0 ${svgW} ${svgH}`"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="平滑供給曲線與價格變動對生產者剩餘影響圖"
          >
            <g v-for="t in [20, 40, 60, 80, 100]" :key="`sg-${t}`">
              <line :x1="padL" :x2="svgW - padR" :y1="ySmoothP(t)" :y2="ySmoothP(t)" stroke="var(--econ-svg-grid)" stroke-dasharray="3 3" />
              <text :x="padL - 8" :y="ySmoothP(t) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">${{ t }}</text>
            </g>

            <polygon :points="basePsTriangle" fill="#f59e0b" fill-opacity="0.22" />
            <rect
              v-if="sp1 !== sp2"
              :x="existingSellerRect.x"
              :y="existingSellerRect.y"
              :width="existingSellerRect.w"
              :height="existingSellerRect.h"
              :fill="smoothResult.direction === 'price-drop' ? '#f43f5e' : '#d97706'"
              fill-opacity="0.28"
            />
            <polygon
              v-if="sp1 !== sp2"
              :points="newSellerTriangle"
              :fill="smoothResult.direction === 'price-drop' ? '#fb7185' : '#10b981'"
              fill-opacity="0.32"
            />

            <line :x1="padL" :y1="padT" :x2="padL" :y2="svgH - padB" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line :x1="padL" :y1="svgH - padB" :x2="svgW - padR" :y2="svgH - padB" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

            <!-- Supply Line P = 10 + Q -->
            <line :x1="xSmoothQ(0)" :y1="ySmoothP(10)" :x2="xSmoothQ(90)" :y2="ySmoothP(100)" stroke="#d97706" stroke-width="2.5" />
            <text :x="xSmoothQ(72)" :y="ySmoothP(92)" class="fill-amber-800 dark:fill-amber-300 text-[12px] font-bold">供給曲線 S</text>

            <line :x1="padL" :x2="xSmoothQ(smoothResult.q1)" :y1="ySmoothP(sp1)" :y2="ySmoothP(sp1)" stroke="var(--econ-svg-axis)" stroke-dasharray="4 3" stroke-width="1.4" />
            <line :x1="xSmoothQ(smoothResult.q1)" :x2="xSmoothQ(smoothResult.q1)" :y1="ySmoothP(sp1)" :y2="svgH - padB" stroke="var(--econ-svg-axis)" stroke-dasharray="4 3" stroke-width="1.2" />

            <line :x1="padL" :x2="xSmoothQ(smoothResult.q2)" :y1="ySmoothP(sp2)" :y2="ySmoothP(sp2)" stroke="#d97706" stroke-dasharray="4 3" stroke-width="1.6" />
            <line :x1="xSmoothQ(smoothResult.q2)" :x2="xSmoothQ(smoothResult.q2)" :y1="ySmoothP(sp2)" :y2="svgH - padB" stroke="#d97706" stroke-dasharray="4 3" stroke-width="1.2" />

            <circle :cx="xSmoothQ(smoothResult.q1)" :cy="ySmoothP(sp1)" r="4.5" fill="var(--econ-svg-text)" />
            <circle :cx="xSmoothQ(smoothResult.q2)" :cy="ySmoothP(sp2)" r="4.5" fill="#d97706" />

            <text :x="padL + 6" :y="ySmoothP(sp1) - 4" class="fill-slate-800 dark:fill-stone-200 text-[11px] font-bold">P₁=${{ sp1 }}</text>
            <text v-if="sp1 !== sp2" :x="padL + 6" :y="ySmoothP(sp2) - 4" class="fill-amber-800 dark:fill-amber-300 text-[11px] font-bold">P₂=${{ sp2 }}</text>

            <text :x="xSmoothQ(smoothResult.q1)" :y="svgH - padB + 16" text-anchor="middle" class="fill-slate-800 dark:fill-stone-200 text-[11px] font-semibold">Q₁={{ smoothResult.q1 }}</text>
            <text v-if="sp1 !== sp2" :x="xSmoothQ(smoothResult.q2)" :y="svgH - padB + 28" text-anchor="middle" class="fill-amber-800 dark:fill-amber-300 text-[11px] font-semibold">Q₂={{ smoothResult.q2 }}</text>

            <text :x="padL + plotW / 2" :y="svgH - 4" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 text-[12px] font-semibold">數量（Quantity）</text>
            <text x="16" :y="padT + plotH / 2" text-anchor="middle" :transform="`rotate(-90 16 ${padT + plotH / 2})`" class="fill-slate-700 dark:fill-stone-200 text-[12px] font-semibold">價格（Price）</text>
          </svg>
        </div>
      </div>
    </div>
  </section>
</template>
