<script setup lang="ts">
import { computed } from 'vue'
import {
  DEFAULT_OPEN_ECONOMY_PARAMS,
  solveOpenEconomyEquilibrium,
  nationalSavingAtRate,
  loanableFundsDemandAtRate,
  netCapitalOutflowAtRate,
  netExportsAtExchangeRate,
  type OpenEconomyParams
} from '~/utils/ch32Economy'

const props = withDefaults(
  defineProps<{
    params: OpenEconomyParams
    showBaseline?: boolean
    currencyLabel?: string
    highlightPanel?: 'all' | 'lf' | 'nco' | 'fx'
  }>(),
  {
    showBaseline: true,
    currencyLabel: '美元',
    highlightPanel: 'all'
  }
)

const baselineParams = DEFAULT_OPEN_ECONOMY_PARAMS
const eqBase = computed(() => solveOpenEconomyEquilibrium(baselineParams))
const eqNow = computed(() => solveOpenEconomyEquilibrium(props.params))

const hasShift = computed(() =>
  props.params.deltaS !== 0 ||
  props.params.deltaI !== 0 ||
  props.params.deltaNCO !== 0 ||
  props.params.deltaNX !== 0 ||
  props.params.ncoSlope !== baselineParams.ncoSlope ||
  props.params.nxSlope !== baselineParams.nxSlope ||
  Boolean(props.params.pppMode)
)

// Coordinate system: viewBox="0 0 760 540"
// Panel A (Loanable Funds): x in [65, 345], y in [40, 230]
// Panel B (NCO):            x in [430, 710], y in [40, 230]  (same y-scale for r!)
// Panel C (FX Market):      x in [430, 710], y in [310, 500] (same x-scale for NCO/Q!)

const R_MIN = 0
const R_MAX = 10
const LF_MIN = 300
const LF_MAX = 1700
const NCO_MIN = -200
const NCO_MAX = 600
const E_MIN = 0.2
const E_MAX = 1.8

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

const xLF = (q: number) => 65 + ((clamp(q, LF_MIN, LF_MAX) - LF_MIN) / (LF_MAX - LF_MIN)) * 280
const yR = (r: number) => 230 - ((clamp(r, R_MIN, R_MAX) - R_MIN) / (R_MAX - R_MIN)) * 190

const xNCO = (q: number) => 430 + ((clamp(q, NCO_MIN, NCO_MAX) - NCO_MIN) / (NCO_MAX - NCO_MIN)) * 280
const yE = (e: number) => 500 - ((clamp(e, E_MIN, E_MAX) - E_MIN) / (E_MAX - E_MIN)) * 190

function buildLinePoints(
  samples: number[],
  getX: (v: number) => number,
  getY: (v: number) => number,
  inBounds: (v: number) => boolean
): string {
  const pts: string[] = []
  for (const s of samples) {
    if (inBounds(s)) {
      pts.push(`${getX(s).toFixed(1)},${getY(s).toFixed(1)}`)
    }
  }
  return pts.join(' ')
}

const rSamples = Array.from({ length: 41 }, (_, i) => i * 0.25)
const eSamples = Array.from({ length: 33 }, (_, i) => 0.2 + i * 0.05)

// Panel A curves
const sBasePts = computed(() =>
  buildLinePoints(
    rSamples,
    r => xLF(nationalSavingAtRate(r, baselineParams)),
    r => yR(r),
    r => {
      const q = nationalSavingAtRate(r, baselineParams)
      return q >= LF_MIN && q <= LF_MAX
    }
  )
)

const sNowPts = computed(() =>
  buildLinePoints(
    rSamples,
    r => xLF(nationalSavingAtRate(r, props.params)),
    r => yR(r),
    r => {
      const q = nationalSavingAtRate(r, props.params)
      return q >= LF_MIN && q <= LF_MAX
    }
  )
)

const dLfBasePts = computed(() =>
  buildLinePoints(
    rSamples,
    r => xLF(loanableFundsDemandAtRate(r, baselineParams)),
    r => yR(r),
    r => {
      const q = loanableFundsDemandAtRate(r, baselineParams)
      return q >= LF_MIN && q <= LF_MAX
    }
  )
)

const dLfNowPts = computed(() =>
  buildLinePoints(
    rSamples,
    r => xLF(loanableFundsDemandAtRate(r, props.params)),
    r => yR(r),
    r => {
      const q = loanableFundsDemandAtRate(r, props.params)
      return q >= LF_MIN && q <= LF_MAX
    }
  )
)

// Panel B curves
const ncoBasePts = computed(() =>
  buildLinePoints(
    rSamples,
    r => xNCO(netCapitalOutflowAtRate(r, baselineParams)),
    r => yR(r),
    r => {
      const q = netCapitalOutflowAtRate(r, baselineParams)
      return q >= NCO_MIN && q <= NCO_MAX
    }
  )
)

const ncoNowPts = computed(() =>
  buildLinePoints(
    rSamples,
    r => xNCO(netCapitalOutflowAtRate(r, props.params)),
    r => yR(r),
    r => {
      const q = netCapitalOutflowAtRate(r, props.params)
      return q >= NCO_MIN && q <= NCO_MAX
    }
  )
)

// Panel C curves
const nxBasePts = computed(() =>
  buildLinePoints(
    eSamples,
    e => xNCO(netExportsAtExchangeRate(e, baselineParams)),
    e => yE(e),
    e => {
      const q = netExportsAtExchangeRate(e, baselineParams)
      return q >= NCO_MIN && q <= NCO_MAX
    }
  )
)

const nxNowPts = computed(() => {
  if (props.params.pppMode) {
    const y = yE(props.params.pppRate ?? 1.0).toFixed(1)
    return `440,${y} 700,${y}`
  }
  return buildLinePoints(
    eSamples,
    e => xNCO(netExportsAtExchangeRate(e, props.params)),
    e => yE(e),
    e => {
      const q = netExportsAtExchangeRate(e, props.params)
      return q >= NCO_MIN && q <= NCO_MAX
    }
  )
})

const zeroNcoX = xNCO(0)
</script>

<template>
  <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-2.5 sm:p-4">
    <svg
      viewBox="0 0 760 540"
      class="w-full h-auto max-w-full select-none"
      role="img"
      aria-label="開放經濟三圖連動均衡模型：可貸資金市場、淨資本流出曲線與外匯市場"
    >
      <!-- Panel Highlight Backdrops -->
      <rect
        x="20"
        y="12"
        width="345"
        height="248"
        rx="12"
        :fill="highlightPanel === 'lf' ? '#eef2ff' : '#ffffff'"
        :stroke="highlightPanel === 'lf' ? '#6366f1' : '#e7e5e4'"
        :stroke-width="highlightPanel === 'lf' ? 2 : 1"
      />
      <rect
        x="390"
        y="12"
        width="350"
        height="248"
        rx="12"
        :fill="highlightPanel === 'nco' ? '#fef3c7' : '#ffffff'"
        :stroke="highlightPanel === 'nco' ? '#f59e0b' : '#e7e5e4'"
        :stroke-width="highlightPanel === 'nco' ? 2 : 1"
      />
      <rect
        x="390"
        y="282"
        width="350"
        height="248"
        rx="12"
        :fill="highlightPanel === 'fx' ? '#ecfdf5' : '#ffffff'"
        :stroke="highlightPanel === 'fx' ? '#10b981' : '#e7e5e4'"
        :stroke-width="highlightPanel === 'fx' ? 2 : 1"
      />

      <!-- Legend box in bottom-left empty area -->
      <rect
        x="20"
        y="296"
        width="345"
        height="220"
        rx="12"
        fill="var(--econ-svg-surface)"
        stroke="var(--econ-svg-grid)"
        stroke-width="1"
      />
      <text x="38" y="324" font-size="13" font-weight="700" fill="var(--econ-svg-text)">
        三圖同步連動機制
      </text>
      <text x="38" y="346" font-size="11.5" fill="var(--econ-svg-text)">
        1. 左上決定實質利率 r*（現在 vs. 未來相對價格）
      </text>
      <text x="38" y="366" font-size="11.5" fill="var(--econ-svg-text)">
        2. 水平虛線將 r* 傳至右上，決定淨資本流出 NCO*
      </text>
      <text x="38" y="386" font-size="11.5" fill="var(--econ-svg-text)">
        3. 垂直虛線將 NCO* 傳至右下，成為外匯市場供給線
      </text>
      <text x="38" y="406" font-size="11.5" fill="var(--econ-svg-text)">
        4. 外匯供需交點決定實質匯率 E* 與淨出口 NX*
      </text>

      <!-- Legend symbols -->
      <line x1="38" y1="436" x2="66" y2="436" stroke="#d97706" stroke-width="2.5" />
      <text x="74" y="440" font-size="11.5" fill="var(--econ-svg-text)">供給線（儲蓄 S / 外匯供給 NCO）</text>

      <line x1="38" y1="458" x2="66" y2="458" stroke="#4f46e5" stroke-width="2.5" />
      <text x="74" y="462" font-size="11.5" fill="var(--econ-svg-text)">需求線（I+NCO / 外匯需求 NX）</text>

      <line x1="38" y1="480" x2="66" y2="480" stroke="var(--econ-svg-muted-slate)" stroke-width="2" stroke-dasharray="5 4" />
      <text x="74" y="484" font-size="11.5" fill="var(--econ-svg-muted-slate)">原始基準曲線（E₁ / r₁）</text>

      <circle cx="52" cy="500" r="4.5" fill="#059669" />
      <text x="74" y="504" font-size="11.5" fill="var(--econ-svg-emerald-text)" font-weight="600">目前均衡點（r₂ = {{ eqNow.r.toFixed(2) }}%, E₂ = {{ eqNow.e.toFixed(2) }}）</text>

      <!-- ================= PANEL A: Loanable Funds ================= -->
      <text x="192" y="31" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--econ-svg-text)">
        (a) 可貸資金市場（S = I + NCO）
      </text>
      <!-- Axes -->
      <line x1="65" y1="42" x2="65" y2="230" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
      <line x1="65" y1="230" x2="348" y2="230" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
      <text x="32" y="56" font-size="11" font-weight="600" fill="var(--econ-svg-text)">實質</text>
      <text x="32" y="70" font-size="11" font-weight="600" fill="var(--econ-svg-text)">利率</text>
      <text x="41" y="84" font-size="11" font-weight="700" fill="var(--econ-svg-text)">(r)</text>
      <text x="206" y="250" text-anchor="middle" font-size="11" font-weight="600" fill="var(--econ-svg-text)">
        可貸資金量（十億美元）
      </text>

      <!-- Baseline curves A -->
      <polyline
        v-if="showBaseline && hasShift"
        :points="sBasePts"
        fill="none"
        stroke="var(--econ-svg-grid-slate)"
        stroke-width="2"
        stroke-dasharray="5 4"
      />
      <polyline
        v-if="showBaseline && hasShift"
        :points="dLfBasePts"
        fill="none"
        stroke="var(--econ-svg-grid-slate)"
        stroke-width="2"
        stroke-dasharray="5 4"
      />

      <!-- Active curves A -->
      <polyline :points="sNowPts" fill="none" stroke="#d97706" stroke-width="2.6" />
      <polyline :points="dLfNowPts" fill="none" stroke="#4f46e5" stroke-width="2.6" />
      <text x="308" y="64" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">S</text>
      <text x="312" y="210" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">D = I+NCO</text>

      <!-- ================= PANEL B: Net Capital Outflow ================= -->
      <text x="565" y="31" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--econ-svg-text)">
        (b) 淨資本流出（NCO）
      </text>
      <!-- Axes -->
      <line x1="430" y1="42" x2="430" y2="230" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
      <line x1="430" y1="230" x2="715" y2="230" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
      <!-- NCO = 0 guide line -->
      <line :x1="zeroNcoX" y1="45" :x2="zeroNcoX" y2="230" stroke="var(--econ-svg-muted-slate)" stroke-width="1.2" stroke-dasharray="3 3" />
      <text :x="zeroNcoX" y="244" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-muted-slate)">0</text>
      <text x="454" y="246" text-anchor="middle" font-size="10.5" fill="var(--econ-svg-muted-slate)">淨流入(-)</text>
      <text x="640" y="246" text-anchor="middle" font-size="10.5" fill="var(--econ-svg-muted-slate)">淨流出(+)</text>

      <!-- Baseline NCO curve -->
      <polyline
        v-if="showBaseline && hasShift"
        :points="ncoBasePts"
        fill="none"
        stroke="var(--econ-svg-grid-slate)"
        stroke-width="2"
        stroke-dasharray="5 4"
      />
      <!-- Active NCO curve -->
      <polyline :points="ncoNowPts" fill="none" stroke="#0284c7" stroke-width="2.6" />
      <text x="652" y="214" font-size="11" font-weight="700" fill="var(--econ-svg-sky-text)">NCO(r)</text>

      <!-- ================= PANEL C: Foreign-Currency Exchange ================= -->
      <text x="565" y="301" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--econ-svg-text)">
        (c) 外匯市場（NCO = NX）
      </text>
      <!-- Axes -->
      <line x1="430" y1="312" x2="430" y2="500" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
      <line x1="430" y1="500" x2="715" y2="500" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
      <text x="396" y="330" font-size="11" font-weight="600" fill="var(--econ-svg-text)">實質</text>
      <text x="396" y="344" font-size="11" font-weight="600" fill="var(--econ-svg-text)">匯率</text>
      <text x="404" y="358" font-size="11" font-weight="700" fill="var(--econ-svg-text)">(E)</text>
      <text x="572" y="521" text-anchor="middle" font-size="11" font-weight="600" fill="var(--econ-svg-text)">
        {{ currencyLabel }}兌換數量（十億美元）
      </text>
      <!-- NCO = 0 guide line in C -->
      <line :x1="zeroNcoX" y1="315" :x2="zeroNcoX" y2="500" stroke="var(--econ-svg-grid-slate)" stroke-width="1" stroke-dasharray="3 3" />

      <!-- Baseline FX curves -->
      <line
        v-if="showBaseline && hasShift"
        :x1="xNCO(eqBase.nco)"
        y1="322"
        :x2="xNCO(eqBase.nco)"
        y2="500"
        stroke="var(--econ-svg-grid-slate)"
        stroke-width="2"
        stroke-dasharray="5 4"
      />
      <polyline
        v-if="showBaseline && hasShift"
        :points="nxBasePts"
        fill="none"
        stroke="var(--econ-svg-grid-slate)"
        stroke-width="2"
        stroke-dasharray="5 4"
      />

      <!-- Active FX vertical supply & NX demand -->
      <line
        :x1="xNCO(eqNow.nco)"
        y1="322"
        :x2="xNCO(eqNow.nco)"
        y2="500"
        stroke="#d97706"
        stroke-width="2.6"
      />
      <polyline :points="nxNowPts" fill="none" stroke="#4f46e5" stroke-width="2.6" />
      <text :x="xNCO(eqNow.nco) + 6" y="334" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">
        S<tspan dy="2" font-size="9">FX</tspan>
      </text>
      <text x="646" y="484" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">
        {{ params.pppMode ? 'D (PPP)' : 'D (NX)' }}
      </text>

      <!-- ================= SYNCHRONIZED GUIDE LINES ================= -->
      <!-- Baseline r1 & NCO1 dashed connectors -->
      <g v-if="showBaseline && hasShift">
        <line
          x1="65"
          :y1="yR(eqBase.r)"
          :x2="xNCO(eqBase.nco)"
          :y2="yR(eqBase.r)"
          stroke="var(--econ-svg-muted-slate)"
          stroke-width="1.2"
          stroke-dasharray="3 3"
        />
        <line
          :x1="xNCO(eqBase.nco)"
          :y1="yR(eqBase.r)"
          :x2="xNCO(eqBase.nco)"
          :y2="yE(eqBase.e)"
          stroke="var(--econ-svg-muted-slate)"
          stroke-width="1.2"
          stroke-dasharray="3 3"
        />
        <line
          x1="430"
          :y1="yE(eqBase.e)"
          :x2="xNCO(eqBase.nco)"
          :y2="yE(eqBase.e)"
          stroke="var(--econ-svg-muted-slate)"
          stroke-width="1.2"
          stroke-dasharray="3 3"
        />
        <circle :cx="xLF(eqBase.loanableFunds)" :cy="yR(eqBase.r)" r="4" fill="var(--econ-svg-muted-slate)" />
        <circle :cx="xNCO(eqBase.nco)" :cy="yR(eqBase.r)" r="4" fill="var(--econ-svg-muted-slate)" />
        <circle :cx="xNCO(eqBase.nco)" :cy="yE(eqBase.e)" r="4" fill="var(--econ-svg-muted-slate)" />
      </g>

      <!-- Active r* horizontal connector from Panel A to Panel B -->
      <line
        x1="65"
        :y1="yR(eqNow.r)"
        :x2="xNCO(eqNow.nco)"
        :y2="yR(eqNow.r)"
        stroke="#059669"
        stroke-width="1.6"
        stroke-dasharray="4 3"
      />
      <!-- Active NCO* vertical connector from Panel B down to Panel C -->
      <line
        :x1="xNCO(eqNow.nco)"
        :y1="yR(eqNow.r)"
        :x2="xNCO(eqNow.nco)"
        :y2="yE(eqNow.e)"
        stroke="#059669"
        stroke-width="1.6"
        stroke-dasharray="4 3"
      />
      <!-- Active E* horizontal line in Panel C -->
      <line
        x1="430"
        :y1="yE(eqNow.e)"
        :x2="xNCO(eqNow.nco)"
        :y2="yE(eqNow.e)"
        stroke="#059669"
        stroke-width="1.6"
        stroke-dasharray="4 3"
      />

      <!-- Equilibrium dots -->
      <circle :cx="xLF(eqNow.loanableFunds)" :cy="yR(eqNow.r)" r="5.5" fill="#059669" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
      <circle :cx="xNCO(eqNow.nco)" :cy="yR(eqNow.r)" r="5.5" fill="#059669" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
      <circle :cx="xNCO(eqNow.nco)" :cy="yE(eqNow.e)" r="5.5" fill="#059669" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />

      <!-- Axis value pills -->
      <text x="58" :y="yR(eqNow.r) + 4" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-emerald-text)">
        {{ eqNow.r.toFixed(1) }}%
      </text>
      <text x="424" :y="yE(eqNow.e) + 4" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-emerald-text)">
        {{ eqNow.e.toFixed(2) }}
      </text>
    </svg>
  </div>
</template>
