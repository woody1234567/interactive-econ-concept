<script setup lang="ts">
import {
  EXTERNALITY_PRESETS,
  computeExternalityMarket,
  type ExternalityPresetKey
} from '~/utils/ch10Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activePresetKey = ref<ExternalityPresetKey>('aluminum')
const externalCost = ref(EXTERNALITY_PRESETS.aluminum.externalCost)
const externalBenefit = ref(EXTERNALITY_PRESETS.aluminum.externalBenefit)
const policyTax = ref(0)

const preset = computed(() => EXTERNALITY_PRESETS[activePresetKey.value])

const tabItems = [
  { label: '負向外部性：煉鋁', value: 'aluminum', icon: 'i-lucide-factory' },
  { label: '正向外部性：教育', value: 'education', icon: 'i-lucide-graduation-cap' },
  { label: '雙重外部性：社區劇院', value: 'theater', icon: 'i-lucide-theater' }
]

watch(activePresetKey, (key) => {
  const p = EXTERNALITY_PRESETS[key]
  externalCost.value = p.externalCost
  externalBenefit.value = p.externalBenefit
  policyTax.value = 0
  emit('complete')
})

const market = computed(() =>
  computeExternalityMarket({
    demandIntercept: preset.value.demandIntercept,
    demandSlope: preset.value.demandSlope,
    supplyIntercept: preset.value.supplyIntercept,
    supplySlope: preset.value.supplySlope,
    externalCost: externalCost.value,
    externalBenefit: externalBenefit.value,
    policyTax: policyTax.value
  })
)

const sliderBounds = computed(() => {
  if (activePresetKey.value === 'theater') {
    return { maxExt: 12, minTax: -10, maxTax: 12, step: 1 }
  }
  return { maxExt: 40, minTax: -40, maxTax: 40, step: 2 }
})

function applyOptimalPolicy() {
  policyTax.value = market.value.optimalNetTax
  emit('complete')
}

function resetDefaults() {
  const p = EXTERNALITY_PRESETS[activePresetKey.value]
  externalCost.value = p.externalCost
  externalBenefit.value = p.externalBenefit
  policyTax.value = 0
}

function onSliderChange() {
  emit('complete')
}

// SVG coordinates (viewBox 0 0 420 290)
const pad = { left: 50, right: 24, top: 24, bottom: 44 }
const plotW = 420 - pad.left - pad.right
const plotH = 290 - pad.top - pad.bottom

const maxQ = computed(() => preset.value.defaultMaxQ)
const maxP = computed(() => preset.value.defaultMaxP)

const toX = (q: number) => pad.left + (Math.max(0, Math.min(maxQ.value, q)) / maxQ.value) * plotW
const toY = (p: number) => pad.top + plotH - (Math.max(0, Math.min(maxP.value, p)) / maxP.value) * plotH

// Line helpers clipped to plot bounds
function lineCoords(intercept: number, slope: number) {
  const pts: Array<{ q: number; p: number }> = []
  const candidates = [0, maxQ.value]
  if (slope !== 0) {
    const qAtZero = -intercept / slope
    const qAtMaxP = (maxP.value - intercept) / slope
    candidates.push(qAtZero, qAtMaxP)
  }
  const uniqueQ = [...new Set(candidates)]
    .filter((q) => q >= -0.001 && q <= maxQ.value + 0.001)
    .sort((a, b) => a - b)

  for (const q of uniqueQ) {
    const p = intercept + slope * q
    if (p >= -0.001 && p <= maxP.value + 0.001) {
      pts.push({ q: Math.max(0, Math.min(maxQ.value, q)), p: Math.max(0, Math.min(maxP.value, p)) })
    }
  }
  if (pts.length < 2) {
    return { x1: toX(0), y1: toY(0), x2: toX(0), y2: toY(0) }
  }
  const first = pts[0]!
  const last = pts[pts.length - 1]!
  return { x1: toX(first.q), y1: toY(first.p), x2: toX(last.q), y2: toY(last.p) }
}

const demandLine = computed(() => lineCoords(preset.value.demandIntercept, -preset.value.demandSlope))
const supplyLine = computed(() => lineCoords(preset.value.supplyIntercept, preset.value.supplySlope))
const socialCostLine = computed(() =>
  lineCoords(preset.value.supplyIntercept + externalCost.value, preset.value.supplySlope)
)
const socialValueLine = computed(() =>
  lineCoords(preset.value.demandIntercept + externalBenefit.value, -preset.value.demandSlope)
)
const policySupplyLine = computed(() =>
  lineCoords(preset.value.supplyIntercept + policyTax.value, preset.value.supplySlope)
)

// DWL triangle polygon for current policy outcome relative to social optimum
const dwlPolygonPoints = computed(() => {
  const qCur = market.value.qPolicy
  const qOpt = market.value.qOptimum
  if (Math.abs(qCur - qOpt) < 0.1) return ''
  const svAtCur = preset.value.demandIntercept + externalBenefit.value - preset.value.demandSlope * qCur
  const scAtCur = preset.value.supplyIntercept + externalCost.value + preset.value.supplySlope * qCur
  const pOpt = market.value.pOptimum
  return `${toX(qOpt)},${toY(pOpt)} ${toX(qCur)},${toY(svAtCur)} ${toX(qCur)},${toY(scAtCur)}`
})

const techSpilloverItems = [
  {
    label: '什麼是技術外溢（Technology Spillover）？',
    icon: 'i-lucide-bot',
    content: '以工業機器人為例：當一家廠商研發並製造先進機器人時，新設計往往會擴散至整個社會的知識庫，讓其他產業也能受惠。這是一種典型的生產端正向外部性，政府可透過每單位等於外溢價值的補貼，讓供給曲線下移至社會最適產量。'
  },
  {
    label: '產業政策（Industrial Policy）的爭議：電腦晶片 vs. 洋芋片',
    icon: 'i-lucide-scale',
    content: '部分經濟學家主張政府應鎖定高技術外溢產業（如半導體晶片）給予研發減稅或補助；但反對者警告，政府很難精準衡量各產業的外溢大小，若缺乏客觀標準，補貼容易流向政治遊說力量最強的產業，而非真正最具外溢價值的領域。'
  },
  {
    label: '專利保護（Patent Protection）：用財產權內部化外部性',
    icon: 'i-lucide-shield-check',
    content: '除了政府直接補貼，專利法賦予發明人在一定期間內對新技術的專屬財產權。其他廠商若想使用該技術就必須支付授權金（Royalty），讓發明人能回收研發帶來的外部效益，自然提高企業投入創新的誘因。'
  }
]
</script>

<template>
  <section
    id="sec-market-lab"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">互動實驗 · 福利分析</UBadge>
          <UBadge
            :color="market.policyStatus === 'optimal' ? 'success' : 'error'"
            variant="soft"
            size="sm"
          >
            {{
              market.policyStatus === 'optimal'
                ? '已達社會最適配置'
                : market.policyStatus === 'overproduction'
                  ? '過度生產（高於社會最適）'
                  : '生產不足（低於社會最適）'
            }}
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          外部性與市場無效率：私人均衡 vs. 社會最適
        </h2>
      </div>
      <div class="flex flex-wrap gap-2">
        <UButton
          icon="i-lucide-sparkles"
          color="success"
          variant="soft"
          size="xs"
          @click="applyOptimalPolicy"
        >
          一鍵內部化（設為最適稅／補貼）
        </UButton>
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
    </div>

    <div class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 仁慈社會規劃者的視角
      </div>
      在沒有外部性的市場中，需求曲線代表消費者的<strong>私人價值（Private Value）</strong>，供給曲線代表廠商的<strong>私人成本（Private Cost）</strong>，市場均衡能最大化總剩餘。
      但一旦煉鋁廠排放黑煙（增加<strong>外部成本</strong>），或大學教育提升社會治安與創新（增加<strong>外部效益</strong>），仁慈的社會規劃者必須將旁觀者的損益一併納入計算，找出真正的<strong>社會最適產量（Social Optimum）</strong>。
    </div>

    <UTabs
      v-model="activePresetKey"
      :items="tabItems"
      color="primary"
      variant="pill"
      :content="false"
    />

    <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400">
      {{ preset.summary }}
    </p>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Left Controls -->
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-rose-700 dark:text-rose-300">每單位外部成本（External Cost）</span>
              <span class="font-mono font-bold text-rose-700 dark:text-rose-300">+${{ externalCost }}</span>
            </div>
            <USlider
              v-model="externalCost"
              :min="0"
              :max="sliderBounds.maxExt"
              :step="sliderBounds.step"
              color="error"
              @update:model-value="onSliderChange"
            />
            <p class="text-xs text-slate-500 dark:text-stone-400">
              將社會成本曲線（Social Cost）向上推高 ${{ externalCost }}。
            </p>
          </div>

          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-emerald-700 dark:text-emerald-300">每單位外部效益（External Benefit）</span>
              <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">+${{ externalBenefit }}</span>
            </div>
            <USlider
              v-model="externalBenefit"
              :min="0"
              :max="sliderBounds.maxExt"
              :step="sliderBounds.step"
              color="success"
              @update:model-value="onSliderChange"
            />
            <p class="text-xs text-slate-500 dark:text-stone-400">
              將社會價值曲線（Social Value）向上推高 ${{ externalBenefit }}。
            </p>
          </div>

          <div class="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-indigo-800 dark:text-indigo-300">
                政府政策：{{ policyTax > 0 ? '矯正稅' : policyTax < 0 ? '矯正補貼' : '無干預' }}
              </span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">
                {{ policyTax > 0 ? `課稅 $${policyTax}` : policyTax < 0 ? `補貼 $${Math.abs(policyTax)}` : '$0' }}
              </span>
            </div>
            <USlider
              v-model="policyTax"
              :min="sliderBounds.minTax"
              :max="sliderBounds.maxTax"
              :step="1"
              color="primary"
              @update:model-value="onSliderChange"
            />
            <p class="text-xs text-slate-500 dark:text-stone-400">
              建議最適政策：
              <strong class="text-slate-800 dark:text-stone-200">
                {{
                  market.optimalNetTax > 0
                    ? `每單位課稅 $${market.optimalNetTax}`
                    : market.optimalNetTax < 0
                      ? `每單位補貼 $${Math.abs(market.optimalNetTax)}`
                      : '不需稅或補貼'
                }}
              </strong>
              （使外部性完全內部化）。
            </p>
          </div>
        </div>

        <!-- KPI Metrics -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">自由市場產量 Q<sub>MARKET</sub></div>
            <div class="text-lg font-bold font-mono text-slate-800 dark:text-stone-200">
              {{ market.qMarket }} <span class="text-xs font-normal text-slate-500 dark:text-stone-400">{{ preset.unitLabel }}</span>
            </div>
          </div>
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-3">
            <div class="text-xs text-emerald-800 dark:text-emerald-300">社會最適產量 Q<sub>OPT</sub></div>
            <div class="text-lg font-bold font-mono text-emerald-700 dark:text-emerald-300">
              {{ market.qOptimum }} <span class="text-xs font-normal text-emerald-600 dark:text-emerald-400">{{ preset.unitLabel }}</span>
            </div>
          </div>
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-3">
            <div class="text-xs text-indigo-800 dark:text-indigo-300">目前政策產量 Q<sub>POLICY</sub></div>
            <div class="text-lg font-bold font-mono text-indigo-700 dark:text-indigo-300">
              {{ market.qPolicy }} <span class="text-xs font-normal text-indigo-600 dark:text-indigo-400">{{ preset.unitLabel }}</span>
            </div>
          </div>
          <div
            class="rounded-xl border p-3"
            :class="market.dwlPolicy === 0 ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30' : 'border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30'"
          >
            <div class="text-xs" :class="market.dwlPolicy === 0 ? 'text-emerald-800 dark:text-emerald-300' : 'text-rose-800 dark:text-rose-300'">
              目前無謂損失（DWL）
            </div>
            <div
              class="text-lg font-bold font-mono"
              :class="market.dwlPolicy === 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'"
            >
              ${{ market.dwlPolicy }}
            </div>
            <div v-if="market.dwlMarket > 0" class="text-xs text-slate-500 dark:text-stone-400">
              無政策時 DWL：${{ market.dwlMarket }}
            </div>
          </div>
        </div>
      </div>

      <!-- Right SVG Graph -->
      <div class="lg:col-span-7 min-w-0 space-y-3">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg
            viewBox="0 0 420 290"
            class="w-full h-auto max-w-full select-none"
            role="img"
            :aria-label="`${preset.goodName}市場外部性供需圖`"
          >
            <!-- Axes -->
            <line :x1="pad.left" :y1="pad.top" :x2="pad.left" :y2="pad.top + plotH" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line :x1="pad.left" :y1="pad.top + plotH" :x2="pad.left + plotW" :y2="pad.top + plotH" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

            <!-- Axis Labels -->
            <text :x="pad.left - 8" :y="pad.top - 8" font-size="11" font-weight="600" fill="var(--econ-svg-text)">
              價格 ({{ preset.priceUnit }})
            </text>
            <text :x="pad.left + plotW" :y="pad.top + plotH + 34" text-anchor="end" font-size="11" font-weight="600" fill="var(--econ-svg-text)">
              {{ preset.goodName }}數量 ({{ preset.unitLabel }})
            </text>

            <!-- DWL Shaded Triangle -->
            <polygon
              v-if="dwlPolygonPoints"
              :points="dwlPolygonPoints"
              fill="#f43f5e"
              fill-opacity="0.22"
              stroke="#e11d48"
              stroke-width="1"
              stroke-dasharray="3,2"
            />

            <!-- Private Demand -->
            <line
              :x1="demandLine.x1" :y1="demandLine.y1"
              :x2="demandLine.x2" :y2="demandLine.y2"
              stroke="#4f46e5" stroke-width="2.5"
            />
            <text :x="demandLine.x2 - 4" :y="Math.min(pad.top + plotH - 6, demandLine.y2 - 6)" text-anchor="end" font-size="11" font-weight="600" fill="#4f46e5">
              需求 (私人價值)
            </text>

            <!-- Social Value (if externalBenefit > 0) -->
            <line
              v-if="externalBenefit > 0"
              :x1="socialValueLine.x1" :y1="socialValueLine.y1"
              :x2="socialValueLine.x2" :y2="socialValueLine.y2"
              stroke="#059669" stroke-width="2.5"
            />
            <text
              v-if="externalBenefit > 0"
              :x="socialValueLine.x2 - 4"
              :y="Math.max(pad.top + 14, socialValueLine.y2 - 8)"
              text-anchor="end"
              font-size="11"
              font-weight="600"
              fill="#059669"
            >
              社會價值
            </text>

            <!-- Private Supply -->
            <line
              :x1="supplyLine.x1" :y1="supplyLine.y1"
              :x2="supplyLine.x2" :y2="supplyLine.y2"
              stroke="#d97706" stroke-width="2.5"
            />
            <text :x="supplyLine.x2 - 4" :y="Math.min(pad.top + plotH - 18, supplyLine.y2 + 14)" text-anchor="end" font-size="11" font-weight="600" fill="var(--econ-svg-amber-text)">
              供給 (私人成本)
            </text>

            <!-- Social Cost (if externalCost > 0) -->
            <line
              v-if="externalCost > 0"
              :x1="socialCostLine.x1" :y1="socialCostLine.y1"
              :x2="socialCostLine.x2" :y2="socialCostLine.y2"
              stroke="#e11d48" stroke-width="2.5"
            />
            <text
              v-if="externalCost > 0"
              :x="socialCostLine.x2 - 4"
              :y="Math.max(pad.top + 14, socialCostLine.y2 - 6)"
              text-anchor="end"
              font-size="11"
              font-weight="600"
              fill="#e11d48"
            >
              社會成本
            </text>

            <!-- Policy Shifted Supply -->
            <line
              v-if="policyTax !== 0"
              :x1="policySupplyLine.x1" :y1="policySupplyLine.y1"
              :x2="policySupplyLine.x2" :y2="policySupplyLine.y2"
              stroke="#6366f1" stroke-width="2" stroke-dasharray="6,4"
            />

            <!-- Dashed guides: Market Q -->
            <line
              :x1="toX(market.qMarket)" :y1="toY(market.pMarket)"
              :x2="toX(market.qMarket)" :y2="pad.top + plotH"
              stroke="var(--econ-svg-muted-slate)" stroke-width="1" stroke-dasharray="3,3"
            />
            <circle :cx="toX(market.qMarket)" :cy="toY(market.pMarket)" r="4.5" fill="var(--econ-svg-text)" />
            <text :x="toX(market.qMarket)" :y="pad.top + plotH + 15" text-anchor="middle" font-size="11" fill="var(--econ-svg-text)">
              Q市={{ market.qMarket }}
            </text>

            <!-- Dashed guides: Social Optimum -->
            <line
              :x1="toX(market.qOptimum)" :y1="toY(market.pOptimum)"
              :x2="toX(market.qOptimum)" :y2="pad.top + plotH"
              stroke="#059669" stroke-width="1.2" stroke-dasharray="4,3"
            />
            <circle :cx="toX(market.qOptimum)" :cy="toY(market.pOptimum)" r="5.5" fill="#059669" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            <text
              :x="toX(market.qOptimum)"
              :y="pad.top + plotH + 28"
              text-anchor="middle"
              font-size="11"
              font-weight="700"
              fill="#059669"
            >
              Q優={{ market.qOptimum }}
            </text>

            <!-- Policy Equilibrium Marker -->
            <g v-if="policyTax !== 0">
              <circle :cx="toX(market.qPolicy)" :cy="toY(market.pBuyerPolicy)" r="5" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            </g>
          </svg>

          <!-- Legend -->
          <div class="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-stone-400 justify-center">
            <span class="inline-flex items-center gap-1.5">
              <span class="w-3 h-0.5 bg-indigo-600 inline-block" /> 需求（私人價值）
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="w-3 h-0.5 bg-amber-600 inline-block" /> 供給（私人成本）
            </span>
            <span v-if="externalCost > 0" class="inline-flex items-center gap-1.5">
              <span class="w-3 h-0.5 bg-rose-600 inline-block" /> 社會成本
            </span>
            <span v-if="externalBenefit > 0" class="inline-flex items-center gap-1.5">
              <span class="w-3 h-0.5 bg-emerald-600 inline-block" /> 社會價值
            </span>
            <span v-if="policyTax !== 0" class="inline-flex items-center gap-1.5">
              <span class="w-3 h-0.5 border-t-2 border-dashed border-indigo-500 inline-block" /> 含稅／補貼供給
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="w-3 h-3 bg-rose-500/25 border border-rose-500 inline-block rounded-xs" /> 無謂損失（DWL）
            </span>
          </div>
        </div>

        <UAlert
          :color="market.policyStatus === 'optimal' ? 'success' : 'warning'"
          variant="soft"
          :icon="market.policyStatus === 'optimal' ? 'i-lucide-check-circle-2' : 'i-lucide-info'"
          :title="
            market.policyStatus === 'optimal'
              ? '外部性已完全內部化（Internalized）！'
              : '市場尚未達到社會最適配置'
          "
          :description="
            market.policyStatus === 'optimal'
              ? `透過適當的${market.optimalNetTax >= 0 ? '矯正稅' : '矯正補貼'}，市場產量正好等於社會最適產量 ${market.qOptimum} ${preset.unitLabel}，無謂損失歸零。`
              : `目前產量為 ${market.qPolicy} ${preset.unitLabel}，與社會最適產量 ${market.qOptimum} ${preset.unitLabel} 仍有差距，造成 $${market.dwlPolicy} 的無謂損失。試著調整政府政策滑桿，讓買賣雙方把外部效果納入決策！`
          "
        />
      </div>
    </div>

    <!-- Technology Spillovers, Industrial Policy & Patents -->
    <div class="pt-2 border-t border-stone-100 dark:border-stone-800/80 space-y-2">
      <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200 flex items-center gap-2">
        <UIcon name="i-lucide-lightbulb" class="size-4 text-amber-600 dark:text-amber-400" />
        延伸專題：技術外溢、產業政策與專利保護
      </h3>
      <UAccordion :items="techSpilloverItems" />
    </div>
  </section>
</template>
