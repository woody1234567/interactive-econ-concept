<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  computeAntipovertyProgram,
  estimateAntipovertyFiscalCost,
  formatUSD
} from '~/utils/ch20Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const guarantee = ref(20000)
const phaseOutRatePct = ref(100)
const earnedIncome = ref(10000)

const onInteract = () => {
  emit('complete')
}

const resetDefaults = () => {
  guarantee.value = 20000
  phaseOutRatePct.value = 100
  earnedIncome.value = 10000
  emit('complete')
}

const program = computed(() =>
  computeAntipovertyProgram(earnedIncome.value, guarantee.value, phaseOutRatePct.value / 100)
)

const fiscal = computed(() =>
  estimateAntipovertyFiscalCost(guarantee.value, phaseOutRatePct.value / 100)
)

// SVG coordinates: X = earned 0..80k -> 48..420; Y = total 0..80k -> 180..25
const chart = computed(() => {
  const mapX = (v: number) => 48 + (Math.min(80000, v) / 80000) * 372
  const mapY = (v: number) => 180 - (Math.min(80000, v) / 80000) * 155

  const cutoff = Math.min(80000, program.value.cutoffIncome)
  const pts = [
    `${mapX(0).toFixed(1)},${mapY(guarantee.value).toFixed(1)}`,
    `${mapX(cutoff).toFixed(1)},${mapY(cutoff).toFixed(1)}`
  ]
  if (cutoff < 80000) {
    pts.push(`${mapX(80000).toFixed(1)},${mapY(80000).toFixed(1)}`)
  }

  return {
    polyline: pts.join(' '),
    curX: mapX(earnedIncome.value),
    curY: mapY(program.value.totalIncome),
    cutoffX: mapX(cutoff),
    cutoffY: mapY(cutoff)
  }
})
</script>

<template>
  <section id="sec-incentives" class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <UBadge color="warning" variant="subtle" size="sm" class="mb-1.5">
          核心權衡 · 工作誘因與稅制悖論
        </UBadge>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          五、貧窮陷阱、有效邊際稅率與跨國重分配悖論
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

    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 為什麼「缺多少補多少」反而害人不敢工作？
      </div>
      假設政府出於善意，保證每個家庭年所得至少 $20,000——只要你賺不到 $20,000，政府就補足差額。聽起來很完美，對吧？但仔細算一下：如果你原本沒工作領 $20,000，現在辛苦打工賺了 $10,000，政府就會把補助減少 $10,000，你的總所得依然是 $20,000！這相當於對你的工作所得課徵 <strong>100% 的有效邊際稅率（Effective Marginal Tax Rate）</strong>。
    </div>

    <!-- Part A: EMTR & Fiscal Cost Trade-off Lab -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-5 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
        <div class="space-y-3">
          <div class="space-y-1.5">
            <div class="flex justify-between text-xs sm:text-sm">
              <span class="font-medium text-slate-700 dark:text-stone-300">福利遞減率（有效邊際稅率）</span>
              <span class="font-mono font-bold" :class="phaseOutRatePct >= 80 ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'">
                {{ phaseOutRatePct }}%
              </span>
            </div>
            <USlider v-model="phaseOutRatePct" :min="25" :max="100" :step="5" color="error" @update:model-value="onInteract" />
            <div class="flex flex-wrap gap-2">
              <UButton size="xs" variant="soft" color="error" @click="phaseOutRatePct = 100; onInteract()">100%（完全補足差額）</UButton>
              <UButton size="xs" variant="soft" color="success" @click="phaseOutRatePct = 30; onInteract()">30%（溫和遞減）</UButton>
            </div>
          </div>

          <div class="space-y-1.5">
            <div class="flex justify-between text-xs sm:text-sm">
              <span class="font-medium text-slate-700 dark:text-stone-300">家庭自行工作所得</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ formatUSD(earnedIncome) }}</span>
            </div>
            <USlider v-model="earnedIncome" :min="0" :max="70000" :step="2000" color="primary" @update:model-value="onInteract" />
          </div>

          <div class="space-y-1.5">
            <div class="flex justify-between text-xs">
              <span class="font-medium text-slate-700 dark:text-stone-300">無工作基本保障金額</span>
              <span class="font-mono font-bold text-slate-800 dark:text-stone-200">{{ formatUSD(guarantee) }}</span>
            </div>
            <USlider v-model="guarantee" :min="12000" :max="24000" :step="2000" color="secondary" @update:model-value="onInteract" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5 text-xs">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">政府補助金額</div>
            <div class="font-mono font-bold text-emerald-700 dark:text-emerald-300 text-sm">{{ formatUSD(program.benefit) }}</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">家庭實際總所得</div>
            <div class="font-mono font-bold text-indigo-700 dark:text-indigo-300 text-sm">{{ formatUSD(program.totalIncome) }}</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">補助退場門檻所得</div>
            <div class="font-mono font-bold text-amber-700 dark:text-amber-300 text-sm">{{ formatUSD(fiscal.cutoffIncome) }}</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">符合資格家庭比例</div>
            <div class="font-mono font-bold text-rose-700 dark:text-rose-300 text-sm">{{ fiscal.eligiblePct }}%</div>
          </div>
        </div>

        <div class="rounded-lg bg-rose-50/70 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/70 p-3 text-xs text-rose-900 dark:text-rose-200">
          <strong>每百戶估計財政支出：{{ formatUSD(fiscal.totalCostPer100Families) }}</strong><br>
          把遞減率從 100% 降到 30% 確實恢復了工作誘因，但領補助門檻會從 {{ formatUSD(guarantee) }} 一舉膨脹到 {{ formatUSD(Math.round(guarantee / 0.3)) }}，讓中產階級也符合資格，導致納稅人負擔大增！
        </div>
      </div>

      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-sm font-bold text-slate-800 dark:text-stone-200">
            工作所得 vs. 含補助總所得（平頂區＝零工作誘因）
          </div>
          <UBadge :color="program.effectiveMarginalTaxRate >= 80 ? 'error' : 'success'" variant="soft">
            目前有效邊際稅率：{{ program.effectiveMarginalTaxRate }}%
          </UBadge>
        </div>

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 sm:p-4">
          <svg viewBox="0 0 445 205" class="w-full h-auto max-w-full select-none" role="img" aria-label="工作所得與含補助總所得曲線圖">
            <line x1="48" y1="180" x2="420" y2="180" stroke="var(--econ-svg-muted)" />
            <line x1="48" y1="25" x2="48" y2="180" stroke="var(--econ-svg-muted)" />

            <!-- 45-degree baseline -->
            <line x1="48" y1="180" x2="420" y2="25" stroke="var(--econ-svg-muted)" stroke-dasharray="5,4" stroke-width="1.5" />
            <text x="415" y="42" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">無補助 45° 線</text>

            <!-- Total income curve -->
            <polyline :points="chart.polyline" fill="none" stroke="#4f46e5" stroke-width="3" />

            <!-- Cutoff marker -->
            <circle :cx="chart.cutoffX" :cy="chart.cutoffY" r="4.5" fill="#f59e0b" />
            <text
              :x="Math.min(365, Math.max(95, chart.cutoffX))"
              :y="Math.max(20, chart.cutoffY - 10)"
              text-anchor="middle"
              class="fill-amber-800 dark:fill-amber-300 text-[11px] font-bold"
            >
              退場門檻 {{ formatUSD(program.cutoffIncome) }}
            </text>

            <!-- Current point -->
            <circle :cx="chart.curX" :cy="chart.curY" r="6" fill="#e11d48" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />

            <!-- Axis ticks -->
            <text x="48" y="197" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">$0</text>
            <text x="141" y="197" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">$20k</text>
            <text x="234" y="197" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">$40k</text>
            <text x="327" y="197" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">$60k</text>
            <text x="420" y="197" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">$80k</text>
          </svg>
        </div>

        <UAlert
          color="warning"
          variant="subtle"
          icon="i-lucide-scale"
          title="政策制定者的兩難與其他解方"
          description="實務上當福利、醫療補助與食物券同時隨所得增加而取消，底層家庭的有效邊際稅率甚至可能超過 100%（賺更多反而變窮），長期導致失去在職訓練機會。其他降低怠工誘因的做法包括「以工代賑（Workfare）」與「設定終身領取年限」（如 1996 年改革規定 5 年上限）。"
        />
      </div>
    </div>

    <!-- Part B: International Tax Paradox & Efficiency-Equality Trade-off -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-4">
      <div>
        <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
          跨國重分配悖論：為什麼「更累進的稅制」反而縮小差距較弱？
        </h3>
        <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
          OECD 跨國公共財政研究揭露了一個反直覺現象：決定政府縮小貧富差距成效的，往往不是稅制有多累進，而是<strong>政府籌集了多少總稅收投入公共服務與社會移轉</strong>。
        </p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="rounded-xl bg-white dark:bg-stone-900 border border-indigo-200 dark:border-indigo-800/70 p-4 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="font-bold text-indigo-900 dark:text-indigo-200 text-sm">美國模式：高累進、小政府</span>
            <UBadge color="primary" variant="soft" size="xs">消費稅約佔 GDP 4%</UBadge>
          </div>
          <ul class="text-xs text-slate-700 dark:text-stone-300 space-y-1.5 list-disc pl-4">
            <li>所得稅制高度累進，TANF 也高度瞄準最窮族群。</li>
            <li>但高累進稅率容易引發避稅與抑制投資工作，總稅收規模相對較小。</li>
            <li>家庭現金補助僅佔 GDP 約 0.1%（OECD 平均為其 11 倍），整體現金給付約佔家庭所得 10%。</li>
          </ul>
        </div>

        <div class="rounded-xl bg-white dark:bg-stone-900 border border-emerald-200 dark:border-emerald-800/70 p-4 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="font-bold text-emerald-900 dark:text-emerald-200 text-sm">北歐／西歐模式：較平坦稅基、普及福利</span>
            <UBadge color="success" variant="soft" size="xs">丹麥消費稅約佔 GDP 11%</UBadge>
          </div>
          <ul class="text-xs text-slate-700 dark:text-stone-300 space-y-1.5 list-disc pl-4">
            <li>仰賴較平坦、難以逃避的加值稅（VAT）與消費稅，資本稅率相對較低，對工作與投資扭曲較小。</li>
            <li>因為全體公民（包含中產階級）共同出資，得以籌措龐大財源提供普及醫療、托育與年金。</li>
            <li>整體縮小貧富差距的效果顯著大於高度累進但規模狹小的制度。</li>
          </ul>
        </div>
      </div>

      <div class="rounded-xl bg-slate-900 text-stone-100 p-4 text-xs sm:text-sm leading-relaxed">
        <strong class="text-amber-300">本章最終共識（柏拉圖的 4:1 理想與效率公平權衡）：</strong>
        古希臘哲學家柏拉圖曾認為理想社會中最富與最窮不應超過 4 倍。雖然哲學家與決策者對「應保留多少差距」看法分歧，但幾乎所有經濟學家都同意一項核心原理——<strong>公平與效率之間存在權衡（Trade-off）：當大餅被切得越平均，大餅本身往往也會變得越小。</strong>
      </div>
    </div>
  </section>
</template>
