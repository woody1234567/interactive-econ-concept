<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  type AboveEqMechanism,
  computeAboveEquilibriumLaborMarket
} from '~/utils/ch19Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const mechanism = ref<AboveEqMechanism>('minimum-wage')
const setWage = ref(20)

const mechanismInfo: Record<
  AboveEqMechanism,
  {
    label: string
    badge: string
    defaultWage: number
    summary: string
    bullets: string[]
  }
> = {
  'minimum-wage': {
    label: '最低工資法（Minimum-Wage Laws）',
    badge: '政府法規下限',
    defaultWage: 20,
    summary: '政府規定法定最低時薪。對高薪專業人員沒有影響（其均衡工資遠高於法定底線），但對低技能或初入職場的勞工，會把工資推升至均衡之上。',
    bullets: [
      '仍在職的勞工可領到較高時薪。',
      '企業減少雇用人數（需求量下降），同時吸引更多人求職（供給量上升），造成勞動剩餘（失業）。'
    ]
  },
  union: {
    label: '工會與罷工（Unions & Strikes）',
    badge: '集體談判力量',
    defaultWage: 19,
    summary: '工會（Union）是代表勞工與雇主協商工資與勞動條件的組織。工會可透過威脅發動罷工（Strike，有組織地撤回勞動供給）來取得談判籌碼。',
    bullets: [
      '實證研究顯示，工會成員的薪資通常比條件相近的非工會勞工高出約 10% 至 20%。',
      '工資高於均衡水準時，該工會部門的職缺減少，部分求職者無法進入而轉往其他部門或失業。'
    ]
  },
  'efficiency-wage': {
    label: '效率工資（Efficiency Wages）',
    badge: '企業自願加薪',
    defaultWage: 21,
    summary: '效率工資理論指出：企業有時「自願」支付高於市場均衡的工資，因為高薪能顯著提升員工生產力，反而讓公司更賺錢。',
    bullets: [
      '降低離職率：減少重新招募與培訓新人的龐大成本。',
      '激勵努力工作：高薪讓員工更珍惜職位、減少偷懶。',
      '吸引高素質人才：開出高薪能吸引能力最強的應徵者前來投遞履歷。'
    ]
  }
}

const activeInfo = computed(() => mechanismInfo[mechanism.value])
const result = computed(() => computeAboveEquilibriumLaborMarket(setWage.value))

const selectMechanism = (m: AboveEqMechanism) => {
  mechanism.value = m
  setWage.value = mechanismInfo[m].defaultWage
  emit('complete')
}

const onSliderChange = () => {
  emit('complete')
}

const resetDefaults = () => {
  mechanism.value = 'minimum-wage'
  setWage.value = 20
}

// SVG helpers (viewBox 0 0 380 240)
// L: 0..200 -> x: 48..354
// W: 0..38  -> y: 204..22
const mapX = (l: number) => 48 + (Math.max(0, Math.min(200, l)) / 200) * 306
const mapY = (w: number) => 204 - (Math.max(0, Math.min(38, w)) / 38) * 182
</script>

<template>
  <section
    id="sec-above-eq"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="error" variant="subtle" size="sm">失衡分析 · 勞動剩餘與失業</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">三種機制互動模擬</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          高於均衡的工資：最低工資、工會罷工與效率工資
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

    <!-- Background story -->
    <div class="rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300 space-y-2">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300">
        背景故事 · 為什麼明明一堆人想工作，薪水卻不往下掉？
      </div>
      <p>
        前面的分析都假設工資會自由上下調整，直到勞動供給等於勞動需求。但在現實社會中，有三大力量常常把工資固定在「均衡水準之上」：政府立法規定最低工資、工會以罷工威脅談判加薪，或是企業為了留住好員工而主動開出超額高薪（效率工資）。
      </p>
      <p>
        不論原因是哪一種，只要實際工資被推升到市場均衡點之上，就會同時吸引更多人投入求職、並迫使雇主縮減名額——兩者之間的缺口，就是經濟學上的<strong>勞動剩餘（失業）</strong>。
      </p>
    </div>

    <!-- Mechanism selector -->
    <div class="flex flex-wrap gap-2">
      <UButton
        v-for="(info, key) in mechanismInfo"
        :key="key"
        size="xs"
        :color="mechanism === key ? 'primary' : 'neutral'"
        :variant="mechanism === key ? 'solid' : 'soft'"
        @click="selectMechanism(key as AboveEqMechanism)"
      >
        {{ info.label }}
      </UButton>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <!-- Left: SVG Labor Market -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs sm:text-sm font-bold text-slate-800 dark:text-stone-200">
            勞動市場供需圖（均衡時薪 W* = $16，均衡就業 L* = 100 千人）
          </span>
          <UBadge :color="result.isBinding ? 'error' : 'success'" variant="subtle" size="sm">
            {{ result.isBinding ? '具約束力（產生失業）' : '低於均衡（市場維持均衡）' }}
          </UBadge>
        </div>

        <svg viewBox="0 0 380 240" class="w-full h-auto max-w-full select-none">
          <!-- Axes -->
          <line x1="48" y1="204" x2="362" y2="204" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
          <line x1="48" y1="204" x2="48" y2="18" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
          <text x="10" y="24" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">時薪 W</text>
          <text x="304" y="226" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">勞動量 L</text>

          <!-- Demand: W = 36 - 0.2L -->
          <line :x1="mapX(0)" :y1="mapY(36)" :x2="mapX(180)" :y2="mapY(0)" stroke="#4f46e5" stroke-width="2.5" />
          <text :x="mapX(158)" :y="mapY(5)" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">勞動需求 D</text>

          <!-- Supply: W = 6 + 0.1L -->
          <line :x1="mapX(0)" :y1="mapY(6)" :x2="mapX(200)" :y2="mapY(26)" stroke="#d97706" stroke-width="2.5" />
          <text :x="mapX(155)" :y="mapY(25) - 6" class="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">勞動供給 S</text>

          <!-- Equilibrium reference -->
          <line
            x1="48"
            :y1="mapY(16)"
            :x2="mapX(100)"
            :y2="mapY(16)"
            stroke="var(--econ-svg-muted-slate)"
            stroke-width="1.2"
            stroke-dasharray="4 4"
          />
          <line
            :x1="mapX(100)"
            :y1="mapY(16)"
            :x2="mapX(100)"
            :y2="204"
            stroke="var(--econ-svg-muted-slate)"
            stroke-width="1.2"
            stroke-dasharray="4 4"
          />
          <circle :cx="mapX(100)" :cy="mapY(16)" r="4.5" fill="#059669" />
          <text x="8" :y="mapY(16) + 4" class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-semibold">$16</text>

          <!-- Set Wage horizontal line -->
          <line
            x1="48"
            :y1="mapY(setWage)"
            x2="354"
            :y2="mapY(setWage)"
            :stroke="result.isBinding ? '#e11d48' : '#64748b'"
            stroke-width="2"
            stroke-dasharray="6 4"
          />
          <text
            x="8"
            :y="mapY(setWage) + 4"
            :class="result.isBinding ? 'fill-rose-700 dark:fill-rose-300' : 'fill-slate-600 dark:fill-stone-300'"
            class="text-[11px] font-bold"
          >
            ${{ setWage }}
          </text>

          <!-- Surplus / Unemployment bracket when binding -->
          <template v-if="result.isBinding">
            <rect
              :x="mapX(result.quantityDemanded)"
              :y="mapY(setWage) - 6"
              :width="Math.max(0, mapX(result.quantitySupplied) - mapX(result.quantityDemanded))"
              height="12"
              fill="var(--econ-svg-area-rose)"
              opacity="0.85"
              rx="3"
            />
            <line
              :x1="mapX(result.quantityDemanded)"
              :y1="mapY(setWage)"
              :x2="mapX(result.quantityDemanded)"
              :y2="204"
              stroke="#4f46e5"
              stroke-width="1.4"
              stroke-dasharray="3 3"
            />
            <line
              :x1="mapX(result.quantitySupplied)"
              :y1="mapY(setWage)"
              :x2="mapX(result.quantitySupplied)"
              :y2="204"
              stroke="#d97706"
              stroke-width="1.4"
              stroke-dasharray="3 3"
            />
            <circle :cx="mapX(result.quantityDemanded)" :cy="mapY(setWage)" r="4.5" fill="#4f46e5" />
            <circle :cx="mapX(result.quantitySupplied)" :cy="mapY(setWage)" r="4.5" fill="#d97706" />

            <text
              :x="(mapX(result.quantityDemanded) + mapX(result.quantitySupplied)) / 2"
              :y="mapY(setWage) - 11"
              text-anchor="middle"
              class="fill-rose-700 dark:fill-rose-300 text-[11px] font-bold"
            >
              失業（剩餘）= {{ result.unemployment }} 千人
            </text>
            <text :x="mapX(result.quantityDemanded) - 10" y="218" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">
              {{ result.quantityDemanded }}
            </text>
            <text :x="mapX(result.quantitySupplied) - 10" y="218" class="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">
              {{ result.quantitySupplied }}
            </text>
          </template>
        </svg>

        <!-- Wage slider -->
        <div class="space-y-2 pt-1">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-stone-300">
            <span>設定工資水準（高於 $16 即高於均衡）</span>
            <UBadge :color="result.isBinding ? 'error' : 'neutral'" variant="solid" size="sm">
              設定時薪：${{ setWage }} / hr
            </UBadge>
          </div>
          <USlider
            v-model="setWage"
            :min="10"
            :max="26"
            :step="1"
            color="error"
            @update:model-value="onSliderChange"
          />
        </div>
      </div>

      <!-- Right: Mechanism explanation & KPIs -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ activeInfo.label }}</h3>
            <UBadge color="primary" variant="subtle" size="xs">{{ activeInfo.badge }}</UBadge>
          </div>
          <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">{{ activeInfo.summary }}</p>
          <ul class="space-y-1.5 text-xs text-slate-600 dark:text-stone-400 list-disc pl-4">
            <li v-for="(b, idx) in activeInfo.bullets" :key="idx">{{ b }}</li>
          </ul>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">實際雇用人數 (Q_D)</div>
            <div class="text-lg font-bold text-indigo-700 dark:text-indigo-300">{{ result.actualEmployment }} 千人</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">願意求職人數 (Q_S)</div>
            <div class="text-lg font-bold text-amber-700 dark:text-amber-300">{{ result.quantitySupplied }} 千人</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">勞動剩餘（失業人數）</div>
            <div class="text-lg font-bold" :class="result.unemployment > 0 ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'">
              {{ result.unemployment }} 千人
            </div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">高於均衡工資幅度</div>
            <div class="text-lg font-bold text-slate-800 dark:text-stone-200">+{{ result.wagePremiumPct }}%</div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
