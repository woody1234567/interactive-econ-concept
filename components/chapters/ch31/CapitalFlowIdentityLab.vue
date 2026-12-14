<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  computeNetCapitalOutflow,
  CAPITAL_FLOW_CASES,
  IDENTITY_PATH_SCENARIOS
} from '~/utils/ch31Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref<string>('identity')
const tabs = [
  { label: 'NCO = NX 恆等式追蹤', value: 'identity', icon: 'i-lucide-arrow-left-right' },
  { label: 'FDI 與 FPI 資本流分類', value: 'nco-types', icon: 'i-lucide-briefcase' }
]

const selectedGroup = ref<'software-export' | 'clothing-import'>('software-export')
const selectedScenarioId = ref<string>('yen-mattress')

const filteredScenarios = computed(() =>
  IDENTITY_PATH_SCENARIOS.filter(s => s.group === selectedGroup.value)
)

const activeScenario = computed(
  () => IDENTITY_PATH_SCENARIOS.find(s => s.id === selectedScenarioId.value) ?? filteredScenarios.value[0]!
)

function switchGroup(group: 'software-export' | 'clothing-import') {
  selectedGroup.value = group
  const first = IDENTITY_PATH_SCENARIOS.find(s => s.group === group)
  if (first) selectedScenarioId.value = first.id
  emit('complete')
}

// Tab 2: NCO sandbox + FDI/FPI classifier
const domesticBuyForeign = ref<number>(180)
const foreignBuyDomestic = ref<number>(130)
const ncoResult = computed(() => computeNetCapitalOutflow(domesticBuyForeign.value, foreignBuyDomestic.value))

const revealedCases = ref<Record<string, boolean>>({})

function toggleCase(id: string) {
  revealedCases.value = { ...revealedCases.value, [id]: !revealedCases.value[id] }
  emit('complete')
}

function resetDefaults() {
  selectedGroup.value = 'software-export'
  selectedScenarioId.value = 'yen-mattress'
  domesticBuyForeign.value = 180
  foreignBuyDomestic.value = 130
  revealedCases.value = {}
}

function formatDelta(val: number, unit: string): string {
  const sign = val > 0 ? '+' : ''
  return `${sign}${val.toLocaleString()} ${unit}`
}
</script>

<template>
  <section
    id="sec-capital-identity"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">核心恆等式 · 國際資本流</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Net Capital Outflow &amp; NCO = NX</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          國際資本流動與 NCO = NX 會計恆等式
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
        背景故事 · 軟體工程師手上的 10,000 日圓去哪了？
      </div>
      想像你是一位本國軟體工程師，今天寫了一套程式賣給日本消費者，對方付給你 10,000 日圓。這筆交易讓本國「出口」增加了 10,000 日圓。接下來你會怎麼處理這筆日圓？塞進床墊、買日本股票、買一台日本遊戲機，還是拿去銀行換回本幣？不論你怎麼選，經濟學裡有一條絕不會被打破的會計恆等式：<strong>淨資本流出（NCO）永遠等於淨出口（NX）</strong>。
    </div>

    <div class="mt-5">
      <UTabs
        v-model="activeTab"
        :items="tabs"
        color="primary"
        variant="pill"
        @update:model-value="emit('complete')"
      />
    </div>

    <!-- Tab 1: NCO = NX Identity Flow Tracer -->
    <div v-if="activeTab === 'identity'" class="mt-5 space-y-4">
      <div class="flex flex-wrap gap-2">
        <UButton
          size="xs"
          :color="selectedGroup === 'software-export' ? 'primary' : 'neutral'"
          :variant="selectedGroup === 'software-export' ? 'solid' : 'soft'"
          @click="switchGroup('software-export')"
        >
          情境一：軟體出口賺得 10,000 日圓
        </UButton>
        <UButton
          size="xs"
          :color="selectedGroup === 'clothing-import' ? 'warning' : 'neutral'"
          :variant="selectedGroup === 'clothing-import' ? 'solid' : 'soft'"
          @click="switchGroup('clothing-import')"
        >
          情境二：零售商進口 5,000 萬美元服飾
        </UButton>
      </div>

      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="sc in filteredScenarios"
          :key="sc.id"
          size="xs"
          :color="activeScenario.id === sc.id ? 'success' : 'neutral'"
          :variant="activeScenario.id === sc.id ? 'solid' : 'outline'"
          @click="selectedScenarioId = sc.id; emit('complete')"
        >
          {{ sc.label }}
        </UButton>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <div class="lg:col-span-7 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
            <svg viewBox="0 0 460 220" class="w-full h-auto max-w-full select-none">
              <!-- Goods Market Box -->
              <rect x="16" y="20" width="185" height="115" rx="12" fill="var(--econ-svg-area-indigo)" stroke="#818cf8" stroke-width="1.5" />
              <text x="108" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="var(--econ-svg-indigo-text)">
                世界商品市場（NX）
              </text>
              <text x="28" y="68" font-size="11" fill="var(--econ-svg-text)">
                Δ 出口 EX：{{ formatDelta(activeScenario.deltaExports, activeScenario.unit) }}
              </text>
              <text x="28" y="88" font-size="11" fill="var(--econ-svg-text)">
                Δ 進口 IM：{{ formatDelta(activeScenario.deltaImports, activeScenario.unit) }}
              </text>
              <line x1="28" y1="100" x2="188" y2="100" stroke="#c7d2fe" />
              <text x="28" y="120" font-size="12" font-weight="700" :fill="activeScenario.deltaNx >= 0 ? '#059669' : '#e11d48'">
                ΔNX = {{ formatDelta(activeScenario.deltaNx, activeScenario.unit) }}
              </text>

              <!-- Equals Sign in Center -->
              <circle cx="230" cy="78" r="20" fill="var(--econ-svg-area-emerald)" stroke="#10b981" stroke-width="2" />
              <text x="230" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="var(--econ-svg-emerald-text)">=</text>

              <!-- Financial Market Box -->
              <rect x="259" y="20" width="185" height="115" rx="12" fill="var(--econ-svg-area-amber)" stroke="#fbbf24" stroke-width="1.5" />
              <text x="351" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="var(--econ-svg-amber-text)">
                世界金融市場（NCO）
              </text>
              <text x="271" y="68" font-size="11" fill="var(--econ-svg-text)">
                買外國資產：{{ formatDelta(activeScenario.deltaDomesticForeignAssets, activeScenario.unit) }}
              </text>
              <text x="271" y="88" font-size="11" fill="var(--econ-svg-text)">
                外資買本國：{{ formatDelta(activeScenario.deltaForeignDomesticAssets, activeScenario.unit) }}
              </text>
              <line x1="271" y1="100" x2="432" y2="100" stroke="#fde68a" />
              <text x="271" y="120" font-size="12" font-weight="700" :fill="activeScenario.deltaNco >= 0 ? '#059669' : '#e11d48'">
                ΔNCO = {{ formatDelta(activeScenario.deltaNco, activeScenario.unit) }}
              </text>

              <!-- Bottom Identity Verification Banner -->
              <rect x="16" y="156" width="428" height="48" rx="10" fill="var(--econ-svg-area-emerald)" stroke="#34d399" stroke-width="1.5" />
              <text x="230" y="176" text-anchor="middle" font-size="12" font-weight="700" fill="var(--econ-svg-emerald-text)">
                恆等式檢核：ΔNCO ({{ activeScenario.deltaNco }}) = ΔNX ({{ activeScenario.deltaNx }}) ✓
              </text>
              <text x="230" y="194" text-anchor="middle" font-size="11" fill="var(--econ-svg-emerald-text)">
                國際商品流與國際資本流永遠是同一枚硬幣的兩面
              </text>
            </svg>
          </div>
        </div>

        <div class="lg:col-span-5 space-y-3 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3 text-xs sm:text-sm">
            <div>
              <UBadge color="primary" variant="subtle" size="xs" class="mb-1">第一步 · 交易發生</UBadge>
              <p class="text-stone-700 dark:text-stone-300 leading-relaxed">{{ activeScenario.step1Text }}</p>
            </div>
            <div>
              <UBadge color="warning" variant="subtle" size="xs" class="mb-1">第二步 · 外幣去向</UBadge>
              <p class="text-stone-700 dark:text-stone-300 leading-relaxed">{{ activeScenario.step2Text }}</p>
            </div>
            <div class="rounded-lg bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 p-3 text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
              <strong>關鍵結論：</strong>{{ activeScenario.takeaway }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 2: NCO Sandbox & FDI vs FPI -->
    <div v-else class="mt-5 space-y-5">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <div class="lg:col-span-6 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-sm mb-1.5">
                <span class="font-semibold text-indigo-700 dark:text-indigo-300">本國居民購買外國資產</span>
                <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">${{ domesticBuyForeign }}B</span>
              </div>
              <USlider
                v-model="domesticBuyForeign"
                :min="0"
                :max="400"
                :step="10"
                color="primary"
                @update:model-value="emit('complete')"
              />
            </div>

            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-sm mb-1.5">
                <span class="font-semibold text-amber-700 dark:text-amber-300">外國人購買本國資產</span>
                <span class="font-mono font-bold text-amber-700 dark:text-amber-300">${{ foreignBuyDomestic }}B</span>
              </div>
              <USlider
                v-model="foreignBuyDomestic"
                :min="0"
                :max="400"
                :step="10"
                color="warning"
                @update:model-value="emit('complete')"
              />
            </div>

            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div class="text-xs text-stone-500 dark:text-stone-400">淨資本流出（NCO）</div>
                <div
                  class="text-xl font-mono font-bold"
                  :class="ncoResult.nco > 0 ? 'text-emerald-600 dark:text-emerald-400' : ncoResult.nco < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-stone-700 dark:text-stone-300'"
                >
                  {{ ncoResult.nco >= 0 ? '+' : '' }}${{ ncoResult.nco }}B
                </div>
              </div>
              <UBadge
                :color="ncoResult.nco > 0 ? 'success' : ncoResult.nco < 0 ? 'error' : 'neutral'"
                variant="soft"
              >
                {{ ncoResult.directionLabelZh }}
              </UBadge>
            </div>
          </div>

          <UAlert
            color="neutral"
            variant="subtle"
            icon="i-lucide-info"
            title="影響淨資本流出（NCO）的四大因素"
            description="外國資產實質利率、本國資產實質利率、持有海外資產的經濟與政治違約風險，以及政府對外資持股的管制政策。"
          />
        </div>

        <div class="lg:col-span-6 space-y-3 min-w-0">
          <div class="text-xs font-bold text-stone-700 dark:text-stone-300">
            互動辨識：直接投資（FDI，主動經營）vs. 證券投資（FPI，被動持股）
          </div>
          <div class="space-y-2.5">
            <div
              v-for="item in CAPITAL_FLOW_CASES"
              :key="item.id"
              class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 transition-colors hover:border-indigo-300 dark:hover:border-indigo-700"
            >
              <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <div class="text-sm font-bold text-stone-800 dark:text-stone-200">{{ item.title }}</div>
                  <p class="text-xs text-stone-500 dark:text-stone-400 mt-0.5">{{ item.description }}</p>
                </div>
                <UButton
                  size="xs"
                  variant="soft"
                  :color="revealedCases[item.id] ? 'success' : 'primary'"
                  class="self-start sm:self-auto shrink-0"
                  @click="toggleCase(item.id)"
                >
                  {{ revealedCases[item.id] ? '隱藏解析' : '揭曉分類' }}
                </UButton>
              </div>
              <div v-if="revealedCases[item.id]" class="mt-2.5 pt-2.5 border-t border-stone-100 dark:border-stone-800/80 space-y-1.5">
                <div class="flex flex-wrap gap-1.5">
                  <UBadge :color="item.investmentType === 'fdi' ? 'primary' : 'warning'" variant="subtle" size="xs">
                    {{ item.investmentType === 'fdi' ? '外人直接投資（FDI）' : '外人證券投資（FPI）' }}
                  </UBadge>
                  <UBadge :color="item.ncoDirection === 'increase' ? 'success' : 'error'" variant="subtle" size="xs">
                    {{ item.ncoDirection === 'increase' ? '本國 NCO ↑（資本流出）' : '本國 NCO ↓（資本流入）' }}
                  </UBadge>
                </div>
                <p class="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">{{ item.explanation }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
