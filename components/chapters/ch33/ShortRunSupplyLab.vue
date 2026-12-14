<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  computeSrasOutput,
  computeStickyWageFirm
} from '~/utils/ch33Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTheoryTab = ref<string>('sticky-wage')
const theoryTabs = [
  { label: '1. 僵固工資理論', value: 'sticky-wage' },
  { label: '2. 僵固價格理論', value: 'sticky-price' },
  { label: '3. 誤判理論', value: 'misperceptions' }
]

const actualPrice = ref<number>(95)
const expectedPrice = ref<number>(100)
const sensitivityA = ref<number>(0.8)

const firmState = computed(() =>
  computeStickyWageFirm(actualPrice.value, expectedPrice.value, 20, 100, sensitivityA.value)
)

const yAt100Pe = computed(() => computeSrasOutput(actualPrice.value, 100, 100, sensitivityA.value))

// SVG helpers (viewBox 0 0 360 245)
function yToX(yVal: number): number {
  const clamped = Math.max(55, Math.min(145, yVal))
  return 54 + ((clamped - 55) / 90) * (328 - 54)
}
function pToY(pVal: number): number {
  const clamped = Math.max(60, Math.min(140, pVal))
  return 206 - ((clamped - 60) / 80) * (206 - 24)
}

function getSrasSegment(pe: number, a: number) {
  // P from 70 to 130
  const p1 = 70
  const p2 = 130
  const y1 = computeSrasOutput(p1, pe, 100, a)
  const y2 = computeSrasOutput(p2, pe, 100, a)
  return {
    x1: yToX(y1),
    y1: pToY(p1),
    x2: yToX(y2),
    y2: pToY(p2)
  }
}

const baseSras = computed(() => getSrasSegment(100, sensitivityA.value))
const activeSras = computed(() => getSrasSegment(expectedPrice.value, sensitivityA.value))

function resetLab() {
  actualPrice.value = 95
  expectedPrice.value = 100
  sensitivityA.value = 0.8
  activeTheoryTab.value = 'sticky-wage'
}
</script>

<template>
  <section
    id="sec-short-run-supply"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="secondary" variant="subtle" size="sm">短期供給 · 三大理論</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Short-Run Aggregate Supply (SRAS)</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          短期總合供給曲線（SRAS）：為何正斜率與預期物價移動
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="resetLab"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 被合約「鎖住」的 $20 時薪
      </div>
      一家工廠在一年前預期今年物價水準為 <strong>100</strong>，便與工會簽下合約約定時薪 <strong>$20</strong>。沒想到今年實際物價跌到 <strong>95</strong>，產品售價少了 5%，但薪資成本卻卡在 $20 降不下來！利潤被擠壓下，老闆只好裁員減產；反之若物價意外漲到 <strong>105</strong>，售價變高而薪資暫未調漲，老闆便會擴大招工增產。這就是短期總合供給線（SRAS）呈正斜率的核心直覺。
    </div>

    <!-- Three Theories Tabs -->
    <div class="mt-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3">
      <div class="text-xs font-bold text-stone-800 dark:text-stone-200">三大微觀理論：為何短期物價偏離預期會改變產出？</div>
      <UTabs
        v-model="activeTheoryTab"
        :items="theoryTabs"
        color="secondary"
        variant="pill"
        @update:model-value="emit('complete')"
      />

      <div v-if="activeTheoryTab === 'sticky-wage'" class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3.5 space-y-1.5 text-xs sm:text-sm">
        <div class="font-bold text-amber-900 dark:text-amber-200">僵固工資理論（Sticky-Wage Theory）</div>
        <p class="text-stone-700 dark:text-stone-300 leading-relaxed">
          長期勞資合約（常達 1–3 年）與社會公平觀念讓<strong>名目工資調整緩慢</strong>。當實際物價低於預期，實質工資（W/P）被迫上升，企業獲利萎縮而減產；物價高於預期則壓低實質工資、刺激增產。
        </p>
      </div>
      <div v-else-if="activeTheoryTab === 'sticky-price'" class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3.5 space-y-1.5 text-xs sm:text-sm">
        <div class="font-bold text-amber-900 dark:text-amber-200">僵固價格理論（Sticky-Price Theory）與菜單成本</div>
        <p class="text-stone-700 dark:text-stone-300 leading-relaxed">
          重新印製型錄、更新價目表的<strong>菜單成本（Menu Costs）</strong>使部分企業不願立刻調價。當整體物價意外下跌，來不及降價的廠商售價顯得過貴、銷量下滑而被迫減產；物價意外上漲時，還沒漲價的廠商反而吸引顧客而增產。
        </p>
      </div>
      <div v-else class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3.5 space-y-1.5 text-xs sm:text-sm">
        <div class="font-bold text-amber-900 dark:text-amber-200">誤判理論（Misperceptions Theory）</div>
        <p class="text-stone-700 dark:text-stone-300 leading-relaxed">
          生產者（例如小麥農夫）往往先注意到自己產品跌價，還沒察覺其他商品也一起跌價，因而<strong>誤以為相對價格下降</strong>、種小麥不划算而減產；物價意外上升時則誤以為相對報酬提高而增產。
        </p>
      </div>
    </div>

    <!-- Interactive SRAS Formula Sandbox -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-6 space-y-4 min-w-0">
        <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3.5 text-center">
          <div class="text-xs font-semibold text-indigo-700 dark:text-indigo-300 mb-1">三種理論的統一核心方程式</div>
          <div class="text-sm sm:text-base font-bold text-indigo-950 dark:text-indigo-100 font-mono">
            Y_s = Y_N + a × (P − Pᵉ)
          </div>
          <div class="text-xs text-stone-600 dark:text-stone-400 mt-1">
            目前數值：{{ firmState.outputSupplied }} = 100 + {{ sensitivityA }} × ({{ actualPrice }} − {{ expectedPrice }})
          </div>
        </div>

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3.5">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-stone-800 dark:text-stone-200">實際物價水準 P（沿著 SRAS 移動）</span>
              <UBadge color="primary" variant="soft" size="sm">P = {{ actualPrice }}</UBadge>
            </div>
            <USlider v-model="actualPrice" :min="75" :max="125" :step="1" color="primary" @update:model-value="emit('complete')" />
            <div class="flex flex-wrap gap-2 pt-1">
              <UButton size="xs" variant="soft" color="error" @click="actualPrice = 95; expectedPrice = 100; emit('complete')">意外跌價 (P=95)</UButton>
              <UButton size="xs" variant="soft" color="neutral" @click="actualPrice = 100; expectedPrice = 100; emit('complete')">符合預期 (P=100)</UButton>
              <UButton size="xs" variant="soft" color="success" @click="actualPrice = 105; expectedPrice = 100; emit('complete')">意外漲價 (P=105)</UButton>
            </div>
          </div>

          <div class="space-y-1 pt-2 border-t border-stone-200 dark:border-stone-800">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-stone-800 dark:text-stone-200">預期物價水準 Pᵉ（整條 SRAS 左右平移）</span>
              <UBadge color="secondary" variant="soft" size="sm">Pᵉ = {{ expectedPrice }}</UBadge>
            </div>
            <USlider v-model="expectedPrice" :min="85" :max="115" :step="1" color="secondary" @update:model-value="emit('complete')" />
            <p class="text-xs text-stone-600 dark:text-stone-400">
              預期物價 Pᵉ 上升 → 勞工要求較高名目工資 → 成本上升，SRAS 向<strong>左</strong>移；Pᵉ 下降則向<strong>右</strong>移。
            </p>
          </div>

          <div class="space-y-1 pt-2 border-t border-stone-200 dark:border-stone-800">
            <div class="flex justify-between text-xs">
              <span class="text-stone-700 dark:text-stone-300">產出對物價意外的敏感度（a）</span>
              <span class="font-bold text-stone-900 dark:text-stone-100">{{ sensitivityA.toFixed(1) }}</span>
            </div>
            <USlider v-model="sensitivityA" :min="0.4" :max="1.4" :step="0.2" color="neutral" @update:model-value="emit('complete')" />
          </div>
        </div>

        <!-- Sticky-wage factory readout -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-stone-500 dark:text-stone-400">合約名目時薪 / 實質時薪</div>
            <div class="text-base font-bold text-stone-900 dark:text-stone-100 mt-0.5">
              $20 / <span class="text-amber-700 dark:text-amber-300">${{ firmState.realWage.toFixed(2) }}</span>
            </div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-stone-500 dark:text-stone-400">短期總合供給量 Y_s</div>
            <div class="text-base font-bold text-indigo-900 dark:text-indigo-200 mt-0.5">
              {{ firmState.outputSupplied }}（自然 100）
            </div>
          </div>
        </div>

        <UAlert
          :color="firmState.profitStatus === 'loss-pressure' ? 'error' : firmState.profitStatus === 'profit-opportunity' ? 'success' : 'neutral'"
          variant="soft"
          icon="i-lucide-factory"
          :title="`售價相對預期：${firmState.revenueChangePercent >= 0 ? '+' : ''}${firmState.revenueChangePercent}%`"
          :description="firmState.firmAction"
        />
      </div>

      <!-- Right SVG -->
      <div class="lg:col-span-6 space-y-3 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg viewBox="0 0 360 245" class="w-full h-auto max-w-full select-none">
            <line x1="54" y1="20" x2="54" y2="206" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
            <line x1="54" y1="206" x2="338" y2="206" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
            <text x="12" y="18" font-size="11.5" font-weight="700" fill="var(--econ-svg-text)">物價水準</text>
            <text x="12" y="32" font-size="11" fill="var(--econ-svg-muted)">(P)</text>
            <text x="336" y="232" text-anchor="end" font-size="11.5" font-weight="700" fill="var(--econ-svg-text)">實質產出量 (Y)</text>

            <!-- Vertical LRAS -->
            <line :x1="yToX(100)" y1="26" :x2="yToX(100)" y2="206" stroke="#059669" stroke-width="2.2" stroke-dasharray="5 4" />
            <text :x="yToX(100)" y="20" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-emerald-text)">LRAS (Y_N=100)</text>

            <!-- Reference SRAS at Pe=100 -->
            <line
              :x1="baseSras.x1"
              :y1="baseSras.y1"
              :x2="baseSras.x2"
              :y2="baseSras.y2"
              :stroke="expectedPrice === 100 ? '#d97706' : '#cbd5e1'"
              :stroke-width="expectedPrice === 100 ? 3 : 2"
              :stroke-dasharray="expectedPrice === 100 ? undefined : '4 4'"
            />

            <!-- Shifted SRAS if Pe != 100 -->
            <line
              v-if="expectedPrice !== 100"
              :x1="activeSras.x1"
              :y1="activeSras.y1"
              :x2="activeSras.x2"
              :y2="activeSras.y2"
              stroke="#d97706"
              stroke-width="3"
            />
            <text :x="Math.min(326, activeSras.x2 - 2)" :y="activeSras.y2 - 6" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">
              SRAS (Pᵉ={{ expectedPrice }})
            </text>

            <!-- Current point (Ys, P) -->
            <line x1="54" :y1="pToY(actualPrice)" :x2="yToX(firmState.outputSupplied)" :y2="pToY(actualPrice)" stroke="#4f46e5" stroke-width="1.3" stroke-dasharray="4 3" />
            <line :x1="yToX(firmState.outputSupplied)" :y1="pToY(actualPrice)" :x2="yToX(firmState.outputSupplied)" y2="206" stroke="#4f46e5" stroke-width="1.3" stroke-dasharray="4 3" />
            <circle :cx="yToX(firmState.outputSupplied)" :cy="pToY(actualPrice)" r="5.5" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="1.8" />
            <text x="48" :y="pToY(actualPrice) + 4" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">
              {{ actualPrice }}
            </text>
            <text :x="yToX(firmState.outputSupplied)" y="220" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">
              {{ firmState.outputSupplied }}
            </text>
          </svg>
        </div>

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-3.5 text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
          <strong>關鍵區別：</strong>除了「勞動、資本、自然資源、技術」這四項會同時移動 LRAS 與 SRAS 之外，<strong>預期物價水準（Pᵉ）</strong>是唯一「只移動 SRAS、不移動 LRAS」的關鍵變數，也是經濟從短期過渡回長期均衡的橋樑（基準 Pᵉ=100 時供給量為 {{ yAt100Pe }}）。
        </div>
      </div>
    </div>
  </section>
</template>
