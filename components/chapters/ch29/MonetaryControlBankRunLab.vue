<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  calcGeneralMoneySupply,
  calcTotalMoneyFromReserves,
  getElmendynScenarios
} from '~/utils/ch29Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const monetaryBase = 2000
const currencyRatioPct = ref(0) // C/D in %
const requiredReservePct = ref(10)
const excessReservePct = ref(0)

const totalReserveRatio = computed(() => (requiredReservePct.value + excessReservePct.value) / 100)
const idealMoneySupply = computed(() =>
  calcTotalMoneyFromReserves(monetaryBase, requiredReservePct.value / 100)
)
const actualResult = computed(() =>
  calcGeneralMoneySupply(monetaryBase, currencyRatioPct.value / 100, totalReserveRatio.value)
)
const shortfall = computed(() => idealMoneySupply.value - actualResult.value.moneySupply)
const elmendynScenarios = computed(() => getElmendynScenarios(monetaryBase))
const activeScenarioId = ref<string>('d')

function applyElmendyn(id: string) {
  activeScenarioId.value = id
  if (id === 'a') {
    currencyRatioPct.value = 1000
    requiredReservePct.value = 10
    excessReservePct.value = 0
  } else if (id === 'b') {
    currencyRatioPct.value = 0
    requiredReservePct.value = 100
    excessReservePct.value = 0
  } else if (id === 'c') {
    currencyRatioPct.value = 100
    requiredReservePct.value = 100
    excessReservePct.value = 0
  } else if (id === 'd') {
    currencyRatioPct.value = 0
    requiredReservePct.value = 10
    excessReservePct.value = 0
  } else if (id === 'e') {
    currencyRatioPct.value = 100
    requiredReservePct.value = 10
    excessReservePct.value = 0
  }
  emit('complete')
}

function reset() {
  currencyRatioPct.value = 0
  requiredReservePct.value = 10
  excessReservePct.value = 0
  activeScenarioId.value = 'd'
}

const maxBarScale = 20000
</script>

<template>
  <section
    id="sec-monetary-control"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="warning" variant="subtle" size="sm">控制限制 · 行為與擠兌</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Imperfect Control & Bank Runs</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          控制貨幣供給的兩大難題與銀行擠兌
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="reset"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-4 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 艾爾門丁（Elmendyn）小鎮與 1930 年代大擠兌
      </div>
      即使央行決定了準備金總量，最終貨幣供給仍受兩種人左右：<strong>① 民眾願意把多少錢存銀行，還是抱現金藏在床底下</strong>；<strong>② 銀行願意借出多少錢，還是保守地多留超額準備</strong>。在 1929–1933 年大蕭條期間，恐慌的民眾瘋狂提領存款（<strong>銀行擠兌，Bank Run</strong>），銀行也被迫提高準備率，結果在央行沒有主動緊縮的情況下，美國貨幣供給竟然大跌了 <strong>28%</strong>！
    </div>

    <!-- Preset Elmendyn switcher -->
    <div class="mt-5 space-y-2">
      <div class="text-xs font-bold text-stone-700 dark:text-stone-300">一鍵切換 Elmendyn 小鎮（基礎貨幣 $2,000）經典情境：</div>
      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="s in elmendynScenarios"
          :key="s.id"
          size="xs"
          :color="activeScenarioId === s.id ? 'primary' : 'neutral'"
          :variant="activeScenarioId === s.id ? 'solid' : 'soft'"
          @click="applyElmendyn(s.id)"
        >
          ({{ s.id }}) {{ s.label }}
        </UButton>
      </div>
    </div>

    <div class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <!-- Sliders -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200">民眾現金／存款偏好（C / D）</label>
              <span class="text-sm font-extrabold text-indigo-700 dark:text-indigo-300">{{ currencyRatioPct >= 500 ? '幾乎全抱現金' : `${currencyRatioPct}%` }}</span>
            </div>
            <USlider
              v-model="currencyRatioPct"
              :min="0"
              :max="150"
              :step="10"
              color="primary"
              @update:model-value="emit('complete')"
            />
            <div class="text-[11px] text-stone-500 dark:text-stone-400 mt-1">0% = 全數存銀行；100% = 現金與存款各半</div>
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200">銀行超額準備率（Excess Reserves）</label>
              <span class="text-sm font-extrabold text-amber-700 dark:text-amber-300">+{{ excessReservePct }}%</span>
            </div>
            <USlider
              v-model="excessReservePct"
              :min="0"
              :max="40"
              :step="5"
              color="secondary"
              @update:model-value="emit('complete')"
            />
            <div class="text-[11px] text-stone-500 dark:text-stone-400 mt-1">法定準備率目前為 {{ requiredReservePct }}%，總準備率 {{ Math.min(100, requiredReservePct + excessReservePct) }}%</div>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/35 p-3">
            <div class="text-xs text-indigo-700 dark:text-indigo-300">實際貨幣乘數</div>
            <div class="text-xl font-extrabold text-indigo-900 dark:text-indigo-200">{{ actualResult.effectiveMultiplier.toFixed(2) }}x</div>
          </div>
          <div class="rounded-xl border border-emerald-100 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/30 p-3">
            <div class="text-xs text-emerald-700 dark:text-emerald-300">實際貨幣供給</div>
            <div class="text-xl font-extrabold text-emerald-900 dark:text-emerald-200">${{ Math.round(actualResult.moneySupply).toLocaleString() }}</div>
          </div>
        </div>

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5 text-xs sm:text-sm text-stone-700 dark:text-stone-300 space-y-1">
          <div class="font-bold text-stone-900 dark:text-stone-100">存款保險（FDIC）的利與弊</div>
          <p class="leading-relaxed">
            <strong>優點：</strong>政府擔保存款安全，大幅降低擠兌恐慌，穩定金融體系。<br>
            <strong>代價：</strong>銀行因為存款受到保障，可能較缺乏動機避開高風險放款（道德風險）。
          </p>
        </div>
      </div>

      <!-- Comparison chart -->
      <div class="lg:col-span-7 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">
            理想完全控制 vs. 實際貨幣供給（基礎貨幣 $2,000）
          </div>
          <svg
            viewBox="0 0 420 200"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="理想與實際貨幣供給比較長條圖"
          >
            <line x1="65" y1="20" x2="65" y2="155" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
            <line x1="65" y1="155" x2="395" y2="155" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
            <text x="58" y="26" text-anchor="end" fill="var(--econ-svg-muted)" font-size="11">$20k</text>
            <text x="58" y="90" text-anchor="end" fill="var(--econ-svg-muted)" font-size="11">$10k</text>
            <text x="58" y="158" text-anchor="end" fill="var(--econ-svg-muted)" font-size="11">$0</text>

            <!-- Ideal bar -->
            <rect
              x="110"
              :y="155 - Math.max(6, (idealMoneySupply / maxBarScale) * 130)"
              width="95"
              :height="Math.max(6, (idealMoneySupply / maxBarScale) * 130)"
              fill="#cbd5e1"
              rx="6"
            />
            <text
              x="157"
              :y="148 - Math.max(6, (idealMoneySupply / maxBarScale) * 130)"
              text-anchor="middle"
              fill="var(--econ-svg-text)"
              font-size="12"
              font-weight="700"
            >
              ${{ Math.round(idealMoneySupply).toLocaleString() }}
            </text>
            <text x="157" y="174" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="600">理想最大供給</text>
            <text x="157" y="189" text-anchor="middle" fill="var(--econ-svg-muted)" font-size="10">無現金外流・無超額準備</text>

            <!-- Actual bar -->
            <rect
              x="255"
              :y="155 - Math.max(6, (actualResult.moneySupply / maxBarScale) * 130)"
              width="95"
              :height="Math.max(6, (actualResult.moneySupply / maxBarScale) * 130)"
              :fill="shortfall > 100 ? '#f59e0b' : '#10b981'"
              rx="6"
            />
            <text
              x="302"
              :y="148 - Math.max(6, (actualResult.moneySupply / maxBarScale) * 130)"
              text-anchor="middle"
              :fill="shortfall > 100 ? '#b45309' : '#047857'"
              font-size="12"
              font-weight="700"
            >
              ${{ Math.round(actualResult.moneySupply).toLocaleString() }}
            </text>
            <text x="302" y="174" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="600">實際貨幣供給</text>
            <text x="302" y="189" text-anchor="middle" fill="var(--econ-svg-muted)" font-size="10">
              C: ${{ Math.round(actualResult.currency).toLocaleString() }} / D: ${{ Math.round(actualResult.deposits).toLocaleString() }}
            </text>
          </svg>
        </div>

        <UAlert
          v-if="shortfall > 10"
          color="warning"
          variant="subtle"
          icon="i-lucide-trending-down"
          :title="`貨幣供給比理論最大值少了 $${Math.round(shortfall).toLocaleString()}`"
          description="因為現金外流至銀行體系外，或是銀行多留了超額準備，導致貨幣乘數萎縮。這正是央行每週追蹤銀行存款與準備金數據的原因。"
        />
        <UAlert
          v-else
          color="success"
          variant="subtle"
          icon="i-lucide-check-circle-2"
          title="目前達到理論最大貨幣供給"
          description="當所有人都將錢存入銀行且銀行不留超額準備時，實際貨幣乘數等於 1/R。試著拉動左側滑桿，觀察行為改變如何讓貨幣供給縮水。"
        />
      </div>
    </div>
  </section>
</template>
