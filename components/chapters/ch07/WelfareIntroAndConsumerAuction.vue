<script setup lang="ts">
import {
  DEFAULT_ALBUM_BUYERS,
  buildStepDemandSchedule,
  evaluateBuyerAuction,
  formatCurrency,
  getAuctionClearingPriceForUnits,
  type DiscreteBuyer
} from '~/utils/ch07Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const buyers = ref<DiscreteBuyer[]>(DEFAULT_ALBUM_BUYERS.map((b) => ({ ...b })))
const marketPrice = ref<number>(80)

const auctionResult = computed(() => evaluateBuyerAuction(buyers.value, marketPrice.value))
const scheduleRows = computed(() => buildStepDemandSchedule(buyers.value))

const maxWtp = computed(() => Math.max(120, ...buyers.value.map((b) => b.wtp) ))

// SVG Coordinate Mapping (viewBox 0 0 420 270)
const svgW = 420
const svgH = 270
const padL = 56
const padR = 24
const padT = 22
const padB = 42
const plotW = svgW - padL - padR
const plotH = svgH - padT - padB

function xOfQ(q: number): number {
  return padL + (q / 4) * plotW
}

function yOfP(p: number): number {
  const clamped = Math.max(0, Math.min(maxWtp.value, p))
  return padT + (1 - clamped / maxWtp.value) * plotH
}

const stepPathD = computed(() => {
  const sorted = auctionResult.value.outcomes
  if (sorted.length === 0) return ''
  const parts: string[] = []
  parts.push(`M ${xOfQ(0)} ${yOfP(sorted[0].wtp)}`)
  sorted.forEach((buyer, idx) => {
    const xRight = xOfQ(idx + 1)
    const yCurr = yOfP(buyer.wtp)
    parts.push(`L ${xRight} ${yCurr}`)
    const nextWtp = sorted[idx + 1]?.wtp ?? 0
    parts.push(`L ${xRight} ${yOfP(nextWtp)}`)
  })
  return parts.join(' ')
})

const surplusRects = computed(() =>
  auctionResult.value.outcomes
    .map((buyer, idx) => {
      if (buyer.status !== 'buyer') return null
      const x = xOfQ(idx)
      const w = xOfQ(idx + 1) - x
      const yTop = yOfP(buyer.wtp)
      const yBot = yOfP(marketPrice.value)
      return {
        id: buyer.id,
        name: buyer.name,
        surplus: buyer.surplus,
        x,
        y: yTop,
        w,
        h: Math.max(0, yBot - yTop)
      }
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
)

const yTicks = computed(() => [0, 25, 50, 75, 100, 120].filter((t) => t <= maxWtp.value))

function applyPreset(units: number) {
  marketPrice.value = getAuctionClearingPriceForUnits(buyers.value, units)
  emit('complete')
}

function resetDefaults() {
  buyers.value = DEFAULT_ALBUM_BUYERS.map((b) => ({ ...b }))
  marketPrice.value = 80
  emit('complete')
}

function onInteract() {
  emit('complete')
}
</script>

<template>
  <section
    id="sec-consumer-auction"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div class="space-y-1">
        <div class="flex flex-wrap items-center gap-2">
          <UBadge color="primary" variant="subtle" size="sm">核心概念 · 福利經濟學與消費者剩餘</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">階梯需求曲線拍賣室</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          願付價格與消費者剩餘（Consumer Surplus）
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
    <div class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300 space-y-2">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
        背景故事 · 從感恩節火雞到貓王絕版黑膠拍賣會
      </div>
      <p>
        每年感恩節，走進超市的顧客總覺得火雞太貴，而辛勤飼養火雞的農夫卻希望價格再高一點。過去我們討論供需如何決定「實際成交價」，現在進入<strong>福利經濟學（Welfare Economics）</strong>：研究資源配置如何影響社會整體的經濟福祉，回答「有沒有一個對整個社會最恰當的價格？」
      </p>
      <p>
        先從買方開始！想像你手上有張保存完好的<strong>貓王（Elvis Presley）首張絕版黑膠唱片</strong>，你決定公開拍賣，現場來了四位狂熱樂迷：John、Paul、George 與 Ringo。每個人心中都有一條底線——也就是他願意為這張唱片付出的最高金額，稱為<strong>願付價格（Willingness to Pay, WTP）</strong>。當成交價低於他的願付價格，他賺到的「撿到便宜感」就是<strong>消費者剩餘（Consumer Surplus）</strong>。
      </p>
    </div>

    <!-- Preset Buttons -->
    <div class="flex flex-wrap items-center gap-2">
      <span class="text-xs font-medium text-slate-500 dark:text-stone-400">快速拍賣情境：</span>
      <UButton
        size="xs"
        :variant="marketPrice === 80 ? 'solid' : 'soft'"
        color="primary"
        @click="applyPreset(1)"
      >
        拍賣 1 張唱片（$80 結標）
      </UButton>
      <UButton
        size="xs"
        :variant="marketPrice === 70 ? 'solid' : 'soft'"
        color="primary"
        @click="applyPreset(2)"
      >
        拍賣 2 張唱片（$70 結標）
      </UButton>
      <UButton
        size="xs"
        :variant="marketPrice === 50 ? 'solid' : 'soft'"
        color="primary"
        @click="applyPreset(3)"
      >
        拍賣 3 張唱片（$50 結標）
      </UButton>
      <UButton
        size="xs"
        :variant="marketPrice === 40 ? 'solid' : 'soft'"
        color="neutral"
        @click="() => { marketPrice = 40; onInteract() }"
      >
        特價 $40（全員買單）
      </UButton>
    </div>

    <!-- Main Split Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Left Controls -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="flex items-center justify-between">
            <label class="text-sm font-semibold text-slate-800 dark:text-stone-200">市場成交價格（Price）</label>
            <span class="text-base font-bold text-indigo-700 dark:text-indigo-300">{{ formatCurrency(marketPrice) }}</span>
          </div>
          <USlider
            v-model="marketPrice"
            :min="0"
            :max="120"
            :step="5"
            color="primary"
            @update:model-value="onInteract"
          />
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
            規則：願付價格 <strong>高於</strong> 成交價的買家會買下唱片並獲得剩餘；剛好等於成交價的買家為<strong>無差異（Indifferent）</strong>的邊際買家（剩餘為 $0）。
          </p>
        </div>

        <!-- Editable Buyers List -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-stone-400">
              四位買家願付價格（可微調）
            </h3>
            <span class="text-xs text-slate-500 dark:text-stone-400">WTP − P = CS</span>
          </div>

          <div class="space-y-3">
            <div
              v-for="buyer in buyers"
              :key="buyer.id"
              class="space-y-1"
            >
              <div class="flex items-center justify-between text-xs">
                <span class="font-semibold text-slate-800 dark:text-stone-200">{{ buyer.name }}</span>
                <div class="flex items-center gap-2">
                  <span class="text-slate-600 dark:text-stone-400">願付 {{ formatCurrency(buyer.wtp) }}</span>
                  <UBadge
                    v-if="buyer.wtp > marketPrice"
                    color="primary"
                    variant="subtle"
                    size="xs"
                  >
                    得標 · CS {{ formatCurrency(buyer.wtp - marketPrice) }}
                  </UBadge>
                  <UBadge
                    v-else-if="buyer.wtp === marketPrice"
                    color="warning"
                    variant="subtle"
                    size="xs"
                  >
                    邊際無差異 · $0
                  </UBadge>
                  <UBadge v-else color="neutral" variant="soft" size="xs">
                    放棄購買
                  </UBadge>
                </div>
              </div>
              <USlider
                v-model="buyer.wtp"
                :min="20"
                :max="120"
                :step="5"
                color="neutral"
                size="xs"
                @update:model-value="onInteract"
              />
            </div>
          </div>
        </div>

        <!-- KPI Summary -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-3">
            <div class="text-xs text-indigo-700 dark:text-indigo-300 font-medium">成交數量（Q）</div>
            <div class="text-xl font-bold text-indigo-900 dark:text-indigo-200 mt-0.5">
              {{ auctionResult.quantityDemanded }} 張
            </div>
            <div class="text-[11px] text-slate-600 dark:text-stone-400 mt-0.5">
              邊際買家：{{ auctionResult.marginalBuyerName ?? '無' }}
            </div>
          </div>
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-3">
            <div class="text-xs text-emerald-700 dark:text-emerald-300 font-medium">總消費者剩餘（Total CS）</div>
            <div class="text-xl font-bold text-emerald-900 dark:text-emerald-200 mt-0.5">
              {{ formatCurrency(auctionResult.totalConsumerSurplus) }}
            </div>
            <div class="text-[11px] text-slate-600 dark:text-stone-400 mt-0.5">
              需求曲線下、價格線上面積
            </div>
          </div>
        </div>
      </div>

      <!-- Right SVG + Schedule -->
      <div class="lg:col-span-7 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg
            :viewBox="`0 0 ${svgW} ${svgH}`"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="階梯狀需求曲線與消費者剩餘面積圖"
          >
            <!-- Grid lines -->
            <g v-for="tick in yTicks" :key="tick">
              <line
                :x1="padL"
                :x2="svgW - padR"
                :y1="yOfP(tick)"
                :y2="yOfP(tick)"
                stroke="var(--econ-svg-grid)"
                stroke-dasharray="3 3"
              />
              <text
                :x="padL - 8"
                :y="yOfP(tick) + 4"
                text-anchor="end"
                class="fill-slate-500 dark:fill-stone-400 text-[11px]"
              >
                ${{ tick }}
              </text>
            </g>

            <!-- Consumer Surplus Rectangles -->
            <g v-for="rect in surplusRects" :key="rect.id">
              <rect
                :x="rect.x"
                :y="rect.y"
                :width="rect.w"
                :height="rect.h"
                fill="#6366f1"
                fill-opacity="0.22"
                stroke="#4f46e5"
                stroke-width="1"
              />
              <text
                v-if="rect.h >= 18"
                :x="rect.x + rect.w / 2"
                :y="rect.y + rect.h / 2 + 4"
                text-anchor="middle"
                class="fill-indigo-900 dark:fill-indigo-200 text-[11px] font-bold"
              >
                {{ rect.name }} ${{ rect.surplus }}
              </text>
            </g>

            <!-- Axes -->
            <line :x1="padL" :y1="padT" :x2="padL" :y2="svgH - padB" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line :x1="padL" :y1="svgH - padB" :x2="svgW - padR" :y2="svgH - padB" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

            <!-- Step Demand Curve -->
            <path
              :d="stepPathD"
              fill="none"
              stroke="#4f46e5"
              stroke-width="2.5"
              stroke-linejoin="round"
            />

            <!-- Buyer Labels above each step -->
            <g v-for="(buyer, idx) in auctionResult.outcomes" :key="`lbl-${buyer.id}`">
              <text
                :x="xOfQ(idx) + (xOfQ(idx + 1) - xOfQ(idx)) / 2"
                :y="yOfP(buyer.wtp) - 5"
                text-anchor="middle"
                class="fill-slate-700 dark:fill-stone-200 text-[11px] font-medium"
              >
                {{ buyer.name }} (${{ buyer.wtp }})
              </text>
            </g>

            <!-- Market Price Line -->
            <line
              :x1="padL"
              :x2="svgW - padR"
              :y1="yOfP(marketPrice)"
              :y2="yOfP(marketPrice)"
              stroke="var(--econ-svg-axis)"
              stroke-width="1.8"
              stroke-dasharray="5 4"
            />
            <rect
              :x="svgW - padR - 72"
              :y="yOfP(marketPrice) - 18"
              width="70"
              height="16"
              rx="4"
              fill="var(--econ-svg-text)"
            />
            <text
              :x="svgW - padR - 37"
              :y="yOfP(marketPrice) - 6"
              text-anchor="middle"
              class="fill-white text-[11px] font-semibold"
            >
              P = ${{ marketPrice }}
            </text>

            <!-- X Axis Ticks -->
            <g v-for="q in [0, 1, 2, 3, 4]" :key="`q-${q}`">
              <line
                :x1="xOfQ(q)"
                :x2="xOfQ(q)"
                :y1="svgH - padB"
                :y2="svgH - padB + 5"
                stroke="var(--econ-svg-axis)"
              />
              <text
                :x="xOfQ(q)"
                :y="svgH - padB + 18"
                text-anchor="middle"
                class="fill-slate-600 dark:fill-stone-300 text-[11px]"
              >
                {{ q }}
              </text>
            </g>

            <!-- Axis Titles -->
            <text
              :x="padL + plotW / 2"
              :y="svgH - 6"
              text-anchor="middle"
              class="fill-slate-700 dark:fill-stone-200 text-[12px] font-semibold"
            >
              唱片數量（Quantity of Albums）
            </text>
            <text
              x="16"
              :y="padT + plotH / 2"
              text-anchor="middle"
              :transform="`rotate(-90 16 ${padT + plotH / 2})`"
              class="fill-slate-700 dark:fill-stone-200 text-[12px] font-semibold"
            >
              價格（Price）
            </text>
          </svg>
        </div>

        <!-- Demand Schedule Table -->
        <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
          <table class="w-full text-xs sm:text-sm text-left border-collapse">
            <thead class="bg-stone-50 dark:bg-stone-800/60 text-slate-600 dark:text-stone-400 border-b border-stone-200 dark:border-stone-800">
              <tr>
                <th class="px-3 py-2 font-semibold">價格區間</th>
                <th class="px-3 py-2 font-semibold">願意購買者</th>
                <th class="px-3 py-2 font-semibold text-right">需求量（張）</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-stone-100 dark:divide-stone-800">
              <tr
                v-for="row in scheduleRows"
                :key="row.quantity"
                :class="row.quantity === auctionResult.quantityDemanded ? 'bg-indigo-50/70 dark:bg-indigo-950/40 font-semibold text-indigo-900 dark:text-indigo-200' : 'text-slate-700 dark:text-stone-300'"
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

    <!-- Normative Reflection Box -->
    <UAlert
      icon="i-lucide-scale"
      color="warning"
      variant="subtle"
      title="思考題：消費者剩餘永遠能代表「真正的社會福祉」嗎？"
      description="消費者剩餘衡量的是「買家自己主觀感受到的好處」。在絕大多數市場中，經濟學家假設消費者是理性的，並尊重他們的偏好；但在極少數情況下（例如成癮者願意花大錢購買海洛因），決策者可能不會將低價買到成癮品帶來的消費者剩餘視為正向的社會福祉。"
    />
  </section>
</template>
