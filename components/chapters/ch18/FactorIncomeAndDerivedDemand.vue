<script setup lang="ts">
import { computed, ref } from 'vue'
import { simulateDerivedDemand, formatCh18Currency } from '~/utils/ch18Economy'

const emit = defineEmits<{ (e: 'complete'): void }>()

const activeIndustry = ref<'software' | 'gas'>('software')
const goodsShift = ref(0)

const industryTabs = [
  { label: '軟體科技公司', value: 'software', icon: 'i-lucide-laptop' },
  { label: '社區加油站', value: 'gas', icon: 'i-lucide-fuel' }
]

const industryDetails = {
  software: {
    outputName: '電腦軟體與熱門遊戲',
    labor: '程式設計師的開發與除錯時間',
    land: '辦公室與資料中心所占用的土地空間',
    capital: '辦公大樓、伺服器與電腦硬體設備',
    marketValueNote: '消費者願意為一款好用的軟體或熱門遊戲支付高價，讓程式設計師的邊際貢獻價值大幅提升。'
  },
  gas: {
    outputName: '汽油零售與加油服務',
    labor: '加油員操作油槍與清潔擋風玻璃的時間',
    land: '加油站坐落的實體地坪與車道空間',
    capital: '地下儲油槽、加油機、雨棚與收銀系統',
    marketValueNote: '消費者對加油服務本身願意額外支付的金額有限，因此對應的勞動邊際價值相對較低。'
  }
}

const presets = [
  { label: '基準均衡', shift: 0, color: 'neutral' as const },
  { label: '蘋果養生爆紅（需求大增）', shift: 4.5, color: 'primary' as const },
  { label: '蘋果熱潮消退（需求下降）', shift: -3.6, color: 'warning' as const }
]

const sim = computed(() => simulateDerivedDemand(goodsShift.value))

// Goods SVG mapping: Q in [0, 200], P in [0, 28]
const gx = (q: number) => 46 + (Math.max(0, Math.min(200, q)) / 200) * 246
const gy = (p: number) => 204 - (Math.max(0, Math.min(28, p)) / 28) * 172

// Labor SVG mapping: L in [0, 200], W in [0, 1200]
const lx = (l: number) => 46 + (Math.max(0, Math.min(200, l)) / 200) * 246
const ly = (w: number) => 204 - (Math.max(0, Math.min(1200, w)) / 1200) * 172

const goodsDemandLine = (intercept: number) => {
  const qStart = Math.max(0, (intercept - 26) / 0.1)
  const qEnd = Math.min(200, intercept / 0.1)
  return {
    x1: gx(qStart),
    y1: gy(intercept - 0.1 * qStart),
    x2: gx(qEnd),
    y2: gy(Math.max(0, intercept - 0.1 * qEnd))
  }
}

const laborDemandLine = (intercept: number) => {
  const lStart = Math.max(0, (intercept - 1150) / 5)
  const lEnd = Math.min(200, intercept / 5)
  return {
    x1: lx(lStart),
    y1: ly(intercept - 5 * lStart),
    x2: lx(lEnd),
    y2: ly(Math.max(0, intercept - 5 * lEnd))
  }
}

const baseGoodsD = computed(() => goodsDemandLine(20))
const curGoodsD = computed(() => goodsDemandLine(sim.value.goodsDemandIntercept))
const baseLaborD = computed(() => laborDemandLine(1000))
const curLaborD = computed(() => laborDemandLine(sim.value.laborDemandIntercept))

function applyPreset(shift: number) {
  goodsShift.value = shift
  emit('complete')
}

function onSliderChange(val: number | undefined) {
  if (typeof val === 'number') {
    goodsShift.value = val
    emit('complete')
  }
}

function resetLab() {
  goodsShift.value = 0
  activeIndustry.value = 'software'
}
</script>

<template>
  <section id="sec-derived-demand" class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">核心概念 · 生產要素與衍生需求</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">雙市場連動</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          所得如何分配？從商品市場到衍生需求
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto shrink-0"
        @click="resetLab"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 為什麼工程師薪水比加油員高？
      </div>
      畢業後踏入職場，你很快會發現一個現象：軟體工程師的收入遠高於加油站員工。世上並沒有法律強制規定工程師必須領高薪，也沒有道德準則宣稱哪一份工作更值得回報。在現代經濟體中，全國總所得約有<strong>三分之二（約 70%）</strong>以薪資與福利形式流向勞動者，其餘則以地租、利潤與利息流向土地與資本擁有者。這一切分配的秘密，都藏在「<strong>生產要素市場（Markets for the Factors of Production）</strong>」的供給與需求之中。
    </div>

    <!-- Three factors breakdown -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200">
          三大生產要素拆解：勞動（Labor）、土地（Land）、資本（Capital）
        </h3>
        <UTabs
          v-model="activeIndustry"
          :items="industryTabs"
          size="xs"
          :content="false"
          @update:model-value="emit('complete')"
        />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div class="rounded-xl bg-white dark:bg-stone-900 border border-indigo-200/80 dark:border-indigo-800/60 p-3 min-w-0">
          <div class="flex items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300 mb-1">
            <UIcon name="i-lucide-users" class="w-4 h-4 shrink-0" />
            勞動（Labor）
          </div>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">{{ industryDetails[activeIndustry].labor }}</p>
        </div>
        <div class="rounded-xl bg-white dark:bg-stone-900 border border-emerald-200/80 dark:border-emerald-800/60 p-3 min-w-0">
          <div class="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 mb-1">
            <UIcon name="i-lucide-map-pin" class="w-4 h-4 shrink-0" />
            土地（Land）
          </div>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">{{ industryDetails[activeIndustry].land }}</p>
        </div>
        <div class="rounded-xl bg-white dark:bg-stone-900 border border-amber-200/80 dark:border-amber-800/60 p-3 min-w-0">
          <div class="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300 mb-1">
            <UIcon name="i-lucide-wrench" class="w-4 h-4 shrink-0" />
            資本（Capital）
          </div>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">{{ industryDetails[activeIndustry].capital }}</p>
        </div>
      </div>

      <p class="mt-3 text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
        <strong class="text-slate-800 dark:text-stone-200">產出市場連結（{{ industryDetails[activeIndustry].outputName }}）：</strong>
        {{ industryDetails[activeIndustry].marketValueNote }}
      </p>
    </div>

    <!-- Derived Demand Dual SVG Lab -->
    <div class="mt-5">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <div>
          <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
            互動實驗 · 衍生需求（Derived Demand）雙市場傳導
          </h3>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
            廠商對採果工人的需求，並非為了「消費工人」，而是衍生自「在另一個市場販售蘋果」的決策。調整左方蘋果市場需求，觀察右方勞動市場如何連動。
          </p>
        </div>
      </div>

      <div class="flex flex-wrap gap-2 mb-4">
        <UButton
          v-for="p in presets"
          :key="p.label"
          :color="goodsShift === p.shift ? 'primary' : p.color"
          :variant="goodsShift === p.shift ? 'solid' : 'soft'"
          size="xs"
          @click="applyPreset(p.shift)"
        >
          {{ p.label }}
        </UButton>
      </div>

      <div class="mb-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">
            蘋果市場需求衝擊（Δ 需求截距）
          </span>
          <UBadge :color="goodsShift > 0 ? 'success' : goodsShift < 0 ? 'error' : 'neutral'" variant="subtle" size="sm">
            {{ goodsShift > 0 ? `+${goodsShift.toFixed(1)}（需求增加）` : goodsShift < 0 ? `${goodsShift.toFixed(1)}（需求減少）` : '0.0（基準均衡）' }}
          </UBadge>
        </div>
        <USlider
          :model-value="goodsShift"
          :min="-5.4"
          :max="5.4"
          :step="0.9"
          color="primary"
          @update:model-value="onSliderChange"
        />
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- Panel A: Market for Apples -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 min-w-0">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-xs sm:text-sm font-bold text-slate-800 dark:text-stone-200">(a) 蘋果商品市場</span>
            <UBadge color="primary" variant="soft" size="xs">
              P* = {{ formatCh18Currency(sim.goodsShifted.price) }} · Q* = {{ sim.goodsShifted.quantity }}
            </UBadge>
          </div>
          <svg viewBox="0 0 320 235" class="w-full h-auto max-w-full select-none" role="img" aria-label="蘋果商品市場供需圖">
            <!-- Axes -->
            <line x1="46" y1="24" x2="46" y2="204" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line x1="46" y1="204" x2="300" y2="204" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <text x="12" y="20" font-size="11" font-weight="600" fill="var(--econ-svg-text)">價格 P ($)</text>
            <text x="218" y="226" font-size="11" font-weight="600" fill="var(--econ-svg-text)">蘋果數量 Q</text>

            <!-- Supply S -->
            <line :x1="gx(0)" :y1="gy(2)" :x2="gx(200)" :y2="gy(18)" stroke="#d97706" stroke-width="2.5" />
            <text :x="gx(176)" :y="gy(19.2)" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">供給 S</text>

            <!-- Base Demand D1 -->
            <line
              :x1="baseGoodsD.x1"
              :y1="baseGoodsD.y1"
              :x2="baseGoodsD.x2"
              :y2="baseGoodsD.y2"
              stroke="#6366f1"
              :stroke-width="goodsShift === 0 ? 2.5 : 1.5"
              :stroke-dasharray="goodsShift === 0 ? undefined : '4 4'"
              :opacity="goodsShift === 0 ? 1 : 0.5"
            />
            <text :x="gx(152)" :y="gy(5.6)" font-size="11" font-weight="700" fill="#4f46e5">D₁</text>

            <!-- Shifted Demand D2 -->
            <line
              v-if="goodsShift !== 0"
              :x1="curGoodsD.x1"
              :y1="curGoodsD.y1"
              :x2="curGoodsD.x2"
              :y2="curGoodsD.y2"
              stroke="#4f46e5"
              stroke-width="2.8"
            />
            <text
              v-if="goodsShift !== 0"
              :x="Math.min(278, gx(sim.goodsShifted.quantity + 35))"
              :y="Math.max(38, gy(Math.max(2, sim.goodsShifted.price - 3.5)))"
              font-size="11"
              font-weight="700"
              fill="var(--econ-svg-indigo-text)"
            >
              D₂
            </text>

            <!-- Base Equilibrium -->
            <line
              :x1="46"
              :y1="gy(sim.goodsBase.price)"
              :x2="gx(sim.goodsBase.quantity)"
              :y2="gy(sim.goodsBase.price)"
              stroke="var(--econ-svg-muted-slate)"
              stroke-width="1"
              stroke-dasharray="3 3"
            />
            <circle :cx="gx(sim.goodsBase.quantity)" :cy="gy(sim.goodsBase.price)" r="4" fill="var(--econ-svg-muted-slate)" />

            <!-- Current Equilibrium -->
            <line
              :x1="46"
              :y1="gy(sim.goodsShifted.price)"
              :x2="gx(sim.goodsShifted.quantity)"
              :y2="gy(sim.goodsShifted.price)"
              stroke="#10b981"
              stroke-width="1.4"
              stroke-dasharray="4 3"
            />
            <line
              :x1="gx(sim.goodsShifted.quantity)"
              :y1="gy(sim.goodsShifted.price)"
              :x2="gx(sim.goodsShifted.quantity)"
              :y2="204"
              stroke="#10b981"
              stroke-width="1.4"
              stroke-dasharray="4 3"
            />
            <circle :cx="gx(sim.goodsShifted.quantity)" :cy="gy(sim.goodsShifted.price)" r="5.5" fill="#059669" />
            <text x="6" :y="gy(sim.goodsShifted.price) + 4" font-size="11" font-weight="700" fill="var(--econ-svg-emerald-text)">
              ${{ sim.goodsShifted.price.toFixed(1) }}
            </text>
          </svg>
        </div>

        <!-- Panel B: Market for Apple Pickers -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 min-w-0">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-xs sm:text-sm font-bold text-slate-800 dark:text-stone-200">(b) 採果工人勞動市場</span>
            <UBadge color="success" variant="soft" size="xs">
              W* = {{ formatCh18Currency(sim.laborShifted.price) }} · L* = {{ sim.laborShifted.quantity }}
            </UBadge>
          </div>
          <svg viewBox="0 0 320 235" class="w-full h-auto max-w-full select-none" role="img" aria-label="採果工人勞動市場供需圖">
            <!-- Axes -->
            <line x1="46" y1="24" x2="46" y2="204" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line x1="46" y1="204" x2="300" y2="204" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <text x="10" y="20" font-size="11" font-weight="600" fill="var(--econ-svg-text)">工資 W ($)</text>
            <text x="206" y="226" font-size="11" font-weight="600" fill="var(--econ-svg-text)">採果工人數 L</text>

            <!-- Labor Supply S_L -->
            <line :x1="lx(0)" :y1="ly(100)" :x2="lx(200)" :y2="ly(900)" stroke="#d97706" stroke-width="2.5" />
            <text :x="lx(162)" :y="ly(935)" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">勞動供給 S</text>

            <!-- Base Labor Demand D_L1 -->
            <line
              :x1="baseLaborD.x1"
              :y1="baseLaborD.y1"
              :x2="baseLaborD.x2"
              :y2="baseLaborD.y2"
              stroke="#6366f1"
              :stroke-width="goodsShift === 0 ? 2.5 : 1.5"
              :stroke-dasharray="goodsShift === 0 ? undefined : '4 4'"
              :opacity="goodsShift === 0 ? 1 : 0.5"
            />
            <text :x="lx(158)" :y="ly(245)" font-size="11" font-weight="700" fill="#4f46e5">D₁</text>

            <!-- Shifted Labor Demand D_L2 -->
            <line
              v-if="goodsShift !== 0"
              :x1="curLaborD.x1"
              :y1="curLaborD.y1"
              :x2="curLaborD.x2"
              :y2="curLaborD.y2"
              stroke="#4f46e5"
              stroke-width="2.8"
            />
            <text
              v-if="goodsShift !== 0"
              :x="Math.min(276, lx(sim.laborShifted.quantity + 38))"
              :y="Math.max(38, ly(Math.max(100, sim.laborShifted.price - 180)))"
              font-size="11"
              font-weight="700"
              fill="var(--econ-svg-indigo-text)"
            >
              D₂
            </text>

            <!-- Base Eq -->
            <circle :cx="lx(sim.laborBase.quantity)" :cy="ly(sim.laborBase.price)" r="4" fill="var(--econ-svg-muted-slate)" />

            <!-- Current Eq -->
            <line
              :x1="46"
              :y1="ly(sim.laborShifted.price)"
              :x2="lx(sim.laborShifted.quantity)"
              :y2="ly(sim.laborShifted.price)"
              stroke="#10b981"
              stroke-width="1.4"
              stroke-dasharray="4 3"
            />
            <line
              :x1="lx(sim.laborShifted.quantity)"
              :y1="ly(sim.laborShifted.price)"
              :x2="lx(sim.laborShifted.quantity)"
              :y2="204"
              stroke="#10b981"
              stroke-width="1.4"
              stroke-dasharray="4 3"
            />
            <circle :cx="lx(sim.laborShifted.quantity)" :cy="ly(sim.laborShifted.price)" r="5.5" fill="#059669" />
            <text x="4" :y="ly(sim.laborShifted.price) + 4" font-size="11" font-weight="700" fill="var(--econ-svg-emerald-text)">
              ${{ Math.round(sim.laborShifted.price) }}
            </text>
          </svg>
        </div>
      </div>

      <UAlert
        class="mt-4"
        color="primary"
        variant="soft"
        icon="i-lucide-lightbulb"
        :title="goodsShift > 0 ? '傳導機制：蘋果漲價 → 勞動需求右移 → 工資與就業雙升' : goodsShift < 0 ? '傳導機制：蘋果跌價 → 勞動需求左移 → 工資與就業雙降' : '核心直覺：商品市場與要素市場命運相連'"
        :description="goodsShift === 0
          ? '當人們對某項最終商品願意支付的價格越高（例如熱門軟體），生產該商品的廠商就越願意開出高薪搶人；這正是工程師與加油員薪資差距的根本來源。'
          : `蘋果均衡價格由 ${formatCh18Currency(sim.goodsBase.price)} 變為 ${formatCh18Currency(sim.goodsShifted.price)}，使果園聘請工人的邊際收益同步變動，採果工均衡週薪隨之從 ${formatCh18Currency(sim.laborBase.price)} 調整至 ${formatCh18Currency(sim.laborShifted.price)}。`"
      />
    </div>
  </section>
</template>
