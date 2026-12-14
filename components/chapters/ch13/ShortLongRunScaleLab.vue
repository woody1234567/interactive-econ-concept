<script setup lang="ts">
import {
  classifyScaleRegion,
  evaluateScaleBetween,
  fordLongRunAtc,
  fordShortRunAtc,
  formatCh13Currency,
  type FactorySize
} from '~/utils/ch13Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const hasInteracted = ref(false)
function markDone() {
  if (!hasInteracted.value) {
    hasInteracted.value = true
    emit('complete')
  }
}

const targetQ = ref(1200)
const lockedFactory = ref<FactorySize>('medium')
const horizon = ref<'short' | 'long'>('short')

function resetDefault() {
  targetQ.value = 1200
  lockedFactory.value = 'medium'
  horizon.value = 'short'
  markDone()
}

function applyFordScenario(step: 'base' | 'short-expand' | 'long-expand') {
  if (step === 'base') {
    targetQ.value = 1000
    lockedFactory.value = 'medium'
    horizon.value = 'short'
  } else if (step === 'short-expand') {
    targetQ.value = 1200
    lockedFactory.value = 'medium'
    horizon.value = 'short'
  } else {
    targetQ.value = 1200
    lockedFactory.value = 'medium'
    horizon.value = 'long'
  }
  markDone()
}

const srAtc = computed(() => Math.round(fordShortRunAtc(lockedFactory.value, targetQ.value)))
const lrAtc = computed(() => Math.round(fordLongRunAtc(targetQ.value)))
const extraShortRunCost = computed(() => Math.max(0, srAtc.value - lrAtc.value))
const region = computed(() => classifyScaleRegion(targetQ.value))

const regionMeta = computed(() => {
  if (region.value === 'economies') {
    return {
      label: '規模經濟（Economies of Scale）',
      color: 'success' as const,
      reason: '產量擴大讓工廠能落實高度專業分工與現代組裝線，長期平均總成本持續下降。'
    }
  }
  if (region.value === 'constant') {
    return {
      label: '規模報酬不變（Constant Returns to Scale）',
      color: 'primary' as const,
      reason: '分工效益已充分發揮且管理尚未過載，擴大產量時長期平均總成本維持在最低水準（$10,000/輛）。'
    }
  }
  return {
    label: '規模不經濟（Diseconomies of Scale）',
    color: 'error' as const,
    reason: '組織過度龐大導致層級溝通與協調困難，管理團隊分身乏術，長期平均總成本反轉上升。'
  }
})

// SVG geometry (viewBox 0 0 440 265)
const padL = 58
const padR = 20
const padT = 22
const padB = 38
const plotW = 440 - padL - padR
const plotH = 265 - padT - padB

const minQ = 200
const maxQ = 2200
const minY = 9000
const maxY = 14500

function px(q: number): number {
  return padL + ((q - minQ) / (maxQ - minQ)) * plotW
}
function py(cost: number): number {
  const clamped = Math.min(Math.max(cost, minY), maxY)
  return padT + plotH - ((clamped - minY) / (maxY - minY)) * plotH
}

function sampleCurve(fn: (q: number) => number, qStart: number, qEnd: number): string {
  const pts: string[] = []
  const steps = 60
  for (let i = 0; i <= steps; i++) {
    const q = qStart + ((qEnd - qStart) * i) / steps
    const y = fn(q)
    if (y <= maxY + 100) {
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${px(q).toFixed(1)} ${py(y).toFixed(1)}`)
    }
  }
  return pts.join(' ')
}

const lrPath = computed(() => sampleCurve(fordLongRunAtc, 260, 2180))
const smallPath = computed(() => sampleCurve((q) => fordShortRunAtc('small', q), 320, 960))
const mediumPath = computed(() => sampleCurve((q) => fordShortRunAtc('medium', q), 720, 1280))
const largePath = computed(() => sampleCurve((q) => fordShortRunAtc('large', q), 1480, 2120))

const boeingCheck = evaluateScaleBetween(9, 9.0, 10, 9.5)

const costSummaryRows = [
  { term: '外顯成本（Explicit Costs）', def: '需要企業直接支付現金的投入成本（如原料、薪資、銀行利息）', formula: '—' },
  { term: '隱含成本（Implicit Costs）', def: '不需現金支出但放棄的機會成本（如老闆原薪資、自有資金利息）', formula: '—' },
  { term: '固定成本（Fixed Costs）', def: '短期內不隨產量變動的成本（如廠房租金）', formula: 'FC' },
  { term: '變動成本（Variable Costs）', def: '隨產量多寡而改變的投入成本（如咖啡豆、計時人力）', formula: 'VC' },
  { term: '總成本（Total Cost）', def: '企業生產所用全部投入的市場價值總和', formula: 'TC = FC + VC' },
  { term: '平均固定成本（AFC）', def: '每單位產量分攤到的固定成本，隨產量增加恆遞減', formula: 'AFC = FC / Q' },
  { term: '平均變動成本（AVC）', def: '每單位產量平均耗用的變動成本', formula: 'AVC = VC / Q' },
  { term: '平均總成本（ATC）', def: '典型一單位產品的總成本，通常呈 U 型', formula: 'ATC = TC / Q' },
  { term: '邊際成本（MC）', def: '每多生產 1 單位產品所增加的總成本', formula: 'MC = ΔTC / ΔQ' }
]
</script>

<template>
  <section
    id="sec-short-long-run"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <UBadge color="primary" variant="subtle">短期 vs. 長期成本</UBadge>
          <UBadge color="success" variant="soft">規模經濟與別針工廠</UBadge>
        </div>
        <h2 class="mt-2 text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          短期與長期平均總成本、規模經濟與專業分工
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        color="neutral"
        variant="soft"
        size="xs"
        @click="resetDefault"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · Ford 汽車工廠的擴產難題
      </div>
      汽車大廠 Ford 在幾個月內（<strong>短期</strong>）無法新建或擴建廠房，工廠規模是固定成本；若臨時要把日產量從 1,000 輛衝到 1,200 輛，只能在中型工廠加班塞進更多工人，讓每輛車的平均成本從 $10,000 飆升到 $12,000。但把時間拉長到數年（<strong>長期</strong>），所有固定成本都變成可調整的變動成本——Ford 可以蓋更適合的廠房，把每輛成本重新壓回 $10,000！
    </div>

    <!-- Scenario Buttons -->
    <div class="mt-4 flex flex-wrap gap-2">
      <UButton size="xs" color="neutral" variant="outline" @click="applyFordScenario('base')">
        1. 原本日產 1,000 輛（中型廠 $10,000）
      </UButton>
      <UButton size="xs" color="error" variant="soft" @click="applyFordScenario('short-expand')">
        2. 短期硬衝 1,200 輛（中型廠飆至 $12,000）
      </UButton>
      <UButton size="xs" color="success" variant="soft" @click="applyFordScenario('long-expand')">
        3. 長期擴建至 1,200 輛（回到 $10,000）
      </UButton>
    </div>

    <!-- Main Split Lab -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Left: Envelope SVG -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <svg viewBox="0 0 440 265" class="w-full h-auto max-w-full select-none" role="img" aria-label="短期與長期平均總成本曲線與規模經濟圖">
          <!-- Region background bands -->
          <rect :x="px(200)" :y="padT" :width="px(1000) - px(200)" :height="plotH" fill="#10b981" opacity="0.08" />
          <rect :x="px(1000)" :y="padT" :width="px(1600) - px(1000)" :height="plotH" fill="#6366f1" opacity="0.06" />
          <rect :x="px(1600)" :y="padT" :width="px(2200) - px(1600)" :height="plotH" fill="#f43f5e" opacity="0.08" />

          <!-- Region labels -->
          <text :x="px(600)" :y="padT + 14" text-anchor="middle" fill="var(--econ-svg-emerald-text)" font-size="11" font-weight="700">規模經濟</text>
          <text :x="px(1300)" :y="padT + 14" text-anchor="middle" fill="var(--econ-svg-indigo-text)" font-size="11" font-weight="700">規模報酬不變</text>
          <text :x="px(1900)" :y="padT + 14" text-anchor="middle" fill="var(--econ-svg-rose-text)" font-size="11" font-weight="700">規模不經濟</text>

          <!-- Horizontal reference lines -->
          <line :x1="padL" :y1="py(10000)" :x2="padL + plotW" :y2="py(10000)" stroke="var(--econ-svg-grid-slate)" stroke-dasharray="3 3" />
          <line :x1="padL" :y1="py(12000)" :x2="padL + plotW" :y2="py(12000)" stroke="var(--econ-svg-grid-slate)" stroke-dasharray="3 3" />

          <!-- Axes -->
          <line :x1="padL" :y1="padT" :x2="padL" :y2="padT + plotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
          <line :x1="padL" :y1="padT + plotH" :x2="padL + plotW" :y2="padT + plotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />

          <!-- Short-run curves -->
          <path :d="smallPath" fill="none" stroke="#6366f1" :stroke-width="lockedFactory === 'small' && horizon === 'short' ? 2.8 : 1.8" :opacity="lockedFactory === 'small' && horizon === 'short' ? 1 : 0.6" />
          <path :d="mediumPath" fill="none" stroke="#2563eb" :stroke-width="lockedFactory === 'medium' && horizon === 'short' ? 2.8 : 1.8" :opacity="lockedFactory === 'medium' && horizon === 'short' ? 1 : 0.6" />
          <path :d="largePath" fill="none" stroke="#0ea5e9" :stroke-width="lockedFactory === 'large' && horizon === 'short' ? 2.8 : 1.8" :opacity="lockedFactory === 'large' && horizon === 'short' ? 1 : 0.6" />

          <!-- Long-run envelope curve -->
          <path :d="lrPath" fill="none" stroke="#e11d48" stroke-width="3.2" />

          <!-- Factory labels -->
          <text :x="px(550)" :y="py(13500)" text-anchor="middle" fill="var(--econ-svg-indigo-text)" font-size="11" font-weight="600">小型廠</text>
          <text :x="px(1000)" :y="py(13500)" text-anchor="middle" fill="#1d4ed8" font-size="11" font-weight="600">中型廠</text>
          <text :x="px(1800)" :y="py(13500)" text-anchor="middle" fill="var(--econ-svg-sky-text)" font-size="11" font-weight="600">大型廠</text>
          <text :x="px(1300)" :y="py(10000) + 18" text-anchor="middle" fill="var(--econ-svg-rose-text)" font-size="11" font-weight="700">長期 ATC（包絡線）</text>

          <!-- Vertical cursor -->
          <line :x1="px(targetQ)" :y1="padT" :x2="px(targetQ)" :y2="padT + plotH" stroke="var(--econ-svg-axis)" stroke-dasharray="4 3" stroke-width="1.2" />

          <!-- Markers -->
          <circle :cx="px(targetQ)" :cy="py(lrAtc)" r="5.5" fill="#e11d48" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
          <circle
            v-if="horizon === 'short' && srAtc <= maxY"
            :cx="px(targetQ)"
            :cy="py(srAtc)"
            r="5.5"
            fill="#2563eb"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="1.5"
          />

          <!-- Y ticks -->
          <text :x="padL - 6" :y="py(10000) + 4" text-anchor="end" fill="var(--econ-svg-text)" font-size="11">$10,000</text>
          <text :x="padL - 6" :y="py(12000) + 4" text-anchor="end" fill="var(--econ-svg-text)" font-size="11">$12,000</text>
          <text :x="padL - 6" :y="py(14000) + 4" text-anchor="end" fill="var(--econ-svg-text)" font-size="11">$14,000</text>

          <!-- X ticks -->
          <text
            v-for="q in [500, 1000, 1200, 1600, 2000]"
            :key="`fx-${q}`"
            :x="px(q)"
            :y="padT + plotH + 15"
            text-anchor="middle"
            fill="var(--econ-svg-text)"
            font-size="11"
          >
            {{ q.toLocaleString() }}
          </text>
          <text :x="padL + plotW / 2" y="258" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="600">
            每日汽車產量（輛）
          </text>
        </svg>
      </div>

      <!-- Right: Controls & Readouts -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1">
              <span class="font-semibold text-slate-800 dark:text-stone-200">目標日產量（輛 / 日）</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ targetQ.toLocaleString() }} 輛</span>
            </div>
            <USlider v-model="targetQ" :min="400" :max="2000" :step="50" color="primary" @update:model-value="markDone" />
          </div>

          <div class="space-y-2">
            <div class="text-xs font-semibold text-slate-700 dark:text-stone-300">決策時間視角</div>
            <div class="flex flex-wrap gap-2">
              <UButton
                size="xs"
                :color="horizon === 'short' ? 'primary' : 'neutral'"
                :variant="horizon === 'short' ? 'solid' : 'outline'"
                @click="horizon = 'short'; markDone()"
              >
                短期（鎖定現有廠房）
              </UButton>
              <UButton
                size="xs"
                :color="horizon === 'long' ? 'error' : 'neutral'"
                :variant="horizon === 'long' ? 'solid' : 'outline'"
                @click="horizon = 'long'; markDone()"
              >
                長期（自由調整廠房規模）
              </UButton>
            </div>
          </div>

          <div v-if="horizon === 'short'" class="space-y-2">
            <div class="text-xs font-semibold text-slate-700 dark:text-stone-300">現有鎖定廠房規模</div>
            <div class="flex flex-wrap gap-2">
              <UButton
                v-for="item in [
                  { id: 'small', label: '小型廠' },
                  { id: 'medium', label: '中型廠' },
                  { id: 'large', label: '大型廠' }
                ]"
                :key="item.id"
                size="xs"
                :color="lockedFactory === item.id ? 'secondary' : 'neutral'"
                :variant="lockedFactory === item.id ? 'solid' : 'outline'"
                @click="lockedFactory = item.id as FactorySize; markDone()"
              >
                {{ item.label }}
              </UButton>
            </div>
          </div>

          <!-- Cost Readout -->
          <div class="grid grid-cols-2 gap-2.5 text-xs">
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
              <div class="text-slate-500 dark:text-stone-400">長期最適 ATC</div>
              <div class="mt-0.5 text-base font-bold font-mono text-rose-700 dark:text-rose-300">
                {{ formatCh13Currency(lrAtc) }}
              </div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
              <div class="text-slate-500 dark:text-stone-400">{{ horizon === 'short' ? '短期鎖定 ATC' : '長期節省額' }}</div>
              <div class="mt-0.5 text-base font-bold font-mono text-indigo-700 dark:text-indigo-300">
                {{ horizon === 'short' ? formatCh13Currency(srAtc) : formatCh13Currency(extraShortRunCost) }}
              </div>
            </div>
          </div>
        </div>

        <UAlert
          :color="regionMeta.color"
          variant="subtle"
          icon="i-lucide-factory"
          :title="regionMeta.label"
          :description="regionMeta.reason"
        />
      </div>
    </div>

    <!-- Pin Factory & Boeing Real-World Cards -->
    <div class="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm space-y-2">
        <div class="flex items-center gap-2 font-bold text-emerald-900 dark:text-emerald-200">
          <UIcon name="i-lucide-sparkles" class="w-4 h-4" />
          經典故事：亞當・斯密的別針工廠（Pin Factory）
        </div>
        <p class="text-slate-700 dark:text-stone-300 leading-relaxed">
          「樣樣通，樣樣鬆。」亞當・斯密在《國富論》中記錄了一間別針工廠：一人抽鐵絲、一人拉直、一人切斷、一人磨尖、一人做針頭……將工序拆解給專家團隊，<strong>每人每天可產出數千根別針</strong>；若讓同一群人各自單打獨鬥，每人每天恐怕連 20 根都做不出來。這正是<strong>專業分工帶來規模經濟</strong>的最佳寫照。
        </p>
      </div>

      <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 text-xs sm:text-sm space-y-2">
        <div class="flex items-center gap-2 font-bold text-indigo-900 dark:text-indigo-200">
          <UIcon name="i-lucide-plane" class="w-4 h-4" />
          隨堂快算：飛機製造商的規模判別
        </div>
        <p class="text-slate-700 dark:text-stone-300 leading-relaxed">
          若 Boeing 每月生產 <strong>9 架</strong>噴射機的長期總成本為 <strong>$9.0M</strong>（平均每架 ${{ boeingCheck.atc1.toFixed(2) }}M），增產到 <strong>10 架</strong>時總成本為 <strong>$9.5M</strong>（平均每架降至 <strong>${{ boeingCheck.atc2.toFixed(2) }}M</strong>）。由於長期平均總成本隨產量增加而下降，此時呈現<strong>規模經濟（Economies of Scale）</strong>！
        </p>
      </div>
    </div>

    <!-- Compact Cost Formulas Summary Table -->
    <div class="mt-5">
      <div class="text-sm font-bold text-slate-800 dark:text-stone-200 mb-2">九大核心成本概念速查表</div>
      <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
        <table class="w-full text-xs sm:text-sm text-left border-collapse">
          <thead class="bg-stone-50 dark:bg-stone-800/60 text-slate-600 dark:text-stone-400 border-b border-stone-200 dark:border-stone-800">
            <tr>
              <th class="px-3 py-2 font-semibold">成本名詞</th>
              <th class="px-3 py-2 font-semibold">白話定義</th>
              <th class="px-3 py-2 font-semibold">數學公式</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-100 dark:divide-stone-800 text-slate-700 dark:text-stone-300">
            <tr v-for="item in costSummaryRows" :key="item.term">
              <td class="px-3 py-2 font-semibold text-slate-900 dark:text-stone-100 whitespace-nowrap">{{ item.term }}</td>
              <td class="px-3 py-2">{{ item.def }}</td>
              <td class="px-3 py-2 font-mono font-semibold text-indigo-700 dark:text-indigo-300 whitespace-nowrap">{{ item.formula }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
