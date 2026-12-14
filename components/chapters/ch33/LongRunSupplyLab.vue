<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  computeLrasOutput,
  LONG_RUN_DECADES
} from '~/utils/ch33Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeMode = ref<string>('determinants')
const modeTabs = [
  { label: '垂直 LRAS 與四大實質動能', value: 'determinants' },
  { label: '跨十年：長期成長與持續通膨', value: 'growth-inflation' }
]

const laborDelta = ref<number>(0)
const capitalDelta = ref<number>(0)
const resourceDelta = ref<number>(0)
const techDelta = ref<number>(0)
const testPrice = ref<number>(100)

const naturalOutput = computed(() =>
  computeLrasOutput({
    laborDelta: laborDelta.value,
    capitalDelta: capitalDelta.value,
    resourceDelta: resourceDelta.value,
    techDelta: techDelta.value
  })
)

const decadeIdx = ref<number>(2) // 2010
const activeDecade = computed(() => LONG_RUN_DECADES[decadeIdx.value] ?? LONG_RUN_DECADES[0]!)

function yToX(yVal: number): number {
  const clamped = Math.max(50, Math.min(150, yVal))
  return 54 + ((clamped - 50) / 100) * (326 - 54)
}
function pToY(pVal: number): number {
  const clamped = Math.max(50, Math.min(150, pVal))
  return 206 - ((clamped - 50) / 100) * (206 - 26)
}

function applyPreset(preset: 'immigration' | 'min-wage' | 'ai-tech' | 'drought') {
  laborDelta.value = 0
  capitalDelta.value = 0
  resourceDelta.value = 0
  techDelta.value = 0
  if (preset === 'immigration') laborDelta.value = 12
  if (preset === 'min-wage') laborDelta.value = -10
  if (preset === 'ai-tech') techDelta.value = 14
  if (preset === 'drought') resourceDelta.value = -10
  emit('complete')
}

function resetLab() {
  laborDelta.value = 0
  capitalDelta.value = 0
  resourceDelta.value = 0
  techDelta.value = 0
  testPrice.value = 100
  decadeIdx.value = 2
}
</script>

<template>
  <section
    id="sec-long-run-supply"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="success" variant="subtle" size="sm">長期視角 · 潛在產出</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Long-Run Aggregate Supply (LRAS)</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          長期總合供給曲線（LRAS）與長期成長通膨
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

    <div class="mt-3 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 兩個一模一樣的國家，差別只在鈔票多一倍
      </div>
      想像 A、B 兩國擁有完全相同的工人數量、工廠機器、自然資源與科技水準，唯一差別是 B 國流通的貨幣量是 A 國的兩倍。長期來看，B 國的物價會是 A 國的兩倍，但 B 國能生產出兩倍的汽車或糧食嗎？當然不能！因為物價水準不影響實質生產能力，長期總合供給曲線（LRAS）是一條垂直立在<strong>自然產出水準（Natural Level of Output）</strong>上的直線。
    </div>

    <div class="mt-4">
      <UTabs
        v-model="activeMode"
        :items="modeTabs"
        color="success"
        variant="pill"
        @update:model-value="emit('complete')"
      />
    </div>

    <!-- Tab 1: Vertical LRAS & 4 real determinants -->
    <div v-if="activeMode === 'determinants'" class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-6 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="text-xs font-bold text-stone-800 dark:text-stone-200">四大實質生產力動能（移動 LRAS）</div>

          <div class="space-y-1">
            <div class="flex justify-between text-xs">
              <span>勞動（移民、自然失業率變化）</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ laborDelta >= 0 ? '+' : '' }}{{ laborDelta }}</span>
            </div>
            <USlider v-model="laborDelta" :min="-15" :max="15" :step="1" color="success" @update:model-value="emit('complete')" />
          </div>

          <div class="space-y-1">
            <div class="flex justify-between text-xs">
              <span>資本（廠房機器與大學教育人力資本）</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ capitalDelta >= 0 ? '+' : '' }}{{ capitalDelta }}</span>
            </div>
            <USlider v-model="capitalDelta" :min="-15" :max="15" :step="1" color="success" @update:model-value="emit('complete')" />
          </div>

          <div class="space-y-1">
            <div class="flex justify-between text-xs">
              <span>自然資源（礦藏、氣候與進口石油）</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ resourceDelta >= 0 ? '+' : '' }}{{ resourceDelta }}</span>
            </div>
            <USlider v-model="resourceDelta" :min="-15" :max="15" :step="1" color="success" @update:model-value="emit('complete')" />
          </div>

          <div class="space-y-1">
            <div class="flex justify-between text-xs">
              <span>技術知識（電腦普及、國際貿易、法規）</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ techDelta >= 0 ? '+' : '' }}{{ techDelta }}</span>
            </div>
            <USlider v-model="techDelta" :min="-15" :max="15" :step="1" color="success" @update:model-value="emit('complete')" />
          </div>

          <div class="flex flex-wrap gap-2 pt-2 border-t border-stone-200 dark:border-stone-800">
            <UButton size="xs" variant="soft" color="success" @click="applyPreset('immigration')">大量移民湧入</UButton>
            <UButton size="xs" variant="soft" color="error" @click="applyPreset('min-wage')">大幅調高最低工資</UButton>
            <UButton size="xs" variant="soft" color="success" @click="applyPreset('ai-tech')">電腦／貿易革新</UButton>
            <UButton size="xs" variant="soft" color="error" @click="applyPreset('drought')">極端氣候衝擊農業</UButton>
          </div>
        </div>

        <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 p-3.5 space-y-2">
          <div class="flex justify-between text-xs font-semibold text-amber-900 dark:text-amber-200">
            <span>測試：改變整體物價水準（P）</span>
            <span>P = {{ testPrice }}</span>
          </div>
          <USlider v-model="testPrice" :min="60" :max="140" :step="5" color="secondary" @update:model-value="emit('complete')" />
          <p class="text-xs text-stone-700 dark:text-stone-300">
            無論物價 P 是 60 還是 140，長期產出仍固定在自然水準 <strong>Y_N = {{ naturalOutput }}</strong>——這正是古典二分法與貨幣中立性的圖形表達。
          </p>
        </div>
      </div>

      <div class="lg:col-span-6 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg viewBox="0 0 360 245" class="w-full h-auto max-w-full select-none">
            <line x1="54" y1="22" x2="54" y2="206" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
            <line x1="54" y1="206" x2="338" y2="206" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
            <text x="12" y="20" font-size="11.5" font-weight="700" fill="var(--econ-svg-text)">物價水準</text>
            <text x="12" y="34" font-size="11" fill="var(--econ-svg-muted)">(P)</text>
            <text x="336" y="232" text-anchor="end" font-size="11.5" font-weight="700" fill="var(--econ-svg-text)">實質產出量 (Y)</text>

            <!-- Original LRAS at Y=100 -->
            <line :x1="yToX(100)" y1="30" :x2="yToX(100)" y2="206" stroke="var(--econ-svg-muted)" stroke-width="2" stroke-dasharray="4 4" />
            <text :x="yToX(100)" y="24" text-anchor="middle" font-size="10.5" fill="var(--econ-svg-muted)">原 LRAS</text>

            <!-- Active LRAS -->
            <line :x1="yToX(naturalOutput)" y1="30" :x2="yToX(naturalOutput)" y2="206" stroke="#059669" stroke-width="3.2" />
            <text :x="yToX(naturalOutput)" y="220" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--econ-svg-emerald-text)">
              Y_N = {{ naturalOutput }}
            </text>

            <!-- Test Price point on vertical LRAS -->
            <line x1="54" :y1="pToY(testPrice)" :x2="yToX(naturalOutput)" :y2="pToY(testPrice)" stroke="#d97706" stroke-width="1.4" stroke-dasharray="4 3" />
            <circle :cx="yToX(naturalOutput)" :cy="pToY(testPrice)" r="5.5" fill="#d97706" stroke="var(--econ-svg-point-stroke)" stroke-width="1.8" />
            <text x="48" :y="pToY(testPrice) + 4" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">
              {{ testPrice }}
            </text>
          </svg>
        </div>
      </div>
    </div>

    <!-- Tab 2: Decade-by-decade Long-Run Growth & Inflation -->
    <div v-else class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200">年代推進器</span>
            <UBadge color="primary" variant="solid" size="sm">{{ activeDecade.year }} 年</UBadge>
          </div>
          <USlider v-model="decadeIdx" :min="0" :max="2" :step="1" color="primary" @update:model-value="emit('complete')" />
          <div class="flex flex-wrap gap-2">
            <UButton
              v-for="(d, idx) in LONG_RUN_DECADES"
              :key="d.year"
              size="xs"
              :color="decadeIdx === idx ? 'primary' : 'neutral'"
              :variant="decadeIdx === idx ? 'solid' : 'soft'"
              @click="decadeIdx = idx; emit('complete')"
            >
              {{ d.year }} 年
            </UButton>
          </div>
        </div>

        <UAlert
          color="primary"
          variant="soft"
          icon="i-lucide-trending-up"
          :title="activeDecade.label"
          :description="activeDecade.summary"
        />

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-3">
            <div class="text-xs text-emerald-700 dark:text-emerald-300">長期自然產出 Y</div>
            <div class="text-lg font-bold text-emerald-950 dark:text-emerald-100">{{ activeDecade.naturalOutput }}</div>
          </div>
          <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 p-3">
            <div class="text-xs text-amber-700 dark:text-amber-300">長期物價水準 P</div>
            <div class="text-lg font-bold text-amber-950 dark:text-amber-100">{{ activeDecade.priceLevel }}</div>
          </div>
        </div>
      </div>

      <div class="lg:col-span-7 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg viewBox="0 0 380 250" class="w-full h-auto max-w-full select-none">
            <line x1="54" y1="22" x2="54" y2="206" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
            <line x1="54" y1="206" x2="356" y2="206" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
            <text x="12" y="20" font-size="11.5" font-weight="700" fill="var(--econ-svg-text)">物價 (P)</text>
            <text x="354" y="234" text-anchor="end" font-size="11.5" font-weight="700" fill="var(--econ-svg-text)">實質產出量 (Y)</text>

            <template v-for="(d, idx) in LONG_RUN_DECADES" :key="d.year">
              <template v-if="idx <= decadeIdx">
                <!-- LRAS vertical -->
                <line
                  :x1="yToX(d.naturalOutput)"
                  y1="32"
                  :x2="yToX(d.naturalOutput)"
                  y2="206"
                  :stroke="idx === decadeIdx ? '#059669' : '#86efac'"
                  :stroke-width="idx === decadeIdx ? 2.8 : 1.8"
                  :stroke-dasharray="idx === decadeIdx ? undefined : '4 3'"
                />
                <text
                  :x="yToX(d.naturalOutput)"
                  y="24"
                  text-anchor="middle"
                  font-size="10.5"
                  :font-weight="idx === decadeIdx ? '700' : '500'"
                  :fill="idx === decadeIdx ? '#047857' : '#64748b'"
                >
                  LRAS{{ d.year }}
                </text>

                <!-- AD diagonal passing through (naturalOutput, priceLevel) with slope -1 -->
                <line
                  :x1="yToX(Math.max(52, d.naturalOutput - 24))"
                  :y1="pToY(Math.min(148, d.priceLevel + 24))"
                  :x2="yToX(Math.min(148, d.naturalOutput + 24))"
                  :y2="pToY(Math.max(52, d.priceLevel - 24))"
                  :stroke="idx === decadeIdx ? '#4f46e5' : '#a5b4fc'"
                  :stroke-width="idx === decadeIdx ? 2.8 : 1.8"
                  :stroke-dasharray="idx === decadeIdx ? undefined : '4 3'"
                />

                <!-- Guides & Equilibrium dot -->
                <line x1="54" :y1="pToY(d.priceLevel)" :x2="yToX(d.naturalOutput)" :y2="pToY(d.priceLevel)" stroke="var(--econ-svg-grid-slate)" stroke-width="1" stroke-dasharray="3 3" />
                <circle
                  :cx="yToX(d.naturalOutput)"
                  :cy="pToY(d.priceLevel)"
                  :r="idx === decadeIdx ? 5.5 : 4"
                  :fill="idx === decadeIdx ? '#4f46e5' : '#94a3b8'"
                  stroke="var(--econ-svg-point-stroke)"
                  stroke-width="1.5"
                />
                <text x="48" :y="pToY(d.priceLevel) + 4" text-anchor="end" font-size="10.5" fill="var(--econ-svg-text)">
                  P{{ String(d.year).slice(2) }}
                </text>
                <text :x="yToX(d.naturalOutput)" y="220" text-anchor="middle" font-size="10.5" fill="var(--econ-svg-text)">
                  Y{{ String(d.year).slice(2) }}
                </text>
              </template>
            </template>
          </svg>
        </div>
      </div>
    </div>
  </section>
</template>
