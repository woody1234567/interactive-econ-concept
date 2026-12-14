<script setup lang="ts">
import { ref, computed } from 'vue'
import { calcDisinflationPlan } from '~/utils/ch35Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const initialInflation = ref<number>(10)
const targetInflation = ref<number>(4)
const baseSacrificeRatio = ref<number>(5)
const years = ref<number>(5)
const credibility = ref<number>(0)

const plan = computed(() =>
  calcDisinflationPlan(
    initialInflation.value,
    targetInflation.value,
    baseSacrificeRatio.value,
    years.value,
    credibility.value,
    5.0
  )
)

const yearlyBars = computed(() =>
  Array.from({ length: plan.value.years }, (_, idx) => ({
    year: idx + 1,
    lossPct: plan.value.annualOutputLossPct
  }))
)

function setDurationPreset(y: number) {
  years.value = y
  emit('complete')
}

function setCredibilityPreset(c: number) {
  credibility.value = c
  emit('complete')
}

function onControlChange() {
  if (targetInflation.value > initialInflation.value) {
    targetInflation.value = initialInflation.value
  }
  emit('complete')
}

function resetLab() {
  initialInflation.value = 10
  targetInflation.value = 4
  baseSacrificeRatio.value = 5
  years.value = 5
  credibility.value = 0
}

// SVG coordinates (viewBox 0 0 400 250)
const xU = (u: number) => 52 + (u / 11) * 320
const yPi = (pi: number) => 210 - (pi / 12) * 182
</script>

<template>
  <section
    id="sec-disinflation"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="secondary" variant="subtle" size="sm">反通膨代價 · 理性預期</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Sacrifice Ratio & Credibility</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          降低通膨的代價：犧牲比率、理性預期與央行公信力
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

    <!-- Self-contained Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 踩煞車減速要付出多大的衰退代價？
      </div>
      經歷兩次石油危機後，年通膨率飆近 10%。1979 年新任央行總裁伏克爾（Paul Volcker）決心啟動<strong>反通膨（Disinflation）</strong>，
      把失控的物價漲速降回 4%。當時經濟學界分成兩派激辯：傳統派搬出「犧牲比率」警告將付出高達 30% 年產出的慘烈代價；
      新興的「理性預期學派」卻主張，只要央行展現無庸置疑的決心與公信力，反通膨甚至可以幾乎無痛！
    </div>

    <!-- Disinflation vs Deflation Car Analogy -->
    <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3.5">
        <div class="flex items-center gap-2 text-xs sm:text-sm font-bold text-indigo-800 dark:text-indigo-300">
          <UIcon name="i-lucide-gauge" class="w-4 h-4 shrink-0" />
          反通膨（Disinflation）＝ 踩煞車減速
        </div>
        <p class="mt-1 text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
          通膨率從 10% 降到 4%：物價<strong>仍在上升</strong>，只是漲得比較慢，就像車子從時速 100 減速到 40。
        </p>
      </div>
      <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-3.5">
        <div class="flex items-center gap-2 text-xs sm:text-sm font-bold text-rose-800 dark:text-rose-300">
          <UIcon name="i-lucide-undo-2" class="w-4 h-4 shrink-0" />
          通貨緊縮（Deflation）＝ 打倒檔倒車
        </div>
        <p class="mt-1 text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
          通膨率變成負數（例如 −2%）：整體物價水準<strong>實質下跌</strong>，就像車子停下來改往後倒車。
        </p>
      </div>
    </div>

    <!-- Interactive Calculator + Credibility Path SVG -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <!-- Controls -->
      <div class="lg:col-span-5 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-semibold text-stone-800 dark:text-stone-200">初始通膨率 → 目標通膨率</span>
            <span class="font-bold text-indigo-700 dark:text-indigo-300">
              {{ initialInflation }}% → {{ targetInflation }}%（降 {{ plan.inflationReduction }} 個百分點）
            </span>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <span class="text-xs text-stone-500 dark:text-stone-400">初始通膨</span>
              <USlider v-model="initialInflation" :min="4" :max="12" :step="1" color="error" @update:model-value="onControlChange" />
            </div>
            <div>
              <span class="text-xs text-stone-500 dark:text-stone-400">目標通膨</span>
              <USlider v-model="targetInflation" :min="1" :max="initialInflation" :step="1" color="success" @update:model-value="onControlChange" />
            </div>
          </div>
        </div>

        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-semibold text-stone-800 dark:text-stone-200">傳統犧牲比率（每降 1% 通膨損失的年產出）</span>
            <span class="font-bold text-amber-700 dark:text-amber-300">{{ baseSacrificeRatio }}</span>
          </div>
          <USlider v-model="baseSacrificeRatio" :min="2" :max="7" :step="0.5" color="secondary" @update:model-value="onControlChange" />
        </div>

        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-semibold text-stone-800 dark:text-stone-200">反通膨實施年限</span>
            <span class="font-bold text-stone-900 dark:text-stone-100">{{ years }} 年</span>
          </div>
          <div class="flex flex-wrap gap-2">
            <UButton size="xs" :variant="years === 1 ? 'solid' : 'soft'" color="error" @click="setDurationPreset(1)">
              1 年激進療法
            </UButton>
            <UButton size="xs" :variant="years === 5 ? 'solid' : 'soft'" color="primary" @click="setDurationPreset(5)">
              5 年溫和分攤
            </UButton>
            <UButton size="xs" :variant="years === 10 ? 'solid' : 'soft'" color="success" @click="setDurationPreset(10)">
              10 年長期漸進
            </UButton>
          </div>
        </div>

        <div class="space-y-1.5 pt-1 border-t border-stone-200 dark:border-stone-800">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-semibold text-stone-800 dark:text-stone-200">央行公信力（理性預期效果）</span>
            <UBadge color="primary" variant="soft" size="sm">{{ credibility }}%</UBadge>
          </div>
          <USlider v-model="credibility" :min="0" :max="100" :step="10" color="primary" @update:model-value="onControlChange" />
          <div class="flex flex-wrap gap-2">
            <UButton size="xs" variant="soft" color="neutral" @click="setCredibilityPreset(0)">
              0% 傳統慣性（無公信力）
            </UButton>
            <UButton size="xs" variant="soft" color="primary" @click="setCredibilityPreset(50)">
              50% 部分可信
            </UButton>
            <UButton size="xs" variant="soft" color="success" @click="setCredibilityPreset(100)">
              100% 完全可信（無痛反通膨）
            </UButton>
          </div>
        </div>
      </div>

      <!-- Right: KPI + Path SVG + Yearly Bar Chart -->
      <div class="lg:col-span-7 min-w-0 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-stone-500 dark:text-stone-400">有效犧牲比率</div>
            <div class="text-lg font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">{{ plan.effectiveSacrificeRatio }}</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-stone-500 dark:text-stone-400">累計總產出損失</div>
            <div class="text-lg font-bold text-rose-700 dark:text-rose-300 mt-0.5">{{ plan.totalOutputLossPct }}% 年 GDP</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-stone-500 dark:text-stone-400">每年平均低於趨勢</div>
            <div class="text-lg font-bold text-amber-700 dark:text-amber-300 mt-0.5">−{{ plan.annualOutputLossPct }}% / 年</div>
          </div>
        </div>

        <!-- SVG: Disinflation path A -> B -> C -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200 mb-2">
            反通膨路徑模擬：A（高通膨）→ B（過渡衰退）→ C（低通膨長期均衡）
          </div>
          <svg viewBox="0 0 400 250" class="w-full h-auto max-w-full select-none">
            <line x1="52" y1="210" x2="378" y2="210" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
            <line x1="52" y1="210" x2="52" y2="22" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
            <text x="215" y="242" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)" font-weight="600">
              失業率（自然失業率 = 5.0%）
            </text>
            <text x="16" y="116" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)" font-weight="600" transform="rotate(-90 16 116)">
              通貨膨脹率（%）
            </text>

            <g v-for="uTick in [3, 5, 7, 9]" :key="`du-${uTick}`">
              <line :x1="xU(uTick)" y1="210" :x2="xU(uTick)" y2="215" stroke="var(--econ-svg-muted)" />
              <text :x="xU(uTick)" y="227" text-anchor="middle" font-size="10.5" fill="var(--econ-svg-muted)">{{ uTick }}%</text>
            </g>
            <g v-for="pTick in [2, 4, 8, 10]" :key="`dp-${pTick}`">
              <line x1="47" :y1="yPi(pTick)" x2="52" :y2="yPi(pTick)" stroke="var(--econ-svg-muted)" />
              <text x="43" :y="yPi(pTick) + 4" text-anchor="end" font-size="10.5" fill="var(--econ-svg-muted)">{{ pTick }}%</text>
            </g>

            <!-- LRPC -->
            <line :x1="xU(5)" y1="26" :x2="xU(5)" y2="210" stroke="#059669" stroke-width="2.5" />
            <text :x="xU(5)" y="19" text-anchor="middle" font-size="11" fill="var(--econ-svg-emerald-text)" font-weight="700">LRPC</text>

            <!-- High expected SRPC -->
            <line
              :x1="xU(3.2)"
              :y1="yPi(Math.min(11.8, plan.initialInflation + 2.4))"
              :x2="xU(Math.min(10.5, 5 + plan.inflationReduction * 0.75 + 1.0))"
              :y2="yPi(Math.max(0.5, plan.targetInflation - 1.3))"
              stroke="#6366f1"
              stroke-width="2"
              stroke-dasharray="5 3"
            />

            <!-- Low expected SRPC -->
            <line
              :x1="xU(2.2)"
              :y1="yPi(Math.min(11.5, plan.targetInflation + 3.7))"
              :x2="xU(8.0)"
              :y2="yPi(Math.max(0.4, plan.targetInflation - 4.0))"
              stroke="#e11d48"
              stroke-width="2.4"
            />

            <!-- Path A -> B -> C -->
            <polyline
              :points="`${xU(5)},${yPi(plan.initialInflation)} ${xU(plan.peakUnemployment)},${yPi(plan.midInflation)} ${xU(5)},${yPi(plan.targetInflation)}`"
              fill="none"
              stroke="#d97706"
              stroke-width="2.6"
              stroke-dasharray="4 3"
            />

            <!-- Point A -->
            <circle :cx="xU(5)" :cy="yPi(plan.initialInflation)" r="5.5" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            <text :x="xU(5) + 9" :y="yPi(plan.initialInflation) + 4" font-size="11" fill="var(--econ-svg-indigo-text)" font-weight="700">
              A ({{ plan.initialInflation }}%)
            </text>

            <!-- Point B (only distinct when peakUnemployment > 5.05) -->
            <g v-if="plan.peakUnemployment > 5.05">
              <circle :cx="xU(plan.peakUnemployment)" :cy="yPi(plan.midInflation)" r="6" fill="#d97706" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
              <text :x="xU(plan.peakUnemployment) + 8" :y="yPi(plan.midInflation) - 6" font-size="11" fill="var(--econ-svg-amber-text)" font-weight="700">
                B (失業 {{ plan.peakUnemployment }}%)
              </text>
            </g>

            <!-- Point C -->
            <circle :cx="xU(5)" :cy="yPi(plan.targetInflation)" r="6" fill="#059669" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            <text :x="xU(5) - 10" :y="yPi(plan.targetInflation) + 15" text-anchor="end" font-size="11" fill="var(--econ-svg-emerald-text)" font-weight="700">
              C ({{ plan.targetInflation }}%)
            </text>
          </svg>
        </div>

        <!-- Annual Output Loss Spread Bar Chart -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
          <div class="text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">
            產出犧牲分攤示意（分 {{ plan.years }} 年，每年低於趨勢 {{ plan.annualOutputLossPct }}%）
          </div>
          <div class="flex items-end gap-1.5 h-20 pt-2">
            <div
              v-for="bar in yearlyBars"
              :key="bar.year"
              class="flex-1 min-w-0 flex flex-col items-center justify-end h-full"
            >
              <div
                class="w-full rounded-t bg-amber-500/80 transition-all"
                :style="{ height: `${Math.min(100, Math.max(4, (bar.lossPct / 30) * 100))}%` }"
              />
              <span class="text-[11px] text-stone-500 dark:text-stone-400 mt-1">Y{{ bar.year }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
