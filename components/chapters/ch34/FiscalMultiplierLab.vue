<script setup lang="ts">
import { ref, computed } from 'vue'
import { calculateMultiplierRounds } from '~/utils/ch34Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const initialChange = ref<number>(20) // $ billions
const mpc = ref<number>(0.75)

const result = computed(() => calculateMultiplierRounds(initialChange.value, mpc.value, 6))

function onInteract() {
  emit('complete')
}

function applyScenario(delta: number, nextMpc: number) {
  initialChange.value = delta
  mpc.value = nextMpc
  emit('complete')
}

function resetDefaults() {
  initialChange.value = 20
  mpc.value = 0.75
}

const maxBarAbs = computed(() => Math.max(10, Math.abs(initialChange.value)))

// SVG AD Shift visualization (viewBox 0 0 360 230)
const adPlot = { left: 48, right: 336, top: 20, bottom: 192 }
const baseShiftPx = computed(() => {
  // Map $20B initial to ~32px, scaled cleanly
  const scale = 1.4
  return Math.max(-70, Math.min(70, initialChange.value * scale))
})
const totalShiftPx = computed(() => {
  const scale = 1.4
  return Math.max(-135, Math.min(135, result.value.totalShift * scale))
})
</script>

<template>
  <section
    id="sec-fiscal-multiplier"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">互動實驗 · 財政乘數</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">The Spending Multiplier Effect</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          財政政策與支出乘數實驗室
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

    <div class="mt-4 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 一筆 200 億美元的航太訂單，如何滾出 800 億需求？
      </div>
      除了央行調整貨幣供給，政府也能動用<strong>財政政策（Fiscal Policy）</strong>——直接改變政府採購或稅賦。
      假設國防部向航太製造商波音（Boeing）下訂 200 億美元戰機。工程師與股東拿到這筆收入後，會把一部分拿去買車、吃大餐，餐廳老闆賺了錢又去雇人與進貨……
      這種「支出 → 所得 → 再消費」的正向連鎖回饋，就是<strong>乘數效果（Multiplier Effect）</strong>。
    </div>

    <!-- Preset Scenarios -->
    <div class="mt-4 flex flex-wrap gap-2">
      <UButton size="xs" variant="soft" color="primary" @click="applyScenario(20, 0.75)">
        航太採購 +$20B (MPC = 0.75)
      </UButton>
      <UButton size="xs" variant="soft" color="secondary" @click="applyScenario(20, 0.5)">
        高儲蓄社會 +$20B (MPC = 0.50)
      </UButton>
      <UButton size="xs" variant="soft" color="error" @click="applyScenario(-10, 0.75)">
        海外衰退淨出口 -$10B (MPC = 0.75)
      </UButton>
      <UButton size="xs" variant="soft" color="success" @click="applyScenario(20, 0.8)">
        高消費社會 +$20B (MPC = 0.80)
      </UButton>
    </div>

    <!-- Sliders + Formula KPI -->
    <div class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label class="text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-200">
                初始支出變動（ΔG / ΔC / ΔNX）
              </label>
              <UBadge :color="initialChange >= 0 ? 'primary' : 'error'" variant="solid" size="sm">
                {{ initialChange >= 0 ? '+' : '-' }}${{ Math.abs(initialChange) }}B
              </UBadge>
            </div>
            <USlider
              v-model="initialChange"
              :min="-30"
              :max="40"
              :step="5"
              color="primary"
              @update:model-value="onInteract"
            />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label class="text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-200">
                邊際消費傾向（MPC）
              </label>
              <UBadge color="secondary" variant="solid" size="sm">
                {{ mpc.toFixed(2) }}（儲蓄 {{ (1 - mpc).toFixed(2) }}）
              </UBadge>
            </div>
            <USlider
              v-model="mpc"
              :min="0.2"
              :max="0.9"
              :step="0.05"
              color="secondary"
              @update:model-value="onInteract"
            />
          </div>

          <div class="grid grid-cols-2 gap-3 pt-2 border-t border-stone-200 dark:border-stone-800">
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
              <div class="text-xs text-stone-500 dark:text-stone-400">支出乘數 1 / (1 − MPC)</div>
              <div class="text-xl font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">
                {{ result.multiplier.toFixed(2) }}×
              </div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
              <div class="text-xs text-stone-500 dark:text-stone-400">總合需求總平移</div>
              <div
                class="text-xl font-bold mt-0.5"
                :class="result.totalShift >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'"
              >
                {{ result.totalShift >= 0 ? '+' : '-' }}${{ Math.abs(result.totalShift) }}B
              </div>
            </div>
          </div>
        </div>

        <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 p-3.5 text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
          <strong class="text-amber-900 dark:text-amber-200">投資加速因子（Investment Accelerator）：</strong>
          乘數效果不僅來自家庭消費！若波音接到訂單後決定增購新機器、擴建廠房，企業投資跟著加碼，會讓總合需求的放大效果更加顯著。同時，乘數也適用於任何 GDP 組成（如海外衰退使淨出口減少 $10B，在 MPC=0.75 時也會放大為 -$40B 的緊縮）。
        </div>
      </div>

      <!-- Right Column: Round-by-Round Cascade + AD Shift SVG -->
      <div class="lg:col-span-7 min-w-0 space-y-4">
        <!-- Round-by-round cascade bars -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span class="text-xs font-bold text-stone-800 dark:text-stone-200">無窮等比級數逐輪擴散（1 + MPC + MPC² + ...）</span>
            <span class="text-xs text-stone-500 dark:text-stone-400">單位：十億美元 ($B)</span>
          </div>

          <div class="space-y-2">
            <div
              v-for="item in result.rounds"
              :key="item.round"
              class="flex items-center gap-2.5 text-xs"
            >
              <div class="w-28 shrink-0 text-stone-600 dark:text-stone-400 font-medium truncate">
                {{ item.label }}
              </div>
              <div class="flex-1 min-w-0 h-5 rounded-md bg-stone-200/70 dark:bg-stone-700/70 overflow-hidden">
                <div
                  class="h-full rounded-md transition-all duration-300"
                  :class="item.round === 0
                    ? (item.delta >= 0 ? 'bg-amber-500' : 'bg-rose-500')
                    : (item.delta >= 0 ? 'bg-indigo-500' : 'bg-rose-400')"
                  :style="{ width: `${Math.min(100, (Math.abs(item.delta) / maxBarAbs) * 100)}%` }"
                />
              </div>
              <div class="w-16 shrink-0 text-right font-mono font-bold text-stone-800 dark:text-stone-200">
                {{ item.delta >= 0 ? '+' : '-' }}${{ Math.abs(item.delta).toFixed(1) }}
              </div>
            </div>
            <div class="flex items-center justify-between pt-2 border-t border-stone-200 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-400">
              <span>第 6 輪以後的剩餘加總</span>
              <span class="font-mono font-semibold">
                {{ result.remainingTail >= 0 ? '+' : '-' }}${{ Math.abs(result.remainingTail).toFixed(1) }}B
              </span>
            </div>
          </div>
        </div>

        <!-- AD Shift SVG -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="text-xs font-bold text-stone-800 dark:text-stone-200 mb-2">總合需求曲線的兩階段放大（AD1 → AD2 → AD3）</div>
          <svg
            viewBox="0 0 360 230"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="乘數效果放大總合需求平移圖"
          >
            <line :x1="adPlot.left" :y1="adPlot.top" :x2="adPlot.left" :y2="adPlot.bottom" stroke="var(--econ-svg-axis)" stroke-width="2" />
            <line :x1="adPlot.left" :y1="adPlot.bottom" :x2="adPlot.right" :y2="adPlot.bottom" stroke="var(--econ-svg-axis)" stroke-width="2" />
            <text :x="adPlot.left - 4" :y="adPlot.top - 5" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-text)">物價 P</text>
            <text :x="adPlot.right" :y="adPlot.bottom + 26" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-text)">產出量 Y</text>

            <!-- AD1 (Baseline) -->
            <line x1="115" y1="42" x2="215" y2="178" stroke="#4f46e5" stroke-width="2.5" />
            <text x="215" y="190" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">AD1</text>

            <!-- AD2 (Initial shift) -->
            <line
              :x1="115 + baseShiftPx"
              y1="42"
              :x2="215 + baseShiftPx"
              y2="178"
              stroke="#d97706"
              stroke-width="2.2"
              stroke-dasharray="5 4"
            />
            <text
              :x="215 + baseShiftPx"
              y="190"
              text-anchor="middle"
              font-size="11"
              font-weight="700"
              fill="var(--econ-svg-amber-text)"
            >
              AD2
            </text>

            <!-- AD3 (Full multiplier shift) -->
            <line
              :x1="Math.max(58, Math.min(255, 115 + totalShiftPx))"
              y1="42"
              :x2="Math.max(158, Math.min(330, 215 + totalShiftPx))"
              y2="178"
              :stroke="result.totalShift >= 0 ? '#059669' : '#e11d48'"
              stroke-width="3"
            />
            <text
              :x="Math.max(158, Math.min(330, 215 + totalShiftPx))"
              y="190"
              text-anchor="middle"
              font-size="11"
              font-weight="700"
              :fill="result.totalShift >= 0 ? '#047857' : '#be123c'"
            >
              AD3
            </text>

            <!-- Horizontal reference line showing initial vs total shift -->
            <line
              x1="165"
              y1="110"
              :x2="Math.max(108, Math.min(295, 165 + totalShiftPx))"
              y2="110"
              :stroke="result.totalShift >= 0 ? '#059669' : '#e11d48'"
              stroke-width="2"
            />
            <text
              :x="(165 + Math.max(108, Math.min(295, 165 + totalShiftPx))) / 2"
              y="102"
              text-anchor="middle"
              font-size="11"
              font-weight="700"
              :fill="result.totalShift >= 0 ? '#047857' : '#be123c'"
            >
              總平移 {{ result.totalShift >= 0 ? '+' : '-' }}${{ Math.abs(result.totalShift) }}B
            </text>
          </svg>
        </div>
      </div>
    </div>
  </section>
</template>
