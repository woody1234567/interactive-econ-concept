<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  simulateCompoundSavingTax,
  simulateNationalSavingEffect
} from '~/utils/ch36Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const principal = ref<number>(1000)
const years = ref<number>(45)
const preTaxReturnPct = ref<number>(10)
const personalTaxRatePct = ref<number>(40)
const enableDoubleTax = ref<boolean>(false)

// National Saving Tug-of-War
const substitutionEffect = ref<number>(70)
const incomeEffect = ref<number>(45)
const taxRevenueLoss = ref<number>(40)

const compound = computed(() =>
  simulateCompoundSavingTax({
    principal: principal.value,
    years: years.value,
    preTaxReturnPct: preTaxReturnPct.value,
    personalTaxRatePct: personalTaxRatePct.value,
    corporateTaxRatePct: enableDoubleTax.value ? 25 : 0
  })
)

const nationalSaving = computed(() =>
  simulateNationalSavingEffect({
    substitutionEffect: substitutionEffect.value,
    incomeEffect: incomeEffect.value,
    taxRevenueLoss: taxRevenueLoss.value
  })
)

function formatCurrency(val: number): string {
  return '$' + Math.round(val).toLocaleString('en-US')
}

function toggleDoubleTax() {
  enableDoubleTax.value = !enableDoubleTax.value
  emit('complete')
}

function resetDefaults() {
  principal.value = 1000
  years.value = 45
  preTaxReturnPct.value = 10
  personalTaxRatePct.value = 40
  enableDoubleTax.value = false
  substitutionEffect.value = 70
  incomeEffect.value = 45
  taxRevenueLoss.value = 40
}

// SVG Compound Growth Chart (viewBox 0 0 420 220)
const W = 420
const H = 220
const padL = 58
const padR = 20
const padT = 18
const padB = 30
const plotW = W - padL - padR
const plotH = H - padT - padB

const maxVal = computed(() => Math.max(10000, compound.value.taxFreeFinal * 1.08))

function xYr(yr: number): number {
  return padL + (yr / years.value) * plotW
}

function yAmt(amt: number): number {
  return padT + ((maxVal.value - amt) / maxVal.value) * plotH
}

const taxFreePath = computed(() =>
  compound.value.series
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xYr(pt.year).toFixed(1)} ${yAmt(pt.taxFreeValue).toFixed(1)}`)
    .join(' ')
)

const taxedPath = computed(() =>
  compound.value.series
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xYr(pt.year).toFixed(1)} ${yAmt(pt.taxedValue).toFixed(1)}`)
    .join(' ')
)
</script>

<template>
  <section
    id="sec-saving-tax"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="success" variant="subtle" size="sm">辯論六 · 儲蓄與稅制改革</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Tax Reform to Encourage Saving</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          應該改革稅制（例如改課消費稅）來鼓勵儲蓄嗎？
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="resetDefaults"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 25 歲存下 $1,000，45 年後竟然被稅金吃掉八成複利？
      </div>
      一國的長期生活水準取決於儲蓄與資本累積。想像一位 25 歲的上班族存下 $1,000 購買年息 10% 的債券準備 70 歲退休：若完全免稅（或採<strong>消費稅</strong>、免稅退休帳戶 IRA），45 年後這筆錢將複利滾成 <strong>$72,900</strong>；但若利息每年得繳 40% 所得稅，稅後報酬只剩 6%，45 年後竟然縮水成 <strong>$13,800</strong>！支持稅改者呼籲減少對儲蓄的懲罰；但反對者質疑：有餘力儲蓄的多半是高所得族群，給儲蓄減稅會讓稅負更不公平，甚至可能因赤字擴大而拉低總國民儲蓄。
    </div>

    <!-- Part A: 45-Year Compound Tax Simulator -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
              <span class="font-semibold text-stone-800 dark:text-stone-200">稅前投資年報酬率</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ preTaxReturnPct }}%</span>
            </div>
            <USlider v-model="preTaxReturnPct" :min="4" :max="12" :step="1" color="success" @update:model-value="emit('complete')" />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
              <span class="font-semibold text-stone-800 dark:text-stone-200">個人資本利息邊際稅率</span>
              <span class="font-bold text-rose-700 dark:text-rose-300">{{ personalTaxRatePct }}%</span>
            </div>
            <USlider v-model="personalTaxRatePct" :min="0" :max="50" :step="5" color="error" @update:model-value="emit('complete')" />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
              <span class="font-semibold text-stone-800 dark:text-stone-200">複利累積年期</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ years }} 年（25 歲 → {{ 25 + years }} 歲）</span>
            </div>
            <USlider v-model="years" :min="15" :max="45" :step="5" color="primary" @update:model-value="emit('complete')" />
          </div>

          <div class="pt-1 flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-semibold text-stone-700 dark:text-stone-300">模擬股票「企業＋個人雙重課稅」</span>
            <UButton
              size="xs"
              :color="enableDoubleTax ? 'error' : 'neutral'"
              :variant="enableDoubleTax ? 'solid' : 'soft'"
              @click="toggleDoubleTax"
            >
              {{ enableDoubleTax ? '已開啟（外加 25% 企業稅）' : '未開啟（單層課稅）' }}
            </UButton>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-3">
            <div class="text-xs text-stone-600 dark:text-stone-400">免稅／消費稅最終金額</div>
            <div class="text-lg font-bold text-emerald-800 dark:text-emerald-300 mt-0.5">
              {{ formatCurrency(compound.taxFreeFinal) }}
            </div>
            <div class="text-xs text-stone-500 dark:text-stone-400">年化報酬 {{ preTaxReturnPct }}%</div>
          </div>
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-3">
            <div class="text-xs text-stone-600 dark:text-stone-400">現行所得稅後金額</div>
            <div class="text-lg font-bold text-rose-700 dark:text-rose-300 mt-0.5">
              {{ formatCurrency(compound.taxedFinal) }}
            </div>
            <div class="text-xs text-stone-500 dark:text-stone-400">
              稅後報酬 {{ compound.afterTaxReturnPct }}%（縮水 {{ compound.wealthLostPct }}%）
            </div>
          </div>
        </div>
      </div>

      <!-- SVG Chart -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="text-xs font-semibold text-stone-700 dark:text-stone-300">$1,000 儲蓄複利成長曲線對照</span>
          <div class="flex flex-wrap items-center gap-3 text-xs">
            <span class="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300 font-medium">
              <span class="w-4 h-0.5 bg-emerald-600" />
              消費稅 / 免稅帳戶
            </span>
            <span class="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-300 font-medium">
              <span class="w-4 h-0.5 bg-rose-600" />
              所得稅後（有效稅率 {{ compound.effectiveTaxRatePct }}%）
            </span>
          </div>
        </div>

        <svg
          :viewBox="`0 0 ${W} ${H}`"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="儲蓄複利受資本所得稅侵蝕對照圖"
        >
          <!-- Y Gridlines -->
          <g v-for="frac in [0, 0.25, 0.5, 0.75, 1]" :key="frac">
            <line
              :x1="padL"
              :y1="yAmt(maxVal * frac)"
              :x2="W - padR"
              :y2="yAmt(maxVal * frac)"
              stroke="var(--econ-svg-grid)"
              stroke-width="1"
            />
            <text
              :x="padL - 6"
              :y="yAmt(maxVal * frac) + 4"
              text-anchor="end"
              font-size="11"
              fill="var(--econ-svg-muted)"
            >
              ${{ Math.round((maxVal * frac) / 1000) }}k
            </text>
          </g>

          <!-- X ticks -->
          <g v-for="step in [0, 0.33, 0.66, 1]" :key="step">
            <text
              :x="xYr(Math.round(years * step))"
              :y="H - 10"
              text-anchor="middle"
              font-size="11"
              fill="var(--econ-svg-muted)"
            >
              第{{ Math.round(years * step) }}年
            </text>
          </g>

          <!-- Curves -->
          <path :d="taxFreePath" fill="none" stroke="#059669" stroke-width="2.8" />
          <path :d="taxedPath" fill="none" stroke="#e11d48" stroke-width="2.8" />

          <!-- End Markers -->
          <circle :cx="xYr(years)" :cy="yAmt(compound.taxFreeFinal)" r="4.5" fill="#059669" />
          <circle :cx="xYr(years)" :cy="yAmt(compound.taxedFinal)" r="4.5" fill="#e11d48" />
        </svg>

        <p class="mt-2 text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
          除了資本所得稅、企業股利雙重課稅與最高達 40% 的遺產稅，社會上還有許多隱性「儲蓄懲罰」：例如採<strong>資產審查（Means-tested）</strong>的社會福利與大學獎助學金，會減少那些過去勤儉儲蓄家庭可獲得的補助。
        </p>
      </div>
    </div>

    <!-- Part B: National Saving Tug-of-War -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div class="text-sm font-bold text-stone-900 dark:text-stone-100">
          反方檢驗：給儲蓄減稅，國民總儲蓄一定會增加嗎？
        </div>
        <UBadge :color="nationalSaving.backfired ? 'error' : 'success'" variant="subtle" size="xs">
          S_national = S_private + S_public
        </UBadge>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div class="lg:col-span-7 min-w-0 space-y-3">
          <div>
            <div class="flex justify-between text-xs sm:text-sm mb-1">
              <span class="text-stone-700 dark:text-stone-300">替代效果（報酬率上升 → 更想儲蓄）</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">+${{ substitutionEffect }}B</span>
            </div>
            <USlider v-model="substitutionEffect" :min="0" :max="120" :step="5" color="success" @update:model-value="emit('complete')" />
          </div>

          <div>
            <div class="flex justify-between text-xs sm:text-sm mb-1">
              <span class="text-stone-700 dark:text-stone-300">所得效果（較少儲蓄就能達退休目標 → 減少儲蓄）</span>
              <span class="font-bold text-amber-700 dark:text-amber-300">-${{ incomeEffect }}B</span>
            </div>
            <USlider v-model="incomeEffect" :min="0" :max="100" :step="5" color="secondary" @update:model-value="emit('complete')" />
          </div>

          <div>
            <div class="flex justify-between text-xs sm:text-sm mb-1">
              <span class="text-stone-700 dark:text-stone-300">政府減稅導致的稅收損失（公共儲蓄下降）</span>
              <span class="font-bold text-rose-700 dark:text-rose-300">-${{ taxRevenueLoss }}B</span>
            </div>
            <USlider v-model="taxRevenueLoss" :min="0" :max="100" :step="5" color="error" @update:model-value="emit('complete')" />
          </div>
        </div>

        <div class="lg:col-span-5 min-w-0 space-y-3">
          <div class="grid grid-cols-2 gap-2.5">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
              <div class="text-xs text-stone-500 dark:text-stone-400">私人儲蓄淨變化</div>
              <div class="text-base font-bold text-stone-800 dark:text-stone-200 mt-0.5">
                {{ nationalSaving.privateSavingChange >= 0 ? '+' : '' }}${{ nationalSaving.privateSavingChange }}B
              </div>
            </div>
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
              <div class="text-xs text-stone-500 dark:text-stone-400">公共儲蓄變化</div>
              <div class="text-base font-bold text-rose-700 dark:text-rose-300 mt-0.5">
                ${{ nationalSaving.publicSavingChange }}B
              </div>
            </div>
          </div>

          <UAlert
            :color="nationalSaving.backfired ? 'error' : 'success'"
            variant="soft"
            :title="`國民總儲蓄淨變化：${nationalSaving.nationalSavingChange >= 0 ? '+' : ''}$${nationalSaving.nationalSavingChange}B`"
            :description="
              nationalSaving.backfired
                ? '反效果！私人儲蓄的增幅抵不上政府減稅造成的赤字擴大（公共儲蓄減少）。反對者因此建議：與其給富人儲蓄減稅，不如直接縮減預算赤字來提高公共儲蓄！'
                : '私人儲蓄的替代效果夠強，成功超越所得效果與稅收損失，使整體國民儲蓄淨增加。'
            "
          />
        </div>
      </div>
    </div>
  </section>
</template>
