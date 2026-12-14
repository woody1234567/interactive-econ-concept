<script setup lang="ts">
import { computed, ref } from 'vue'
import { calcPortfolioStdDev, calcRiskReturnAllocation } from '~/utils/ch27Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// --- Part 1: Diversification of Firm-Specific Risk ---
const numStocks = ref(1)
const currentDiv = computed(() => calcPortfolioStdDev(numStocks.value))

const divChart = { w: 400, h: 240, padL: 52, padR: 20, padT: 20, padB: 42 }
const maxStocks = 40
const maxRisk = 55

const dx = (n: number) =>
  divChart.padL + (n / maxStocks) * (divChart.w - divChart.padL - divChart.padR)
const dy = (risk: number) =>
  divChart.h - divChart.padB - (risk / maxRisk) * (divChart.h - divChart.padT - divChart.padB)

const divCurvePath = computed(() => {
  const pts: string[] = []
  for (let n = 1; n <= maxStocks; n++) {
    const p = calcPortfolioStdDev(n)
    pts.push(`${n === 1 ? 'M' : 'L'} ${dx(n).toFixed(1)} ${dy(p.totalRisk).toFixed(1)}`)
  }
  return pts.join(' ')
})

const divMarketAreaPath = computed(() => {
  const y20 = dy(20).toFixed(1)
  const y0 = dy(0).toFixed(1)
  return `M ${dx(1).toFixed(1)} ${y20} L ${dx(maxStocks).toFixed(1)} ${y20} L ${dx(maxStocks).toFixed(1)} ${y0} L ${dx(1).toFixed(1)} ${y0} Z`
})

// --- Part 2: Risk-Return Trade-off ---
const stockSharePct = ref(50)
const alloc = computed(() => calcRiskReturnAllocation(stockSharePct.value))

const rrChart = { w: 400, h: 240, padL: 52, padR: 24, padT: 22, padB: 42 }
const maxStd = 24
const maxRet = 10

const rx = (std: number) =>
  rrChart.padL + (std / maxStd) * (rrChart.w - rrChart.padL - rrChart.padR)
const ry = (ret: number) =>
  rrChart.h - rrChart.padB - (ret / maxRet) * (rrChart.h - rrChart.padT - rrChart.padB)

const frontierMilestones = [0, 25, 50, 75, 100].map((pct) => ({
  pct,
  ...calcRiskReturnAllocation(pct)
}))

const resetAll = () => {
  numStocks.value = 1
  stockSharePct.value = 50
}
</script>

<template>
  <section
    id="sec-portfolio"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">核心工具 3 · 投資組合</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">分散風險 / 風險報酬權衡</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          分散投資與風險報酬權衡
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

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 安隆（Enron）破產的血淚教訓：為什麼不要把雞蛋放在同一個籃子？
      </div>
      2002 年，曾備受推崇的能源巨頭安隆公司因會計醜聞破產。最令人心碎的是數千名基層員工——他們不僅丟了工作，還因為把將近三分之二的退休金全數押在安隆股票上，畢生積蓄一夕歸零。
      財務金融將「不要把所有雞蛋放在同一個籃子」這句俗諺變成精確科學，稱為<strong>分散風險（Diversification）</strong>：用大量小型、彼此關聯度低的投資，取代單一孤注一擲的豪賭。
    </div>

    <!-- Part 1: Diversification Lab -->
    <div class="space-y-4">
      <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
        <UIcon name="i-lucide-layers" class="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
        互動實驗一：持股檔數如何消除個別企業風險？
      </h3>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <div class="lg:col-span-5 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-slate-700 dark:text-stone-300">投資組合持股家數（等權重）</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ numStocks }} 檔股票</span>
            </div>
            <USlider
              v-model="numStocks"
              :min="1"
              :max="40"
              :step="1"
              color="primary"
              @update:model-value="emit('complete')"
            />
            <div class="flex flex-wrap gap-1.5 pt-1">
              <UButton
                v-for="presetN in [1, 5, 10, 20, 40]"
                :key="presetN"
                size="xs"
                :variant="numStocks === presetN ? 'solid' : 'soft'"
                :color="numStocks === presetN ? 'primary' : 'neutral'"
                @click="numStocks = presetN; emit('complete')"
              >
                {{ presetN }} 檔
              </UButton>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
              <div class="text-xs text-slate-500 dark:text-stone-400">總風險（年報酬標準差）</div>
              <div class="text-lg sm:text-xl font-bold font-mono text-indigo-700 dark:text-indigo-300 mt-0.5">
                {{ currentDiv.totalRisk.toFixed(1) }}%
              </div>
            </div>
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
              <div class="text-xs text-slate-500 dark:text-stone-400">殘餘個別企業風險</div>
              <div class="text-lg sm:text-xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-0.5">
                +{{ currentDiv.firmSpecificRisk.toFixed(1) }}%
              </div>
            </div>
          </div>

          <UAlert
            color="primary"
            variant="subtle"
            icon="i-lucide-info"
            title="兩類風險的關鍵差異"
            :description="
              numStocks === 1
                ? '只買 1 檔股票時，年報酬標準差高達 49%。試著把持股增加到 10 檔，觀察風險如何瞬間減半！'
                : `持有 ${numStocks} 檔股票時，標準差已降至 ${currentDiv.totalRisk.toFixed(1)}%。分散投資幾乎消除了「個別企業風險（Firm-Specific Risk）」，但景氣衰退等影響所有公司的「市場風險（Market Risk，約 20%）」永遠無法靠買更多股票消除。`
            "
          />
        </div>

        <div class="lg:col-span-7 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span class="text-xs font-bold text-slate-700 dark:text-stone-300">持股家數越多，標準差快速下降並收斂至 20% 市場風險下限</span>
              <span class="text-xs text-slate-500 dark:text-stone-400">統計指標：標準差（Standard Deviation）</span>
            </div>
            <svg
              :viewBox="`0 0 ${divChart.w} ${divChart.h}`"
              class="w-full h-auto max-w-full select-none"
              role="img"
              aria-label="分散投資降低投資組合標準差曲線圖"
            >
              <!-- Market Risk Shaded Floor -->
              <path :d="divMarketAreaPath" fill="var(--econ-svg-area-amber)" fill-opacity="0.65" />

              <!-- Gridlines -->
              <g v-for="rTick in [0, 10, 20, 30, 40, 49]" :key="rTick">
                <line
                  :x1="divChart.padL"
                  :x2="divChart.w - divChart.padR"
                  :y1="dy(rTick)"
                  :y2="dy(rTick)"
                  :stroke="rTick === 20 ? '#d97706' : '#e7e5e4'"
                  :stroke-width="rTick === 20 ? 1.5 : 1"
                  :stroke-dasharray="rTick === 20 ? '5 4' : undefined"
                />
                <text
                  :x="divChart.padL - 8"
                  :y="dy(rTick) + 4"
                  text-anchor="end"
                  class="text-[11px] font-mono"
                  :class="rTick === 20 ? 'fill-amber-700 dark:fill-amber-300 font-bold' : 'fill-slate-500 dark:fill-stone-400'"
                >
                  {{ rTick }}%
                </text>
              </g>

              <!-- Axes -->
              <line
                :x1="divChart.padL"
                :y1="divChart.padT"
                :x2="divChart.padL"
                :y2="divChart.h - divChart.padB"
                stroke="var(--econ-svg-muted-slate)"
                stroke-width="1.5"
              />
              <line
                :x1="divChart.padL"
                :y1="divChart.h - divChart.padB"
                :x2="divChart.w - divChart.padR"
                :y2="divChart.h - divChart.padB"
                stroke="var(--econ-svg-muted-slate)"
                stroke-width="1.5"
              />

              <!-- X ticks -->
              <g v-for="nTick in [1, 10, 20, 30, 40]" :key="nTick">
                <text
                  :x="dx(nTick)"
                  :y="divChart.h - divChart.padB + 17"
                  text-anchor="middle"
                  class="fill-slate-600 dark:fill-stone-300 text-[11px] font-mono"
                >
                  {{ nTick }}
                </text>
              </g>
              <text
                :x="(divChart.padL + divChart.w - divChart.padR) / 2"
                :y="divChart.h - 6"
                text-anchor="middle"
                class="fill-slate-700 dark:fill-stone-200 text-[11px] font-semibold"
              >
                投資組合中的股票家數（N）
              </text>

              <!-- Zone annotations -->
              <text
                :x="dx(27)"
                :y="dy(10) + 4"
                text-anchor="middle"
                class="fill-amber-800 dark:fill-amber-300 text-[11px] font-bold"
              >
                無法消除的市場風險（約 20%）
              </text>
              <text
                :x="dx(22)"
                :y="dy(38)"
                text-anchor="middle"
                class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-semibold"
              >
                可透過分散消除的個別企業風險
              </text>

              <!-- Curve -->
              <path
                :d="divCurvePath"
                fill="none"
                stroke="#4f46e5"
                stroke-width="2.8"
                stroke-linecap="round"
              />

              <!-- Interactive Marker -->
              <line
                :x1="dx(numStocks)"
                :x2="dx(numStocks)"
                :y1="dy(currentDiv.totalRisk)"
                :y2="divChart.h - divChart.padB"
                stroke="#4f46e5"
                stroke-width="1.2"
                stroke-dasharray="3 3"
              />
              <circle
                :cx="dx(numStocks)"
                :cy="dy(currentDiv.totalRisk)"
                r="6"
                fill="#4f46e5"
                stroke="var(--econ-svg-point-stroke)"
                stroke-width="2"
              />
              <text
                :x="Math.min(divChart.w - 72, dx(numStocks) + 10)"
                :y="Math.max(divChart.padT + 14, dy(currentDiv.totalRisk) - 8)"
                class="fill-slate-900 dark:fill-stone-100 text-[11px] font-bold font-mono"
              >
                {{ currentDiv.totalRisk.toFixed(1) }}%
              </text>
            </svg>
          </div>
        </div>
      </div>
    </div>

    <hr class="border-stone-200 dark:border-stone-800" />

    <!-- Part 2: Risk-Return Trade-off -->
    <div class="space-y-4">
      <div>
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
          <UIcon name="i-lucide-scale" class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          互動實驗二：風險與報酬的權衡（Risk-Return Trade-off）
        </h3>
        <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 mt-1 leading-relaxed">
          過去兩百年的長期歷史顯示，分散後的股票組合平均每年提供約 <strong>8%</strong> 實質報酬率（標準差 <strong>20%</strong>），而短期政府公債或銀行定存等安全資產約提供 <strong>3%</strong> 實質報酬率（標準差 <strong>0%</strong>）。拖曳下方比例，打造屬於你的股債配置：
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <div class="lg:col-span-5 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-slate-700 dark:text-stone-300">股票配置比例</span>
              <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                股票 {{ alloc.stockSharePercent }}% / 安全資產 {{ alloc.safeSharePercent }}%
              </span>
            </div>
            <USlider
              v-model="stockSharePct"
              :min="0"
              :max="100"
              :step="5"
              color="success"
              @update:model-value="emit('complete')"
            />
            <div class="flex flex-wrap gap-1.5 pt-1">
              <UButton
                v-for="pct in [0, 25, 50, 75, 100]"
                :key="pct"
                size="xs"
                :variant="stockSharePct === pct ? 'solid' : 'soft'"
                :color="stockSharePct === pct ? 'success' : 'neutral'"
                @click="stockSharePct = pct; emit('complete')"
              >
                {{ pct }}% 股票
              </UButton>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-3">
              <div class="text-xs text-emerald-800 dark:text-emerald-300">預期年實質報酬率</div>
              <div class="text-lg sm:text-xl font-bold font-mono text-emerald-900 dark:text-emerald-200 mt-0.5">
                {{ alloc.expectedReturn.toFixed(2) }}%
              </div>
            </div>
            <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 p-3">
              <div class="text-xs text-amber-800 dark:text-amber-300">投資組合風險（標準差）</div>
              <div class="text-lg sm:text-xl font-bold font-mono text-amber-900 dark:text-amber-200 mt-0.5">
                {{ alloc.stdDev.toFixed(1) }}%
              </div>
            </div>
          </div>

          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 text-xs text-slate-700 dark:text-stone-300 space-y-1.5">
            <div class="font-bold text-slate-900 dark:text-stone-100">單年報酬率的 95% 波動區間（平均 ± 2 個標準差）</div>
            <div class="flex items-center justify-between font-mono text-sm font-bold pt-1">
              <span class="text-rose-600 dark:text-rose-400">{{ alloc.range95Low.toFixed(1) }}%（偏空年）</span>
              <span class="text-slate-400 dark:text-stone-500">↔</span>
              <span class="text-emerald-600 dark:text-emerald-400">+{{ alloc.range95High.toFixed(1) }}%（偏多年）</span>
            </div>
            <p class="text-[11px] text-slate-500 dark:text-stone-400 leading-relaxed">
              這項權衡本身並未規定「唯一正確答案」——最佳配置取決於個人對風險的厭惡程度與投資年期，但高預期報酬必然伴隨更大的短線震盪。
            </p>
          </div>
        </div>

        <div class="lg:col-span-7 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span class="text-xs font-bold text-slate-700 dark:text-stone-300">股債配置線性前緣：提高股票比重會同時拉高報酬與風險</span>
            </div>
            <svg
              :viewBox="`0 0 ${rrChart.w} ${rrChart.h}`"
              class="w-full h-auto max-w-full select-none"
              role="img"
              aria-label="風險與報酬權衡圖表"
            >
              <!-- Gridlines -->
              <g v-for="retTick in [0, 3, 5, 8, 10]" :key="retTick">
                <line
                  :x1="rrChart.padL"
                  :x2="rrChart.w - rrChart.padR"
                  :y1="ry(retTick)"
                  :y2="ry(retTick)"
                  stroke="var(--econ-svg-grid)"
                  stroke-width="1"
                />
                <text
                  :x="rrChart.padL - 8"
                  :y="ry(retTick) + 4"
                  text-anchor="end"
                  class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono"
                >
                  {{ retTick }}%
                </text>
              </g>

              <!-- Axes -->
              <line
                :x1="rrChart.padL"
                :y1="rrChart.padT"
                :x2="rrChart.padL"
                :y2="rrChart.h - rrChart.padB"
                stroke="var(--econ-svg-muted-slate)"
                stroke-width="1.5"
              />
              <line
                :x1="rrChart.padL"
                :y1="rrChart.h - rrChart.padB"
                :x2="rrChart.w - rrChart.padR"
                :y2="rrChart.h - rrChart.padB"
                stroke="var(--econ-svg-muted-slate)"
                stroke-width="1.5"
              />

              <!-- X ticks -->
              <g v-for="stdTick in [0, 5, 10, 15, 20]" :key="stdTick">
                <text
                  :x="rx(stdTick)"
                  :y="rrChart.h - rrChart.padB + 17"
                  text-anchor="middle"
                  class="fill-slate-600 dark:fill-stone-300 text-[11px] font-mono"
                >
                  {{ stdTick }}%
                </text>
              </g>
              <text
                :x="(rrChart.padL + rrChart.w - rrChart.padR) / 2"
                :y="rrChart.h - 6"
                text-anchor="middle"
                class="fill-slate-700 dark:fill-stone-200 text-[11px] font-semibold"
              >
                風險（投資組合報酬標準差 %）
              </text>

              <!-- Trade-off Line -->
              <line
                :x1="rx(0)"
                :y1="ry(3)"
                :x2="rx(20)"
                :y2="ry(8)"
                stroke="#059669"
                stroke-width="2.8"
                stroke-linecap="round"
              />

              <!-- Milestone dots -->
              <g v-for="m in frontierMilestones" :key="m.pct">
                <circle
                  :cx="rx(m.stdDev)"
                  :cy="ry(m.expectedReturn)"
                  r="4"
                  fill="var(--econ-svg-surface)"
                  stroke="#059669"
                  stroke-width="2"
                />
                <text
                  :x="rx(m.stdDev)"
                  :y="ry(m.expectedReturn) - 10"
                  text-anchor="middle"
                  class="fill-slate-600 dark:fill-stone-300 text-[10px] font-semibold"
                >
                  {{ m.pct === 0 ? '無股票' : `${m.pct}%` }}
                </text>
              </g>

              <!-- Current interactive point -->
              <line
                :x1="rx(alloc.stdDev)"
                :x2="rx(alloc.stdDev)"
                :y1="ry(alloc.expectedReturn)"
                :y2="rrChart.h - rrChart.padB"
                stroke="#4f46e5"
                stroke-width="1.2"
                stroke-dasharray="3 3"
              />
              <circle
                :cx="rx(alloc.stdDev)"
                :cy="ry(alloc.expectedReturn)"
                r="6.5"
                fill="#4f46e5"
                stroke="var(--econ-svg-point-stroke)"
                stroke-width="2"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
