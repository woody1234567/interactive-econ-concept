<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  simulatePhillipsTimeInconsistency,
  calculateFeedbackRuleMoneyGrowth,
  type TimeInconsistencyStage
} from '~/utils/ch36Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeStage = ref<TimeInconsistencyStage>('rule_credible')
const unemploymentRate = ref<number>(6.5)
const activeRuleTab = ref<string>('targeting')

const stageButtons: { value: TimeInconsistencyStage; label: string; color: 'success' | 'secondary' | 'error' | 'neutral' }[] = [
  { value: 'rule_credible', label: '① 法則鎖定（0% 通膨）', color: 'success' },
  { value: 'discretion_surprise', label: '② 央行突襲寬鬆（短期甜頭）', color: 'secondary' },
  { value: 'discretion_skeptical', label: '③ 民眾識破上調預期（雙輸陷阱）', color: 'error' },
  { value: 'discretion_painful_disinflation', label: '④ 失信後的硬著陸', color: 'neutral' }
]

const ruleTabs = [
  { label: '通膨目標制（折衷方案）', value: 'targeting', icon: 'i-lucide-target' },
  { label: '固定 3% 貨幣成長法則', value: 'fixed', icon: 'i-lucide-lock' },
  { label: '失業率回饋法則', value: 'feedback', icon: 'i-lucide-sliders' },
  { label: '權衡裁量與歷史案例', value: 'discretion', icon: 'i-lucide-compass' }
]

const phillips = computed(() => simulatePhillipsTimeInconsistency(activeStage.value, 5.0))
const feedbackMoneyGrowth = computed(() => calculateFeedbackRuleMoneyGrowth(unemploymentRate.value, 5.0, 3.0))

function selectStage(stage: TimeInconsistencyStage) {
  activeStage.value = stage
  emit('complete')
}

function resetDefaults() {
  activeStage.value = 'rule_credible'
  unemploymentRate.value = 6.5
}

// Phillips SVG coordinate system (viewBox 0 0 380 230)
// Unemployment u in [0, 10], Inflation pi in [-2, 7]
const W = 380
const H = 230
const padL = 46
const padR = 22
const padT = 18
const padB = 34
const plotW = W - padL - padR
const plotH = H - padT - padB

function xU(u: number): number {
  return padL + (u / 10) * plotW
}

function yPi(pi: number): number {
  return padT + ((7 - pi) / 9) * plotH
}
</script>

<template>
  <section
    id="sec-rules-vs-discretion"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">辯論三 · 貨幣政策制度</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Rules vs. Discretion</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          貨幣政策應該遵循「明確法則」，還是交由央行「權衡裁量」？
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="resetDefaults"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 該把方向盤完全交給央行，還是幫它裝上法規護欄？
      </div>
      美國聯邦公開市場委員會（FOMC）大約每六週開一次會，幾乎擁有決定短期利率的完全自由裁量權。批評者打比方說：政府派警察維持治安時會訂下嚴格執法規範，為何給央行這麼大的經濟權力卻不設明確規則？欠缺約束的權衡可能引發選前助選的<strong>政治景氣循環（Political Business Cycle）</strong>，更會掉入<strong>時間不一致性（Time Inconsistency）</strong>陷阱。但支持權衡的一方反問：面對 1987 年股市單日崩跌 22% 或 2008 年金融海嘯，誰能事先寫出涵蓋所有黑天鵝的公式？
    </div>

    <!-- Stage Selector -->
    <div class="mt-4">
      <div class="text-xs font-semibold text-stone-600 dark:text-stone-400 mb-2">
        互動推演：點擊下方步驟，體驗「央行權衡」如何一步步走入時間不一致陷阱
      </div>
      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="btn in stageButtons"
          :key="btn.value"
          size="xs"
          :color="btn.color"
          :variant="activeStage === btn.value ? 'solid' : 'soft'"
          @click="selectStage(btn.value)"
        >
          {{ btn.label }}
        </UButton>
      </div>
    </div>

    <!-- Phillips Curve Lab -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="text-xs font-semibold text-stone-700 dark:text-stone-300">短期與長期菲利浦曲線（Phillips Curve）</span>
          <span class="text-xs text-stone-500 dark:text-stone-400">自然失業率 uₙ = 5%</span>
        </div>

        <svg
          :viewBox="`0 0 ${W} ${H}`"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="時間不一致性與菲利浦曲線移位圖"
        >
          <!-- Axes -->
          <line :x1="padL" :y1="padT" :x2="padL" :y2="H - padB" stroke="var(--econ-svg-muted)" stroke-width="1.6" />
          <line :x1="padL" :y1="yPi(0)" :x2="W - padR" :y2="yPi(0)" stroke="var(--econ-svg-muted)" stroke-width="1.4" />
          <line :x1="padL" :y1="H - padB" :x2="W - padR" :y2="H - padB" stroke="var(--econ-svg-grid)" stroke-width="1" />

          <!-- Y ticks -->
          <g v-for="pi in [0, 3, 6]" :key="pi">
            <text :x="padL - 8" :y="yPi(pi) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">
              {{ pi }}%
            </text>
          </g>
          <text x="12" y="28" font-size="11" font-weight="600" fill="var(--econ-svg-muted)">通膨</text>

          <!-- X ticks -->
          <g v-for="u in [2, 5, 8]" :key="u">
            <text :x="xU(u)" :y="H - 12" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)">
              {{ u }}%
            </text>
          </g>
          <text :x="W - padR" :y="H - 12" text-anchor="end" font-size="11" font-weight="600" fill="var(--econ-svg-muted)">
            失業率
          </text>

          <!-- LRPC at u = 5% -->
          <line
            :x1="xU(5)"
            :y1="padT + 4"
            :x2="xU(5)"
            :y2="H - padB"
            stroke="var(--econ-svg-muted)"
            stroke-width="2"
            stroke-dasharray="5 4"
          />
          <text :x="xU(5) + 6" :y="padT + 15" font-size="11" font-weight="700" fill="var(--econ-svg-text)">LRPC</text>

          <!-- SRPC (pi_e = 0%): pi = 5 - u -->
          <line
            :x1="xU(1)"
            :y1="yPi(4)"
            :x2="xU(6.8)"
            :y2="yPi(-1.8)"
            :stroke="phillips.expectedInflationPct === 0 ? '#059669' : '#d6d3d1'"
            :stroke-width="phillips.expectedInflationPct === 0 ? 2.6 : 1.6"
          />
          <text :x="xU(6.9)" :y="yPi(-1.2)" font-size="11" fill="var(--econ-svg-emerald-text)">SRPC(預期0%)</text>

          <!-- SRPC (pi_e = 3%): pi = 8 - u -->
          <line
            :x1="xU(1.5)"
            :y1="yPi(6.5)"
            :x2="xU(9)"
            :y2="yPi(-1)"
            :stroke="phillips.expectedInflationPct === 3 ? '#e11d48' : '#d6d3d1'"
            :stroke-width="phillips.expectedInflationPct === 3 ? 2.6 : 1.6"
          />
          <text :x="xU(8.4)" :y="yPi(0.6)" text-anchor="end" font-size="11" fill="var(--econ-svg-rose-text)">SRPC(預期3%)</text>

          <!-- Current Equilibrium Dot -->
          <line
            :x1="padL"
            :y1="yPi(phillips.actualInflationPct)"
            :x2="xU(phillips.unemploymentPct)"
            :y2="yPi(phillips.actualInflationPct)"
            stroke="#4f46e5"
            stroke-width="1"
            stroke-dasharray="3 3"
          />
          <line
            :x1="xU(phillips.unemploymentPct)"
            :y1="yPi(phillips.actualInflationPct)"
            :x2="xU(phillips.unemploymentPct)"
            :y2="H - padB"
            stroke="#4f46e5"
            stroke-width="1"
            stroke-dasharray="3 3"
          />
          <circle
            :cx="xU(phillips.unemploymentPct)"
            :cy="yPi(phillips.actualInflationPct)"
            r="6"
            fill="#4f46e5"
          />
          <text
            :x="xU(phillips.unemploymentPct) + 9"
            :y="yPi(phillips.actualInflationPct) - 6"
            font-size="11"
            font-weight="700"
            fill="var(--econ-svg-indigo-text)"
          >
            ({{ phillips.unemploymentPct }}%, {{ phillips.actualInflationPct }}%)
          </text>
        </svg>
      </div>

      <!-- Right: Outcome & Feedback Rule Calculator -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <UAlert
          :color="activeStage === 'rule_credible' ? 'success' : activeStage === 'discretion_surprise' ? 'warning' : 'error'"
          variant="soft"
          :title="phillips.title"
          :description="phillips.summary"
        />

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-2.5 text-center">
            <div class="text-xs text-stone-500 dark:text-stone-400">預期通膨</div>
            <div class="text-base font-bold text-stone-800 dark:text-stone-200 mt-0.5">{{ phillips.expectedInflationPct }}%</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-2.5 text-center">
            <div class="text-xs text-stone-500 dark:text-stone-400">實際通膨</div>
            <div class="text-base font-bold text-rose-700 dark:text-rose-300 mt-0.5">{{ phillips.actualInflationPct }}%</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-2.5 text-center">
            <div class="text-xs text-stone-500 dark:text-stone-400">失業率</div>
            <div class="text-base font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">{{ phillips.unemploymentPct }}%</div>
          </div>
        </div>

        <!-- Active Feedback Rule Mini Calculator -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
            <span class="font-semibold text-stone-800 dark:text-stone-200">積極回饋法則試算：目前失業率</span>
            <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ unemploymentRate.toFixed(1) }}%</span>
          </div>
          <USlider
            v-model="unemploymentRate"
            :min="3.0"
            :max="9.0"
            :step="0.5"
            color="primary"
            @update:model-value="emit('complete')"
          />
          <div class="mt-2.5 text-xs text-stone-700 dark:text-stone-300 flex flex-wrap items-center justify-between gap-2">
            <span>公式：3% + (失業率 − 5%)</span>
            <UBadge color="primary" variant="subtle" size="sm">
              法定貨幣年增率：{{ feedbackMoneyGrowth }}%
            </UBadge>
          </div>
        </div>
      </div>
    </div>

    <!-- Policy Spectrum & Historical Cases -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
      <div class="text-sm font-bold text-stone-900 dark:text-stone-100 mb-2.5">
        法則光譜與歷史考驗：除了非黑即白，還有折衷方案嗎？
      </div>
      <UTabs v-model="activeRuleTab" :items="ruleTabs" color="primary" variant="pill" size="sm" />
      <div class="mt-3 text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
        <template v-if="activeRuleTab === 'targeting'">
          <strong>通膨目標制（Inflation Targeting）：</strong>各國央行（包含美國聯準會於 2012 年正式宣布 2% 長期目標）最常採用的折衷方案。它通常設定一個目標或區間（如 1%–3%），並允許面對油價衝擊時暫時偏離——既不把央行的手腳綁死，又能大幅提升透明度、問責制並錨定長期通膨預期。
        </template>
        <template v-else-if="activeRuleTab === 'fixed'">
          <strong>固定 3% 貨幣成長法則：</strong>由於長期實質 GDP 平均年增約 3%，若立法規定貨幣供給每年固定成長 3%，即可實現長期物價穩定，並徹底杜絕政治干預與時間不一致性。缺點是面對重大金融危機時完全無法彈性應變。
        </template>
        <template v-else-if="activeRuleTab === 'feedback'">
          <strong>失業率回饋法則：</strong>在法則中加入經濟狀態回饋（例如失業率每高於自然率 1 個百分點，貨幣成長率就提高 1 個百分點），兼顧紀律與反景氣功能，但經濟學界對「最佳公式」仍缺乏共識。
        </template>
        <template v-else>
          <strong>權衡裁量與歷史反證：</strong>支持者指出，1979 年由卡特總統任命的聯準會主席伏克爾（Paul Volcker）非但沒有在選前寬鬆助選，反而狠下心緊縮抗通膨，甚至間接導致卡特連任落敗；1990–2000 年代央行也靠實際行動贏得低通膨公信力，可見「好制度」未必需要僵硬公式。
        </template>
      </div>
    </div>
  </section>
</template>
