<script setup lang="ts">
import { evaluateBilateralTrade, formatCh08Currency } from '~/utils/ch08Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const buyerValue = ref(120)
const sellerCost = ref(80)
const cleaningTax = ref(50)

const trade = computed(() =>
  evaluateBilateralTrade(buyerValue.value, sellerCost.value, cleaningTax.value)
)

watch([buyerValue, sellerCost, cleaningTax], () => emit('complete'))

function applyPreset(val: number, cost: number, taxVal: number) {
  buyerValue.value = val
  sellerCost.value = cost
  cleaningTax.value = taxVal
  emit('complete')
}

function resetLab() {
  applyPreset(120, 80, 50)
}

// --- Reactive SVG 1 (Left Panel): Joe & Jane Price & Surplus Stack ---
// Price range on Y-axis: $20 .. $195 -> SVG y: 205 .. 22
const yMinP = 20
const yMaxP = 195
const plotTop = 22
const plotBottom = 205

function py(price: number) {
  const clamped = Math.max(yMinP, Math.min(yMaxP, price))
  return plotBottom - ((clamped - yMinP) / (yMaxP - yMinP)) * (plotBottom - plotTop)
}

const buyerY = computed(() => py(buyerValue.value))
const sellerY = computed(() => py(sellerCost.value))
const buyerPayY = computed(() =>
  trade.value.buyerPriceWithTax !== null ? py(trade.value.buyerPriceWithTax) : buyerY.value
)
const sellerGetY = computed(() =>
  trade.value.sellerReceivesWithTax !== null ? py(trade.value.sellerReceivesWithTax) : sellerY.value
)

// Tax comparison bar height (in SVG pixels) anchored at sellerY going upward
const taxBarTopY = computed(() => py(sellerCost.value + cleaningTax.value))
const taxBarHeight = computed(() => Math.max(0, sellerY.value - taxBarTopY.value))

// --- Reactive SVG 2 (Right Panel): Market Wedge & Joe-Jane Position ---
// Market curves: P_D(Q) = 190 - 1.5Q, P_S(Q) = 10 + 1.5Q => Q1 = 60, P1 = 100
const mLeft = 218
const mRight = 442
const mMaxQ = 80

function mx(q: number) {
  const clamped = Math.max(0, Math.min(mMaxQ, q))
  return mLeft + (clamped / mMaxQ) * (mRight - mLeft)
}

const mQ1 = 60
const mP1 = 100
const mQ2 = computed(() => Math.max(0, mQ1 - cleaningTax.value / 3))
const mPB = computed(() => mP1 + cleaningTax.value / 2)
const mPS = computed(() => mP1 - cleaningTax.value / 2)

// Joe & Jane's exact position on the market spectrum based on their surplus gap (buyerValue - sellerCost)
const dealGap = computed(() => buyerValue.value - sellerCost.value)
const dealQ = computed(() => Math.max(4, Math.min(76, mQ1 - dealGap.value / 3)))
const dealDemandP = computed(() => 190 - 1.5 * dealQ.value)
const dealSupplyP = computed(() => 10 + 1.5 * dealQ.value)

const revPoly = computed(() => {
  if (cleaningTax.value <= 0) return ''
  return `${mx(0)},${py(mPB.value)} ${mx(mQ2.value)},${py(mPB.value)} ${mx(mQ2.value)},${py(mPS.value)} ${mx(0)},${py(mPS.value)}`
})

const dwlPoly = computed(() => {
  if (cleaningTax.value <= 0) return ''
  return `${mx(mQ2.value)},${py(mPB.value)} ${mx(mQ1)},${py(mP1)} ${mx(mQ2.value)},${py(mPS.value)}`
})

const dealStatusColor = computed(() => {
  if (trade.value.potentialGainsFromTrade <= 0) return '#64748b'
  return trade.value.tradeOccurs ? '#059669' : '#e11d48'
})

const dealStatusLabel = computed(() => {
  if (trade.value.potentialGainsFromTrade <= 0) return '原本無利得'
  return trade.value.tradeOccurs ? 'Joe & Jane（成交）' : 'Joe & Jane（被嚇跑）'
})
</script>

<template>
  <section
    id="sec-lost-trades"
    class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 mb-1">
          <UBadge color="error" variant="subtle" size="sm">直覺拆解 · 貿易利得與無謂損失</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          無謂損失的本質：被消滅的雙贏交易（Deadweight Losses and the Gains from Trade）
        </h2>
        <p class="mt-1 text-sm text-slate-600 dark:text-stone-400">
          憑空蒸發的三角形究竟去哪裡了？透過一對一的家事清潔約定，親眼看見稅收如何讓雙贏交易化為烏有。
        </p>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start shrink-0"
        @click="resetLab"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · Joe 與 Jane 的每週清潔約定
      </div>
      家事清潔師 Joe 每週幫屋主 Jane 打掃房子，收費 $100。對 Joe 而言，花時間打掃的機會成本是 $80；對 Jane 而言，擁有乾淨房子的主觀價值是 $120。原本兩人各賺到 $20 剩餘，合計創造 <strong>$40 的貿易利得</strong>。現在，政府決定對每筆清潔服務課徵 <strong>$50 營業稅</strong>——Jane 最多只願出 $120，但扣完 $50 稅金後 Joe 實拿 $70（低於他的成本 $80）；若要讓 Joe 實拿 $80，Jane 就得付 $130（高於她的評價 $120）。結果兩人只好取消約定：Joe 少了收入、Jane 住在變髒的房子裡，而<strong>政府一毛稅金也沒收到</strong>！
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Left: Controls & Presets -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
          <div class="space-y-2">
            <div class="flex items-center justify-between text-xs sm:text-sm">
              <span class="font-semibold text-indigo-800 dark:text-indigo-300">Jane 對乾淨房子的評價（買方願付）</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">${{ buyerValue }}</span>
            </div>
            <USlider v-model="buyerValue" :min="60" :max="180" :step="5" color="primary" />
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between text-xs sm:text-sm">
              <span class="font-semibold text-amber-800 dark:text-amber-300">Joe 的時間機會成本（賣方底線）</span>
              <span class="font-mono font-bold text-amber-700 dark:text-amber-300">${{ sellerCost }}</span>
            </div>
            <USlider v-model="sellerCost" :min="40" :max="140" :step="5" color="warning" />
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between text-xs sm:text-sm">
              <span class="font-semibold text-rose-800 dark:text-rose-300">政府對清潔服務課徵稅額（T）</span>
              <span class="font-mono font-bold text-rose-700 dark:text-rose-300">${{ cleaningTax }}</span>
            </div>
            <USlider v-model="cleaningTax" :min="0" :max="80" :step="5" color="error" />
          </div>

          <div class="flex flex-wrap gap-2 pt-1">
            <UButton size="xs" variant="soft" color="error" @click="applyPreset(120, 80, 50)">
              經典破局（稅 $50）
            </UButton>
            <UButton size="xs" variant="soft" color="success" @click="applyPreset(120, 80, 20)">
              勉強成交（稅 $20）
            </UButton>
            <UButton size="xs" variant="soft" color="neutral" @click="applyPreset(120, 80, 0)">
              無課稅（稅 $0）
            </UButton>
          </div>
        </div>

        <!-- Verdict Alert -->
        <UAlert
          v-if="trade.potentialGainsFromTrade <= 0"
          color="neutral"
          variant="soft"
          icon="i-lucide-ban"
          title="原本就不會成交"
          description="買方願付價格沒有高於賣方機會成本，即使政府完全不課稅，這筆交易本來就不會發生。"
        />
        <UAlert
          v-else-if="trade.tradeOccurs"
          color="success"
          variant="soft"
          icon="i-lucide-handshake"
          title="交易依然成交！無謂損失為 $0"
          :description="`潛在貿易利得 $${trade.potentialGainsFromTrade} 足以支付 $${trade.tax} 稅金。Jane 支付 $${trade.buyerPriceWithTax}、Joe 實拿 $${trade.sellerReceivesWithTax}，雙方仍各賺 $${trade.buyerSurplusWithTax}，政府收到 $${trade.taxRevenue} 稅收。`"
        />
        <UAlert
          v-else
          color="error"
          variant="soft"
          icon="i-lucide-x-circle"
          title="交易被迫取消！產生純粹無謂損失"
          :description="`潛在貿易利得只有 $${trade.potentialGainsFromTrade}，卻面臨 $${trade.tax} 的稅額。兩人取消約定，合計損失 $${trade.deadweightLoss}，且政府稅收為 $0！`"
        />
      </div>

      <!-- Right: Visual Deal Breakdown & Marginal Trades SVG -->
      <div class="lg:col-span-7 min-w-0 space-y-4">
        <!-- Outcome Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
            <div class="text-xs text-slate-500 dark:text-stone-400">無課稅總利得</div>
            <div class="text-xl font-bold text-slate-900 dark:text-stone-100 mt-0.5">
              {{ formatCh08Currency(trade.potentialGainsFromTrade) }}
            </div>
            <div class="text-[11px] text-slate-500 dark:text-stone-400 mt-1">
              買家 {{ formatCh08Currency(trade.buyerSurplusWithoutTax) }} + 賣家 {{ formatCh08Currency(trade.sellerSurplusWithoutTax) }}
            </div>
          </div>
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35 p-3.5">
            <div class="text-xs text-emerald-700 dark:text-emerald-300 font-medium">政府實際稅收</div>
            <div class="text-xl font-bold text-emerald-900 dark:text-emerald-200 mt-0.5">
              {{ formatCh08Currency(trade.taxRevenue) }}
            </div>
            <div class="text-[11px] text-emerald-700/80 dark:text-emerald-300/80 mt-1">
              {{ trade.tradeOccurs ? '交易存活，國庫進帳' : '交易消失，國庫歸零' }}
            </div>
          </div>
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/60 dark:bg-rose-950/35 p-3.5">
            <div class="text-xs text-rose-700 dark:text-rose-300 font-medium">純無謂損失（DWL）</div>
            <div class="text-xl font-bold text-rose-900 dark:text-rose-200 mt-0.5">
              {{ formatCh08Currency(trade.deadweightLoss) }}
            </div>
            <div class="text-[11px] text-rose-700/80 dark:text-rose-300/80 mt-1">
              {{ trade.deadweightLoss > 0 ? '雙贏機會白白蒸發' : '沒有損失潛在交易' }}
            </div>
          </div>
        </div>

        <!-- Reactive SVG: Left = Joe & Jane Deal Breakdown, Right = Market DWL Triangle -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">
              即時連動圖解：單筆交易拆解 vs 市場無謂損失三角形（Q₂～Q₁）
            </span>
            <UBadge
              size="xs"
              :color="trade.potentialGainsFromTrade <= 0 ? 'neutral' : trade.tradeOccurs ? 'success' : 'error'"
              variant="soft"
            >
              {{ trade.potentialGainsFromTrade <= 0 ? '無潛在利得' : trade.tradeOccurs ? '交易存活（位於 Q₂ 左側）' : '交易破局（落入無謂損失區）' }}
            </UBadge>
          </div>

          <svg
            viewBox="0 0 460 245"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="Joe 與 Jane 單筆交易與市場無謂損失即時連動圖"
          >
            <!-- Divider between Left & Right panels -->
            <line x1="176" y1="14" x2="176" y2="232" stroke="var(--econ-svg-grid)" stroke-dasharray="4 4" stroke-width="1.2" />

            <!-- ===== LEFT PANEL: Joe & Jane Price & Surplus Stack ===== -->
            <text x="90" y="14" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-bold">
              單筆交易：利得 vs 稅額
            </text>

            <!-- Price axis (left) -->
            <line x1="38" y1="22" x2="38" y2="205" stroke="var(--econ-svg-muted-slate)" stroke-width="1.2" />
            <g v-for="tick in [40, 80, 120, 160]" :key="'lt-' + tick">
              <line x1="34" :y1="py(tick)" x2="38" :y2="py(tick)" stroke="var(--econ-svg-muted-slate)" stroke-width="1" />
              <text x="31" :y="py(tick) + 3" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[9px]">${{ tick }}</text>
            </g>

            <!-- Case A: Trade Occurs -> Stacked Surplus + Tax -->
            <g v-if="trade.tradeOccurs && trade.potentialGainsFromTrade > 0">
              <!-- Buyer Surplus -->
              <rect
                x="52"
                :y="buyerY"
                width="46"
                :height="Math.max(0, buyerPayY - buyerY)"
                rx="2"
                fill="#818cf8"
                fill-opacity="0.75"
                class="transition-all duration-200"
              />
              <!-- Tax Revenue -->
              <rect
                v-if="cleaningTax > 0"
                x="52"
                :y="buyerPayY"
                width="46"
                :height="Math.max(0, sellerGetY - buyerPayY)"
                fill="#10b981"
                fill-opacity="0.8"
                class="transition-all duration-200"
              />
              <!-- Seller Surplus -->
              <rect
                x="52"
                :y="sellerGetY"
                width="46"
                :height="Math.max(0, sellerY - sellerGetY)"
                rx="2"
                fill="#fbbf24"
                fill-opacity="0.8"
                class="transition-all duration-200"
              />
              <text
                v-if="cleaningTax >= 15"
                x="75"
                :y="(buyerPayY + sellerGetY) / 2 + 3"
                text-anchor="middle"
                class="fill-white text-[9px] font-bold"
              >
                稅 ${{ cleaningTax }}
              </text>
            </g>

            <!-- Case B: Trade Cancelled -> Pure DWL vs Taller Tax Bar -->
            <g v-else-if="trade.potentialGainsFromTrade > 0">
              <rect
                x="52"
                :y="buyerY"
                width="42"
                :height="Math.max(0, sellerY - buyerY)"
                rx="2"
                fill="#fb7185"
                fill-opacity="0.45"
                stroke="#e11d48"
                stroke-dasharray="3 2"
                stroke-width="1.2"
                class="transition-all duration-200"
              />
              <text
                x="73"
                :y="(buyerY + sellerY) / 2 + 3"
                text-anchor="middle"
                class="fill-rose-900 dark:fill-rose-200 text-[9px] font-bold"
              >
                DWL
              </text>

              <!-- Side-by-side Tax Bar showing Tax > Gains -->
              <rect
                x="102"
                :y="taxBarTopY"
                width="16"
                :height="taxBarHeight"
                rx="2"
                fill="#e11d48"
                fill-opacity="0.85"
                class="transition-all duration-200"
              />
              <text
                x="122"
                :y="taxBarTopY + taxBarHeight / 2 + 3"
                class="fill-rose-700 dark:fill-rose-300 text-[9px] font-bold"
              >
                稅 ${{ cleaningTax }}
              </text>
            </g>

            <!-- Case C: No potential gains (sellerCost >= buyerValue) -->
            <g v-else>
              <line
                x1="75"
                :y1="Math.min(buyerY, sellerY)"
                x2="75"
                :y2="Math.max(buyerY, sellerY)"
                stroke="var(--econ-svg-muted-slate)"
                stroke-dasharray="3 2"
                stroke-width="2"
              />
              <text x="90" y="222" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[9px] font-semibold">
                成本 ≥ 願付，無交易空間
              </text>
            </g>

            <!-- Live Marker Lines for Jane (Buyer) and Joe (Seller) -->
            <line x1="38" :y1="buyerY" x2="104" :y2="buyerY" stroke="#4f46e5" stroke-width="1.6" class="transition-all duration-200" />
            <circle cx="48" :cy="buyerY" r="3.5" fill="#4f46e5" class="transition-all duration-200" />
            <text x="108" :y="buyerY + 3" class="fill-indigo-700 dark:fill-indigo-300 text-[9px] font-bold transition-all duration-200">
              願付 ${{ buyerValue }}
            </text>

            <line x1="38" :y1="sellerY" x2="104" :y2="sellerY" stroke="#d97706" stroke-width="1.6" class="transition-all duration-200" />
            <circle cx="48" :cy="sellerY" r="3.5" fill="#d97706" class="transition-all duration-200" />
            <text x="108" :y="sellerY + 3" class="fill-amber-700 dark:fill-amber-300 text-[9px] font-bold transition-all duration-200">
              成本 ${{ sellerCost }}
            </text>

            <text
              v-if="trade.potentialGainsFromTrade > 0"
              x="90"
              y="224"
              text-anchor="middle"
              class="text-[9px] font-semibold"
              :class="trade.tradeOccurs ? 'fill-emerald-700 dark:fill-emerald-300' : 'fill-rose-700 dark:fill-rose-300'"
            >
              {{ trade.tradeOccurs ? `利得 $${trade.potentialGainsFromTrade} ≥ 稅 $${cleaningTax}` : `利得 $${trade.potentialGainsFromTrade} < 稅 $${cleaningTax}` }}
            </text>

            <!-- ===== RIGHT PANEL: Live Market Wedge & DWL Triangle ===== -->
            <text x="328" y="14" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-bold">
              市場縮影：Joe &amp; Jane 落在哪一區？
            </text>

            <!-- Shaded Tax Revenue & DWL Triangle -->
            <polygon
              v-if="cleaningTax > 0"
              :points="revPoly"
              fill="#34d399"
              fill-opacity="0.28"
              class="transition-all duration-200"
            />
            <polygon
              v-if="cleaningTax > 0"
              :points="dwlPoly"
              fill="#fb7185"
              fill-opacity="0.45"
              class="transition-all duration-200"
            />

            <!-- Axes -->
            <line :x1="mLeft" :y1="plotTop" :x2="mLeft" :y2="plotBottom" stroke="var(--econ-svg-axis)" stroke-width="1.4" />
            <line :x1="mLeft" :y1="plotBottom" :x2="mRight" :y2="plotBottom" stroke="var(--econ-svg-axis)" stroke-width="1.4" />

            <!-- Demand & Supply Curves -->
            <line :x1="mx(0)" :y1="py(190)" :x2="mx(80)" :y2="py(70)" stroke="#4f46e5" stroke-width="2.2" />
            <line :x1="mx(0)" :y1="py(10)" :x2="mx(80)" :y2="py(130)" stroke="#d97706" stroke-width="2.2" />
            <text :x="mx(75)" :y="py(72)" class="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-bold">D</text>
            <text :x="mx(75)" :y="py(134)" class="fill-amber-700 dark:fill-amber-300 text-[10px] font-bold">S</text>

            <!-- Equilibrium Q1 guide -->
            <line :x1="mx(mQ1)" :y1="py(mP1)" :x2="mx(mQ1)" :y2="plotBottom" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="3 3" stroke-width="1.1" />
            <circle :cx="mx(mQ1)" :cy="py(mP1)" r="3.5" fill="var(--econ-svg-text)" />

            <!-- Live Tax Wedge at Q2 -->
            <g v-if="cleaningTax > 0">
              <line
                :x1="mx(mQ2)"
                :y1="py(mPB)"
                :x2="mx(mQ2)"
                :y2="py(mPS)"
                stroke="var(--econ-svg-axis)"
                stroke-width="2.5"
                class="transition-all duration-200"
              />
              <line
                :x1="mx(mQ2)"
                :y1="py(mPS)"
                :x2="mx(mQ2)"
                :y2="plotBottom"
                stroke="var(--econ-svg-axis)"
                stroke-dasharray="3 3"
                stroke-width="1.1"
                class="transition-all duration-200"
              />
              <text
                :x="mx(mQ2) - 5"
                :y="py(mP1) + 3"
                text-anchor="end"
                class="fill-slate-800 dark:fill-stone-200 text-[9px] font-bold transition-all duration-200"
              >
                T=${{ cleaningTax }}
              </text>
            </g>

            <!-- Live Joe & Jane Transaction Position on the Market -->
            <line
              :x1="mx(dealQ)"
              :y1="py(dealDemandP)"
              :x2="mx(dealQ)"
              :y2="py(dealSupplyP)"
              :stroke="dealStatusColor"
              stroke-width="2.8"
              class="transition-all duration-200"
            />
            <circle :cx="mx(dealQ)" :cy="py(dealDemandP)" r="3.8" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="1.2" class="transition-all duration-200" />
            <circle :cx="mx(dealQ)" :cy="py(dealSupplyP)" r="3.8" fill="#d97706" stroke="var(--econ-svg-point-stroke)" stroke-width="1.2" class="transition-all duration-200" />

            <!-- Floating label for Joe & Jane -->
            <text
              :x="Math.min(402, Math.max(255, mx(dealQ)))"
              :y="Math.max(32, Math.min(py(dealDemandP), py(dealSupplyP)) - 8)"
              text-anchor="middle"
              :fill="dealStatusColor"
              class="text-[9.5px] font-bold transition-all duration-200"
            >
              {{ dealStatusLabel }}
            </text>

            <!-- X-axis Labels -->
            <text v-if="cleaningTax > 0" :x="mx(mQ2)" :y="plotBottom + 13" text-anchor="middle" class="fill-slate-800 dark:fill-stone-200 text-[9.5px] font-bold transition-all duration-200">
              Q₂
            </text>
            <text :x="mx(mQ1)" :y="plotBottom + 13" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[9.5px] font-semibold">
              Q₁
            </text>
            <text x="330" y="234" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[9.5px]">
              拖曳左側滑桿，觀察「稅額楔子 Q₂」與「Joe &amp; Jane 交易位置」即時移動
            </text>
          </svg>
        </div>
      </div>
    </div>
  </section>
</template>
