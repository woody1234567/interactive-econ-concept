<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  ALTERNATIVE_INEQUALITY_MEASURES,
  POVERTY_BY_GROUP,
  POVERTY_RATE_SERIES,
  computeIntergenerationalMobility,
  computeLifeCycleProfile,
  computeOrangeGrowerScenario,
  formatUSD
} from '~/utils/ch20Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const groupFilter = ref<'all' | 'race' | 'age' | 'family'>('all')
const activeMeasureStep = ref(3)
const lifeAge = ref(24)
const frostState = ref<'normal' | 'florida-frost' | 'california-frost'>('florida-frost')
const fatherAbovePct = ref(20)

const onInteract = () => {
  emit('complete')
}

const resetDefaults = () => {
  groupFilter.value = 'all'
  activeMeasureStep.value = 3
  lifeAge.value = 24
  frostState.value = 'florida-frost'
  fatherAbovePct.value = 20
  emit('complete')
}

const filteredGroups = computed(() => {
  if (groupFilter.value === 'all') return POVERTY_BY_GROUP
  return POVERTY_BY_GROUP.filter((g) => g.category === 'all' || g.category === groupFilter.value)
})

// Poverty line SVG mapping: x: 1959..2011 -> 46..438, y: 0..25% -> 185..25
const povertyPolyline = computed(() => {
  return POVERTY_RATE_SERIES.map((pt) => {
    const x = 46 + ((pt.year - 1959) / (2011 - 1959)) * 392
    const y = 185 - (pt.rate / 25) * 160
    return `${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ')
})

const povertyPoints = computed(() => {
  return POVERTY_RATE_SERIES.map((pt) => ({
    ...pt,
    x: 46 + ((pt.year - 1959) / (2011 - 1959)) * 392,
    y: 185 - (pt.rate / 25) * 160
  }))
})

const lifeCycle = computed(() => computeLifeCycleProfile(lifeAge.value))

const lifeCyclePath = computed(() => {
  const pts: string[] = []
  for (let a = 20; a <= 80; a += 2) {
    const p = computeLifeCycleProfile(a)
    const x = 48 + ((a - 20) / 60) * 380
    const y = 180 - (p.annualIncome / 100000) * 150
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`)
  }
  return pts.join(' ')
})

const currentAgePoint = computed(() => {
  const x = 48 + ((lifeAge.value - 20) / 60) * 380
  const y = 180 - (lifeCycle.value.annualIncome / 100000) * 150
  const cy = 180 - (lifeCycle.value.permanentConsumption / 100000) * 150
  return { x, y, cy }
})

const orangeScenario = computed(() => computeOrangeGrowerScenario(frostState.value))
const mobility = computed(() => computeIntergenerationalMobility(fatherAbovePct.value))
</script>

<template>
  <section id="sec-poverty" class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <UBadge color="error" variant="subtle" size="sm" class="mb-1.5">
          核心概念 · 貧窮線與量測陷阱
        </UBadge>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          二、貧窮率、誰最容易落入貧窮，以及「單年現金所得」的盲點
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

    <div class="rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 單看今年的現金薪水，真的準確嗎？
      </div>
      一位 23 歲剛畢業的醫學院學生今年年所得很低，一位佛羅里達柳橙農今年剛好遇到霜害顆粒無收，而一個低收入家庭除了現金收入外，還領有食物券與政府醫療補助。如果只用「今年帳面上的現金所得」畫一條線來判斷誰貧窮、誰富裕，我們可能會嚴重誤判真實的生活水準（Standard of Living）。
    </div>

    <!-- Part A: Poverty Rate Trend & Demographics -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3">
        <div>
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
            貧窮率（Poverty Rate）歷史走勢：1959–2011
          </h3>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
            <strong>貧窮線（Poverty Line）</strong>約為「足夠溫飽飲食費用的 3 倍」，每年隨物價與家庭人數調整，屬於<strong>絕對標準</strong>（2011 年四口之家為 $23,021）。
          </p>
        </div>

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 sm:p-4">
          <svg viewBox="0 0 460 215" class="w-full h-auto max-w-full select-none" role="img" aria-label="1959至2011年貧窮率歷史折線圖">
            <g v-for="pct in [0, 5, 10, 15, 20, 25]" :key="pct">
              <line x1="46" :y1="185 - (pct / 25) * 160" x2="438" :y2="185 - (pct / 25) * 160" stroke="var(--econ-svg-grid)" stroke-dasharray="3,3" />
              <text x="40" :y="189 - (pct / 25) * 160" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">{{ pct }}%</text>
            </g>
            <!-- Highlight 1959-1973 rising tide zone -->
            <rect x="46" y="25" width="105.5" height="160" fill="var(--econ-svg-area-emerald)" opacity="0.7" />
            <text x="98" y="42" text-anchor="middle" class="fill-emerald-800 dark:fill-emerald-300 text-[11px] font-bold">1959–1973</text>
            <text x="98" y="56" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 text-[10px]">水漲船高快速下降</text>

            <polyline
              :points="povertyPolyline"
              fill="none"
              stroke="#4f46e5"
              stroke-width="3"
              stroke-linejoin="round"
            />
            <g v-for="pt in povertyPoints" :key="pt.year">
              <circle
                :cx="pt.x"
                :cy="pt.y"
                :r="pt.note ? 4.5 : 3"
                :fill="pt.year === 1973 ? '#10b981' : pt.year === 2011 ? '#f43f5e' : '#4f46e5'"
              />
            </g>
            <!-- Key callout labels -->
            <text x="54" y="34" class="fill-indigo-800 dark:fill-indigo-300 text-[11px] font-bold font-mono">22.4%</text>
            <text x="155" y="132" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold font-mono">1973: 11.1%</text>
            <text x="424" y="79" text-anchor="end" class="fill-rose-700 dark:fill-rose-300 text-[11px] font-bold font-mono">2011: 15.0%</text>

            <!-- X axis years -->
            <text x="46" y="204" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">1959</text>
            <text x="151" y="204" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">1973</text>
            <text x="279" y="204" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">1990</text>
            <text x="355" y="204" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">2000</text>
            <text x="438" y="204" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">2011</text>
          </svg>
        </div>

        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          1959–1973 年間實質平均所得成長逾 50%，因為貧窮線是絕對門檻，經濟成長讓許多家庭跨過貧窮線（甘迺迪名言：「水漲船高」）。但 1970 年代起，儘管平均所得續增，貧窮率卻未能再創新低——主因是<strong>所得不均擴大</strong>，使成長果實未能均勻惠及底層家庭。
        </p>
      </div>

      <!-- Demographic Breakdown -->
      <div class="lg:col-span-5 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3">
        <div class="space-y-2">
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
            誰最容易落入貧窮？三大人口關聯
          </h3>
          <div class="flex flex-wrap gap-1.5">
            <UButton size="xs" :variant="groupFilter === 'all' ? 'solid' : 'soft'" color="primary" @click="groupFilter = 'all'; onInteract()">全部</UButton>
            <UButton size="xs" :variant="groupFilter === 'race' ? 'solid' : 'soft'" color="primary" @click="groupFilter = 'race'; onInteract()">種族</UButton>
            <UButton size="xs" :variant="groupFilter === 'age' ? 'solid' : 'soft'" color="primary" @click="groupFilter = 'age'; onInteract()">年齡</UButton>
            <UButton size="xs" :variant="groupFilter === 'family' ? 'solid' : 'soft'" color="primary" @click="groupFilter = 'family'; onInteract()">家庭結構</UButton>
          </div>
        </div>

        <div class="space-y-2.5">
          <div v-for="item in filteredGroups" :key="item.id" class="space-y-1">
            <div class="flex justify-between text-xs">
              <span class="font-medium text-slate-700 dark:text-stone-300">{{ item.labelZh }}</span>
              <span class="font-mono font-bold" :class="item.rate >= 20 ? 'text-rose-700 dark:text-rose-300' : item.rate <= 10 ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-800 dark:text-stone-200'">
                {{ item.rate.toFixed(1) }}%
              </span>
            </div>
            <div class="h-2.5 w-full rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-300"
                :class="item.id === 'all' ? 'bg-indigo-500' : item.rate >= 20 ? 'bg-rose-500' : item.rate <= 10 ? 'bg-emerald-500' : 'bg-amber-500'"
                :style="{ width: `${(item.rate / 35) * 100}%` }"
              />
            </div>
          </div>
        </div>

        <UAlert
          color="warning"
          variant="subtle"
          icon="i-lucide-users"
          title="三大結構性特徵會疊加"
          description="非裔與西裔貧窮率約為白人 3 倍；兒童（21.9%）遠高於長者（8.7%）；女性單親家庭（31.2%）約為雙親家庭（6.2%）的 5 倍。在非裔與西裔單親母親家庭的兒童中，約有一半生活在貧窮線下。"
        />
      </div>
    </div>

    <!-- Part B: Alternative Measures Waterfall (15x -> 2.1x) -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
            量測方式大逆轉：從 15 倍縮水到 2.1 倍的真相
          </h3>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
            依序點選下方四個修正步驟，觀察前 20% 與後 20% 的差距如何隨衡量口徑劇烈縮小（此外，若把食物券、租屋補貼與醫療補助等<strong>實物移轉（In-Kind Transfers）</strong>按市價計入所得，官方貧窮家庭數會再減少約 10%）。
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          v-for="(step, idx) in ALTERNATIVE_INEQUALITY_MEASURES"
          :key="step.id"
          type="button"
          class="text-left rounded-xl border p-3.5 transition-all cursor-pointer"
          :class="
            activeMeasureStep === idx
              ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 ring-1 ring-indigo-300'
              : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-stone-300 dark:hover:border-stone-700'
          "
          @click="activeMeasureStep = idx; onInteract()"
        >
          <div class="text-xs font-semibold text-slate-500 dark:text-stone-400">步驟 {{ idx + 1 }}</div>
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100 mt-0.5">{{ step.labelZh }}</div>
          <div class="text-2xl font-extrabold font-mono mt-1" :class="idx <= 1 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'">
            {{ step.ratio.toFixed(1) }}×
          </div>
        </button>
      </div>

      <div class="rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
        <strong class="text-indigo-800 dark:text-indigo-300">{{ ALTERNATIVE_INEQUALITY_MEASURES[activeMeasureStep].labelZh }}（{{ ALTERNATIVE_INEQUALITY_MEASURES[activeMeasureStep].labelEn }}）：</strong>
        {{ ALTERNATIVE_INEQUALITY_MEASURES[activeMeasureStep].detail }}
      </div>
    </div>

    <!-- Part C: Life Cycle, Transitory vs Permanent Income, Economic Mobility -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <!-- Life cycle SVG -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
              經濟生命週期（Economic Life Cycle）模擬器
            </h3>
            <p class="text-xs text-slate-600 dark:text-stone-400">
              人們在年輕時借貸、中年時儲蓄、退休後動用存款，因此消費比年所得平穩得多
            </p>
          </div>
          <UBadge color="primary" variant="soft">目前年齡：{{ lifeAge }} 歲</UBadge>
        </div>

        <USlider
          v-model="lifeAge"
          :min="20"
          :max="80"
          :step="1"
          color="primary"
          @update:model-value="onInteract"
        />

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
          <svg viewBox="0 0 450 205" class="w-full h-auto max-w-full select-none" role="img" aria-label="生命週期年所得與平滑消費曲線">
            <g v-for="k in [0, 30, 60, 90]" :key="k">
              <line x1="48" :y1="180 - (k / 100) * 150" x2="428" :y2="180 - (k / 100) * 150" stroke="var(--econ-svg-grid)" stroke-dasharray="3,3" />
              <text x="42" :y="184 - (k / 100) * 150" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">${{ k }}k</text>
            </g>

            <!-- Permanent consumption flat line ($60k) -->
            <line x1="48" y1="90" x2="428" y2="90" stroke="#10b981" stroke-width="2.5" stroke-dasharray="6,4" />
            <text x="424" y="83" text-anchor="end" class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold">平滑消費 $60k</text>

            <!-- Annual income curve -->
            <polyline :points="lifeCyclePath" fill="none" stroke="#4f46e5" stroke-width="3" />
            <text x="238" y="37" text-anchor="middle" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">年所得（50歲高峰）</text>

            <!-- Current age guide & dot -->
            <line :x1="currentAgePoint.x" y1="25" :x2="currentAgePoint.x" y2="180" stroke="#f59e0b" stroke-dasharray="3,3" />
            <circle :cx="currentAgePoint.x" :cy="currentAgePoint.y" r="5" fill="#4f46e5" />
            <circle :cx="currentAgePoint.x" :cy="currentAgePoint.cy" r="4" fill="#10b981" />

            <text x="48" y="198" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">20歲</text>
            <text x="175" y="198" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">40歲</text>
            <text x="238" y="198" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">50歲</text>
            <text x="333" y="198" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">65歲退休</text>
            <text x="428" y="198" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">80歲</text>
          </svg>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">當年度所得</div>
            <div class="font-mono font-bold text-indigo-700 dark:text-indigo-300 text-sm">{{ formatUSD(lifeCycle.annualIncome) }}</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">平滑消費水準</div>
            <div class="font-mono font-bold text-emerald-700 dark:text-emerald-300 text-sm">{{ formatUSD(lifeCycle.permanentConsumption) }}</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">淨儲蓄（＋存／－借）</div>
            <div class="font-mono font-bold text-sm" :class="lifeCycle.netSaving >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'">
              {{ lifeCycle.netSaving >= 0 ? '+' : '' }}{{ formatUSD(lifeCycle.netSaving) }}
            </div>
          </div>
        </div>
        <p class="text-xs text-slate-600 dark:text-stone-400">{{ lifeCycle.stageZh }}</p>
      </div>

      <!-- Transitory vs Permanent + Mobility -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3">
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
            暫時性 vs. 恆常所得（Permanent Income）：柳橙霜害範例
          </h3>
          <div class="flex flex-wrap gap-1.5">
            <UButton size="xs" :variant="frostState === 'normal' ? 'solid' : 'soft'" color="neutral" @click="frostState = 'normal'; onInteract()">正常氣候</UButton>
            <UButton size="xs" :variant="frostState === 'florida-frost' ? 'solid' : 'soft'" color="error" @click="frostState = 'florida-frost'; onInteract()">佛州霜害</UButton>
            <UButton size="xs" :variant="frostState === 'california-frost' ? 'solid' : 'soft'" color="secondary" @click="frostState = 'california-frost'; onInteract()">加州霜害</UButton>
          </div>
          <div class="grid grid-cols-2 gap-2.5 text-xs">
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
              <div class="text-slate-500 dark:text-stone-400">佛州果農年所得</div>
              <div class="font-mono font-bold text-slate-900 dark:text-stone-100 text-sm">{{ formatUSD(orangeScenario.floridaAnnual) }}</div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
              <div class="text-slate-500 dark:text-stone-400">加州果農年所得</div>
              <div class="font-mono font-bold text-slate-900 dark:text-stone-100 text-sm">{{ formatUSD(orangeScenario.californiaAnnual) }}</div>
            </div>
          </div>
          <div class="text-xs text-slate-700 dark:text-stone-300 bg-white dark:bg-stone-900 rounded-lg border border-stone-200 dark:border-stone-800 p-2.5 leading-relaxed">
            單年所得倍數：<strong class="text-rose-700 dark:text-rose-300 font-mono">{{ orangeScenario.annualRatio }}×</strong>，但兩人消費倍數：<strong class="text-emerald-700 dark:text-emerald-300 font-mono">{{ orangeScenario.consumptionRatio.toFixed(1) }}×</strong>。{{ orangeScenario.summaryZh }}
          </div>
        </div>

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3">
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
            經濟流動性（Economic Mobility）：窮人與富人不是永遠同一批人
          </h3>
          <div class="grid grid-cols-2 gap-2.5 text-xs">
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
              <div class="text-slate-500 dark:text-stone-400">10 年內至少 1 年貧窮</div>
              <div class="font-bold text-amber-700 dark:text-amber-300 text-base font-mono">約 25%</div>
              <div class="text-slate-500 dark:text-stone-400 mt-0.5">短期貧窮比想像中常見</div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
              <div class="text-slate-500 dark:text-stone-400">10 年內貧窮 8 年以上</div>
              <div class="font-bold text-rose-700 dark:text-rose-300 text-base font-mono">&lt; 3%</div>
              <div class="text-slate-500 dark:text-stone-400 mt-0.5">長期貧窮比例低得多</div>
            </div>
          </div>
          <div class="space-y-1.5">
            <div class="flex justify-between text-xs">
              <span class="text-slate-600 dark:text-stone-400">父親所得高於同代平均</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">+{{ fatherAbovePct }}%</span>
            </div>
            <USlider v-model="fatherAbovePct" :min="10" :max="60" :step="5" color="primary" @update:model-value="onInteract" />
            <p class="text-xs text-slate-600 dark:text-stone-400">
              預期兒子高於同代平均 <strong class="text-indigo-700 dark:text-indigo-300 font-mono">+{{ mobility.sonAboveAvgPct }}%</strong>，到了孫輩僅剩 <strong class="text-slate-800 dark:text-stone-200 font-mono">+{{ mobility.grandsonAboveAvgPct }}%</strong>。實證研究也發現，約 <strong>五分之四</strong>的百萬富翁是白手起家，僅五分之一靠繼承。
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
