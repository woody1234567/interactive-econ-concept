<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  calcCompoundPriceLevel,
  HISTORICAL_INFLATION_CASES
} from '~/utils/ch30Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const annualRatePct = ref(3.6)
const years = ref(80)
const basePrice = ref(0.05)
const selectedCategory = ref<'all' | 'deflation' | 'moderate' | 'high' | 'hyperinflation'>('all')

const compound = computed(() =>
  calcCompoundPriceLevel(basePrice.value, annualRatePct.value, years.value)
)

// Build SVG curve points across 0..years
const curvePoints = computed(() => {
  const steps = 20
  const pts: { year: number; mult: number }[] = []
  for (let i = 0; i <= steps; i++) {
    const y = (years.value * i) / steps
    const res = calcCompoundPriceLevel(1, annualRatePct.value, y)
    pts.push({ year: y, mult: res.multiplier })
  }
  return pts
})

const maxMult = computed(() => {
  const peak = Math.max(...curvePoints.value.map(p => p.mult), 2)
  return Math.max(2, peak * 1.1)
})

const svgPath = computed(() => {
  const padL = 46
  const padR = 20
  const padT = 20
  const padB = 34
  const w = 380 - padL - padR
  const h = 210 - padT - padB
  const maxY = maxMult.value
  const totalYears = Math.max(1, years.value)

  return curvePoints.value
    .map((pt, i) => {
      const x = padL + (pt.year / totalYears) * w
      const y = padT + h - (Math.min(pt.mult, maxY) / maxY) * h
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`
    })
    .join(' ')
})

const endPoint = computed(() => {
  const padL = 46
  const padR = 20
  const padT = 20
  const padB = 34
  const w = 380 - padL - padR
  const h = 210 - padT - padB
  const last = curvePoints.value[curvePoints.value.length - 1]
  const totalYears = Math.max(1, years.value)
  const x = padL + (last.year / totalYears) * w
  const y = padT + h - (Math.min(last.mult, maxMult.value) / maxMult.value) * h
  return { x, y }
})

const filteredCases = computed(() => {
  if (selectedCategory.value === 'all') return HISTORICAL_INFLATION_CASES
  return HISTORICAL_INFLATION_CASES.filter(c => c.category === selectedCategory.value)
})

function onInteract() {
  emit('complete')
}

function applyPreset(rate: number, yr: number) {
  annualRatePct.value = rate
  years.value = yr
  emit('complete')
}

function reset() {
  annualRatePct.value = 3.6
  years.value = 80
  basePrice.value = 0.05
  selectedCategory.value = 'all'
}

function categoryBadgeColor(cat: string): 'primary' | 'secondary' | 'success' | 'error' | 'neutral' {
  if (cat === 'deflation') return 'primary'
  if (cat === 'moderate') return 'success'
  if (cat === 'high') return 'secondary'
  return 'error'
}

function categoryLabel(cat: string): string {
  if (cat === 'deflation') return '通貨緊縮'
  if (cat === 'moderate') return '溫和通膨'
  if (cat === 'high') return '高通膨'
  return '惡性通膨'
}
</script>

<template>
  <section
    id="sec-overview"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">導論 · 物價光譜</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Inflation, Deflation & Hyperinflation</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          從 5 美分冰淇淋看物價膨脹與歷史光譜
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

    <!-- Self-contained narrative story box -->
    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 1930 年代的 5 美分甜點店
      </div>
      1930 年代在紐澤西州一家小甜點店裡，一小球冰淇淋只要 3 美分，一大球只要 5 美分；如今想買一支甜筒卻動輒數美元。過去八十年間，美國物價平均每年上漲約 3.6%，複利累積竟讓整體物價水準膨脹了約 17 倍！但物價上漲並非歷史必然：19 世紀末美國曾出現持續十多年的「通貨緊縮（Deflation）」，而部分國家則爆發過一年暴漲數萬個百分點的「惡性通貨膨脹（Hyperinflation）」。究竟是什麼決定物價漲跌？我們先從感受複利的力量開始。
    </div>

    <!-- Interactive Compounding Lab -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
          <div class="flex flex-wrap gap-2">
            <UButton size="xs" variant="soft" color="primary" @click="applyPreset(3.6, 80)">
              80 年平均 (3.6%)
            </UButton>
            <UButton size="xs" variant="soft" color="secondary" @click="applyPreset(7.8, 10)">
              1970 年代 (7.8% / 10年)
            </UButton>
            <UButton size="xs" variant="soft" color="neutral" @click="applyPreset(-1.6, 16)">
              19 世紀末通縮 (-1.6%)
            </UButton>
          </div>

          <div class="space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-medium text-stone-700 dark:text-stone-300">年均通貨膨脹率（Inflation Rate）</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ annualRatePct.toFixed(1) }}% / 年</span>
            </div>
            <USlider
              v-model="annualRatePct"
              :min="-3"
              :max="12"
              :step="0.2"
              color="primary"
              @update:model-value="onInteract"
            />
          </div>

          <div class="space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-medium text-stone-700 dark:text-stone-300">累積年數（Years）</span>
              <span class="font-bold text-stone-900 dark:text-stone-100">{{ years }} 年</span>
            </div>
            <USlider
              v-model="years"
              :min="5"
              :max="80"
              :step="5"
              color="secondary"
              @update:model-value="onInteract"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/60 dark:bg-indigo-950/40 p-3">
            <div class="text-xs text-indigo-700 dark:text-indigo-300 font-medium">物價水準倍數</div>
            <div class="text-lg sm:text-xl font-bold text-indigo-950 dark:text-indigo-100 mt-0.5">
              {{ compound.multiplier.toFixed(2) }}×
            </div>
            <div class="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
              {{ compound.totalPctIncrease >= 0 ? '+' : '' }}{{ compound.totalPctIncrease.toFixed(0) }}%
            </div>
          </div>
          <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-3">
            <div class="text-xs text-amber-800 dark:text-amber-300 font-medium">5 美分冰淇淋變成</div>
            <div class="text-lg sm:text-xl font-bold text-amber-950 dark:text-amber-100 mt-0.5">
              ${{ compound.finalPrice.toFixed(2) }}
            </div>
            <div class="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
              原始售價 $0.05
            </div>
          </div>
        </div>
      </div>

      <!-- SVG Compounding Curve -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="text-xs font-semibold text-stone-600 dark:text-stone-400 mb-2">
          物價水準長期複利路徑（起點 = 1.0×）
        </div>
        <svg viewBox="0 0 380 210" class="w-full h-auto max-w-full select-none">
          <!-- Grid & Axes -->
          <line x1="46" y1="20" x2="46" y2="176" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <line x1="46" y1="176" x2="360" y2="176" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <!-- Baseline 1.0x -->
          <line
            x1="46"
            :y1="176 - (1 / maxMult) * 156"
            x2="360"
            :y2="176 - (1 / maxMult) * 156"
            stroke="var(--econ-svg-grid)"
            stroke-dasharray="4 4"
            stroke-width="1"
          />
          <text
            x="40"
            :y="176 - (1 / maxMult) * 156 + 4"
            text-anchor="end"
            class="fill-stone-500 dark:fill-stone-400 text-[11px]"
          >
            1×
          </text>
          <text x="40" y="25" text-anchor="end" class="fill-stone-500 dark:fill-stone-400 text-[11px]">
            {{ maxMult.toFixed(0) }}×
          </text>
          <text x="46" y="195" text-anchor="middle" class="fill-stone-500 dark:fill-stone-400 text-[11px]">0年</text>
          <text x="203" y="195" text-anchor="middle" class="fill-stone-500 dark:fill-stone-400 text-[11px]">
            {{ Math.round(years / 2) }}年
          </text>
          <text x="355" y="195" text-anchor="end" class="fill-stone-500 dark:fill-stone-400 text-[11px]">{{ years }}年</text>

          <!-- Curve -->
          <path
            :d="svgPath"
            fill="none"
            :stroke="annualRatePct < 0 ? '#0284c7' : '#4f46e5'"
            stroke-width="2.5"
            stroke-linecap="round"
          />
          <circle
            :cx="endPoint.x"
            :cy="endPoint.y"
            r="5"
            :fill="annualRatePct < 0 ? '#0284c7' : '#4f46e5'"
          />
          <text
            :x="Math.min(endPoint.x - 8, 345)"
            :y="Math.max(endPoint.y - 10, 26)"
            text-anchor="end"
            class="fill-indigo-900 dark:fill-indigo-200 text-[11px] font-bold"
          >
            {{ compound.multiplier.toFixed(1) }}×
          </text>
        </svg>
      </div>
    </div>

    <!-- Historical Spectrum Filter -->
    <div class="mt-6 pt-5 border-t border-stone-200 dark:border-stone-800">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
        <h3 class="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
          全球與歷史物價變動光譜
        </h3>
        <div class="flex flex-wrap gap-1.5">
          <UButton
            v-for="opt in [
              { id: 'all', label: '全部案例' },
              { id: 'deflation', label: '通貨緊縮' },
              { id: 'moderate', label: '溫和通膨' },
              { id: 'high', label: '高通膨' },
              { id: 'hyperinflation', label: '惡性通膨' }
            ]"
            :key="opt.id"
            size="xs"
            :variant="selectedCategory === opt.id ? 'solid' : 'soft'"
            :color="selectedCategory === opt.id ? 'primary' : 'neutral'"
            @click="selectedCategory = opt.id as any; onInteract()"
          >
            {{ opt.label }}
          </UButton>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div
          v-for="item in filteredCases"
          :key="item.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3.5 flex flex-col justify-between"
        >
          <div>
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <UBadge :color="categoryBadgeColor(item.category)" variant="subtle" size="xs">
                {{ categoryLabel(item.category) }}
              </UBadge>
              <span class="text-xs font-medium text-stone-500 dark:text-stone-400">{{ item.period }}</span>
            </div>
            <div class="text-sm font-bold text-stone-900 dark:text-stone-100">{{ item.region }}</div>
            <div class="text-base font-extrabold text-indigo-700 dark:text-indigo-300 mt-0.5">{{ item.rateLabel }}</div>
            <p class="text-xs text-stone-700 dark:text-stone-300 mt-2 leading-relaxed">{{ item.summary }}</p>
          </div>
          <p class="text-xs text-stone-500 dark:text-stone-400 mt-2 pt-2 border-t border-stone-200/80 dark:border-stone-800/80 leading-relaxed">
            {{ item.impact }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
