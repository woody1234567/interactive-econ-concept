<script setup lang="ts">
import {
  evaluateGasolineShock,
  evaluatePriceCeiling,
  evaluateRentControl,
  type TimeHorizon
} from '~/utils/ch06Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref<'ice-cream' | 'gasoline' | 'rent'>('ice-cream')

const tabItems = [
  { label: '冰淇淋價格上限', value: 'ice-cream', icon: 'i-lucide-ice-cream-cone' },
  { label: '加油站排隊危機', value: 'gasoline', icon: 'i-lucide-fuel' },
  { label: '租金管制：短期 vs. 長期', value: 'rent', icon: 'i-lucide-building-2' }
]

// Tab 1: Ice-Cream Price Ceiling
const ceilingPrice = ref(2.0)
const ceilingResult = computed(() => evaluatePriceCeiling(ceilingPrice.value))

// Tab 2: Gasoline Shock
const oilShock = ref(2.0)
const gasCeiling = 3.5
const gasResult = computed(() => evaluateGasolineShock(oilShock.value, gasCeiling))

// Tab 3: Rent Control
const controlledRent = ref(900)
const rentHorizon = ref<TimeHorizon>('short-run')
const rentResult = computed(() => evaluateRentControl(controlledRent.value, rentHorizon.value))

function markInteracted() {
  emit('complete')
}

function resetAll() {
  ceilingPrice.value = 2.0
  oilShock.value = 2.0
  controlledRent.value = 900
  rentHorizon.value = 'short-run'
  markInteracted()
}

// SVG Coordinate helpers for Tab 1 (Q: 0..180, P: 0..6)
const icX = (q: number) => 56 + (q / 180) * 300
const icY = (p: number) => 226 - (p / 6) * 190

// SVG Coordinate helpers for Tab 2 (Q: 0..160, P: 0..6)
const gasX = (q: number) => 56 + (q / 160) * 300
const gasY = (p: number) => 226 - (p / 6) * 190

// SVG Coordinate helpers for Tab 3 (Q: 0..180, Rent: 400..2000)
const rentX = (q: number) => 56 + (q / 180) * 300
const rentY = (r: number) => 226 - ((r - 400) / 1600) * 190

const rentDemandLine = computed(() => {
  const s = rentResult.value.demandSlopePer100Rent
  const pTop = 1800
  const pBot = 600
  const qTop = Math.max(0, Math.min(180, 100 - s * ((pTop - 1200) / 100)))
  const qBot = Math.max(0, Math.min(180, 100 - s * ((pBot - 1200) / 100)))
  return { x1: rentX(qTop), y1: rentY(pTop), x2: rentX(qBot), y2: rentY(pBot) }
})

const rentSupplyLine = computed(() => {
  const s = rentResult.value.supplySlopePer100Rent
  const pTop = 1800
  const pBot = 600
  const qTop = Math.max(0, Math.min(180, 100 + s * ((pTop - 1200) / 100)))
  const qBot = Math.max(0, Math.min(180, 100 + s * ((pBot - 1200) / 100)))
  return { x1: rentX(qBot), y1: rentY(pBot), x2: rentX(qTop), y2: rentY(pTop) }
})
</script>

<template>
  <section
    id="sec-price-ceiling"
    class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">
            核心概念 · 價格上限
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          價格上限、短缺與配給機制（Price Ceiling）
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
    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 當政府規定「商品不能賣太貴」
      </div>
      炎熱的夏天裡，城鎮的冰淇淋市場原本靠自由競爭在每支 <strong>$3</strong>、成交 <strong>100 支</strong>達成均衡。然而「冰淇淋愛好者協會」抱怨 $3 太貴、不是人人吃得起，於是遊說市政府訂出法定最高售價——也就是<strong>價格上限（Price Ceiling）</strong>。表面上大家都能買到更便宜的冰淇淋，但當價格被硬生生壓在均衡點之下時，市場真的會變更好嗎？
    </div>

    <!-- Scenario Switcher Tabs -->
    <div class="mt-5">
      <UTabs
        v-model="activeTab"
        :items="tabItems"
        color="primary"
        @update:model-value="markInteracted"
      />
    </div>

    <!-- TAB 1: Ice Cream Price Ceiling -->
    <div v-if="activeTab === 'ice-cream'" class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-sm font-semibold text-slate-800 dark:text-stone-200">法定價格上限（Price Ceiling）</span>
            <span class="text-base font-bold text-rose-600 dark:text-rose-400">${{ ceilingPrice.toFixed(2) }} / 支</span>
          </div>
          <USlider
            v-model="ceilingPrice"
            :min="1"
            :max="5"
            :step="0.25"
            color="error"
            @update:model-value="markInteracted"
          />
          <div class="flex flex-wrap gap-2 pt-1">
            <UButton
              size="xs"
              :color="ceilingPrice === 4 ? 'primary' : 'neutral'"
              :variant="ceilingPrice === 4 ? 'solid' : 'outline'"
              @click="ceilingPrice = 4; markInteracted()"
            >
              不具約束力（上限 $4）
            </UButton>
            <UButton
              size="xs"
              :color="ceilingPrice === 2 ? 'error' : 'neutral'"
              :variant="ceilingPrice === 2 ? 'solid' : 'outline'"
              @click="ceilingPrice = 2; markInteracted()"
            >
              具約束力（上限 $2）
            </UButton>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">實際市場成交價</div>
            <div class="mt-1 text-lg font-bold text-slate-900 dark:text-stone-100">${{ ceilingResult.marketPrice.toFixed(2) }}</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">實際成交量</div>
            <div class="mt-1 text-lg font-bold text-indigo-700 dark:text-indigo-300">{{ ceilingResult.quantityTraded }} 支</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">需求量 / 供給量</div>
            <div class="mt-1 text-sm font-bold text-slate-800 dark:text-stone-200">
              {{ ceilingResult.quantityDemanded }} / {{ ceilingResult.quantitySupplied }} 支
            </div>
          </div>
          <div
            class="rounded-xl border p-3"
            :class="ceilingResult.isBinding ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/35' : 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/35'"
          >
            <div class="text-xs" :class="ceilingResult.isBinding ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'">
              市場狀態
            </div>
            <div
              class="mt-1 text-sm font-bold"
              :class="ceilingResult.isBinding ? 'text-rose-800 dark:text-rose-300' : 'text-emerald-800 dark:text-emerald-300'"
            >
              {{ ceilingResult.isBinding ? `短缺 ${ceilingResult.shortage} 支` : '正常均衡（無影響）' }}
            </div>
          </div>
        </div>

        <UAlert
          :color="ceilingResult.isBinding ? 'error' : 'success'"
          variant="soft"
          :icon="ceilingResult.isBinding ? 'i-lucide-alert-triangle' : 'i-lucide-check-circle-2'"
          :title="ceilingResult.isBinding ? '具約束力的上限造成短缺與非價格配給' : '上限高於均衡價 $3，不具約束力'"
          :description="ceilingResult.isBinding
            ? `售價被壓在 $${ceilingResult.marketPrice.toFixed(2)}，買家想買 ${ceilingResult.quantityDemanded} 支但店家只願賣 ${ceilingResult.quantitySupplied} 支，產生 ${ceilingResult.shortage} 支短缺。賣家開始透過「大排長龍」或「只賣親友熟客」來配給，浪費時間且未必公平。`
            : '市場均衡價 $3 本來就低於法定上限，因此供需力量會自然停在均衡點（$3、100 支），法規完全沒有產生作用。'"
        />
      </div>

      <div class="lg:col-span-7 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg viewBox="0 0 400 265" class="w-full h-auto max-w-full select-none">
            <!-- Axes -->
            <line x1="56" y1="226" x2="372" y2="226" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line x1="56" y1="226" x2="56" y2="26" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <text x="56" y="18" text-anchor="middle" font-size="11" fill="var(--econ-svg-text)" font-weight="600">價格 ($)</text>
            <text x="368" y="248" text-anchor="end" font-size="11" fill="var(--econ-svg-text)" font-weight="600">數量 (支)</text>

            <!-- Grid ticks -->
            <g v-for="p in [1, 2, 3, 4, 5]" :key="'p-' + p">
              <line x1="52" :y1="icY(p)" x2="56" :y2="icY(p)" stroke="var(--econ-svg-muted-slate)" />
              <text x="46" :y="icY(p) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted-slate)">${{ p }}</text>
            </g>
            <g v-for="q in [50, 100, 150]" :key="'q-' + q">
              <line :x1="icX(q)" y1="226" :x2="icX(q)" y2="230" stroke="var(--econ-svg-muted-slate)" />
              <text :x="icX(q)" y="244" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted-slate)">{{ q }}</text>
            </g>

            <!-- Supply & Demand Curves -->
            <line :x1="icX(25)" :y1="icY(0)" :x2="icX(175)" :y2="icY(6)" stroke="#d97706" stroke-width="2.5" />
            <text :x="icX(165)" :y="icY(5.3)" font-size="12" fill="var(--econ-svg-amber-text)" font-weight="700">供給 S</text>

            <line :x1="icX(25)" :y1="icY(6)" :x2="icX(175)" :y2="icY(0)" stroke="#4f46e5" stroke-width="2.5" />
            <text :x="icX(162)" :y="icY(0.8)" font-size="12" fill="var(--econ-svg-indigo-text)" font-weight="700">需求 D</text>

            <!-- Equilibrium marker -->
            <line :x1="56" :y1="icY(3)" :x2="icX(100)" :y2="icY(3)" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="4 3" />
            <line :x1="icX(100)" :y1="icY(3)" :x2="icX(100)" y2="226" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="4 3" />
            <circle :cx="icX(100)" :cy="icY(3)" r="5" fill="#10b981" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            <text :x="icX(100) + 8" :y="icY(3) - 6" font-size="11" fill="var(--econ-svg-emerald-text)" font-weight="600">均衡 ($3, 100)</text>

            <!-- Price Ceiling line -->
            <line
              x1="56"
              :y1="icY(ceilingPrice)"
              x2="365"
              :y2="icY(ceilingPrice)"
              stroke="#e11d48"
              stroke-width="2.5"
              stroke-dasharray="7 4"
            />
            <text x="364" :y="icY(ceilingPrice) - 6" text-anchor="end" font-size="11" fill="var(--econ-svg-rose-text)" font-weight="700">
              價格上限 ${{ ceilingPrice.toFixed(2) }}
            </text>

            <!-- Binding shortage visual -->
            <g v-if="ceilingResult.isBinding">
              <line
                :x1="icX(ceilingResult.quantitySupplied)"
                :y1="icY(ceilingPrice)"
                :x2="icX(ceilingResult.quantityDemanded)"
                :y2="icY(ceilingPrice)"
                stroke="#e11d48"
                stroke-width="5"
                stroke-linecap="round"
              />
              <line
                :x1="icX(ceilingResult.quantitySupplied)"
                :y1="icY(ceilingPrice)"
                :x2="icX(ceilingResult.quantitySupplied)"
                y2="226"
                stroke="#e11d48"
                stroke-dasharray="3 3"
              />
              <line
                :x1="icX(ceilingResult.quantityDemanded)"
                :y1="icY(ceilingPrice)"
                :x2="icX(ceilingResult.quantityDemanded)"
                y2="226"
                stroke="#e11d48"
                stroke-dasharray="3 3"
              />
              <circle :cx="icX(ceilingResult.quantitySupplied)" :cy="icY(ceilingPrice)" r="4.5" fill="#d97706" />
              <circle :cx="icX(ceilingResult.quantityDemanded)" :cy="icY(ceilingPrice)" r="4.5" fill="#4f46e5" />
              <text
                :x="(icX(ceilingResult.quantitySupplied) + icX(ceilingResult.quantityDemanded)) / 2"
                :y="icY(ceilingPrice) + 16"
                text-anchor="middle"
                font-size="11"
                fill="var(--econ-svg-rose-text)"
                font-weight="700"
              >
                短缺 {{ ceilingResult.shortage }} 支
              </text>
            </g>
          </svg>
        </div>
      </div>
    </div>

    <!-- TAB 2: Gasoline Lines (Supply Shock triggers ceiling) -->
    <div v-else-if="activeTab === 'gasoline'" class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="text-xs leading-relaxed text-slate-600 dark:text-stone-400">
            1970 年代初期，汽油市場原本在 <strong>$3.00</strong> 均衡，政府設下的 <strong>$3.50 價格上限</strong>原本毫無影響。但當國際原油價格暴漲，煉油成本上升使供給線大幅左移，原本不具約束力的上限瞬間變成瓶頸！
          </div>
          <div class="flex items-center justify-between pt-1">
            <span class="text-sm font-semibold text-slate-800 dark:text-stone-200">原油成本衝擊（供給左移幅度）</span>
            <span class="text-base font-bold text-amber-700 dark:text-amber-300">+${{ oilShock.toFixed(2) }} / 加侖</span>
          </div>
          <USlider
            v-model="oilShock"
            :min="0"
            :max="2.5"
            :step="0.25"
            color="secondary"
            @update:model-value="markInteracted"
          />
          <div class="flex flex-wrap gap-2">
            <UButton size="xs" variant="outline" color="neutral" @click="oilShock = 0; markInteracted()">
              危機前（無衝擊）
            </UButton>
            <UButton size="xs" variant="soft" color="error" @click="oilShock = 2.0; markInteracted()">
              石油危機爆發（+$2.00）
            </UButton>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">無管制應有均衡價</div>
            <div class="mt-1 text-lg font-bold text-slate-900 dark:text-stone-100">${{ gasResult.unregulatedPrice.toFixed(2) }}</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">管制下實際油價</div>
            <div class="mt-1 text-lg font-bold text-rose-600 dark:text-rose-400">${{ gasResult.marketPrice.toFixed(2) }}</div>
          </div>
        </div>

        <UAlert
          :color="gasResult.isBinding ? 'error' : 'success'"
          variant="soft"
          :icon="gasResult.isBinding ? 'i-lucide-fuel' : 'i-lucide-check-circle-2'"
          :title="gasResult.isBinding ? `加油站大排長龍：短缺 ${gasResult.shortage} 百萬加侖` : '目前價格上限不具約束力'"
          :description="gasResult.isBinding
            ? `若沒有管制，油價會自動漲到 $${gasResult.unregulatedPrice.toFixed(2)} 來出清市場；但 $3.50 的上限卡住價格，導致加油站嚴重缺油，駕駛人必須排隊數小時才能加到幾加侖油。`
            : '原油成本衝擊尚小，均衡油價仍在 $3.50 上限之下，加油站供應正常。'"
        />
      </div>

      <div class="lg:col-span-7 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg viewBox="0 0 400 265" class="w-full h-auto max-w-full select-none">
            <line x1="56" y1="226" x2="372" y2="226" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line x1="56" y1="226" x2="56" y2="26" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <text x="56" y="18" text-anchor="middle" font-size="11" fill="var(--econ-svg-text)" font-weight="600">油價 ($)</text>
            <text x="368" y="248" text-anchor="end" font-size="11" fill="var(--econ-svg-text)" font-weight="600">汽油量</text>

            <!-- Original S1 (dashed reference) -->
            <line :x1="gasX(40)" :y1="gasY(0)" :x2="gasX(160)" :y2="gasY(6)" stroke="var(--econ-svg-grid-slate)" stroke-width="2" stroke-dasharray="4 3" />
            <text :x="gasX(148)" :y="gasY(5.6)" font-size="11" fill="var(--econ-svg-muted-slate)">原供給 S₁</text>

            <!-- Shifted S2 -->
            <line
              :x1="gasX(Math.max(0, 40 - 20 * oilShock))"
              :y1="gasY(Math.max(0, oilShock - 2))"
              :x2="gasX(Math.min(160, 40 + 20 * (6 - oilShock)))"
              :y2="gasY(6)"
              stroke="#d97706"
              stroke-width="2.5"
            />
            <text :x="gasX(Math.min(150, 40 + 20 * (5.2 - oilShock)))" :y="gasY(5.4)" font-size="11" fill="var(--econ-svg-amber-text)" font-weight="700">
              新供給 S₂
            </text>

            <!-- Demand -->
            <line :x1="gasX(40)" :y1="gasY(6)" :x2="gasX(160)" :y2="gasY(0)" stroke="#4f46e5" stroke-width="2.5" />
            <text :x="gasX(145)" :y="gasY(0.8)" font-size="11" fill="var(--econ-svg-indigo-text)" font-weight="700">需求 D</text>

            <!-- Ceiling $3.50 -->
            <line x1="56" :y1="gasY(gasCeiling)" x2="365" :y2="gasY(gasCeiling)" stroke="#e11d48" stroke-width="2.2" stroke-dasharray="6 4" />
            <text x="364" :y="gasY(gasCeiling) - 6" text-anchor="end" font-size="11" fill="var(--econ-svg-rose-text)" font-weight="700">
              法定上限 $3.50
            </text>

            <!-- Unregulated equilibrium -->
            <circle :cx="gasX(gasResult.unregulatedQuantity)" :cy="gasY(gasResult.unregulatedPrice)" r="4.5" fill="#10b981" />

            <!-- Shortage highlight -->
            <g v-if="gasResult.isBinding">
              <line
                :x1="gasX(gasResult.quantitySupplied)"
                :y1="gasY(gasCeiling)"
                :x2="gasX(gasResult.quantityDemanded)"
                :y2="gasY(gasCeiling)"
                stroke="#e11d48"
                stroke-width="5"
                stroke-linecap="round"
              />
              <text
                :x="(gasX(gasResult.quantitySupplied) + gasX(gasResult.quantityDemanded)) / 2"
                :y="gasY(gasCeiling) + 16"
                text-anchor="middle"
                font-size="11"
                fill="var(--econ-svg-rose-text)"
                font-weight="700"
              >
                汽油短缺 {{ gasResult.shortage }}
              </text>
            </g>
          </svg>
        </div>
      </div>
    </div>

    <!-- TAB 3: Rent Control Short Run vs Long Run -->
    <div v-else class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="flex flex-wrap gap-2">
            <UButton
              size="sm"
              :color="rentHorizon === 'short-run' ? 'primary' : 'neutral'"
              :variant="rentHorizon === 'short-run' ? 'solid' : 'outline'"
              @click="rentHorizon = 'short-run'; markInteracted()"
            >
              短期（供需較無彈性）
            </UButton>
            <UButton
              size="sm"
              :color="rentHorizon === 'long-run' ? 'error' : 'neutral'"
              :variant="rentHorizon === 'long-run' ? 'solid' : 'outline'"
              @click="rentHorizon = 'long-run'; markInteracted()"
            >
              長期（供需富有彈性）
            </UButton>
          </div>
          <div class="flex items-center justify-between pt-2">
            <span class="text-sm font-semibold text-slate-800 dark:text-stone-200">管制月租金（原均衡 $1,200）</span>
            <span class="text-base font-bold text-rose-600 dark:text-rose-400">${{ controlledRent }}</span>
          </div>
          <USlider
            v-model="controlledRent"
            :min="700"
            :max="1400"
            :step="50"
            color="error"
            @update:model-value="markInteracted"
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">市場房源供給 / 需求</div>
            <div class="mt-1 text-sm font-bold text-slate-800 dark:text-stone-200">
              {{ rentResult.quantitySupplied }}k / {{ rentResult.quantityDemanded }}k 戶
            </div>
          </div>
          <div
            class="rounded-xl border p-3"
            :class="rentResult.isBinding ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/35' : 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/35'"
          >
            <div class="text-xs" :class="rentResult.isBinding ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'">
              租屋短缺規模
            </div>
            <div class="mt-1 text-lg font-bold" :class="rentResult.isBinding ? 'text-rose-800 dark:text-rose-300' : 'text-emerald-800 dark:text-emerald-300'">
              {{ rentResult.isBinding ? `${rentResult.shortage}k 戶` : '0 戶' }}
            </div>
          </div>
        </div>

        <UAlert
          :color="rentHorizon === 'long-run' && rentResult.isBinding ? 'error' : 'warning'"
          variant="soft"
          icon="i-lucide-building-2"
          :title="rentHorizon === 'short-run' ? '短期：短缺較小，看似只降低租金' : '長期：房源萎縮、屋況惡化與嚴重缺房'"
          :description="rentHorizon === 'short-run'
            ? '短期內房東無法立刻拆掉或新建公寓，租客也來不及搬家，因此供需都很陡峭（缺乏彈性），管制造成的短缺相對不明顯。'
            : '時間拉長後，建商不再蓋新房、房東也懶得修繕老屋（反正排隊想租的人一大堆）；低租金同時吸引更多人搬進城市獨居，導致龐大缺房、等待名單、房東歧視挑客與私下收賄。'"
        />
      </div>

      <div class="lg:col-span-7 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg viewBox="0 0 400 265" class="w-full h-auto max-w-full select-none">
            <line x1="56" y1="226" x2="372" y2="226" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line x1="56" y1="226" x2="56" y2="26" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <text x="56" y="18" text-anchor="middle" font-size="11" fill="var(--econ-svg-text)" font-weight="600">月租金 ($)</text>
            <text x="368" y="248" text-anchor="end" font-size="11" fill="var(--econ-svg-text)" font-weight="600">公寓數量 (千戶)</text>

            <g v-for="r in [800, 1200, 1600]" :key="'r-' + r">
              <line x1="52" :y1="rentY(r)" x2="56" :y2="rentY(r)" stroke="var(--econ-svg-muted-slate)" />
              <text x="46" :y="rentY(r) + 4" text-anchor="end" font-size="10" fill="var(--econ-svg-muted-slate)">${{ r }}</text>
            </g>

            <!-- Supply & Demand -->
            <line
              :x1="rentSupplyLine.x1"
              :y1="rentSupplyLine.y1"
              :x2="rentSupplyLine.x2"
              :y2="rentSupplyLine.y2"
              stroke="#d97706"
              stroke-width="2.5"
            />
            <text :x="rentSupplyLine.x2 + 6" :y="rentSupplyLine.y2 + 6" font-size="11" fill="var(--econ-svg-amber-text)" font-weight="700">
              供給 S
            </text>

            <line
              :x1="rentDemandLine.x1"
              :y1="rentDemandLine.y1"
              :x2="rentDemandLine.x2"
              :y2="rentDemandLine.y2"
              stroke="#4f46e5"
              stroke-width="2.5"
            />
            <text :x="rentDemandLine.x2 + 6" :y="rentDemandLine.y2" font-size="11" fill="var(--econ-svg-indigo-text)" font-weight="700">
              需求 D
            </text>

            <!-- Equilibrium -->
            <circle :cx="rentX(100)" :cy="rentY(1200)" r="4.5" fill="#10b981" />

            <!-- Controlled Rent Line -->
            <line
              x1="56"
              :y1="rentY(controlledRent)"
              x2="365"
              :y2="rentY(controlledRent)"
              stroke="#e11d48"
              stroke-width="2.2"
              stroke-dasharray="6 4"
            />
            <text x="364" :y="rentY(controlledRent) - 6" text-anchor="end" font-size="11" fill="var(--econ-svg-rose-text)" font-weight="700">
              管制租金 ${{ controlledRent }}
            </text>

            <!-- Shortage Segment -->
            <g v-if="rentResult.isBinding">
              <line
                :x1="rentX(rentResult.quantitySupplied)"
                :y1="rentY(controlledRent)"
                :x2="rentX(rentResult.quantityDemanded)"
                :y2="rentY(controlledRent)"
                stroke="#e11d48"
                stroke-width="5"
                stroke-linecap="round"
              />
              <text
                :x="(rentX(rentResult.quantitySupplied) + rentX(rentResult.quantityDemanded)) / 2"
                :y="rentY(controlledRent) + 16"
                text-anchor="middle"
                font-size="11"
                fill="var(--econ-svg-rose-text)"
                font-weight="700"
              >
                短缺 {{ rentResult.shortage }}k 戶
              </text>
            </g>
          </svg>
        </div>
      </div>
    </div>
  </section>
</template>
