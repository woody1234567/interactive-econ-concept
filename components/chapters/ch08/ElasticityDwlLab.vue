<script setup lang="ts">
import {
  calculateElasticityMarket,
  formatCh08Currency
} from '~/utils/ch08Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const demandElasticity = ref(1.0)
const supplyElasticity = ref(1.0)
const fixedTax = ref(20)

const market = computed(() =>
  calculateElasticityMarket(demandElasticity.value, supplyElasticity.value, fixedTax.value)
)

watch([demandElasticity, supplyElasticity, fixedTax], () => emit('complete'))

interface Preset {
  id: string
  label: string
  ed: number
  es: number
  note: string
}

const presets: Preset[] = [
  { id: 'inelastic-s', label: '缺乏彈性供給', ed: 1.0, es: 0.35, note: '供給曲線陡峭，賣方難以減產，無謂損失較小。' },
  { id: 'elastic-s', label: '高彈性供給', ed: 1.0, es: 2.6, note: '供給曲線平坦，賣方對稅後降價反應劇烈，無謂損失明顯放大。' },
  { id: 'inelastic-d', label: '缺乏彈性需求（如牛奶）', ed: 0.35, es: 1.0, note: '必需品買家難以替代，交易量縮水有限，無謂損失較小。' },
  { id: 'elastic-d', label: '高彈性需求（如啤酒）', ed: 2.6, es: 1.0, note: '替代品多、買家對漲價敏感，交易量大幅萎縮，無謂損失龐大。' }
]

const activeNote = ref('自由拖曳供給與需求彈性滑桿，或點選上方經典情境，觀察相同稅額下無謂損失三角形的變化。')

function applyPreset(p: Preset) {
  demandElasticity.value = p.ed
  supplyElasticity.value = p.es
  activeNote.value = p.note
  emit('complete')
}

function resetLab() {
  demandElasticity.value = 1.0
  supplyElasticity.value = 1.0
  fixedTax.value = 20
  activeNote.value = '自由拖曳供給與需求彈性滑桿，或點選上方經典情境，觀察相同稅額下無謂損失三角形的變化。'
}

// SVG Coordinate helpers (anchor Q1=100, P1=50)
const pad = { left: 48, right: 20, top: 20, bottom: 38 }
const plotW = 400 - pad.left - pad.right
const plotH = 250 - pad.top - pad.bottom
const maxQ = 180
const maxP = 110

function sx(q: number) {
  return pad.left + (Math.max(0, Math.min(maxQ, q)) / maxQ) * plotW
}

function sy(p: number) {
  return pad.top + (1 - Math.max(0, Math.min(maxP, p)) / maxP) * plotH
}

// Clipped curve endpoints inside [0..maxQ] x [0..maxP]
const demandSegment = computed(() => {
  const { demandIntercept: a, demandSlope: b } = market.value.params
  const qStart = a > maxP ? (a - maxP) / b : 0
  const pStart = a - b * qStart
  const qEnd = Math.min(maxQ, a / b)
  const pEnd = a - b * qEnd
  return { x1: sx(qStart), y1: sy(pStart), x2: sx(qEnd), y2: sy(pEnd) }
})

const supplySegment = computed(() => {
  const { supplyIntercept: c, supplySlope: d } = market.value.params
  const qStart = c < 0 ? -c / d : 0
  const pStart = c + d * qStart
  const qEnd = Math.min(maxQ, (maxP - c) / d)
  const pEnd = c + d * qEnd
  return { x1: sx(qStart), y1: sy(pStart), x2: sx(qEnd), y2: sy(pEnd) }
})

const dwlPoints = computed(() => {
  const w = market.value.welfare
  return `${sx(w.taxQuantity)},${sy(w.buyerPrice)} ${sx(w.noTaxQuantity)},${sy(w.noTaxPrice)} ${sx(w.taxQuantity)},${sy(w.sellerPrice)}`
})

const revPoints = computed(() => {
  const w = market.value.welfare
  return `${sx(0)},${sy(w.buyerPrice)} ${sx(w.taxQuantity)},${sy(w.buyerPrice)} ${sx(w.taxQuantity)},${sy(w.sellerPrice)} ${sx(0)},${sy(w.sellerPrice)}`
})

// Case Study Tabs: Labor Tax Debate
const laborTab = ref('inelastic')
const laborTabs = [
  { label: '缺乏彈性派（支持較大政府）', value: 'inelastic', icon: 'i-lucide-building-2' },
  { label: '高彈性派（主張精簡政府）', value: 'elastic', icon: 'i-lucide-scale' }
]
</script>

<template>
  <section
    id="sec-elasticity-dwl"
    class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 mb-1">
          <UBadge color="warning" variant="subtle" size="sm">關鍵決定因素 · 彈性與行為扭曲</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          彈性決定代價大小與勞動稅之辯（The Determinants of the Deadweight Loss）
        </h2>
        <p class="mt-1 text-sm text-slate-600 dark:text-stone-400">
          相同的稅額，為什麼在某些市場只造成輕微摩擦，在另一些市場卻讓交易幾乎腰斬？關鍵就在供給與需求的價格彈性。
        </p>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start shrink-0"
        @click="resetLab"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 為什麼對牛奶課稅與對啤酒課稅截然不同？
      </div>
      無謂損失之所以產生，是因為課稅改變了價格誘因，促使買家少買、賣家少賣。<strong>價格彈性（Price Elasticity）</strong>衡量的正是「人們對價格變動有多敏感」。面對每天必喝的牛奶，漲價後消費者仍會繼續買，交易量縮水有限；但面對替代選擇眾多的啤酒，漲價會讓消費者迅速轉買其他飲品，交易量大幅崩跌。因此，<strong>供給與需求越有彈性，課稅造成的無謂損失就越大</strong>。
    </div>

    <!-- Preset Buttons -->
    <div class="flex flex-wrap gap-2">
      <UButton
        v-for="p in presets"
        :key="p.id"
        size="xs"
        variant="soft"
        color="primary"
        @click="applyPreset(p)"
      >
        {{ p.label }}
      </UButton>
    </div>

    <!-- Interactive Split Lab -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- SVG -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3 sm:p-4">
        <svg
          viewBox="0 0 400 250"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="彈性與無謂損失關係圖"
        >
          <!-- Tax Revenue & DWL -->
          <polygon :points="revPoints" fill="#34d399" fill-opacity="0.32" />
          <polygon :points="dwlPoints" fill="#f43f5e" fill-opacity="0.58" />

          <!-- Axes -->
          <line :x1="pad.left" :y1="pad.top" :x2="pad.left" :y2="250 - pad.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <line :x1="pad.left" :y1="250 - pad.bottom" :x2="400 - pad.right" :y2="250 - pad.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

          <!-- Demand & Supply -->
          <line
            :x1="demandSegment.x1"
            :y1="demandSegment.y1"
            :x2="demandSegment.x2"
            :y2="demandSegment.y2"
            stroke="#4f46e5"
            stroke-width="2.5"
          />
          <line
            :x1="supplySegment.x1"
            :y1="supplySegment.y1"
            :x2="supplySegment.x2"
            :y2="supplySegment.y2"
            stroke="#d97706"
            stroke-width="2.5"
          />

          <!-- Equilibrium & Tax Wedge -->
          <line
            :x1="sx(market.welfare.noTaxQuantity)"
            :y1="sy(market.welfare.noTaxPrice)"
            :x2="sx(market.welfare.noTaxQuantity)"
            :y2="250 - pad.bottom"
            stroke="var(--econ-svg-muted-slate)"
            stroke-dasharray="3 3"
          />
          <line
            :x1="sx(market.welfare.taxQuantity)"
            :y1="sy(market.welfare.buyerPrice)"
            :x2="sx(market.welfare.taxQuantity)"
            :y2="sy(market.welfare.sellerPrice)"
            stroke="var(--econ-svg-axis)"
            stroke-width="3"
          />
          <circle :cx="sx(market.welfare.noTaxQuantity)" :cy="sy(market.welfare.noTaxPrice)" r="4" fill="var(--econ-svg-text)" />
          <circle :cx="sx(market.welfare.taxQuantity)" :cy="sy(market.welfare.buyerPrice)" r="3.5" fill="#4f46e5" />
          <circle :cx="sx(market.welfare.taxQuantity)" :cy="sy(market.welfare.sellerPrice)" r="3.5" fill="#d97706" />

          <!-- Labels -->
          <text :x="sx(market.welfare.noTaxQuantity)" :y="250 - pad.bottom + 15" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-semibold">Q₁=100</text>
          <text :x="sx(market.welfare.taxQuantity)" :y="250 - pad.bottom + 27" text-anchor="middle" class="fill-rose-700 dark:fill-rose-300 text-[10px] font-bold">Q₂={{ market.welfare.taxQuantity }}</text>
          <text :x="pad.left - 6" :y="pad.top - 5" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px] font-semibold">價格</text>
          <text :x="400 - pad.right" :y="250 - 8" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px] font-semibold">數量</text>
          <text
            :x="sx((market.welfare.taxQuantity + market.welfare.noTaxQuantity) / 2)"
            :y="sy(market.welfare.noTaxPrice) - 18"
            text-anchor="middle"
            class="fill-rose-800 dark:fill-rose-300 text-[11px] font-bold"
          >
            DWL = {{ formatCh08Currency(market.welfare.deadweightLoss) }}
          </text>
        </svg>
        <p class="mt-2 text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          {{ activeNote }}
        </p>
      </div>

      <!-- Sliders & Live Metrics -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-4">
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs sm:text-sm">
              <span class="font-semibold text-indigo-800 dark:text-indigo-300">需求價格彈性 |E_D|</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ demandElasticity.toFixed(2) }}</span>
            </div>
            <USlider v-model="demandElasticity" :min="0.25" :max="3.0" :step="0.05" color="primary" />
          </div>

          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs sm:text-sm">
              <span class="font-semibold text-amber-800 dark:text-amber-300">供給價格彈性 E_S</span>
              <span class="font-mono font-bold text-amber-700 dark:text-amber-300">{{ supplyElasticity.toFixed(2) }}</span>
            </div>
            <USlider v-model="supplyElasticity" :min="0.25" :max="3.0" :step="0.05" color="warning" />
          </div>

          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs sm:text-sm">
              <span class="font-semibold text-slate-700 dark:text-stone-300">固定稅額 T</span>
              <span class="font-mono font-bold text-slate-800 dark:text-stone-200">${{ fixedTax }}</span>
            </div>
            <USlider v-model="fixedTax" :min="5" :max="35" :step="5" color="neutral" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/35 p-3">
            <div class="text-xs text-rose-700 dark:text-rose-300 font-medium">無謂損失（DWL）</div>
            <div class="text-lg font-bold text-rose-900 dark:text-rose-200 mt-0.5">{{ formatCh08Currency(market.welfare.deadweightLoss) }}</div>
            <div class="text-[11px] text-rose-700/80 dark:text-rose-300/80">減少 {{ market.welfare.quantityReduction }} 單位交易</div>
          </div>
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/35 p-3">
            <div class="text-xs text-emerald-700 dark:text-emerald-300 font-medium">政府稅收</div>
            <div class="text-lg font-bold text-emerald-900 dark:text-emerald-200 mt-0.5">{{ formatCh08Currency(market.welfare.taxRevenue) }}</div>
            <div class="text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
              買方分攤 {{ market.welfare.buyerTaxSharePct }}% · 賣方 {{ market.welfare.sellerTaxSharePct }}%
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Case Study: The Deadweight Loss Debate (Labor Tax) -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
      <div class="flex items-center gap-2">
        <UIcon name="i-lucide-briefcase" class="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
          延伸專題：勞動稅與「政府規模該多大」的世紀辯論
        </h3>
      </div>
      <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 leading-relaxed">
        在現代經濟體中，最重要的稅收來源是<strong>勞動所得稅</strong>（包含個人所得稅、社會安全與醫療保險薪資稅等）。合計起來，一般勞工多賺最後一塊錢所面對的<strong>邊際稅率（Marginal Tax Rate）</strong>往往高達約 <strong>40%</strong>。這 40% 的勞動稅究竟造成很小的扭曲，還是龐大的無謂損失？經濟學家的分歧核心就在於「勞動供給彈性有多大」：
      </p>

      <UTabs v-model="laborTab" :items="laborTabs" color="primary" variant="pill" size="sm" />

      <div v-if="laborTab === 'inelastic'" class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-white dark:bg-stone-900 p-4 text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-2">
        <div class="font-bold text-indigo-800 dark:text-indigo-300">觀點一：勞動供給缺乏彈性 → 無謂損失很小</div>
        <p class="leading-relaxed">
          這派經濟學家認為，大多數成年人無論稅後薪資高低，為了養家活口與職涯發展，本來就會維持每週全職工作。若勞動供給曲線近乎垂直，40% 的勞動稅只會讓工時微幅減少，無謂損失相當有限，因此政府提供公共服務與社會安全網的「效率代價」並沒有想像中那麼高。
        </p>
      </div>

      <div v-else class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-white dark:bg-stone-900 p-4 text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-2">
        <div class="font-bold text-amber-800 dark:text-amber-300">觀點二：勞動供給具有彈性 → 無謂損失龐大</div>
        <p class="leading-relaxed">
          這派經濟學家指出，即使部分全職上班族工時固定，仍有四大族群對稅後薪資高度敏感：
        </p>
        <ul class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          <li class="rounded-lg bg-amber-50/70 dark:bg-amber-950/35 p-2.5 border border-amber-100 dark:border-amber-900/60">
            <strong>加班與工時調整：</strong>許多工作者可自行決定是否加班或接案，稅率越高、加班意願越低。
          </li>
          <li class="rounded-lg bg-amber-50/70 dark:bg-amber-950/35 p-2.5 border border-amber-100 dark:border-amber-900/60">
            <strong>家庭第二收入者：</strong>育兒家庭會在「出外工作的稅後薪水」與「留家照顧孩子（省下托育費）」之間權衡。
          </li>
          <li class="rounded-lg bg-amber-50/70 dark:bg-amber-950/35 p-2.5 border border-amber-100 dark:border-amber-900/60">
            <strong>銀髮族退休決策：</strong>高勞動稅會促使接近退休年齡的人提早退出職場，或放棄退休後兼職。
          </li>
          <li class="rounded-lg bg-amber-50/70 dark:bg-amber-950/35 p-2.5 border border-amber-100 dark:border-amber-900/60">
            <strong>地下經濟（Underground Economy）：</strong>高稅負會誘使部分人轉向現金逃稅或非法交易，逃避申報所得。
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
