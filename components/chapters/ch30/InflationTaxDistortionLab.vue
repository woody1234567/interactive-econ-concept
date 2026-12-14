<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  calcInterestTaxDistortion,
  calcCapitalGainsTaxDistortion
} from '~/utils/ch30Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Interest income tax distortion controls
const realRatePct = ref(4)
const taxRatePct = ref(25)
const inflationEconB = ref(8)
const isIndexed = ref(false)

const econA = computed(() =>
  calcInterestTaxDistortion(realRatePct.value, 0, taxRatePct.value, isIndexed.value)
)
const econB = computed(() =>
  calcInterestTaxDistortion(realRatePct.value, inflationEconB.value, taxRatePct.value, isIndexed.value)
)

// Capital gains tax controls (Apple stock $10 -> $50, 2x price level)
const buyPrice = ref(10)
const sellPrice = ref(50)
const priceMult = ref(2.0)

const capGain = computed(() =>
  calcCapitalGainsTaxDistortion(buyPrice.value, sellPrice.value, priceMult.value, taxRatePct.value, isIndexed.value)
)

function reset() {
  realRatePct.value = 4
  taxRatePct.value = 25
  inflationEconB.value = 8
  isIndexed.value = false
  buyPrice.value = 10
  sellPrice.value = 50
  priceMult.value = 2.0
}
</script>

<template>
  <section
    id="sec-tax-distortions"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="error" variant="subtle" size="sm">通膨代價（中） · 稅制扭曲</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Inflation-Induced Tax Distortions</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          通膨如何悄悄加重儲蓄與投資的實質稅負？
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="reset"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 稅法只認名目金額，不扣通膨水分
      </div>
      多數國家的稅法是以「名目美元」課徵利息所得稅與資本利得稅。這代表當通膨推升名目利率或股價時，即使其中一大塊只是用來彌補購買力縮水、並非真正的獲利，政府依然會照樣抽稅！結果就是通膨越高，儲蓄的<strong>稅後實質報酬率</strong>越低，進而抑制儲蓄、投資與長期經濟成長。
    </div>

    <!-- Shared Controls + Indexation Toggle -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200">
          調整稅率與通膨參數，並測試「稅制指數化（Indexation）」改革效果
        </div>
        <UButton
          size="xs"
          :color="isIndexed ? 'success' : 'neutral'"
          :variant="isIndexed ? 'solid' : 'outline'"
          :icon="isIndexed ? 'i-lucide-shield-check' : 'i-lucide-shield-off'"
          @click="isIndexed = !isIndexed; emit('complete')"
        >
          {{ isIndexed ? '稅制已指數化（僅課實質所得）' : '現行未指數化稅制（課名目所得）' }}
        </UButton>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="space-y-1.5">
          <div class="flex justify-between text-xs">
            <span class="text-stone-700 dark:text-stone-300 font-medium">稅前實質利率</span>
            <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ realRatePct }}%</span>
          </div>
          <USlider v-model="realRatePct" :min="2" :max="8" :step="1" color="success" @update:model-value="emit('complete')" />
        </div>
        <div class="space-y-1.5">
          <div class="flex justify-between text-xs">
            <span class="text-stone-700 dark:text-stone-300 font-medium">所得稅率</span>
            <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ taxRatePct }}%</span>
          </div>
          <USlider v-model="taxRatePct" :min="10" :max="50" :step="5" color="primary" @update:model-value="emit('complete')" />
        </div>
        <div class="space-y-1.5">
          <div class="flex justify-between text-xs">
            <span class="text-stone-700 dark:text-stone-300 font-medium">經濟體 B 的通膨率</span>
            <span class="font-bold text-rose-700 dark:text-rose-300">{{ inflationEconB }}%</span>
          </div>
          <USlider v-model="inflationEconB" :min="0" :max="14" :step="1" color="error" @update:model-value="emit('complete')" />
        </div>
      </div>
    </div>

    <!-- Two-column comparison: Interest Income Table & Capital Gains Calculator -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Part A: Interest Income Tax Table -->
      <div class="lg:col-span-7 min-w-0 space-y-3">
        <h3 class="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
          實驗一：利息所得稅雙經濟體對照
        </h3>
        <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
          <table class="w-full text-xs sm:text-sm text-left border-collapse">
            <thead>
              <tr class="bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                <th class="py-2.5 px-3 font-semibold">項目</th>
                <th class="py-2.5 px-3 font-semibold text-right">經濟體 A（零通膨）</th>
                <th class="py-2.5 px-3 font-semibold text-right">經濟體 B（通膨 {{ inflationEconB }}%）</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-stone-200 dark:divide-stone-800">
              <tr>
                <td class="py-2 px-3 text-stone-700 dark:text-stone-300">稅前實質利率</td>
                <td class="py-2 px-3 text-right font-medium">{{ econA.realRatePct.toFixed(1) }}%</td>
                <td class="py-2 px-3 text-right font-medium">{{ econB.realRatePct.toFixed(1) }}%</td>
              </tr>
              <tr>
                <td class="py-2 px-3 text-stone-700 dark:text-stone-300">通貨膨脹率</td>
                <td class="py-2 px-3 text-right">0.0%</td>
                <td class="py-2 px-3 text-right text-rose-700 dark:text-rose-300 font-medium">{{ econB.inflationPct.toFixed(1) }}%</td>
              </tr>
              <tr>
                <td class="py-2 px-3 text-stone-700 dark:text-stone-300">名目利率（費雪效果）</td>
                <td class="py-2 px-3 text-right">{{ econA.nominalRatePct.toFixed(1) }}%</td>
                <td class="py-2 px-3 text-right font-semibold">{{ econB.nominalRatePct.toFixed(1) }}%</td>
              </tr>
              <tr>
                <td class="py-2 px-3 text-stone-700 dark:text-stone-300">政府課徵稅額（{{ taxRatePct }}%）</td>
                <td class="py-2 px-3 text-right text-stone-600 dark:text-stone-400">-{{ econA.taxPaidPct.toFixed(2) }}%</td>
                <td class="py-2 px-3 text-right text-rose-700 dark:text-rose-300 font-semibold">-{{ econB.taxPaidPct.toFixed(2) }}%</td>
              </tr>
              <tr>
                <td class="py-2 px-3 text-stone-700 dark:text-stone-300">稅後名目利率</td>
                <td class="py-2 px-3 text-right">{{ econA.afterTaxNominalPct.toFixed(2) }}%</td>
                <td class="py-2 px-3 text-right">{{ econB.afterTaxNominalPct.toFixed(2) }}%</td>
              </tr>
              <tr class="bg-amber-50/70 dark:bg-amber-950/35 font-bold">
                <td class="py-2.5 px-3 text-stone-900 dark:text-stone-100">稅後實質利率</td>
                <td class="py-2.5 px-3 text-right text-emerald-700 dark:text-emerald-300">{{ econA.afterTaxRealPct.toFixed(2) }}%</td>
                <td
                  class="py-2.5 px-3 text-right"
                  :class="econB.afterTaxRealPct < econA.afterTaxRealPct ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'"
                >
                  {{ econB.afterTaxRealPct.toFixed(2) }}%
                </td>
              </tr>
              <tr class="bg-stone-50/70 dark:bg-stone-800/60">
                <td class="py-2 px-3 text-xs text-stone-600 dark:text-stone-400">對實質利息的有效稅率</td>
                <td class="py-2 px-3 text-right text-xs font-semibold text-stone-700 dark:text-stone-300">
                  {{ econA.effectiveTaxRateOnRealPct.toFixed(0) }}%
                </td>
                <td class="py-2 px-3 text-right text-xs font-bold text-rose-700 dark:text-rose-300">
                  {{ econB.effectiveTaxRateOnRealPct.toFixed(0) }}%
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Part B: Capital Gains Tax Calculator -->
      <div class="lg:col-span-5 min-w-0 space-y-3">
        <h3 class="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
          實驗二：股票資本利得稅扭曲
        </h3>
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3">
          <p class="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
            假設你以 ${{ buyPrice }} 買進股票，多年後以 ${{ sellPrice }} 賣出，期間整體物價上漲為原本的 {{ priceMult.toFixed(1) }} 倍：
          </p>
          <div class="space-y-2">
            <div class="flex justify-between text-xs">
              <span class="text-stone-700 dark:text-stone-300">持股期間物價倍數</span>
              <span class="font-bold text-amber-800 dark:text-amber-300">{{ priceMult.toFixed(1) }}×</span>
            </div>
            <USlider v-model="priceMult" :min="1" :max="4" :step="0.5" color="secondary" @update:model-value="emit('complete')" />
          </div>

          <div class="space-y-1.5 text-xs sm:text-sm bg-white dark:bg-stone-900 rounded-lg border border-stone-200 dark:border-stone-800 p-3">
            <div class="flex justify-between">
              <span class="text-stone-600 dark:text-stone-400">帳面名目利得（賣價 − 買價）</span>
              <strong>${{ capGain.nominalGain.toFixed(1) }}</strong>
            </div>
            <div class="flex justify-between">
              <span class="text-stone-600 dark:text-stone-400">通膨校正後的真實成本</span>
              <span>${{ capGain.inflationAdjustedCost.toFixed(1) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-stone-600 dark:text-stone-400">真實購買力獲利（實質利得）</span>
              <strong class="text-emerald-700 dark:text-emerald-300">${{ capGain.realGain.toFixed(1) }}</strong>
            </div>
            <div class="flex justify-between pt-2 border-t border-stone-200 dark:border-stone-800">
              <span class="text-stone-700 dark:text-stone-300">課稅基準 × {{ taxRatePct }}% 稅額</span>
              <strong class="text-rose-700 dark:text-rose-300">-${{ capGain.taxOwed.toFixed(2) }}</strong>
            </div>
            <div class="flex justify-between font-bold text-indigo-900 dark:text-indigo-200">
              <span>稅後實質淨獲利</span>
              <span>${{ capGain.afterTaxRealGain.toFixed(2) }}</span>
            </div>
          </div>
          <p class="text-xs text-stone-500 dark:text-stone-400">
            切換上方「稅制指數化」按鈕，看看扣除通膨水分後，投資人能少繳多少冤枉稅！
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
