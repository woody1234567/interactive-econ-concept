<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  simulateFiscalStimulus,
  BENCHMARK_SPENDING_MULTIPLIER,
  BENCHMARK_TAX_CUT_MULTIPLIER,
  HISTORICAL_DOWNTURNS
} from '~/utils/ch36Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const budgetBillions = ref<number>(800)
const spendingSharePct = ref<number>(65)
const mpc = ref<number>(0.62)
const futureTaxDiscount = ref<number>(0.15)
const supplySideBoost = ref<number>(0.3)
const activeFocusTab = ref<string>('shovel')

const focusTabs = [
  { label: '立即可動工工程', value: 'shovel', icon: 'i-lucide-hammer' },
  { label: '補助地方政府', value: 'local', icon: 'i-lucide-building-2' },
  { label: '失業救濟給付', value: 'ui', icon: 'i-lucide-shield-check' },
  { label: '反方警示：低效工程', value: 'bridges', icon: 'i-lucide-alert-triangle' }
]

const result = computed(() =>
  simulateFiscalStimulus({
    budgetBillions: budgetBillions.value,
    spendingSharePct: spendingSharePct.value,
    mpc: mpc.value,
    futureTaxDiscount: futureTaxDiscount.value,
    supplySideBoost: supplySideBoost.value
  })
)

function applyPreset(preset: 'spending' | 'balanced' | 'tax') {
  if (preset === 'spending') {
    spendingSharePct.value = 100
    futureTaxDiscount.value = 0.1
    supplySideBoost.value = 0.25
  } else if (preset === 'balanced') {
    spendingSharePct.value = 65
    futureTaxDiscount.value = 0.15
    supplySideBoost.value = 0.3
  } else {
    spendingSharePct.value = 0
    futureTaxDiscount.value = 0.2
    supplySideBoost.value = 0.45
  }
  emit('complete')
}

function resetDefaults() {
  budgetBillions.value = 800
  spendingSharePct.value = 65
  mpc.value = 0.62
  futureTaxDiscount.value = 0.15
  supplySideBoost.value = 0.3
}

// AD-AS SVG geometry (viewBox 0 0 360 230)
const adShiftPx = computed(() => (result.value.adShiftIndex / 100) * 78)
const asShiftPx = computed(() => (result.value.asShiftIndex / 100) * 65)

// Initial equilibrium at (165, 125). AD slope = +1 (downward in screen coords), AS slope = -0.85 (upward)
// Solving: y - 125 = (x - (165 + adShiftPx)) and y - 125 = -0.85 * (x - (165 + asShiftPx))
const newEq = computed(() => {
  const xAd = 165 + adShiftPx.value
  const xAs = 165 + asShiftPx.value
  const x = (xAd + 0.85 * xAs) / 1.85
  const y = 125 + (x - xAd)
  return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) }
})
</script>

<template>
  <section
    id="sec-spending-vs-tax"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="secondary" variant="subtle" size="sm">辯論二 · 財政刺激工具</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Spending Hikes vs. Tax Cuts</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          對抗景氣衰退，應該靠「增加政府支出」還是「減稅」？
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

    <!-- Self-contained Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 利率已經降到 0%，8,000 億美元紓困該怎麼花？
      </div>
      當經濟陷入嚴重衰退，央行把基準利率一路砍到接近 0%（<strong>零利率下限</strong>，再降民眾寧可抱現金也不放款），貨幣政策彈藥幾乎耗盡，此時政府必須動用財政政策救市。同樣拿出 8,000 億美元的預算空間：一派主張直接由政府採購修橋鋪路、補助地方與失業者，每一塊錢都能立刻轉化為總合需求；另一派則主張直接減稅，讓家庭與企業保有更多誘因去工作、投資並把錢花在自己最需要的地方。
    </div>

    <!-- Preset Buttons -->
    <div class="mt-4 flex flex-wrap gap-2">
      <UButton size="xs" variant="soft" color="primary" @click="applyPreset('spending')">
        純增加政府支出（100% 支出）
      </UButton>
      <UButton size="xs" variant="soft" color="secondary" @click="applyPreset('balanced')">
        混合紓困方案（65% 支出 / 35% 減稅）
      </UButton>
      <UButton size="xs" variant="soft" color="success" @click="applyPreset('tax')">
        純減稅方案（100% 減稅）
      </UButton>
    </div>

    <!-- Interactive Split Lab -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Left: Controls & Multipliers -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
              <span class="font-semibold text-stone-800 dark:text-stone-200">財政方案配置：政府支出佔比</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">
                支出 {{ spendingSharePct }}% / 減稅 {{ 100 - spendingSharePct }}%
              </span>
            </div>
            <USlider
              v-model="spendingSharePct"
              :min="0"
              :max="100"
              :step="5"
              color="primary"
              @update:model-value="emit('complete')"
            />
            <div class="mt-1 flex justify-between text-xs text-stone-500 dark:text-stone-400">
              <span>支出 ${{ result.spendingBillions }}B</span>
              <span>減稅 ${{ result.taxCutBillions }}B</span>
            </div>
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
              <span class="font-semibold text-stone-800 dark:text-stone-200">邊際消費傾向（MPC）</span>
              <span class="font-bold text-amber-700 dark:text-amber-300">{{ mpc.toFixed(2) }}</span>
            </div>
            <USlider
              v-model="mpc"
              :min="0.3"
              :max="0.85"
              :step="0.02"
              color="secondary"
              @update:model-value="emit('complete')"
            />
            <p class="mt-1 text-xs text-stone-500 dark:text-stone-400">
              家庭收到 1 美元減稅會花掉多少？若民眾認為減稅只是暫時的，MPC 往往偏低。
            </p>
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
              <span class="font-semibold text-stone-800 dark:text-stone-200">減稅的供給面誘因（AS 右移效果）</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">+{{ supplySideBoost.toFixed(2) }}</span>
            </div>
            <USlider
              v-model="supplySideBoost"
              :min="0"
              :max="0.6"
              :step="0.05"
              color="success"
              @update:model-value="emit('complete')"
            />
            <p class="mt-1 text-xs text-stone-500 dark:text-stone-400">
              降低邊際稅率與提供投資抵減，可同時激勵工作意願與企業資本投資。
            </p>
          </div>
        </div>

        <!-- Multiplier KPIs -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3">
            <div class="text-xs text-stone-600 dark:text-stone-400">預估 GDP 總拉動</div>
            <div class="text-lg font-bold text-indigo-800 dark:text-indigo-300 mt-0.5">
              +${{ result.totalGdpImpact }}B
            </div>
            <div class="text-xs text-stone-500 dark:text-stone-400">
              每 1 美元帶動 ${{ result.bangPerDollar }}
            </div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-stone-600 dark:text-stone-400">有效乘數對比</div>
            <div class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200 mt-1">
              支出 {{ result.effectiveSpendingMultiplier }}x vs. 減稅 {{ result.effectiveTaxCutMultiplier }}x
            </div>
            <div class="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              純凱因斯：{{ result.keynesianSpendingMultiplier }}x vs. {{ result.keynesianTaxCutMultiplier }}x
            </div>
          </div>
        </div>
      </div>

      <!-- Right: AD-AS SVG & Benchmark Bars -->
      <div class="lg:col-span-7 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="text-xs font-semibold text-stone-700 dark:text-stone-300">總合需求（AD）與總合供給（AS）移位對比</span>
            <UBadge
              :color="result.asShiftIndex > 15 ? 'success' : 'secondary'"
              variant="subtle"
              size="xs"
            >
              {{ result.asShiftIndex > 15 ? 'AD 與 AS 同步擴張，通膨壓力較緩' : '以 AD 右移為主，伴隨物價上升壓力' }}
            </UBadge>
          </div>

          <svg
            viewBox="0 0 360 230"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="增加政府支出與減稅對 AD 與 AS 移位影響圖"
          >
            <!-- Axes -->
            <line x1="42" y1="18" x2="42" y2="195" stroke="var(--econ-svg-muted)" stroke-width="1.6" />
            <line x1="42" y1="195" x2="340" y2="195" stroke="var(--econ-svg-muted)" stroke-width="1.6" />
            <text x="16" y="30" font-size="11" font-weight="600" fill="var(--econ-svg-muted)">物價</text>
            <text x="18" y="44" font-size="11" fill="var(--econ-svg-muted)">(P)</text>
            <text x="336" y="216" text-anchor="end" font-size="11" font-weight="600" fill="var(--econ-svg-muted)">
              實質產出 (GDP)
            </text>

            <!-- Original AD0 & AS0 -->
            <line x1="95" y1="55" x2="235" y2="195" stroke="var(--econ-svg-muted)" stroke-width="1.8" stroke-dasharray="5 4" />
            <text x="234" y="188" font-size="11" fill="var(--econ-svg-muted)">AD₀</text>

            <line x1="95" y1="184" x2="245" y2="56" stroke="var(--econ-svg-muted)" stroke-width="1.8" stroke-dasharray="5 4" />
            <text x="242" y="52" font-size="11" fill="var(--econ-svg-muted)">AS₀</text>

            <!-- New AD1 -->
            <line
              :x1="95 + adShiftPx"
              y1="55"
              :x2="Math.min(335, 235 + adShiftPx)"
              :y2="55 + (Math.min(335, 235 + adShiftPx) - (95 + adShiftPx))"
              stroke="#4f46e5"
              stroke-width="2.6"
            />
            <text
              :x="Math.min(332, 238 + adShiftPx)"
              y="188"
              font-size="11"
              font-weight="700"
              fill="var(--econ-svg-indigo-text)"
            >
              AD₁
            </text>

            <!-- New AS1 -->
            <line
              :x1="95 + asShiftPx"
              y1="184"
              :x2="Math.min(335, 245 + asShiftPx)"
              :y2="184 - 0.85 * (Math.min(335, 245 + asShiftPx) - (95 + asShiftPx))"
              stroke="#059669"
              stroke-width="2.6"
            />
            <text
              :x="Math.min(330, 248 + asShiftPx)"
              y="52"
              font-size="11"
              font-weight="700"
              fill="var(--econ-svg-emerald-text)"
            >
              AS₁
            </text>

            <!-- Equilibrium markers -->
            <circle cx="165" cy="125" r="4" fill="var(--econ-svg-muted)" />
            <text x="155" y="121" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">E₀</text>

            <line :x1="newEq.x" :y1="newEq.y" :x2="newEq.x" y2="195" stroke="#4f46e5" stroke-width="1" stroke-dasharray="3 3" />
            <line x1="42" :y1="newEq.y" :x2="newEq.x" :y2="newEq.y" stroke="#4f46e5" stroke-width="1" stroke-dasharray="3 3" />
            <circle :cx="newEq.x" :cy="newEq.y" r="5.5" fill="#4f46e5" />
            <text :x="newEq.x + 8" :y="newEq.y - 6" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">E₁</text>
          </svg>
        </div>

        <!-- Benchmark Comparison Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
            <div class="text-xs font-bold text-stone-800 dark:text-stone-200 mb-2">經典模型「一美元效益」基準</div>
            <div class="space-y-2 text-xs">
              <div>
                <div class="flex justify-between mb-1">
                  <span class="text-stone-600 dark:text-stone-400">政府直接購買 $1</span>
                  <span class="font-bold text-indigo-700 dark:text-indigo-300">+${{ BENCHMARK_SPENDING_MULTIPLIER }} GDP</span>
                </div>
                <div class="w-full bg-stone-100 dark:bg-stone-800 rounded-full h-2">
                  <div class="bg-indigo-600 h-2 rounded-full" style="width: 100%" />
                </div>
              </div>
              <div>
                <div class="flex justify-between mb-1">
                  <span class="text-stone-600 dark:text-stone-400">家庭減稅 $1</span>
                  <span class="font-bold text-amber-700 dark:text-amber-300">+${{ BENCHMARK_TAX_CUT_MULTIPLIER }} GDP</span>
                </div>
                <div class="w-full bg-stone-100 dark:bg-stone-800 rounded-full h-2">
                  <div class="bg-amber-500 h-2 rounded-full" style="width: 62%" />
                </div>
              </div>
            </div>
          </div>

          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
            <div class="text-xs font-bold text-stone-800 dark:text-stone-200 mb-2">歷史嚴重衰退幅度對照</div>
            <div class="space-y-2 text-xs">
              <div
                v-for="item in HISTORICAL_DOWNTURNS"
                :key="item.id"
                class="flex items-center justify-between gap-2 border-b last:border-b-0 border-stone-100 dark:border-stone-800/80 pb-1.5 last:pb-0"
              >
                <span class="font-medium text-stone-700 dark:text-stone-300">{{ item.label }}</span>
                <span class="text-stone-600 dark:text-stone-400">
                  GDP <strong class="text-rose-700 dark:text-rose-300">-{{ item.gdpDropPct }}%</strong> · 失業 <strong class="text-rose-700 dark:text-rose-300">{{ item.peakUnemploymentPct }}%</strong>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Spending Targets vs Criticism Tabs -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
      <div class="text-sm font-bold text-stone-900 dark:text-stone-100 mb-2.5">
        實戰檢視：政府把錢花在哪裡？又為何容易挨批？
      </div>
      <UTabs v-model="activeFocusTab" :items="focusTabs" color="primary" variant="pill" size="sm" />
      <div class="mt-3 text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
        <template v-if="activeFocusTab === 'shovel'">
          <strong>立即可動工工程（Shovel-ready projects）：</strong>例如立刻展開公路與橋樑修繕，快速僱用失業勞工。優點是直接注入需求；但實務上大型公建往往需數年規劃環評，很難「既快又花得聰明」。
        </template>
        <template v-else-if="activeFocusTab === 'local'">
          <strong>補助州與地方政府：</strong>許多地方政府受憲法限制必須維持預算平衡，衰退時稅收銳減會被迫裁撤教師、警察與公務員。中央即時補助能避免地方政府逆向緊縮。
        </template>
        <template v-else-if="activeFocusTab === 'ui'">
          <strong>擴大失業保險給付：</strong>失業家庭通常手頭拮据，拿到補助後幾乎會立刻花在生活必需品上（邊際消費傾向極高），比一般普發減稅更能快速轉化為消費需求。
        </template>
        <template v-else>
          <strong>去中心化 vs. 「通往虛無的橋樑（Bridges to nowhere）」：</strong>減稅派指出，家庭與企業最清楚自己的需求與高報酬投資；反觀政府在政治壓力下匆忙花大錢，容易蓋出效益低落的蚊子館，還讓未來世代背負龐大債務，且民眾預期未來必將加稅而提前縮減今日消費。
        </template>
      </div>
    </div>
  </section>
</template>
