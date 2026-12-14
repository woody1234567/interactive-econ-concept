<script setup lang="ts">
import {
  ISOLAND_TEXTILE_MARKET,
  calculateFreeTradeWelfare,
  formatMoney,
  formatSignedMoney
} from '~/utils/ch09Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const mode = ref<'exporter' | 'importer'>('exporter')
const exporterPrice = ref<number>(80)
const importerPrice = ref<number>(40)

const tabItems = [
  { label: '出口國模式 (Pw > P國內)', value: 'exporter', icon: 'i-lucide-arrow-up-right' },
  { label: '進口國模式 (Pw < P國內)', value: 'importer', icon: 'i-lucide-arrow-down-left' }
]

const currentWorldPrice = computed({
  get: () => (mode.value === 'exporter' ? exporterPrice.value : importerPrice.value),
  set: (val: number) => {
    if (mode.value === 'exporter') exporterPrice.value = val
    else importerPrice.value = val
    emit('complete')
  }
})

const market = ISOLAND_TEXTILE_MARKET
const res = computed(() => calculateFreeTradeWelfare(market, currentWorldPrice.value))

// SVG coordinates (Q: 0..80, P: 0..100)
const PAD_L = 50
const PAD_R = 24
const PAD_T = 22
const PAD_B = 42
const W = 420
const H = 290
const PLOT_W = W - PAD_L - PAD_R
const PLOT_H = H - PAD_T - PAD_B

const xOf = (q: number) => PAD_L + (q / 80) * PLOT_W
const yOf = (p: number) => PAD_T + (1 - p / 100) * PLOT_H

const eqQ = computed(() => res.value.autarky.quantity)
const eqP = computed(() => res.value.autarky.price)
const qd = computed(() => res.value.domesticDemandQty)
const qs = computed(() => res.value.domesticSupplyQty)
const pw = computed(() => res.value.worldPrice)

// Polygons for A, B, C, D in Exporter & Importer modes
const polyA = computed(() => {
  if (mode.value === 'exporter') {
    // Triangle above Pw, left of D
    return `${xOf(0)},${yOf(100)} ${xOf(qd.value)},${yOf(pw.value)} ${xOf(0)},${yOf(pw.value)}`
  }
  // Importer: Triangle above eqP, left of D
  return `${xOf(0)},${yOf(100)} ${xOf(eqQ.value)},${yOf(eqP.value)} ${xOf(0)},${yOf(eqP.value)}`
})

const polyB = computed(() => {
  if (mode.value === 'exporter') {
    // Trapezoid between eqP and Pw, from 0 to D curve
    return `${xOf(0)},${yOf(pw.value)} ${xOf(qd.value)},${yOf(pw.value)} ${xOf(eqQ.value)},${yOf(eqP.value)} ${xOf(0)},${yOf(eqP.value)}`
  }
  // Importer: Trapezoid between Pw and eqP, from 0 to S curve
  return `${xOf(0)},${yOf(eqP.value)} ${xOf(eqQ.value)},${yOf(eqP.value)} ${xOf(qs.value)},${yOf(pw.value)} ${xOf(0)},${yOf(pw.value)}`
})

const polyC = computed(() => {
  if (mode.value === 'exporter') {
    // Triangle below eqP, left of S
    return `${xOf(0)},${yOf(20)} ${xOf(eqQ.value)},${yOf(eqP.value)} ${xOf(0)},${yOf(eqP.value)}`
  }
  // Importer: Triangle below Pw, left of S
  return `${xOf(0)},${yOf(20)} ${xOf(qs.value)},${yOf(pw.value)} ${xOf(0)},${yOf(pw.value)}`
})

const polyD = computed(() => {
  if (mode.value === 'exporter') {
    // Gains from trade triangle: (qd, pw), (qs, pw), (eqQ, eqP)
    return `${xOf(qd.value)},${yOf(pw.value)} ${xOf(qs.value)},${yOf(pw.value)} ${xOf(eqQ.value)},${yOf(eqP.value)}`
  }
  // Importer: Gains from trade triangle: (qs, pw), (qd, pw), (eqQ, eqP)
  return `${xOf(qs.value)},${yOf(pw.value)} ${xOf(qd.value)},${yOf(pw.value)} ${xOf(eqQ.value)},${yOf(eqP.value)}`
})

function resetDefaults() {
  exporterPrice.value = 80
  importerPrice.value = 40
  emit('complete')
}
</script>

<template>
  <section id="sec-winners-losers" class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="success" variant="subtle" size="sm">互動實驗 · 貿易福利分析</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">小國假設（價格接受者）</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          貿易的贏家與輸家：出口國與進口國福利拆解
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

    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 開放之後，誰笑著數錢、誰苦著臉抗議？
      </div>
      假設孤島國在世界經濟中只是個「小國（Small Economy）」，無論它買或賣多少紡織品，都不會撼動全球行情，因此只能當世界市場的<strong>價格接受者（Price Taker）</strong>。一旦開放貿易，國內價格立刻與世界價格接軌——然而價格一動，買家與賣家的荷包就呈現一消一長。我們用<strong>消費者剩餘（CS）</strong>與<strong>生產者剩餘（PS）</strong>，精準算清楚國家整體究竟是賺還是賠。
    </div>

    <div class="mt-4">
      <UTabs
        v-model="mode"
        :items="tabItems"
        color="primary"
        variant="pill"
        @update:model-value="emit('complete')"
      />
    </div>

    <div class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- SVG Graph -->
      <div class="lg:col-span-7 min-w-0 space-y-3">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">
              {{ mode === 'exporter' ? '出口國開放貿易的剩餘面積變化' : '進口國開放貿易的剩餘面積變化' }}
            </span>
            <div class="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-stone-400">
              <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-indigo-400/50 inline-block" /> 區域 A</span>
              <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-sky-400/50 inline-block" /> 轉移 B</span>
              <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-amber-400/50 inline-block" /> 區域 C</span>
              <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-emerald-500/60 inline-block" /> 淨利得 D</span>
            </div>
          </div>

          <svg viewBox="0 0 420 290" class="w-full h-auto max-w-full select-none" role="img" aria-label="出口國與進口國剩餘變化圖">
            <!-- Areas -->
            <polygon :points="polyA" fill="#6366f1" fill-opacity="0.22" />
            <polygon :points="polyB" fill="#38bdf8" fill-opacity="0.28" />
            <polygon :points="polyC" fill="#f59e0b" fill-opacity="0.22" />
            <polygon :points="polyD" fill="#10b981" fill-opacity="0.42" stroke="#059669" stroke-width="1.2" />

            <!-- Axes -->
            <line :x1="PAD_L" :y1="PAD_T" :x2="PAD_L" :y2="H - PAD_B" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line :x1="PAD_L" :y1="H - PAD_B" :x2="W - PAD_R" :y2="H - PAD_B" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

            <!-- Ticks -->
            <g fill="var(--econ-svg-muted-slate)" font-size="11" text-anchor="end">
              <text v-for="p in [20, 40, 60, 80, 100]" :key="`tp2-${p}`" :x="PAD_L - 6" :y="yOf(p) + 4">${{ p }}</text>
            </g>
            <g fill="var(--econ-svg-muted-slate)" font-size="11" text-anchor="middle">
              <text v-for="q in [0, 20, 40, 60, 80]" :key="`tq2-${q}`" :x="xOf(q)" :y="H - PAD_B + 16">{{ q }}</text>
            </g>
            <text :x="PAD_L - 8" :y="PAD_T - 8" fill="var(--econ-svg-text)" font-size="11" font-weight="600">價格 (P)</text>
            <text :x="W - PAD_R" :y="H - 6" fill="var(--econ-svg-text)" font-size="11" font-weight="600" text-anchor="end">數量 (Q)</text>

            <!-- Curves -->
            <line :x1="xOf(0)" :y1="yOf(100)" :x2="xOf(80)" :y2="yOf(20)" stroke="#4f46e5" stroke-width="2.5" />
            <line :x1="xOf(0)" :y1="yOf(20)" :x2="xOf(80)" :y2="yOf(100)" stroke="#d97706" stroke-width="2.5" />

            <!-- Autarky price guide -->
            <line :x1="PAD_L" :y1="yOf(eqP)" :x2="xOf(eqQ)" :y2="yOf(eqP)" stroke="var(--econ-svg-muted-slate)" stroke-width="1.3" stroke-dasharray="4 3" />
            <circle :cx="xOf(eqQ)" :cy="yOf(eqP)" r="4" fill="var(--econ-svg-text)" />

            <!-- World Price line -->
            <line :x1="PAD_L" :y1="yOf(pw)" :x2="W - PAD_R" :y2="yOf(pw)" stroke="#e11d48" stroke-width="2.2" />
            <line :x1="xOf(qd)" :y1="yOf(pw)" :x2="xOf(qd)" :y2="H - PAD_B" stroke="#4f46e5" stroke-width="1.2" stroke-dasharray="3 3" />
            <line :x1="xOf(qs)" :y1="yOf(pw)" :x2="xOf(qs)" :y2="H - PAD_B" stroke="#d97706" stroke-width="1.2" stroke-dasharray="3 3" />

            <!-- Area letter labels -->
            <g font-size="12" font-weight="800" text-anchor="middle">
              <text
                :x="xOf(mode === 'exporter' ? qd * 0.35 : eqQ * 0.35)"
                :y="yOf(mode === 'exporter' ? (100 + pw) / 2 - 2 : (100 + eqP) / 2 - 2)"
                fill="var(--econ-svg-indigo-text)"
              >A</text>
              <text
                :x="xOf(mode === 'exporter' ? (qd + eqQ) * 0.25 : (qs + eqQ) * 0.25)"
                :y="yOf((pw + eqP) / 2 + 1)"
                fill="var(--econ-svg-sky-text)"
              >B</text>
              <text
                :x="xOf(mode === 'exporter' ? eqQ * 0.35 : qs * 0.35)"
                :y="yOf(mode === 'exporter' ? (20 + eqP) / 2 + 2 : (20 + pw) / 2 + 2)"
                fill="var(--econ-svg-amber-text)"
              >C</text>
              <text
                :x="xOf(eqQ)"
                :y="yOf(mode === 'exporter' ? eqP + (pw - eqP) * 0.68 : eqP - (eqP - pw) * 0.68)"
                fill="var(--econ-svg-emerald-text)"
              >D</text>
            </g>

            <!-- World price badge -->
            <rect :x="W - PAD_R - 74" :y="yOf(pw) - 18" width="72" height="16" rx="4" fill="var(--econ-svg-area-rose)" stroke="#fda4af" />
            <text :x="W - PAD_R - 38" :y="yOf(pw) - 6" fill="var(--econ-svg-rose-text)" font-size="11" font-weight="700" text-anchor="middle">
              Pw = ${{ pw }}
            </text>
          </svg>
        </div>

        <!-- Slider control -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">
              調整世界價格（P<sub>W</sub>）觀察貿易利得 D 的大小
            </span>
            <span class="text-sm font-bold text-rose-700 dark:text-rose-300 tabular-nums">
              {{ formatMoney(pw) }}（與國內均衡差 {{ formatMoney(Math.abs(pw - eqP)) }}）
            </span>
          </div>
          <USlider
            v-model="currentWorldPrice"
            :min="mode === 'exporter' ? 65 : 25"
            :max="mode === 'exporter' ? 95 : 55"
            :step="5"
            :color="mode === 'exporter' ? 'success' : 'primary'"
            class="w-full"
          />
        </div>
      </div>

      <!-- Right Welfare Accounting Table & Key Takeaways -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 overflow-hidden">
          <div class="bg-stone-50 dark:bg-stone-800/60 px-4 py-2.5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
            <span class="text-xs sm:text-sm font-bold text-slate-800 dark:text-stone-200">福利變化對照表</span>
            <UBadge color="success" variant="soft" size="xs">淨貿易利得 +D = {{ formatMoney(res.gainsFromTrade) }}</UBadge>
          </div>
          <div class="w-full overflow-x-auto">
            <table class="w-full text-xs sm:text-sm text-left">
              <thead class="bg-stone-50/70 dark:bg-stone-800/60 text-slate-600 dark:text-stone-400 border-b border-stone-200 dark:border-stone-800">
                <tr>
                  <th class="py-2.5 px-3 font-semibold">項目</th>
                  <th class="py-2.5 px-3 font-semibold">貿易前</th>
                  <th class="py-2.5 px-3 font-semibold">貿易後</th>
                  <th class="py-2.5 px-3 font-semibold">變動</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100 dark:divide-stone-800 tabular-nums">
                <tr>
                  <td class="py-2.5 px-3 font-medium text-indigo-800 dark:text-indigo-300">消費者剩餘 (CS)</td>
                  <td class="py-2.5 px-3 text-slate-600 dark:text-stone-400">
                    {{ mode === 'exporter' ? 'A + B' : 'A' }}<br>
                    <span class="text-xs text-slate-400 dark:text-stone-500">{{ formatMoney(res.consumerSurplusBefore) }}</span>
                  </td>
                  <td class="py-2.5 px-3 text-slate-700 dark:text-stone-300">
                    {{ mode === 'exporter' ? 'A' : 'A + B + D' }}<br>
                    <span class="text-xs text-slate-500 dark:text-stone-400">{{ formatMoney(res.consumerSurplusAfter) }}</span>
                  </td>
                  <td
                    class="py-2.5 px-3 font-bold"
                    :class="res.consumerSurplusChange >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'"
                  >
                    {{ mode === 'exporter' ? '−B' : '+(B + D)' }}<br>
                    <span class="text-xs">{{ formatSignedMoney(res.consumerSurplusChange) }}</span>
                  </td>
                </tr>
                <tr>
                  <td class="py-2.5 px-3 font-medium text-amber-800 dark:text-amber-300">生產者剩餘 (PS)</td>
                  <td class="py-2.5 px-3 text-slate-600 dark:text-stone-400">
                    {{ mode === 'exporter' ? 'C' : 'B + C' }}<br>
                    <span class="text-xs text-slate-400 dark:text-stone-500">{{ formatMoney(res.producerSurplusBefore) }}</span>
                  </td>
                  <td class="py-2.5 px-3 text-slate-700 dark:text-stone-300">
                    {{ mode === 'exporter' ? 'B + C + D' : 'C' }}<br>
                    <span class="text-xs text-slate-500 dark:text-stone-400">{{ formatMoney(res.producerSurplusAfter) }}</span>
                  </td>
                  <td
                    class="py-2.5 px-3 font-bold"
                    :class="res.producerSurplusChange >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'"
                  >
                    {{ mode === 'exporter' ? '+(B + D)' : '−B' }}<br>
                    <span class="text-xs">{{ formatSignedMoney(res.producerSurplusChange) }}</span>
                  </td>
                </tr>
                <tr class="bg-emerald-50/50 dark:bg-emerald-950/30">
                  <td class="py-2.5 px-3 font-bold text-slate-900 dark:text-stone-100">總剩餘 (TS)</td>
                  <td class="py-2.5 px-3 text-slate-700 dark:text-stone-300">
                    A + B + C<br>
                    <span class="text-xs text-slate-500 dark:text-stone-400">{{ formatMoney(res.totalSurplusBefore) }}</span>
                  </td>
                  <td class="py-2.5 px-3 font-semibold text-slate-900 dark:text-stone-100">
                    A + B + C + D<br>
                    <span class="text-xs text-slate-600 dark:text-stone-400">{{ formatMoney(res.totalSurplusAfter) }}</span>
                  </td>
                  <td class="py-2.5 px-3 font-bold text-emerald-700 dark:text-emerald-300">
                    +D<br>
                    <span class="text-xs">{{ formatSignedMoney(res.gainsFromTrade) }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <UAlert
          color="success"
          variant="subtle"
          icon="i-lucide-pie-chart"
          title="贏家的收穫永遠大於輸家的損失"
          :description="
            mode === 'exporter'
              ? `成為出口國時，國內生產者多賺了 B + D (${formatMoney(res.areas.B + res.areas.D)})，國內消費者損失了 B (${formatMoney(res.areas.B)})。相抵後，國家整體淨賺面積 D (${formatMoney(res.areas.D)})。`
              : `成為進口國時，國內消費者多賺了 B + D (${formatMoney(res.areas.B + res.areas.D)})，國內生產者損失了 B (${formatMoney(res.areas.B)})。相抵後，國家整體淨賺面積 D (${formatMoney(res.areas.D)})。`
          "
        />

        <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
          <div class="font-bold text-amber-900 dark:text-amber-200 mb-1 flex items-center gap-1.5">
            <UIcon name="i-lucide-megaphone" class="w-4 h-4" />
            為什麼大餅變大了，貿易政策卻常引爆政治抗爭？
          </div>
          雖然贏家的獲利足以補償輸家還有剩，但現實中「補償輸家」極為罕見。更關鍵的是，<strong>輸家（例如少數大型紡織廠與工會）人數集中、容易組織遊說</strong>；而贏家（數百萬名買便宜衣服的消費者）分散各地、缺乏動員誘因，導致保護主義呼聲常在政壇佔上風。
        </div>
      </div>
    </div>
  </section>
</template>
