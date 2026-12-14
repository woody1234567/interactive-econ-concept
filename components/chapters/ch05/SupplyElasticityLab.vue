<script setup lang="ts">
import {
  calcPriceElasticitySupply,
  formatCh05Dollar,
  formatPercent,
  getCapacitySupplyRegions
} from '~/utils/ch05Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// 1. Milk Supply Elasticity Calculator (Textbook p. 99: $2.85->$3.15, 9000->11000 => Es = 2)
const milkP1 = ref(2.85)
const milkP2 = ref(3.15)
const milkQ1 = ref(9000)
const milkQ2 = ref(11000)

const milkResult = computed(() =>
  calcPriceElasticitySupply(milkP1.value, milkQ1.value, milkP2.value, milkQ2.value)
)

// 2. Figure 5: Five Varieties of Supply Curves
interface SupplyCase {
  id: 'perfectly-inelastic' | 'inelastic' | 'unit-elastic' | 'elastic' | 'perfectly-elastic'
  label: string
  elasticityText: string
  qAt5: number | null
  example: string
  summary: string
}

const supplyCases: SupplyCase[] = [
  {
    id: 'perfectly-inelastic',
    label: '完全無彈性 (Es = 0)',
    elasticityText: 'Es = 0',
    qAt5: 100,
    example: '海景第一排土地、梵谷真跡畫作',
    summary: '供給曲線為垂直線：無論價格從 $4 漲到 $5，供給量都固定為 100，無法多生產一單位。'
  },
  {
    id: 'inelastic',
    label: '缺乏彈性 (Es < 1)',
    elasticityText: 'Es ≈ 0.43 (< 1)',
    qAt5: 110,
    example: '短期農作物、短期原油開採',
    summary: '價格上漲 22%（$4 → $5），供給量僅增加 10%（100 → 110），廠商短期擴產彈性有限。'
  },
  {
    id: 'unit-elastic',
    label: '單一彈性 (Es = 1)',
    elasticityText: 'Es = 1.00',
    qAt5: 125,
    example: '通過原點的直線供給曲線',
    summary: '價格上漲 22%（$4 → $5），供給量恰好增加 22%（100 → 125）。凡是通過原點的直線供給線，彈性皆為 1。'
  },
  {
    id: 'elastic',
    label: '富有彈性 (Es > 1)',
    elasticityText: 'Es = 3.00 (> 1)',
    qAt5: 200,
    example: '書籍、汽車、電視等製造業（長期）',
    summary: '價格上漲 22%（$4 → $5），供給量大幅增加 67%（100 → 200），工廠能快速加班或擴廠增產。'
  },
  {
    id: 'perfectly-elastic',
    label: '完全有彈性 (Es = ∞)',
    elasticityText: 'Es = ∞',
    qAt5: null,
    example: '極端標準化、可無限低成本複製的供給',
    summary: '供給曲線為水平線（P = $4）：價格高於 $4 供給量無限大；低於 $4 則沒有任何廠商願意生產。'
  }
]

const selectedSupplyId = ref<SupplyCase['id']>('elastic')
const selectedSupply = computed(
  () => supplyCases.find((c) => c.id === selectedSupplyId.value) ?? supplyCases[3]!
)

// SVG helpers for Figure 5 (viewBox 0 0 360 225)
function s5X(q: number) {
  return 54 + (q / 230) * 280
}
function s5Y(p: number) {
  return 188 - (p / 6.5) * 158
}

const supplyCurvePath = computed(() => {
  switch (selectedSupply.value.id) {
    case 'perfectly-inelastic':
      return `M ${s5X(100)} ${s5Y(0.4)} L ${s5X(100)} ${s5Y(6.1)}`
    case 'inelastic':
      return `M ${s5X(72)} ${s5Y(1.2)} L ${s5X(122)} ${s5Y(6.2)}`
    case 'unit-elastic':
      return `M ${s5X(0)} ${s5Y(0)} L ${s5X(150)} ${s5Y(6)}`
    case 'elastic':
      return `M ${s5X(10)} ${s5Y(3.1)} L ${s5X(220)} ${s5Y(5.2)}`
    case 'perfectly-elastic':
      return `M ${s5X(0)} ${s5Y(4)} L ${s5X(220)} ${s5Y(4)}`
    default:
      return ''
  }
})

// 3. Figure 6: Varying Supply Elasticity (Capacity Constraint)
const capacityRegions = getCapacitySupplyRegions()
const activeCapacityId = ref<'idle-capacity' | 'near-capacity'>('idle-capacity')
const activeCapacity = computed(
  () => capacityRegions.find((r) => r.id === activeCapacityId.value) ?? capacityRegions[0]!
)

// SVG helpers for Figure 6 (viewBox 0 0 360 225)
function s6X(q: number) {
  return 54 + (q / 580) * 280
}
function s6Y(p: number) {
  return 190 - (p / 16.5) * 160
}

function resetSupply() {
  milkP1.value = 2.85
  milkP2.value = 3.15
  milkQ1.value = 9000
  milkQ2.value = 11000
  selectedSupplyId.value = 'elastic'
  activeCapacityId.value = 'idle-capacity'
  emit('complete')
}
</script>

<template>
  <section id="sec-supply-elasticity" class="scroll-mt-24">
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            <UIcon name="i-lucide-factory" class="h-4 w-4" />
            <span>供給價格彈性 · 曲線光譜與產能瓶頸</span>
          </div>
          <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
            供給價格彈性：海景土地、工廠產能與短長期差異
          </h2>
        </div>

        <UButton
          icon="i-lucide-rotate-ccw"
          variant="soft"
          color="neutral"
          size="xs"
          @click="resetSupply"
        >
          重設預設值
        </UButton>
      </div>

      <!-- Self-contained Background Story -->
      <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
        <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
          背景故事 · 為什麼海景第一排變不出新土地，但工廠可以加班？
        </div>
        現在我們把鏡頭轉向<strong>賣方（生產者）</strong>。假設海邊豪宅區的地價翻倍，開發商卻幾乎無法憑空變出更多「海景第一排」土地，這叫<strong>供給缺乏彈性</strong>；相反地，如果暢銷書或電動車漲價，印刷廠與車廠可以馬上加開夜班，長期甚至蓋新工廠、吸引新競爭者進場，這叫<strong>供給富有彈性</strong>。此外，即使在同一家工廠裡，當機器還空轉時很容易增產，但一旦接近 100% 滿載，想再多擠出一點產量就得蓋新廠房，供給會瞬間變得缺乏彈性！
      </div>

      <!-- Sub-lab 1: Milk Midpoint Calculator + Figure 5 -->
      <div class="mt-6 grid gap-5 lg:grid-cols-2">
        <!-- Milk Calculator -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
              實驗一：酪農牛奶供給彈性計算機
            </h3>
            <UBadge color="warning" variant="subtle" size="xs">
              中點法
            </UBadge>
          </div>
          <p class="mt-1 text-xs text-slate-500 dark:text-stone-400">
            預設範例：牛奶每加侖從 $2.85 漲至 $3.15（+10%），月產量從 9,000 增至 11,000 加侖（+20%）。
          </p>

          <div class="mt-3 space-y-2.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
                  <span>原價格 P₁</span>
                  <span class="font-mono text-amber-700 dark:text-amber-300">{{ formatCh05Dollar(milkP1) }}</span>
                </div>
                <input
                  v-model.number="milkP1"
                  type="range"
                  min="2.0"
                  max="3.0"
                  step="0.05"
                  class="econ-slider-amber mt-1"
                  @input="emit('complete')"
                >
              </div>
              <div>
                <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
                  <span>新價格 P₂</span>
                  <span class="font-mono text-amber-700 dark:text-amber-300">{{ formatCh05Dollar(milkP2) }}</span>
                </div>
                <input
                  v-model.number="milkP2"
                  type="range"
                  min="3.05"
                  max="4.5"
                  step="0.05"
                  class="econ-slider-amber mt-1"
                  @input="emit('complete')"
                >
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3 pt-1">
              <div>
                <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
                  <span>原產量 Q₁</span>
                  <span class="font-mono text-amber-700 dark:text-amber-300">{{ milkQ1.toLocaleString() }}</span>
                </div>
                <input
                  v-model.number="milkQ1"
                  type="range"
                  min="6000"
                  max="10000"
                  step="500"
                  class="econ-slider-amber mt-1"
                  @input="emit('complete')"
                >
              </div>
              <div>
                <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
                  <span>新產量 Q₂</span>
                  <span class="font-mono text-amber-700 dark:text-amber-300">{{ milkQ2.toLocaleString() }}</span>
                </div>
                <input
                  v-model.number="milkQ2"
                  type="range"
                  min="10000"
                  max="16000"
                  step="500"
                  class="econ-slider-amber mt-1"
                  @input="emit('complete')"
                >
              </div>
            </div>

            <div class="mt-2 flex items-center justify-between rounded-lg bg-amber-50/70 dark:bg-amber-950/35 px-3 py-2.5 border border-amber-200/70 dark:border-amber-800/60">
              <div class="text-xs text-slate-700 dark:text-stone-300 font-mono">
                %ΔP = {{ milkResult.pctChangeP !== null ? formatPercent(milkResult.pctChangeP) : '—' }} ｜
                %ΔQs = {{ milkResult.pctChangeQ !== null ? formatPercent(milkResult.pctChangeQ) : '—' }}
              </div>
              <div class="flex items-center gap-1.5">
                <span class="font-mono text-lg font-extrabold text-amber-700 dark:text-amber-300">
                  Es = {{ milkResult.elasticity !== null ? milkResult.elasticity.toFixed(2) : '—' }}
                </span>
                <UBadge color="warning" variant="solid" size="xs">
                  {{ milkResult.categoryZh }}
                </UBadge>
              </div>
            </div>
          </div>
        </div>

        <!-- Figure 5 Five Varieties of Supply Curves -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
            實驗二：五種供給曲線光譜
          </h3>
          <div class="mt-2.5 flex flex-wrap gap-1.5">
            <UButton
              v-for="item in supplyCases"
              :key="item.id"
              size="xs"
              :color="selectedSupplyId === item.id ? 'warning' : 'neutral'"
              :variant="selectedSupplyId === item.id ? 'solid' : 'outline'"
              @click="selectedSupplyId = item.id; emit('complete')"
            >
              {{ item.label }}
            </UButton>
          </div>

          <div class="mt-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <svg viewBox="0 0 360 225" class="w-full h-auto select-none">
              <line x1="54" y1="18" x2="54" y2="188" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
              <line x1="54" y1="188" x2="342" y2="188" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
              <text x="16" y="24" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-bold">價格 P</text>
              <text x="294" y="212" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-bold">數量 Q</text>

              <!-- Guides -->
              <line x1="54" :y1="s5Y(4)" :x2="s5X(100)" :y2="s5Y(4)" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="4 3" />
              <text x="28" :y="s5Y(4) + 4" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-mono font-bold">$4</text>

              <template v-if="selectedSupply.qAt5 !== null">
                <line x1="54" :y1="s5Y(5)" :x2="s5X(selectedSupply.qAt5)" :y2="s5Y(5)" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="4 3" />
                <text x="28" :y="s5Y(5) + 4" class="fill-amber-700 dark:fill-amber-300 text-[11px] font-mono font-bold">$5</text>

                <line :x1="s5X(100)" :y1="s5Y(4)" :x2="s5X(100)" y2="188" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="4 3" />
                <text :x="s5X(100) - 10" y="203" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-mono font-bold">100</text>

                <template v-if="selectedSupply.qAt5 !== 100">
                  <line :x1="s5X(selectedSupply.qAt5)" :y1="s5Y(5)" :x2="s5X(selectedSupply.qAt5)" y2="188" stroke="#d97706" stroke-dasharray="4 3" />
                  <text :x="s5X(selectedSupply.qAt5) - 10" y="203" class="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono font-bold">
                    {{ selectedSupply.qAt5 }}
                  </text>
                </template>
              </template>

              <path :d="supplyCurvePath" fill="none" stroke="#d97706" stroke-width="3" stroke-linecap="round" />

              <circle v-if="selectedSupply.id !== 'perfectly-elastic'" :cx="s5X(100)" :cy="s5Y(4)" r="4.5" fill="var(--econ-svg-text)" />
              <circle
                v-if="selectedSupply.qAt5 !== null"
                :cx="s5X(selectedSupply.qAt5)"
                :cy="s5Y(5)"
                r="5"
                fill="#d97706"
                stroke="var(--econ-svg-point-stroke)"
                stroke-width="1.5"
              />
              <text x="270" y="34" class="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">{{ selectedSupply.elasticityText }}</text>
            </svg>
            <div class="mt-2 rounded-lg bg-stone-50 dark:bg-stone-800/60 p-2.5 text-xs text-slate-700 dark:text-stone-300">
              <div><strong>代表案例：</strong>{{ selectedSupply.example }}</div>
              <p class="mt-1 text-slate-600 dark:text-stone-400">{{ selectedSupply.summary }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Sub-lab 2: Figure 6 Capacity Constraint -->
      <div class="mt-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
              實驗三：產能上限如何改變供給彈性
            </h3>
            <p class="text-xs text-slate-500 dark:text-stone-400 mt-0.5">
              切換工廠「閒置產能區」與「接近滿載區」，觀察同一條供給曲線為何前半段富有彈性、後半段卻變得極度缺乏彈性。
            </p>
          </div>
          <div class="flex gap-2">
            <UButton
              size="xs"
              :color="activeCapacityId === 'idle-capacity' ? 'success' : 'neutral'"
              :variant="activeCapacityId === 'idle-capacity' ? 'solid' : 'outline'"
              @click="activeCapacityId = 'idle-capacity'; emit('complete')"
            >
              低產量區 ($3 → $4)
            </UButton>
            <UButton
              size="xs"
              :color="activeCapacityId === 'near-capacity' ? 'error' : 'neutral'"
              :variant="activeCapacityId === 'near-capacity' ? 'solid' : 'outline'"
              @click="activeCapacityId = 'near-capacity'; emit('complete')"
            >
              接近滿載區 ($12 → $15)
            </UButton>
          </div>
        </div>

        <div class="mt-4 grid gap-4 lg:grid-cols-[1.15fr_1fr] items-center">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
            <svg viewBox="0 0 360 225" class="w-full h-auto select-none">
              <line x1="54" y1="18" x2="54" y2="190" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
              <line x1="54" y1="190" x2="342" y2="190" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
              <text x="16" y="24" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-bold">價格 P</text>
              <text x="294" y="214" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-bold">數量 Q</text>

              <!-- Smooth convex capacity supply curve passing through (100,3), (200,4), (500,12), (525,15) -->
              <path
                :d="`M ${s6X(60)} ${s6Y(2.8)} C ${s6X(240)} ${s6Y(3.4)}, ${s6X(440)} ${s6Y(6.2)}, ${s6X(500)} ${s6Y(12)} L ${s6X(528)} ${s6Y(15.5)}`"
                fill="none"
                stroke="#d97706"
                stroke-width="3"
              />

              <!-- Active region highlight -->
              <line
                x1="54"
                :y1="s6Y(activeCapacity.p1)"
                :x2="s6X(activeCapacity.q1)"
                :y2="s6Y(activeCapacity.p1)"
                stroke="var(--econ-svg-muted-slate)"
                stroke-dasharray="4 3"
              />
              <line
                x1="54"
                :y1="s6Y(activeCapacity.p2)"
                :x2="s6X(activeCapacity.q2)"
                :y2="s6Y(activeCapacity.p2)"
                stroke="#6366f1"
                stroke-dasharray="4 3"
              />
              <line
                :x1="s6X(activeCapacity.q1)"
                :y1="s6Y(activeCapacity.p1)"
                :x2="s6X(activeCapacity.q1)"
                y2="190"
                stroke="var(--econ-svg-muted-slate)"
                stroke-dasharray="4 3"
              />
              <line
                :x1="s6X(activeCapacity.q2)"
                :y1="s6Y(activeCapacity.p2)"
                :x2="s6X(activeCapacity.q2)"
                y2="190"
                stroke="#6366f1"
                stroke-dasharray="4 3"
              />

              <!-- Labels for active points -->
              <text x="22" :y="s6Y(activeCapacity.p1) + 4" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-mono font-bold">
                ${{ activeCapacity.p1 }}
              </text>
              <text x="22" :y="s6Y(activeCapacity.p2) + 4" class="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-mono font-bold">
                ${{ activeCapacity.p2 }}
              </text>
              <text :x="s6X(activeCapacity.q1) - 10" y="204" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-mono font-bold">
                {{ activeCapacity.q1 }}
              </text>
              <text :x="s6X(activeCapacity.q2) - 8" y="204" class="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-mono font-bold">
                {{ activeCapacity.q2 }}
              </text>

              <circle :cx="s6X(activeCapacity.q1)" :cy="s6Y(activeCapacity.p1)" r="4.5" fill="var(--econ-svg-text)" />
              <circle
                :cx="s6X(activeCapacity.q2)"
                :cy="s6Y(activeCapacity.p2)"
                r="5.5"
                :fill="activeCapacityId === 'idle-capacity' ? '#10b981' : '#e11d48'"
                stroke="var(--econ-svg-point-stroke)"
                stroke-width="1.5"
              />
            </svg>
          </div>

          <div class="space-y-3">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
              <div class="flex items-center justify-between">
                <span class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ activeCapacity.titleZh }}</span>
                <UBadge
                  :color="activeCapacityId === 'idle-capacity' ? 'success' : 'error'"
                  variant="solid"
                  size="xs"
                >
                  Es = {{ activeCapacity.elasticityResult.elasticity?.toFixed(2) }}
                </UBadge>
              </div>
              <div class="mt-2.5 grid grid-cols-2 gap-2 text-xs font-mono">
                <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 p-2">
                  價格變動：{{ formatPercent(activeCapacity.elasticityResult.pctChangeP ?? 0) }}
                </div>
                <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 p-2">
                  產量變動：{{ formatPercent(activeCapacity.elasticityResult.pctChangeQ ?? 0) }}
                </div>
              </div>
              <p class="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-stone-400">
                <template v-if="activeCapacityId === 'idle-capacity'">
                  工廠仍有大量閒置設備，只要價格從 $3 小漲到 $4（+29%），廠商就能立刻啟用閒置產線讓產量從 100 跳升到 200（+67%），供給<strong>富有彈性</strong>。
                </template>
                <template v-else>
                  工廠已接近最大產能上限，要再增產就必須興建新廠房！即使價格從 $12 大漲到 $15（+22%），產量也只能從 500 勉強擠到 525（+5%），供給<strong>缺乏彈性</strong>。
                </template>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
