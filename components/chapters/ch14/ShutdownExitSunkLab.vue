<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  DEFAULT_FIRM_PARAMS,
  evaluateMovieTicketDecision,
  evaluateRestaurantLunch,
  formatCh14Currency,
  generateFirmCurvePoints,
  getFirmKeyThresholds,
  solveFirmOptimalDecision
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

// Part 1: Short-run vs Long-run supply curve & shutdown/exit decision
const price = ref(5.0)
const horizon = ref<'short' | 'long'>('short')

const thresholds = getFirmKeyThresholds(DEFAULT_FIRM_PARAMS)
const decision = computed(() => solveFirmOptimalDecision(price.value, DEFAULT_FIRM_PARAMS))
const curvePoints = generateFirmCurvePoints(2.5, 13.5, 0.25, DEFAULT_FIRM_PARAMS)

const svgBox = { left: 48, right: 396, top: 20, bottom: 220 }
const maxQ = 14
const maxP = 16
const mapQX = (q: number) => svgBox.left + (q / maxQ) * (svgBox.right - svgBox.left)
const mapPY = (p: number) => svgBox.bottom - (Math.min(maxP, Math.max(0, p)) / maxP) * (svgBox.bottom - svgBox.top)

const buildPath = (pts: typeof curvePoints, extractor: (pt: (typeof curvePoints)[number]) => number) => {
  const valid = pts.filter((pt) => extractor(pt) <= maxP)
  return valid.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${mapQX(pt.q).toFixed(1)} ${mapPY(extractor(pt)).toFixed(1)}`).join(' ')
}

const mcPathAll = buildPath(curvePoints, (pt) => pt.mc)
const atcPath = buildPath(curvePoints, (pt) => pt.atc)
const avcPath = buildPath(curvePoints, (pt) => pt.avc)

const srSupplyPoints = curvePoints.filter((pt) => pt.q >= thresholds.shutdownQ && pt.mc <= maxP)
const lrSupplyPoints = curvePoints.filter((pt) => pt.q >= thresholds.efficientScaleQ && pt.mc <= maxP)
const srSupplyPath = buildPath(srSupplyPoints, (pt) => pt.mc)
const lrSupplyPath = buildPath(lrSupplyPoints, (pt) => pt.mc)

const regimeBanner = computed(() => {
  const d = decision.value
  if (d.regime === 'profit') {
    return {
      color: 'success' as const,
      title: '賺取正經濟利潤（P > ATC）',
      desc: `短期與長期都應該生產 Q* = ${d.optimalQ.toFixed(1)} 單位，每期賺取正經濟利潤 ${formatCh14Currency(d.profitIfProduce, 2)}，並會吸引潛在競爭者進入。`
    }
  }
  if (d.regime === 'breakeven') {
    return {
      color: 'primary' as const,
      title: '收支平衡（P = 最低 ATC）',
      desc: `廠商正處於有效率規模（Q* = ${d.optimalQ.toFixed(1)}），經濟利潤為 $0（已涵蓋所有機會成本），長期既不會進出也不必停業。`
    }
  }
  if (d.regime === 'sr-operate-lr-exit') {
    return {
      color: 'warning' as const,
      title: '關鍵灰色地帶：短期繼續生產、長期退出市場（AVC < P < ATC）',
      desc: `雖然每單位都在虧錢，但若現在暫時歇業，固定成本仍要虧 ${formatCh14Currency(Math.abs(d.profitIfShutdown), 2)}；繼續生產反而只需虧 ${formatCh14Currency(Math.abs(d.profitIfProduce), 2)}（少虧 ${formatCh14Currency(d.profitIfProduce - d.profitIfShutdown, 2)}）！等長期租約到期後再退出市場。`
    }
  }
  return {
    color: 'error' as const,
    title: '短期立即暫時歇業（P < AVC）',
    desc: `售價連平均變動成本（最低 AVC = ${formatCh14Currency(d.shutdownPrice, 2)}）都賺不回來，每多做一件只會虧更多！短期應設 Q = 0 停產，將虧損止血在固定成本 ${formatCh14Currency(Math.abs(d.profitIfShutdown), 2)}。`
  }
})

// Part 2: Sunk Cost Sandbox (3 Tabs)
const sunkTab = ref('movie')
const sunkTabItems = [
  { label: '弄丟的電影票', value: 'movie', icon: 'i-lucide-ticket' },
  { label: '午餐冷清的餐廳', value: 'restaurant', icon: 'i-lucide-utensils' },
  { label: '四季迷你高爾夫', value: 'golf', icon: 'i-lucide-flag' }
]

const movieValue = ref(15)
const ticketPrice = ref(10)
const movieResult = computed(() => evaluateMovieTicketDecision(movieValue.value, ticketPrice.value, 10))

const lunchRevenue = ref(1800)
const lunchVariableCost = ref(1200)
const fixedRent = ref(3000)
const restaurantResult = computed(() =>
  evaluateRestaurantLunch(lunchRevenue.value, lunchVariableCost.value, fixedRent.value)
)

const golfSeasons = [
  { id: 'spring', name: '春季（微涼）', revenue: 9500, vc: 8000, fc: 12000 },
  { id: 'summer', name: '夏季（旅遊旺季）', revenue: 28000, vc: 11000, fc: 12000 },
  { id: 'autumn', name: '秋季（人潮漸散）', revenue: 8800, vc: 8000, fc: 12000 },
  { id: 'winter', name: '冬季（海邊淡季）', revenue: 3200, vc: 7500, fc: 12000 }
]
const selectedSeasonId = ref('winter')
const selectedSeason = computed(() => golfSeasons.find((s) => s.id === selectedSeasonId.value) ?? golfSeasons[0]!)
const golfDecision = computed(() =>
  evaluateRestaurantLunch(selectedSeason.value.revenue, selectedSeason.value.vc, selectedSeason.value.fc)
)

const setPresetPrice = (val: number) => {
  price.value = val
  markDone()
}

const resetDefaults = () => {
  price.value = 5.0
  horizon.value = 'short'
  sunkTab.value = 'movie'
  movieValue.value = 15
  ticketPrice.value = 10
  lunchRevenue.value = 1800
  lunchVariableCost.value = 1200
  fixedRent.value = 3000
  selectedSeasonId.value = 'winter'
}
</script>

<template>
  <section
    id="sec-shutdown-sunk"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 mb-1">
          關鍵決策 · 歇業點、退出點與沉沒成本
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          3. 虧錢就要立刻關門嗎？短期歇業、長期退出與沉沒成本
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
    <div class="rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 為什麼空蕩蕩的餐廳中午還開著？
      </div>
      走進一家平常午餐時段幾乎沒人的餐廳，你可能會疑惑：「客人這麼少，怎麼可能賺回房租？」關鍵在於區分<strong>短期暫時歇業（Shutdown）</strong>與<strong>長期永久退出（Exit）</strong>：短期內店租與廚房設備已經簽約付了，關門也拿不回來——經濟學稱之為<strong>沉沒成本（Sunk Cost）</strong>。既然房租怎麼樣都得付，只要午餐收入高於額外食材與時薪（變動成本），開門反而能少虧一點！
    </div>

    <!-- Interactive 1: Short-run vs Long-run Supply Curve Simulator -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-bold text-slate-700 dark:text-stone-300">切換供給曲線視角</span>
            <div class="flex flex-wrap gap-1.5">
              <UButton
                size="xs"
                :color="horizon === 'short' ? 'error' : 'neutral'"
                :variant="horizon === 'short' ? 'solid' : 'soft'"
                @click="horizon = 'short'; markDone()"
              >
                短期供給（P ≥ AVC）
              </UButton>
              <UButton
                size="xs"
                :color="horizon === 'long' ? 'primary' : 'neutral'"
                :variant="horizon === 'long' ? 'solid' : 'soft'"
                @click="horizon = 'long'; markDone()"
              >
                長期供給（P ≥ ATC）
              </UButton>
            </div>
          </div>

          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-slate-700 dark:text-stone-300">市場價格 P</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh14Currency(price, 2) }}</span>
            </div>
            <USlider
              v-model="price"
              :min="1.5"
              :max="13"
              :step="0.5"
              color="primary"
              @update:model-value="markDone"
            />
          </div>

          <div class="flex flex-wrap gap-1.5">
            <UButton size="xs" variant="outline" color="error" @click="setPresetPrice(2.5)">
              $2.5（低於 AVC）
            </UButton>
            <UButton size="xs" variant="outline" color="warning" @click="setPresetPrice(5.0)">
              $5.0（介於 AVC 與 ATC）
            </UButton>
            <UButton size="xs" variant="outline" color="primary" @click="setPresetPrice(8.0)">
              $8.0（收支平衡）
            </UButton>
            <UButton size="xs" variant="outline" color="success" @click="setPresetPrice(11.0)">
              $11.0（正利潤）
            </UButton>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">短期繼續生產利潤</div>
            <div
              class="text-base font-bold mt-0.5"
              :class="decision.profitIfProduce >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'"
            >
              {{ formatCh14Currency(decision.profitIfProduce, 2) }}
            </div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">短期暫時歇業利潤</div>
            <div class="text-base font-bold text-rose-600 dark:text-rose-400 mt-0.5">
              {{ formatCh14Currency(decision.profitIfShutdown, 2) }}
            </div>
            <div class="text-xs text-slate-500 dark:text-stone-400">（仍需付固定成本 $40）</div>
          </div>
        </div>

        <UAlert
          :color="regimeBanner.color"
          variant="subtle"
          icon="i-lucide-shield-alert"
          :title="regimeBanner.title"
          :description="regimeBanner.desc"
        />
      </div>

      <!-- SVG Supply Curve Diagram -->
      <div class="lg:col-span-7 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 min-w-0">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-stone-400 mb-2">
          <span class="font-semibold">
            {{ horizon === 'short' ? '粗紅線：短期供給曲線（MC 在 AVC 以上）' : '粗靛線：長期供給曲線（MC 在 ATC 以上）' }}
          </span>
          <span>歇業點 ${{ thresholds.shutdownPrice.toFixed(2) }} ｜ 退出點 ${{ thresholds.breakEvenPrice.toFixed(2) }}</span>
        </div>
        <svg
          viewBox="0 0 420 255"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="競爭廠商短期與長期供給曲線圖"
        >
          <!-- Grid -->
          <g v-for="p in [4, 8, 12, 16]" :key="p">
            <line :x1="svgBox.left" :x2="svgBox.right" :y1="mapPY(p)" :y2="mapPY(p)" stroke="var(--econ-svg-grid)" stroke-dasharray="3 3" />
            <text :x="svgBox.left - 6" :y="mapPY(p) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">${{ p }}</text>
          </g>

          <!-- Axes -->
          <line :x1="svgBox.left" :y1="svgBox.top" :x2="svgBox.left" :y2="svgBox.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <line :x1="svgBox.left" :y1="svgBox.bottom" :x2="svgBox.right" :y2="svgBox.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

          <!-- X ticks -->
          <g v-for="q in [2, 6, 10, 14]" :key="q">
            <text :x="mapQX(q)" :y="svgBox.bottom + 15" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">{{ q }}</text>
          </g>
          <text :x="(svgBox.left + svgBox.right) / 2" y="248" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">
            產量 Q（單位）
          </text>

          <!-- Base Cost Curves -->
          <path :d="mcPathAll" fill="none" stroke="#fca5a5" stroke-width="2" stroke-dasharray="4 3" />
          <path :d="avcPath" fill="none" stroke="#d97706" stroke-width="2" />
          <path :d="atcPath" fill="none" stroke="#2563eb" stroke-width="2" />

          <!-- Highlighted Supply Curve (SR or LR) -->
          <g v-if="horizon === 'short'">
            <!-- Vertical zero-output segment below shutdown price -->
            <line
              :x1="svgBox.left"
              :y1="svgBox.bottom"
              :x2="svgBox.left"
              :y2="mapPY(thresholds.shutdownPrice)"
              stroke="#dc2626"
              stroke-width="4"
            />
            <line
              :x1="svgBox.left"
              :y1="mapPY(thresholds.shutdownPrice)"
              :x2="mapQX(thresholds.shutdownQ)"
              :y2="mapPY(thresholds.shutdownPrice)"
              stroke="#dc2626"
              stroke-width="1.5"
              stroke-dasharray="4 3"
            />
            <path :d="srSupplyPath" fill="none" stroke="#dc2626" stroke-width="4" stroke-linecap="round" />
          </g>
          <g v-else>
            <!-- Vertical zero-output segment below break-even price -->
            <line
              :x1="svgBox.left"
              :y1="svgBox.bottom"
              :x2="svgBox.left"
              :y2="mapPY(thresholds.breakEvenPrice)"
              stroke="#4f46e5"
              stroke-width="4"
            />
            <line
              :x1="svgBox.left"
              :y1="mapPY(thresholds.breakEvenPrice)"
              :x2="mapQX(thresholds.efficientScaleQ)"
              :y2="mapPY(thresholds.breakEvenPrice)"
              stroke="#4f46e5"
              stroke-width="1.5"
              stroke-dasharray="4 3"
            />
            <path :d="lrSupplyPath" fill="none" stroke="#4f46e5" stroke-width="4" stroke-linecap="round" />
          </g>

          <!-- Key Threshold Dots -->
          <circle :cx="mapQX(thresholds.shutdownQ)" :cy="mapPY(thresholds.shutdownPrice)" r="4" fill="#d97706" />
          <text :x="mapQX(thresholds.shutdownQ) + 6" :y="mapPY(thresholds.shutdownPrice) + 12" class="fill-amber-700 dark:fill-amber-300 text-[10px] font-bold">
            歇業點 (min AVC)
          </text>
          <circle :cx="mapQX(thresholds.efficientScaleQ)" :cy="mapPY(thresholds.breakEvenPrice)" r="4" fill="#2563eb" />
          <text :x="mapQX(thresholds.efficientScaleQ) + 6" :y="mapPY(thresholds.breakEvenPrice) + 12" class="fill-blue-700 dark:fill-blue-300 text-[10px] font-bold">
            退出點 (min ATC)
          </text>

          <!-- Current Price Line -->
          <line
            :x1="svgBox.left"
            :x2="svgBox.right - 10"
            :y1="mapPY(price)"
            :y2="mapPY(price)"
            stroke="var(--econ-svg-axis)"
            stroke-width="1.8"
            stroke-dasharray="5 3"
          />
          <circle
            :cx="
              horizon === 'short'
                ? decision.shouldProduceSR
                  ? mapQX(decision.optimalQ)
                  : svgBox.left
                : decision.shouldStayLR
                  ? mapQX(decision.optimalQ)
                  : svgBox.left
            "
            :cy="mapPY(price)"
            r="6"
            :fill="
              horizon === 'short'
                ? decision.shouldProduceSR
                  ? '#059669'
                  : '#e11d48'
                : decision.shouldStayLR
                  ? '#4f46e5'
                  : '#e11d48'
            "
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="2"
          />

          <!-- Curve labels -->
          <text :x="mapQX(13.2)" :y="mapPY(14.8)" class="fill-red-600 dark:fill-red-400 text-[11px] font-bold">MC</text>
          <text :x="mapQX(13.2)" :y="mapPY(9.6)" class="fill-blue-600 dark:fill-blue-400 text-[11px] font-bold">ATC</text>
          <text :x="mapQX(13.2)" :y="mapPY(6.2)" class="fill-amber-600 dark:fill-amber-400 text-[11px] font-bold">AVC</text>
        </svg>
      </div>
    </div>

    <!-- Interactive 2: Sunk Cost Sandbox -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3">
      <div class="text-sm font-bold text-slate-900 dark:text-stone-100">
        沉沒成本（Sunk Cost）實戰演練：別為打翻的牛奶哭泣
      </div>
      <UTabs v-model="sunkTab" :items="sunkTabItems" color="secondary" @update:model-value="markDone">
        <template #content="{ item }">
          <!-- Case 1: Lost Movie Ticket -->
          <div v-if="item.value === 'movie'" class="pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div class="lg:col-span-6 space-y-3 min-w-0">
              <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
                你剛花 <strong>$10</strong> 買了一張新上映電影的票，進場前卻發現票弄丟了。你應該再買一張票，還是覺得「總共花 $20 太不划算」而直接回家？
              </p>
              <div class="space-y-1.5">
                <div class="flex items-center justify-between text-xs sm:text-sm">
                  <span class="font-semibold text-slate-700 dark:text-stone-300">你對這部電影的心理價值</span>
                  <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh14Currency(movieValue) }}</span>
                </div>
                <USlider v-model="movieValue" :min="5" :max="25" :step="1" color="primary" @update:model-value="markDone" />
              </div>
              <div class="space-y-1.5">
                <div class="flex items-center justify-between text-xs sm:text-sm">
                  <span class="font-semibold text-slate-700 dark:text-stone-300">再買一張電影票的價格</span>
                  <span class="font-bold text-amber-700 dark:text-amber-300">{{ formatCh14Currency(ticketPrice) }}</span>
                </div>
                <USlider v-model="ticketPrice" :min="5" :max="20" :step="1" color="warning" @update:model-value="markDone" />
              </div>
            </div>
            <div class="lg:col-span-6 min-w-0">
              <UAlert
                :color="movieResult.shouldBuyAnother ? 'success' : 'error'"
                variant="subtle"
                icon="i-lucide-ticket-check"
                :title="movieResult.shouldBuyAnother ? '理性決策：再買一張票進場！' : '理性決策：直接回家，不重買'"
                :description="
                  movieResult.shouldBuyAnother
                    ? `弄丟的 $10 已經是拿不回來的沉沒成本，不該納入比較。現在的邊際效益（${formatCh14Currency(movieValue)}）大於邊際機會成本（${formatCh14Currency(ticketPrice)}），重買仍能淨賺 ${formatCh14Currency(movieResult.marginalNetBenefit)} 的滿足感！`
                    : `因為現在重買的票價（${formatCh14Currency(ticketPrice)}）已經超過你看電影的心理價值（${formatCh14Currency(movieValue)}），邊際淨效益為負，應該回家。`
                "
              />
            </div>
          </div>

          <!-- Case 2: Near-Empty Restaurant -->
          <div v-else-if="item.value === 'restaurant'" class="pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div class="lg:col-span-6 space-y-3 min-w-0">
              <div class="space-y-1.5">
                <div class="flex items-center justify-between text-xs sm:text-sm">
                  <span class="font-semibold text-slate-700 dark:text-stone-300">午餐時段總營收（TR）</span>
                  <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ formatCh14Currency(lunchRevenue) }}</span>
                </div>
                <USlider v-model="lunchRevenue" :min="500" :max="3500" :step="100" color="success" @update:model-value="markDone" />
              </div>
              <div class="space-y-1.5">
                <div class="flex items-center justify-between text-xs sm:text-sm">
                  <span class="font-semibold text-slate-700 dark:text-stone-300">午餐食材與時薪（變動成本 VC）</span>
                  <span class="font-bold text-amber-700 dark:text-amber-300">{{ formatCh14Currency(lunchVariableCost) }}</span>
                </div>
                <USlider v-model="lunchVariableCost" :min="500" :max="3000" :step="100" color="warning" @update:model-value="markDone" />
              </div>
              <div class="space-y-1.5">
                <div class="flex items-center justify-between text-xs sm:text-sm">
                  <span class="font-semibold text-slate-700 dark:text-stone-300">店面租金與設備折舊（固定成本 FC · 沉沒）</span>
                  <span class="font-bold text-slate-700 dark:text-stone-300">{{ formatCh14Currency(fixedRent) }}</span>
                </div>
                <USlider v-model="fixedRent" :min="1000" :max="8000" :step="500" color="neutral" @update:model-value="markDone" />
              </div>
            </div>

            <div class="lg:col-span-6 space-y-3 min-w-0">
              <div class="grid grid-cols-2 gap-2.5">
                <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                  <div class="text-xs text-slate-500 dark:text-stone-400">開門營業的損益</div>
                  <div class="text-base font-bold mt-0.5" :class="restaurantResult.profitIfOpen >= restaurantResult.profitIfClosed ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'">
                    {{ formatCh14Currency(restaurantResult.profitIfOpen) }}
                  </div>
                </div>
                <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                  <div class="text-xs text-slate-500 dark:text-stone-400">拉下鐵門歇業的損益</div>
                  <div class="text-base font-bold text-slate-700 dark:text-stone-300 mt-0.5">
                    {{ formatCh14Currency(restaurantResult.profitIfClosed) }}
                  </div>
                </div>
              </div>
              <UAlert
                :color="restaurantResult.shouldOpen ? 'success' : 'error'"
                variant="subtle"
                icon="i-lucide-store"
                :title="restaurantResult.shouldOpen ? '結論：午餐時段應該照常開門！' : '結論：午餐時段應該暫時拉下鐵門！'"
                :description="
                  restaurantResult.shouldOpen
                    ? `試著拖曳「固定租金」滑桿：無論房租是 $1,000 還是 $8,000，只要午餐營收大於變動成本（多賺 ${formatCh14Currency(restaurantResult.contributionMargin)} 補貼租金），開門就比關門划算。`
                    : `午餐營收連食材與工讀生薪水都付不出來，開門會比關門多虧 ${formatCh14Currency(Math.abs(restaurantResult.contributionMargin))}，應暫時歇業。`
                "
              />
            </div>
          </div>

          <!-- Case 3: Off-Season Miniature Golf -->
          <div v-else class="pt-4 space-y-3">
            <div class="flex flex-wrap gap-2">
              <UButton
                v-for="s in golfSeasons"
                :key="s.id"
                size="xs"
                :color="selectedSeasonId === s.id ? 'primary' : 'neutral'"
                :variant="selectedSeasonId === s.id ? 'solid' : 'soft'"
                @click="selectedSeasonId = s.id; markDone()"
              >
                {{ s.name }}
              </UButton>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                <div class="text-xs text-slate-500 dark:text-stone-400">本季營收 TR</div>
                <div class="text-base font-bold text-slate-900 dark:text-stone-100 mt-0.5">{{ formatCh14Currency(selectedSeason.revenue) }}</div>
              </div>
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                <div class="text-xs text-slate-500 dark:text-stone-400">本季變動成本 VC（球道維護、員工）</div>
                <div class="text-base font-bold text-amber-700 dark:text-amber-300 mt-0.5">{{ formatCh14Currency(selectedSeason.vc) }}</div>
              </div>
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                <div class="text-xs text-slate-500 dark:text-stone-400">固定成本 FC（土地與球場貸款）</div>
                <div class="text-base font-bold text-slate-600 dark:text-stone-400 mt-0.5">{{ formatCh14Currency(selectedSeason.fc) }}</div>
              </div>
            </div>
            <UAlert
              :color="golfDecision.shouldOpen ? 'success' : 'error'"
              variant="subtle"
              icon="i-lucide-calendar-check"
              :title="`${selectedSeason.name}：${golfDecision.shouldOpen ? '應該開門營業' : '應該季節性歇業'}`"
              :description="
                golfDecision.shouldOpen
                  ? `本季營收 (${formatCh14Currency(selectedSeason.revenue)}) 超過變動成本 (${formatCh14Currency(selectedSeason.vc)})，營業損益為 ${formatCh14Currency(golfDecision.profitIfOpen)}，優於關門虧損 ${formatCh14Currency(golfDecision.profitIfClosed)}。`
                  : `本季營收 (${formatCh14Currency(selectedSeason.revenue)}) 連變動成本 (${formatCh14Currency(selectedSeason.vc)}) 都無法覆蓋，營業會虧損 ${formatCh14Currency(golfDecision.profitIfOpen)}，不如暫時歇業只承受固定成本 ${formatCh14Currency(golfDecision.profitIfClosed)}。`
              "
            />
          </div>
        </template>
      </UTabs>
    </div>
  </section>
</template>
