<script setup lang="ts">
import {
  LINEAR_DEMAND_ROWS,
  calcTotalRevenue,
  compareTotalRevenueChange,
  formatCh05Dollar,
  getLinearDemandSegments,
  linearDemandPointElasticity,
  linearDemandQuantity
} from '~/utils/ch05Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Part A: Figure 2 & Figure 3 (Area A vs Area B)
const trCase = ref<'inelastic' | 'elastic'>('inelastic')

const fig3Comparison = computed(() => {
  if (trCase.value === 'inelastic') {
    // Figure 3(a): $4 -> $5, Q: 100 -> 90, TR: $400 -> $450
    return compareTotalRevenueChange(4, 100, 5, 90)
  }
  // Figure 3(b): $4 -> $5, Q: 100 -> 70, TR: $400 -> $350
  return compareTotalRevenueChange(4, 100, 5, 70)
})

function switchTrCase(mode: 'inelastic' | 'elastic') {
  trCase.value = mode
  emit('complete')
}

// SVG helpers for Figure 3 (viewBox 0 0 360 220)
function f3X(q: number) {
  return 54 + (q / 120) * 280
}
function f3Y(p: number) {
  return 188 - (p / 6.5) * 158
}

// Part B: Figure 4 Linear Demand Curve (Q = 14 - 2P)
const linearPrice = ref(4)
const linearQ = computed(() => linearDemandQuantity(linearPrice.value))
const linearTR = computed(() => calcTotalRevenue(linearPrice.value, linearQ.value))
const linearPointE = computed(() => linearDemandPointElasticity(linearPrice.value))
const linearSegments = getLinearDemandSegments()

const linearZoneLabel = computed(() => {
  if (linearPrice.value > 3.55) return { text: '高價低量區：富有彈性 (E > 1)', color: 'primary' as const }
  if (linearPrice.value < 3.45) return { text: '低價高量區：缺乏彈性 (E < 1)', color: 'warning' as const }
  return { text: '中點附近：單一彈性 (E = 1，總收益最大！)', color: 'success' as const }
})

function resetLinear() {
  linearPrice.value = 4
  trCase.value = 'inelastic'
  emit('complete')
}

// SVG helpers for Figure 4 Demand (viewBox 0 0 320 200)
function d4X(q: number) {
  return 44 + (q / 15) * 252
}
function d4Y(p: number) {
  return 172 - (p / 7.5) * 144
}

// SVG helpers for Figure 4 Total Revenue parabola (viewBox 0 0 320 200)
function tr4X(p: number) {
  return 44 + (p / 7.5) * 252
}
function tr4Y(tr: number) {
  return 172 - (tr / 28) * 144
}

const trCurvePath = computed(() => {
  const pts: string[] = []
  for (let p = 0; p <= 7; p += 0.25) {
    const tr = calcTotalRevenue(p, linearDemandQuantity(p))
    pts.push(`${p === 0 ? 'M' : 'L'} ${tr4X(p).toFixed(1)} ${tr4Y(tr).toFixed(1)}`)
  }
  return pts.join(' ')
})
</script>

<template>
  <section id="sec-total-revenue" class="scroll-mt-24">
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            <UIcon name="i-lucide-trending-up" class="h-4 w-4" />
            <span>總收益分析 · 彈性與線性需求曲線</span>
          </div>
          <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
            漲價會賺更多還是更少？總收益與線性需求彈性
          </h2>
        </div>

        <UButton
          icon="i-lucide-rotate-ccw"
          variant="soft"
          color="neutral"
          size="xs"
          @click="resetLinear"
        >
          重設預設值
        </UButton>
      </div>

      <!-- Self-contained Background Story -->
      <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
          背景故事 · 博物館館長的門票定價難題
        </div>
        假設你經營一家面臨經費短缺的美術館（或熱門咖啡店），你想透過調整售價來提高<strong>總收益（Total Revenue, TR = P × Q）</strong>。但你立刻遇到兩股相反的力量：<strong>漲價</strong>讓每賣出一張門票多賺一筆錢（面積 A），但同時也會嚇跑一部分遊客、導致門票銷量減少（面積 B）。究竟該「漲價」還是「降價」才能增加總營收？答案完全取決於<strong>需求價格彈性</strong>！
      </div>

      <!-- Part A: Figure 2 & 3 Area A vs Area B -->
      <div class="mt-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
              實驗一：漲價面積拔河戰 — 面積 A（漲價多賺）vs. 面積 B（銷量流失）
            </h3>
            <p class="text-xs text-slate-500 dark:text-stone-400 mt-0.5">
              比較價格從 $4 漲到 $5 時，缺乏彈性與富有彈性對總收益截然不同的影響。
            </p>
          </div>
          <div class="flex gap-2">
            <UButton
              size="xs"
              :color="trCase === 'inelastic' ? 'warning' : 'neutral'"
              :variant="trCase === 'inelastic' ? 'solid' : 'outline'"
              @click="switchTrCase('inelastic')"
            >
              情境 A：缺乏彈性 (E &lt; 1)
            </UButton>
            <UButton
              size="xs"
              :color="trCase === 'elastic' ? 'primary' : 'neutral'"
              :variant="trCase === 'elastic' ? 'solid' : 'outline'"
              @click="switchTrCase('elastic')"
            >
              情境 B：富有彈性 (E &gt; 1)
            </UButton>
          </div>
        </div>

        <div class="mt-4 grid gap-4 lg:grid-cols-[1.2fr_1fr] items-center">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
            <svg viewBox="0 0 360 220" class="w-full h-auto select-none">
              <!-- Axes -->
              <line x1="54" y1="18" x2="54" y2="188" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
              <line x1="54" y1="188" x2="342" y2="188" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
              <text x="16" y="24" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-bold">價格 P</text>
              <text x="296" y="210" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-bold">數量 Q</text>

              <!-- Base shared revenue box (P1 * Q2) -->
              <rect
                :x="f3X(0)"
                :y="f3Y(4)"
                :width="f3X(fig3Comparison.q2) - f3X(0)"
                :height="f3Y(0) - f3Y(4)"
                fill="#e2e8f0"
                fill-opacity="0.45"
              />

              <!-- Area A: Extra revenue from higher price = (5-4) * Q2 -->
              <rect
                :x="f3X(0)"
                :y="f3Y(5)"
                :width="f3X(fig3Comparison.q2) - f3X(0)"
                :height="f3Y(4) - f3Y(5)"
                fill="#10b981"
                fill-opacity="0.32"
                stroke="#059669"
                stroke-width="1.2"
              />
              <text
                :x="(f3X(0) + f3X(fig3Comparison.q2)) / 2 - 22"
                :y="(f3Y(5) + f3Y(4)) / 2 + 4"
                class="fill-emerald-900 dark:fill-emerald-200 text-[10px] font-bold"
              >
                面積 A (+${{ fig3Comparison.priceEffectArea }})
              </text>

              <!-- Area B: Lost revenue from fewer units = 4 * (100 - Q2) -->
              <rect
                :x="f3X(fig3Comparison.q2)"
                :y="f3Y(4)"
                :width="f3X(100) - f3X(fig3Comparison.q2)"
                :height="f3Y(0) - f3Y(4)"
                fill="#f43f5e"
                fill-opacity="0.28"
                stroke="#e11d48"
                stroke-width="1.2"
              />
              <text
                :x="(f3X(fig3Comparison.q2) + f3X(100)) / 2 - 12"
                :y="(f3Y(4) + f3Y(0)) / 2"
                class="fill-rose-900 dark:fill-rose-200 text-[10px] font-bold"
              >
                面積 B
              </text>
              <text
                :x="(f3X(fig3Comparison.q2) + f3X(100)) / 2 - 16"
                :y="(f3Y(4) + f3Y(0)) / 2 + 13"
                class="fill-rose-800 dark:fill-rose-300 text-[10px] font-mono font-bold"
              >
                (${{ fig3Comparison.quantityEffectArea }})
              </text>

              <!-- Demand curve passing through (Q2, 5) and (100, 4) -->
              <line
                :x1="f3X(trCase === 'inelastic' ? 80 : 40)"
                :y1="f3Y(6)"
                :x2="f3X(trCase === 'inelastic' ? 115 : 118)"
                :y2="f3Y(trCase === 'inelastic' ? 2.5 : 3.4)"
                stroke="#4f46e5"
                stroke-width="2.8"
              />

              <!-- Points -->
              <circle :cx="f3X(100)" :cy="f3Y(4)" r="4.5" fill="var(--econ-svg-text)" />
              <circle :cx="f3X(fig3Comparison.q2)" :cy="f3Y(5)" r="5" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />

              <!-- Axis labels -->
              <text x="28" :y="f3Y(4) + 4" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-mono font-bold">$4</text>
              <text x="28" :y="f3Y(5) + 4" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-mono font-bold">$5</text>
              <text :x="f3X(fig3Comparison.q2) - 8" y="203" class="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-mono font-bold">
                {{ fig3Comparison.q2 }}
              </text>
              <text :x="f3X(100) - 10" y="203" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-mono font-bold">
                100
              </text>
            </svg>
          </div>

          <div class="space-y-3">
            <div class="grid grid-cols-2 gap-2.5">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                <div class="text-[11px] text-slate-500 dark:text-stone-400">原總收益 ($4 × 100)</div>
                <div class="mt-0.5 font-mono text-xl font-bold text-slate-800 dark:text-stone-200">${{ fig3Comparison.tr1 }}</div>
              </div>
              <div
                class="rounded-xl border p-3"
                :class="fig3Comparison.deltaTR > 0 ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35' : 'border-rose-200 dark:border-rose-800/70 bg-rose-50/60 dark:bg-rose-950/35'"
              >
                <div class="text-[11px] text-slate-600 dark:text-stone-400">新總收益 ($5 × {{ fig3Comparison.q2 }})</div>
                <div
                  class="mt-0.5 font-mono text-xl font-extrabold"
                  :class="fig3Comparison.deltaTR > 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'"
                >
                  ${{ fig3Comparison.tr2 }}
                  <span class="text-xs font-bold">({{ fig3Comparison.deltaTR > 0 ? '+' : '' }}${{ fig3Comparison.deltaTR }})</span>
                </div>
              </div>
            </div>

            <UAlert
              :color="fig3Comparison.deltaTR > 0 ? 'success' : 'error'"
              variant="soft"
              :icon="fig3Comparison.deltaTR > 0 ? 'i-lucide-arrow-up-right' : 'i-lucide-arrow-down-right'"
              :title="fig3Comparison.deltaTR > 0 ? '缺乏彈性：價格與總收益「同方向」變動' : '富有彈性：價格與總收益「反方向」變動'"
              :description="
                fig3Comparison.deltaTR > 0
                  ? `面積 A (+$${fig3Comparison.priceEffectArea}) 大於面積 B ($${fig3Comparison.quantityEffectArea})，因此漲價讓總收益淨增加 +$${fig3Comparison.deltaTR}！`
                  : `面積 A (+$${fig3Comparison.priceEffectArea}) 小於面積 B ($${fig3Comparison.quantityEffectArea})，流失太多客人導致總收益反降 $${Math.abs(fig3Comparison.deltaTR)}！`
              "
            />
          </div>
        </div>
      </div>

      <!-- Part B: Figure 4 Linear Demand Curve -->
      <div class="mt-6">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
              實驗二：直線需求曲線斜率固定，但彈性處處不同！
            </h3>
            <p class="text-xs text-slate-500 dark:text-stone-400 mt-0.5">
              拖動價格滑桿沿著線性需求曲線 <span class="font-mono">Q = 14 − 2P</span> 移動，觀察「高價區富有彈性、低價區缺乏彈性」與總收益倒 U 曲線的對應關係。
            </p>
          </div>
          <UBadge :color="linearZoneLabel.color" variant="subtle" size="sm">
            {{ linearZoneLabel.text }}
          </UBadge>
        </div>

        <div class="mt-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
          <div class="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-stone-200">
            <span>拖動線性需求曲線上的價格（P）</span>
            <span class="rounded-md bg-white dark:bg-stone-900 px-2.5 py-1 font-mono text-sm text-indigo-700 dark:text-indigo-300 border border-stone-200 dark:border-stone-800">
              P = {{ formatCh05Dollar(linearPrice, 1) }} ｜ Q = {{ linearQ.toFixed(1) }} ｜ TR = ${{ linearTR.toFixed(1) }} ｜ 點彈性 = {{ Number.isFinite(linearPointE) ? linearPointE.toFixed(2) : '∞' }}
            </span>
          </div>
          <input
            v-model.number="linearPrice"
            type="range"
            min="0"
            max="7"
            step="0.5"
            class="econ-slider mt-2.5"
            @input="emit('complete')"
          >
          <div class="mt-1 flex justify-between text-[11px] font-mono text-slate-500 dark:text-stone-400">
            <span>$0 (E = 0)</span>
            <span>$3.5 (中點 E = 1，TR 最大)</span>
            <span>$7 (E = ∞)</span>
          </div>
        </div>

        <!-- Dual SVG: Linear Demand + Total Revenue Curve -->
        <div class="mt-4 grid gap-4 lg:grid-cols-2">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
            <div class="text-xs font-bold text-slate-700 dark:text-stone-300 mb-1">
              線性需求曲線（斜率固定為 −1/2）
            </div>
            <svg viewBox="0 0 320 200" class="w-full h-auto select-none">
              <line x1="44" y1="18" x2="44" y2="172" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
              <line x1="44" y1="172" x2="304" y2="172" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
              <text x="12" y="24" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-bold">P ($)</text>
              <text x="274" y="192" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-bold">Q</text>

              <!-- Current TR Box -->
              <rect
                :x="d4X(0)"
                :y="d4Y(linearPrice)"
                :width="Math.max(0, d4X(linearQ) - d4X(0))"
                :height="Math.max(0, d4Y(0) - d4Y(linearPrice))"
                fill="#6366f1"
                fill-opacity="0.16"
              />

              <!-- Elastic half (P: 7 -> 3.5) -->
              <line :x1="d4X(0)" :y1="d4Y(7)" :x2="d4X(7)" :y2="d4Y(3.5)" stroke="#4f46e5" stroke-width="3" />
              <!-- Inelastic half (P: 3.5 -> 0) -->
              <line :x1="d4X(7)" :y1="d4Y(3.5)" :x2="d4X(14)" :y2="d4Y(0)" stroke="#d97706" stroke-width="3" />

              <!-- Midpoint marker -->
              <circle :cx="d4X(7)" :cy="d4Y(3.5)" r="3.5" fill="#10b981" />
              <text :x="d4X(7) + 8" :y="d4Y(3.5) - 6" class="fill-emerald-700 dark:fill-emerald-300 text-[9px] font-bold">E = 1 ($3.5, 7)</text>
              <text :x="d4X(2.2)" :y="d4Y(6.3)" class="fill-indigo-700 dark:fill-indigo-300 text-[9px] font-bold">富有彈性 (E &gt; 1)</text>
              <text :x="d4X(9.2)" :y="d4Y(1.2)" class="fill-amber-700 dark:fill-amber-300 text-[9px] font-bold">缺乏彈性 (E &lt; 1)</text>

              <!-- Active Point -->
              <circle :cx="d4X(linearQ)" :cy="d4Y(linearPrice)" r="5.5" fill="var(--econ-svg-text)" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            </svg>
          </div>

          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
            <div class="text-xs font-bold text-slate-700 dark:text-stone-300 mb-1">
              對應總收益曲線（TR = P × Q）
            </div>
            <svg viewBox="0 0 320 200" class="w-full h-auto select-none">
              <line x1="44" y1="18" x2="44" y2="172" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
              <line x1="44" y1="172" x2="304" y2="172" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
              <text x="10" y="24" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-bold">TR ($)</text>
              <text x="266" y="192" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-bold">價格 P</text>

              <!-- Peak guide -->
              <line :x1="tr4X(3.5)" :y1="tr4Y(24.5)" :x2="tr4X(3.5)" y2="172" stroke="#10b981" stroke-width="1" stroke-dasharray="4 3" />
              <text :x="tr4X(3.5) - 24" :y="tr4Y(24.5) - 8" class="fill-emerald-700 dark:fill-emerald-300 text-[9px] font-bold">
                最高 TR = $24.5
              </text>

              <!-- TR Parabola -->
              <path :d="trCurvePath" fill="none" stroke="#10b981" stroke-width="2.8" />

              <!-- Active Point -->
              <circle :cx="tr4X(linearPrice)" :cy="tr4Y(linearTR)" r="5.5" fill="var(--econ-svg-text)" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            </svg>
          </div>
        </div>

        <!-- Textbook Figure 4 Table -->
        <div class="mt-4 overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
          <table class="w-full text-left text-xs">
            <thead class="bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300">
              <tr>
                <th class="px-3 py-2 font-bold">價格區間</th>
                <th class="px-3 py-2 font-bold">數量變動</th>
                <th class="px-3 py-2 font-bold">總收益 (高→低價)</th>
                <th class="px-3 py-2 font-bold">%ΔP</th>
                <th class="px-3 py-2 font-bold">%ΔQ</th>
                <th class="px-3 py-2 font-bold">中點彈性</th>
                <th class="px-3 py-2 font-bold">彈性分類</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-stone-100 dark:divide-stone-800 bg-white dark:bg-stone-900">
              <tr
                v-for="seg in linearSegments"
                :key="`${seg.pHigh}-${seg.pLow}`"
                class="transition-colors"
                :class="
                  linearPrice <= seg.pHigh && linearPrice >= seg.pLow
                    ? 'bg-indigo-50/70 dark:bg-indigo-950/40 font-semibold'
                    : ''
                "
              >
                <td class="px-3 py-2 font-mono">${{ seg.pHigh }} → ${{ seg.pLow }}</td>
                <td class="px-3 py-2 font-mono">{{ seg.qLow }} → {{ seg.qHigh }}</td>
                <td class="px-3 py-2 font-mono">
                  ${{ LINEAR_DEMAND_ROWS.find(r => r.price === seg.pHigh)?.totalRevenue }} → ${{ LINEAR_DEMAND_ROWS.find(r => r.price === seg.pLow)?.totalRevenue }}
                </td>
                <td class="px-3 py-2 font-mono">{{ seg.pctChangeP.toFixed(0) }}%</td>
                <td class="px-3 py-2 font-mono">{{ seg.pctChangeQ.toFixed(0) }}%</td>
                <td class="px-3 py-2 font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ seg.elasticity.toFixed(1) }}</td>
                <td class="px-3 py-2">
                  <UBadge
                    :color="seg.category === 'elastic' ? 'primary' : seg.category === 'unit-elastic' ? 'success' : 'warning'"
                    variant="subtle"
                    size="xs"
                  >
                    {{ seg.categoryZh }}
                  </UBadge>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>
</template>
