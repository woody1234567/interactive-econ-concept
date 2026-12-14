<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  simulateLaborMarketShift,
  US_PRODUCTIVITY_WAGE_DATA,
  calculateDoublingYears,
  formatCh18Currency
} from '~/utils/ch18Economy'

const emit = defineEmits<{ (e: 'complete'): void }>()

const demandShift = ref(0)
const supplyShiftRight = ref(0)
const activeSubTab = ref<'productivity' | 'immigration' | 'monopsony'>('productivity')
const customGrowthRate = ref(2.0)

const subTabs = [
  { label: '生產力與實質薪資', value: 'productivity', icon: 'i-lucide-trending-up' },
  { label: '移民經濟學剖析', value: 'immigration', icon: 'i-lucide-globe' },
  { label: '獨買市場（Monopsony）', value: 'monopsony', icon: 'i-lucide-building-2' }
]

const presets = [
  {
    id: 'base',
    label: '基準均衡',
    d: 0,
    s: 0,
    note: '均衡時，市場工資 W 同時完成兩件事：平衡勞動供給與需求，且正好等於邊際產量價值 VMPL。'
  },
  {
    id: 'immigration',
    label: '移民潮湧入（S 右移）',
    d: 0,
    s: 45,
    note: '新工人加入使供給曲線右移，原本工資下出現勞動過剩，工資下滑促使果園增聘人手；人變多後每位工人的 MPL 下降，因此均衡工資與 VMPL 同步降低。'
  },
  {
    id: 'commuter',
    label: '跨境通勤管制（S 左移 · 實證）',
    d: 0,
    s: -45,
    note: '1988 年以色列對巴勒斯坦跨境通勤工人實施宵禁與許可證嚴查，勞動供給大幅左移：當地受僱人數幾乎減半，而留任工人的工資暴漲約 50%（剩餘工人的 VMPL 大幅上升）。'
  },
  {
    id: 'apple-boom',
    label: '蘋果／原油價格大漲（D 右移）',
    d: 180,
    s: 0,
    note: '產品漲價不改變 MPL，但拉高了每單位產出的市場價值（VMPL 上升）。勞動需求曲線右移，使均衡工資與就業人數雙雙上揚——產業景氣與勞工薪資往往唇齒相依。'
  }
]

const activePresetNote = ref(presets[0]!.note)
const sim = computed(() => simulateLaborMarketShift(demandShift.value, supplyShiftRight.value))
const doubling = computed(() => calculateDoublingYears(customGrowthRate.value))

// SVG coords: L in [0, 200], W in [0, 1200]
const lx = (l: number) => 48 + (Math.max(0, Math.min(200, l)) / 200) * 260
const ly = (w: number) => 206 - (Math.max(0, Math.min(1200, w)) / 1200) * 176

const lineForDemand = (intercept: number) => {
  const l0 = Math.max(0, (intercept - 1160) / 5)
  const l1 = Math.min(200, intercept / 5)
  return {
    x1: lx(l0),
    y1: ly(intercept - 5 * l0),
    x2: lx(l1),
    y2: ly(Math.max(0, intercept - 5 * l1))
  }
}

const lineForSupply = (intercept: number) => {
  const l0 = Math.max(0, (0 - intercept) / 4)
  const l1 = Math.min(200, (1160 - intercept) / 4)
  return {
    x1: lx(l0),
    y1: ly(Math.max(0, intercept + 4 * l0)),
    x2: lx(l1),
    y2: ly(Math.min(1160, intercept + 4 * l1))
  }
}

const baseD = computed(() => lineForDemand(1000))
const curD = computed(() => lineForDemand(sim.value.demandIntercept))
const baseS = computed(() => lineForSupply(100))
const curS = computed(() => lineForSupply(sim.value.supplyIntercept))

function applyPreset(p: typeof presets[number]) {
  demandShift.value = p.d
  supplyShiftRight.value = p.s
  activePresetNote.value = p.note
  emit('complete')
}

function resetLab() {
  applyPreset(presets[0]!)
  customGrowthRate.value = 2.0
  activeSubTab.value = 'productivity'
}

const dirLabel = (d: 'up' | 'down' | 'unchanged') =>
  d === 'up' ? '上升 ↑' : d === 'down' ? '下降 ↓' : '不變 —'
const dirColor = (d: 'up' | 'down' | 'unchanged') =>
  d === 'up' ? 'success' : d === 'down' ? 'error' : 'neutral'
</script>

<template>
  <section id="sec-labor-equilibrium" class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="success" variant="subtle" size="sm">互動實驗 · 勞動市場均衡</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">比較靜態與實證</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          勞動市場均衡、生產力與薪資成長、移民與獨買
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

    <div class="mt-3 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 工資如何同時滿足兩項條件？
      </div>
      在競爭的勞動市場中，工資必須同時做到兩件事：第一，調整到讓勞動供給等於勞動需求；第二，等於廠商僱用最後一位工人的邊際產量價值（$W = VMPL$）。這看似巧合，其實源於「市場出清時，每家追求利潤最大化的企業都已經沿著自己的 $VMPL$ 曲線僱用到 $VMPL = W$」。因此，<strong>任何移動勞動供給或需求的事件，都會讓均衡工資與邊際產量價值以完全相同的幅度變動</strong>。
    </div>

    <!-- Scenario presets -->
    <div class="mt-4 flex flex-wrap gap-2">
      <UButton
        v-for="p in presets"
        :key="p.id"
        size="xs"
        :color="demandShift === p.d && supplyShiftRight === p.s ? 'primary' : 'neutral'"
        :variant="demandShift === p.d && supplyShiftRight === p.s ? 'solid' : 'soft'"
        @click="applyPreset(p)"
      >
        {{ p.label }}
      </UButton>
    </div>

    <!-- Interactive Market Shift Lab -->
    <div class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div class="lg:col-span-7 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 min-w-0">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="text-xs sm:text-sm font-bold text-slate-800 dark:text-stone-200">勞動市場均衡與移線模擬</span>
          <UBadge color="success" variant="soft" size="xs">
            W* = {{ formatCh18Currency(sim.shifted.price) }} · L* = {{ sim.shifted.quantity }}
          </UBadge>
        </div>
        <svg viewBox="0 0 330 236" class="w-full h-auto max-w-full select-none" role="img" aria-label="勞動市場均衡與移線圖">
          <line x1="48" y1="22" x2="48" y2="206" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
          <line x1="48" y1="206" x2="314" y2="206" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
          <text x="8" y="18" font-size="11" font-weight="600" fill="var(--econ-svg-text)">工資 W ($)</text>
          <text x="228" y="226" font-size="11" font-weight="600" fill="var(--econ-svg-text)">勞動就業量 L</text>

          <!-- Base curves -->
          <line
            :x1="baseD.x1" :y1="baseD.y1" :x2="baseD.x2" :y2="baseD.y2"
            stroke="#6366f1"
            :stroke-width="demandShift === 0 ? 2.5 : 1.5"
            :stroke-dasharray="demandShift === 0 ? undefined : '4 4'"
            :opacity="demandShift === 0 ? 1 : 0.45"
          />
          <text :x="lx(162)" :y="ly(235)" font-size="11" font-weight="700" fill="#4f46e5">D₁</text>

          <line
            :x1="baseS.x1" :y1="baseS.y1" :x2="baseS.x2" :y2="baseS.y2"
            stroke="#d97706"
            :stroke-width="supplyShiftRight === 0 ? 2.5 : 1.5"
            :stroke-dasharray="supplyShiftRight === 0 ? undefined : '4 4'"
            :opacity="supplyShiftRight === 0 ? 1 : 0.45"
          />
          <text :x="lx(166)" :y="ly(815)" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">S₁</text>

          <!-- Shifted D2 -->
          <line
            v-if="demandShift !== 0"
            :x1="curD.x1" :y1="curD.y1" :x2="curD.x2" :y2="curD.y2"
            stroke="#4338ca" stroke-width="2.8"
          />
          <text
            v-if="demandShift !== 0"
            :x="Math.min(290, lx(sim.shifted.quantity + 34))"
            :y="Math.max(38, ly(Math.max(90, sim.shifted.price - 160)))"
            font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)"
          >D₂</text>

          <!-- Shifted S2 -->
          <line
            v-if="supplyShiftRight !== 0"
            :x1="curS.x1" :y1="curS.y1" :x2="curS.x2" :y2="curS.y2"
            stroke="#e11d48" stroke-width="2.8"
          />
          <text
            v-if="supplyShiftRight !== 0"
            :x="Math.min(290, lx(sim.shifted.quantity + 28))"
            :y="Math.max(36, ly(Math.min(1080, sim.shifted.price + 180)))"
            font-size="11" font-weight="700" fill="var(--econ-svg-rose-text)"
          >S₂</text>

          <!-- Base point -->
          <circle :cx="lx(sim.base.quantity)" :cy="ly(sim.base.price)" r="4" fill="var(--econ-svg-muted-slate)" />

          <!-- Shifted eq guides & marker -->
          <line x1="48" :y1="ly(sim.shifted.price)" :x2="lx(sim.shifted.quantity)" :y2="ly(sim.shifted.price)" stroke="#059669" stroke-width="1.4" stroke-dasharray="4 3" />
          <line :x1="lx(sim.shifted.quantity)" :y1="ly(sim.shifted.price)" :x2="lx(sim.shifted.quantity)" y2="206" stroke="#059669" stroke-width="1.4" stroke-dasharray="4 3" />
          <circle :cx="lx(sim.shifted.quantity)" :cy="ly(sim.shifted.price)" r="5.5" fill="#059669" />
          <text x="4" :y="ly(sim.shifted.price) + 4" font-size="11" font-weight="700" fill="var(--econ-svg-emerald-text)">
            ${{ Math.round(sim.shifted.price) }}
          </text>
          <text :x="lx(sim.shifted.quantity) - 10" y="219" font-size="11" font-weight="700" fill="var(--econ-svg-emerald-text)">
            {{ Math.round(sim.shifted.quantity) }}
          </text>
        </svg>
      </div>

      <div class="lg:col-span-5 space-y-3 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5 space-y-3">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
              <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">勞動需求移動（ΔD）</span>
              <UBadge color="primary" variant="subtle" size="xs">{{ demandShift >= 0 ? `+${demandShift}` : demandShift }}</UBadge>
            </div>
            <USlider
              :model-value="demandShift"
              :min="-240"
              :max="240"
              :step="60"
              color="primary"
              @update:model-value="(v) => { if (typeof v === 'number') { demandShift = v; activePresetNote = '自訂移線情境：觀察均衡工資與 VMPL 如何同步變動。'; emit('complete') } }"
            />
          </div>
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
              <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">勞動供給左右移動（ΔS）</span>
              <UBadge color="warning" variant="subtle" size="xs">{{ supplyShiftRight >= 0 ? `右移 +${supplyShiftRight}` : `左移 ${supplyShiftRight}` }}</UBadge>
            </div>
            <USlider
              :model-value="supplyShiftRight"
              :min="-60"
              :max="60"
              :step="15"
              color="warning"
              @update:model-value="(v) => { if (typeof v === 'number') { supplyShiftRight = v; activePresetNote = '自訂移線情境：觀察勞動供給變化如何改變均衡工資與就業量。'; emit('complete') } }"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
          <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-2.5 flex items-center justify-between gap-2">
            <span class="text-xs text-slate-600 dark:text-stone-400">均衡工資 W*</span>
            <UBadge :color="dirColor(sim.wageDirection)" variant="subtle" size="xs">
              {{ formatCh18Currency(sim.shifted.price) }}（{{ dirLabel(sim.wageDirection) }}）
            </UBadge>
          </div>
          <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-2.5 flex items-center justify-between gap-2">
            <span class="text-xs text-slate-600 dark:text-stone-400">均衡就業量 L*</span>
            <UBadge :color="dirColor(sim.employmentDirection)" variant="subtle" size="xs">
              {{ sim.shifted.quantity }} 人（{{ dirLabel(sim.employmentDirection) }}）
            </UBadge>
          </div>
          <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-2.5 flex items-center justify-between gap-2">
            <span class="text-xs text-slate-600 dark:text-stone-400">邊際產量價值 VMPL</span>
            <UBadge :color="dirColor(sim.vmplDirection)" variant="subtle" size="xs">
              = W*（{{ dirLabel(sim.vmplDirection) }}）
            </UBadge>
          </div>
        </div>

        <UAlert color="neutral" variant="soft" icon="i-lucide-info" :description="activePresetNote" />
      </div>
    </div>

    <!-- Deep-dive Sub-tabs: Productivity & Wages / Immigration / Monopsony -->
    <div class="mt-6 pt-5 border-t border-stone-200 dark:border-stone-800">
      <UTabs
        v-model="activeSubTab"
        :items="subTabs"
        size="sm"
        :content="false"
        class="mb-4"
        @update:model-value="emit('complete')"
      />

      <!-- Tab 1: Productivity & Real Wages -->
      <div v-if="activeSubTab === 'productivity'" class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div class="lg:col-span-7 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 min-w-0">
          <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200 mb-1">歷史實證：美國生產力與實質薪資年增率（1959–2012）</h3>
          <p class="text-xs text-slate-600 dark:text-stone-400 mb-3">
            高生產力的勞工領高薪、低生產力領低薪。無論高速成長、1973 年後的放緩、或 1995 年後的資訊科技反彈，兩條長條始終如影隨形。
          </p>
          <svg viewBox="0 0 360 195" class="w-full h-auto max-w-full select-none" role="img" aria-label="美國生產力與實質工資年增率長條圖">
            <line x1="40" y1="20" x2="40" y2="152" stroke="var(--econ-svg-muted-slate)" stroke-width="1.2" />
            <line x1="40" y1="152" x2="346" y2="152" stroke="var(--econ-svg-muted-slate)" stroke-width="1.2" />

            <!-- Y gridlines: 1%, 2%, 3% -->
            <g v-for="pct in [1, 2, 3]" :key="pct">
              <line x1="40" :y1="152 - pct * 40" x2="346" :y2="152 - pct * 40" stroke="var(--econ-svg-grid-slate)" stroke-width="1" />
              <text x="12" :y="156 - pct * 40" font-size="10" fill="var(--econ-svg-muted-slate)">{{ pct }}%</text>
            </g>

            <!-- Bars -->
            <g v-for="(item, idx) in US_PRODUCTIVITY_WAGE_DATA" :key="item.period">
              <!-- Productivity bar -->
              <rect
                :x="58 + idx * 72"
                :y="152 - item.productivityGrowth * 40"
                width="22"
                :height="item.productivityGrowth * 40"
                rx="3"
                fill="#4f46e5"
              />
              <text :x="69 + idx * 72" :y="147 - item.productivityGrowth * 40" text-anchor="middle" font-size="10" font-weight="700" fill="var(--econ-svg-indigo-text)">
                {{ item.productivityGrowth }}%
              </text>

              <!-- Real Wage bar -->
              <rect
                :x="84 + idx * 72"
                :y="152 - item.realWageGrowth * 40"
                width="22"
                :height="item.realWageGrowth * 40"
                rx="3"
                fill="#10b981"
              />
              <text :x="95 + idx * 72" :y="147 - item.realWageGrowth * 40" text-anchor="middle" font-size="10" font-weight="700" fill="var(--econ-svg-emerald-text)">
                {{ item.realWageGrowth }}%
              </text>

              <text :x="82 + idx * 72" y="168" text-anchor="middle" font-size="10" font-weight="600" fill="var(--econ-svg-text)">
                {{ item.period }}
              </text>
            </g>

            <!-- Legend -->
            <rect x="70" y="180" width="10" height="10" rx="2" fill="#4f46e5" />
            <text x="85" y="189" font-size="11" fill="var(--econ-svg-text)">生產力年增率</text>
            <rect x="190" y="180" width="10" height="10" rx="2" fill="#10b981" />
            <text x="205" y="189" font-size="11" fill="var(--econ-svg-text)">實質薪資年增率</text>
          </svg>
        </div>

        <div class="lg:col-span-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3 min-w-0">
          <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200">生活水準翻倍計算器（70 法則）</h3>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
            一個經濟體的生活水準取決於生產力成長速度。試著調整年均生產力成長率，看看實質薪資需要幾年才能翻倍：
          </p>
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">年均生產力成長率</span>
              <UBadge color="primary" variant="subtle" size="sm">{{ customGrowthRate.toFixed(1) }}% / 年</UBadge>
            </div>
            <USlider
              :model-value="customGrowthRate"
              :min="0.5"
              :max="4.0"
              :step="0.1"
              color="primary"
              @update:model-value="(v) => { if (typeof v === 'number') { customGrowthRate = v; emit('complete') } }"
            />
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div class="rounded-lg bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/70 p-3">
              <div class="text-xs text-indigo-700 dark:text-indigo-300">70 法則估算</div>
              <div class="text-lg font-extrabold text-indigo-900 dark:text-indigo-200">約 {{ doubling.ruleOf70 }} 年</div>
            </div>
            <div class="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 p-3">
              <div class="text-xs text-emerald-700 dark:text-emerald-300">精確複利翻倍</div>
              <div class="text-lg font-extrabold text-emerald-900 dark:text-emerald-200">{{ doubling.exactYears }} 年</div>
            </div>
          </div>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
            以美國 1959–2012 年約 <strong>2%</strong> 的年增率計算，實質薪資大約每 <strong>35 年</strong>就會翻倍一次；這也是現代勞工生活遠優於上一代人的根本原因。
          </p>
        </div>
      </div>

      <!-- Tab 2: Immigration Economics -->
      <div v-else-if="activeSubTab === 'immigration'" class="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 min-w-0">
          <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300 mb-1.5">高技術 vs. 低技術移民</div>
          <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
            移民往往集中在學歷光譜的兩端。高技術移民在科學、工程、醫療領域大幅推動創新與生產力，對政府稅收有顯著淨貢獻；低技術移民則能壓低消費品價格，但需權衡醫療與教育等公共服務支出。
          </p>
        </div>
        <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-4 min-w-0">
          <div class="text-xs font-bold text-amber-800 dark:text-amber-300 mb-1.5">財政負擔的錯位</div>
          <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
            低技術移民所繳納的薪資稅多數進入中央（聯邦）政府國庫，但相關的基礎教育與醫療照護成本卻主要由地方政府承擔，造成「中央收稅、地方買單」的財政爭議。
          </p>
        </div>
        <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 min-w-0">
          <div class="text-xs font-bold text-emerald-800 dark:text-emerald-300 mb-1.5">為何整體工資降幅不如預期大？</div>
          <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
            實證研究發現，移民使整體平均工資僅約低 <strong>1%–3%</strong>。關鍵在於經濟體會動態調整：勞動力湧入會吸引資本流入與技術調整，同步帶動<strong>勞動需求右移</strong>，抵銷了部分工資下滑壓力。
          </p>
        </div>
      </div>

      <!-- Tab 3: Monopsony -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 min-w-0 space-y-2">
          <div class="flex items-center gap-2">
            <UBadge color="error" variant="subtle" size="xs">市場勢力對照</UBadge>
            <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">什麼是獨買（Monopsony）？</h3>
          </div>
          <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
            如果一個偏遠小鎮只有<strong>唯一一家大型雇主</strong>（例如鎮上唯一的礦場或大工廠），這家企業對當地工資就擁有強大的定價權，稱為「獨買（單一買方）」。
          </p>
          <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
            獨買就像商品市場「獨佔（Monopoly）」的鏡像：獨佔廠商刻意<strong>減少產量</strong>以拉高售價；獨買雇主則刻意<strong>減少僱用人數</strong>，沿著勞動供給曲線往下移動，藉此<strong>壓低支付給工人的工資</strong>來增加利潤。
          </p>
        </div>
        <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-4 min-w-0 space-y-2">
          <h3 class="text-sm font-bold text-rose-900 dark:text-rose-200">完全競爭 vs. 獨買勞動市場</h3>
          <ul class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-1.5 list-disc pl-4">
            <li><strong>就業人數</strong>：獨買僱用人數 <strong>少於</strong> 社會最適的競爭水準。</li>
            <li><strong>均衡工資</strong>：獨買支付工資 <strong>低於</strong> 勞工的邊際產量價值（$W &lt; VMPL$）。</li>
            <li><strong>社會福利</strong>：與獨佔一樣，市場勢力會扭曲資源配置，產生<strong>無謂損失（Deadweight Loss）</strong>。</li>
            <li><strong>現實意義</strong>：多數現代勞動市場中，求職者有眾多雇主可選，因此競爭供需模型仍是分析主軸。</li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>
