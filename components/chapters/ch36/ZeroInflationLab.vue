<script setup lang="ts">
import { ref, computed } from 'vue'
import { simulateDisinflation, calculateRealRateSpace } from '~/utils/ch36Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const initialInflation = ref<number>(4)
const targetInflation = ref<number>(0)
const sacrificeRatio = ref<number>(5)
const credibilityDiscount = ref<number>(0)

// Real interest rate & ZLB explorer
const nominalRate = ref<number>(0)
const currentInflation = ref<number>(2)

const activeCostTab = ref<string>('six-costs')
const costTabs = [
  { label: '通膨六大成本（支持零通膨）', value: 'six-costs', icon: 'i-lucide-flame' },
  { label: '通膨謬誤與替代解方（反對零通膨）', value: 'alternatives', icon: 'i-lucide-shield' }
]

const disinflation = computed(() =>
  simulateDisinflation({
    initialInflationPct: initialInflation.value,
    targetInflationPct: targetInflation.value,
    sacrificeRatio: sacrificeRatio.value,
    credibilityDiscountPct: credibilityDiscount.value
  })
)

const realRate = computed(() =>
  calculateRealRateSpace(nominalRate.value, currentInflation.value)
)

function applyPreset(preset: 'volcker' | 'zero-target' | 'credible-zero' | 'live-with-2') {
  if (preset === 'volcker') {
    initialInflation.value = 10
    targetInflation.value = 4
    sacrificeRatio.value = 5
    credibilityDiscount.value = 10
  } else if (preset === 'zero-target') {
    initialInflation.value = 4
    targetInflation.value = 0
    sacrificeRatio.value = 5
    credibilityDiscount.value = 0
  } else if (preset === 'credible-zero') {
    initialInflation.value = 4
    targetInflation.value = 0
    sacrificeRatio.value = 5
    credibilityDiscount.value = 50
  } else {
    initialInflation.value = 4
    targetInflation.value = 2
    sacrificeRatio.value = 5
    credibilityDiscount.value = 0
  }
  emit('complete')
}

function resetDefaults() {
  initialInflation.value = 4
  targetInflation.value = 0
  sacrificeRatio.value = 5
  credibilityDiscount.value = 0
  nominalRate.value = 0
  currentInflation.value = 2
}

// Cumulative Benefit vs Temporary Cost SVG (30 years)
const W = 400
const H = 210
const padL = 46
const padR = 20
const padT = 18
const padB = 30
const plotW = W - padL - padR
const plotH = H - padT - padB
const maxY = 40

function xYr(yr: number): number {
  return padL + (yr / 30) * plotW
}

function yVal(pct: number): number {
  return padT + ((maxY - Math.min(maxY, Math.max(0, pct))) / maxY) * plotH
}

const cumulativeBenefitPath = computed(() => {
  const pts: string[] = []
  for (let yr = 0; yr <= 30; yr += 2) {
    const cum = yr * disinflation.value.annualOngoingBenefitPct
    pts.push(`${yr === 0 ? 'M' : 'L'} ${xYr(yr).toFixed(1)} ${yVal(cum).toFixed(1)}`)
  }
  return pts.join(' ')
})
</script>

<template>
  <section
    id="sec-zero-inflation"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="error" variant="subtle" size="sm">辯論四 · 通膨目標</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Zero Inflation vs. Moderate Inflation</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          中央銀行應該以「零通膨」為目標嗎？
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
    <div class="mt-3 rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 消滅溫和通膨是「短痛換長樂」，還是「為了治感冒而動腦部手術」？
      </div>
      民意調查幾乎每次都顯示大眾討厭物價上漲，但把通膨從 4% 徹底壓到 0% 必須付出代價：依照實證估計的<strong>犧牲率（Sacrifice Ratio）</strong>，每降低 1 個百分點通膨，往往得犧牲約 5% 的年產出並推升失業率。支持零通膨者強調，衰退只是暫時的，物價穩定的好處卻是永久的；反對者（包含前聯準會副主席 Alan Blinder）卻反駁：溫和通膨像場小感冒，為此製造大規模失業簡直像「用腦部手術治感冒」，而且適度通膨其實對經濟還有意想不到的潤滑作用！
    </div>

    <!-- Preset Buttons -->
    <div class="mt-4 flex flex-wrap gap-2">
      <UButton size="xs" variant="soft" color="error" @click="applyPreset('zero-target')">
        4% → 0%（傳統犧牲率 20% 產出）
      </UButton>
      <UButton size="xs" variant="soft" color="success" @click="applyPreset('credible-zero')">
        高公信力 4% → 0%（預期迅速下調）
      </UButton>
      <UButton size="xs" variant="soft" color="primary" @click="applyPreset('live-with-2')">
        折衷：4% → 2% 溫和目標
      </UButton>
      <UButton size="xs" variant="soft" color="secondary" @click="applyPreset('volcker')">
        歷史案例：1980s 伏克爾 10% → 4%
      </UButton>
    </div>

    <!-- Part A: Disinflation Cost vs Benefit -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
              <span class="font-semibold text-stone-800 dark:text-stone-200">起始通膨率 → 目標通膨率</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ initialInflation }}% → {{ targetInflation }}%</span>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <div class="text-xs text-stone-500 dark:text-stone-400 mb-1">起始通膨 ({{ initialInflation }}%)</div>
                <USlider v-model="initialInflation" :min="1" :max="10" :step="0.5" color="error" @update:model-value="emit('complete')" />
              </div>
              <div>
                <div class="text-xs text-stone-500 dark:text-stone-400 mb-1">目標通膨 ({{ targetInflation }}%)</div>
                <USlider v-model="targetInflation" :min="0" :max="4" :step="0.5" color="primary" @update:model-value="emit('complete')" />
              </div>
            </div>
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
              <span class="font-semibold text-stone-800 dark:text-stone-200">犧牲率（每降 1% 通膨損失的年產出）</span>
              <span class="font-bold text-rose-700 dark:text-rose-300">{{ sacrificeRatio }}%</span>
            </div>
            <USlider v-model="sacrificeRatio" :min="2" :max="7" :step="0.5" color="error" @update:model-value="emit('complete')" />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
              <span class="font-semibold text-stone-800 dark:text-stone-200">央行公信力折減（快速壓低預期）</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">-{{ credibilityDiscount }}%</span>
            </div>
            <USlider v-model="credibilityDiscount" :min="0" :max="60" :step="10" color="success" @update:model-value="emit('complete')" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-3">
            <div class="text-xs text-stone-600 dark:text-stone-400">短期一次性產出損失</div>
            <div class="text-lg font-bold text-rose-700 dark:text-rose-300 mt-0.5">
              {{ disinflation.adjustedOutputLossPct }}%
            </div>
            <div class="text-xs text-stone-500 dark:text-stone-400">相當於年度 GDP 比例</div>
          </div>
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-3">
            <div class="text-xs text-stone-600 dark:text-stone-400">估計跨期回本年數</div>
            <div class="text-lg font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
              {{ disinflation.breakEvenYears ? `${disinflation.breakEvenYears} 年` : '—' }}
            </div>
            <div class="text-xs text-stone-500 dark:text-stone-400">
              每年省下 {{ disinflation.annualOngoingBenefitPct }}% 通膨成本
            </div>
          </div>
        </div>
      </div>

      <!-- SVG: Temporary Cost vs Permanent Cumulative Benefit -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="text-xs font-semibold text-stone-700 dark:text-stone-300">短期一次性衰退代價 vs. 長期永久累積效益（30 年）</span>
        </div>

        <svg
          :viewBox="`0 0 ${W} ${H}`"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="反通膨短期成本與長期累積收益對照圖"
        >
          <!-- Grid -->
          <g v-for="v in [0, 10, 20, 30, 40]" :key="v">
            <line :x1="padL" :y1="yVal(v)" :x2="W - padR" :y2="yVal(v)" stroke="var(--econ-svg-grid)" stroke-width="1" />
            <text :x="padL - 6" :y="yVal(v) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">{{ v }}%</text>
          </g>
          <g v-for="yr in [0, 10, 20, 30]" :key="yr">
            <text :x="xYr(yr)" :y="H - 10" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)">{{ yr }}年</text>
          </g>

          <!-- Horizontal line: One-time recession cost -->
          <line
            :x1="padL"
            :y1="yVal(disinflation.adjustedOutputLossPct)"
            :x2="W - padR"
            :y2="yVal(disinflation.adjustedOutputLossPct)"
            stroke="#e11d48"
            stroke-width="2.2"
            stroke-dasharray="5 4"
          />
          <text
            :x="W - padR - 4"
            :y="Math.max(padT + 14, yVal(disinflation.adjustedOutputLossPct) - 6)"
            text-anchor="end"
            font-size="11"
            font-weight="600"
            fill="var(--econ-svg-rose-text)"
          >
            一次性產出損失 {{ disinflation.adjustedOutputLossPct }}%
          </text>

          <!-- Rising line: Permanent cumulative benefit -->
          <path :d="cumulativeBenefitPath" fill="none" stroke="#059669" stroke-width="2.8" />
          <text :x="W - padR - 4" :y="yVal(30 * disinflation.annualOngoingBenefitPct) + 14" text-anchor="end" font-size="11" font-weight="600" fill="var(--econ-svg-emerald-text)">
            累積通膨成本節省
          </text>
        </svg>

        <p class="mt-2 text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
          反對零通膨者也提醒：衰退的失業痛苦並非人人平均分攤，而是集中在低技能與年輕勞工身上，且衰退期投資萎縮與技能生鏽還可能留下<strong>永久傷疤（Permanent Scars）</strong>。
        </p>
      </div>
    </div>

    <!-- Part B: Negative Real Interest Rate & Wage Lubrication -->
    <div class="mt-5 rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div class="text-sm font-bold text-indigo-950 dark:text-indigo-100">
          為什麼「一點點通膨」反而是好事？負實質利率與工資潤滑劑
        </div>
        <UBadge color="primary" variant="subtle" size="xs">實質利率 r = i − π</UBadge>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div class="space-y-3">
          <div>
            <div class="flex justify-between text-xs sm:text-sm mb-1">
              <span class="font-medium text-stone-700 dark:text-stone-300">央行名目利率 i（受限於零利率下限 ≥ 0%）</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ nominalRate.toFixed(1) }}%</span>
            </div>
            <USlider v-model="nominalRate" :min="0" :max="6" :step="0.5" color="primary" @update:model-value="emit('complete')" />
          </div>
          <div>
            <div class="flex justify-between text-xs sm:text-sm mb-1">
              <span class="font-medium text-stone-700 dark:text-stone-300">常態通膨率 π</span>
              <span class="font-bold text-amber-700 dark:text-amber-300">{{ currentInflation.toFixed(1) }}%</span>
            </div>
            <USlider v-model="currentInflation" :min="0" :max="5" :step="0.5" color="secondary" @update:model-value="emit('complete')" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-white dark:border-stone-900 bg-white/90 dark:bg-stone-900/90 p-3">
            <div class="text-xs text-stone-500 dark:text-stone-400">目前實質利率 (r = i − π)</div>
            <div
              class="text-lg font-bold mt-0.5"
              :class="realRate.realRatePct < 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-stone-800 dark:text-stone-200'"
            >
              {{ realRate.realRatePct > 0 ? '+' : '' }}{{ realRate.realRatePct }}%
            </div>
            <div class="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              {{ realRate.canAchieveNegativeRealRate ? `最低可達 ${realRate.minAchievableRealRatePct}%` : '零通膨下無法創造負實質利率！' }}
            </div>
          </div>

          <div class="rounded-xl border border-white dark:border-stone-900 bg-white/90 dark:bg-stone-900/90 p-3">
            <div class="text-xs text-stone-500 dark:text-stone-400">名目薪資不變時實質薪資調整</div>
            <div class="text-lg font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">
              {{ realRate.realWageAdjustmentWithFrozenNominalPct }}%
            </div>
            <div class="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              溫和通膨可潤滑勞動市場（不需減名目薪資）
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Six Costs vs Fallacy & Alternatives -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
      <UTabs v-model="activeCostTab" :items="costTabs" color="primary" variant="pill" size="sm" />
      <div v-if="activeCostTab === 'six-costs'" class="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs text-stone-700 dark:text-stone-300">
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5"><strong>1. 鞋底成本：</strong>為了減少現金縮水而頻繁跑銀行提領。</div>
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5"><strong>2. 菜單成本：</strong>商家必須更頻繁地修改定價與重印價目表。</div>
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5"><strong>3. 相對價格扭曲：</strong>各廠商調價步調不同，干擾價格訊號與資源配置。</div>
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5"><strong>4. 稅制扭曲：</strong>稅法若未依通膨指數化，名目資本利得會被課重稅。</div>
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5"><strong>5. 計價單位混亂：</strong>貨幣這把尺不斷縮水，讓長期財務規劃更困難。</div>
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5"><strong>6. 財富任意重分配：</strong>未預期通膨讓債權人受損、債務人意外獲利。</div>
      </div>
      <div v-else class="mt-3 space-y-2 text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
        <p><strong>通膨謬誤（Inflation Fallacy）：</strong>大眾常誤以為通膨直接侵蝕生活水準，但實際上生活水準取決於生產力；物價上升時名目所得也會同步上漲。</p>
        <p><strong>免衰退的替代解方：</strong>政府可直接把稅法依通膨指數化、並發行抗通膨公債（如 1997 年美國推出的 TIPS），無須為了消除通膨而製造嚴重失業。此外，若把目標從 2% 調高到 4%（以擴大降息空間），風險則是動搖市場對央行抗通膨決心的信任，讓預期失控飆升至 6%–7%。</p>
      </div>
    </div>
  </section>
</template>
