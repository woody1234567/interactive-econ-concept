<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  WATER_DEMAND_SCHEDULE,
  computeDuopolyOutcome,
  formatCh17Currency
} from '~/utils/ch17Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const jackQ = ref<number>(30)
const jillQ = ref<number>(30)
const showSchedule = ref(false)

const outcome = computed(() => computeDuopolyOutcome(jackQ.value, jillQ.value))

const presets = [
  { id: 'cartel', label: '卡特爾協議 (30, 30)', q1: 30, q2: 30, color: 'secondary' as const },
  { id: 'cheat', label: '傑克偷增產 (40, 30)', q1: 40, q2: 30, color: 'primary' as const },
  { id: 'nash', label: '納許均衡 (40, 40)', q1: 40, q2: 40, color: 'success' as const },
  { id: 'over', label: '再增產測試 (50, 40)', q1: 50, q2: 40, color: 'error' as const },
  { id: 'comp', label: '完全競爭 (60, 60)', q1: 60, q2: 60, color: 'neutral' as const }
]

const applyPreset = (q1: number, q2: number) => {
  jackQ.value = q1
  jillQ.value = q2
  emit('complete')
}

const resetDefaults = () => {
  jackQ.value = 30
  jillQ.value = 30
}

const handleSliderChange = () => {
  emit('complete')
}

// SVG coordinate mapping for Demand Curve (P = 120 - Q)
const svgW = 420
const svgH = 260
const pad = { top: 24, right: 24, bottom: 42, left: 50 }
const plotW = svgW - pad.left - pad.right
const plotH = svgH - pad.top - pad.bottom

const xScale = (q: number) => pad.left + (Math.min(125, Math.max(0, q)) / 125) * plotW
const yScale = (p: number) => pad.top + ((125 - Math.min(125, Math.max(0, p))) / 125) * plotH

const currentX = computed(() => xScale(Math.min(120, outcome.value.totalQ)))
const currentY = computed(() => yScale(outcome.value.price))

const statusAlert = computed(() => {
  const o = outcome.value
  if (o.isNashEquilibrium) {
    return {
      color: 'success' as const,
      icon: 'i-lucide-scale',
      title: '納許均衡（Nash Equilibrium）：雙方各抽 40 加侖',
      description:
        '在吉兒抽 40 加侖的情況下，傑克抽 40 加侖可賺 $1,600；若試圖多抽到 50 加侖，價格會跌到 $30，利潤反而降為 $1,500。雙方都沒有單方面改變產量的誘因，市場因此停在 Q = 80、P = $40。'
    }
  }
  if (o.q1 === 30 && o.q2 === 30) {
    return {
      color: 'warning' as const,
      icon: 'i-lucide-handshake',
      title: '卡特爾／獨占結果：總利潤最高（$3,600），但極度脆弱！',
      description:
        '兩人合起來只賣 60 加侖、每加侖 $60，每人分得 $1,800。但傑克立刻會發現：只要偷偷多抽 10 加侖（變成 40 加侖），雖然市價跌到 $50，自己的利潤卻暴增到 $2,000！試著點上方「傑克偷增產」看看。'
    }
  }
  if (o.isCompetitiveOutcome) {
    return {
      color: 'neutral' as const,
      icon: 'i-lucide-sparkles',
      title: '完全競爭基準點：P = MC = $0、Q = 120 加侖',
      description:
        '這是對社會整體最有效率的產量（無謂損失為 $0），但兩位賣家利潤歸零。寡占廠商因為知道增產會拉低價格，通常不會主動把價格殺到邊際成本。'
    }
  }
  const jackAdvice =
    Math.abs(o.q1 - o.bestResponse1) < 1
      ? '傑克目前已達最佳反應'
      : o.q1 < o.bestResponse1
        ? `傑克若增產至 ${Math.round(o.bestResponse1)} 加侖可賺更多`
        : `傑克減產至 ${Math.round(o.bestResponse1)} 加侖可賺更多`
  const jillAdvice =
    Math.abs(o.q2 - o.bestResponse2) < 1
      ? '吉兒目前已達最佳反應'
      : o.q2 < o.bestResponse2
        ? `吉兒若增產至 ${Math.round(o.bestResponse2)} 加侖可賺更多`
        : `吉兒減產至 ${Math.round(o.bestResponse2)} 加侖可賺更多`

  return {
    color: 'primary' as const,
    icon: 'i-lucide-compass',
    title: '非均衡狀態：至少一方有誘因單獨調整產量',
    description: `${jackAdvice}；${jillAdvice}。在缺乏具強制力的合約下，私利會把兩人一步步推向 (40, 40) 的納許均衡。`
  }
})
</script>

<template>
  <section
    id="sec-duopoly"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle">核心概念 · 寡占與賽局理論</UBadge>
          <UBadge color="neutral" variant="soft">雙占水井互動實驗</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          少數賣者的賽局：雙占市場與卡特爾崩解
        </h2>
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

    <div
      class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300"
    >
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 網球品牌與雙占礦泉水小鎮
      </div>
      走進體育用品店買網球，貨架上幾乎只看得到四個大品牌；這種由少數幾家賣家主導的市場稱為<strong>寡占市場（Oligopoly）</strong>。
      在寡占市場中，一家公司的決策會劇烈影響對手的利潤，因此廠商必須運用<strong>賽局理論（Game Theory）</strong>思考對手的反應。
      想像一座小鎮上只有<strong>傑克（Jack）</strong>和<strong>吉兒（Jill）</strong>兩人擁有乾淨的地下水井（最簡單的<strong>雙占 Duopoly</strong>），抽水成本幾乎為 $0。
      每逢週六，他們決定各自抽多少加侖到鎮上賣：他們該聯手限產賺取獨占暴利，還是各自為政？
    </div>

    <!-- Preset buttons -->
    <div class="space-y-2">
      <div class="text-xs font-semibold text-slate-500 dark:text-stone-400">一鍵切換關鍵推演情境：</div>
      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="preset in presets"
          :key="preset.id"
          size="xs"
          :color="jackQ === preset.q1 && jillQ === preset.q2 ? preset.color : 'neutral'"
          :variant="jackQ === preset.q1 && jillQ === preset.q2 ? 'solid' : 'outline'"
          @click="applyPreset(preset.q1, preset.q2)"
        >
          {{ preset.label }}
        </UButton>
      </div>
    </div>

    <!-- Interactive Split Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Left controls & KPIs -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-4">
          <div class="space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span class="font-semibold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                <UIcon name="i-lucide-droplet" class="w-4 h-4" />
                傑克的產量（q₁）
              </span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ jackQ }} 加侖</span>
            </div>
            <USlider
              v-model="jackQ"
              :min="0"
              :max="70"
              :step="5"
              color="primary"
              class="w-full"
              @update:model-value="handleSliderChange"
            />
          </div>

          <div class="space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span class="font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                <UIcon name="i-lucide-droplet" class="w-4 h-4" />
                吉兒的產量（q₂）
              </span>
              <span class="font-mono font-bold text-amber-700 dark:text-amber-300">{{ jillQ }} 加侖</span>
            </div>
            <USlider
              v-model="jillQ"
              :min="0"
              :max="70"
              :step="5"
              color="secondary"
              class="w-full"
              @update:model-value="handleSliderChange"
            />
          </div>
        </div>

        <!-- KPIs -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">市場總產量（Q）</div>
            <div class="text-lg font-bold font-mono text-slate-900 dark:text-stone-100">
              {{ outcome.totalQ }} 加侖
            </div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">市場成交價（P）</div>
            <div class="text-lg font-bold font-mono text-slate-900 dark:text-stone-100">
              {{ formatCh17Currency(outcome.price) }} / 加侖
            </div>
          </div>
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/60 dark:bg-indigo-950/40 p-3">
            <div class="text-xs text-indigo-700 dark:text-indigo-300 font-medium">傑克利潤</div>
            <div class="text-lg font-bold font-mono text-indigo-900 dark:text-indigo-200">
              {{ formatCh17Currency(outcome.profit1) }}
            </div>
            <div class="text-[11px] text-indigo-600 dark:text-indigo-400 mt-0.5">
              最佳反應：{{ Math.round(outcome.bestResponse1) }} 加侖
            </div>
          </div>
          <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-3">
            <div class="text-xs text-amber-800 dark:text-amber-300 font-medium">吉兒利潤</div>
            <div class="text-lg font-bold font-mono text-amber-900 dark:text-amber-200">
              {{ formatCh17Currency(outcome.profit2) }}
            </div>
            <div class="text-[11px] text-amber-700 dark:text-amber-300 mt-0.5">
              最佳反應：{{ Math.round(outcome.bestResponse2) }} 加侖
            </div>
          </div>
        </div>

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span class="text-slate-600 dark:text-stone-400">
            兩人合計總利潤：<strong class="font-mono text-slate-900 dark:text-stone-100">{{ formatCh17Currency(outcome.totalProfit) }}</strong>
          </span>
          <span class="text-slate-600 dark:text-stone-400">
            社會無謂損失：<strong class="font-mono text-rose-700 dark:text-rose-300">{{ formatCh17Currency(outcome.deadweightLoss) }}</strong>
          </span>
        </div>
      </div>

      <!-- Right SVG Demand & Profit Graph -->
      <div class="lg:col-span-7 min-w-0 space-y-3">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="text-xs font-bold text-slate-700 dark:text-stone-300">
              小鎮飲用水需求曲線（P = 120 − Q，MC = $0）
            </span>
            <span class="text-xs text-slate-500 dark:text-stone-400">
              獨占 Q=60 &lt; 寡占 Q=80 &lt; 競爭 Q=120
            </span>
          </div>

          <svg
            :viewBox="`0 0 ${svgW} ${svgH}`"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="雙占飲用水市場需求曲線與利潤面積圖"
          >
            <!-- Grid lines -->
            <g stroke="var(--econ-svg-grid)" stroke-width="1">
              <line :x1="pad.left" :y1="yScale(30)" :x2="xScale(120)" :y2="yScale(30)" />
              <line :x1="pad.left" :y1="yScale(60)" :x2="xScale(120)" :y2="yScale(60)" />
              <line :x1="pad.left" :y1="yScale(90)" :x2="xScale(120)" :y2="yScale(90)" />
              <line :x1="xScale(40)" :y1="pad.top" :x2="xScale(40)" :y2="yScale(0)" />
              <line :x1="xScale(60)" :y1="pad.top" :x2="xScale(60)" :y2="yScale(0)" />
              <line :x1="xScale(80)" :y1="pad.top" :x2="xScale(80)" :y2="yScale(0)" />
            </g>

            <!-- Profit rectangles for Jack and Jill -->
            <rect
              v-if="outcome.price > 0 && jackQ > 0"
              :x="pad.left"
              :y="currentY"
              :width="Math.max(0, xScale(Math.min(120, jackQ)) - pad.left)"
              :height="Math.max(0, yScale(0) - currentY)"
              fill="#6366f1"
              fill-opacity="0.22"
              stroke="#4f46e5"
              stroke-width="1"
            />
            <rect
              v-if="outcome.price > 0 && jillQ > 0"
              :x="xScale(Math.min(120, jackQ))"
              :y="currentY"
              :width="Math.max(0, xScale(Math.min(120, outcome.totalQ)) - xScale(Math.min(120, jackQ)))"
              :height="Math.max(0, yScale(0) - currentY)"
              fill="#f59e0b"
              fill-opacity="0.24"
              stroke="#d97706"
              stroke-width="1"
            />

            <!-- Deadweight loss triangle -->
            <polygon
              v-if="outcome.totalQ < 120 && outcome.price > 0"
              :points="`${currentX},${currentY} ${xScale(120)},${yScale(0)} ${currentX},${yScale(0)}`"
              fill="#f43f5e"
              fill-opacity="0.14"
            />

            <!-- Axes -->
            <line :x1="pad.left" :y1="pad.top" :x2="pad.left" :y2="yScale(0)" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line :x1="pad.left" :y1="yScale(0)" :x2="svgW - pad.right" :y2="yScale(0)" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

            <!-- Demand curve -->
            <line
              :x1="xScale(0)"
              :y1="yScale(120)"
              :x2="xScale(120)"
              :y2="yScale(0)"
              stroke="#4f46e5"
              stroke-width="2.5"
            />
            <text :x="xScale(14)" :y="yScale(114)" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">
              需求曲線 D
            </text>

            <!-- Benchmark markers -->
            <circle :cx="xScale(60)" :cy="yScale(60)" r="4" fill="#d97706" />
            <text :x="xScale(62)" :y="yScale(64)" class="fill-amber-800 dark:fill-amber-300 text-[11px] font-semibold">
              獨占/卡特爾 (60, $60)
            </text>

            <circle :cx="xScale(80)" :cy="yScale(40)" r="4" fill="#059669" />
            <text :x="xScale(82)" :y="yScale(44)" class="fill-emerald-800 dark:fill-emerald-300 text-[11px] font-semibold">
              納許均衡 (80, $40)
            </text>

            <circle :cx="xScale(120)" :cy="yScale(0)" r="4" fill="var(--econ-svg-muted-slate)" />
            <text :x="xScale(94)" :y="yScale(8)" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">
              競爭 (120, $0)
            </text>

            <!-- Current point & guides -->
            <line
              :x1="pad.left"
              :y1="currentY"
              :x2="currentX"
              :y2="currentY"
              stroke="var(--econ-svg-axis)"
              stroke-width="1.2"
              stroke-dasharray="4 3"
            />
            <line
              :x1="currentX"
              :y1="currentY"
              :x2="currentX"
              :y2="yScale(0)"
              stroke="var(--econ-svg-axis)"
              stroke-width="1.2"
              stroke-dasharray="4 3"
            />
            <circle :cx="currentX" :cy="currentY" r="6" fill="var(--econ-svg-text)" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />

            <!-- Axis ticks -->
            <text :x="pad.left - 8" :y="yScale(120) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">$120</text>
            <text :x="pad.left - 8" :y="yScale(60) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">$60</text>
            <text :x="pad.left - 8" :y="yScale(40) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">$40</text>
            <text :x="pad.left - 8" :y="yScale(0) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">$0</text>

            <text :x="xScale(0)" :y="yScale(0) + 16" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">0</text>
            <text :x="xScale(60)" :y="yScale(0) + 16" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">60</text>
            <text :x="xScale(80)" :y="yScale(0) + 16" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">80</text>
            <text :x="xScale(120)" :y="yScale(0) + 16" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">120</text>

            <!-- Axis titles -->
            <text :x="pad.left + plotW / 2" :y="svgH - 6" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-semibold">
              總產量 Q（加侖）
            </text>
            <text
              :x="14"
              :y="pad.top + plotH / 2"
              text-anchor="middle"
              :transform="`rotate(-90 14 ${pad.top + plotH / 2})`"
              class="fill-slate-700 dark:fill-stone-200 text-[11px] font-semibold"
            >
              價格 P（美元）
            </text>
          </svg>

          <div class="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-stone-400">
            <span class="inline-flex items-center gap-1.5">
              <span class="w-3 h-3 rounded-sm bg-indigo-500/30 border border-indigo-600" />
              傑克利潤面積
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="w-3 h-3 rounded-sm bg-amber-500/30 border border-amber-600" />
              吉兒利潤面積
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="w-3 h-3 rounded-sm bg-rose-500/20 border border-rose-400" />
              無謂損失（DWL）
            </span>
          </div>
        </div>
      </div>
    </div>

    <UAlert
      :color="statusAlert.color"
      variant="soft"
      :icon="statusAlert.icon"
      :title="statusAlert.title"
      :description="statusAlert.description"
    />

    <!-- Collapsible demand schedule & public signaling note -->
    <div class="flex flex-wrap items-center justify-between gap-2">
      <UButton
        size="xs"
        variant="ghost"
        color="neutral"
        :icon="showSchedule ? 'i-lucide-chevron-up' : 'i-lucide-table'"
        @click="showSchedule = !showSchedule"
      >
        {{ showSchedule ? '收合完整需求與總利潤表' : '查看完整飲用水需求與總利潤表' }}
      </UButton>
    </div>

    <div v-if="showSchedule" class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
      <table class="w-full text-xs sm:text-sm text-left border-collapse">
        <thead class="bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300">
          <tr>
            <th class="px-3 py-2 font-semibold">總產量（加侖）</th>
            <th class="px-3 py-2 font-semibold">價格（美元）</th>
            <th class="px-3 py-2 font-semibold">總收益（＝總利潤）</th>
            <th class="px-3 py-2 font-semibold">市場狀態</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-stone-200 dark:divide-stone-800">
          <tr
            v-for="row in WATER_DEMAND_SCHEDULE"
            :key="row.quantity"
            :class="
              row.quantity === outcome.totalQ
                ? 'bg-indigo-50/80 dark:bg-indigo-950/45 font-semibold'
                : 'bg-white dark:bg-stone-900'
            "
          >
            <td class="px-3 py-2 font-mono">{{ row.quantity }}</td>
            <td class="px-3 py-2 font-mono">{{ formatCh17Currency(row.price) }}</td>
            <td class="px-3 py-2 font-mono">{{ formatCh17Currency(row.totalRevenue) }}</td>
            <td class="px-3 py-2 text-xs text-slate-600 dark:text-stone-400">
              <UBadge v-if="row.quantity === 60" color="secondary" variant="subtle" size="xs">
                獨占／卡特爾極大化
              </UBadge>
              <UBadge v-else-if="row.quantity === 80" color="success" variant="subtle" size="xs">
                雙占納許均衡
              </UBadge>
              <UBadge v-else-if="row.quantity === 120" color="neutral" variant="soft" size="xs">
                完全競爭效率點
              </UBadge>
              <span v-else>—</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-1.5">
      <div class="font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
        <UIcon name="i-lucide-megaphone" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        延伸思考：公開喊話算不算「勾結」？
      </div>
      <p class="leading-relaxed">
        競爭對手若私下開會講好一起漲價（<strong>勾結 Collusion</strong>，組成<strong>卡特爾 Cartel</strong>），在許多國家屬於刑事犯罪。
        但實務上，公司常在法說會向投資人公開喊話（例如「預期價格戰將在二月結束」），對手看到新聞後也可能默契跟漲。
        這讓反托拉斯機關陷入兩難：既想遏止變相的價格訊號，又不能犧牲金融市場的資訊透明度，因此監管單位常選擇直接阻止可能讓默契更容易達成的企業併購。
      </p>
    </div>
  </section>
</template>
