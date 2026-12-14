<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  simulateMalthusVsTech,
  calculateCapitalDilution,
  KREMER_REGIONS
} from '~/utils/ch25Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Part 1: Malthus vs Tech
const malthusPopRate = ref(1.8)
const techProgressRate = ref(1.6)
const malthusSeries = computed(() => simulateMalthusVsTech(malthusPopRate.value, techProgressRate.value, 100, 10))

const mSvgW = 440
const mSvgH = 210
const mPadL = 46
const mPadR = 18
const mPadT = 18
const mPadB = 32
const mPlotW = mSvgW - mPadL - mPadR
const mPlotH = mSvgH - mPadT - mPadB

const maxFoodIdx = computed(() => {
  const peak = Math.max(...malthusSeries.value.map((p) => Math.max(p.malthusFoodPerCapita, p.techFoodPerCapita)), 160)
  return Math.ceil(peak / 40) * 40
})

const mx = (year: number) => mPadL + (year / 100) * mPlotW
const my = (val: number) => mPadT + mPlotH - (val / maxFoodIdx.value) * mPlotH

const malthusLine = computed(() =>
  malthusSeries.value.map((p) => `${mx(p.year).toFixed(1)},${my(p.malthusFoodPerCapita).toFixed(1)}`).join(' ')
)
const techLine = computed(() =>
  malthusSeries.value.map((p) => `${mx(p.year).toFixed(1)},${my(p.techFoodPerCapita).toFixed(1)}`).join(' ')
)
const finalMalthusPoint = computed(() => malthusSeries.value[malthusSeries.value.length - 1])

// Part 2: Capital Dilution
const popGrowthRate = ref(3.0)
const dilution = computed(() => calculateCapitalDilution(popGrowthRate.value, 20, 10000))
const lowPopRef = computed(() => calculateCapitalDilution(1.0, 20, 10000))

const setPopPreset = (rate: number) => {
  popGrowthRate.value = rate
  emit('complete')
}

const resetAll = () => {
  malthusPopRate.value = 1.8
  techProgressRate.value = 1.6
  popGrowthRate.value = 3.0
}
</script>

<template>
  <section id="sec-population" class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="secondary" variant="subtle" size="sm">人口經濟學 · 三種拉扯力量</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">人口成長的三面效應</h2>
      </div>
      <UButton icon="i-lucide-rotate-ccw" variant="soft" color="neutral" size="xs" @click="resetAll">
        重設預設值
      </UButton>
    </div>

    <!-- Background Story -->
    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 人口變多是負擔，還是創新的火種？
      </div>
      人口龐大意味著更多工人可以生產商品，但也意味著更多張嘴要吃飯——所以大國未必比小國富裕。兩百多年前，英國牧師<strong>馬爾薩斯（Thomas Robert Malthus）</strong>曾留下史上最令人毛骨悚然的預言：人口會無限膨脹、糧食永遠跟不上，人類注定永陷貧窮與飢荒。然而現代經濟學家從三個截然不同的角度，重新檢視了人口成長的真實影響。
    </div>

    <!-- Perspective 1: Malthus vs Tech -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
      <div>
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">視角一：拉扯自然資源（馬爾薩斯預言 vs. 科技突破）</h3>
        <p class="text-xs text-slate-600 dark:text-stone-400">
          調整人口成長率與農業技術進步率，對照「固定土地無科技進步（馬爾薩斯線）」與「科技創新抵銷人口壓力（真實歷史線）」。
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div class="lg:col-span-5 bg-white dark:bg-stone-900 rounded-xl border border-stone-200 dark:border-stone-800 p-4 space-y-3 min-w-0">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-semibold text-rose-700 dark:text-rose-300">人口年成長率</span>
              <span class="font-mono font-bold text-slate-900 dark:text-stone-100">{{ malthusPopRate.toFixed(1) }}%</span>
            </div>
            <USlider v-model="malthusPopRate" :min="0.5" :max="3.0" :step="0.1" color="error" @update:model-value="emit('complete')" />
          </div>

          <div class="space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-semibold text-emerald-700 dark:text-emerald-300">農業與生產技術年進步率</span>
              <span class="font-mono font-bold text-slate-900 dark:text-stone-100">{{ techProgressRate.toFixed(1) }}%</span>
            </div>
            <USlider v-model="techProgressRate" :min="0.0" :max="2.5" :step="0.1" color="success" @update:model-value="emit('complete')" />
          </div>

          <div class="grid grid-cols-2 gap-2.5 pt-2 border-t border-stone-200 dark:border-stone-800">
            <div class="rounded-lg bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/70 p-2.5">
              <div class="text-xs text-rose-700 dark:text-rose-300 font-semibold">百年後馬爾薩斯指數</div>
              <div class="text-lg font-extrabold text-rose-900 dark:text-rose-200">{{ finalMalthusPoint.malthusFoodPerCapita }}</div>
              <div class="text-xs text-slate-500 dark:text-stone-400">起點 = 100</div>
            </div>
            <div class="rounded-lg bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 p-2.5">
              <div class="text-xs text-emerald-700 dark:text-emerald-300 font-semibold">百年後含科技指數</div>
              <div class="text-lg font-extrabold text-emerald-900 dark:text-emerald-200">{{ finalMalthusPoint.techFoodPerCapita }}</div>
              <div class="text-xs text-slate-500 dark:text-stone-400">起點 = 100</div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-7 bg-white dark:bg-stone-900 rounded-xl border border-stone-200 dark:border-stone-800 p-3.5 min-w-0">
          <svg :viewBox="`0 0 ${mSvgW} ${mSvgH}`" class="w-full h-auto max-w-full select-none">
            <line :x1="mPadL" :x2="mPadL" :y1="mPadT" :y2="mPadT + mPlotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.2" />
            <line :x1="mPadL" :x2="mSvgW - mPadR" :y1="mPadT + mPlotH" :y2="mPadT + mPlotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.2" />
            <line :x1="mPadL" :x2="mSvgW - mPadR" :y1="my(100)" :y2="my(100)" stroke="var(--econ-svg-grid-slate)" stroke-dasharray="3 3" />
            <text :x="mPadL - 5" :y="my(100) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">100</text>

            <polyline :points="malthusLine" fill="none" stroke="#e11d48" stroke-width="2.5" stroke-dasharray="5 3" />
            <polyline :points="techLine" fill="none" stroke="#059669" stroke-width="2.8" />

            <text :x="mSvgW - mPadR" :y="Math.max(mPadT + 14, my(finalMalthusPoint.techFoodPerCapita) - 8)" text-anchor="end" class="fill-emerald-700 dark:fill-emerald-300 font-bold text-[11px]">
              含科技進步
            </text>
            <text :x="mSvgW - mPadR" :y="Math.min(mPadT + mPlotH - 6, my(finalMalthusPoint.malthusFoodPerCapita) + 14)" text-anchor="end" class="fill-rose-700 dark:fill-rose-300 font-bold text-[11px]">
              馬爾薩斯預測
            </text>
            <text :x="mSvgW - mPadR" :y="mSvgH - 8" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">100 年後</text>
          </svg>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-2">
            馬爾薩斯漏算了人類的創造力：化肥、農藥、機械化耕作與新品種讓過去兩百年世界人口增至六倍的同時，全球人均糧食與生活水準反而大幅躍升。
          </p>
        </div>
      </div>
    </div>

    <!-- Perspective 2: Diluting Capital Stock -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">視角二：稀釋資本存量（Diluting the Capital Stock）</h3>
          <p class="text-xs text-slate-600 dark:text-stone-400">
            當勞動力與學齡兒童人數快速暴增，既有的機器設備（實物資本）與學校資源（人力資本）會被攤薄，壓低每人平均裝備。
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <UButton size="xs" :variant="popGrowthRate === 1.0 ? 'solid' : 'outline'" color="primary" @click="setPopPreset(1.0)">
            已開發國 (~1%)
          </UButton>
          <UButton size="xs" :variant="popGrowthRate === 3.0 ? 'solid' : 'outline'" color="warning" @click="setPopPreset(3.0)">
            高成長開發中國家 (~3%)
          </UButton>
        </div>
      </div>

      <div class="space-y-1">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span class="font-semibold text-slate-700 dark:text-stone-300">人口年成長率</span>
          <span class="font-mono font-bold text-amber-700 dark:text-amber-300">{{ popGrowthRate.toFixed(1) }}% / 年（每 {{ dilution.doublingYears }} 年人口倍增）</span>
        </div>
        <USlider v-model="popGrowthRate" :min="0.5" :max="3.5" :step="0.1" color="warning" @update:model-value="emit('complete')" />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3">
          <div class="text-xs text-slate-500 dark:text-stone-400">長期人均資本 (K/L)</div>
          <div class="text-lg font-extrabold text-slate-900 dark:text-stone-100">{{ dilution.steadyCapitalPerWorker }}</div>
          <div class="text-xs text-slate-500 dark:text-stone-400">若為 1% 成長可達 {{ lowPopRef.steadyCapitalPerWorker }}</div>
        </div>
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3">
          <div class="text-xs text-slate-500 dark:text-stone-400">長期人均產出 (Y/L)</div>
          <div class="text-lg font-extrabold text-indigo-700 dark:text-indigo-300">{{ dilution.steadyOutputPerWorker }}</div>
          <div class="text-xs text-slate-500 dark:text-stone-400">若為 1% 成長可達 {{ lowPopRef.steadyOutputPerWorker }}</div>
        </div>
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3">
          <div class="text-xs text-slate-500 dark:text-stone-400">每名學童分攤教育資源</div>
          <div class="text-lg font-extrabold text-amber-700 dark:text-amber-300">${{ dilution.educationBudgetPerChild }}</div>
          <div class="text-xs text-slate-500 dark:text-stone-400">若為 1% 成長可達 ${{ lowPopRef.educationBudgetPerChild }}</div>
        </div>
      </div>

      <UAlert
        color="primary"
        variant="subtle"
        icon="i-lucide-users"
        title="誘因政策：提升女性教育與就業機會"
        description="除了直接法規或節育宣導，經濟學家特別強調「人們會對誘因做反應」：當女性擁有良好的受教權與就業機會時，生育與育兒的機會成本上升，家庭自然傾向少生並提高對每位子女的教育投資，進而兼顧性別平權與經濟成長。"
      />
    </div>

    <!-- Perspective 3: Kremer Hypothesis -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3">
      <div>
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">視角三：促進技術進步（克雷默假說：人多才有更多科學家）</h3>
        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          經濟學家克雷默（Michael Kremer）指出，當全球人口只有 1 億（西元前 500 年）時成長極慢，人口達 10 億（約 1800 年）後技術起飛。冰河期結束（約西元前 1 萬年）海平面上升，將人類分隔成五個長期無法互通的區域，到了西元 1500 年，<strong>人口越大的區域，技術發展越領先</strong>：
        </p>
      </div>

      <div class="space-y-2.5">
        <div
          v-for="region in KREMER_REGIONS"
          :key="region.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 space-y-1.5"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="font-bold text-sm text-slate-900 dark:text-stone-100">
              {{ region.regionZh }}
              <span class="text-xs font-normal text-slate-500 dark:text-stone-400">({{ region.regionEn }})</span>
            </div>
            <UBadge :color="region.techLevelScore >= 60 ? 'success' : region.techLevelScore >= 20 ? 'warning' : 'error'" variant="subtle" size="xs">
              1500 年技術指數 {{ region.techLevelScore }}
            </UBadge>
          </div>
          <div class="w-full h-2 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
            <div
              class="h-full rounded-full transition-all"
              :class="region.techLevelScore >= 60 ? 'bg-emerald-500' : region.techLevelScore >= 20 ? 'bg-amber-500' : 'bg-rose-500'"
              :style="{ width: `${Math.max(4, region.techLevelScore)}%` }"
            />
          </div>
          <p class="text-xs text-slate-600 dark:text-stone-400">{{ region.statusBy1500 }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
