<script setup lang="ts">
import {
  evaluateMinimumWage,
  evaluatePriceFloor,
  type WorkerSegment
} from '~/utils/ch06Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref<'ice-cream' | 'min-wage'>('ice-cream')

const tabItems = [
  { label: '冰淇淋價格下限', value: 'ice-cream', icon: 'i-lucide-arrow-up-from-line' },
  { label: '勞動市場與最低工資', value: 'min-wage', icon: 'i-lucide-briefcase' }
]

// Tab 1: Ice Cream Floor
const floorPrice = ref(4.0)
const floorResult = computed(() => evaluatePriceFloor(floorPrice.value))

// Tab 2: Minimum Wage
const workerSegment = ref<WorkerSegment>('teenage')
const minWage = ref(10.0)
const wageResult = computed(() => evaluateMinimumWage(minWage.value, workerSegment.value))

function markInteracted() {
  emit('complete')
}

function resetAll() {
  floorPrice.value = 4.0
  workerSegment.value = 'teenage'
  minWage.value = 10.0
  markInteracted()
}

// Tab 1 SVG coords (Q: 0..160, P: 0..6)
const icX = (q: number) => 56 + (q / 160) * 300
const icY = (p: number) => 226 - (p / 6) * 190

// Tab 2 SVG coords (L: 0..180, W: 0..30)
const labX = (l: number) => 56 + (l / 180) * 300
const labY = (w: number) => 226 - (w / 30) * 190

const laborDemandEndpoints = computed(() => {
  if (workerSegment.value === 'teenage') {
    // Ld = 180 - 10W => W=16 -> L=20, W=2 -> L=160
    return { x1: labX(20), y1: labY(16), x2: labX(160), y2: labY(2) }
  }
  // Skilled: Ld = 220 - 5W => W=28 -> L=80, W=12 -> L=160
  return { x1: labX(80), y1: labY(28), x2: labX(160), y2: labY(12) }
})

const laborSupplyEndpoints = computed(() => {
  if (workerSegment.value === 'teenage') {
    // Ls = 20 + 10W => W=2 -> L=40, W=16 -> L=180
    return { x1: labX(40), y1: labY(2), x2: labX(180), y2: labY(16) }
  }
  // Skilled: Ls = -20 + 5W => W=12 -> L=40, W=28 -> L=120
  return { x1: labX(40), y1: labY(12), x2: labX(120), y2: labY(28) }
})
</script>

<template>
  <section
    id="sec-price-floor"
    class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 mb-1">
          <UBadge color="secondary" variant="subtle" size="sm">
            核心概念 · 價格下限
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          價格下限、剩餘與最低工資（Price Floor & Minimum Wage）
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetAll"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 當政府規定「價格不能低於某個水準」
      </div>
      這回輪到「冰淇淋製造商公會」走上街頭，抗議每支 <strong>$3</strong> 是割喉競爭、讓店家難以維生，要求政府立下法定最低售價——<strong>價格下限（Price Floor）</strong>。同樣的機制在現實中最著名的例子就是<strong>最低工資法（Minimum Wage）</strong>：雇主買勞動、勞工賣勞動，當法定時薪高於市場均衡時，誰受惠、誰又失去了工作？
    </div>

    <div class="mt-5">
      <UTabs
        v-model="activeTab"
        :items="tabItems"
        color="secondary"
        @update:model-value="markInteracted"
      />
    </div>

    <!-- TAB 1: Ice Cream Price Floor -->
    <div v-if="activeTab === 'ice-cream'" class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-sm font-semibold text-slate-800 dark:text-stone-200">法定價格下限（Price Floor）</span>
            <span class="text-base font-bold text-amber-700 dark:text-amber-300">${{ floorPrice.toFixed(2) }} / 支</span>
          </div>
          <USlider
            v-model="floorPrice"
            :min="1"
            :max="5"
            :step="0.25"
            color="secondary"
            @update:model-value="markInteracted"
          />
          <div class="flex flex-wrap gap-2 pt-1">
            <UButton
              size="xs"
              :color="floorPrice === 2 ? 'primary' : 'neutral'"
              :variant="floorPrice === 2 ? 'solid' : 'outline'"
              @click="floorPrice = 2; markInteracted()"
            >
              不具約束力（下限 $2）
            </UButton>
            <UButton
              size="xs"
              :color="floorPrice === 4 ? 'secondary' : 'neutral'"
              :variant="floorPrice === 4 ? 'solid' : 'outline'"
              @click="floorPrice = 4; markInteracted()"
            >
              具約束力（下限 $4）
            </UButton>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">實際市場成交價</div>
            <div class="mt-1 text-lg font-bold text-slate-900 dark:text-stone-100">${{ floorResult.marketPrice.toFixed(2) }}</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">實際成交量</div>
            <div class="mt-1 text-lg font-bold text-indigo-700 dark:text-indigo-300">{{ floorResult.quantityTraded }} 支</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">需求量 / 供給量</div>
            <div class="mt-1 text-sm font-bold text-slate-800 dark:text-stone-200">
              {{ floorResult.quantityDemanded }} / {{ floorResult.quantitySupplied }} 支
            </div>
          </div>
          <div
            class="rounded-xl border p-3"
            :class="floorResult.isBinding ? 'border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/35' : 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/35'"
          >
            <div class="text-xs" :class="floorResult.isBinding ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-emerald-300'">
              市場狀態
            </div>
            <div class="mt-1 text-sm font-bold" :class="floorResult.isBinding ? 'text-amber-900 dark:text-amber-200' : 'text-emerald-800 dark:text-emerald-300'">
              {{ floorResult.isBinding ? `過剩 ${floorResult.surplus} 支` : '正常均衡（無影響）' }}
            </div>
          </div>
        </div>

        <UAlert
          :color="floorResult.isBinding ? 'warning' : 'success'"
          variant="soft"
          :icon="floorResult.isBinding ? 'i-lucide-package-open' : 'i-lucide-check-circle-2'"
          :title="floorResult.isBinding ? '具約束力的下限造成供給過剩（Surplus）' : '下限低於均衡價 $3，不具約束力'"
          :description="floorResult.isBinding
            ? `售價被迫維持在 $${floorResult.marketPrice.toFixed(2)}，店家想賣 ${floorResult.quantitySupplied} 支但買家只願買 ${floorResult.quantityDemanded} 支，產生 ${floorResult.surplus} 支賣不出去的剩餘。部分賣家即使想降價清庫存也不合法。`
            : '均衡價 $3 已經高於法定下限，價格不會掉到下限以下，市場仍維持 100 支的均衡成交量。'"
        />
      </div>

      <div class="lg:col-span-7 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg viewBox="0 0 400 265" class="w-full h-auto max-w-full select-none">
            <line x1="56" y1="226" x2="372" y2="226" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line x1="56" y1="226" x2="56" y2="26" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <text x="56" y="18" text-anchor="middle" font-size="11" fill="var(--econ-svg-text)" font-weight="600">價格 ($)</text>
            <text x="368" y="248" text-anchor="end" font-size="11" fill="var(--econ-svg-text)" font-weight="600">數量 (支)</text>

            <g v-for="p in [1, 2, 3, 4, 5]" :key="'fp-' + p">
              <line x1="52" :y1="icY(p)" x2="56" :y2="icY(p)" stroke="var(--econ-svg-muted-slate)" />
              <text x="46" :y="icY(p) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted-slate)">${{ p }}</text>
            </g>
            <g v-for="q in [40, 80, 100, 120]" :key="'fq-' + q">
              <line :x1="icX(q)" y1="226" :x2="icX(q)" y2="230" stroke="var(--econ-svg-muted-slate)" />
              <text :x="icX(q)" y="244" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted-slate)">{{ q }}</text>
            </g>

            <!-- Supply & Demand -->
            <line :x1="icX(40)" :y1="icY(0)" :x2="icX(160)" :y2="icY(6)" stroke="#d97706" stroke-width="2.5" />
            <text :x="icX(148)" :y="icY(5.6)" font-size="12" fill="var(--econ-svg-amber-text)" font-weight="700">供給 S</text>

            <line :x1="icX(40)" :y1="icY(6)" :x2="icX(160)" :y2="icY(0)" stroke="#4f46e5" stroke-width="2.5" />
            <text :x="icX(148)" :y="icY(0.8)" font-size="12" fill="var(--econ-svg-indigo-text)" font-weight="700">需求 D</text>

            <!-- Equilibrium -->
            <circle :cx="icX(100)" :cy="icY(3)" r="5" fill="#10b981" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            <text :x="icX(100) + 8" :y="icY(3) + 14" font-size="11" fill="var(--econ-svg-emerald-text)" font-weight="600">均衡 ($3, 100)</text>

            <!-- Floor line -->
            <line
              x1="56"
              :y1="icY(floorPrice)"
              x2="365"
              :y2="icY(floorPrice)"
              stroke="#d97706"
              stroke-width="2.5"
              stroke-dasharray="7 4"
            />
            <text x="364" :y="icY(floorPrice) - 6" text-anchor="end" font-size="11" fill="var(--econ-svg-amber-text)" font-weight="700">
              價格下限 ${{ floorPrice.toFixed(2) }}
            </text>

            <!-- Surplus highlight -->
            <g v-if="floorResult.isBinding">
              <line
                :x1="icX(floorResult.quantityDemanded)"
                :y1="icY(floorPrice)"
                :x2="icX(floorResult.quantitySupplied)"
                :y2="icY(floorPrice)"
                stroke="#d97706"
                stroke-width="5"
                stroke-linecap="round"
              />
              <line :x1="icX(floorResult.quantityDemanded)" :y1="icY(floorPrice)" :x2="icX(floorResult.quantityDemanded)" y2="226" stroke="#d97706" stroke-dasharray="3 3" />
              <line :x1="icX(floorResult.quantitySupplied)" :y1="icY(floorPrice)" :x2="icX(floorResult.quantitySupplied)" y2="226" stroke="#d97706" stroke-dasharray="3 3" />
              <circle :cx="icX(floorResult.quantityDemanded)" :cy="icY(floorPrice)" r="4.5" fill="#4f46e5" />
              <circle :cx="icX(floorResult.quantitySupplied)" :cy="icY(floorPrice)" r="4.5" fill="#d97706" />
              <text
                :x="(icX(floorResult.quantityDemanded) + icX(floorResult.quantitySupplied)) / 2"
                :y="icY(floorPrice) - 10"
                text-anchor="middle"
                font-size="11"
                fill="var(--econ-svg-amber-text)"
                font-weight="700"
              >
                剩餘 {{ floorResult.surplus }} 支
              </text>
            </g>
          </svg>
        </div>
      </div>
    </div>

    <!-- TAB 2: Minimum Wage -->
    <div v-else class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="text-xs font-semibold text-slate-600 dark:text-stone-400">選擇勞動市場族群：</div>
          <div class="flex flex-wrap gap-2">
            <UButton
              size="sm"
              :color="workerSegment === 'teenage' ? 'secondary' : 'neutral'"
              :variant="workerSegment === 'teenage' ? 'solid' : 'outline'"
              @click="workerSegment = 'teenage'; markInteracted()"
            >
              青少年／初階勞工（均衡 $8）
            </UButton>
            <UButton
              size="sm"
              :color="workerSegment === 'skilled' ? 'primary' : 'neutral'"
              :variant="workerSegment === 'skilled' ? 'solid' : 'outline'"
              @click="workerSegment = 'skilled'; markInteracted()"
            >
              高技術資深勞工（均衡 $24）
            </UButton>
          </div>
          <div class="flex items-center justify-between pt-2">
            <span class="text-sm font-semibold text-slate-800 dark:text-stone-200">法定最低工資（Minimum Wage）</span>
            <span class="text-base font-bold text-amber-700 dark:text-amber-300">${{ minWage.toFixed(2) }} / 時</span>
          </div>
          <USlider
            v-model="minWage"
            :min="6"
            :max="26"
            :step="0.5"
            color="secondary"
            @update:model-value="markInteracted"
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">實際受僱人數</div>
            <div class="mt-1 text-lg font-bold text-indigo-700 dark:text-indigo-300">{{ wageResult.employed }}k 人</div>
          </div>
          <div
            class="rounded-xl border p-3"
            :class="wageResult.isBinding ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/35' : 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/35'"
          >
            <div class="text-xs" :class="wageResult.isBinding ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'">
              勞動剩餘（失業人數）
            </div>
            <div class="mt-1 text-lg font-bold" :class="wageResult.isBinding ? 'text-rose-800 dark:text-rose-300' : 'text-emerald-800 dark:text-emerald-300'">
              {{ wageResult.unemployed }}k 人
            </div>
          </div>
        </div>

        <UAlert
          :color="wageResult.isBinding ? 'error' : 'success'"
          variant="soft"
          :icon="wageResult.isBinding ? 'i-lucide-users' : 'i-lucide-check-circle-2'"
          :title="wageResult.isBinding ? '具約束力的最低工資會造成部分勞工失業' : '對高技術勞工不具約束力'"
          :description="wageResult.isBinding
            ? `在時薪 $${wageResult.actualWage.toFixed(2)} 下，有 ${wageResult.laborSupplied}k 人願意工作，但企業只願僱用 ${wageResult.employed}k 人，造成 ${wageResult.unemployed}k 人失業（失業率 ${wageResult.unemploymentRate}%）。有工作者收入提高，但找不到工作者收入歸零。`
            : `高技術勞工的市場均衡時薪為 $${wageResult.equilibriumWage}，遠高於法定最低工資 $${wageResult.minimumWage.toFixed(2)}，因此最低工資法不會影響這個族群。`"
        />
      </div>

      <div class="lg:col-span-7 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg viewBox="0 0 400 265" class="w-full h-auto max-w-full select-none">
            <line x1="56" y1="226" x2="372" y2="226" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line x1="56" y1="226" x2="56" y2="26" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <text x="56" y="18" text-anchor="middle" font-size="11" fill="var(--econ-svg-text)" font-weight="600">時薪 ($)</text>
            <text x="368" y="248" text-anchor="end" font-size="11" fill="var(--econ-svg-text)" font-weight="600">勞動量 (千人)</text>

            <g v-for="w in [8, 16, 24]" :key="'w-' + w">
              <line x1="52" :y1="labY(w)" x2="56" :y2="labY(w)" stroke="var(--econ-svg-muted-slate)" />
              <text x="46" :y="labY(w) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted-slate)">${{ w }}</text>
            </g>

            <!-- Labor Supply & Demand -->
            <line
              :x1="laborSupplyEndpoints.x1"
              :y1="laborSupplyEndpoints.y1"
              :x2="laborSupplyEndpoints.x2"
              :y2="laborSupplyEndpoints.y2"
              stroke="#d97706"
              stroke-width="2.5"
            />
            <text :x="laborSupplyEndpoints.x2 - 4" :y="laborSupplyEndpoints.y2 - 6" text-anchor="end" font-size="11" fill="var(--econ-svg-amber-text)" font-weight="700">
              勞動供給 (勞工)
            </text>

            <line
              :x1="laborDemandEndpoints.x1"
              :y1="laborDemandEndpoints.y1"
              :x2="laborDemandEndpoints.x2"
              :y2="laborDemandEndpoints.y2"
              stroke="#4f46e5"
              stroke-width="2.5"
            />
            <text :x="laborDemandEndpoints.x2 - 4" :y="laborDemandEndpoints.y2 + 12" text-anchor="end" font-size="11" fill="var(--econ-svg-indigo-text)" font-weight="700">
              勞動需求 (企業)
            </text>

            <!-- Equilibrium -->
            <circle
              :cx="labX(wageResult.equilibriumEmployment)"
              :cy="labY(wageResult.equilibriumWage)"
              r="4.5"
              fill="#10b981"
            />

            <!-- Minimum Wage line -->
            <line
              x1="56"
              :y1="labY(minWage)"
              x2="365"
              :y2="labY(minWage)"
              stroke="#e11d48"
              stroke-width="2.2"
              stroke-dasharray="6 4"
            />
            <text x="364" :y="labY(minWage) - 6" text-anchor="end" font-size="11" fill="var(--econ-svg-rose-text)" font-weight="700">
              最低工資 ${{ minWage.toFixed(2) }}
            </text>

            <!-- Unemployment bar -->
            <g v-if="wageResult.isBinding">
              <line
                :x1="labX(wageResult.laborDemanded)"
                :y1="labY(minWage)"
                :x2="labX(wageResult.laborSupplied)"
                :y2="labY(minWage)"
                stroke="#e11d48"
                stroke-width="5"
                stroke-linecap="round"
              />
              <text
                :x="(labX(wageResult.laborDemanded) + labX(wageResult.laborSupplied)) / 2"
                :y="labY(minWage) - 10"
                text-anchor="middle"
                font-size="11"
                fill="var(--econ-svg-rose-text)"
                font-weight="700"
              >
                失業 {{ wageResult.unemployed }}k 人
              </text>
            </g>
          </svg>
        </div>

        <!-- Balanced Debate Summary -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-3">
            <div class="font-bold text-emerald-900 dark:text-emerald-200 mb-1">支持者觀點</div>
            <p class="text-slate-700 dark:text-stone-300 leading-relaxed">
              能直接提高在職低薪勞工的生活水準；若勞動需求彈性小，失業副作用相對有限，整體上仍有助於改善工作貧窮。
            </p>
          </div>
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30 p-3">
            <div class="font-bold text-rose-900 dark:text-rose-200 mb-1">反對者觀點</div>
            <p class="text-slate-700 dark:text-stone-300 leading-relaxed">
              會排擠最缺經驗的青少年就業與在職訓練機會、誘使高中生提前輟學求職，且領最低工資者有許多來自中產家庭打工族，脫貧精準度有限。
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
