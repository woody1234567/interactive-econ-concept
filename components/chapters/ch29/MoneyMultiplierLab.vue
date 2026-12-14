<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  calcMoneyMultiplier,
  calcTotalMoneyFromReserves,
  calcFirstBankMoneySupply,
  simulateFractionalReserveRounds
} from '~/utils/ch29Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const reservePct = ref(10) // 10% default
const initialDeposit = ref(100)

const reserveRatio = computed(() => reservePct.value / 100)
const multiplier = computed(() => calcMoneyMultiplier(reserveRatio.value))
const maxTotalMoney = computed(() => calcTotalMoneyFromReserves(initialDeposit.value, reserveRatio.value))
const firstBank = computed(() => calcFirstBankMoneySupply(initialDeposit.value, reserveRatio.value))
const rounds = computed(() => simulateFractionalReserveRounds(initialDeposit.value, reserveRatio.value, 5))

function setPreset(pct: number) {
  reservePct.value = pct
  emit('complete')
}

function onSliderChange() {
  emit('complete')
}

function reset() {
  reservePct.value = 10
  initialDeposit.value = 100
}
</script>

<template>
  <section
    id="sec-money-multiplier"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="secondary" variant="subtle" size="sm">核心模型 · 銀行創造貨幣</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Fractional-Reserve Banking & Money Multiplier</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          部分準備銀行制度與貨幣乘數實驗室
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
        背景故事 · 第一國家銀行為什麼不把所有錢鎖在金庫？
      </div>
      想像一個只有 $100 現金的小經濟體。有人開了「第一國家銀行」專門替大家保管錢：如果銀行把 $100 全部當作<strong>準備金（Reserves）</strong>不外借（100% 準備率），貨幣總量仍是 $100。但銀行家很快發現，每天有人存錢、有人領錢，把所有錢閒置太可惜，何不只留一小部分應付提款，其餘放貸給買房家庭與企業來賺利息？這就是<strong>部分準備銀行制度（Fractional-Reserve Banking）</strong>。
    </div>

    <!-- Controls & KPIs -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200">準備率（Reserve Ratio, R）</label>
              <span class="text-sm font-extrabold text-indigo-700 dark:text-indigo-300">{{ reservePct }}%</span>
            </div>
            <USlider
              v-model="reservePct"
              :min="5"
              :max="100"
              :step="5"
              color="primary"
              @update:model-value="onSliderChange"
            />
            <div class="mt-2.5 flex flex-wrap gap-1.5">
              <UButton size="xs" variant="soft" :color="reservePct === 5 ? 'primary' : 'neutral'" @click="setPreset(5)">5% (乘數 20)</UButton>
              <UButton size="xs" variant="soft" :color="reservePct === 10 ? 'primary' : 'neutral'" @click="setPreset(10)">10% (乘數 10)</UButton>
              <UButton size="xs" variant="soft" :color="reservePct === 25 ? 'primary' : 'neutral'" @click="setPreset(25)">25% (乘數 4)</UButton>
              <UButton size="xs" variant="soft" :color="reservePct === 100 ? 'secondary' : 'neutral'" @click="setPreset(100)">100% 準備</UButton>
            </div>
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200">原始存款（Initial Deposit）</label>
              <span class="text-sm font-extrabold text-stone-900 dark:text-stone-100">${{ initialDeposit }}</span>
            </div>
            <USlider
              v-model="initialDeposit"
              :min="50"
              :max="500"
              :step="50"
              color="secondary"
              @update:model-value="onSliderChange"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/35 p-3.5">
            <div class="text-xs text-indigo-700 dark:text-indigo-300 font-medium">貨幣乘數 (1 / R)</div>
            <div class="text-xl sm:text-2xl font-extrabold text-indigo-900 dark:text-indigo-200 mt-0.5">
              {{ multiplier.toFixed(multiplier % 1 === 0 ? 0 : 2) }}x
            </div>
          </div>
          <div class="rounded-xl border border-emerald-100 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/30 p-3.5">
            <div class="text-xs text-emerald-700 dark:text-emerald-300 font-medium">極限總貨幣供給</div>
            <div class="text-xl sm:text-2xl font-extrabold text-emerald-900 dark:text-emerald-200 mt-0.5">
              ${{ Math.round(maxTotalMoney).toLocaleString() }}
            </div>
          </div>
        </div>

        <UAlert
          color="warning"
          variant="subtle"
          icon="i-lucide-lightbulb"
          title="創造貨幣 ≠ 創造財富"
          description="當銀行放貸給借款人時，市場上多了可交易的貨幣（流動性增加），但借款人同時也背負了等額債務，整個社會並沒有變更有錢。"
        />
      </div>

      <!-- Right: T-account & Multi-round cascade -->
      <div class="lg:col-span-7 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
          <div class="text-xs font-bold text-stone-700 dark:text-stone-300 mb-3">
            第一國家銀行 T 字帳（Assets = Liabilities）
          </div>
          <div class="grid grid-cols-2 border border-stone-300 dark:border-stone-700 rounded-lg overflow-hidden bg-white dark:bg-stone-900 text-xs sm:text-sm">
            <div class="p-3 border-r border-stone-300 dark:border-stone-700">
              <div class="font-bold text-indigo-700 dark:text-indigo-300 border-b border-stone-200 dark:border-stone-800 pb-1 mb-2">資產（Assets）</div>
              <div class="flex justify-between py-0.5">
                <span class="text-stone-600 dark:text-stone-400">準備金</span>
                <span class="font-semibold">${{ firstBank.reserves.toFixed(2) }}</span>
              </div>
              <div class="flex justify-between py-0.5">
                <span class="text-stone-600 dark:text-stone-400">放款</span>
                <span class="font-semibold text-emerald-700 dark:text-emerald-300">${{ firstBank.loans.toFixed(2) }}</span>
              </div>
            </div>
            <div class="p-3">
              <div class="font-bold text-amber-700 dark:text-amber-300 border-b border-stone-200 dark:border-stone-800 pb-1 mb-2">負債（Liabilities）</div>
              <div class="flex justify-between py-0.5">
                <span class="text-stone-600 dark:text-stone-400">活期存款</span>
                <span class="font-semibold">${{ firstBank.deposits.toFixed(2) }}</span>
              </div>
            </div>
          </div>
          <div class="mt-2.5 text-xs text-stone-600 dark:text-stone-400">
            第一輪放款後，存戶仍有 <strong>${{ firstBank.deposits.toFixed(2) }}</strong> 存款，借款人手上多了 <strong>${{ firstBank.loans.toFixed(2) }}</strong> 現金，貨幣供給立刻變成 <strong>${{ firstBank.moneySupplyAfterFirstBank.toFixed(2) }}</strong>。
          </div>
        </div>

        <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
          <table class="w-full text-left text-xs sm:text-sm">
            <thead class="bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
              <tr>
                <th class="px-3 py-2 font-semibold">輪次</th>
                <th class="px-3 py-2 font-semibold">新存款</th>
                <th class="px-3 py-2 font-semibold">保留準備金</th>
                <th class="px-3 py-2 font-semibold">貸出金額</th>
                <th class="px-3 py-2 font-semibold">累計存款</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-stone-100 dark:divide-stone-800 bg-white dark:bg-stone-900">
              <tr v-for="r in rounds" :key="r.round">
                <td class="px-3 py-2 font-medium text-stone-800 dark:text-stone-200 whitespace-nowrap">{{ r.bankName }}</td>
                <td class="px-3 py-2 text-stone-700 dark:text-stone-300">${{ r.deposit.toFixed(2) }}</td>
                <td class="px-3 py-2 text-amber-700 dark:text-amber-300">${{ r.reserves.toFixed(2) }}</td>
                <td class="px-3 py-2 text-emerald-700 dark:text-emerald-300 font-medium">${{ r.loan.toFixed(2) }}</td>
                <td class="px-3 py-2 text-indigo-700 dark:text-indigo-300 font-bold">${{ r.cumulativeMoneyCreated.toFixed(2) }}</td>
              </tr>
              <tr class="bg-indigo-50/60 dark:bg-indigo-950/40 font-bold text-indigo-900 dark:text-indigo-200">
                <td class="px-3 py-2" colspan="4">⋯ 無限循環收斂極限（原始存款 × 1/R）</td>
                <td class="px-3 py-2">${{ maxTotalMoney.toFixed(2) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>
</template>
