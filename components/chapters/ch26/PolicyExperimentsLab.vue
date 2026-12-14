<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  computeLoanableFundsEquilibrium,
  computeTaxedSavingCompounding,
  loanableFundsDemandQ,
  loanableFundsSupplyQ
} from '~/utils/ch26Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

type PolicyMode = 'saving' | 'investment' | 'deficit' | 'surplus'

const activePolicy = ref<PolicyMode>('saving')
const policyStrength = ref(600) // default textbook shift of 600 billion

const policyTabs = [
  { label: '政策一：儲蓄誘因', value: 'saving', icon: 'i-lucide-piggy-bank' },
  { label: '政策二：投資誘因', value: 'investment', icon: 'i-lucide-factory' },
  { label: '政策三：預算赤字', value: 'deficit', icon: 'i-lucide-trending-down' },
  { label: '對照：預算盈餘', value: 'surplus', icon: 'i-lucide-trending-up' }
]

const shifts = computed(() => {
  if (activePolicy.value === 'saving') return { supplyShift: policyStrength.value, demandShift: 0 }
  if (activePolicy.value === 'investment') return { supplyShift: 0, demandShift: policyStrength.value }
  if (activePolicy.value === 'deficit') return { supplyShift: -policyStrength.value, demandShift: 0 }
  return { supplyShift: policyStrength.value, demandShift: 0 }
})

const eq = computed(() =>
  computeLoanableFundsEquilibrium(shifts.value.supplyShift, shifts.value.demandShift)
)

// Tax compounding mini-lab for Policy 1
const taxRatePct = ref(33)
const compounding = computed(() => computeTaxedSavingCompounding(1000, 9, taxRatePct.value, 30))

// SVG geometry
const svg = { w: 440, h: 270, padL: 52, padR: 22, padT: 22, padB: 42 }
const plotW = svg.w - svg.padL - svg.padR
const plotH = svg.h - svg.padT - svg.padB

const toX = (q: number) => svg.padL + (Math.max(0, Math.min(2400, q)) / 2400) * plotW
const toY = (r: number) => svg.padT + plotH - (Math.max(0, Math.min(9, r)) / 9) * plotH

// Baseline lines
const baseS = {
  x1: toX(loanableFundsSupplyQ(1, 0)),
  y1: toY(1),
  x2: toX(loanableFundsSupplyQ(8, 0)),
  y2: toY(8)
}
const baseD = {
  x1: toX(loanableFundsDemandQ(7.5, 0)),
  y1: toY(7.5),
  x2: toX(loanableFundsDemandQ(2, 0)),
  y2: toY(2)
}

const shiftedS = computed(() => ({
  x1: toX(loanableFundsSupplyQ(1, shifts.value.supplyShift)),
  y1: toY(1),
  x2: toX(loanableFundsSupplyQ(8, shifts.value.supplyShift)),
  y2: toY(8)
}))

const shiftedD = computed(() => ({
  x1: toX(loanableFundsDemandQ(7.5, shifts.value.demandShift)),
  y1: toY(7.5),
  x2: toX(loanableFundsDemandQ(2, shifts.value.demandShift)),
  y2: toY(2)
}))

const policyStory = computed(() => {
  switch (activePolicy.value) {
    case 'saving':
      return {
        step1: '稅制改革（如擴大免稅退休帳戶）提高儲蓄的稅後報酬，直接影響「可貸資金供給線」。',
        step2: '在任何利率水準下，家戶願意存更多錢，供給線由 S₁ 向右移動至 S₂。',
        step3: `均衡實質利率由 5% 下降至 ${eq.value.equilibriumRatePct}%，較低的借貸成本刺激企業與家庭增加投資，均衡資金量由 $1,200B 上升至 $${eq.value.equilibriumQuantity}B。`,
        debate: '經濟學界普遍認同提高儲蓄能促進投資與成長，但也有學者質疑儲蓄減稅的實際彈性有限，且主要受益者偏向高所得族群，可能涉及公平性爭議。'
      }
    case 'investment':
      return {
        step1: '政府提供「投資租稅抵減（Investment Tax Credit）」，獎勵蓋新廠房或買新設備的企業，直接影響「可貸資金需求線」。',
        step2: '在任何利率水準下，企業投資意願提高，需求線由 D₁ 向右移動至 D₂。',
        step3: `均衡實質利率由 5% 上升至 ${eq.value.equilibriumRatePct}%，較高的利率沿著供給線誘發家戶增加儲蓄，均衡資金量由 $1,200B 上升至 $${eq.value.equilibriumQuantity}B。`,
        debate: '注意：投資誘因使「均衡利率上升」，但同時也推高了儲蓄與投資總量，這與儲蓄誘因「壓低利率、提高投資」的路徑不同。'
      }
    case 'deficit':
      return {
        step1: '政府支出超過稅收產生預算赤字（公共儲蓄轉為負值），減少了整體國民儲蓄，因此影響「可貸資金供給線」。',
        step2: '政府在債市舉債吸走部分民間儲蓄，可用於民間投資的供給線由 S₁ 向左移動至 S₂。',
        step3: `均衡實質利率由 5% 攀升至 ${eq.value.equilibriumRatePct}%，高利率抑制了房貸與企業擴廠，投資量由 $1,200B 萎縮至 $${eq.value.equilibriumQuantity}B——這減少的 $${eq.value.crowdingOutAmount}B 就是「排擠效果（Crowding Out）」。`,
        debate: '即使是「減稅」造成的赤字也會產生相同效果：減稅使公共儲蓄下降，而家戶通常會把減稅省下的錢拿去多消費一部分，因此民間儲蓄增加幅度小於公共儲蓄減少幅度，國民儲蓄總額仍下降。'
      }
    case 'surplus':
      return {
        step1: '政府稅收大於支出產生預算盈餘（公共儲蓄為正），並用來償還部分國債，直接增加「可貸資金供給線」。',
        step2: '整體國民儲蓄提高，供給線由 S₁ 向右移動至 S₂。',
        step3: `均衡實質利率由 5% 下降至 ${eq.value.equilibriumRatePct}%，低利率帶動更多民間資本累積，均衡投資量由 $1,200B 成長至 $${eq.value.equilibriumQuantity}B。`,
        debate: '預算盈餘透過降低實質利率、刺激民間投資，有助於提升長期生產力與經濟成長率。'
      }
  }
})

function resetAll() {
  activePolicy.value = 'saving'
  policyStrength.value = 600
  taxRatePct.value = 33
}
</script>

<template>
  <section
    id="sec-policies"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          比較靜態分析 · 政府政策與排擠效果
        </div>
        <h2 class="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          三大政府政策如何牽動利率與投資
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

    <div class="mt-3 rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 政策制定者的三難選擇
      </div>
      長期經濟成長需要源源不絕的資本投資，但政府每一項財政與稅制政策，都會透過可貸資金市場改變實質利率。你可以套用供需分析三步驟——<strong>(1) 判斷哪條線移動、(2) 判斷移動方向、(3) 比較新舊均衡</strong>——親自操作下方三種經典政策，觀察為何「政府擴大舉債」反而可能排擠掉民間投資。
    </div>

    <div class="mt-5">
      <UTabs
        v-model="activePolicy"
        :items="policyTabs"
        color="primary"
        variant="pill"
        @update:model-value="emit('complete')"
      />
    </div>

    <div class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Controls & 3-step diagnosis -->
      <div class="lg:col-span-5 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
            <span>政策衝擊規模（曲線位移量）</span>
            <span class="font-mono text-indigo-700 dark:text-indigo-300 font-bold">${{ policyStrength }}B</span>
          </div>
          <USlider
            v-model="policyStrength"
            :min="150"
            :max="900"
            :step="150"
            color="primary"
            @update:model-value="emit('complete')"
          />

          <div class="grid grid-cols-2 gap-2.5 pt-1">
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
              <div class="text-[11px] text-slate-500 dark:text-stone-400">新均衡實質利率</div>
              <div class="font-mono text-base font-extrabold text-indigo-700 dark:text-indigo-300">
                {{ eq.equilibriumRatePct }}%
                <span class="text-xs font-semibold" :class="eq.rateChangePct > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'">
                  ({{ eq.rateChangePct >= 0 ? '+' : '' }}{{ eq.rateChangePct }}%)
                </span>
              </div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
              <div class="text-[11px] text-slate-500 dark:text-stone-400">新均衡投資量</div>
              <div class="font-mono text-base font-extrabold text-amber-800 dark:text-amber-300">
                ${{ eq.equilibriumQuantity }}B
                <span class="text-xs font-semibold" :class="eq.quantityChange >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'">
                  ({{ eq.quantityChange >= 0 ? '+' : '' }}{{ eq.quantityChange }}B)
                </span>
              </div>
            </div>
          </div>

          <div
            v-if="activePolicy === 'deficit' && eq.crowdingOutAmount > 0"
            class="rounded-lg border border-rose-200 dark:border-rose-800/70 bg-rose-50 dark:bg-rose-950/35 px-3 py-2 text-xs text-rose-800 dark:text-rose-300 font-semibold"
          >
            排擠效果（Crowding Out）：民間投資因高利率減少了 ${{ eq.crowdingOutAmount }}B
          </div>
        </div>

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-2.5 text-xs sm:text-sm">
          <div class="font-bold text-slate-900 dark:text-stone-100">供需分析三步驟診斷</div>
          <div class="space-y-2 text-slate-700 dark:text-stone-300 leading-relaxed">
            <p><UBadge size="xs" color="primary" variant="soft" class="mr-1.5">步驟 1</UBadge>{{ policyStory.step1 }}</p>
            <p><UBadge size="xs" color="secondary" variant="soft" class="mr-1.5">步驟 2</UBadge>{{ policyStory.step2 }}</p>
            <p><UBadge size="xs" color="success" variant="soft" class="mr-1.5">步驟 3</UBadge>{{ policyStory.step3 }}</p>
          </div>
          <UAlert
            class="mt-2"
            color="neutral"
            variant="soft"
            icon="i-lucide-scale"
            title="政策延伸思考"
            :description="policyStory.debate"
          />
        </div>
      </div>

      <!-- Interactive SVG Chart -->
      <div class="lg:col-span-7 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="text-xs font-bold text-slate-700 dark:text-stone-300 mb-2">
            政策衝擊前後的可貸資金市場均衡比較
          </div>
          <svg :viewBox="`0 0 ${svg.w} ${svg.h}`" class="w-full h-auto max-w-full select-none" role="img" aria-label="政府政策影響可貸資金市場圖">
            <!-- Axes -->
            <line :x1="svg.padL" :y1="svg.padT" :x2="svg.padL" :y2="svg.padT + plotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.8" />
            <line :x1="svg.padL" :y1="svg.padT + plotH" :x2="svg.w - svg.padR" :y2="svg.padT + plotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.8" />
            <text :x="svg.padL - 8" :y="svg.padT - 6" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-text)">實質利率</text>
            <text :x="svg.w - svg.padR" :y="svg.h - 8" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-text)">可貸資金量（十億美元）</text>

            <!-- Crowding out highlight band -->
            <rect
              v-if="activePolicy === 'deficit'"
              :x="toX(eq.equilibriumQuantity)"
              :y="svg.padT + plotH - 12"
              :width="Math.max(2, toX(1200) - toX(eq.equilibriumQuantity))"
              height="12"
              fill="#fda4af"
              opacity="0.7"
            />

            <!-- Baseline curves -->
            <line :x1="baseS.x1" :y1="baseS.y1" :x2="baseS.x2" :y2="baseS.y2" stroke="#d97706" stroke-width="2.2" :opacity="shifts.supplyShift !== 0 ? 0.4 : 1" />
            <line :x1="baseD.x1" :y1="baseD.y1" :x2="baseD.x2" :y2="baseD.y2" stroke="#4f46e5" stroke-width="2.2" :opacity="shifts.demandShift !== 0 ? 0.4 : 1" />

            <!-- Shifted Supply Curve -->
            <g v-if="shifts.supplyShift !== 0">
              <line
                :x1="shiftedS.x1"
                :y1="shiftedS.y1"
                :x2="shiftedS.x2"
                :y2="shiftedS.y2"
                :stroke="activePolicy === 'deficit' ? '#e11d48' : '#10b981'"
                stroke-width="3.2"
                stroke-linecap="round"
              />
              <text
                :x="shiftedS.x2 + 5"
                :y="shiftedS.y2 + 4"
                font-size="11"
                font-weight="700"
                :fill="activePolicy === 'deficit' ? '#be123c' : '#047857'"
              >
                S₂
              </text>
            </g>

            <!-- Shifted Demand Curve -->
            <g v-if="shifts.demandShift !== 0">
              <line
                :x1="shiftedD.x1"
                :y1="shiftedD.y1"
                :x2="shiftedD.x2"
                :y2="shiftedD.y2"
                stroke="#0ea5e9"
                stroke-width="3.2"
                stroke-linecap="round"
              />
              <text :x="shiftedD.x2 - 4" :y="shiftedD.y2 - 8" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-sky-text)">
                D₂
              </text>
            </g>

            <!-- Baseline labels -->
            <text :x="baseS.x2 + 5" :y="baseS.y2 + 4" font-size="11" font-weight="600" fill="var(--econ-svg-amber-text)">S₁</text>
            <text :x="baseD.x2 - 4" :y="baseD.y2 - 8" text-anchor="end" font-size="11" font-weight="600" fill="var(--econ-svg-indigo-text)">D₁</text>

            <!-- Old Equilibrium Guides -->
            <line :x1="svg.padL" :y1="toY(5)" :x2="toX(1200)" :y2="toY(5)" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="3 3" stroke-width="1.2" />
            <line :x1="toX(1200)" :y1="toY(5)" :x2="toX(1200)" :y2="svg.padT + plotH" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="3 3" stroke-width="1.2" />
            <circle :cx="toX(1200)" :cy="toY(5)" r="4.5" fill="var(--econ-svg-muted-slate)" />
            <text :x="svg.padL - 8" :y="toY(5) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted-slate)">5%</text>
            <text :x="toX(1200)" :y="svg.padT + plotH + 15" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted-slate)">$1,200</text>

            <!-- New Equilibrium Guides -->
            <line :x1="svg.padL" :y1="toY(eq.equilibriumRatePct)" :x2="toX(eq.equilibriumQuantity)" :y2="toY(eq.equilibriumRatePct)" stroke="var(--econ-svg-axis)" stroke-dasharray="4 3" stroke-width="1.5" />
            <line :x1="toX(eq.equilibriumQuantity)" :y1="toY(eq.equilibriumRatePct)" :x2="toX(eq.equilibriumQuantity)" :y2="svg.padT + plotH" stroke="var(--econ-svg-axis)" stroke-dasharray="4 3" stroke-width="1.5" />
            <circle
              :cx="toX(eq.equilibriumQuantity)"
              :cy="toY(eq.equilibriumRatePct)"
              r="6"
              :fill="activePolicy === 'deficit' ? '#e11d48' : '#10b981'"
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="2"
            />
            <text
              :x="svg.padL - 8"
              :y="toY(eq.equilibriumRatePct) + (eq.equilibriumRatePct > 5 ? -4 : 12)"
              text-anchor="end"
              font-size="11"
              font-weight="700"
              :fill="activePolicy === 'deficit' ? '#be123c' : '#047857'"
            >
              {{ eq.equilibriumRatePct }}%
            </text>
            <text
              :x="toX(eq.equilibriumQuantity)"
              :y="svg.padT + plotH + 29"
              text-anchor="middle"
              font-size="11"
              font-weight="700"
              :fill="activePolicy === 'deficit' ? '#be123c' : '#047857'"
            >
              ${{ eq.equilibriumQuantity }}
            </text>
          </svg>
        </div>

        <!-- Compounding Tax Impact Box (always helpful, highlighted on Saving Incentive) -->
        <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-4 space-y-3">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div class="text-xs font-bold text-amber-900 dark:text-amber-200">
              複利放大鏡：利息稅為何大幅削弱長期儲蓄誘因？
            </div>
            <UBadge color="secondary" variant="soft" size="xs">
              25 歲存 $1,000 買 30 年期 9% 債券
            </UBadge>
          </div>
          <div>
            <div class="flex items-center justify-between text-xs text-slate-700 dark:text-stone-300 mb-1">
              <span>利息所得稅率</span>
              <span class="font-mono font-bold text-rose-700 dark:text-rose-300">{{ taxRatePct }}%（稅後實得年率 {{ compounding.afterTaxRatePct }}%）</span>
            </div>
            <USlider v-model="taxRatePct" :min="0" :max="45" :step="3" color="error" @update:model-value="emit('complete')" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-emerald-200 dark:border-emerald-800/70 p-2.5">
              <div class="text-[11px] text-slate-500 dark:text-stone-400">免稅帳戶（55 歲累積）</div>
              <div class="font-mono text-base font-extrabold text-emerald-700 dark:text-emerald-300">
                ${{ compounding.untaxedFinalValue.toLocaleString() }}
              </div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-rose-200 dark:border-rose-800/70 p-2.5">
              <div class="text-[11px] text-slate-500 dark:text-stone-400">課徵 {{ taxRatePct }}% 利息稅後</div>
              <div class="font-mono text-base font-extrabold text-rose-700 dark:text-rose-300">
                ${{ compounding.taxedFinalValue.toLocaleString() }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
