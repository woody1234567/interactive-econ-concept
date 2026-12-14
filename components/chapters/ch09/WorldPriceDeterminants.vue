<script setup lang="ts">
import {
  ISOLAND_TEXTILE_MARKET,
  calculateFreeTradeWelfare,
  formatMoney
} from '~/utils/ch09Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const worldPrice = ref<number>(60)
const activePreset = ref<'autarky' | 'exporter' | 'importer'>('autarky')

const market = ISOLAND_TEXTILE_MARKET
const result = computed(() => calculateFreeTradeWelfare(market, worldPrice.value))

// SVG coordinate mapping for Q in [0, 80], P in [0, 100]
const PAD_L = 52
const PAD_R = 26
const PAD_T = 24
const PAD_B = 42
const W = 420
const H = 290
const PLOT_W = W - PAD_L - PAD_R
const PLOT_H = H - PAD_T - PAD_B
const MAX_Q = 80
const MAX_P = 100

const xOf = (q: number) => PAD_L + (q / MAX_Q) * PLOT_W
const yOf = (p: number) => PAD_T + (1 - p / MAX_P) * PLOT_H

const demandLine = computed(() => ({
  x1: xOf(0),
  y1: yOf(100),
  x2: xOf(80),
  y2: yOf(20)
}))

const supplyLine = computed(() => ({
  x1: xOf(0),
  y1: yOf(20),
  x2: xOf(80),
  y2: yOf(100)
}))

const autarkyX = computed(() => xOf(result.value.autarky.quantity))
const autarkyY = computed(() => yOf(result.value.autarky.price))
const worldY = computed(() => yOf(worldPrice.value))
const qdX = computed(() => xOf(Math.min(MAX_Q, result.value.domesticDemandQty)))
const qsX = computed(() => xOf(Math.min(MAX_Q, result.value.domesticSupplyQty)))

const roleBadge = computed(() => {
  if (result.value.role === 'exporter') {
    return { label: '出口國（Exporter）', color: 'success' as const, icon: 'i-lucide-arrow-up-right' }
  }
  if (result.value.role === 'importer') {
    return { label: '進口國（Importer）', color: 'primary' as const, icon: 'i-lucide-arrow-down-left' }
  }
  return { label: '封閉均衡（無貿易）', color: 'neutral' as const, icon: 'i-lucide-scale' }
})

function applyPreset(preset: 'autarky' | 'exporter' | 'importer') {
  activePreset.value = preset
  if (preset === 'autarky') worldPrice.value = 60
  if (preset === 'exporter') worldPrice.value = 80
  if (preset === 'importer') worldPrice.value = 40
  emit('complete')
}

function handleSliderChange() {
  if (worldPrice.value === 60) activePreset.value = 'autarky'
  else if (worldPrice.value > 60) activePreset.value = 'exporter'
  else activePreset.value = 'importer'
  emit('complete')
}

function resetDefaults() {
  applyPreset('autarky')
}

// Mini Quick Check: Autarka wool suits
const autarkaChoice = ref<'import' | 'export' | null>(null)
function chooseAutarka(choice: 'import' | 'export') {
  autarkaChoice.value = choice
  emit('complete')
}
</script>

<template>
  <section id="sec-world-price" class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">核心概念 · 貿易決定因素</UBadge>
          <UBadge :color="roleBadge.color" variant="soft" size="sm">
            <UIcon :name="roleBadge.icon" class="w-3.5 h-3.5 mr-1" />
            {{ roleBadge.label }}
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          孤島國的抉擇：世界價格與比較利益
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

    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 翻開衣領標籤與孤島國的三大政策考題
      </div>
      翻開你身上衣服的領標，八成會看到「Made in 某個外國」。一個世紀前，紡織與成衣曾是許多已開發國家的主力產業，如今卻大多依賴進口。想像一個長期禁止進出口的虛擬國家——<strong>孤島國（Isoland）</strong>。剛上任的新總統打算打破封閉、開放紡織品貿易，並請經濟顧問團先回答三個問題：<strong>（1）開放後國內價格與產量怎麼變？（2）誰會獲利、誰會受損？（3）政府該不該課徵關稅？</strong>
    </div>

    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Left controls & insights -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">
                世界價格（World Price, P<sub>W</sub>）
              </span>
              <span class="text-sm font-bold text-indigo-700 dark:text-indigo-300 tabular-nums">
                {{ formatMoney(worldPrice) }} / 件
              </span>
            </div>
            <USlider
              v-model="worldPrice"
              :min="25"
              :max="95"
              :step="5"
              color="primary"
              class="w-full"
              @update:model-value="handleSliderChange"
            />
            <div class="mt-1 flex justify-between text-xs text-slate-500 dark:text-stone-400">
              <span>$25（遠低於國內）</span>
              <span>$60（國內均衡）</span>
              <span>$95（遠高於國內）</span>
            </div>
          </div>

          <div>
            <p class="text-xs font-medium text-slate-600 dark:text-stone-400 mb-2">一鍵切換貿易情境：</p>
            <div class="flex flex-wrap gap-2">
              <UButton
                size="xs"
                :variant="activePreset === 'autarky' ? 'solid' : 'soft'"
                color="neutral"
                @click="applyPreset('autarky')"
              >
                封閉均衡（P<sub>W</sub> = $60）
              </UButton>
              <UButton
                size="xs"
                :variant="activePreset === 'exporter' ? 'solid' : 'soft'"
                color="success"
                @click="applyPreset('exporter')"
              >
                成為出口國（P<sub>W</sub> = $80）
              </UButton>
              <UButton
                size="xs"
                :variant="activePreset === 'importer' ? 'solid' : 'soft'"
                color="primary"
                @click="applyPreset('importer')"
              >
                成為進口國（P<sub>W</sub> = $40）
              </UButton>
            </div>
          </div>
        </div>

        <!-- Dynamic KPIs -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">國內封閉均衡價</div>
            <div class="mt-1 text-base sm:text-lg font-bold text-slate-900 dark:text-stone-100 tabular-nums">
              {{ formatMoney(result.autarky.price) }}
            </div>
            <div class="text-xs text-slate-500 dark:text-stone-400">反映國內機會成本</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">
              {{ result.role === 'exporter' ? '出口量（Exports）' : result.role === 'importer' ? '進口量（Imports）' : '貿易量' }}
            </div>
            <div
              class="mt-1 text-base sm:text-lg font-bold tabular-nums"
              :class="result.role === 'exporter' ? 'text-emerald-700 dark:text-emerald-300' : result.role === 'importer' ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-700 dark:text-stone-300'"
            >
              {{ result.tradeVolume }} 單位
            </div>
            <div class="text-xs text-slate-500 dark:text-stone-400">
              供給 {{ result.domesticSupplyQty }} / 需求 {{ result.domesticDemandQty }}
            </div>
          </div>
        </div>

        <!-- Comparative advantage explanation -->
        <UAlert
          :color="result.role === 'exporter' ? 'success' : result.role === 'importer' ? 'primary' : 'neutral'"
          variant="subtle"
          :icon="roleBadge.icon"
          :title="
            result.role === 'exporter'
              ? '孤島國擁有比較利益 → 轉為出口國'
              : result.role === 'importer'
                ? '世界他國擁有比較利益 → 轉為進口國'
                : '國內價格等於世界價格 → 維持封閉均衡'
          "
          :description="
            result.role === 'exporter'
              ? `開放前國內價 ($60) 低於世界價 (${formatMoney(worldPrice)})，代表孤島國生產紡織品的機會成本較低。國內廠商會爭相賣到海外，使國內供給量 (${result.domesticSupplyQty}) 大於國內需求量 (${result.domesticDemandQty})，差額 ${result.exports} 單位即為出口量。`
              : result.role === 'importer'
                ? `開放前國內價 ($60) 高於世界價 (${formatMoney(worldPrice)})，代表外國生產紡織品的機會成本較低。國內消費者會轉買便宜的外國貨，使國內需求量 (${result.domesticDemandQty}) 大於國內供給量 (${result.domesticSupplyQty})，差額 ${result.imports} 單位即為進口量。`
                : '當市場完全封閉時，國內均衡價格由國內供需決定（$60，成交 40 單位）。向右或向左拖曳「世界價格」滑桿，觀察比較利益如何決定進出口方向！'
          "
        />
      </div>

      <!-- Right SVG Diagram -->
      <div class="lg:col-span-7 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">孤島國紡織品市場供需圖</span>
            <div class="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-stone-400">
              <span class="inline-flex items-center gap-1">
                <span class="w-3 h-0.5 bg-indigo-600 inline-block" /> 國內需求
              </span>
              <span class="inline-flex items-center gap-1">
                <span class="w-3 h-0.5 bg-amber-600 inline-block" /> 國內供給
              </span>
              <span class="inline-flex items-center gap-1">
                <span class="w-3 h-0.5 bg-rose-600 inline-block" /> 世界價格 P<sub>W</sub>
              </span>
            </div>
          </div>

          <svg viewBox="0 0 420 290" class="w-full h-auto max-w-full select-none" role="img" aria-label="孤島國紡織品市場世界價格與比較利益圖">
            <!-- Grid lines -->
            <g stroke="var(--econ-svg-grid)" stroke-width="1">
              <line v-for="p in [20, 40, 60, 80, 100]" :key="`gp-${p}`" :x1="PAD_L" :y1="yOf(p)" :x2="W - PAD_R" :y2="yOf(p)" stroke-dasharray="3 3" />
              <line v-for="q in [20, 40, 60, 80]" :key="`gq-${q}`" :x1="xOf(q)" :y1="PAD_T" :x2="xOf(q)" :y2="H - PAD_B" stroke-dasharray="3 3" />
            </g>

            <!-- Autarky CS & PS triangles when in autarky -->
            <polygon
              v-if="result.role === 'autarky'"
              :points="`${xOf(0)},${yOf(100)} ${autarkyX},${autarkyY} ${xOf(0)},${autarkyY}`"
              fill="#6366f1"
              fill-opacity="0.14"
            />
            <polygon
              v-if="result.role === 'autarky'"
              :points="`${xOf(0)},${yOf(20)} ${autarkyX},${autarkyY} ${xOf(0)},${autarkyY}`"
              fill="#f59e0b"
              fill-opacity="0.16"
            />

            <!-- Trade volume highlight band -->
            <g v-if="result.role !== 'autarky'">
              <line
                :x1="Math.min(qdX, qsX)"
                :y1="worldY"
                :x2="Math.max(qdX, qsX)"
                :y2="worldY"
                :stroke="result.role === 'exporter' ? '#059669' : '#4f46e5'"
                stroke-width="5"
                stroke-linecap="round"
              />
              <!-- Vertical drop lines to Q_D and Q_S -->
              <line :x1="qdX" :y1="worldY" :x2="qdX" :y2="H - PAD_B" stroke="#4f46e5" stroke-width="1.2" stroke-dasharray="4 3" />
              <line :x1="qsX" :y1="worldY" :x2="qsX" :y2="H - PAD_B" stroke="#d97706" stroke-width="1.2" stroke-dasharray="4 3" />
            </g>

            <!-- Axes -->
            <line :x1="PAD_L" :y1="PAD_T" :x2="PAD_L" :y2="H - PAD_B" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line :x1="PAD_L" :y1="H - PAD_B" :x2="W - PAD_R" :y2="H - PAD_B" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

            <!-- Axis ticks & labels -->
            <g fill="var(--econ-svg-muted-slate)" font-size="11" text-anchor="end">
              <text v-for="p in [20, 40, 60, 80, 100]" :key="`tp-${p}`" :x="PAD_L - 6" :y="yOf(p) + 4">${{ p }}</text>
            </g>
            <g fill="var(--econ-svg-muted-slate)" font-size="11" text-anchor="middle">
              <text v-for="q in [0, 20, 40, 60, 80]" :key="`tq-${q}`" :x="xOf(q)" :y="H - PAD_B + 16">{{ q }}</text>
            </g>
            <text :x="PAD_L - 8" :y="PAD_T - 8" fill="var(--econ-svg-text)" font-size="11" font-weight="600" text-anchor="start">價格 (P)</text>
            <text :x="W - PAD_R" :y="H - 6" fill="var(--econ-svg-text)" font-size="11" font-weight="600" text-anchor="end">紡織品數量 (Q)</text>

            <!-- Domestic Demand & Supply -->
            <line :x1="demandLine.x1" :y1="demandLine.y1" :x2="demandLine.x2" :y2="demandLine.y2" stroke="#4f46e5" stroke-width="2.5" />
            <line :x1="supplyLine.x1" :y1="supplyLine.y1" :x2="supplyLine.x2" :y2="supplyLine.y2" stroke="#d97706" stroke-width="2.5" />
            <text :x="xOf(70)" :y="yOf(24)" fill="var(--econ-svg-indigo-text)" font-size="11" font-weight="700">國內需求 D</text>
            <text :x="xOf(62)" :y="yOf(92)" fill="var(--econ-svg-amber-text)" font-size="11" font-weight="700">國內供給 S</text>

            <!-- Autarky equilibrium point & guide -->
            <line :x1="PAD_L" :y1="autarkyY" :x2="autarkyX" :y2="autarkyY" stroke="var(--econ-svg-muted-slate)" stroke-width="1.2" stroke-dasharray="4 3" />
            <line :x1="autarkyX" :y1="autarkyY" :x2="autarkyX" :y2="H - PAD_B" stroke="var(--econ-svg-muted-slate)" stroke-width="1.2" stroke-dasharray="4 3" />
            <circle :cx="autarkyX" :cy="autarkyY" r="4.5" fill="var(--econ-svg-text)" />

            <!-- Autarky area labels -->
            <g v-if="result.role === 'autarky'" font-size="11" font-weight="600">
              <text :x="xOf(12)" :y="yOf(72)" fill="var(--econ-svg-indigo-text)">消費者剩餘</text>
              <text :x="xOf(12)" :y="yOf(46)" fill="var(--econ-svg-amber-text)">生產者剩餘</text>
            </g>

            <!-- World Price Line -->
            <line :x1="PAD_L" :y1="worldY" :x2="W - PAD_R" :y2="worldY" stroke="#e11d48" stroke-width="2" stroke-dasharray="6 4" />
            <rect :x="W - PAD_R - 72" :y="worldY - 19" width="70" height="17" rx="4" fill="var(--econ-svg-area-rose)" stroke="#fda4af" />
            <text :x="W - PAD_R - 37" :y="worldY - 7" fill="var(--econ-svg-rose-text)" font-size="11" font-weight="700" text-anchor="middle">
              Pw = ${{ worldPrice }}
            </text>

            <!-- Trade volume label -->
            <g v-if="result.role !== 'autarky'">
              <circle :cx="qdX" :cy="worldY" r="4" fill="#4f46e5" />
              <circle :cx="qsX" :cy="worldY" r="4" fill="#d97706" />
              <rect
                :x="(qdX + qsX) / 2 - 44"
                :y="result.role === 'exporter' ? worldY - 24 : worldY + 8"
                width="88"
                height="18"
                rx="5"
                :fill="result.role === 'exporter' ? '#ecfdf5' : '#eef2ff'"
                :stroke="result.role === 'exporter' ? '#34d399' : '#818cf8'"
              />
              <text
                :x="(qdX + qsX) / 2"
                :y="result.role === 'exporter' ? worldY - 11 : worldY + 21"
                :fill="result.role === 'exporter' ? '#047857' : '#3730a3'"
                font-size="11"
                font-weight="700"
                text-anchor="middle"
              >
                {{ result.role === 'exporter' ? `出口 ${result.exports}` : `進口 ${result.imports}` }}
              </text>
            </g>
          </svg>
        </div>

        <!-- Mini Quick Check: Autarka -->
        <div class="mt-3 rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/35 p-3.5">
          <div class="text-xs font-bold text-indigo-900 dark:text-indigo-200 mb-1">
            隨堂直覺測試 · 奧塔卡國（Autarka）的羊毛西裝
          </div>
          <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300">
            在禁止貿易的奧塔卡國，買一套羊毛西裝要花 <strong>3 盎司黃金</strong>；但鄰國同樣的西裝只要 <strong>2 盎司黃金</strong>。若奧塔卡國開放自由貿易，它會進口還是出口羊毛西裝？
          </p>
          <div class="mt-2.5 flex flex-wrap gap-2">
            <UButton
              size="xs"
              :color="autarkaChoice === 'import' ? 'success' : 'neutral'"
              :variant="autarkaChoice === 'import' ? 'solid' : 'outline'"
              @click="chooseAutarka('import')"
            >
              會成為進口國
            </UButton>
            <UButton
              size="xs"
              :color="autarkaChoice === 'export' ? 'error' : 'neutral'"
              :variant="autarkaChoice === 'export' ? 'solid' : 'outline'"
              @click="chooseAutarka('export')"
            >
              會成為出口國
            </UButton>
          </div>
          <p v-if="autarkaChoice === 'import'" class="mt-2 text-xs text-emerald-800 dark:text-emerald-300 font-medium">
            答對了！國內價格（3 盎司）高於世界價格（2 盎司），表示鄰國生產羊毛西裝的機會成本較低、擁有比較利益，因此奧塔卡國開放後會進口羊毛西裝。
          </p>
          <p v-else-if="autarkaChoice === 'export'" class="mt-2 text-xs text-rose-700 dark:text-rose-300 font-medium">
            再想想看：國內西裝比鄰國貴（3 盎司 &gt; 2 盎司），外國買家不會想買貴的西裝，反而是本國消費者會轉向鄰國購買便宜西裝，因此會成為進口國。
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
