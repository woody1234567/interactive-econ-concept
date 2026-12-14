<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  calcSqrtUtility,
  evaluateCoinFlipGamble,
  evaluateTwoOutcomeGamble
} from '~/utils/ch27Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// --- Part 1: Utility Function & Risk Aversion Lab ---
const currentWealth = ref(4000)
const betAmount = ref(1000)
const winProbPct = ref(50)

const gamble = computed(() =>
  evaluateCoinFlipGamble(currentWealth.value, betAmount.value, winProbPct.value / 100)
)

// SVG Utility curve U(W) = sqrt(W) for W in [0, 10000]
const uChart = { w: 400, h: 245, padL: 52, padR: 20, padT: 20, padB: 40 }
const maxWealth = 10000
const maxUtility = calcSqrtUtility(maxWealth) // 100

const ux = (w: number) =>
  uChart.padL + (w / maxWealth) * (uChart.w - uChart.padL - uChart.padR)
const uy = (u: number) =>
  uChart.h - uChart.padB - (u / maxUtility) * (uChart.h - uChart.padT - uChart.padB)

const utilityCurvePath = computed(() => {
  const pts: string[] = []
  for (let w = 0; w <= maxWealth; w += 200) {
    pts.push(`${w === 0 ? 'M' : 'L'} ${ux(w).toFixed(1)} ${uy(calcSqrtUtility(w)).toFixed(1)}`)
  }
  return pts.join(' ')
})

// --- Game Show Two-Outcome Comparison (Jamal $4M sure vs 60% $1M / 40% $9M) ---
const highProbPct = ref(40)
const gameShow = computed(() => evaluateTwoOutcomeGamble(4, 1, 9, highProbPct.value / 100))

// --- Part 2: Insurance Market Failure Classifier ---
interface InsuranceCase {
  id: string
  category: string
  scenario: string
  correctType: 'adverse-selection' | 'moral-hazard'
  explanation: string
}

const insuranceCases: InsuranceCase[] = [
  {
    id: 'ins-1',
    category: '健康保險',
    scenario: '有家族遺傳病史或慢性病的高風險族群，比完全健康的人更積極投保高額醫療險。',
    correctType: 'adverse-selection',
    explanation: '這屬於「逆向選擇（Adverse Selection）」：發生在投保前，高風險者因最能從保險獲益，投保意願遠高於低風險者。'
  },
  {
    id: 'ins-2',
    category: '健康保險',
    scenario: '買了全額給付的醫療險後，部分保戶覺得生病反正有保險公司買單，因此減少運動或忽略健康飲食。',
    correctType: 'moral-hazard',
    explanation: '這屬於「道德風險（Moral Hazard）」：發生在投保後，因為損失由保險公司分攤，保戶降低自我保護與謹慎行為的誘因。'
  },
  {
    id: 'ins-3',
    category: '汽車保險',
    scenario: '習慣超速、常發生擦撞的魯莽駕駛，特別傾向購買最高保額的汽車全險。',
    correctType: 'adverse-selection',
    explanation: '這屬於「逆向選擇（Adverse Selection）」：保險公司在簽約前難以完全分辨駕駛技術好壞，導致高風險駕駛集中投保。'
  },
  {
    id: 'ins-4',
    category: '汽車保險',
    scenario: '投保竊盜險與車體險後，車主停車不再鎖方向盤，雨天開車也比以前更不小心。',
    correctType: 'moral-hazard',
    explanation: '這屬於「道德風險（Moral Hazard）」：投保後因事故代價轉嫁給保險公司，降低了保戶小心駕駛與防盜的誘因。'
  }
]

const selectedAnswers = ref<Record<string, 'adverse-selection' | 'moral-hazard' | undefined>>({})
const chooseInsuranceType = (id: string, choice: 'adverse-selection' | 'moral-hazard') => {
  selectedAnswers.value[id] = choice
  emit('complete')
}

const resetAll = () => {
  currentWealth.value = 4000
  betAmount.value = 1000
  winProbPct.value = 50
  highProbPct.value = 40
  selectedAnswers.value = {}
}
</script>

<template>
  <section
    id="sec-risk-insurance"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="secondary" variant="subtle" size="sm">核心工具 2 · 風險管理</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">效用函數 / 保險市場</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          風險趨避與保險市場的兩難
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
    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 為什麼多數人拒絕「正面贏 $1,000、反面輸 $1,000」的公平賭局？
      </div>
      生活充滿不確定性：滑雪可能摔傷、開車可能碰撞、投資股票可能下跌。假設朋友找你玩擲硬幣遊戲，正面她給你 $1,000，反面你給她 $1,000——這是一場期望輸贏為 0 的公平賭局，但大多數人仍會搖頭拒絕。
      經濟學家稱這種心理為<strong>風險趨避（Risk Aversion）</strong>：人們對「損失」的痛苦感，大於獲得同等「收益」的快樂感。
    </div>

    <!-- Interactive Lab 1: Concave Utility Function -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-slate-700 dark:text-stone-300">目前財富水準（W）</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">${{ currentWealth.toLocaleString('en-US') }}</span>
            </div>
            <USlider
              v-model="currentWealth"
              :min="2000"
              :max="7500"
              :step="500"
              color="primary"
              @update:model-value="emit('complete')"
            />
          </div>

          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-slate-700 dark:text-stone-300">賭局輸贏金額（±ΔW）</span>
              <span class="font-mono font-bold text-amber-700 dark:text-amber-300">±${{ betAmount.toLocaleString('en-US') }}</span>
            </div>
            <USlider
              v-model="betAmount"
              :min="500"
              :max="Math.min(2000, currentWealth)"
              :step="250"
              color="secondary"
              @update:model-value="emit('complete')"
            />
          </div>

          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-slate-700 dark:text-stone-300">贏錢機率（p）</span>
              <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">{{ winProbPct }}%</span>
            </div>
            <USlider
              v-model="winProbPct"
              :min="30"
              :max="75"
              :step="5"
              color="success"
              @update:model-value="emit('complete')"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-3">
            <div class="text-xs text-emerald-800 dark:text-emerald-300">贏 ${{ betAmount }} 的效用增量</div>
            <div class="text-base sm:text-lg font-bold font-mono text-emerald-800 dark:text-emerald-300 mt-0.5">
              +{{ gamble.utilityGain.toFixed(2) }}
            </div>
          </div>
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30 p-3">
            <div class="text-xs text-rose-800 dark:text-rose-300">輸 ${{ betAmount }} 的效用損失</div>
            <div class="text-base sm:text-lg font-bold font-mono text-rose-800 dark:text-rose-300 mt-0.5">
              -{{ gamble.utilityLoss.toFixed(2) }}
            </div>
          </div>
        </div>

        <UAlert
          :color="gamble.willAccept ? 'success' : 'error'"
          variant="subtle"
          :icon="gamble.willAccept ? 'i-lucide-thumbs-up' : 'i-lucide-shield-alert'"
          :title="gamble.willAccept ? '期望效用上升：願意接受這場賭局' : '期望效用下降：風險趨避者會拒絕賭局'"
          :description="`目前效用 ${gamble.utilityCurrent.toFixed(2)} vs. 賭局期望效用 ${gamble.expectedUtility.toFixed(2)}（確定等值約 $${Math.round(gamble.certaintyEquivalent).toLocaleString('en-US')}）。因為財富越多、邊際效用越低，輸錢的痛（-${gamble.utilityLoss.toFixed(2)}）大於贏錢的喜悅（+${gamble.utilityGain.toFixed(2)}）。`"
        />
      </div>

      <!-- SVG Concave Utility Function -->
      <div class="lg:col-span-7 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="text-xs font-bold text-slate-700 dark:text-stone-300">財富效用函數：邊際效用遞減（曲線越往右越平緩）</span>
            <span class="text-xs font-mono text-slate-500 dark:text-stone-400">U(W) = √W</span>
          </div>
          <svg
            :viewBox="`0 0 ${uChart.w} ${uChart.h}`"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="財富效用函數與風險趨避視覺化圖表"
          >
            <!-- Gridlines -->
            <g v-for="uTick in [0, 25, 50, 75, 100]" :key="uTick">
              <line
                :x1="uChart.padL"
                :x2="uChart.w - uChart.padR"
                :y1="uy(uTick)"
                :y2="uy(uTick)"
                stroke="var(--econ-svg-grid)"
                stroke-width="1"
              />
              <text
                :x="uChart.padL - 8"
                :y="uy(uTick) + 4"
                text-anchor="end"
                class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono"
              >
                {{ uTick }}
              </text>
            </g>

            <!-- Axes -->
            <line
              :x1="uChart.padL"
              :y1="uChart.padT"
              :x2="uChart.padL"
              :y2="uChart.h - uChart.padB"
              stroke="var(--econ-svg-muted-slate)"
              stroke-width="1.5"
            />
            <line
              :x1="uChart.padL"
              :y1="uChart.h - uChart.padB"
              :x2="uChart.w - uChart.padR"
              :y2="uChart.h - uChart.padB"
              stroke="var(--econ-svg-muted-slate)"
              stroke-width="1.5"
            />

            <!-- X ticks -->
            <g v-for="wTick in [0, 2500, 5000, 7500, 10000]" :key="wTick">
              <text
                :x="ux(wTick)"
                :y="uChart.h - uChart.padB + 17"
                text-anchor="middle"
                class="fill-slate-600 dark:fill-stone-300 text-[11px] font-mono"
              >
                ${{ wTick / 1000 }}k
              </text>
            </g>
            <text
              :x="(uChart.padL + uChart.w - uChart.padR) / 2"
              :y="uChart.h - 6"
              text-anchor="middle"
              class="fill-slate-700 dark:fill-stone-200 text-[11px] font-semibold"
            >
              財富水準 Wealth
            </text>

            <!-- Utility loss bracket (Rose) on Y axis -->
            <rect
              :x="uChart.padL"
              :y="uy(gamble.utilityCurrent)"
              :width="Math.max(0, ux(gamble.wealthLose) - uChart.padL)"
              :height="Math.max(0, uy(gamble.utilityLose) - uy(gamble.utilityCurrent))"
              fill="var(--econ-svg-area-rose)"
              fill-opacity="0.55"
            />
            <!-- Utility gain bracket (Emerald) -->
            <rect
              :x="uChart.padL"
              :y="uy(gamble.utilityWin)"
              :width="Math.max(0, ux(gamble.currentWealth) - uChart.padL)"
              :height="Math.max(0, uy(gamble.utilityCurrent) - uy(gamble.utilityWin))"
              fill="var(--econ-svg-area-emerald)"
              fill-opacity="0.6"
            />

            <!-- Concave Curve -->
            <path
              :d="utilityCurvePath"
              fill="none"
              stroke="#4f46e5"
              stroke-width="2.8"
              stroke-linecap="round"
            />

            <!-- Chord connecting Lose and Win -->
            <line
              :x1="ux(gamble.wealthLose)"
              :y1="uy(gamble.utilityLose)"
              :x2="ux(gamble.wealthWin)"
              :y2="uy(gamble.utilityWin)"
              stroke="var(--econ-svg-muted-slate)"
              stroke-width="1.5"
              stroke-dasharray="4 3"
            />

            <!-- Dashed guide lines for Lose, Current, Win -->
            <line
              :x1="ux(gamble.wealthLose)"
              :x2="ux(gamble.wealthLose)"
              :y1="uy(gamble.utilityLose)"
              :y2="uChart.h - uChart.padB"
              stroke="#e11d48"
              stroke-width="1.2"
              stroke-dasharray="3 3"
            />
            <line
              :x1="ux(gamble.currentWealth)"
              :x2="ux(gamble.currentWealth)"
              :y1="uy(gamble.utilityCurrent)"
              :y2="uChart.h - uChart.padB"
              stroke="#4f46e5"
              stroke-width="1.2"
              stroke-dasharray="3 3"
            />
            <line
              :x1="ux(gamble.wealthWin)"
              :x2="ux(gamble.wealthWin)"
              :y1="uy(gamble.utilityWin)"
              :y2="uChart.h - uChart.padB"
              stroke="#059669"
              stroke-width="1.2"
              stroke-dasharray="3 3"
            />

            <!-- Markers -->
            <circle :cx="ux(gamble.wealthLose)" :cy="uy(gamble.utilityLose)" r="5" fill="#e11d48" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            <circle :cx="ux(gamble.currentWealth)" :cy="uy(gamble.utilityCurrent)" r="5.5" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            <circle :cx="ux(gamble.wealthWin)" :cy="uy(gamble.utilityWin)" r="5" fill="#059669" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />

            <!-- Labels -->
            <text :x="ux(gamble.wealthLose) - 6" :y="uy(gamble.utilityLose) - 8" text-anchor="end" class="fill-rose-700 dark:fill-rose-300 text-[11px] font-bold">
              輸錢
            </text>
            <text :x="ux(gamble.currentWealth)" :y="uy(gamble.utilityCurrent) - 10" text-anchor="middle" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">
              目前
            </text>
            <text :x="ux(gamble.wealthWin) + 6" :y="uy(gamble.utilityWin) - 8" text-anchor="start" class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold">
              贏錢
            </text>
          </svg>
        </div>

        <!-- Mini Game Show Interactive Box -->
        <div class="mt-4 rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-xs sm:text-sm font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
              <UIcon name="i-lucide-trophy" class="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              進階思辨：益智節目終極二選一（U = W<sup>1/2</sup>）
            </div>
            <UBadge :color="gameShow.preferSureOption ? 'primary' : 'success'" variant="soft" size="xs">
              {{ gameShow.preferSureOption ? '應選 A：穩拿 $400 萬' : '應選 B：挑戰抽獎' }}
            </UBadge>
          </div>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
            參賽者面對 <strong>(A) 穩拿 $400 萬</strong>，或 <strong>(B) 抽獎：{{ 100 - highProbPct }}% 拿 $100 萬、{{ highProbPct }}% 拿 $900 萬</strong>。試著調整贏得 $900 萬的機率，觀察「期望獎金」與「期望效用」如何分道揚鑣：
          </p>
          <div class="space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-semibold text-slate-700 dark:text-stone-300">抽中 $900 萬的機率</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ highProbPct }}%</span>
            </div>
            <USlider v-model="highProbPct" :min="10" :max="80" :step="5" color="primary" @update:model-value="emit('complete')" />
          </div>
          <div class="grid grid-cols-2 gap-3 text-xs">
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
              <div class="text-slate-500 dark:text-stone-400">方案 A（穩拿 $4M）</div>
              <div class="font-mono font-bold text-slate-900 dark:text-stone-100 mt-0.5">期望獎金 $4.00M · 效用 {{ gameShow.sureUtility.toFixed(2) }}</div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
              <div class="text-slate-500 dark:text-stone-400">方案 B（抽獎）</div>
              <div class="font-mono font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">
                期望獎金 ${{ gameShow.expectedPrize.toFixed(2) }}M · 效用 {{ gameShow.expectedUtility.toFixed(2) }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <hr class="border-stone-200 dark:border-stone-800" />

    <!-- Part 2: Insurance Market & Two Problems -->
    <div class="space-y-4">
      <div>
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
          <UIcon name="i-lucide-umbrella" class="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          保險市場的本質與兩大失靈障礙
        </h3>
        <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 mt-1 leading-relaxed">
          從整個經濟體的角度看，保險的功能並<strong>不是消滅風險</strong>（買了火險不會讓火災消失），而是<strong>更有效率地分散風險</strong>——讓 10,000 人各自承擔 1/10,000 的火災風險，遠比讓 1 個人獨自承受家破人亡容易得多。除了車險、火險、醫療險與壽險外，還有對抗「活太長、積蓄花光」風險的<strong>年金（Annuity）</strong>。
          然而，保險市場存在兩大資訊不對稱難題，會推高保費並讓部分低風險者選擇退出：
        </p>
      </div>

      <!-- Interactive Classification Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <div
          v-for="item in insuranceCases"
          :key="item.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 flex flex-col justify-between gap-3"
        >
          <div class="space-y-2">
            <UBadge color="neutral" variant="soft" size="xs">{{ item.category }}</UBadge>
            <p class="text-xs sm:text-sm text-slate-800 dark:text-stone-200 leading-relaxed">{{ item.scenario }}</p>
          </div>

          <div class="space-y-2">
            <div class="flex flex-wrap gap-2">
              <UButton
                size="xs"
                :color="selectedAnswers[item.id] === 'adverse-selection' ? (item.correctType === 'adverse-selection' ? 'success' : 'error') : 'neutral'"
                :variant="selectedAnswers[item.id] === 'adverse-selection' ? 'solid' : 'outline'"
                @click="chooseInsuranceType(item.id, 'adverse-selection')"
              >
                逆向選擇 (Adverse Selection)
              </UButton>
              <UButton
                size="xs"
                :color="selectedAnswers[item.id] === 'moral-hazard' ? (item.correctType === 'moral-hazard' ? 'success' : 'error') : 'neutral'"
                :variant="selectedAnswers[item.id] === 'moral-hazard' ? 'solid' : 'outline'"
                @click="chooseInsuranceType(item.id, 'moral-hazard')"
              >
                道德風險 (Moral Hazard)
              </UButton>
            </div>

            <div
              v-if="selectedAnswers[item.id]"
              class="rounded-lg p-2.5 text-xs leading-relaxed"
              :class="
                selectedAnswers[item.id] === item.correctType
                  ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800/70'
                  : 'bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 border border-rose-200 dark:border-rose-800/70'
              "
            >
              <strong>{{ selectedAnswers[item.id] === item.correctType ? '判斷正確！' : '再想一下：' }}</strong>
              {{ item.explanation }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
