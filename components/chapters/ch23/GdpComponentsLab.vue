<script setup lang="ts">
import {
  US_GDP_2012_BASELINE,
  GDP_TRANSACTION_EVENTS,
  computeGdpComponents,
  formatCh23Usd
} from '~/utils/ch23Economy'

const emit = defineEmits<{ (e: 'complete'): void }>()

const consumption = ref(US_GDP_2012_BASELINE.consumption)
const investment = ref(US_GDP_2012_BASELINE.investment)
const government = ref(US_GDP_2012_BASELINE.government)
const exportsVal = ref(US_GDP_2012_BASELINE.exports)
const importsVal = ref(US_GDP_2012_BASELINE.imports)

const selectedTxId = ref(GDP_TRANSACTION_EVENTS[0].id)
const selectedTx = computed(
  () => GDP_TRANSACTION_EVENTS.find((t) => t.id === selectedTxId.value) ?? GDP_TRANSACTION_EVENTS[0]
)

const gdpResult = computed(() =>
  computeGdpComponents({
    consumption: consumption.value,
    investment: investment.value,
    government: government.value,
    exports: exportsVal.value,
    imports: importsVal.value,
    populationMillions: US_GDP_2012_BASELINE.populationMillions
  })
)

const componentBars = computed(() => {
  const r = gdpResult.value
  const scaleMax = Math.max(r.totalGdp, 12000)
  return [
    { key: 'C', label: '消費 C', value: r.consumption, pct: r.shares.consumptionPct, color: '#4f46e5' },
    { key: 'G', label: '政府購買 G', value: r.government, pct: r.shares.governmentPct, color: '#0ea5e9' },
    { key: 'I', label: '投資 I', value: r.investment, pct: r.shares.investmentPct, color: '#f59e0b' },
    { key: 'NX', label: '淨出口 NX', value: r.netExports, pct: r.shares.netExportsPct, color: r.netExports >= 0 ? '#10b981' : '#f43f5e' }
  ].map((b) => ({
    ...b,
    barWidth: Math.min(260, (Math.abs(b.value) / scaleMax) * 260)
  }))
})

const selectedTxNetGdp = computed(
  () =>
    selectedTx.value.deltaC +
    selectedTx.value.deltaI +
    selectedTx.value.deltaG +
    selectedTx.value.deltaNX
)

function selectTransaction(id: string) {
  selectedTxId.value = id
  emit('complete')
}

function resetDefaults() {
  consumption.value = US_GDP_2012_BASELINE.consumption
  investment.value = US_GDP_2012_BASELINE.investment
  government.value = US_GDP_2012_BASELINE.government
  exportsVal.value = US_GDP_2012_BASELINE.exports
  importsVal.value = US_GDP_2012_BASELINE.imports
  selectedTxId.value = GDP_TRANSACTION_EVENTS[0].id
}
</script>

<template>
  <section
    id="sec-gdp-components"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">國民所得恆等式 · Y = C + I + G + NX</UBadge>
          <UBadge color="success" variant="soft" size="sm">交易記帳沙盒</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          GDP 的四大組成要素與「進口抵銷魔術」
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetDefaults"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 錢都花去哪裡了？
      </div>
      在任何一秒鐘裡，史密斯一家正在速食店吃午餐、汽車公司正在蓋新工廠、海軍正在採購潛艦，而英國航空正買下美國製造的客機。為了看清稀少資源的流向，經濟學家將 GDP（記為 <strong>Y</strong>）拆成四大類支出：<strong>消費（Consumption, C）</strong>、<strong>投資（Investment, I）</strong>、<strong>政府購買（Government Purchases, G）</strong>與<strong>淨出口（Net Exports, NX = 出口 − 進口）</strong>，構成必然成立的恆等式 <strong>Y = C + I + G + NX</strong>。
    </div>

    <!-- Interactive Structure & Sliders -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 min-w-0 space-y-3">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3.5">
          <div class="text-sm font-bold text-slate-800 dark:text-stone-200">
            模擬大型經濟體支出結構（單位：十億美元）
          </div>

          <div class="space-y-1">
            <div class="flex flex-wrap justify-between text-xs sm:text-sm">
              <span class="font-medium text-indigo-800 dark:text-indigo-300">消費 C（家戶商品與勞務，不含新屋）</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh23Usd(consumption) }}B</span>
            </div>
            <USlider v-model="consumption" :min="5000" :max="16000" :step="100" color="primary" @update:model-value="emit('complete')" />
          </div>

          <div class="space-y-1">
            <div class="flex flex-wrap justify-between text-xs sm:text-sm">
              <span class="font-medium text-amber-800 dark:text-amber-300">投資 I（設備、廠房、存貨與新屋）</span>
              <span class="font-bold text-amber-700 dark:text-amber-300">{{ formatCh23Usd(investment) }}B</span>
            </div>
            <USlider v-model="investment" :min="500" :max="5000" :step="50" color="secondary" @update:model-value="emit('complete')" />
          </div>

          <div class="space-y-1">
            <div class="flex flex-wrap justify-between text-xs sm:text-sm">
              <span class="font-medium text-sky-800 dark:text-sky-300">政府購買 G（公務員薪資與公共建設）</span>
              <span class="font-bold text-sky-700 dark:text-sky-300">{{ formatCh23Usd(government) }}B</span>
            </div>
            <USlider v-model="government" :min="1000" :max="6000" :step="50" color="primary" @update:model-value="emit('complete')" />
          </div>

          <div class="grid grid-cols-2 gap-3 pt-1">
            <div class="space-y-1">
              <div class="flex justify-between text-xs">
                <span class="text-emerald-800 dark:text-emerald-300 font-medium">出口 Exports</span>
                <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ formatCh23Usd(exportsVal) }}B</span>
              </div>
              <USlider v-model="exportsVal" :min="500" :max="4500" :step="50" color="success" @update:model-value="emit('complete')" />
            </div>
            <div class="space-y-1">
              <div class="flex justify-between text-xs">
                <span class="text-rose-800 dark:text-rose-300 font-medium">進口 Imports</span>
                <span class="font-bold text-rose-700 dark:text-rose-300">{{ formatCh23Usd(importsVal) }}B</span>
              </div>
              <USlider v-model="importsVal" :min="500" :max="4500" :step="50" color="error" @update:model-value="emit('complete')" />
            </div>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/60 dark:bg-indigo-950/40 p-3">
            <div class="text-xs font-medium text-indigo-700 dark:text-indigo-300">總 GDP (Y)</div>
            <div class="mt-1 text-xl font-extrabold text-indigo-900 dark:text-indigo-200">{{ formatCh23Usd(gdpResult.totalGdp) }}B</div>
            <div class="text-xs text-indigo-700/80 dark:text-indigo-300/80">NX = {{ formatCh23Usd(gdpResult.netExports) }}B</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 p-3">
            <div class="text-xs font-medium text-slate-600 dark:text-stone-400">人均 GDP（3.14 億人）</div>
            <div class="mt-1 text-xl font-extrabold text-slate-900 dark:text-stone-100">{{ formatCh23Usd(gdpResult.gdpPerPerson) }}</div>
            <div class="text-xs text-slate-500 dark:text-stone-400">消費佔比 {{ gdpResult.shares.consumptionPct.toFixed(1) }}%</div>
          </div>
        </div>
      </div>

      <!-- SVG Horizontal Component Chart -->
      <div class="lg:col-span-7 min-w-0 space-y-3">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="text-xs font-semibold text-slate-600 dark:text-stone-400 mb-2">
            GDP 四大組成柱狀拆解（單位：十億美元與佔比 %）
          </div>
          <svg
            viewBox="0 0 460 205"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="GDP 四大組成要素比例圖"
          >
            <!-- Zero baseline at x = 140 -->
            <line x1="140" y1="12" x2="140" y2="188" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" stroke-dasharray="4 3" />

            <g v-for="(b, idx) in componentBars" :key="b.key" :transform="`translate(0, ${20 + idx * 42})`">
              <text x="128" y="20" text-anchor="end" class="fill-slate-800 dark:fill-stone-200 font-bold" style="font-size: 12px;">
                {{ b.label }}
              </text>

              <rect
                v-if="b.value >= 0"
                x="140"
                y="4"
                :width="Math.max(4, b.barWidth)"
                height="24"
                rx="5"
                :fill="b.color"
              />
              <rect
                v-else
                :x="Math.max(140 - b.barWidth, 12)"
                y="4"
                :width="Math.max(4, Math.min(b.barWidth, 128))"
                height="24"
                rx="5"
                :fill="b.color"
              />

              <text
                :x="b.value >= 0 ? Math.min(148 + b.barWidth, 452) : 148"
                y="20"
                :text-anchor="b.value >= 0 && 148 + b.barWidth > 370 ? 'end' : 'start'"
                :class="b.value >= 0 && 148 + b.barWidth > 370 ? 'fill-white font-bold' : 'fill-slate-700 dark:fill-stone-200 font-bold'"
                style="font-size: 11px;"
              >
                {{ formatCh23Usd(b.value) }}B ({{ b.pct.toFixed(1) }}%)
              </text>
            </g>
          </svg>
        </div>

        <UAlert
          color="secondary"
          variant="subtle"
          icon="i-lucide-sparkles"
          title="知識經濟延伸：研發與音樂創作也算「投資」！"
          description="2013 年起，美國經濟分析局將企業研發（R&D）及音樂、影視、文學原創作品歸入「智慧財產產品（Intellectual Property Products）」固定投資，使美國帳面 GDP 增加約 3%（約 4,000 億美元）——因為錄製一張暢銷專輯就像工廠投資新機器，能在未來持續創造價值。"
        />
      </div>
    </div>

    <!-- Transaction Accounting Sandbox -->
    <div class="mt-6 border-t border-stone-200 dark:border-stone-800 pt-5 space-y-4">
      <div>
        <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
          互動記帳沙盒：點選交易，看 C、I、G、NX 與總 GDP 如何連動
        </h3>
        <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400">
          特別留意「購買進口車」與「從庫存賣車」的雙重記帳抵銷效果！
        </p>
      </div>

      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="tx in GDP_TRANSACTION_EVENTS"
          :key="tx.id"
          size="xs"
          :color="selectedTxId === tx.id ? 'primary' : 'neutral'"
          :variant="selectedTxId === tx.id ? 'solid' : 'outline'"
          @click="selectTransaction(tx.id)"
        >
          {{ tx.title }}
        </UButton>
      </div>

      <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 space-y-3">
        <div class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ selectedTx.title }}</div>
        <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300">{{ selectedTx.description }}</p>

        <div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5 text-center">
            <div class="text-xs text-slate-500 dark:text-stone-400">ΔC 消費</div>
            <div
              class="mt-0.5 text-sm font-extrabold"
              :class="selectedTx.deltaC > 0 ? 'text-indigo-700 dark:text-indigo-300' : selectedTx.deltaC < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 dark:text-stone-500'"
            >
              {{ selectedTx.deltaC > 0 ? '+' : '' }}{{ formatCh23Usd(selectedTx.deltaC) }}
            </div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5 text-center">
            <div class="text-xs text-slate-500 dark:text-stone-400">ΔI 投資</div>
            <div
              class="mt-0.5 text-sm font-extrabold"
              :class="selectedTx.deltaI > 0 ? 'text-amber-700 dark:text-amber-300' : selectedTx.deltaI < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 dark:text-stone-500'"
            >
              {{ selectedTx.deltaI > 0 ? '+' : '' }}{{ formatCh23Usd(selectedTx.deltaI) }}
            </div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5 text-center">
            <div class="text-xs text-slate-500 dark:text-stone-400">ΔG 政府購買</div>
            <div
              class="mt-0.5 text-sm font-extrabold"
              :class="selectedTx.deltaG > 0 ? 'text-sky-700 dark:text-sky-300' : 'text-slate-400 dark:text-stone-500'"
            >
              {{ selectedTx.deltaG > 0 ? '+' : '' }}{{ formatCh23Usd(selectedTx.deltaG) }}
            </div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5 text-center">
            <div class="text-xs text-slate-500 dark:text-stone-400">ΔNX 淨出口</div>
            <div
              class="mt-0.5 text-sm font-extrabold"
              :class="selectedTx.deltaNX > 0 ? 'text-emerald-700 dark:text-emerald-300' : selectedTx.deltaNX < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 dark:text-stone-500'"
            >
              {{ selectedTx.deltaNX > 0 ? '+' : '' }}{{ formatCh23Usd(selectedTx.deltaNX) }}
            </div>
          </div>
          <div class="col-span-2 sm:col-span-1 rounded-lg bg-slate-900 text-white p-2.5 text-center">
            <div class="text-xs text-slate-300">ΔY 總 GDP</div>
            <div class="mt-0.5 text-sm font-extrabold text-emerald-300">
              {{ selectedTxNetGdp > 0 ? '+' : '' }}{{ formatCh23Usd(selectedTxNetGdp) }}
            </div>
          </div>
        </div>

        <p class="text-xs sm:text-sm leading-relaxed text-slate-800 dark:text-stone-200 bg-white/80 dark:bg-stone-900/80 rounded-lg p-3 border border-indigo-100 dark:border-indigo-900/60">
          <strong>經濟直覺：</strong>{{ selectedTx.explanation }}
        </p>
      </div>
    </div>
  </section>
</template>
