<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  calibrateIntertemporalAlpha,
  calibrateLeisureAlpha,
  computeIntertemporalOptimum,
  computeLaborLeisureOptimum,
  generateCesIndifferenceCurve,
  generateLaborSupplyCurve,
  roundCh21
} from '~/utils/ch21Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const appTab = ref('labor')
const appTabs = [
  { label: '應用二：工資與勞動供給', value: 'labor' },
  { label: '應用三：利率與家庭儲蓄', value: 'saving' }
]

// --- App 2: Work-Leisure (Carrie) ---
const laborMode = ref<'upward' | 'backward'>('upward')
const wage = ref(60) // base is $50, range $30-$85

const laborSigma = computed(() => (laborMode.value === 'upward' ? 1.8 : 0.45))
const laborBase = computed(() => computeLaborLeisureOptimum(50, laborSigma.value))
const laborCurr = computed(() => computeLaborLeisureOptimum(wage.value, laborSigma.value))
const laborCurve = computed(() => generateLaborSupplyCurve(laborSigma.value, 25, 85, 5))

// Left SVG (Leisure 0..100, Consumption 0..8500)
const pL = 50
const pR = 16
const pT = 18
const pB = 38
const pW = 320 - pL - pR
const pH = 230 - pT - pB
const lX = (h: number) => pL + (h / 105) * pW
const lY = (c: number) => pT + pH - (Math.min(c, 8500) / 8500) * pH

// Right SVG (Labor Hours 15..65, Wage 20..90)
const lsX = (h: number) => pL + ((Math.max(15, Math.min(65, h)) - 15) / 50) * pW
const lsY = (w: number) => pT + pH - ((w - 20) / 70) * pH

const toPoly = (pts: { x: number; y: number }[], mx: (v: number) => number, my: (v: number) => number) =>
  pts.map((p) => `${roundCh21(mx(p.x), 1)},${roundCh21(my(p.y), 1)}`).join(' ')

const laborIcBase = computed(() => {
  const alpha = calibrateLeisureAlpha(laborSigma.value, 50, 60, 100)
  return toPoly(
    generateCesIndifferenceCurve(laborBase.value.utility, alpha, laborSigma.value, 18, 98, 8400, 50),
    lX,
    lY
  )
})
const laborIcCurr = computed(() => {
  const alpha = calibrateLeisureAlpha(laborSigma.value, 50, 60, 100)
  return toPoly(
    generateCesIndifferenceCurve(laborCurr.value.utility, alpha, laborSigma.value, 18, 98, 8400, 50),
    lX,
    lY
  )
})

const laborSupplyPoly = computed(() =>
  laborCurve.value
    .map((pt) => `${roundCh21(lsX(pt.laborHours), 1)},${roundCh21(lsY(pt.wage), 1)}`)
    .join(' ')
)

// --- App 3: Consumption-Saving (Saul) ---
const savingMode = ref<'raise' | 'lower'>('raise')
const interestRatePct = ref(20) // base 10%, range 5% to 30%

const savingSigma = computed(() => (savingMode.value === 'raise' ? 1.8 : 0.35))
const savingBase = computed(() => computeIntertemporalOptimum(0.1, savingSigma.value, 100000, 0.1))
const savingCurr = computed(() =>
  computeIntertemporalOptimum(interestRatePct.value / 100, savingSigma.value, 100000, 0.1)
)

const sX = (c1: number) => pL + (c1 / 110000) * pW
const sY = (c2: number) => pT + pH - (Math.min(c2, 140000) / 140000) * pH

const savingIcBase = computed(() => {
  const alpha = calibrateIntertemporalAlpha(savingSigma.value, 0.1, 0.5)
  return toPoly(
    generateCesIndifferenceCurve(savingBase.value.utility, alpha, savingSigma.value, 15000, 98000, 138000, 50),
    sX,
    sY
  )
})
const savingIcCurr = computed(() => {
  const alpha = calibrateIntertemporalAlpha(savingSigma.value, 0.1, 0.5)
  return toPoly(
    generateCesIndifferenceCurve(savingCurr.value.utility, alpha, savingSigma.value, 15000, 98000, 138000, 50),
    sX,
    sY
  )
})

const savingDelta = computed(() => savingCurr.value.saving - savingBase.value.saving)
</script>

<template>
  <section
    id="sec-applications"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 space-y-6"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="secondary" variant="subtle" size="sm">跨領域應用 · 時間與跨期選擇</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">破解謎題二與三</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          工資如何影響勞動供給？利率如何影響家庭儲蓄？
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="wage = 60; laborMode = 'upward'; interestRatePct = 20; savingMode = 'raise'; emit('complete')"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 超市之外：時間與人生的預算線
      </div>
      同一套無異曲線與預算線工具，也能直接分析人生最重大的兩項決定：<strong>自由接案軟體設計師凱莉</strong>每週清醒 100 小時，要在「休閒」與「工作賺消費」之間取捨；<strong>規劃退休的上班族索爾</strong>年輕時賺進 $100,000，要在「年輕消費」與「存起來賺利息、年老消費」之間分配。在這兩個場景裡，<strong>所得效果與替代效果的方向剛好相反</strong>，因此加薪可能讓人少加班、升息也可能讓人存更少！
    </div>

    <UTabs v-model="appTab" :items="appTabs" @update:model-value="emit('complete')">
      <template #content="{ item }">
        <!-- TAB 1: WORK-LEISURE -->
        <div v-if="item.value === 'labor'" class="pt-4 space-y-5">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
            <div class="space-y-1.5 flex-1 min-w-0">
              <div class="flex flex-wrap justify-between text-xs sm:text-sm">
                <span class="font-semibold text-slate-800 dark:text-stone-200">凱莉的時薪（基準 = $50/時，每週清醒 100 小時）</span>
                <span class="font-bold text-indigo-700 dark:text-indigo-300">${{ wage }} / 小時</span>
              </div>
              <USlider v-model="wage" :min="30" :max="85" :step="5" color="primary" @update:model-value="emit('complete')" />
            </div>
            <div class="flex flex-wrap gap-2 shrink-0">
              <UButton
                size="xs"
                :color="laborMode === 'upward' ? 'primary' : 'neutral'"
                :variant="laborMode === 'upward' ? 'solid' : 'soft'"
                @click="laborMode = 'upward'; emit('complete')"
              >
                替代效果較強（正斜率）
              </UButton>
              <UButton
                size="xs"
                :color="laborMode === 'backward' ? 'secondary' : 'neutral'"
                :variant="laborMode === 'backward' ? 'solid' : 'soft'"
                @click="laborMode = 'backward'; emit('complete')"
              >
                所得效果較強（後彎曲線）
              </UButton>
            </div>
          </div>

          <!-- Dual Charts -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <!-- Left: Consumption vs Leisure -->
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 min-w-0">
              <div class="text-xs font-bold text-slate-800 dark:text-stone-200 mb-1.5 text-center">（左）凱莉的消費—休閒最適選擇</div>
              <svg viewBox="0 0 320 230" class="w-full h-auto max-w-full select-none" role="img" aria-label="消費與休閒無異曲線圖">
                <!-- Base BC ($50/hr -> max $5000) -->
                <line :x1="lX(0)" :y1="lY(5000)" :x2="lX(100)" :y2="lY(0)" stroke="var(--econ-svg-muted-slate)" stroke-width="1.8" stroke-dasharray="4,3" />
                <!-- New BC -->
                <line :x1="lX(0)" :y1="lY(laborCurr.maxConsumption)" :x2="lX(100)" :y2="lY(0)" stroke="#4f46e5" stroke-width="2.5" />
                <!-- ICs -->
                <polyline :points="laborIcBase" fill="none" stroke="var(--econ-svg-muted-slate)" stroke-width="1.8" />
                <polyline :points="laborIcCurr" fill="none" stroke="#10b981" stroke-width="2.4" />

                <!-- Axes -->
                <line :x1="pL" :y1="pT" :x2="pL" :y2="230 - pB" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
                <line :x1="pL" :y1="230 - pB" :x2="320 - pR" :y2="230 - pB" stroke="var(--econ-svg-axis)" stroke-width="1.6" />

                <!-- Base point (60h, $2000) -->
                <circle :cx="lX(laborBase.leisureHours)" :cy="lY(laborBase.consumption)" r="4.5" fill="var(--econ-svg-muted-slate)" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
                <!-- Active point -->
                <circle :cx="lX(laborCurr.leisureHours)" :cy="lY(laborCurr.consumption)" r="6" fill="#10b981" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />
                <text :x="lX(laborCurr.leisureHours) + 8" :y="lY(laborCurr.consumption) - 6" fill="var(--econ-svg-emerald-text)" font-size="11" font-weight="700">
                  休閒 {{ roundCh21(laborCurr.leisureHours, 1) }}h
                </text>

                <text :x="pL + pW / 2" y="222" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="700">每週休閒時數（小時）</text>
                <text x="13" :y="pT + pH / 2" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="700" :transform="`rotate(-90 13 ${pT + pH / 2})`">每週消費 ($)</text>
              </svg>
            </div>

            <!-- Right: Implied Labor Supply Curve -->
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 min-w-0">
              <div class="text-xs font-bold text-slate-800 dark:text-stone-200 mb-1.5 text-center">
                （右）推導出的勞動供給曲線（{{ laborMode === 'upward' ? '向右上傾斜' : '向左上後彎' }}）
              </div>
              <svg viewBox="0 0 320 230" class="w-full h-auto max-w-full select-none" role="img" aria-label="勞動供給曲線圖">
                <polyline
                  :points="laborSupplyPoly"
                  fill="none"
                  :stroke="laborMode === 'upward' ? '#4f46e5' : '#d97706'"
                  stroke-width="2.8"
                />
                <!-- Axes -->
                <line :x1="pL" :y1="pT" :x2="pL" :y2="230 - pB" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
                <line :x1="pL" :y1="230 - pB" :x2="320 - pR" :y2="230 - pB" stroke="var(--econ-svg-axis)" stroke-width="1.6" />

                <!-- Base point ($50, 40h) -->
                <circle :cx="lsX(40)" :cy="lsY(50)" r="4.5" fill="var(--econ-svg-muted-slate)" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
                <!-- Active point -->
                <line :x1="pL" :y1="lsY(wage)" :x2="lsX(laborCurr.laborHours)" :y2="lsY(wage)" stroke="var(--econ-svg-muted-slate)" stroke-width="1" stroke-dasharray="3,3" />
                <line :x1="lsX(laborCurr.laborHours)" :y1="lsY(wage)" :x2="lsX(laborCurr.laborHours)" :y2="230 - pB" stroke="var(--econ-svg-muted-slate)" stroke-width="1" stroke-dasharray="3,3" />
                <circle
                  :cx="lsX(laborCurr.laborHours)"
                  :cy="lsY(wage)"
                  r="6"
                  :fill="laborMode === 'upward' ? '#4f46e5' : '#d97706'"
                  stroke="var(--econ-svg-point-stroke)"
                  stroke-width="2"
                />
                <text :x="pL - 6" :y="lsY(wage) + 4" text-anchor="end" fill="var(--econ-svg-text)" font-size="11" font-weight="700">${{ wage }}</text>
                <text :x="lsX(laborCurr.laborHours)" :y="230 - pB + 14" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="700">
                  {{ roundCh21(laborCurr.laborHours, 1) }}h
                </text>

                <text :x="pL + pW / 2" y="222" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="700">每週工作時數（勞動供給）</text>
                <text x="13" :y="pT + pH / 2" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="700" :transform="`rotate(-90 13 ${pT + pH / 2})`">時薪 ($)</text>
              </svg>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
              <div class="text-xs text-slate-500 dark:text-stone-400">每週工時（基準 40h）</div>
              <div class="text-base font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">{{ roundCh21(laborCurr.laborHours, 1) }} 小時</div>
            </div>
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
              <div class="text-xs text-slate-500 dark:text-stone-400">每週休閒（基準 60h）</div>
              <div class="text-base font-bold text-amber-700 dark:text-amber-300 mt-0.5">{{ roundCh21(laborCurr.leisureHours, 1) }} 小時</div>
            </div>
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
              <div class="text-xs text-slate-500 dark:text-stone-400">每週消費（基準 $2,000）</div>
              <div class="text-base font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">${{ Math.round(laborCurr.consumption).toLocaleString() }}</div>
            </div>
          </div>

          <!-- Real-World Evidence: Historical Trends, Lottery Winners, Carnegie -->
          <div class="rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 space-y-2">
            <div class="text-xs font-bold text-indigo-900 dark:text-indigo-200">真實世界的強烈所得效果：歷史工時、樂透得主與卡內基猜想</div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
              <div class="bg-white dark:bg-stone-900 rounded-lg border border-indigo-100 dark:border-indigo-900/60 p-2.5">
                <strong class="text-slate-900 dark:text-stone-100">百年工時縮短：</strong>百年前每週工作 6 天是常態，隨實質工資大幅上升，現代普遍改為週休二日——長期勞動供給確實呈「後彎」現象。
              </div>
              <div class="bg-white dark:bg-stone-900 rounded-lg border border-indigo-100 dark:border-indigo-900/60 p-2.5">
                <strong class="text-slate-900 dark:text-stone-100">樂透大獎得主：</strong>中獎讓預算線平行外移（純所得效果、無替代效果）。贏得逾 $50,000 者近 25% 一年內辭職、9% 減工時；贏得逾 $100 萬者近 <strong>40% 停止工作</strong>。
              </div>
              <div class="bg-white dark:bg-stone-900 rounded-lg border border-indigo-100 dark:border-indigo-900/60 p-2.5">
                <strong class="text-slate-900 dark:text-stone-100">卡內基猜想：</strong>繼承逾 $15 萬遺產的單身者，停止工作機率是繼承低於 $2.5 萬者的 <strong>4 倍</strong>；鋼鐵大王卡內基因而選擇將多數財富捐作公益。
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 2: CONSUMPTION-SAVING -->
        <div v-else class="pt-4 space-y-5">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
            <div class="space-y-1.5 flex-1 min-w-0">
              <div class="flex flex-wrap justify-between text-xs sm:text-sm">
                <span class="font-semibold text-slate-800 dark:text-stone-200">調整儲蓄利率（基準 = 10%，年輕所得 $100,000）</span>
                <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ interestRatePct }}%</span>
              </div>
              <USlider v-model="interestRatePct" :min="5" :max="30" :step="1" color="success" @update:model-value="emit('complete')" />
            </div>
            <div class="flex flex-wrap gap-2 shrink-0">
              <UButton
                size="xs"
                :color="savingMode === 'raise' ? 'success' : 'neutral'"
                :variant="savingMode === 'raise' ? 'solid' : 'soft'"
                @click="savingMode = 'raise'; emit('complete')"
              >
                替代效果較強（升息 → 多存錢）
              </UButton>
              <UButton
                size="xs"
                :color="savingMode === 'lower' ? 'secondary' : 'neutral'"
                :variant="savingMode === 'lower' ? 'solid' : 'soft'"
                @click="savingMode = 'lower'; emit('complete')"
              >
                所得效果較強（升息 → 少存錢）
              </UButton>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
            <div class="lg:col-span-5 space-y-3 min-w-0">
              <div class="grid grid-cols-2 gap-3">
                <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                  <div class="text-xs text-slate-500 dark:text-stone-400">年輕時儲蓄（基準 $50,000）</div>
                  <div
                    class="text-base font-bold mt-1"
                    :class="savingDelta >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'"
                  >
                    ${{ Math.round(savingCurr.saving).toLocaleString() }}
                  </div>
                  <div class="text-xs text-slate-500 dark:text-stone-400">
                    {{ savingDelta > 100 ? '儲蓄增加' : savingDelta < -100 ? '儲蓄反而減少！' : '與基準相同' }}
                  </div>
                </div>
                <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                  <div class="text-xs text-slate-500 dark:text-stone-400">年老時消費（基準 $55,000）</div>
                  <div class="text-base font-bold text-indigo-700 dark:text-indigo-300 mt-1">
                    ${{ Math.round(savingCurr.oldConsumption).toLocaleString() }}
                  </div>
                  <div class="text-xs text-slate-500 dark:text-stone-400">含本金與利息收益</div>
                </div>
              </div>

              <UAlert
                :color="savingMode === 'raise' ? 'success' : 'warning'"
                variant="soft"
                icon="i-lucide-landmark"
                :title="savingMode === 'raise' ? '替代效果主導：升息鼓勵多存錢' : '所得效果主導：升息反而讓人現在多花點'"
                :description="
                  savingMode === 'raise'
                    ? '利率上升讓「未來消費」變得更便宜（現在每省 $1 未來換回更多錢），替代效果促使索爾減少當下花費、增加儲蓄。'
                    : '利率上升讓索爾終生財富變厚（跳上更高無異曲線），如果他想把這份好處同時分給年輕與年老兩期，就會在年輕時多消費、反而減少儲蓄！'
                "
              />

              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-3 text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
                <strong>稅制政策爭議：</strong>許多人主張「調降利息與資本所得稅」能提高稅後利率、鼓勵國民儲蓄；但因為所得與替代效果互相抵銷，經濟學界至今對減稅能否顯著提高儲蓄仍無共識。
              </div>
            </div>

            <div class="lg:col-span-7 min-w-0">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
                <svg viewBox="0 0 320 230" class="w-full h-auto max-w-full select-none" role="img" aria-label="跨期消費與儲蓄預算線圖">
                  <!-- Base BC (r=10% -> max old 110,000) -->
                  <line :x1="sX(0)" :y1="sY(110000)" :x2="sX(100000)" :y2="sY(0)" stroke="var(--econ-svg-muted-slate)" stroke-width="1.8" stroke-dasharray="4,3" />
                  <!-- New BC -->
                  <line :x1="sX(0)" :y1="sY(savingCurr.maxOldConsumption)" :x2="sX(100000)" :y2="sY(0)" stroke="#10b981" stroke-width="2.5" />
                  <!-- ICs -->
                  <polyline :points="savingIcBase" fill="none" stroke="var(--econ-svg-muted-slate)" stroke-width="1.8" />
                  <polyline :points="savingIcCurr" fill="none" stroke="#4f46e5" stroke-width="2.4" />

                  <!-- Axes -->
                  <line :x1="pL" :y1="pT" :x2="pL" :y2="230 - pB" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
                  <line :x1="pL" :y1="230 - pB" :x2="320 - pR" :y2="230 - pB" stroke="var(--econ-svg-axis)" stroke-width="1.6" />

                  <!-- Base optimum ($50k, $55k) -->
                  <circle :cx="sX(50000)" :cy="sY(55000)" r="4.5" fill="var(--econ-svg-muted-slate)" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
                  <!-- Active optimum -->
                  <circle :cx="sX(savingCurr.youngConsumption)" :cy="sY(savingCurr.oldConsumption)" r="6" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />
                  <text :x="sX(savingCurr.youngConsumption) + 8" :y="sY(savingCurr.oldConsumption) - 6" fill="var(--econ-svg-indigo-text)" font-size="11" font-weight="700">
                    年輕花 ${{ roundCh21(savingCurr.youngConsumption / 1000, 1) }}k
                  </text>

                  <text :x="pL + pW / 2" y="222" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="700">年輕時消費 ($)</text>
                  <text x="13" :y="pT + pH / 2" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="700" :transform="`rotate(-90 13 ${pT + pH / 2})`">年老時消費 ($)</text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </template>
    </UTabs>

    <!-- Conclusion Card: Do people really think this way? -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-800/70 p-4 flex items-start gap-3">
      <UIcon name="i-lucide-lightbulb" class="size-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
      <div class="space-y-1 text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
        <div class="font-bold text-slate-900 dark:text-stone-100">反思結語：人們逛超市時，真的會在腦中畫無異曲線嗎？</div>
        <p>
          當然不會（除了偶爾路過的經濟學家！）。消費者選擇理論並不是要逐字描述人類大腦的計算過程，而是一個<strong>精煉的隱喻與分析模型</strong>：每個人都隱約知道自己受限於荷包與時間，並努力在限制內做出最滿意的取捨。正如諺語所說「布丁好不好吃，吃了才知道」——理論的價值，就在於它能精準預測價格、工資與利率變化如何重塑人類的真實選擇。
        </p>
      </div>
    </div>
  </section>
</template>
