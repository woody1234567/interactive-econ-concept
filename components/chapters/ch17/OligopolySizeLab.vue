<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  computeMarginalEffects,
  computeNFirmOligopoly,
  formatCh17Currency
} from '~/utils/ch17Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const firmCount = ref<number>(2)

const eq = computed(() => computeNFirmOligopoly(firmCount.value))

// Compare what happens if all N firms tried to hold the cartel quantity (60 / N each)
const cartelCheck = computed(() => {
  const cartelFirmQ = 60 / firmCount.value
  return computeMarginalEffects(cartelFirmQ, 60)
})

const presets = [
  { label: '獨占 (N = 1)', n: 1 },
  { label: '雙占：傑克與吉兒 (N = 2)', n: 2 },
  { label: '四家水井：加入約翰與瓊安 (N = 4)', n: 4 },
  { label: '國際貿易汽車市場 (N = 6)', n: 6 },
  { label: '趨近完全競爭 (N = 20)', n: 20 }
]

const selectN = (n: number) => {
  firmCount.value = n
  emit('complete')
}

const resetDefaults = () => {
  firmCount.value = 2
}

// SVG convergence plot (N from 1 to 20)
const svgW = 420
const svgH = 240
const pad = { top: 24, right: 24, bottom: 38, left: 48 }
const plotW = svgW - pad.left - pad.right
const plotH = svgH - pad.top - pad.bottom

const xScale = (n: number) => pad.left + ((n - 1) / 19) * plotW
const yScale = (val: number) => pad.top + ((120 - Math.max(0, Math.min(120, val))) / 120) * plotH

const pricePath = computed(() => {
  return Array.from({ length: 20 }, (_, i) => {
    const n = i + 1
    const res = computeNFirmOligopoly(n)
    return `${i === 0 ? 'M' : 'L'} ${xScale(n).toFixed(1)} ${yScale(res.price).toFixed(1)}`
  }).join(' ')
})

const quantityPath = computed(() => {
  return Array.from({ length: 20 }, (_, i) => {
    const n = i + 1
    const res = computeNFirmOligopoly(n)
    return `${i === 0 ? 'M' : 'L'} ${xScale(n).toFixed(1)} ${yScale(res.totalQ).toFixed(1)}`
  }).join(' ')
})

const priceEffectSharePct = computed(() => {
  const total = cartelCheck.value.outputEffect + cartelCheck.value.priceEffect
  if (total <= 0) return 0
  return Math.round((cartelCheck.value.priceEffect / total) * 100)
})
</script>

<template>
  <section
    id="sec-oligopoly-size"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="secondary" variant="subtle">市場規模與收斂</UBadge>
          <UBadge color="neutral" variant="soft">產量效果 vs. 價格效果</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          廠商越多越競爭：寡占家數如何改變市場結果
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
      class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300"
    >
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 新水井被發現，以及跨國汽車貿易
      </div>
      如果小鎮上又有兩位居民——<strong>約翰（John）</strong>和<strong>瓊安（Joan）</strong>——在自家後院挖到泉水，市場從 2 家變成 4 家，甚至擴大到 20 家，水價會發生什麼變化？
      同樣的道理也發生在汽車產業：若日本（豐田、本田）、德國（福斯、BMW）與美國（福特、通用）禁止汽車貿易，各國國內只有 2 家車廠的雙占市場；一旦開放自由貿易，消費者立刻擁有 6 家車廠可選，市場將大幅逼近競爭價格！
    </div>

    <!-- Preset buttons -->
    <div class="flex flex-wrap gap-2">
      <UButton
        v-for="preset in presets"
        :key="preset.n"
        size="xs"
        :color="firmCount === preset.n ? 'primary' : 'neutral'"
        :variant="firmCount === preset.n ? 'solid' : 'outline'"
        @click="selectN(preset.n)"
      >
        {{ preset.label }}
      </UButton>
    </div>

    <!-- Main interactive grid -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Left controls & effects balance -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span class="font-semibold text-slate-800 dark:text-stone-200">寡占廠商數量（N）</span>
            <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300 text-base">{{ firmCount }} 家</span>
          </div>
          <USlider
            v-model="firmCount"
            :min="1"
            :max="20"
            :step="1"
            color="primary"
            class="w-full"
            @update:model-value="emit('complete')"
          />
          <div class="flex justify-between text-[11px] text-slate-500 dark:text-stone-400">
            <span>1 家（獨占）</span>
            <span>6 家（跨國貿易）</span>
            <span>20 家（近競爭）</span>
          </div>
        </div>

        <!-- KPIs -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">均衡市價（P）</div>
            <div class="text-lg font-bold font-mono text-amber-700 dark:text-amber-300">
              ${{ eq.price.toFixed(1) }}
            </div>
            <div class="text-[11px] text-slate-500 dark:text-stone-400">獨占價 $60 → 競爭價 $0</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">市場總產量（Q）</div>
            <div class="text-lg font-bold font-mono text-indigo-700 dark:text-indigo-300">
              {{ eq.totalQ.toFixed(1) }} 加侖
            </div>
            <div class="text-[11px] text-slate-500 dark:text-stone-400">
              達效率產量的 {{ eq.quantityShareOfCompetitivePct.toFixed(0) }}%
            </div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">每家產量（qᵢ）</div>
            <div class="text-base font-bold font-mono text-slate-900 dark:text-stone-100">
              {{ eq.firmQ.toFixed(1) }} 加侖
            </div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">每家利潤</div>
            <div class="text-base font-bold font-mono text-emerald-700 dark:text-emerald-300">
              {{ formatCh17Currency(eq.firmProfit) }}
            </div>
          </div>
        </div>

        <!-- Two marginal effects comparator at cartel point -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3">
          <div class="text-xs font-bold text-slate-800 dark:text-stone-200">
            當大家原本維持卡特爾總量（Q = 60、P = $60）時，個別廠商多賣 1 加侖的盤算：
          </div>
          <div class="space-y-2 text-xs">
            <div class="flex items-center justify-between">
              <span class="font-semibold text-emerald-700 dark:text-emerald-300">產量效果（Output Effect，多賣賺進 P − MC）</span>
              <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">+${{ cartelCheck.outputEffect.toFixed(1) }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="font-semibold text-rose-700 dark:text-rose-300">價格效果（Price Effect，壓低自家現有銷量售價）</span>
              <span class="font-mono font-bold text-rose-700 dark:text-rose-300">−${{ cartelCheck.priceEffect.toFixed(1) }}</span>
            </div>
          </div>

          <div class="h-3 w-full rounded-full bg-emerald-100 dark:bg-emerald-950/60 overflow-hidden flex">
            <div
              class="bg-emerald-500 h-full transition-all duration-200"
              :style="{ width: `${100 - priceEffectSharePct}%` }"
            />
            <div
              class="bg-rose-500 h-full transition-all duration-200"
              :style="{ width: `${priceEffectSharePct}%` }"
            />
          </div>

          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
            <template v-if="firmCount === 1">
              獨占者掌握全部 60 加侖，產量效果（+$60）剛好等於價格效果（−$60），因此不會再增產。
            </template>
            <template v-else>
              每家只分得 {{ (60 / firmCount).toFixed(1) }} 加侖，降價損失由全市場分攤，自家承受的價格效果僅 −${{ cartelCheck.priceEffect.toFixed(1) }}，遠小於產量效果 +$60，因此每家都有強烈誘因偷增產！
            </template>
          </p>
        </div>
      </div>

      <!-- Right SVG convergence curve -->
      <div class="lg:col-span-7 min-w-0 space-y-3">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="text-xs font-bold text-slate-700 dark:text-stone-300">
              廠商數（N）增加時，總產量 Q 逼近 120、價格 P 逼近 $0
            </span>
            <span class="text-xs font-mono text-slate-500 dark:text-stone-400">N = {{ firmCount }}</span>
          </div>

          <svg
            :viewBox="`0 0 ${svgW} ${svgH}`"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="寡占廠商數量增加時價格與總產量趨近完全競爭圖"
          >
            <!-- Reference horizontal lines -->
            <line
              :x1="pad.left"
              :y1="yScale(120)"
              :x2="svgW - pad.right"
              :y2="yScale(120)"
              stroke="#6366f1"
              stroke-width="1"
              stroke-dasharray="4 3"
              opacity="0.5"
            />
            <text :x="svgW - pad.right - 2" :y="yScale(120) - 5" text-anchor="end" class="fill-indigo-600 dark:fill-indigo-400 text-[11px]">
              完全競爭產量 Q = 120
            </text>

            <line
              :x1="pad.left"
              :y1="yScale(60)"
              :x2="svgW - pad.right"
              :y2="yScale(60)"
              stroke="var(--econ-svg-muted-slate)"
              stroke-width="1"
              stroke-dasharray="3 3"
            />

            <!-- Axes -->
            <line :x1="pad.left" :y1="pad.top" :x2="pad.left" :y2="yScale(0)" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line :x1="pad.left" :y1="yScale(0)" :x2="svgW - pad.right" :y2="yScale(0)" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

            <!-- Curves -->
            <path :d="quantityPath" fill="none" stroke="#4f46e5" stroke-width="2.5" />
            <path :d="pricePath" fill="none" stroke="#d97706" stroke-width="2.5" />

            <!-- Active vertical guide -->
            <line
              :x1="xScale(firmCount)"
              :y1="pad.top"
              :x2="xScale(firmCount)"
              :y2="yScale(0)"
              stroke="var(--econ-svg-axis)"
              stroke-width="1.2"
              stroke-dasharray="4 3"
            />

            <!-- Active dots -->
            <circle :cx="xScale(firmCount)" :cy="yScale(eq.totalQ)" r="5.5" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />
            <circle :cx="xScale(firmCount)" :cy="yScale(eq.price)" r="5.5" fill="#d97706" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />

            <!-- Labels near active dots -->
            <text
              :x="firmCount > 14 ? xScale(firmCount) - 8 : xScale(firmCount) + 8"
              :y="yScale(eq.totalQ) + 14"
              :text-anchor="firmCount > 14 ? 'end' : 'start'"
              class="fill-indigo-800 dark:fill-indigo-300 text-[11px] font-bold"
            >
              Q = {{ eq.totalQ.toFixed(1) }}
            </text>
            <text
              :x="firmCount > 14 ? xScale(firmCount) - 8 : xScale(firmCount) + 8"
              :y="Math.min(yScale(0) - 8, yScale(eq.price) - 8)"
              :text-anchor="firmCount > 14 ? 'end' : 'start'"
              class="fill-amber-800 dark:fill-amber-300 text-[11px] font-bold"
            >
              P = ${{ eq.price.toFixed(1) }}
            </text>

            <!-- Ticks -->
            <text :x="pad.left - 8" :y="yScale(120) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">120</text>
            <text :x="pad.left - 8" :y="yScale(60) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">60</text>
            <text :x="pad.left - 8" :y="yScale(0) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">0</text>

            <text :x="xScale(1)" :y="yScale(0) + 16" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">1</text>
            <text :x="xScale(4)" :y="yScale(0) + 16" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">4</text>
            <text :x="xScale(6)" :y="yScale(0) + 16" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">6</text>
            <text :x="xScale(10)" :y="yScale(0) + 16" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">10</text>
            <text :x="xScale(20)" :y="yScale(0) + 16" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">20</text>

            <text :x="pad.left + plotW / 2" :y="svgH - 4" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-semibold">
              市場廠商數量（N）
            </text>
          </svg>

          <div class="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-stone-400">
            <span class="inline-flex items-center gap-1.5">
              <span class="w-3 h-0.5 bg-indigo-600 inline-block" />
              總產量 Q（加侖）
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="w-3 h-0.5 bg-amber-600 inline-block" />
              市場價格 P（美元）
            </span>
          </div>
        </div>

        <UAlert
          color="success"
          variant="soft"
          icon="i-lucide-globe"
          title="國際貿易的新視角：不只是比較利益，更是打破國內寡占！"
          description="除了讓各國發揮比較利益，開放自由貿易還能直接增加市場上的競爭廠商數（例如美、日、德各 2 家車廠匯聚成全球 6 家競爭），大幅削弱每家車廠的價格效果，讓售價更貼近邊際成本、消費者受惠。"
        />
      </div>
    </div>
  </section>
</template>
