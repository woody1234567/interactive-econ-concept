<script setup lang="ts">
import {
  HAPPY_VALLEY_FIRMS,
  RIVER_MILLS_FIRMS,
  computePermitTrading,
  computePollutionRightsMarket
} from '~/utils/ch10Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Part 1: Firm Abatement Sandbox (Command-and-Control vs. Market-Based)
const scenarioKey = ref<'happy-valley' | 'river-mills'>('happy-valley')
const targetCap = ref(120)

const scenarioTabs = [
  { label: '快樂谷三廠（A / B / C）', value: 'happy-valley', icon: 'i-lucide-factory' },
  { label: '河岸雙廠（造紙廠 vs. 煉鋼廠）', value: 'river-mills', icon: 'i-lucide-waves' }
]

watch(scenarioKey, (key) => {
  targetCap.value = key === 'happy-valley' ? 120 : 600
  emit('complete')
})

const currentFirms = computed(() =>
  scenarioKey.value === 'happy-valley' ? HAPPY_VALLEY_FIRMS : RIVER_MILLS_FIRMS
)

const capSliderConfig = computed(() =>
  scenarioKey.value === 'happy-valley'
    ? { min: 40, max: 200, step: 10, unit: '單位', costUnit: '$' }
    : { min: 200, max: 1000, step: 50, unit: '噸', costUnit: '$ 千' }
)

const tradingResult = computed(() =>
  computePermitTrading(currentFirms.value, targetCap.value)
)

// Part 2: Equivalence of Corrective Taxes & Pollution Permits + Tech Shift
const taxRate = ref(40)
const permitCap = ref(600)
const techBreakthrough = ref(false)

const rightsMarket = computed(() =>
  computePollutionRightsMarket({
    demandIntercept: 100,
    demandSlope: 0.1,
    taxRate: taxRate.value,
    permitCap: permitCap.value,
    techShift: techBreakthrough.value ? 20 : 0
  })
)

function syncTaxAndPermit() {
  // Align permit cap to match current tax quantity under baseline demand
  permitCap.value = Math.max(100, Math.min(900, Math.round(rightsMarket.value.taxQuantity / 50) * 50))
  emit('complete')
}

function resetPolicyLab() {
  scenarioKey.value = 'happy-valley'
  targetCap.value = 120
  taxRate.value = 40
  permitCap.value = 600
  techBreakthrough.value = false
}

// SVG helpers for dual panels (viewBox 0 0 260 210)
const pPad = { left: 38, right: 16, top: 20, bottom: 34 }
const pW = 260 - pPad.left - pPad.right
const pH = 210 - pPad.top - pPad.bottom
const toPX = (q: number) => pPad.left + (Math.max(0, Math.min(1000, q)) / 1000) * pW
const toPY = (p: number) => pPad.top + pH - (Math.max(0, Math.min(100, p)) / 100) * pH

// Part 3: Real-world policy debates
const debateTab = ref('gas-tax')
const debateTabs = [
  { label: '汽油重稅三大外部性', value: 'gas-tax', icon: 'i-lucide-fuel' },
  { label: '碳稅置換（Carbon Tax Swap）', value: 'carbon-swap', icon: 'i-lucide-leaf' },
  { label: '「付費污染」道德爭議', value: 'objections', icon: 'i-lucide-message-square-warning' }
]
</script>

<template>
  <section
    id="sec-public-policy"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 space-y-6"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="secondary" variant="subtle" size="sm">公共政策 · 環保經濟學</UBadge>
          <UBadge color="success" variant="soft" size="sm">
            市場化省下 {{ tradingResult.savingsPercent }}% 減排成本
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          公共政策大對決：齊頭管制 vs. 矯正稅 vs. 可交易污染許可證
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetPolicyLab"
      >
        重設預設值
      </UButton>
    </div>

    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 環保署的減排難題
      </div>
      假設河谷裡有多家工廠正在排放廢水，環保署決定將總排污量大幅削減。
      官員手上共有三套方案：第一，<strong>命令與控制（Command-and-Control）</strong>，直接下令每家工廠拿到相同上限、不准交易；
      第二，開徵<strong>矯正稅／庇古稅（Corrective / Pigovian Tax）</strong>，對每單位污染收費；
      第三，發行<strong>可交易污染許可證（Tradable Pollution Permits）</strong>，讓減排成本低的廠商把用不到的額度賣給減排昂貴的廠商。哪一種最省錢又最環保？
    </div>

    <!-- PART 1: Firm Abatement Sandbox -->
    <div class="space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200 flex items-center gap-2">
          <UIcon name="i-lucide-arrow-left-right" class="size-4 text-amber-600 dark:text-amber-400" />
          實驗一：工廠減排成本與許可證交易沙盒
        </h3>
        <UTabs
          v-model="scenarioKey"
          :items="scenarioTabs"
          color="secondary"
          variant="pill"
          size="xs"
          :content="false"
        />
      </div>

      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <span class="font-semibold text-slate-800 dark:text-stone-200">
            政府設定的總污染上限（Target Pollution Cap）
          </span>
          <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">
            {{ tradingResult.targetTotalPollution }} {{ capSliderConfig.unit }}
            （需減排 {{ tradingResult.requiredTotalAbatement }} {{ capSliderConfig.unit }}）
          </span>
        </div>
        <USlider
          v-model="targetCap"
          :min="capSliderConfig.min"
          :max="capSliderConfig.max"
          :step="capSliderConfig.step"
          color="primary"
          @update:model-value="emit('complete')"
        />

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div class="rounded-lg border border-rose-200 dark:border-rose-800/70 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">齊頭管制（不可交易）總成本</div>
            <div class="text-lg font-bold font-mono text-rose-700 dark:text-rose-300">
              {{ capSliderConfig.costUnit }}{{ tradingResult.totalNoTradeCost.toLocaleString() }}
            </div>
          </div>
          <div class="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">許可證交易／矯正稅總成本</div>
            <div class="text-lg font-bold font-mono text-emerald-700 dark:text-emerald-300">
              {{ capSliderConfig.costUnit }}{{ tradingResult.totalMarketCost.toLocaleString() }}
            </div>
          </div>
          <div class="rounded-lg border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/60 dark:bg-indigo-950/40 p-3">
            <div class="text-xs text-indigo-800 dark:text-indigo-300">社會節省的減排成本</div>
            <div class="text-lg font-bold font-mono text-indigo-700 dark:text-indigo-300">
              {{ capSliderConfig.costUnit }}{{ tradingResult.costSavings.toLocaleString() }}
              <span class="text-xs font-normal">(-{{ tradingResult.savingsPercent }}%)</span>
            </div>
          </div>
        </div>
      </div>

      <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
        <table class="w-full text-xs sm:text-sm text-left border-collapse">
          <thead class="bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300">
            <tr>
              <th class="px-3 py-2.5 font-semibold whitespace-nowrap">工廠</th>
              <th class="px-3 py-2.5 font-semibold whitespace-nowrap">原始排污</th>
              <th class="px-3 py-2.5 font-semibold whitespace-nowrap">每單位減排成本</th>
              <th class="px-3 py-2.5 font-semibold whitespace-nowrap">初始配額</th>
              <th class="px-3 py-2.5 font-semibold whitespace-nowrap">齊頭管制成本</th>
              <th class="px-3 py-2.5 font-semibold whitespace-nowrap">交易後減排 / 排污</th>
              <th class="px-3 py-2.5 font-semibold whitespace-nowrap">許可證買賣</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-200 dark:divide-stone-800 bg-white dark:bg-stone-900">
            <tr v-for="firm in tradingResult.firms" :key="firm.id">
              <td class="px-3 py-2.5 font-bold text-slate-900 dark:text-stone-100 whitespace-nowrap">{{ firm.name }}</td>
              <td class="px-3 py-2.5 font-mono text-slate-700 dark:text-stone-300 whitespace-nowrap">{{ firm.initialPollution }}</td>
              <td class="px-3 py-2.5 font-mono font-semibold text-amber-700 dark:text-amber-300 whitespace-nowrap">
                {{ capSliderConfig.costUnit }}{{ firm.abatementCostPerUnit }}
              </td>
              <td class="px-3 py-2.5 font-mono text-slate-600 dark:text-stone-400 whitespace-nowrap">{{ firm.initialPermits }}</td>
              <td class="px-3 py-2.5 font-mono text-rose-700 dark:text-rose-300 whitespace-nowrap">
                {{ capSliderConfig.costUnit }}{{ firm.noTradeCost.toLocaleString() }}
              </td>
              <td class="px-3 py-2.5 font-mono text-slate-700 dark:text-stone-300 whitespace-nowrap">
                減 {{ firm.marketAbatement }} / 排 {{ firm.marketEmissions }}
              </td>
              <td class="px-3 py-2.5 whitespace-nowrap">
                <UBadge
                  v-if="firm.permitsTraded < -0.01"
                  color="success"
                  variant="subtle"
                  size="xs"
                >
                  賣出 {{ Math.abs(firm.permitsTraded) }} 張
                </UBadge>
                <UBadge
                  v-else-if="firm.permitsTraded > 0.01"
                  color="warning"
                  variant="subtle"
                  size="xs"
                >
                  買入 {{ firm.permitsTraded }} 張
                </UBadge>
                <UBadge v-else color="neutral" variant="soft" size="xs">
                  自用不交易
                </UBadge>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 leading-relaxed">
        <strong>核心洞見：</strong>只要允許自由交易，不論政府一開始怎麼分配許可證，減排成本最低的工廠都會多減排並把許可證賣給減排昂貴的工廠，最後必然以<strong>最低的社會總成本</strong>達成同樣的環保目標！且矯正稅與許可證還能持續鼓勵企業研發更乾淨的技術以省下稅金或賣出許可證。
      </p>
    </div>

    <!-- PART 2: Equivalence of Corrective Taxes and Pollution Permits -->
    <div class="pt-4 border-t border-stone-200 dark:border-stone-800 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200 flex items-center gap-2">
            <UIcon name="i-lucide-columns-2" class="size-4 text-indigo-600 dark:text-indigo-400" />
            實驗二：矯正稅與污染許可證的等價性（及技術突破時的差異）
          </h3>
          <p class="text-xs text-slate-500 dark:text-stone-400 mt-0.5">
            左圖以稅「定價求量」（水平供給），右圖以許可證「定量求價」（垂直供給）。
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <UButton
            size="xs"
            :color="techBreakthrough ? 'success' : 'neutral'"
            :variant="techBreakthrough ? 'solid' : 'outline'"
            icon="i-lucide-zap"
            @click="techBreakthrough = !techBreakthrough; emit('complete')"
          >
            {{ techBreakthrough ? '已套用：減污技術突破（需求左移）' : '模擬：減污技術突破' }}
          </UButton>
          <UButton
            size="xs"
            color="primary"
            variant="soft"
            @click="syncTaxAndPermit"
          >
            對齊兩政策結果
          </UButton>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- Panel (a) Corrective Tax -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 space-y-3 min-w-0">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs sm:text-sm font-bold text-rose-800 dark:text-rose-300">(a) 矯正稅（設定污染價格）</span>
            <span class="text-xs font-mono font-bold text-rose-700 dark:text-rose-300">
              P = ${{ rightsMarket.taxPrice }} ｜ Q = {{ rightsMarket.taxQuantity }}
            </span>
          </div>
          <div class="space-y-1">
            <div class="flex items-center justify-between text-xs text-slate-600 dark:text-stone-400">
              <span>矯正稅率（每單位污染）</span>
              <span class="font-mono font-semibold">${{ taxRate }}</span>
            </div>
            <USlider
              v-model="taxRate"
              :min="10"
              :max="80"
              :step="5"
              color="error"
              @update:model-value="emit('complete')"
            />
          </div>
          <svg viewBox="0 0 260 210" class="w-full h-auto max-w-full select-none">
            <line :x1="pPad.left" :y1="pPad.top" :x2="pPad.left" :y2="pPad.top + pH" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line :x1="pPad.left" :y1="pPad.top + pH" :x2="pPad.left + pW" :y2="pPad.top + pH" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <text :x="pPad.left - 4" :y="pPad.top - 6" font-size="11" fill="var(--econ-svg-text)">污染價格</text>
            <text :x="pPad.left + pW" :y="pPad.top + pH + 26" text-anchor="end" font-size="11" fill="var(--econ-svg-text)">污染量</text>

            <!-- Original Demand (dashed if tech shifted) -->
            <line
              :x1="toPX(0)" :y1="toPY(100)" :x2="toPX(1000)" :y2="toPY(0)"
              stroke="#4f46e5" :stroke-width="techBreakthrough ? 1.5 : 2.5"
              :stroke-dasharray="techBreakthrough ? '4,3' : undefined"
              :opacity="techBreakthrough ? 0.45 : 1"
            />
            <!-- Shifted Demand -->
            <line
              v-if="techBreakthrough"
              :x1="toPX(0)" :y1="toPY(80)" :x2="toPX(800)" :y2="toPY(0)"
              stroke="#059669" stroke-width="2.5"
            />

            <!-- Horizontal Corrective Tax Line -->
            <line
              :x1="pPad.left" :y1="toPY(taxRate)" :x2="pPad.left + pW" :y2="toPY(taxRate)"
              stroke="#e11d48" stroke-width="2.5"
            />
            <text :x="pPad.left + pW - 2" :y="toPY(taxRate) - 5" text-anchor="end" font-size="11" font-weight="600" fill="#e11d48">
              矯正稅 = ${{ taxRate }}
            </text>

            <!-- Resulting Quantity Guide -->
            <line
              :x1="toPX(rightsMarket.taxQuantity)" :y1="toPY(taxRate)"
              :x2="toPX(rightsMarket.taxQuantity)" :y2="pPad.top + pH"
              stroke="var(--econ-svg-axis)" stroke-width="1.2" stroke-dasharray="3,3"
            />
            <circle :cx="toPX(rightsMarket.taxQuantity)" :cy="toPY(taxRate)" r="4.5" fill="#e11d48" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            <text :x="toPX(rightsMarket.taxQuantity)" :y="pPad.top + pH + 13" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-text)">
              Q={{ rightsMarket.taxQuantity }}
            </text>
          </svg>
        </div>

        <!-- Panel (b) Tradable Permits -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 space-y-3 min-w-0">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs sm:text-sm font-bold text-amber-800 dark:text-amber-300">(b) 污染許可證（設定污染總量）</span>
            <span class="text-xs font-mono font-bold text-amber-700 dark:text-amber-300">
              Q = {{ rightsMarket.permitQuantity }} ｜ P = ${{ rightsMarket.permitPrice }}
            </span>
          </div>
          <div class="space-y-1">
            <div class="flex items-center justify-between text-xs text-slate-600 dark:text-stone-400">
              <span>許可證發行總量（上限）</span>
              <span class="font-mono font-semibold">{{ permitCap }} 單位</span>
            </div>
            <USlider
              v-model="permitCap"
              :min="100"
              :max="900"
              :step="50"
              color="secondary"
              @update:model-value="emit('complete')"
            />
          </div>
          <svg viewBox="0 0 260 210" class="w-full h-auto max-w-full select-none">
            <line :x1="pPad.left" :y1="pPad.top" :x2="pPad.left" :y2="pPad.top + pH" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line :x1="pPad.left" :y1="pPad.top + pH" :x2="pPad.left + pW" :y2="pPad.top + pH" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <text :x="pPad.left - 4" :y="pPad.top - 6" font-size="11" fill="var(--econ-svg-text)">污染價格</text>
            <text :x="pPad.left + pW" :y="pPad.top + pH + 26" text-anchor="end" font-size="11" fill="var(--econ-svg-text)">污染量</text>

            <!-- Original Demand -->
            <line
              :x1="toPX(0)" :y1="toPY(100)" :x2="toPX(1000)" :y2="toPY(0)"
              stroke="#4f46e5" :stroke-width="techBreakthrough ? 1.5 : 2.5"
              :stroke-dasharray="techBreakthrough ? '4,3' : undefined"
              :opacity="techBreakthrough ? 0.45 : 1"
            />
            <!-- Shifted Demand -->
            <line
              v-if="techBreakthrough"
              :x1="toPX(0)" :y1="toPY(80)" :x2="toPX(800)" :y2="toPY(0)"
              stroke="#059669" stroke-width="2.5"
            />

            <!-- Vertical Permit Supply Line -->
            <line
              :x1="toPX(permitCap)" :y1="pPad.top" :x2="toPX(permitCap)" :y2="pPad.top + pH"
              stroke="#d97706" stroke-width="2.5"
            />
            <text :x="toPX(permitCap)" :y="pPad.top + 12" text-anchor="middle" font-size="11" font-weight="600" fill="var(--econ-svg-amber-text)">
              許可證供給
            </text>

            <!-- Resulting Price Guide -->
            <line
              :x1="pPad.left" :y1="toPY(rightsMarket.permitPrice)"
              :x2="toPX(rightsMarket.permitQuantity)" :y2="toPY(rightsMarket.permitPrice)"
              stroke="var(--econ-svg-axis)" stroke-width="1.2" stroke-dasharray="3,3"
            />
            <circle :cx="toPX(rightsMarket.permitQuantity)" :cy="toPY(rightsMarket.permitPrice)" r="4.5" fill="#d97706" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            <text :x="pPad.left - 4" :y="toPY(rightsMarket.permitPrice) + 4" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">
              ${{ rightsMarket.permitPrice }}
            </text>
          </svg>
        </div>
      </div>

      <UAlert
        v-if="techBreakthrough"
        color="success"
        variant="soft"
        icon="i-lucide-zap"
        title="觀察技術突破帶來的分歧！"
        :description="`當環保技術進步使污染權需求左移時：矯正稅維持價格 $${rightsMarket.taxPrice} 不變，直接讓污染量從較高水準降到 ${rightsMarket.taxQuantity}；許可證制度則把污染量固定在上限 ${rightsMarket.permitQuantity}，但市場上的許可證價格會下降至 $${rightsMarket.permitPrice}。若政府不知道精準的需求曲線但想嚴控排放上限，拍賣許可證就非常有優勢（例如美國 1990 年二氧化硫 SO₂ 排放交易制度）。`"
      />
    </div>

    <!-- PART 3: Real-world Policy Spotlights -->
    <div class="pt-4 border-t border-stone-200 dark:border-stone-800 space-y-3">
      <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200 flex items-center gap-2">
        <UIcon name="i-lucide-globe" class="size-4 text-emerald-600 dark:text-emerald-400" />
        真實世界政策焦點
      </h3>
      <UTabs
        v-model="debateTab"
        :items="debateTabs"
        color="primary"
        variant="pill"
        size="xs"
        :content="false"
      />

      <div v-if="debateTab === 'gas-tax'" class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
        <p class="font-bold text-slate-900 dark:text-stone-100">為什麼各國普遍對汽油課徵重稅？</p>
        <p>
          不同於一般會造成無謂損失的所得稅或消費稅，汽油稅是一種<strong>既能籌措財源、又能提高社會效率</strong>的矯正稅，一口氣對應開車帶來的三大負向外部性：
        </p>
        <ul class="list-disc pl-5 space-y-1">
          <li><strong>交通壅塞（Congestion）</strong>：鼓勵民眾改搭大眾運輸、共乘或住得離工作地點更近。</li>
          <li><strong>交通事故風險（Accidents）</strong>：大型休旅車（SUV）雖然保護車主自己，但統計顯示一般轎車若遭 SUV 撞擊，死亡機率高出 5 倍；高油稅讓高油耗重型車主間接為外部風險付費。</li>
          <li><strong>空氣污染與氣候變遷（Pollution）</strong>：減少化石燃料燃燒所排放的霧霾與溫室氣體。</li>
        </ul>
        <p class="text-xs text-slate-500 dark:text-stone-400">
          經濟研究估計美國汽油的最適矯正稅率約為每加侖 $2.70（經通膨調整），遠高於實際稅率約 $0.50；但因為政治上不受選民歡迎，提高油稅往往難以推動。
        </p>
      </div>

      <div v-else-if="debateTab === 'carbon-swap'" class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
        <p class="font-bold text-emerald-950 dark:text-emerald-100">加拿大卑詩省的「稅收中立碳稅置換（Revenue-Neutral Carbon Tax Swap）」</p>
        <p>
          面對全球暖化，許多橫跨左右派的經濟學家都支持「碳稅置換」：對每公噸二氧化碳排放課稅（如卑詩省從 $25 調升至 $30），但<strong>把全部稅收用來調降所得稅與企業稅</strong>，並提供低收入與偏鄉家庭退稅補貼。
        </p>
        <p>
          這種做法把稅基從「好東西（工作、投資、創業）」轉移到「壞東西（碳排放）」，既降低了既有稅制的經濟扭曲，也讓溫室氣體排放量在人口與 GDP 持續成長的同時下降了 4.5%。
        </p>
      </div>

      <div v-else class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-4 space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
        <p class="font-bold text-amber-950 dark:text-amber-100">「不能讓任何人付費買污染權！」——道德反對 vs. 經濟學回應</p>
        <p>
          部分環保人士主張潔淨的空氣與水源是基本人權，不該被貼上價格標籤。但經濟學家提醒，我們必須正視<strong>取捨（Trade-offs）</strong>：徹底消滅所有污染在現實上不可能（就連馬車都會產生污染），硬要歸零將摧毀現代醫療、糧食與生活水準。
        </p>
        <p>
          更重要的是，<strong>乾淨的環境是一種正常財（Normal Good），且服從需求法則</strong>：透過矯正稅與許可證大幅「降低保護環境的成本」，社會反而更有能力負擔更高標準的環保目標！
        </p>
      </div>
    </div>
  </section>
</template>
