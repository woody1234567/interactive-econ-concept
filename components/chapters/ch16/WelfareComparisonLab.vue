<script setup lang="ts">
import {
  CH16_DEFAULT_FIRM_PARAMS,
  calcATC,
  calcDemandPrice,
  calcMarginalCost,
  calcMarginalRevenue,
  evaluateEntryExternality,
  ch16Round2 as round2,
  sampleATCCurve,
  solveFirmEquilibrium
} from '~/utils/ch16Economy'

const emit = defineEmits<{ (e: 'complete'): void }>()

const highlightMode = ref<'excess-markup' | 'welfare' | 'regulation'>('excess-markup')
const varietyWeight = ref(65)
const stealingWeight = ref(40)

// Long-run equilibrium at N = 5
const lr = solveFirmEquilibrium(
  5,
  CH16_DEFAULT_FIRM_PARAMS.marketDemandScale,
  CH16_DEFAULT_FIRM_PARAMS.fixedCost
)
const F = CH16_DEFAULT_FIRM_PARAMS.fixedCost
const A = CH16_DEFAULT_FIRM_PARAMS.marketDemandScale

const externalityResult = computed(() =>
  evaluateEntryExternality(varietyWeight.value, stealingWeight.value)
)

// SVG helpers for side-by-side comparison panels (viewBox 0 0 320 230 each)
const padL = 38
const padR = 16
const padT = 18
const padB = 38
const plotW = 320 - padL - padR
const plotH = 230 - padT - padB
const maxQ = 11
const maxP = 26

function xOf(q: number): number {
  return padL + (Math.min(maxQ, Math.max(0, q)) / maxQ) * plotW
}

function yOf(p: number): number {
  return padT + (1 - Math.min(maxP, Math.max(0, p)) / maxP) * plotH
}

const atcPath = computed(() =>
  sampleATCCurve(2.2, 10.6, F, 50)
    .filter((pt) => pt.p <= maxP)
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xOf(pt.q).toFixed(1)} ${yOf(pt.p).toFixed(1)}`)
    .join(' ')
)

const mcPath = computed(() => {
  const qEnd = Math.min(maxQ, maxP / 2)
  return `M ${xOf(0).toFixed(1)} ${yOf(0).toFixed(1)} L ${xOf(qEnd).toFixed(1)} ${yOf(calcMarginalCost(qEnd)).toFixed(1)}`
})

const mcDemandPath = computed(() => {
  return `M ${xOf(0).toFixed(1)} ${yOf(calcDemandPrice(0, A, 5)).toFixed(1)} L ${xOf(10.5).toFixed(1)} ${yOf(calcDemandPrice(10.5, A, 5)).toFixed(1)}`
})

const mcMRPath = computed(() => {
  return `M ${xOf(0).toFixed(1)} ${yOf(calcMarginalRevenue(0, A, 5)).toFixed(1)} L ${xOf(10).toFixed(1)} ${yOf(0).toFixed(1)}`
})

// Consumer surplus triangle & DWL triangle polygons for MC panel
const csPolygon = computed(() => {
  return [
    `${xOf(0).toFixed(1)},${yOf(lr.demandIntercept).toFixed(1)}`,
    `${xOf(lr.profitMaxQ).toFixed(1)},${yOf(lr.price).toFixed(1)}`,
    `${xOf(0).toFixed(1)},${yOf(lr.price).toFixed(1)}`
  ].join(' ')
})

const dwlPolygon = computed(() => {
  return [
    `${xOf(lr.profitMaxQ).toFixed(1)},${yOf(lr.price).toFixed(1)}`,
    `${xOf(lr.sociallyEfficientQ).toFixed(1)},${yOf(lr.sociallyEfficientPrice).toFixed(1)}`,
    `${xOf(lr.profitMaxQ).toFixed(1)},${yOf(lr.marginalCost).toFixed(1)}`
  ].join(' ')
})

const regAtcAtSoc = calcATC(lr.sociallyEfficientQ, F)

function setMode(mode: 'excess-markup' | 'welfare' | 'regulation') {
  highlightMode.value = mode
  emit('complete')
}

function resetExternality() {
  varietyWeight.value = 65
  stealingWeight.value = 40
  highlightMode.value = 'excess-markup'
}
</script>

<template>
  <section
    id="sec-welfare-comparison"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="secondary" variant="subtle" size="sm">效率對照 · 福利與政策</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">超額產能與進入外部性</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          獨占性競爭 vs. 完全競爭：超額產能、價格加價與社會福利
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetExternality"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-Contained Background Story -->
    <div
      class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300"
    >
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 為什麼餐廳老闆愛寄生日優惠券，小麥農夫卻不會？
      </div>
      經濟學界流傳一句幽默名言：「獨占性競爭市場，就是賣家會寄聖誕卡給顧客的市場。」試著問兩位老闆同一個問題：<em>「如果現在多一位顧客走進門，願意照原價買一份產品，你開心嗎？」</em>
      完全競爭的小麥農夫會聳聳肩，因為售價剛好等於邊際成本（<strong class="text-slate-900 dark:text-stone-100">P = MC</strong>），多賣一單位的額外利潤是零；但咖啡館與餐廳老闆一定滿心歡喜，因為在獨占性競爭下，即使長期總利潤為零，售價仍然高於邊際成本（<strong class="text-indigo-700 dark:text-indigo-300">P &gt; MC</strong>），多賣一杯就多賺一份邊際貢獻！
    </div>

    <!-- Mode Switcher Buttons -->
    <div class="flex flex-wrap gap-2">
      <UButton
        size="xs"
        :color="highlightMode === 'excess-markup' ? 'primary' : 'neutral'"
        :variant="highlightMode === 'excess-markup' ? 'solid' : 'outline'"
        @click="setMode('excess-markup')"
      >
        1. 超額產能與加價
      </UButton>
      <UButton
        size="xs"
        :color="highlightMode === 'welfare' ? 'primary' : 'neutral'"
        :variant="highlightMode === 'welfare' ? 'solid' : 'outline'"
        @click="setMode('welfare')"
      >
        2. 消費者剩餘與無謂損失 (DWL)
      </UButton>
      <UButton
        size="xs"
        :color="highlightMode === 'regulation' ? 'error' : 'neutral'"
        :variant="highlightMode === 'regulation' ? 'solid' : 'outline'"
        @click="setMode('regulation')"
      >
        3. 若政府強制 P = MC 定價會怎樣？
      </UButton>
    </div>

    <!-- Side-by-Side Comparison SVGs -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <!-- Panel A: Monopolistic Competition -->
      <div class="min-w-0 rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs sm:text-sm font-bold text-indigo-800 dark:text-indigo-300">
            (a) 獨占性競爭廠商（長期均衡）
          </span>
          <UBadge color="primary" variant="soft" size="xs">P &gt; MC · 有超額產能</UBadge>
        </div>

        <svg
          viewBox="0 0 320 230"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="獨占性競爭長期均衡：超額產能與價格加價"
        >
          <!-- Shaded areas by mode -->
          <template v-if="highlightMode === 'welfare'">
            <polygon :points="csPolygon" fill="#6366f1" fill-opacity="0.18" />
            <polygon :points="dwlPolygon" fill="#f43f5e" fill-opacity="0.28" />
          </template>
          <template v-if="highlightMode === 'regulation'">
            <rect
              :x="xOf(0)"
              :y="yOf(regAtcAtSoc)"
              :width="xOf(lr.sociallyEfficientQ) - xOf(0)"
              :height="yOf(lr.sociallyEfficientPrice) - yOf(regAtcAtSoc)"
              fill="#f43f5e"
              fill-opacity="0.25"
            />
          </template>

          <!-- Axes -->
          <line :x1="padL" :y1="padT" :x2="padL" :y2="230 - padB" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <line :x1="padL" :y1="230 - padB" :x2="320 - padR" :y2="230 - padB" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <text :x="padL - 4" :y="padT - 5" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-bold">價格</text>
          <text :x="320 - padR" :y="222" text-anchor="end" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-bold">產量 Q</text>

          <!-- Curves -->
          <path :d="atcPath" fill="none" stroke="#d97706" stroke-width="2.2" />
          <path :d="mcPath" fill="none" stroke="#e11d48" stroke-width="2.2" />
          <path :d="mcDemandPath" fill="none" stroke="#4f46e5" stroke-width="2.2" />
          <path :d="mcMRPath" fill="none" stroke="#6366f1" stroke-width="1.6" stroke-dasharray="4 3" />

          <!-- Guides -->
          <line :x1="xOf(lr.profitMaxQ)" :y1="yOf(lr.price)" :x2="xOf(lr.profitMaxQ)" :y2="230 - padB" stroke="#4f46e5" stroke-dasharray="3 3" />
          <line :x1="xOf(lr.efficientScaleQ)" :y1="yOf(lr.minATC)" :x2="xOf(lr.efficientScaleQ)" :y2="230 - padB" stroke="#d97706" stroke-dasharray="3 3" />

          <!-- Excess Capacity & Markup Brackets -->
          <template v-if="highlightMode === 'excess-markup'">
            <!-- Markup bar on Y axis -->
            <line :x1="padL + 4" :y1="yOf(lr.price)" :x2="padL + 4" :y2="yOf(lr.marginalCost)" stroke="#e11d48" stroke-width="4" />
            <text :x="padL + 10" :y="(yOf(lr.price) + yOf(lr.marginalCost)) / 2 + 4" class="fill-rose-700 dark:fill-rose-300 text-[10px] font-bold">
              加價 +${{ round2(lr.markup) }}
            </text>
            <!-- Excess capacity bar on X axis -->
            <line :x1="xOf(lr.profitMaxQ)" :y1="230 - padB + 8" :x2="xOf(lr.efficientScaleQ)" :y2="230 - padB + 8" stroke="#d97706" stroke-width="4" />
            <text :x="(xOf(lr.profitMaxQ) + xOf(lr.efficientScaleQ)) / 2" :y="230 - padB + 22" text-anchor="middle" class="fill-amber-800 dark:fill-amber-300 text-[10px] font-bold">
              超額產能 ({{ round2(lr.excessCapacity) }})
            </text>
          </template>

          <template v-if="highlightMode === 'welfare'">
            <text :x="xOf(1.6)" :y="yOf(16.6)" class="fill-indigo-800 dark:fill-indigo-300 text-[10px] font-bold">CS</text>
            <text :x="xOf(5.8)" :y="yOf(12.2)" class="fill-rose-800 dark:fill-rose-300 text-[10px] font-bold">DWL</text>
          </template>

          <template v-if="highlightMode === 'regulation'">
            <line :x1="xOf(lr.sociallyEfficientQ)" :y1="yOf(regAtcAtSoc)" :x2="xOf(lr.sociallyEfficientQ)" :y2="230 - padB" stroke="#e11d48" stroke-dasharray="3 3" />
            <circle :cx="xOf(lr.sociallyEfficientQ)" :cy="yOf(lr.sociallyEfficientPrice)" r="4" fill="#e11d48" />
            <text :x="xOf(3.2)" :y="yOf(13.6)" text-anchor="middle" class="fill-rose-800 dark:fill-rose-300 text-[10px] font-bold">
              管制虧損 (-${{ round2(Math.abs(lr.regulatedProfitAtMC)) }})
            </text>
          </template>

          <!-- Dots -->
          <circle :cx="xOf(lr.profitMaxQ)" :cy="yOf(lr.price)" r="4.5" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="1.2" />
          <circle :cx="xOf(lr.profitMaxQ)" :cy="yOf(lr.marginalCost)" r="3.8" fill="#e11d48" stroke="var(--econ-svg-point-stroke)" stroke-width="1.2" />
          <circle :cx="xOf(lr.efficientScaleQ)" :cy="yOf(lr.minATC)" r="4" fill="#d97706" stroke="var(--econ-svg-point-stroke)" stroke-width="1.2" />

          <!-- Curve labels -->
          <text :x="xOf(10)" :y="yOf(calcATC(10, F)) - 6" class="fill-amber-700 dark:fill-amber-300 text-[10px] font-bold">ATC</text>
          <text :x="xOf(9.5)" :y="yOf(calcMarginalCost(9.5)) - 5" class="fill-rose-700 dark:fill-rose-300 text-[10px] font-bold">MC</text>
          <text :x="xOf(9.8)" :y="yOf(calcDemandPrice(9.8, A, 5)) - 5" class="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-bold">D</text>
        </svg>

        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          長期產量 <strong class="font-mono">Q* = 5</strong> 落在 ATC 曲線的<strong>下降段</strong>，低於有效率規模
          <strong class="font-mono">{{ round2(lr.efficientScaleQ) }}</strong>；廠商寧願保留超額產能也不降價擴產，且售價
          <strong class="font-mono">$15 &gt; MC $10</strong>。
        </p>
      </div>

      <!-- Panel B: Perfect Competition -->
      <div class="min-w-0 rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300">
            (b) 完全競爭廠商（長期均衡）
          </span>
          <UBadge color="success" variant="soft" size="xs">P = MC = 最低 ATC</UBadge>
        </div>

        <svg
          viewBox="0 0 320 230"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="完全競爭長期均衡：無超額產能且 P 等於 MC"
        >
          <!-- Axes -->
          <line :x1="padL" :y1="padT" :x2="padL" :y2="230 - padB" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <line :x1="padL" :y1="230 - padB" :x2="320 - padR" :y2="230 - padB" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <text :x="padL - 4" :y="padT - 5" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-bold">價格</text>
          <text :x="320 - padR" :y="222" text-anchor="end" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-bold">產量 Q</text>

          <!-- Curves -->
          <path :d="atcPath" fill="none" stroke="#d97706" stroke-width="2.2" />
          <path :d="mcPath" fill="none" stroke="#e11d48" stroke-width="2.2" />
          <!-- Horizontal Demand P = MR = minATC -->
          <line
            :x1="padL"
            :y1="yOf(lr.minATC)"
            :x2="320 - padR"
            :y2="yOf(lr.minATC)"
            stroke="#059669"
            stroke-width="2.4"
          />
          <line
            :x1="xOf(lr.efficientScaleQ)"
            :y1="yOf(lr.minATC)"
            :x2="xOf(lr.efficientScaleQ)"
            :y2="230 - padB"
            stroke="#059669"
            stroke-dasharray="3 3"
          />

          <circle :cx="xOf(lr.efficientScaleQ)" :cy="yOf(lr.minATC)" r="5" fill="#059669" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />

          <text :x="xOf(10)" :y="yOf(calcATC(10, F)) - 6" class="fill-amber-700 dark:fill-amber-300 text-[10px] font-bold">ATC</text>
          <text :x="xOf(9.5)" :y="yOf(calcMarginalCost(9.5)) - 5" class="fill-rose-700 dark:fill-rose-300 text-[10px] font-bold">MC</text>
          <text :x="320 - padR - 4" :y="yOf(lr.minATC) - 6" text-anchor="end" class="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-bold">
            P = MR = D (${{ round2(lr.minATC) }})
          </text>
          <text :x="xOf(lr.efficientScaleQ)" :y="230 - padB + 16" text-anchor="middle" class="fill-emerald-800 dark:fill-emerald-300 text-[10px] font-bold">
            產量 = 有效率規模 ({{ round2(lr.efficientScaleQ) }})
          </text>
        </svg>

        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          完全競爭廠商面對水平需求線，自由進出把每家廠商推到 <strong>ATC 最低點</strong>（有效率規模），且
          <strong class="font-mono">P = MC = ${{ round2(lr.minATC) }}</strong>，沒有超額產能也沒有加價無謂損失。
        </p>
      </div>
    </div>

    <!-- Regulation Dilemma Callout -->
    <UAlert
      v-if="highlightMode === 'regulation'"
      color="error"
      variant="subtle"
      icon="i-lucide-shield-alert"
      title="為什麼政府很難靠「價格管制」消除獨占性競爭的無謂損失？"
      :description="`第一，差異化商品多如牛毛，管制每一家餐廳、出版社與服飾店的行政成本過於龐大。第二，如同自然獨占管制的難題：獨占性競爭廠商在長期本來就只有零利潤（P = ATC），若強迫降價至 P = MC = $${round2(lr.sociallyEfficientPrice)}，價格將低於平均成本，每家廠商立刻虧損 $${round2(Math.abs(lr.regulatedProfitAtMC))}！政府勢必得課徵會扭曲其他市場的稅收來補貼業者，往往得不償失。`"
    />

    <!-- Entry Externalities Interactive Balance + Minority Preference Case -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
        <div>
          <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
            進入外部性天平：市場上的廠商數量會「太多」還是「太少」？
          </h3>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
            新廠商決定是否開店時只看自身利潤，卻會同時對社會造成一正一負兩種外部性：
          </p>
        </div>

        <div class="space-y-3">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
              <span class="font-semibold text-emerald-800 dark:text-emerald-300">
                正向：產品多樣性外部性（Product-Variety Externality）
              </span>
              <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">+{{ varietyWeight }}</span>
            </div>
            <USlider
              v-model="varietyWeight"
              :min="0"
              :max="100"
              :step="5"
              color="success"
              @update:model-value="emit('complete')"
            />
            <p class="text-xs text-slate-500 dark:text-stone-400 mt-0.5">新商品帶來新選擇，讓消費者獲得額外的消費者剩餘。</p>
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
              <span class="font-semibold text-rose-800 dark:text-rose-300">
                負向：搶奪商機外部性（Business-Stealing Externality）
              </span>
              <span class="font-mono font-bold text-rose-700 dark:text-rose-300">-{{ stealingWeight }}</span>
            </div>
            <USlider
              v-model="stealingWeight"
              :min="0"
              :max="100"
              :step="5"
              color="error"
              @update:model-value="emit('complete')"
            />
            <p class="text-xs text-slate-500 dark:text-stone-400 mt-0.5">新競爭者搶走既有店家的顧客，使原業者利潤下滑。</p>
          </div>
        </div>

        <UAlert
          :color="
            externalityResult.verdict === 'too-few'
              ? 'success'
              : externalityResult.verdict === 'too-many'
                ? 'error'
                : 'primary'
          "
          variant="subtle"
          :title="externalityResult.headline"
          :description="externalityResult.detail"
        />
      </div>

      <!-- Real-World Case: Insufficient Variety / Tyranny of the Market -->
      <div class="lg:col-span-5 min-w-0 rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-4 space-y-3">
        <div class="flex items-center gap-2">
          <UIcon name="i-lucide-footprints" class="w-4 h-4 text-amber-700 dark:text-amber-300" />
          <h3 class="text-sm font-bold text-amber-900 dark:text-amber-200">
            真實世界案例：當市場出現「多樣性不足」
          </h3>
        </div>
        <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
          當某產業同時具備<strong>「高固定研發／開台成本」</strong>與<strong>「族群偏好差異」</strong>時，市場往往只願意服務人數龐大的主流群體，這被經濟學家稱為「市場的多數暴力」。
        </p>
        <ul class="text-xs text-slate-700 dark:text-stone-300 space-y-2 list-disc pl-4">
          <li>
            <strong>寬楦運動鞋</strong>：美國原住民族僅佔總人口 1.5%，平均腳型比主流族群寬三個尺碼，因此長年買不到合腳運動鞋，直到品牌出於公益與形象才推出專屬鞋款。
          </li>
          <li>
            <strong>廣播電台與罕見疾病新藥</strong>：大城市人口多，能養活多元族群的電台；但若某罕見疾病研發成本高達 10 億美元而病患人數極少，藥廠就缺乏開發誘因，往往需要政府補貼介入。
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
