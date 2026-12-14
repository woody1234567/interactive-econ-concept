<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  computeRealInterestRate,
  computeStudentLoanMarket,
  evaluateLoanableFundsAtRate,
  loanableFundsDemandQ,
  loanableFundsSupplyQ
} from '~/utils/ch26Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Market disequilibrium simulator
const currentRate = ref(5.0)
const marketState = computed(() => evaluateLoanableFundsAtRate(currentRate.value))

// Real vs Nominal interest rate calculator
const nominalRate = ref(7.5)
const inflationRate = ref(2.5)
const realRate = computed(() => computeRealInterestRate(nominalRate.value, inflationRate.value))

// Student mini loanable funds market (Harry 5%, Ron 8%, Hermione 20%)
const studentMarketOpen = ref(true)
const studentRate = ref(8)
const studentMarket = computed(() => computeStudentLoanMarket(studentRate.value))

// SVG coordinate mapping for Loanable Funds (Q: 0..2400, r: 0..9%)
const svgConfig = {
  w: 440,
  h: 270,
  padL: 52,
  padR: 22,
  padT: 22,
  padB: 42
}
const plotW = svgConfig.w - svgConfig.padL - svgConfig.padR
const plotH = svgConfig.h - svgConfig.padT - svgConfig.padB

const toX = (q: number) => svgConfig.padL + (Math.max(0, Math.min(2400, q)) / 2400) * plotW
const toY = (r: number) => svgConfig.padT + plotH - (Math.max(0, Math.min(9, r)) / 9) * plotH

// Supply line: r from 1% (Q=400) to 8% (Q=1800)
const supplyLine = {
  x1: toX(loanableFundsSupplyQ(1)),
  y1: toY(1),
  x2: toX(loanableFundsSupplyQ(8)),
  y2: toY(8)
}

// Demand line: r from 2% (Q=2400) to 7.5% (Q=200)
const demandLine = {
  x1: toX(loanableFundsDemandQ(7.5)),
  y1: toY(7.5),
  x2: toX(loanableFundsDemandQ(2)),
  y2: toY(2)
}

const eqX = toX(1200)
const eqY = toY(5)

const curY = computed(() => toY(currentRate.value))
const curQsX = computed(() => toX(marketState.value.quantitySupplied))
const curQdX = computed(() => toX(marketState.value.quantityDemanded))

function resetAll() {
  currentRate.value = 5.0
  nominalRate.value = 7.5
  inflationRate.value = 2.5
  studentMarketOpen.value = true
  studentRate.value = 8
}
</script>

<template>
  <section
    id="sec-loanable-funds"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          市場均衡 · 可貸資金市場（Market for Loanable Funds）
        </div>
        <h2 class="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          可貸資金供需與實質利率均衡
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

    <div class="mt-3 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 把整個金融體系簡化成一個「資金大池子」
      </div>
      現實中有債市、股市、銀行與基金，但經濟學家為了看清「利率如何協調儲蓄與投資」，把所有金融管道簡化為單一市場——<strong>可貸資金市場（Market for Loanable Funds）</strong>。所有想存錢的人把資金供給到這個市場，所有想借錢蓋廠或買房的人來這裡需求資金；而<strong>實質利率（Real Interest Rate）</strong>就是「貸款的價格」，由看不見的手自動調整到供需平衡。
    </div>

    <!-- Main Supply & Demand SVG + Disequilibrium Slider -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 space-y-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
        <div>
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1.5">
            <span>測試市場實質利率（r）</span>
            <span class="font-mono text-base font-extrabold text-indigo-700 dark:text-indigo-300">
              {{ currentRate.toFixed(1) }}%
            </span>
          </div>
          <USlider
            v-model="currentRate"
            :min="2.5"
            :max="7.5"
            :step="0.5"
            color="primary"
            @update:model-value="emit('complete')"
          />
          <div class="mt-2 flex flex-wrap gap-2">
            <UButton size="xs" variant="soft" color="error" @click="currentRate = 3.5; emit('complete')">
              利率偏低 (3.5%)
            </UButton>
            <UButton size="xs" variant="soft" color="success" @click="currentRate = 5.0; emit('complete')">
              均衡利率 (5.0%)
            </UButton>
            <UButton size="xs" variant="soft" color="secondary" @click="currentRate = 6.5; emit('complete')">
              利率偏高 (6.5%)
            </UButton>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div class="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-3">
            <div class="text-[11px] text-amber-800 dark:text-amber-300">資金供給量（儲蓄）</div>
            <div class="mt-0.5 font-mono text-base font-bold text-amber-900 dark:text-amber-200">
              ${{ marketState.quantitySupplied.toLocaleString() }}B
            </div>
          </div>
          <div class="rounded-lg border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/60 dark:bg-indigo-950/40 p-3">
            <div class="text-[11px] text-indigo-800 dark:text-indigo-300">資金需求量（投資）</div>
            <div class="mt-0.5 font-mono text-base font-bold text-indigo-900 dark:text-indigo-200">
              ${{ marketState.quantityDemanded.toLocaleString() }}B
            </div>
          </div>
        </div>

        <UAlert
          :color="
            marketState.status === 'equilibrium'
              ? 'success'
              : marketState.status === 'shortage'
                ? 'error'
                : 'warning'
          "
          variant="soft"
          :icon="
            marketState.status === 'equilibrium'
              ? 'i-lucide-check-circle-2'
              : marketState.status === 'shortage'
                ? 'i-lucide-arrow-up-circle'
                : 'i-lucide-arrow-down-circle'
          "
          :title="
            marketState.status === 'equilibrium'
              ? '市場均衡（Equilibrium）'
              : marketState.status === 'shortage'
                ? `資金短缺 $${marketState.gap.toLocaleString()}B → 利率上升壓力`
                : `資金剩餘 $${marketState.gap.toLocaleString()}B → 利率下降壓力`
          "
          :description="marketState.pressureLabel"
        />

        <!-- Real vs Nominal Mini Converter -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 space-y-2.5">
          <div class="text-xs font-bold text-slate-800 dark:text-stone-200">
            為何看「實質利率」而非名目利率？
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <div class="flex justify-between text-[11px] text-slate-600 dark:text-stone-400 mb-1">
                <span>名目利率</span>
                <span class="font-mono font-bold">{{ nominalRate.toFixed(1) }}%</span>
              </div>
              <USlider v-model="nominalRate" :min="2" :max="12" :step="0.5" color="neutral" @update:model-value="emit('complete')" />
            </div>
            <div>
              <div class="flex justify-between text-[11px] text-slate-600 dark:text-stone-400 mb-1">
                <span>通貨膨脹率</span>
                <span class="font-mono font-bold">{{ inflationRate.toFixed(1) }}%</span>
              </div>
              <USlider v-model="inflationRate" :min="0" :max="8" :step="0.5" color="error" @update:model-value="emit('complete')" />
            </div>
          </div>
          <div class="text-xs text-slate-700 dark:text-stone-300 bg-stone-50 dark:bg-stone-800/60 rounded-lg px-3 py-2 font-mono">
            實質利率 = {{ nominalRate.toFixed(1) }}% − {{ inflationRate.toFixed(1) }}% =
            <strong class="text-indigo-700 dark:text-indigo-300">{{ realRate.toFixed(1) }}%</strong>
          </div>
        </div>
      </div>

      <!-- SVG Supply & Demand Diagram -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="text-xs font-bold text-slate-700 dark:text-stone-300 mb-2">
          可貸資金市場供需圖（單位：十億美元）
        </div>
        <svg :viewBox="`0 0 ${svgConfig.w} ${svgConfig.h}`" class="w-full h-auto max-w-full select-none" role="img" aria-label="可貸資金市場供需均衡圖">
          <!-- Axes -->
          <line :x1="svgConfig.padL" :y1="svgConfig.padT" :x2="svgConfig.padL" :y2="svgConfig.padT + plotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.8" />
          <line :x1="svgConfig.padL" :y1="svgConfig.padT + plotH" :x2="svgConfig.w - svgConfig.padR" :y2="svgConfig.padT + plotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.8" />

          <!-- Axis Labels -->
          <text :x="svgConfig.padL - 8" :y="svgConfig.padT - 6" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-text)">實質利率</text>
          <text :x="svgConfig.w - svgConfig.padR" :y="svgConfig.h - 8" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-text)">可貸資金量（十億美元）</text>

          <!-- Equilibrium dashed guides -->
          <line :x1="svgConfig.padL" :y1="eqY" :x2="eqX" :y2="eqY" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="4 4" stroke-width="1.2" />
          <line :x1="eqX" :y1="eqY" :x2="eqX" :y2="svgConfig.padT + plotH" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="4 4" stroke-width="1.2" />
          <text :x="svgConfig.padL - 8" :y="eqY + 4" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-emerald-text)">5%</text>
          <text :x="eqX" :y="svgConfig.padT + plotH + 16" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-emerald-text)">$1,200</text>

          <!-- Disequilibrium band if rate != 5 -->
          <g v-if="marketState.status !== 'equilibrium'">
            <line
              :x1="svgConfig.padL"
              :y1="curY"
              :x2="Math.max(curQsX, curQdX)"
              :y2="curY"
              :stroke="marketState.status === 'shortage' ? '#e11d48' : '#d97706'"
              stroke-width="1.8"
              stroke-dasharray="4 3"
            />
            <line
              :x1="curQsX"
              :y1="curY"
              :x2="curQdX"
              :y2="curY"
              :stroke="marketState.status === 'shortage' ? '#e11d48' : '#d97706'"
              stroke-width="4"
            />
            <circle :cx="curQsX" :cy="curY" r="4.5" fill="#d97706" />
            <circle :cx="curQdX" :cy="curY" r="4.5" fill="#4f46e5" />
            <text
              :x="(curQsX + curQdX) / 2"
              :y="curY - 8"
              text-anchor="middle"
              font-size="11"
              font-weight="700"
              :fill="marketState.status === 'shortage' ? '#be123c' : '#b45309'"
            >
              {{ marketState.status === 'shortage' ? '資金短缺' : '資金剩餘' }} ${{ marketState.gap }}B
            </text>
            <text
              :x="svgConfig.padL - 8"
              :y="curY + 4"
              text-anchor="end"
              font-size="11"
              font-weight="700"
              :fill="marketState.status === 'shortage' ? '#be123c' : '#b45309'"
            >
              {{ currentRate.toFixed(1) }}%
            </text>
          </g>

          <!-- Supply Curve -->
          <line :x1="supplyLine.x1" :y1="supplyLine.y1" :x2="supplyLine.x2" :y2="supplyLine.y2" stroke="#d97706" stroke-width="3" stroke-linecap="round" />
          <text :x="supplyLine.x2 + 6" :y="supplyLine.y2 + 4" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">供給 S（儲蓄）</text>

          <!-- Demand Curve -->
          <line :x1="demandLine.x1" :y1="demandLine.y1" :x2="demandLine.x2" :y2="demandLine.y2" stroke="#4f46e5" stroke-width="3" stroke-linecap="round" />
          <text :x="demandLine.x2 - 4" :y="demandLine.y2 - 8" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">需求 D（投資）</text>

          <!-- Equilibrium Dot -->
          <circle :cx="eqX" :cy="eqY" r="5.5" fill="#10b981" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />
        </svg>
      </div>
    </div>

    <!-- Mini 3-Student Loanable Funds Sandbox -->
    <div class="mt-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            微觀直覺實驗 · 三人校園借貸市場
          </div>
          <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 mt-0.5">
            為什麼借貸市場能讓「借款人與放款人」雙贏？
          </h3>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-1">
            哈利、榮恩與妙麗各自存了 <strong>$1,000</strong>，每人手邊都有一個最高可投入 <strong>$2,000</strong> 的投資計畫，年報酬率分別是 <strong>5%</strong>、<strong>8%</strong> 與 <strong>20%</strong>。比較「禁止借貸」與「開放校園可貸資金市場」一年後的財富變化：
          </p>
        </div>
        <div class="flex flex-wrap gap-2 shrink-0">
          <UButton
            size="xs"
            :variant="!studentMarketOpen ? 'solid' : 'outline'"
            color="neutral"
            @click="studentMarketOpen = false; emit('complete')"
          >
            禁止借貸（各自投資）
          </UButton>
          <UButton
            size="xs"
            :variant="studentMarketOpen ? 'solid' : 'outline'"
            color="primary"
            @click="studentMarketOpen = true; emit('complete')"
          >
            開放可貸資金市場
          </UButton>
        </div>
      </div>

      <div v-if="studentMarketOpen" class="space-y-3">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
          <div>
            <div class="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1">
              <span>校園市場利率（r）</span>
              <span class="font-mono text-indigo-700 dark:text-indigo-300 font-bold">{{ studentRate }}%</span>
            </div>
            <USlider v-model="studentRate" :min="4" :max="15" :step="1" color="primary" @update:model-value="emit('complete')" />
            <div class="mt-2 flex flex-wrap gap-2">
              <UButton size="xs" variant="soft" color="error" @click="studentRate = 7; emit('complete')">7%（短缺）</UButton>
              <UButton size="xs" variant="soft" color="success" @click="studentRate = 8; emit('complete')">8%（均衡）</UButton>
              <UButton size="xs" variant="soft" color="secondary" @click="studentRate = 10; emit('complete')">10%（剩餘）</UButton>
            </div>
          </div>

          <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 text-xs space-y-1">
            <div class="flex justify-between">
              <span class="text-slate-600 dark:text-stone-400">資金供給量（放款意願）</span>
              <span class="font-mono font-bold text-amber-700 dark:text-amber-300">${{ studentMarket.quantitySupplied.toLocaleString() }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-600 dark:text-stone-400">資金需求量（借款意願）</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">${{ studentMarket.quantityDemanded.toLocaleString() }}</span>
            </div>
            <div class="pt-1 border-t border-stone-100 dark:border-stone-800/80 font-semibold" :class="studentMarket.status === 'equilibrium' ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'">
              {{
                studentMarket.status === 'equilibrium'
                  ? '✓ 8% 達成市場均衡：哈利借出 $1,000 給妙麗，榮恩維持自投！'
                  : studentMarket.status === 'shortage'
                    ? '資金短缺：想借錢的人比想放款的人多，利率將被推升。'
                    : '資金剩餘：想放款的人比想借錢的人多，利率將被壓低。'
              }}
            </div>
          </div>
        </div>
      </div>

      <div class="w-full overflow-x-auto">
        <table class="w-full text-left text-xs sm:text-sm border-collapse">
          <thead>
            <tr class="border-b border-stone-200 dark:border-stone-800 text-slate-500 dark:text-stone-400">
              <th class="py-2 pr-3 font-semibold">學生</th>
              <th class="py-2 px-3 font-semibold">計畫報酬率</th>
              <th class="py-2 px-3 font-semibold">禁止借貸期末財富</th>
              <th class="py-2 px-3 font-semibold">市場角色</th>
              <th class="py-2 pl-3 font-semibold">開放市場期末財富</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-100 dark:divide-stone-800">
            <tr v-for="s in studentMarket.students" :key="s.id">
              <td class="py-2.5 pr-3 font-semibold text-slate-800 dark:text-stone-200 whitespace-nowrap">{{ s.name }}</td>
              <td class="py-2.5 px-3 font-mono text-slate-700 dark:text-stone-300">{{ s.projectReturnPct }}%</td>
              <td class="py-2.5 px-3 font-mono text-slate-700 dark:text-stone-300">${{ s.autarkyFinalWealth.toLocaleString() }}</td>
              <td class="py-2.5 px-3 whitespace-nowrap">
                <UBadge
                  v-if="studentMarketOpen"
                  size="xs"
                  variant="soft"
                  :color="s.role === 'lender' ? 'secondary' : s.role === 'borrower' ? 'primary' : 'neutral'"
                >
                  {{ s.role === 'lender' ? '放款人（貸出 $1,000）' : s.role === 'borrower' ? '借款人（借入 $1,000）' : '自行投資 $1,000' }}
                </UBadge>
                <span v-else class="text-slate-400 dark:text-stone-500">各自投資 $1,000</span>
              </td>
              <td class="py-2.5 pl-3 font-mono font-bold whitespace-nowrap" :class="studentMarketOpen && s.gainFromMarket > 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-800 dark:text-stone-200'">
                ${{ (studentMarketOpen ? s.marketFinalWealth : s.autarkyFinalWealth).toLocaleString() }}
                <span v-if="studentMarketOpen && s.gainFromMarket > 0" class="text-xs font-normal text-emerald-600 dark:text-emerald-400">
                  (+${{ s.gainFromMarket }})
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
