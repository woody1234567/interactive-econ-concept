<script setup lang="ts">
import { ArrowDown, ArrowUp, CheckCircle2, Play, RotateCcw, Scale } from 'lucide-vue-next'
import { evaluateMarketAtPrice, formatDollar } from '~/utils/ch04Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const currentPrice = ref(2.5)
const isAnimating = ref(false)
let timer: ReturnType<typeof setInterval> | null = null

const marketState = computed(() => evaluateMarketAtPrice(currentPrice.value))

// SVG helpers (viewBox 0 0 400 260)
function xPos(q: number) {
  return 54 + (q / 19) * 316
}
function yPos(p: number) {
  return 222 - (p / 3.0) * 190
}

function setPresetPrice(p: number) {
  stopAnimation()
  currentPrice.value = p
  emit('complete')
}

function stopAnimation() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
  isAnimating.value = false
}

function animateToEquilibrium() {
  if (marketState.value.status === 'equilibrium') return
  stopAnimation()
  isAnimating.value = true
  emit('complete')

  timer = setInterval(() => {
    const diff = 2.0 - currentPrice.value
    if (Math.abs(diff) <= 0.06) {
      currentPrice.value = 2.0
      stopAnimation()
      return
    }
    const step = diff > 0 ? 0.1 : -0.1
    currentPrice.value = Math.round((currentPrice.value + step) * 100) / 100
  }, 160)
}

onUnmounted(() => {
  stopAnimation()
})
</script>

<template>
  <section id="sec-equilibrium" class="scroll-mt-24">
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <Scale class="h-4 w-4" />
            <span>市場均衡 · 均衡價格、剩餘與短缺</span>
          </div>
          <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
            市場均衡與價格自動調整模擬器
          </h2>
        </div>

        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
          @click="setPresetPrice(2.0)"
        >
          <RotateCcw class="h-3.5 w-3.5" />
          回到均衡 ($2.00)
        </button>
      </div>

      <div class="mt-3 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
        <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
          情境故事 · 當買家與賣家在小鎮廣場相遇
        </div>
        現在我們把剛才的買家群體（Catherine &amp; Nicholas）和賣家群體（Ben &amp; Jerry）放到同一張圖上！想像一開始店家把冰淇淋定價為 <strong>$2.50</strong>，結果冷凍庫堆滿賣不出去的存貨，老闆只好開始打折出清；反過來如果定價只有 <strong>$1.50</strong>，店門口立刻大排長龍、供不應求，老闆發現就算漲價也賣得完。這種一來一往的自動拉扯，最終會把價格推向一個神奇的平衡點。
      </div>

      <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
        供給曲線與需求曲線的交點稱為<strong>市場均衡（Equilibrium）</strong>，此處的價格為<strong>市場結清價格（Market-Clearing Price）</strong>。
        試著將現行市價拖離 $2.00，或按下「模擬市場自動調整」，觀察市場如何透過<strong>供需法則（Law of Supply and Demand）</strong>自動修正剩餘或短缺：
      </p>

      <!-- Preset Buttons + Slider -->
      <div class="mt-5 grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4">
        <div>
          <div class="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-stone-200">
            <span>調整現行市場價格（Market Price）</span>
            <span class="rounded-md bg-white dark:bg-stone-900 px-2.5 py-1 font-mono text-sm text-indigo-700 dark:text-indigo-300 border border-stone-200 dark:border-stone-800">
              {{ formatDollar(currentPrice) }}
            </span>
          </div>
          <input
            v-model.number="currentPrice"
            type="range"
            min="1.0"
            max="3.0"
            step="0.1"
            class="econ-slider-emerald mt-2.5"
            @input="stopAnimation(); emit('complete')"
          >
          <div class="mt-1 flex justify-between text-[11px] font-mono text-slate-500 dark:text-stone-400">
            <span>$1.00</span>
            <span>$1.50 (短缺)</span>
            <span>$2.00 (均衡)</span>
            <span>$2.50 (剩餘)</span>
            <span>$3.00</span>
          </div>
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="rounded-lg border border-rose-200 dark:border-rose-800/70 bg-rose-50 dark:bg-rose-950/35 px-3 py-2 text-xs font-semibold text-rose-800 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/60"
            @click="setPresetPrice(2.5)"
          >
            $2.50 超額供給
          </button>
          <button
            type="button"
            class="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/35 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/60"
            @click="setPresetPrice(1.5)"
          >
            $1.50 超額需求
          </button>
          <button
            type="button"
            :disabled="marketState.status === 'equilibrium' || isAnimating"
            class="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-40"
            @click="animateToEquilibrium"
          >
            <Play class="h-3.5 w-3.5" />
            模擬市場自動調整
          </button>
        </div>
      </div>

      <!-- Main Chart + Live Diagnosis -->
      <div class="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
          <svg viewBox="0 0 400 260" class="w-full h-auto select-none">
            <!-- Axes -->
            <line x1="54" y1="20" x2="54" y2="222" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
            <line x1="54" y1="222" x2="380" y2="222" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
            <text x="12" y="16" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-bold">價格 ($)</text>
            <text x="315" y="250" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-bold">冰淇淋數量 (支)</text>

            <!-- Grid ticks -->
            <text x="46" :y="yPos(3.0) + 3" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[9px] font-mono">$3.00</text>
            <text x="46" :y="yPos(2.5) + 3" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[9px] font-mono">$2.50</text>
            <text x="46" :y="yPos(2.0) + 3" text-anchor="end" class="fill-emerald-700 dark:fill-emerald-300 text-[9px] font-mono font-bold">$2.00</text>
            <text x="46" :y="yPos(1.5) + 3" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[9px] font-mono">$1.50</text>
            <text x="46" :y="yPos(1.0) + 3" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[9px] font-mono">$1.00</text>

            <text :x="xPos(4)" y="236" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[9px] font-mono">4</text>
            <text :x="xPos(7)" y="236" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 text-[9px] font-mono font-bold">7</text>
            <text :x="xPos(10)" y="236" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[9px] font-mono">10</text>
            <text :x="xPos(13)" y="236" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[9px] font-mono">13</text>

            <!-- Demand Curve: (1, $3.00) to (19, $0.00) -->
            <line :x1="xPos(1)" :y1="yPos(3.0)" :x2="xPos(19)" :y2="yPos(0)" stroke="#4f46e5" stroke-width="2.6" />
            <text :x="xPos(14.8)" :y="yPos(0.85)" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">需求 (D)</text>

            <!-- Supply Curve: (0, $0.50) -> (1, $1.00) -> (13, $3.00) -->
            <polyline
              :points="`${xPos(0)},${yPos(0.5)} ${xPos(1)},${yPos(1.0)} ${xPos(13)},${yPos(3.0)}`"
              fill="none"
              stroke="#d97706"
              stroke-width="2.6"
            />
            <text :x="xPos(12.2)" :y="yPos(2.92)" class="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">供給 (S)</text>

            <!-- Equilibrium dashed guide -->
            <line x1="54" :y1="yPos(2.0)" :x2="xPos(7)" :y2="yPos(2.0)" stroke="#10b981" stroke-dasharray="3,3" stroke-width="1.2" />
            <line :x1="xPos(7)" :y1="yPos(2.0)" :x2="xPos(7)" y2="222" stroke="#10b981" stroke-dasharray="3,3" stroke-width="1.2" />
            <circle :cx="xPos(7)" :cy="yPos(2.0)" r="5" fill="#059669" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />

            <!-- Current Price Horizontal Line & Imbalance Highlight -->
            <template v-if="marketState.status !== 'equilibrium'">
              <line
                x1="54"
                :y1="yPos(currentPrice)"
                :x2="xPos(Math.max(marketState.quantityDemanded, marketState.quantitySupplied))"
                :y2="yPos(currentPrice)"
                :stroke="marketState.status === 'surplus' ? '#e11d48' : '#d97706'"
                stroke-width="1.5"
                stroke-dasharray="4,3"
              />
              <!-- Bracket between Qd and Qs -->
              <line
                :x1="xPos(marketState.quantityDemanded)"
                :y1="yPos(currentPrice)"
                :x2="xPos(marketState.quantitySupplied)"
                :y2="yPos(currentPrice)"
                :stroke="marketState.status === 'surplus' ? '#e11d48' : '#d97706'"
                stroke-width="4"
              />
              <circle :cx="xPos(marketState.quantityDemanded)" :cy="yPos(currentPrice)" r="4.5" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
              <circle :cx="xPos(marketState.quantitySupplied)" :cy="yPos(currentPrice)" r="4.5" fill="#d97706" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />

              <!-- Imbalance badge -->
              <rect
                :x="(xPos(marketState.quantityDemanded) + xPos(marketState.quantitySupplied)) / 2 - 48"
                :y="marketState.status === 'surplus' ? yPos(currentPrice) - 24 : yPos(currentPrice) + 8"
                width="96"
                height="18"
                rx="4"
                :fill="marketState.status === 'surplus' ? '#ffe4e6' : '#fef3c7'"
              />
              <text
                :x="(xPos(marketState.quantityDemanded) + xPos(marketState.quantitySupplied)) / 2"
                :y="marketState.status === 'surplus' ? yPos(currentPrice) - 12 : yPos(currentPrice) + 20"
                text-anchor="middle"
                class="text-[9px] font-bold"
                :class="marketState.status === 'surplus' ? 'fill-rose-700 dark:fill-rose-300' : 'fill-amber-800 dark:fill-amber-300'"
              >
                {{ marketState.status === 'surplus' ? `剩餘 ${marketState.imbalance} 支` : `短缺 ${marketState.imbalance} 支` }}
              </text>
            </template>
          </svg>
        </div>

        <!-- Diagnosis Panel -->
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/60 dark:bg-indigo-950/40 p-3.5">
              <div class="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">需求量 (Q_D)</div>
              <div class="mt-1 font-mono text-2xl font-extrabold text-indigo-900 dark:text-indigo-200">
                {{ marketState.quantityDemanded }} <span class="text-xs font-normal">支</span>
              </div>
            </div>
            <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-3.5">
              <div class="text-[11px] font-bold text-amber-700 dark:text-amber-300">供給量 (Q_S)</div>
              <div class="mt-1 font-mono text-2xl font-extrabold text-amber-900 dark:text-amber-200">
                {{ marketState.quantitySupplied }} <span class="text-xs font-normal">支</span>
              </div>
            </div>
          </div>

          <div
            class="rounded-xl border p-4 text-xs sm:text-sm leading-relaxed"
            :class="
              marketState.status === 'equilibrium'
                ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200'
                : marketState.status === 'surplus'
                  ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200'
                  : 'border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/35 text-amber-900 dark:text-amber-200'
            "
          >
            <div class="flex items-center gap-2 font-bold text-sm">
              <CheckCircle2 v-if="marketState.status === 'equilibrium'" class="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <ArrowDown v-else-if="marketState.status === 'surplus'" class="h-4 w-4 text-rose-600 dark:text-rose-400" />
              <ArrowUp v-else class="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span v-if="marketState.status === 'equilibrium'">
                市場達成均衡（Market Equilibrium）！
              </span>
              <span v-else-if="marketState.status === 'surplus'">
                超額供給 / 剩餘（Surplus）：多出 {{ marketState.imbalance }} 支
              </span>
              <span v-else>
                超額需求 / 短缺（Shortage）：不足 {{ marketState.imbalance }} 支
              </span>
            </div>

            <p v-if="marketState.status === 'equilibrium'" class="mt-2">
              在 $2.00 時，買家想買的 7 支恰好等於賣家想賣的 7 支。市場結清，價格沒有向上或向下的變動壓力。
            </p>
            <p v-else-if="marketState.status === 'surplus'" class="mt-2">
              價格高於均衡價，冷凍庫堆滿賣不出去的冰淇淋。賣家為促銷而<strong>降價</strong>，降價使需求量增加、供給量減少（沿兩曲線移動），直到回到 $2.00 均衡。
            </p>
            <p v-else class="mt-2">
              價格低於均衡價，太多買家排隊搶購有限的冰淇淋。賣家趁機<strong>漲價</strong>且不怕流失銷量，漲價使需求量減少、供給量增加（沿兩曲線移動），直到回到 $2.00 均衡。
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
