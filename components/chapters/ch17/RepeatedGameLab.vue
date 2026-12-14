<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  computeRepeatedRoundPayoff,
  formatCh17Currency,
  getAiStrategyMove,
  simulateGrimTriggerComparison,
  type AiStrategyId,
  type RepeatedMove
} from '~/utils/ch17Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Part 1: Grim Trigger cumulative profit simulator
const weeks = ref<number>(8)
const sim = computed(() => simulateGrimTriggerComparison(weeks.value))

const svgW = 420
const svgH = 220
const pad = { top: 22, right: 24, bottom: 36, left: 56 }
const plotW = svgW - pad.left - pad.right
const plotH = svgH - pad.top - pad.bottom

const maxProfit = computed(() =>
  Math.max(4000, sim.value.finalCoopCumulative, sim.value.finalDefectCumulative)
)
const xScale = (w: number) =>
  pad.left + (weeks.value <= 1 ? 0.5 : (w - 1) / (weeks.value - 1)) * plotW
const yScale = (val: number) => pad.top + ((maxProfit.value - val) / maxProfit.value) * plotH

const coopPath = computed(() =>
  sim.value.points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xScale(p.week).toFixed(1)} ${yScale(p.coopCumulative).toFixed(1)}`)
    .join(' ')
)

const defectPath = computed(() =>
  sim.value.points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xScale(p.week).toFixed(1)} ${yScale(p.defectCumulative).toFixed(1)}`)
    .join(' ')
)

// Part 2: Interactive Repeated Game Sandbox (vs AI strategies)
interface RoundLog {
  round: number
  playerMove: RepeatedMove
  aiMove: RepeatedMove
  playerProfit: number
  aiProfit: number
  marketPrice: number
}

const aiStrategy = ref<AiStrategyId>('tit-for-tat')
const roundLogs = ref<RoundLog[]>([])
const maxRounds = 6

const aiOptions: Array<{ id: AiStrategyId; label: string; desc: string }> = [
  {
    id: 'tit-for-tat',
    label: '以牙還牙（Tit-for-Tat）',
    desc: '第 1 輪先友善合作，之後完全複製你上一輪的動作（你背叛就報復，你改回合作就原諒）。'
  },
  {
    id: 'grim-trigger',
    label: '冷酷觸發（Grim Trigger）',
    desc: '一開始合作，但只要你背叛一次，接下來永遠背叛到底、絕不原諒。'
  },
  {
    id: 'always-cooperate',
    label: '永遠合作',
    desc: '不管你怎麼偷增產，永遠只抽 30 加侖。'
  },
  {
    id: 'always-defect',
    label: '永遠背叛',
    desc: '永遠抽 40 加侖，毫不留情。'
  }
]

const currentAiDesc = computed(
  () => aiOptions.find((a) => a.id === aiStrategy.value)?.desc ?? ''
)

const playerTotal = computed(() => roundLogs.value.reduce((acc, r) => acc + r.playerProfit, 0))
const aiTotal = computed(() => roundLogs.value.reduce((acc, r) => acc + r.aiProfit, 0))

const playRound = (move: RepeatedMove) => {
  if (roundLogs.value.length >= maxRounds) return
  const history = roundLogs.value.map((r) => r.playerMove)
  const aiMove = getAiStrategyMove(aiStrategy.value, history)
  const payoff = computeRepeatedRoundPayoff(move, aiMove)

  roundLogs.value.push({
    round: roundLogs.value.length + 1,
    playerMove: move,
    aiMove,
    playerProfit: payoff.playerProfit,
    aiProfit: payoff.aiProfit,
    marketPrice: payoff.marketPrice
  })
  emit('complete')
}

const resetMatch = () => {
  roundLogs.value = []
}

const selectStrategy = (id: AiStrategyId) => {
  aiStrategy.value = id
  roundLogs.value = []
  emit('complete')
}

const moveLabel = (m: RepeatedMove) => (m === 'cooperate' ? '合作（30 加侖）' : '背叛（40 加侖）')
</script>

<template>
  <section
    id="sec-repeated-game"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="success" variant="subtle">重複賽局 · 合作如何誕生</UBadge>
          <UBadge color="neutral" variant="soft">長期利潤與以牙還牙沙盒</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          重複賽局與以牙還牙：何時能維持合作？
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="weeks = 8; resetMatch()"
      >
        重設模擬
      </UButton>
    </div>

    <div
      class="rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300"
    >
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 每個週六都要見面，以及經典的電腦錦標賽
      </div>
      如果傑克和吉兒只賣一次水，雙方幾乎注定背叛。但如果他們知道<strong>每個週六</strong>都會繼續在鎮上賣水呢？
      只要約定「誰敢偷增產，以後大家就永遠維持 40 加侖高產量互相報復」，背叛者雖然第 1 週多賺了 $200，之後卻每週少賺 $200！
      政治學者艾克塞羅德（Robert Axelrod）曾舉辦「重複囚徒困境電腦程式錦標賽」，最後擊敗所有複雜演算法的冠軍，竟是極簡的<strong>以牙還牙（Tit-for-Tat）</strong>策略。
    </div>

    <!-- Part 1: Cumulative Profit Chart -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span class="font-semibold text-slate-800 dark:text-stone-200">賽局重複週數</span>
            <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">{{ weeks }} 週</span>
          </div>
          <USlider
            v-model="weeks"
            :min="1"
            :max="12"
            :step="1"
            color="success"
            class="w-full"
            @update:model-value="emit('complete')"
          />
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
            比較兩種選擇：① <strong>持續合作</strong>（每週賺 $1,800）vs. ② <strong>第 1 週背叛</strong>（第 1 週賺 $2,000，但觸發報復後第 2 週起每週只賺 $1,600）。
          </p>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35 p-3">
            <div class="text-xs text-emerald-800 dark:text-emerald-300 font-medium">持續合作累積利潤</div>
            <div class="text-lg font-bold font-mono text-emerald-900 dark:text-emerald-200">
              {{ formatCh17Currency(sim.finalCoopCumulative) }}
            </div>
          </div>
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/60 dark:bg-rose-950/35 p-3">
            <div class="text-xs text-rose-800 dark:text-rose-300 font-medium">第 1 週背叛累積利潤</div>
            <div class="text-lg font-bold font-mono text-rose-900 dark:text-rose-200">
              {{ formatCh17Currency(sim.finalDefectCumulative) }}
            </div>
          </div>
        </div>

        <UAlert
          :color="sim.cooperationWins ? 'success' : 'warning'"
          variant="soft"
          :icon="sim.cooperationWins ? 'i-lucide-trending-up' : 'i-lucide-clock'"
          :title="
            weeks === 1
              ? '只玩 1 週：背叛多賺 $200（單次賽局必背叛）'
              : weeks === 2
                ? '玩 2 週：剛好打平（$3,600 vs $3,600）'
                : `玩 ${weeks} 週：合作比背叛多賺 ${formatCh17Currency(sim.finalCoopCumulative - sim.finalDefectCumulative)}！`
          "
          description="只要廠商夠重視未來利潤，短期背叛的一次性甜頭就會被長期報復的損失淹沒，合作因而變得可信。"
        />
      </div>

      <div class="lg:col-span-7 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="text-xs font-bold text-slate-700 dark:text-stone-300 mb-2">
            累積利潤比較：持續合作（綠線）vs. 背叛遭報復（紅線）
          </div>
          <svg
            :viewBox="`0 0 ${svgW} ${svgH}`"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="重複賽局累積利潤比較折線圖"
          >
            <!-- Axes -->
            <line :x1="pad.left" :y1="pad.top" :x2="pad.left" :y2="yScale(0)" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line :x1="pad.left" :y1="yScale(0)" :x2="svgW - pad.right" :y2="yScale(0)" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

            <!-- Horizontal grid -->
            <line
              :x1="pad.left"
              :y1="yScale(maxProfit / 2)"
              :x2="svgW - pad.right"
              :y2="yScale(maxProfit / 2)"
              stroke="var(--econ-svg-grid)"
              stroke-dasharray="3 3"
            />

            <!-- Lines -->
            <path v-if="weeks > 1" :d="coopPath" fill="none" stroke="#059669" stroke-width="2.5" />
            <path v-if="weeks > 1" :d="defectPath" fill="none" stroke="#e11d48" stroke-width="2.5" stroke-dasharray="5 3" />

            <!-- Data points -->
            <g v-for="pt in sim.points" :key="pt.week">
              <circle :cx="xScale(pt.week)" :cy="yScale(pt.coopCumulative)" r="4" fill="#059669" />
              <circle :cx="xScale(pt.week)" :cy="yScale(pt.defectCumulative)" r="4" fill="#e11d48" />
              <text
                :x="xScale(pt.week)"
                :y="yScale(0) + 16"
                text-anchor="middle"
                class="fill-slate-500 dark:fill-stone-400 text-[11px]"
              >
                W{{ pt.week }}
              </text>
            </g>

            <!-- Y ticks -->
            <text :x="pad.left - 8" :y="yScale(maxProfit) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">
              ${{ (maxProfit / 1000).toFixed(1) }}k
            </text>
            <text :x="pad.left - 8" :y="yScale(maxProfit / 2) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">
              ${{ (maxProfit / 2000).toFixed(1) }}k
            </text>
            <text :x="pad.left - 8" :y="yScale(0) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">
              $0
            </text>

            <text :x="pad.left + plotW / 2" :y="svgH - 4" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-semibold">
              營業週數（Week）
            </text>
          </svg>
        </div>
      </div>
    </div>

    <!-- Part 2: Interactive Repeated Match Sandbox -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
            實戰沙盒：與不同策略的對手進行 {{ maxRounds }} 回合雙占賽局
          </h3>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
            選擇對手策略後，親自決定每一輪要「合作（30 加侖）」或「背叛（40 加侖）」，觀察不同策略的長期勝負！
          </p>
        </div>
        <UButton size="xs" variant="outline" color="neutral" @click="resetMatch">
          重新開局
        </UButton>
      </div>

      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="opt in aiOptions"
          :key="opt.id"
          size="xs"
          :color="aiStrategy === opt.id ? 'primary' : 'neutral'"
          :variant="aiStrategy === opt.id ? 'solid' : 'outline'"
          @click="selectStrategy(opt.id)"
        >
          {{ opt.label }}
        </UButton>
      </div>

      <div class="text-xs text-slate-600 dark:text-stone-400 bg-white dark:bg-stone-900 rounded-lg border border-stone-200 dark:border-stone-800 px-3 py-2">
        <strong>目前對手性格：</strong>{{ currentAiDesc }}
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <UButton
          color="success"
          icon="i-lucide-handshake"
          :disabled="roundLogs.length >= maxRounds"
          @click="playRound('cooperate')"
        >
          本輪合作（抽 30 加侖）
        </UButton>
        <UButton
          color="error"
          icon="i-lucide-flame"
          :disabled="roundLogs.length >= maxRounds"
          @click="playRound('defect')"
        >
          本輪背叛（抽 40 加侖）
        </UButton>
        <span class="text-xs font-mono text-slate-600 dark:text-stone-400">
          進度：{{ roundLogs.length }} / {{ maxRounds }} 輪
        </span>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-indigo-200 dark:border-indigo-800/70 p-3">
          <div class="text-xs text-indigo-700 dark:text-indigo-300">你的累積利潤</div>
          <div class="text-lg font-bold font-mono text-indigo-900 dark:text-indigo-200">{{ formatCh17Currency(playerTotal) }}</div>
        </div>
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-amber-200 dark:border-amber-800/70 p-3">
          <div class="text-xs text-amber-800 dark:text-amber-300">對手的累積利潤</div>
          <div class="text-lg font-bold font-mono text-amber-900 dark:text-amber-200">{{ formatCh17Currency(aiTotal) }}</div>
        </div>
      </div>

      <div v-if="roundLogs.length > 0" class="w-full overflow-x-auto rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900">
        <table class="w-full text-xs text-left border-collapse">
          <thead class="bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300">
            <tr>
              <th class="px-3 py-2">回合</th>
              <th class="px-3 py-2">你的選擇</th>
              <th class="px-3 py-2">對手選擇</th>
              <th class="px-3 py-2">市場價格</th>
              <th class="px-3 py-2">你的利潤</th>
              <th class="px-3 py-2">對手利潤</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-200 dark:divide-stone-800">
            <tr v-for="log in roundLogs" :key="log.round">
              <td class="px-3 py-2 font-mono font-semibold">第 {{ log.round }} 輪</td>
              <td class="px-3 py-2">
                <UBadge :color="log.playerMove === 'cooperate' ? 'success' : 'error'" variant="subtle" size="xs">
                  {{ moveLabel(log.playerMove) }}
                </UBadge>
              </td>
              <td class="px-3 py-2">
                <UBadge :color="log.aiMove === 'cooperate' ? 'success' : 'error'" variant="subtle" size="xs">
                  {{ moveLabel(log.aiMove) }}
                </UBadge>
              </td>
              <td class="px-3 py-2 font-mono">{{ formatCh17Currency(log.marketPrice) }}</td>
              <td class="px-3 py-2 font-mono font-semibold text-indigo-700 dark:text-indigo-300">{{ formatCh17Currency(log.playerProfit) }}</td>
              <td class="px-3 py-2 font-mono font-semibold text-amber-800 dark:text-amber-300">{{ formatCh17Currency(log.aiProfit) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <UAlert
        v-if="roundLogs.length >= maxRounds"
        color="primary"
        variant="soft"
        icon="i-lucide-trophy"
        title="6 回合對決結束！"
        :description="
          aiStrategy === 'tit-for-tat'
            ? '試著比較：全程合作可拿 $10,800；若你中途背叛再改回合作，以牙還牙會在懲罰你一輪後重新原諒你，不像冷酷觸發那樣永遠兩敗俱傷！這正是「友善起步、即時懲罰、願意原諒」能稱霸錦標賽的秘訣。'
            : '你可以切換上方不同的對手策略重玩一次，親身體驗冷酷觸發、永遠背叛與以牙還牙之間的差異。'
        "
      />
    </div>
  </section>
</template>
