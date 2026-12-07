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
</script>

<template>
  <section
    id="sec-lost-trades"
    class="scroll-mt-24 rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 shadow-sm space-y-5"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 mb-1">
          <UBadge color="error" variant="subtle" size="sm">直覺拆解 · 貿易利得與無謂損失</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900">
          無謂損失的本質：被消滅的雙贏交易（Deadweight Losses and the Gains from Trade）
        </h2>
        <p class="mt-1 text-sm text-slate-600">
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
    <div class="rounded-xl border-l-4 border-rose-400 bg-rose-50/50 p-4 text-xs sm:text-sm leading-relaxed text-slate-700">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 mb-1">
        背景故事 · Joe 與 Jane 的每週清潔約定
      </div>
      家事清潔師 Joe 每週幫屋主 Jane 打掃房子，收費 $100。對 Joe 而言，花時間打掃的機會成本是 $80；對 Jane 而言，擁有乾淨房子的主觀價值是 $120。原本兩人各賺到 $20 剩餘，合計創造 <strong>$40 的貿易利得</strong>。現在，政府決定對每筆清潔服務課徵 <strong>$50 營業稅</strong>——Jane 最多只願出 $120，但扣完 $50 稅金後 Joe 實拿 $70（低於他的成本 $80）；若要讓 Joe 實拿 $80，Jane 就得付 $130（高於她的評價 $120）。結果兩人只好取消約定：Joe 少了收入、Jane 住在變髒的房子裡，而<strong>政府一毛稅金也沒收到</strong>！
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Left: Controls & Presets -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 bg-stone-50/50 p-4 space-y-4">
          <div class="space-y-2">
            <div class="flex items-center justify-between text-xs sm:text-sm">
              <span class="font-semibold text-indigo-800">Jane 對乾淨房子的評價（買方願付）</span>
              <span class="font-mono font-bold text-indigo-700">${{ buyerValue }}</span>
            </div>
            <USlider v-model="buyerValue" :min="60" :max="180" :step="5" color="primary" />
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between text-xs sm:text-sm">
              <span class="font-semibold text-amber-800">Joe 的時間機會成本（賣方底線）</span>
              <span class="font-mono font-bold text-amber-700">${{ sellerCost }}</span>
            </div>
            <USlider v-model="sellerCost" :min="40" :max="140" :step="5" color="warning" />
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between text-xs sm:text-sm">
              <span class="font-semibold text-rose-800">政府對清潔服務課徵稅額（T）</span>
              <span class="font-mono font-bold text-rose-700">${{ cleaningTax }}</span>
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
          <div class="rounded-xl border border-stone-200 bg-white p-3.5">
            <div class="text-xs text-slate-500">無課稅總利得</div>
            <div class="text-xl font-bold text-slate-900 mt-0.5">
              {{ formatCh08Currency(trade.potentialGainsFromTrade) }}
            </div>
            <div class="text-[11px] text-slate-500 mt-1">
              買家 {{ formatCh08Currency(trade.buyerSurplusWithoutTax) }} + 賣家 {{ formatCh08Currency(trade.sellerSurplusWithoutTax) }}
            </div>
          </div>
          <div class="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
            <div class="text-xs text-emerald-700 font-medium">政府實際稅收</div>
            <div class="text-xl font-bold text-emerald-900 mt-0.5">
              {{ formatCh08Currency(trade.taxRevenue) }}
            </div>
            <div class="text-[11px] text-emerald-700/80 mt-1">
              {{ trade.tradeOccurs ? '交易存活，國庫進帳' : '交易消失，國庫歸零' }}
            </div>
          </div>
          <div class="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5">
            <div class="text-xs text-rose-700 font-medium">純無謂損失（DWL）</div>
            <div class="text-xl font-bold text-rose-900 mt-0.5">
              {{ formatCh08Currency(trade.deadweightLoss) }}
            </div>
            <div class="text-[11px] text-rose-700/80 mt-1">
              {{ trade.deadweightLoss > 0 ? '雙贏機會白白蒸發' : '沒有損失潛在交易' }}
            </div>
          </div>
        </div>

        <!-- SVG: Why Q2 to Q1 creates the DWL triangle -->
        <div class="rounded-xl border border-stone-200 bg-stone-50/50 p-3 sm:p-4">
          <div class="text-xs font-semibold text-slate-700 mb-2">
            放大整個市場：為什麼 $Q_2$ 到 $Q_1$ 之間會形成無謂損失三角形？
          </div>
          <svg
            viewBox="0 0 420 210"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="被稅收消滅的邊際交易示意圖"
          >
            <!-- Axes -->
            <line x1="48" y1="18" x2="48" y2="176" stroke="#475569" stroke-width="1.5" />
            <line x1="48" y1="176" x2="395" y2="176" stroke="#475569" stroke-width="1.5" />

            <!-- DWL Triangle between Q2=190 and Q1=270 -->
            <polygon points="190,62 270,102 190,134" fill="#fb7185" fill-opacity="0.35" />

            <!-- Demand & Supply -->
            <line x1="60" y1="24" x2="365" y2="150" stroke="#4f46e5" stroke-width="2.5" />
            <line x1="60" y1="168" x2="365" y2="68" stroke="#d97706" stroke-width="2.5" />

            <!-- Tax wedge at Q2 -->
            <line x1="190" y1="62" x2="190" y2="134" stroke="#0f172a" stroke-width="2.5" />
            <line x1="190" y1="134" x2="190" y2="176" stroke="#64748b" stroke-dasharray="3 3" stroke-width="1.2" />
            <line x1="270" y1="102" x2="270" y2="176" stroke="#64748b" stroke-dasharray="3 3" stroke-width="1.2" />

            <!-- Sample Lost Trade Vertical Arrows inside Q2..Q1 -->
            <line x1="226" y1="81" x2="226" y2="119" stroke="#e11d48" stroke-width="2.2" />
            <circle cx="226" cy="81" r="3.5" fill="#4f46e5" />
            <circle cx="226" cy="119" r="3.5" fill="#d97706" />

            <!-- Callout Labels -->
            <text x="182" y="102" text-anchor="end" class="fill-slate-800 text-[11px] font-bold">稅額 T</text>
            <text x="234" y="68" class="fill-indigo-700 text-[11px] font-bold">買方評價（仍高於成本）</text>
            <text x="234" y="138" class="fill-amber-700 text-[11px] font-bold">賣方成本</text>
            <text x="278" y="98" class="fill-rose-700 text-[11px] font-bold">消失的貿易利得</text>

            <!-- Quantity reduction bracket -->
            <line x1="192" y1="188" x2="268" y2="188" stroke="#e11d48" stroke-width="1.8" />
            <text x="190" y="191" text-anchor="end" class="fill-slate-800 text-[11px] font-bold">Q₂ </text>
            <text x="272" y="191" class="fill-slate-800 text-[11px] font-bold"> Q₁</text>
            <text x="230" y="204" text-anchor="middle" class="fill-rose-700 text-[10px] font-semibold">
              每一筆「買方評價 − 賣方成本 &lt; 稅額」的交易都被嚇跑
            </text>
          </svg>
        </div>
      </div>
    </div>
  </section>
</template>
