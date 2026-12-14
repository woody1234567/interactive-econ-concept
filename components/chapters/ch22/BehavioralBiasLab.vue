<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  computeOdometerCarPrice,
  computeVividSampleBias
} from '~/utils/ch22Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Part A: 3 Cognitive Biases Tabs
const biasTab = ref('vivid')
const biasItems = [
  { label: '生動小樣本偏誤', value: 'vivid', icon: 'i-lucide-message-circle-warning' },
  { label: '過度自信校準測驗', value: 'overconfidence', icon: 'i-lucide-target' },
  { label: '預設選項慣性 (401k)', value: 'default', icon: 'i-lucide-toggle-right' }
]

// Vivid observation slider
const surveySize = ref(1000)
const friendMentalWeight = ref(250)
const vividStats = computed(() =>
  computeVividSampleBias(surveySize.value, 90, friendMentalWeight.value)
)

// Overconfidence mini-calibration quiz
const africaMin = ref(30)
const africaMax = ref(45)
const denaliMin = ref(5000)
const denaliMax = ref(6000)
const showCalibration = ref(false)
const TRUE_AFRICA_UN = 54
const TRUE_DENALI_M = 6190

const africaHit = computed(
  () => africaMin.value <= TRUE_AFRICA_UN && TRUE_AFRICA_UN <= africaMax.value
)
const denaliHit = computed(
  () => denaliMin.value <= TRUE_DENALI_M && TRUE_DENALI_M <= denaliMax.value
)

const revealCalibration = () => {
  showCalibration.value = true
  emit('complete')
}

// 401(k) Default opt-in vs opt-out
const planDefault = ref<'opt-in' | 'opt-out'>('opt-in')
const togglePlanDefault = (mode: 'opt-in' | 'opt-out') => {
  planDefault.value = mode
  emit('complete')
}

// Part B: Left-Digit Bias (Odometer + Pen Experiment)
const odometerMiles = ref(79000)
const carStats = computed(() => computeOdometerCarPrice(odometerMiles.value))

// Precompute step-function polyline for SVG (70k to 95k)
const odometerCurvePoints = computed(() => {
  const pts: string[] = []
  for (let m = 70000; m <= 95000; m += 500) {
    const x = 48 + ((m - 70000) / 25000) * 340
    const { price } = computeOdometerCarPrice(m)
    // Y range: $11,200 (bottom y=175) to $12,100 (top y=30)
    const y = 175 - ((price - 11200) / 900) * 145
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`)
  }
  return pts.join(' ')
})

const currentCarX = computed(() => 48 + ((odometerMiles.value - 70000) / 25000) * 340)
const currentCarY = computed(() => 175 - ((carStats.value.price - 11200) / 900) * 145)

// Pen experiment toggle
const penScenario = ref<'A' | 'B'>('A')
const selectPenScenario = (s: 'A' | 'B') => {
  penScenario.value = s
  emit('complete')
}

watch([friendMentalWeight, odometerMiles], () => {
  emit('complete')
})

const resetDefaults = () => {
  friendMentalWeight.value = 250
  odometerMiles.value = 79000
  penScenario.value = 'A'
  planDefault.value = 'opt-in'
  showCalibration.value = false
}
</script>

<template>
  <section
    id="sec-behavioral-bias"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 lg:p-8 space-y-6"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">行為經濟學 · 有限理性</UBadge>
          <UBadge color="secondary" variant="soft" size="sm">心理學 × 經濟學</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          5. 人類並非總是理性：認知偏誤與左位數效應
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-stone-400 mt-0.5">
          Behavioral Economics: Bounded Rationality &amp; Left-Digit Bias
        </p>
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

    <!-- Self-contained Background Story -->
    <div
      class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300"
    >
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 「經濟人」與真實人類的差距
      </div>
      傳統經濟學假設人類是冷靜精算的「經濟人（<em>Homo economicus</em>）」，永遠能極大化效用或利潤。然而現實中的人類（<em>Homo sapiens</em>）會健忘、衝動、情緒化，也常只追求「夠好就好」而非完美最優——諾貝爾獎得主赫伯特・賽門（Herbert Simon）稱人類為<strong>滿意決策者（Satisficers）</strong>，具備<strong>有限理性（Bounded Rationality）</strong>。<strong>行為經濟學（Behavioral Economics）</strong>正是結合心理學洞見，揭開人類系統性決策偏誤的學問。
    </div>

    <!-- Part A: Cognitive Biases Tabs -->
    <UTabs v-model="biasTab" :items="biasItems" color="primary" variant="pill">
      <template #content="{ item }">
        <!-- Tab 1: Vivid small sample -->
        <div v-if="item.value === 'vivid'" class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
          <div class="lg:col-span-5 space-y-4 min-w-0">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
              <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
                你正考慮買 X 品牌汽車，查了《消費者報告》訪問 <strong>1,000 位車主</strong>的結果（90% 認為極可靠）。這時你巧遇一位開 X 牌的朋友，他激動抱怨自己的車是台大爛車！
              </p>
              <div class="space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span class="font-medium text-slate-700 dark:text-stone-300">朋友生動故事在你心中的「等效樣本權重」</span>
                  <span class="font-mono font-bold text-rose-600 dark:text-rose-400">{{ friendMentalWeight }} 筆</span>
                </div>
                <USlider v-model="friendMentalWeight" :min="1" :max="400" :step="10" color="error" />
                <div class="flex justify-between text-[11px] text-slate-500 dark:text-stone-400">
                  <span>完全理性 (1 筆)</span>
                  <span>高度衝擊 (400 筆)</span>
                </div>
              </div>
            </div>
          </div>

          <div class="lg:col-span-7 space-y-3 min-w-0">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-4">
                <div class="text-xs text-emerald-800 dark:text-emerald-300 font-semibold">理性統計更新（1,000 → 1,001 筆）</div>
                <div class="text-2xl font-bold font-mono text-emerald-700 dark:text-emerald-300 mt-1">
                  {{ vividStats.rationalReliabilityPct }}%
                </div>
                <div class="text-xs text-slate-600 dark:text-stone-400 mt-1">僅微降 0.09%，幾乎不影響購車判斷</div>
              </div>
              <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30 p-4">
                <div class="text-xs text-rose-800 dark:text-rose-300 font-semibold">受生動故事影響的「主觀可靠度」</div>
                <div class="text-2xl font-bold font-mono text-rose-600 dark:text-rose-400 mt-1">
                  {{ vividStats.biasedReliabilityPct }}%
                </div>
                <div class="text-xs text-slate-600 dark:text-stone-400 mt-1">
                  偏離理性達 <strong>-{{ vividStats.gapPct }} 個百分點</strong>
                </div>
              </div>
            </div>
            <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
              除了過度看重生動的小樣本，心理學也發現人們<strong>不願改變既有想法（確認偏誤）</strong>：研究讓受試者閱讀同一份死刑嚇阻效果報告，原本支持與反對的人讀完後，雙方都覺得自己「更確信原本的立場」。
            </p>
          </div>
        </div>

        <!-- Tab 2: Overconfidence Calibration -->
        <div v-else-if="item.value === 'overconfidence'" class="mt-4 space-y-4">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
            <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
              心理學家常請受試者針對冷知識給出<strong>「90% 信賴區間」</strong>（也就是你有九成把握真實答案落在你的最小值與最大值之間）。結果多數人把區間估得太窄，實際命中率遠低於 90%——證明人類普遍<strong>過度自信（Overconfident）</strong>！你也來試試看：
            </p>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 space-y-2">
                <div class="text-xs font-bold text-slate-800 dark:text-stone-200">問題 1：聯合國共有幾個非洲會員國？</div>
                <div class="grid grid-cols-2 gap-2">
                  <div>
                    <label class="text-[11px] text-slate-500 dark:text-stone-400">下界（最小值）</label>
                    <UInput v-model.number="africaMin" type="number" size="xs" />
                  </div>
                  <div>
                    <label class="text-[11px] text-slate-500 dark:text-stone-400">上界（最大值）</label>
                    <UInput v-model.number="africaMax" type="number" size="xs" />
                  </div>
                </div>
                <div v-if="showCalibration" class="text-xs pt-1">
                  <UBadge :color="africaHit ? 'success' : 'error'" variant="subtle" size="xs">
                    {{ africaHit ? '命中！' : '沒命中（區間太窄或偏移）' }}
                  </UBadge>
                  <span class="ml-2 text-slate-600 dark:text-stone-400">真實答案：<strong>54 國</strong></span>
                </div>
              </div>

              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 space-y-2">
                <div class="text-xs font-bold text-slate-800 dark:text-stone-200">問題 2：北美最高峰（德納利峰）海拔幾公尺？</div>
                <div class="grid grid-cols-2 gap-2">
                  <div>
                    <label class="text-[11px] text-slate-500 dark:text-stone-400">下界（公尺）</label>
                    <UInput v-model.number="denaliMin" type="number" size="xs" />
                  </div>
                  <div>
                    <label class="text-[11px] text-slate-500 dark:text-stone-400">上界（公尺）</label>
                    <UInput v-model.number="denaliMax" type="number" size="xs" />
                  </div>
                </div>
                <div v-if="showCalibration" class="text-xs pt-1">
                  <UBadge :color="denaliHit ? 'success' : 'error'" variant="subtle" size="xs">
                    {{ denaliHit ? '命中！' : '沒命中（區間太窄或偏移）' }}
                  </UBadge>
                  <span class="ml-2 text-slate-600 dark:text-stone-400">真實答案：<strong>6,190 公尺</strong></span>
                </div>
              </div>
            </div>

            <UButton color="primary" size="sm" @click="revealCalibration">
              揭曉真實答案並檢驗校準度
            </UButton>
          </div>
        </div>

        <!-- Tab 3: 401(k) Default Inertia -->
        <div v-else class="mt-4 space-y-4">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">
                企業 401(k) 退休儲蓄計畫：只要改變「預設選項」，參與率天差地別！
              </span>
              <div class="flex flex-wrap gap-2">
                <UButton
                  size="xs"
                  :color="planDefault === 'opt-in' ? 'primary' : 'neutral'"
                  :variant="planDefault === 'opt-in' ? 'solid' : 'soft'"
                  @click="togglePlanDefault('opt-in')"
                >
                  方案 A：主動填表加入 (Opt-in)
                </UButton>
                <UButton
                  size="xs"
                  :color="planDefault === 'opt-out' ? 'success' : 'neutral'"
                  :variant="planDefault === 'opt-out' ? 'solid' : 'soft'"
                  @click="togglePlanDefault('opt-out')"
                >
                  方案 B：自動加入、可填表退出 (Opt-out)
                </UButton>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-4">
                <div class="text-xs text-slate-500 dark:text-stone-400">理性經濟人理論預測</div>
                <div class="text-lg font-bold text-slate-800 dark:text-stone-200 mt-1">兩者參與率應完全相同</div>
                <p class="text-xs text-slate-600 dark:text-stone-400 mt-1">
                  填一張簡單表格的成本極低，理性員工會依自身需求決定最優儲蓄，不受公司預設影響。
                </p>
              </div>
              <div
                class="rounded-xl border p-4 transition-colors"
                :class="
                  planDefault === 'opt-out'
                    ? 'bg-emerald-50/60 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-700'
                    : 'bg-amber-50/60 dark:bg-amber-950/35 border-amber-300 dark:border-amber-700'
                "
              >
                <div class="text-xs font-semibold text-slate-600 dark:text-stone-400">
                  {{ planDefault === 'opt-out' ? '自動加入 (Opt-out) 實證參與率' : '主動加入 (Opt-in) 實證參與率' }}
                </div>
                <div
                  class="text-2xl font-bold font-mono mt-1"
                  :class="planDefault === 'opt-out' ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'"
                >
                  {{ planDefault === 'opt-out' ? '約 85% – 90%' : '約 40% – 50%' }}
                </div>
                <p class="text-xs text-slate-600 dark:text-stone-400 mt-1">
                  真實員工展現強烈的<strong>慣性（Inertia）</strong>：大多數人會直接停留在公司設定的預設選項。
                </p>
              </div>
            </div>
          </div>
        </div>
      </template>
    </UTabs>

    <!-- Part B: Left-Digit Bias Interactive Lab -->
    <div class="pt-4 border-t border-stone-200 dark:border-stone-800 space-y-4">
      <div>
        <h3 class="text-base sm:text-lg font-bold text-slate-900 dark:text-stone-100">
          經典心理偏誤：左位數偏誤（Left-Digit Bias）
        </h3>
        <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 mt-0.5">
          為什麼商家最愛定價 $4.99 而不是 $5.00？因為大腦對數字「最左邊那一位」過度敏感！
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <!-- Odometer Cliff SVG -->
        <div class="lg:col-span-7 space-y-3 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">
                二手車里程數價格斷崖（百萬筆拍賣實證模型）
              </span>
              <UBadge color="error" variant="subtle" size="sm">
                當前里程：{{ odometerMiles.toLocaleString() }} 英里（左位數 {{ carStats.leftDigit }}）
              </UBadge>
            </div>

            <div class="space-y-1">
              <USlider v-model="odometerMiles" :min="70000" :max="95000" :step="1000" color="primary" />
              <div class="flex flex-wrap gap-1.5">
                <UButton size="xs" variant="soft" color="neutral" @click="odometerMiles = 78000">
                  78,000 英里
                </UButton>
                <UButton size="xs" variant="soft" color="primary" @click="odometerMiles = 79000">
                  79,000 英里（斷崖前）
                </UButton>
                <UButton size="xs" variant="soft" color="error" @click="odometerMiles = 80000">
                  80,000 英里（驟降 $210！）
                </UButton>
              </div>
            </div>

            <svg
              viewBox="0 0 420 205"
              class="w-full h-auto max-w-full select-none"
              role="img"
              aria-label="二手車里程數與拍賣價格左位數偏誤階梯斷崖圖"
            >
              <!-- Axes -->
              <line x1="48" y1="175" x2="395" y2="175" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
              <line x1="48" y1="25" x2="48" y2="175" stroke="var(--econ-svg-muted)" stroke-width="1.5" />

              <!-- Y labels -->
              <text x="42" y="34" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px]">$12.1k</text>
              <text x="42" y="104" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px]">$11.65k</text>
              <text x="42" y="176" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px]">$11.2k</text>

              <!-- X labels -->
              <text x="48" y="192" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[10px]">70k</text>
              <text x="184" y="192" text-anchor="middle" class="fill-rose-600 dark:fill-rose-400 text-[11px] font-bold">80k</text>
              <text x="320" y="192" text-anchor="middle" class="fill-rose-600 dark:fill-rose-400 text-[11px] font-bold">90k</text>

              <!-- Cliff markers -->
              <line x1="184" y1="26" x2="184" y2="175" stroke="#fda4af" stroke-dasharray="4 3" />
              <line x1="320" y1="26" x2="320" y2="175" stroke="#fda4af" stroke-dasharray="4 3" />

              <!-- Step curve -->
              <polyline
                :points="odometerCurvePoints"
                fill="none"
                stroke="#4f46e5"
                stroke-width="2.5"
              />

              <!-- Active point -->
              <circle :cx="currentCarX" :cy="currentCarY" r="6" fill="#e11d48" />
              <text
                :x="Math.min(350, Math.max(90, currentCarX))"
                :y="Math.max(22, currentCarY - 10)"
                text-anchor="middle"
                class="fill-rose-700 dark:fill-rose-300 text-[12px] font-bold"
              >
                拍賣價 ${{ carStats.price.toLocaleString() }}
              </text>
            </svg>

            <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
              實證研究顯示：里程從 <strong>78,000 → 79,000 英里</strong>（左位數同為 7）價格僅跌 <strong>$10</strong>；但從 <strong>79,000 → 80,000 英里</strong>（左位數從 7 跳成 8），價格竟瞬間暴跌 <strong>$210</strong>！
            </p>
          </div>
        </div>

        <!-- Pen Experiment -->
        <div class="lg:col-span-5 space-y-3 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
            <div class="text-sm font-semibold text-slate-800 dark:text-stone-200">
              雙筆定價實驗：只差 1 美分，銷量為何腰斬？
            </div>
            <div class="flex flex-wrap gap-2">
              <UButton
                size="xs"
                :color="penScenario === 'A' ? 'primary' : 'neutral'"
                :variant="penScenario === 'A' ? 'solid' : 'soft'"
                @click="selectPenScenario('A')"
              >
                情境一：$2.00 vs $3.99
              </UButton>
              <UButton
                size="xs"
                :color="penScenario === 'B' ? 'error' : 'neutral'"
                :variant="penScenario === 'B' ? 'solid' : 'soft'"
                @click="selectPenScenario('B')"
              >
                情境二：$1.99 vs $4.00
              </UButton>
            </div>

            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3.5 space-y-2">
              <div class="flex justify-between text-xs">
                <span class="text-slate-600 dark:text-stone-400">普通筆 vs. 高級筆標價</span>
                <span class="font-mono font-bold text-slate-900 dark:text-stone-100">
                  {{ penScenario === 'A' ? '$2.00 vs $3.99' : '$1.99 vs $4.00' }}
                </span>
              </div>
              <div class="flex justify-between text-xs">
                <span class="text-slate-600 dark:text-stone-400">大腦只看左位數的「心理價差」</span>
                <span class="font-mono font-bold text-amber-700 dark:text-amber-300">
                  {{ penScenario === 'A' ? '像 $2 與 $3（差 $1）' : '像 $1 與 $4（差 $3！）' }}
                </span>
              </div>
              <div class="pt-2 border-t border-stone-100 dark:border-stone-800/80">
                <div class="text-xs text-slate-500 dark:text-stone-400">選擇購買「高級筆」的消費者比例</div>
                <div
                  class="text-2xl font-bold font-mono mt-0.5"
                  :class="penScenario === 'A' ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'"
                >
                  {{ penScenario === 'A' ? '44%' : '18%' }}
                </div>
              </div>
            </div>

            <p class="text-xs text-slate-500 dark:text-stone-400 leading-relaxed">
              兩支筆的實際價差只從 $1.99 變成 $2.01（僅差 2 美分），但高級筆的銷量卻從 44% 暴跌到 18%！這就是零售業大量使用「.99 結尾」定價的心理原因。
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
