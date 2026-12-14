<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  calculateFiscalNetEffect,
  calculateTaxVsSpending
} from '~/utils/ch34Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref<string>('crowding')
const tabs = [
  { label: '乘數 vs. 排擠拔河', value: 'crowding', icon: 'i-lucide-scale' },
  { label: '減稅 vs. 政府採購', value: 'tax', icon: 'i-lucide-receipt' }
]

// Tab 1: Crowding out
const deltaG = ref<number>(20)
const mpc = ref<number>(0.75)
const crowdingStrength = ref<number>(0.55)

const fiscalNet = computed(() =>
  calculateFiscalNetEffect(deltaG.value, mpc.value, crowdingStrength.value)
)

// Tab 2: Tax vs Spending
const policyAmount = ref<number>(20)
const taxMpc = ref<number>(0.75)
const tempPermanence = ref<number>(0.3)

const taxCompare = computed(() =>
  calculateTaxVsSpending(policyAmount.value, taxMpc.value, tempPermanence.value)
)

const extraAccordionItems = [
  {
    label: '財政政策也會影響「總合供給（AS）」嗎？',
    content:
      '短期財政政策主要透過總合需求發揮作用，但同時也可能影響總合供給：(1) 調降所得稅率讓勞工每多賺 1 元能留住更多報酬，提高工作與生產誘因（供給面學派甚至主張極端情況下減稅可能增加稅收，但多數經濟學家認為實務上罕見）；(2) 投資抵減（如 1964 年甘迺迪減稅案）或興建道路等基礎建設，能提升企業生產力，在長期使總合供給向右移動。'
  },
  {
    label: '真實世界的財政乘數究竟有多大？（學界論戰）',
    content:
      '2009 年金融危機後，各國推出史上最大規模和平時期財政振興，但學界對乘數估計分歧極大：假設央行維持利率不變的團隊估計政府支出乘數約 1.6、減稅約 1.0；另一派認為公債發行會推升利率與未來稅負預期，估計乘數僅為前者的六分之一。實證研究普遍認為：經濟處於衰退（有閒置產能）、封閉經濟體（較少漏出至進口）、利率貼近零，以及針對低所得或受借貸限制家庭的政策，乘數往往較大。'
  }
]

function onInteract() {
  emit('complete')
}

function resetDefaults() {
  deltaG.value = 20
  mpc.value = 0.75
  crowdingStrength.value = 0.55
  policyAmount.value = 20
  taxMpc.value = 0.75
  tempPermanence.value = 0.3
}

// SVG helpers for Crowding-Out Dual Panel
const grossPx = computed(() => Math.min(110, fiscalNet.value.grossMultiplierShift * 1.1))
const netPx = computed(() => Math.min(110, fiscalNet.value.netAdShift * 1.1))
const rateRisePx = computed(() => Math.min(68, fiscalNet.value.deltaInterestRate * 22))
</script>

<template>
  <section
    id="sec-crowding-out-tax"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="error" variant="subtle" size="sm">互動實驗 · 財政阻力與減稅</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Crowding-Out Effect & Tax Changes</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          排擠效果、減稅乘數與供給面效應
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

    <div class="mt-4 rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 為什麼政府花 200 億，總需求有時反而增加不到 200 億？
      </div>
      政府下訂 200 億美元戰機讓大家所得變高，這聽起來只有好處——但別忘了貨幣市場！
      當大家收入變多、想買更多東西時，對現金的<strong>貨幣需求（MD）</strong>也會跟著增加；如果央行沒有同步印鈔，市場利率就會被推高，
      反而讓想貸款買房或擴廠的民間企業縮手，這就是<strong>排擠效果（Crowding-Out Effect）</strong>。
      此外，若政府改採「減稅」，民眾又會把減稅紅包全花掉，還是存起來？
    </div>

    <div class="mt-5">
      <UTabs
        v-model="activeTab"
        :items="tabs"
        color="primary"
        variant="pill"
        @update:model-value="onInteract"
      />
    </div>

    <!-- Tab 1: Crowding Out -->
    <div v-if="activeTab === 'crowding'" class="mt-5 space-y-4">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label class="text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-200">邊際消費傾向（MPC）</label>
              <UBadge color="primary" variant="solid" size="sm">{{ mpc.toFixed(2) }}</UBadge>
            </div>
            <USlider
              v-model="mpc"
              :min="0.3"
              :max="0.85"
              :step="0.05"
              color="primary"
              @update:model-value="onInteract"
            />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label class="text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-200">排擠強度（投資對利率敏感度）</label>
              <UBadge color="error" variant="solid" size="sm">{{ Math.round(crowdingStrength * 100) }}%</UBadge>
            </div>
            <USlider
              v-model="crowdingStrength"
              :min="0"
              :max="0.95"
              :step="0.05"
              color="error"
              @update:model-value="onInteract"
            />
          </div>
        </div>

        <div class="flex flex-wrap gap-2">
          <UButton size="xs" variant="soft" color="success" @click="crowdingStrength = 0; onInteract()">
            央行配合維持利率不變（零排擠）
          </UButton>
          <UButton size="xs" variant="soft" color="warning" @click="crowdingStrength = 0.55; onInteract()">
            中度排擠（淨增幅仍大於 $20B）
          </UButton>
          <UButton size="xs" variant="soft" color="error" @click="crowdingStrength = 0.95; onInteract()">
            強烈排擠（淨增幅小於 $20B！）
          </UButton>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-stone-200 dark:border-stone-800">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-xs text-stone-500 dark:text-stone-400">政府採購 ΔG</div>
            <div class="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">+${{ fiscalNet.deltaG }}B</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-xs text-stone-500 dark:text-stone-400">純乘數擴張</div>
            <div class="text-sm sm:text-base font-bold text-indigo-700 dark:text-indigo-300">+${{ fiscalNet.grossMultiplierShift }}B</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-xs text-stone-500 dark:text-stone-400">高利率排擠回縮</div>
            <div class="text-sm sm:text-base font-bold text-rose-600 dark:text-rose-400">-${{ fiscalNet.crowdingOutAmount }}B</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-xs text-stone-500 dark:text-stone-400">最終 AD 淨平移</div>
            <div class="text-sm sm:text-base font-bold text-emerald-700 dark:text-emerald-300">
              +${{ fiscalNet.netAdShift }}B ({{ fiscalNet.effectiveMultiplier }}×)
            </div>
          </div>
        </div>
      </div>

      <!-- Dual Panel SVG: Money Market + AD Tug-of-War -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- Left: Money Market -->
        <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="text-xs font-bold text-stone-800 dark:text-stone-200 mb-2">（左圖）所得上升推升貨幣需求與利率</div>
          <svg viewBox="0 0 320 220" class="w-full h-auto max-w-full select-none" role="img" aria-label="財政擴張推升利率圖">
            <line x1="46" y1="18" x2="46" y2="186" stroke="var(--econ-svg-axis)" stroke-width="2" />
            <line x1="46" y1="186" x2="298" y2="186" stroke="var(--econ-svg-axis)" stroke-width="2" />
            <text x="42" y="13" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-text)">利率 r</text>
            <text x="298" y="210" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-text)">貨幣量</text>

            <!-- Fixed MS -->
            <line x1="168" y1="26" x2="168" y2="186" stroke="#d97706" stroke-width="2.8" />
            <text x="174" y="36" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">MS 固定</text>

            <!-- MD1 -->
            <line x1="88" y1="74" x2="248" y2="174" stroke="#4f46e5" stroke-width="2.2" stroke-dasharray="4 3" />
            <text x="252" y="176" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">MD1</text>

            <!-- MD2 shifted up by rateRisePx -->
            <line
              x1="88"
              :y1="74 - rateRisePx"
              x2="248"
              :y2="174 - rateRisePx"
              stroke="#e11d48"
              stroke-width="3"
            />
            <text x="252" :y="176 - rateRisePx" font-size="11" font-weight="700" fill="var(--econ-svg-rose-text)">MD2</text>

            <!-- r1 & r2 -->
            <line x1="46" y1="124" x2="168" y2="124" stroke="var(--econ-svg-muted)" stroke-dasharray="3 3" />
            <circle cx="168" cy="124" r="4.5" fill="var(--econ-svg-muted)" />
            <text x="40" y="128" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">r1</text>

            <g v-if="rateRisePx > 1">
              <line x1="46" :y1="124 - rateRisePx" x2="168" :y2="124 - rateRisePx" stroke="#e11d48" stroke-dasharray="3 3" />
              <circle cx="168" :cy="124 - rateRisePx" r="5.5" fill="#e11d48" stroke="var(--econ-svg-point-stroke)" stroke-width="1.8" />
              <text x="40" :y="128 - rateRisePx" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-rose-text)">r2</text>
            </g>
          </svg>
        </div>

        <!-- Right: AD Tug-of-War -->
        <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="text-xs font-bold text-stone-800 dark:text-stone-200 mb-2">（右圖）AD 先右移至 AD2，再因排擠回縮至 AD3</div>
          <svg viewBox="0 0 320 220" class="w-full h-auto max-w-full select-none" role="img" aria-label="排擠效果使總合需求回縮圖">
            <line x1="46" y1="18" x2="46" y2="186" stroke="var(--econ-svg-axis)" stroke-width="2" />
            <line x1="46" y1="186" x2="298" y2="186" stroke="var(--econ-svg-axis)" stroke-width="2" />
            <text x="42" y="13" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-text)">物價 P</text>
            <text x="298" y="210" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-text)">產出量 Y</text>

            <!-- AD1 -->
            <line x1="80" y1="36" x2="170" y2="170" stroke="#4f46e5" stroke-width="2.5" />
            <text x="170" y="182" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">AD1</text>

            <!-- AD2 (gross) -->
            <line
              :x1="80 + grossPx"
              y1="36"
              :x2="170 + grossPx"
              y2="170"
              stroke="var(--econ-svg-muted-slate)"
              stroke-width="2"
              stroke-dasharray="5 4"
            />
            <text :x="170 + grossPx" y="182" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-muted-slate)">AD2</text>

            <!-- AD3 (net) -->
            <line
              :x1="80 + netPx"
              y1="36"
              :x2="170 + netPx"
              y2="170"
              stroke="#059669"
              stroke-width="3"
            />
            <text :x="170 + netPx" y="182" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-emerald-text)">AD3</text>

            <!-- Pullback indicator -->
            <line
              v-if="grossPx - netPx > 4"
              :x1="125 + grossPx"
              y1="103"
              :x2="125 + netPx"
              y2="103"
              stroke="#e11d48"
              stroke-width="2.5"
            />
            <text
              v-if="grossPx - netPx > 14"
              :x="125 + (grossPx + netPx) / 2"
              y="95"
              text-anchor="middle"
              font-size="11"
              font-weight="700"
              fill="var(--econ-svg-rose-text)"
            >
              排擠回縮
            </text>
          </svg>
        </div>
      </div>

      <UAlert
        :color="fiscalNet.netExceedsInitial ? 'success' : 'warning'"
        variant="soft"
        :icon="fiscalNet.netExceedsInitial ? 'i-lucide-trending-up' : 'i-lucide-alert-circle'"
        :title="fiscalNet.netExceedsInitial
          ? `乘數效果勝出：最終淨增 +$${fiscalNet.netAdShift}B（大於初始 $${fiscalNet.deltaG}B）`
          : `排擠效果強大：最終淨增僅 +$${fiscalNet.netAdShift}B（小於初始 $${fiscalNet.deltaG}B）`"
        :description="`當政府採購增加 $${fiscalNet.deltaG}B，純乘數原可帶來 +$${fiscalNet.grossMultiplierShift}B 擴張；但在排擠強度 ${Math.round(crowdingStrength * 100)}% 下，利率上升約 +${fiscalNet.deltaInterestRate}% 抵銷了 $${fiscalNet.crowdingOutAmount}B 民間投資，最終有效乘數為 ${fiscalNet.effectiveMultiplier} 倍。`"
      />
    </div>

    <!-- Tab 2: Tax Cuts vs Government Purchases -->
    <div v-else class="mt-5 space-y-4">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label class="text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-200">財政規模（減稅或政府採購）</label>
              <UBadge color="primary" variant="solid" size="sm">${{ policyAmount }}B</UBadge>
            </div>
            <USlider
              v-model="policyAmount"
              :min="10"
              :max="50"
              :step="5"
              color="primary"
              @update:model-value="onInteract"
            />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label class="text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-200">邊際消費傾向（MPC）</label>
              <UBadge color="secondary" variant="solid" size="sm">{{ taxMpc.toFixed(2) }}</UBadge>
            </div>
            <USlider
              v-model="taxMpc"
              :min="0.4"
              :max="0.85"
              :step="0.05"
              color="secondary"
              @update:model-value="onInteract"
            />
          </div>
        </div>
      </div>

      <div class="w-full overflow-x-auto">
        <table class="w-full text-left text-xs sm:text-sm border-collapse">
          <thead>
            <tr class="border-b border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-stone-600 dark:text-stone-400">
              <th class="py-2.5 px-3 font-semibold">財政工具（無排擠基準）</th>
              <th class="py-2.5 px-3 font-semibold">第一輪直接需求</th>
              <th class="py-2.5 px-3 font-semibold">總合需求總增幅</th>
              <th class="py-2.5 px-3 font-semibold">關鍵原因</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-100 dark:divide-stone-800">
            <tr>
              <td class="py-2.5 px-3 font-bold text-indigo-800 dark:text-indigo-300">政府採購 +${{ policyAmount }}B</td>
              <td class="py-2.5 px-3 font-mono">+${{ taxCompare.spendingInitial }}B</td>
              <td class="py-2.5 px-3 font-mono font-bold text-emerald-700 dark:text-emerald-300">+${{ taxCompare.spendingTotal }}B</td>
              <td class="py-2.5 px-3 text-stone-600 dark:text-stone-400">每一元都直接進入市場採購，沒有第一輪儲蓄流失。</td>
            </tr>
            <tr>
              <td class="py-2.5 px-3 font-bold text-amber-800 dark:text-amber-300">永久性減稅 ${{ policyAmount }}B</td>
              <td class="py-2.5 px-3 font-mono">+${{ taxCompare.permanentTaxInitial }}B</td>
              <td class="py-2.5 px-3 font-mono font-bold text-amber-700 dark:text-amber-300">+${{ taxCompare.permanentTaxTotal }}B</td>
              <td class="py-2.5 px-3 text-stone-600 dark:text-stone-400">家庭會把 (1 − MPC) 存起來，僅把 MPC 比例用於消費。</td>
            </tr>
            <tr>
              <td class="py-2.5 px-3 font-bold text-stone-700 dark:text-stone-300">暫時性減稅 ${{ policyAmount }}B</td>
              <td class="py-2.5 px-3 font-mono">+${{ taxCompare.temporaryTaxInitial }}B</td>
              <td class="py-2.5 px-3 font-mono font-bold text-stone-700 dark:text-stone-300">+${{ taxCompare.temporaryTaxTotal }}B</td>
              <td class="py-2.5 px-3 text-stone-600 dark:text-stone-400">家庭知道優惠不久就會結束，因此只會多花一小部分。</td>
            </tr>
            <tr class="bg-emerald-50/40 dark:bg-emerald-950/30">
              <td class="py-2.5 px-3 font-bold text-emerald-900 dark:text-emerald-200">平衡預算擴張（採購與加稅各 ${{ policyAmount }}B）</td>
              <td class="py-2.5 px-3 font-mono">+${{ (taxCompare.spendingInitial - taxCompare.permanentTaxInitial).toFixed(1) }}B</td>
              <td class="py-2.5 px-3 font-mono font-bold text-emerald-700 dark:text-emerald-300">+${{ taxCompare.balancedBudgetNet }}B</td>
              <td class="py-2.5 px-3 text-stone-700 dark:text-stone-300">赤字不變，但採購乘數大於減稅乘數，淨增剛好等於 1 倍！</td>
            </tr>
          </tbody>
        </table>
      </div>

      <UAlert
        color="secondary"
        variant="soft"
        icon="i-lucide-history"
        title="經典實例：1992 年「暫時性預扣稅調降」為何效果微弱？"
        description="1992 年美國政府在衰退期間調降薪資所得稅的「預扣額」，卻沒有調降法定稅率。民眾很快發現當年少扣的每一塊錢，隔年報稅季都得補繳回去——這只是一筆短期免息貸款，而非真正的永久所得增加，因此對民間消費的拉動極為有限。"
      />
    </div>

    <!-- Accordion: Supply-Side & Empirical Multiplier Debate -->
    <div class="mt-5 pt-4 border-t border-stone-200 dark:border-stone-800">
      <UAccordion :items="extraAccordionItems" />
    </div>
  </section>
</template>
