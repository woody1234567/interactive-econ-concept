<script setup lang="ts">
import {
  HOTDOG_HAMBURGER_DEFAULT,
  PURE_QUANTITY_PRESET,
  PURE_PRICE_PRESET,
  US_REAL_GDP_SERIES,
  US_RECESSIONS,
  computeMacroEconomySeries,
  formatCh23Usd,
  type TwoGoodYearData
} from '~/utils/ch23Economy'

const emit = defineEmits<{ (e: 'complete'): void }>()

const rows = ref<TwoGoodYearData[]>(HOTDOG_HAMBURGER_DEFAULT.map((r) => ({ ...r })))
const baseYear = ref<number>(2013)
const selectedRecessionId = ref<string>(US_RECESSIONS[US_RECESSIONS.length - 1].id)

const series = computed(() => computeMacroEconomySeries(rows.value, baseYear.value))

const maxGdp = computed(() => {
  const vals = series.value.flatMap((r) => [r.nominalGdp, r.realGdp])
  return Math.max(400, ...vals)
})

const maxDeflator = computed(() => {
  const vals = series.value.map((r) => r.gdpDeflator)
  return Math.max(150, ...vals)
})

// Chart geometry for Nominal vs Real GDP grouped bars
const barGroups = computed(() => {
  const chartHeight = 140
  const baseY = 165
  return series.value.map((r, idx) => {
    const cx = 90 + idx * 125
    const nomH = (r.nominalGdp / maxGdp.value) * chartHeight
    const realH = (r.realGdp / maxGdp.value) * chartHeight
    return {
      ...r,
      cx,
      nomY: baseY - nomH,
      nomH,
      realY: baseY - realH,
      realH
    }
  })
})

// Chart geometry for Deflator line
const deflatorPoints = computed(() => {
  const chartHeight = 120
  const baseY = 155
  return series.value.map((r, idx) => {
    const x = 90 + idx * 125
    const y = baseY - (r.gdpDeflator / maxDeflator.value) * chartHeight
    return { ...r, x, y }
  })
})

const deflatorPolyline = computed(() =>
  deflatorPoints.value.map((p) => `${p.x},${p.y}`).join(' ')
)

// Historical U.S. Real GDP SVG path (1965-2012)
const histMinYear = 1965
const histMaxYear = 2012
const histMaxGdp = 15000

const histX = (year: number) => 48 + ((year - histMinYear) / (histMaxYear - histMinYear)) * 412
const histY = (gdp: number) => 175 - (gdp / histMaxGdp) * 145

const histPolyline = computed(() =>
  US_REAL_GDP_SERIES.map((p) => `${histX(p.year).toFixed(1)},${histY(p.realGdpBillions2005).toFixed(1)}`).join(' ')
)

const selectedRecession = computed(
  () => US_RECESSIONS.find((r) => r.id === selectedRecessionId.value) ?? US_RECESSIONS[0]
)

function applyPreset(preset: 'default' | 'pure-qty' | 'pure-price') {
  if (preset === 'default') {
    rows.value = HOTDOG_HAMBURGER_DEFAULT.map((r) => ({ ...r }))
  } else if (preset === 'pure-qty') {
    rows.value = PURE_QUANTITY_PRESET.map((r) => ({ ...r }))
  } else {
    rows.value = PURE_PRICE_PRESET.map((r) => ({ ...r }))
  }
  baseYear.value = 2013
  emit('complete')
}

function setBaseYear(year: number) {
  baseYear.value = year
  emit('complete')
}

function resetDefaults() {
  applyPreset('default')
  selectedRecessionId.value = US_RECESSIONS[US_RECESSIONS.length - 1].id
}
</script>

<template>
  <section
    id="sec-real-nominal"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">核心模型 · 剔除物價干擾</UBadge>
          <UBadge color="secondary" variant="soft" size="sm">GDP 平減指數與通膨率</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          名目 GDP、實質 GDP 與平減指數實驗室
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
    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 迷你熱狗漢堡國真的變有錢六倍了嗎？
      </div>
      想像一個只生產「熱狗」與「漢堡」的迷你經濟體：2013 年總支出是 <strong>$200</strong>，到了 2015 年卻暴增到 <strong>$1,200</strong>！這代表國民享受到的商品真的變多六倍嗎？其實不然——因為總支出上升有兩種可能：<strong>產量增加</strong>，或者只是<strong>物價變貴</strong>。經濟學家因此將 GDP 拆成以當期價格計算的<strong>名目 GDP（Nominal GDP）</strong>，以及固定以基期年價格計算、只反映產量變化的<strong>實質 GDP（Real GDP）</strong>；兩者相除再乘以 100，就得到純粹衡量物價水準的<strong>GDP 平減指數（GDP Deflator）</strong>。
    </div>

    <!-- Preset Scenarios & Base Year Selector -->
    <div class="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-3.5">
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-xs font-bold text-slate-600 dark:text-stone-400">情境預設：</span>
        <UButton size="xs" variant="soft" color="primary" @click="applyPreset('default')">
          價量齊揚（標準範例）
        </UButton>
        <UButton size="xs" variant="soft" color="success" @click="applyPreset('pure-qty')">
          純產量成長（物價不變）
        </UButton>
        <UButton size="xs" variant="soft" color="error" @click="applyPreset('pure-price')">
          純物價通膨（產量不變）
        </UButton>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <span class="text-xs font-bold text-slate-600 dark:text-stone-400">基期年（Base Year）：</span>
        <UButton
          v-for="r in rows"
          :key="r.year"
          size="xs"
          :color="baseYear === r.year ? 'primary' : 'neutral'"
          :variant="baseYear === r.year ? 'solid' : 'outline'"
          @click="setBaseYear(r.year)"
        >
          {{ r.year }}
        </UButton>
      </div>
    </div>

    <!-- Interactive Year Inputs + Dual Charts -->
    <div class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Editable Year Sliders -->
      <div class="lg:col-span-5 min-w-0 space-y-3">
        <div
          v-for="row in rows"
          :key="row.year"
          class="rounded-xl border p-3.5 space-y-2.5"
          :class="baseYear === row.year ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/40 dark:bg-indigo-950/30' : 'border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50'"
        >
          <div class="flex items-center justify-between">
            <span class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ row.year }} 年價量設定</span>
            <UBadge v-if="baseYear === row.year" color="primary" variant="solid" size="xs">基期年</UBadge>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="space-y-1">
              <div class="flex justify-between text-xs">
                <span class="text-slate-600 dark:text-stone-400">熱狗價格</span>
                <span class="font-bold text-amber-700 dark:text-amber-300">${{ row.priceA }}</span>
              </div>
              <USlider v-model="row.priceA" :min="1" :max="6" :step="1" color="secondary" @update:model-value="emit('complete')" />
            </div>
            <div class="space-y-1">
              <div class="flex justify-between text-xs">
                <span class="text-slate-600 dark:text-stone-400">熱狗產量</span>
                <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ row.qtyA }} 個</span>
              </div>
              <USlider v-model="row.qtyA" :min="50" :max="300" :step="25" color="primary" @update:model-value="emit('complete')" />
            </div>
            <div class="space-y-1">
              <div class="flex justify-between text-xs">
                <span class="text-slate-600 dark:text-stone-400">漢堡價格</span>
                <span class="font-bold text-amber-700 dark:text-amber-300">${{ row.priceB }}</span>
              </div>
              <USlider v-model="row.priceB" :min="1" :max="8" :step="1" color="secondary" @update:model-value="emit('complete')" />
            </div>
            <div class="space-y-1">
              <div class="flex justify-between text-xs">
                <span class="text-slate-600 dark:text-stone-400">漢堡產量</span>
                <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ row.qtyB }} 個</span>
              </div>
              <USlider v-model="row.qtyB" :min="25" :max="250" :step="25" color="primary" @update:model-value="emit('complete')" />
            </div>
          </div>
        </div>
      </div>

      <!-- Dual SVG Charts & Live Table -->
      <div class="lg:col-span-7 min-w-0 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <!-- SVG 1: Nominal vs Real GDP -->
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3">
            <div class="text-xs font-bold text-slate-700 dark:text-stone-300 mb-1.5 flex items-center justify-between">
              <span>名目 vs. 實質 GDP</span>
              <span class="text-[11px] font-normal text-slate-500 dark:text-stone-400">基期 {{ baseYear }}</span>
            </div>
            <svg viewBox="0 0 430 205" class="w-full h-auto max-w-full select-none" role="img" aria-label="名目與實質GDP對照長條圖">
              <line x1="36" y1="165" x2="410" y2="165" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
              <g v-for="g in barGroups" :key="g.year">
                <!-- Nominal Bar -->
                <rect :x="g.cx - 34" :y="g.nomY" width="30" :height="Math.max(2, g.nomH)" rx="4" fill="#6366f1" />
                <text :x="g.cx - 19" :y="Math.max(14, g.nomY - 5)" text-anchor="middle" class="fill-indigo-800 dark:fill-indigo-300 font-bold" style="font-size: 11px;">
                  ${{ g.nominalGdp }}
                </text>

                <!-- Real Bar -->
                <rect :x="g.cx + 4" :y="g.realY" width="30" :height="Math.max(2, g.realH)" rx="4" fill="#10b981" />
                <text :x="g.cx + 19" :y="Math.max(14, g.realY - 5)" text-anchor="middle" class="fill-emerald-800 dark:fill-emerald-300 font-bold" style="font-size: 11px;">
                  ${{ g.realGdp }}
                </text>

                <text :x="g.cx" y="186" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 font-bold" style="font-size: 12px;">
                  {{ g.year }}
                </text>
              </g>
              <!-- Legend -->
              <rect x="115" y="192" width="10" height="10" rx="2" fill="#6366f1" />
              <text x="130" y="201" class="fill-slate-600 dark:fill-stone-300" style="font-size: 11px;">名目 GDP</text>
              <rect x="225" y="192" width="10" height="10" rx="2" fill="#10b981" />
              <text x="240" y="201" class="fill-slate-600 dark:fill-stone-300" style="font-size: 11px;">實質 GDP</text>
            </svg>
          </div>

          <!-- SVG 2: GDP Deflator -->
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3">
            <div class="text-xs font-bold text-slate-700 dark:text-stone-300 mb-1.5 flex items-center justify-between">
              <span>GDP 平減指數走勢</span>
              <span class="text-[11px] font-normal text-slate-500 dark:text-stone-400">基期恆為 100</span>
            </div>
            <svg viewBox="0 0 430 205" class="w-full h-auto max-w-full select-none" role="img" aria-label="GDP平減指數折線圖">
              <line x1="36" y1="155" x2="410" y2="155" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
              <!-- Base 100 reference line -->
              <line
                x1="36"
                :y1="155 - (100 / maxDeflator) * 120"
                x2="410"
                :y2="155 - (100 / maxDeflator) * 120"
                stroke="var(--econ-svg-grid-slate)"
                stroke-dasharray="4 3"
                stroke-width="1.2"
              />
              <polyline
                :points="deflatorPolyline"
                fill="none"
                stroke="#f59e0b"
                stroke-width="3"
                stroke-linejoin="round"
              />
              <g v-for="p in deflatorPoints" :key="p.year">
                <circle :cx="p.x" :cy="p.y" r="6" fill="#f59e0b" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />
                <text :x="p.x" :y="Math.max(16, p.y - 12)" text-anchor="middle" class="fill-amber-900 dark:fill-amber-200 font-bold" style="font-size: 12px;">
                  {{ Math.round(p.gdpDeflator) }}
                </text>
                <text :x="p.x" y="176" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 font-bold" style="font-size: 12px;">
                  {{ p.year }}
                </text>
                <text
                  v-if="p.inflationRatePct !== null"
                  :x="p.x"
                  y="194"
                  text-anchor="middle"
                  class="fill-rose-700 dark:fill-rose-300 font-semibold"
                  style="font-size: 11px;"
                >
                  通膨 {{ p.inflationRatePct >= 0 ? '+' : '' }}{{ p.inflationRatePct.toFixed(0) }}%
                </text>
              </g>
            </svg>
          </div>
        </div>

        <!-- Summary Calculation Table -->
        <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
          <table class="w-full text-left text-xs sm:text-sm border-collapse">
            <thead class="bg-stone-50 dark:bg-stone-800/60 text-slate-600 dark:text-stone-400">
              <tr class="border-b border-stone-200 dark:border-stone-800">
                <th class="py-2 px-3 font-semibold">年份</th>
                <th class="py-2 px-3 font-semibold text-right">名目 GDP</th>
                <th class="py-2 px-3 font-semibold text-right">實質 GDP</th>
                <th class="py-2 px-3 font-semibold text-right">平減指數</th>
                <th class="py-2 px-3 font-semibold text-right">實質成長率</th>
                <th class="py-2 px-3 font-semibold text-right">通膨率</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in series" :key="r.year" class="border-b border-stone-100 dark:border-stone-800/80 last:border-b-0">
                <td class="py-2 px-3 font-bold text-slate-900 dark:text-stone-100">
                  {{ r.year }}
                  <span v-if="r.year === baseYear" class="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">(基期)</span>
                </td>
                <td class="py-2 px-3 text-right font-semibold text-indigo-700 dark:text-indigo-300">{{ formatCh23Usd(r.nominalGdp) }}</td>
                <td class="py-2 px-3 text-right font-semibold text-emerald-700 dark:text-emerald-300">{{ formatCh23Usd(r.realGdp) }}</td>
                <td class="py-2 px-3 text-right font-bold text-amber-800 dark:text-amber-300">{{ r.gdpDeflator.toFixed(1) }}</td>
                <td class="py-2 px-3 text-right text-slate-700 dark:text-stone-300">
                  {{ r.realGrowthPct === null ? '—' : `${r.realGrowthPct >= 0 ? '+' : ''}${r.realGrowthPct.toFixed(1)}%` }}
                </td>
                <td class="py-2 px-3 text-right font-semibold text-rose-700 dark:text-rose-300">
                  {{ r.inflationRatePct === null ? '—' : `${r.inflationRatePct >= 0 ? '+' : ''}${r.inflationRatePct.toFixed(1)}%` }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Historical Real GDP & Recessions Timeline -->
    <div class="mt-6 border-t border-stone-200 dark:border-stone-800 pt-5 space-y-3">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
            長期成長與短期景氣衰退：1965–2012 年美國實質 GDP 軌跡
          </h3>
          <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400">
            實質 GDP 在近半世紀間年均成長約 <strong>3%</strong>（規模擴大近四倍），但偶爾會被紅灰陰影標示的<strong>景氣衰退（Recessions，經驗法則為連續兩季實質 GDP 下滑）</strong>打斷。點擊衰退按鈕檢視歷史背景：
          </p>
        </div>
      </div>

      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="rec in US_RECESSIONS"
          :key="rec.id"
          size="xs"
          :color="selectedRecessionId === rec.id ? 'error' : 'neutral'"
          :variant="selectedRecessionId === rec.id ? 'solid' : 'outline'"
          @click="selectedRecessionId = rec.id; emit('complete')"
        >
          {{ rec.label }} 衰退
        </UButton>
      </div>

      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <svg viewBox="0 0 480 205" class="w-full h-auto max-w-full select-none" role="img" aria-label="美國實質GDP長期趨勢與衰退期圖表">
          <!-- Shaded recession bars -->
          <rect
            v-for="rec in US_RECESSIONS"
            :key="rec.id"
            :x="histX(rec.startYear)"
            y="20"
            :width="Math.max(4, histX(rec.endYear) - histX(rec.startYear))"
            height="155"
            :fill="selectedRecessionId === rec.id ? '#fda4af' : '#fecdd3'"
            :opacity="selectedRecessionId === rec.id ? 0.85 : 0.45"
            class="cursor-pointer transition-opacity"
            @click="selectedRecessionId = rec.id; emit('complete')"
          />

          <!-- Y-axis gridlines -->
          <g v-for="tick in [0, 5000, 10000, 15000]" :key="tick">
            <line x1="48" :y1="histY(tick)" x2="462" :y2="histY(tick)" stroke="var(--econ-svg-grid-slate)" stroke-width="1" />
            <text x="42" :y="histY(tick) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" style="font-size: 11px;">
              {{ tick === 0 ? '0' : `${tick / 1000}T` }}
            </text>
          </g>

          <!-- Real GDP Curve -->
          <polyline
            :points="histPolyline"
            fill="none"
            stroke="#2563eb"
            stroke-width="2.8"
            stroke-linejoin="round"
          />

          <!-- X-axis labels -->
          <text
            v-for="yr in [1965, 1975, 1985, 1995, 2005, 2012]"
            :key="yr"
            :x="histX(yr)"
            y="194"
            text-anchor="middle"
            class="fill-slate-600 dark:fill-stone-300 font-medium"
            style="font-size: 11px;"
          >
            {{ yr }}
          </text>
          <text x="54" y="34" class="fill-blue-800 dark:fill-blue-300 font-bold" style="font-size: 11px;">
            實質 GDP（2005 年固定幣值，兆美元）
          </text>
        </svg>

        <div class="mt-2 rounded-lg bg-rose-50/70 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/70 px-3 py-2 text-xs sm:text-sm text-rose-900 dark:text-rose-200">
          <strong>{{ selectedRecession.label }} 衰退期：</strong>{{ selectedRecession.summary }}
        </div>
      </div>
    </div>
  </section>
</template>
