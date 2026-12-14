<script setup lang="ts">
import {
  ZLURP_EXTERNAL_COST,
  ZLURP_PRIVATE_COST,
  ZLURP_WTP,
  computeZlurpWelfare
} from '~/utils/ch10Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const tax = ref(0)
const voluntaryReduction = ref(0)

const result = computed(() => computeZlurpWelfare(tax.value, voluntaryReduction.value))

function setMode(mode: 'free' | 'cindy' | 'grinch') {
  if (mode === 'free') {
    tax.value = 0
    voluntaryReduction.value = 0
  } else if (mode === 'cindy') {
    tax.value = 0
    voluntaryReduction.value = 1
  } else {
    tax.value = 1
    voluntaryReduction.value = 0
  }
  emit('complete')
}

// SVG bar chart dimensions (viewBox 0 0 380 230)
const pad = { left: 42, right: 20, top: 20, bottom: 38 }
const plotW = 380 - pad.left - pad.right
const plotH = 230 - pad.top - pad.bottom
const maxVal = 5.5
const toY = (v: number) => pad.top + plotH - (v / maxVal) * plotH
const barSlot = plotW / ZLURP_WTP.length
const barW = barSlot * 0.62
</script>

<template>
  <section
    id="sec-zlurp"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">互動實戰 · 福利核算</UBadge>
          <UBadge :color="result.deadweightLoss === 0 ? 'success' : 'error'" variant="soft" size="sm">
            {{ result.deadweightLoss === 0 ? '已達社會總剩餘最大值 ($4.50)' : `存在無謂損失 $${result.deadweightLoss.toFixed(2)}` }}
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          實戰沙盒：胡村（Whoville）Zlurp 飲料與外部性福利試算
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="setMode('free')"
      >
        重設為無稅狀態
      </UButton>
    </div>

    <div class="rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 個人自願減量 vs. 市長開徵矯正稅
      </div>
      在胡村，每位居民都熱愛喝清涼的 Zlurp 飲料：第 1 到第 5 瓶的願付價格依序為 <strong>$5、$4、$3、$2、$1</strong>。
      競爭市場每瓶生產成本只要 <strong>$1.50</strong>，但每生產一瓶都會製造 <strong>$1.00</strong> 的空氣污染外部成本。
      如果單靠熱心居民 Cindy 自願少喝一瓶，會發生什麼事？如果市長對每瓶課徵 <strong>$1.00 矯正稅</strong>，結果又會如何？
    </div>

    <!-- Quick Mode Buttons -->
    <div class="flex flex-wrap gap-2">
      <UButton
        size="xs"
        :color="tax === 0 && voluntaryReduction === 0 ? 'primary' : 'neutral'"
        :variant="tax === 0 && voluntaryReduction === 0 ? 'solid' : 'outline'"
        @click="setMode('free')"
      >
        模式 A：自由市場（無稅）
      </UButton>
      <UButton
        size="xs"
        :color="tax === 0 && voluntaryReduction === 1 ? 'secondary' : 'neutral'"
        :variant="tax === 0 && voluntaryReduction === 1 ? 'solid' : 'outline'"
        @click="setMode('cindy')"
      >
        模式 B：Cindy 自願少喝 1 瓶
      </UButton>
      <UButton
        size="xs"
        :color="tax === 1 && voluntaryReduction === 0 ? 'success' : 'neutral'"
        :variant="tax === 1 && voluntaryReduction === 0 ? 'solid' : 'outline'"
        @click="setMode('grinch')"
      >
        模式 C：市長課徵 $1 矯正稅
      </UButton>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Controls + KPIs -->
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs sm:text-sm">
              <span class="font-semibold text-indigo-800 dark:text-indigo-300">每瓶矯正稅（Tax per bottle）</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">${{ tax.toFixed(2) }}</span>
            </div>
            <USlider
              v-model="tax"
              :min="0"
              :max="2"
              :step="0.25"
              color="primary"
              @update:model-value="voluntaryReduction = 0; emit('complete')"
            />
            <p class="text-xs text-slate-500 dark:text-stone-400">
              目前零售價 = 私人成本 ${{ ZLURP_PRIVATE_COST.toFixed(2) }} + 稅 ${{ tax.toFixed(2) }} =
              <strong class="text-slate-800 dark:text-stone-200">${{ result.pricePaid.toFixed(2) }}</strong>
            </p>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">每人消費瓶數</div>
            <div class="text-lg font-bold font-mono text-slate-900 dark:text-stone-100">{{ result.quantity }} 瓶</div>
          </div>
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3">
            <div class="text-xs text-indigo-800 dark:text-indigo-300">消費者剩餘（CS）</div>
            <div class="text-lg font-bold font-mono text-indigo-700 dark:text-indigo-300">${{ result.consumerSurplus.toFixed(2) }}</div>
          </div>
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-3">
            <div class="text-xs text-rose-800 dark:text-rose-300">外部污染成本</div>
            <div class="text-lg font-bold font-mono text-rose-700 dark:text-rose-300">-${{ result.externalCost.toFixed(2) }}</div>
          </div>
          <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-3">
            <div class="text-xs text-amber-800 dark:text-amber-300">政府稅收</div>
            <div class="text-lg font-bold font-mono text-amber-700 dark:text-amber-300">+${{ result.taxRevenue.toFixed(2) }}</div>
          </div>
        </div>

        <div
          class="rounded-xl border p-3.5 flex items-center justify-between"
          :class="result.deadweightLoss === 0 ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/35' : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60'"
        >
          <div>
            <div class="text-xs font-semibold text-slate-600 dark:text-stone-400">每人社會總剩餘（CS + 稅收 − 外部成本）</div>
            <div class="text-xs text-slate-500 dark:text-stone-400">社會最適最大值為 ${{ result.optimalTotalSurplus.toFixed(2) }}</div>
          </div>
          <div
            class="text-2xl font-bold font-mono"
            :class="result.deadweightLoss === 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-900 dark:text-stone-100'"
          >
            ${{ result.totalSurplus.toFixed(2) }}
          </div>
        </div>
      </div>

      <!-- Step Demand Bar SVG -->
      <div class="lg:col-span-7 space-y-3 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg viewBox="0 0 380 230" class="w-full h-auto max-w-full select-none" role="img" aria-label="胡村 Zlurp 飲料階梯願付價格與成本圖">
            <line :x1="pad.left" :y1="pad.top" :x2="pad.left" :y2="pad.top + plotH" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line :x1="pad.left" :y1="pad.top + plotH" :x2="pad.left + plotW" :y2="pad.top + plotH" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

            <!-- Y axis ticks -->
            <g v-for="tick in [1, 2, 3, 4, 5]" :key="tick">
              <line :x1="pad.left - 4" :y1="toY(tick)" :x2="pad.left + plotW" :y2="toY(tick)" stroke="var(--econ-svg-grid-slate)" stroke-width="1" />
              <text :x="pad.left - 8" :y="toY(tick) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted-slate)">${{ tick }}</text>
            </g>

            <!-- Bars for each bottle -->
            <g v-for="(row, idx) in result.bottles" :key="row.bottle">
              <rect
                :x="pad.left + idx * barSlot + (barSlot - barW) / 2"
                :y="toY(row.wtp)"
                :width="barW"
                :height="pad.top + plotH - toY(row.wtp)"
                rx="4"
                :fill="
                  !row.consumed
                    ? '#cbd5e1'
                    : row.socialNetContribution >= 0
                      ? '#4f46e5'
                      : '#f43f5e'
                "
                :fill-opacity="row.consumed ? 0.82 : 0.45"
              />
              <text
                :x="pad.left + idx * barSlot + barSlot / 2"
                :y="toY(row.wtp) - 5"
                text-anchor="middle"
                font-size="11"
                font-weight="700"
                :fill="row.consumed ? '#1e293b' : '#94a3b8'"
              >
                ${{ row.wtp }}
              </text>
              <text
                :x="pad.left + idx * barSlot + barSlot / 2"
                :y="pad.top + plotH + 16"
                text-anchor="middle"
                font-size="11"
                fill="var(--econ-svg-text)"
              >
                第 {{ row.bottle }} 瓶
              </text>
            </g>

            <!-- Private Cost Line ($1.50) -->
            <line
              :x1="pad.left" :y1="toY(ZLURP_PRIVATE_COST)"
              :x2="pad.left + plotW" :y2="toY(ZLURP_PRIVATE_COST)"
              stroke="#d97706" stroke-width="2" stroke-dasharray="5,3"
            />
            <text :x="pad.left + plotW - 2" :y="toY(ZLURP_PRIVATE_COST) - 4" text-anchor="end" font-size="11" font-weight="600" fill="var(--econ-svg-amber-text)">
              私人成本 $1.50
            </text>

            <!-- Social Cost Line ($2.50) -->
            <line
              :x1="pad.left" :y1="toY(ZLURP_PRIVATE_COST + ZLURP_EXTERNAL_COST)"
              :x2="pad.left + plotW" :y2="toY(ZLURP_PRIVATE_COST + ZLURP_EXTERNAL_COST)"
              stroke="#e11d48" stroke-width="2.2"
            />
            <text :x="pad.left + plotW - 2" :y="toY(ZLURP_PRIVATE_COST + ZLURP_EXTERNAL_COST) - 5" text-anchor="end" font-size="11" font-weight="700" fill="#e11d48">
              社會成本 $2.50
            </text>

            <!-- Taxed Price Line (if tax > 0 and != 1) -->
            <g v-if="tax > 0 && Math.abs(tax - 1) > 0.01">
              <line
                :x1="pad.left" :y1="toY(result.pricePaid)"
                :x2="pad.left + plotW" :y2="toY(result.pricePaid)"
                stroke="#059669" stroke-width="2" stroke-dasharray="3,3"
              />
              <text :x="pad.left + 4" :y="toY(result.pricePaid) - 4" font-size="11" font-weight="600" fill="#059669">
                含稅價 ${{ result.pricePaid.toFixed(2) }}
              </text>
            </g>
          </svg>
        </div>

        <UAlert
          :color="voluntaryReduction > 0 ? 'warning' : result.deadweightLoss === 0 ? 'success' : 'error'"
          variant="soft"
          icon="i-lucide-info"
          :title="
            voluntaryReduction > 0
              ? 'Cindy 自願少喝第 4 瓶：犧牲自己 $0.50，幫全村多賺 $0.50 總剩餘！'
              : result.deadweightLoss === 0
                ? '市長的 $1 矯正稅精準擋下無效率的第 4 瓶！'
                : `第 4 瓶願付價格 ($2) 低於社會成本 ($2.50)，造成無謂損失！`
          "
          :description="
            voluntaryReduction > 0
              ? '第 4 瓶對 Cindy 的個人淨利是 $2 − $1.50 = $0.50，她自願少喝會損失 $0.50 消費者剩餘，卻替全村省下 $1.00 污染成本（全村總剩餘從 $4.00 升至 $4.50）。但因為其他居民仍照常喝，單靠個人善意很難讓整個市場自發收斂到效率點。'
              : result.deadweightLoss === 0
                ? '開徵 $1 矯正稅後，含稅售價變成 $2.50，每位居民自然只買前 3 瓶；政府收到的 $3 稅收正好能補償或退還給居民，全村每人總剩餘達到最高值 $4.50！'
                : '在無稅市場下，居民看到 $1.50 的低價會買下第 4 瓶（願付 $2），但第 4 瓶的社會總成本高達 $2.50，每多喝這 1 瓶就讓社會淨虧 $0.50。'
          "
        />
      </div>
    </div>
  </section>
</template>
