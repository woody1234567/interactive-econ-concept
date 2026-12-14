<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  HYPERINFLATION_COUNTRIES,
  calcMonthlyToAnnualInflation
} from '~/utils/ch30Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeCountryId = ref<string>('austria')
const monthlyRatePct = ref(50)

const countryTabs = HYPERINFLATION_COUNTRIES.map(c => ({
  label: c.nameZh,
  value: c.id
}))

const activeCountry = computed(() =>
  HYPERINFLATION_COUNTRIES.find(c => c.id === activeCountryId.value) ?? HYPERINFLATION_COUNTRIES[0]
)

const monthlyCalc = computed(() => calcMonthlyToAnnualInflation(monthlyRatePct.value))

// Log10 SVG helpers
const padL = 58
const padR = 20
const padT = 20
const padB = 34
const w = 420 - padL - padR
const h = 230 - padT - padB

function xOfYear(yr: number): number {
  return padL + ((yr - 1921) / (1925 - 1921)) * w
}

function yOfLog(logVal: number, ticks: number[]): number {
  const minLog = ticks[0]
  const maxLog = ticks[ticks.length - 1]
  return padT + h - ((logVal - minLog) / Math.max(1, maxLog - minLog)) * h
}

function formatPower10(exp: number): string {
  if (exp <= 6) return Math.pow(10, exp).toLocaleString()
  return `10^${exp}`
}

const moneyLogPath = computed(() => {
  const ticks = activeCountry.value.yTicksLog10
  return activeCountry.value.points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOfYear(p.year).toFixed(1)} ${yOfLog(p.moneyLog10, ticks).toFixed(1)}`)
    .join(' ')
})

const priceLogPath = computed(() => {
  const ticks = activeCountry.value.yTicksLog10
  return activeCountry.value.points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOfYear(p.year).toFixed(1)} ${yOfLog(p.priceLog10, ticks).toFixed(1)}`)
    .join(' ')
})

function reset() {
  activeCountryId.value = 'austria'
  monthlyRatePct.value = 50
}
</script>

<template>
  <section
    id="sec-hyperinflation"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="error" variant="subtle" size="sm">極端實驗 · 惡性通膨與通膨稅</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Hyperinflation & The Inflation Tax</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          通貨膨脹稅與四國惡性通膨自然實驗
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
        背景故事 · 沒有稅單的隱形稅收
      </div>
      政府想修路、付軍餉時，通常靠課稅或發行公債籌錢；但如果稅收不足又借不到錢，政府還有一招——直接印鈔票！這稱為<strong>通貨膨脹稅（Inflation Tax）</strong>。你不會收到稅單，但印鈔引發的物價上漲會讓錢包裡每一張鈔票的購買力縮水，等於對所有持有現金的人課稅。歷史上幾乎所有<strong>惡性通貨膨脹（Hyperinflation，月通膨超過 50%）</strong>，都源自政府長期靠印鈔填補龐大財政赤字。
    </div>

    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Four 1920s Hyperinflations Log Chart -->
      <div class="lg:col-span-7 min-w-0 space-y-3">
        <UTabs
          v-model="activeCountryId"
          :items="countryTabs"
          color="error"
          variant="pill"
          @update:model-value="emit('complete')"
        />

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs">
            <span class="font-semibold text-stone-700 dark:text-stone-300">
              {{ activeCountry.nameZh }}（對數座標 · {{ activeCountry.baseLabel }}）
            </span>
            <div class="flex gap-3 text-[11px]">
              <span class="flex items-center gap-1 text-rose-700 dark:text-rose-300 font-semibold">
                <span class="inline-block w-2.5 h-2.5 rounded-full bg-rose-600" />物價水準
              </span>
              <span class="flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-semibold">
                <span class="inline-block w-2.5 h-2.5 rounded-full bg-emerald-600" />貨幣供給
              </span>
            </div>
          </div>

          <svg viewBox="0 0 420 230" class="w-full h-auto max-w-full select-none">
            <line :x1="padL" :y1="padT" :x2="padL" :y2="padT + h" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
            <line :x1="padL" :y1="padT + h" :x2="padL + w" :y2="padT + h" stroke="var(--econ-svg-muted)" stroke-width="1.5" />

            <g v-for="exp in activeCountry.yTicksLog10" :key="exp">
              <line
                :x1="padL"
                :y1="yOfLog(exp, activeCountry.yTicksLog10)"
                :x2="padL + w"
                :y2="yOfLog(exp, activeCountry.yTicksLog10)"
                stroke="var(--econ-svg-grid)"
                stroke-dasharray="3 3"
              />
              <text
                :x="padL - 6"
                :y="yOfLog(exp, activeCountry.yTicksLog10) + 4"
                text-anchor="end"
                class="fill-stone-500 dark:fill-stone-400 text-[10px]"
              >
                {{ formatPower10(exp) }}
              </text>
            </g>

            <g v-for="yr in [1921, 1922, 1923, 1924, 1925]" :key="yr">
              <text :x="xOfYear(yr)" :y="padT + h + 16" text-anchor="middle" class="fill-stone-500 dark:fill-stone-400 text-[10px]">
                {{ yr }}
              </text>
            </g>

            <path :d="moneyLogPath" fill="none" stroke="#059669" stroke-width="2.5" stroke-linecap="round" />
            <path :d="priceLogPath" fill="none" stroke="#e11d48" stroke-width="2.5" stroke-linecap="round" />
          </svg>

          <p class="text-xs text-stone-600 dark:text-stone-400 mt-2 leading-relaxed">
            {{ activeCountry.summary }}
          </p>
        </div>
      </div>

      <!-- Monthly Threshold Simulator + Zimbabwe Story -->
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-medium text-stone-700 dark:text-stone-300">每月物價上漲率</span>
            <span class="font-bold text-rose-700 dark:text-rose-300">{{ monthlyRatePct }}% / 月</span>
          </div>
          <USlider
            v-model="monthlyRatePct"
            :min="1"
            :max="80"
            :step="1"
            color="error"
            @update:model-value="emit('complete')"
          />
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 flex items-center justify-between gap-2">
            <div>
              <div class="text-xs text-stone-500 dark:text-stone-400">一年後物價膨脹倍數</div>
              <div class="text-lg font-extrabold text-stone-900 dark:text-stone-100">
                {{ monthlyCalc.annualMultiplier >= 1000
                  ? monthlyCalc.annualMultiplier.toFixed(0)
                  : monthlyCalc.annualMultiplier.toFixed(1) }}×
              </div>
            </div>
            <UBadge :color="monthlyCalc.isHyperinflation ? 'error' : 'secondary'" variant="solid" size="sm">
              {{ monthlyCalc.isHyperinflation ? '已達惡性通膨（≥50%/月）' : '一般／高通膨區間' }}
            </UBadge>
          </div>
        </div>

        <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-4 space-y-2">
          <div class="flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-200">
            <UIcon name="i-lucide-banknote" class="w-4 h-4" />
            真實案例：辛巴威的「10 兆元鈔票」
          </div>
          <p class="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
            在惡性通膨爆發前，1 辛巴威元還比 1 美元值錢。但隨著政府不斷印鈔填補赤字，2008 年 1 月央行發行了 <strong>1,000 萬面額紙鈔</strong>（當時僅值約 4 美元）；一年後更宣布印製 <strong>10 兆面額紙鈔</strong>（僅值約 3 美元）！舊鈔票淪為廢紙，當地公共廁所甚至貼出告示：「僅限使用衛生紙，禁止丟入紙板、報紙與辛巴威元」。
          </p>
          <p class="text-xs text-stone-600 dark:text-stone-400 pt-1 border-t border-amber-200/80 dark:border-amber-800/60">
            <strong>如何終結？</strong>2009 年 4 月辛巴威央行停止印製本國貨幣並改用美元與南非蘭特，惡性通膨才隨之結束。歷史規律一致：唯有透過<strong>財政改革（縮減赤字）</strong>消除印鈔需求，才能徹底根治惡性通膨。
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
