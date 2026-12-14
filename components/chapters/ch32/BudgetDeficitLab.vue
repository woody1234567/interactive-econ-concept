<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  DEFAULT_OPEN_ECONOMY_PARAMS,
  solveOpenEconomyEquilibrium,
  compareEquilibria,
  formatSigned,
  type OpenEconomyParams
} from '~/utils/ch32Economy'
import OpenEconomyThreePanelSvg from '~/components/chapters/ch32/OpenEconomyThreePanelSvg.vue'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

type FiscalScenarioId = 'deficit' | 'saving' | 'itc'

const activeScenario = ref<FiscalScenarioId>('deficit')
const magnitude = ref(200)
const activeStep = ref(0)

const scenarios: Record<
  FiscalScenarioId,
  {
    label: string
    badge: string
    summary: string
    steps: { title: string; detail: string; panel: 'lf' | 'nco' | 'fx' }[]
  }
> = {
  deficit: {
    label: '政府預算赤字擴大（雙赤字）',
    badge: 'S 左移',
    summary: '政府減稅或擴大支出造成負的公共儲蓄，減少國民儲蓄，最終推升利率、排擠投資、推升匯率並擴大貿易逆差。',
    steps: [
      { title: '1. 可貸資金供給左移', detail: '預算赤字代表負的公共儲蓄，國民儲蓄減少，可貸資金供給線 S 左移。', panel: 'lf' },
      { title: '2. 實質利率上升、排擠國內投資', detail: '資金變少推升實質利率 r，企業與家庭減少借款，國內投資 I 遭到排擠。', panel: 'lf' },
      { title: '3. 淨資本流出（NCO）減少', detail: '國內高利率讓本國資產更吸引人，國內資金少往外跑、外資湧入，NCO 下降。', panel: 'nco' },
      { title: '4. 外匯市場本幣供給左移', detail: '由於本國人買海外資產減少，需要拿去換外幣的本國貨幣供給線左移。', panel: 'fx' },
      { title: '5. 實質匯率升值、貿易推向逆差', detail: '本幣升值讓本國商品變貴、外國商品變便宜，出口減少且進口增加，形成「雙赤字」。', panel: 'fx' }
    ]
  },
  saving: {
    label: '縮減赤字／民間儲蓄增加',
    badge: 'S 右移',
    summary: '當政府縮減預算赤字或民眾決定把更多所得存起來，資金供給擴大，利率下降並同時帶動國內投資與淨出口成長。',
    steps: [
      { title: '1. 可貸資金供給右移', detail: '國民儲蓄上升，可貸資金市場的供給線向右移動。', panel: 'lf' },
      { title: '2. 實質利率下降、國內投資增加', detail: '資金更充裕壓低實質利率 r，鼓勵企業擴建廠房與設備（I 上升）。', panel: 'lf' },
      { title: '3. 淨資本流出（NCO）增加', detail: '國內利率較低促使更多資金尋求海外高報酬資產，NCO 上升。', panel: 'nco' },
      { title: '4. 外匯市場本幣供給右移', detail: '本國投資人把更多本幣換成外幣購買海外資產，外匯供給線右移。', panel: 'fx' },
      { title: '5. 實質匯率貶值、淨出口增加', detail: '本幣貶值使本國商品在國際市場更有價格競爭力，出口增加、進口減少。', panel: 'fx' }
    ]
  },
  itc: {
    label: '投資租稅抵減（獎勵國內投資）',
    badge: 'D_LF 右移',
    summary: '政府補貼企業購置資本設備雖然成功拉高國內投資，卻因推升利率與匯率而打擊出口商——這正是大型出口企業經常反對投資補貼的原因！',
    steps: [
      { title: '1. 可貸資金需求右移', detail: '投資租稅抵減提高投資誘因，在任一利率下國內投資 I 增加，帶動資金需求線右移。', panel: 'lf' },
      { title: '2. 實質利率上升、S 與 I 同增', detail: '資金需求推升實質利率 r，吸引更多儲蓄 S，國內投資 I 淨增加。', panel: 'lf' },
      { title: '3. 淨資本流出（NCO）下降', detail: '較高的國內利率留住國內資金並吸引外資，NCO 沿曲線減少。', panel: 'nco' },
      { title: '4. 外匯市場本幣供給左移', detail: 'NCO 減少導致外匯市場的本幣供給線向左移動。', panel: 'fx' },
      { title: '5. 匯率升值、出口商受創', detail: '本幣實質升值推升出口商品售價，淨出口 NX 下滑，讓大型出口產業蒙受損失。', panel: 'fx' }
    ]
  }
}

const currentParams = computed<OpenEconomyParams>(() => {
  if (activeScenario.value === 'deficit') {
    return { ...DEFAULT_OPEN_ECONOMY_PARAMS, deltaS: -magnitude.value }
  }
  if (activeScenario.value === 'saving') {
    return { ...DEFAULT_OPEN_ECONOMY_PARAMS, deltaS: magnitude.value }
  }
  return { ...DEFAULT_OPEN_ECONOMY_PARAMS, deltaI: magnitude.value }
})

const eqBase = computed(() => solveOpenEconomyEquilibrium(DEFAULT_OPEN_ECONOMY_PARAMS))
const eqNow = computed(() => solveOpenEconomyEquilibrium(currentParams.value))
const delta = computed(() => compareEquilibria(eqBase.value, eqNow.value))

const currentHighlight = computed<'all' | 'lf' | 'nco' | 'fx'>(() => {
  if (activeStep.value === 0) return 'all'
  return scenarios[activeScenario.value].steps[activeStep.value - 1]?.panel ?? 'all'
})

function selectScenario(id: FiscalScenarioId) {
  activeScenario.value = id
  activeStep.value = 0
  emit('complete')
}

function selectStep(stepIndex: number) {
  activeStep.value = activeStep.value === stepIndex ? 0 : stepIndex
  emit('complete')
}

function resetDefaults() {
  activeScenario.value = 'deficit'
  magnitude.value = 200
  activeStep.value = 0
}
</script>

<template>
  <section
    id="sec-budget-deficit"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="error" variant="subtle" size="sm">政策衝擊一 · 財政與儲蓄</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Government Budget Deficits & Twin Deficits</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          財政政策與「雙赤字」模擬器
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

    <div class="mt-4 rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 1980 年代的「雙赤字」之謎
      </div>
      1980 年代初，美國雷根政府實施大規模減稅，卻未同步削減政府支出，聯邦預算赤字迅速膨脹。令人意外的是，原本看似屬於「國內財政」的預算赤字，竟同步引爆了龐大的<strong>貿易逆差</strong>，經濟學家因此將兩者合稱為<strong>雙赤字（Twin Deficits）</strong>。為什麼政府借錢花費，最後會變成進出口失衡？切換下方三種財政情境並點選五步驟因果骨牌，親眼追蹤傳導鏈！
    </div>

    <!-- Scenario preset buttons -->
    <div class="mt-5 flex flex-wrap gap-2">
      <UButton
        v-for="(sc, key) in scenarios"
        :key="key"
        size="sm"
        :color="activeScenario === key ? 'primary' : 'neutral'"
        :variant="activeScenario === key ? 'solid' : 'outline'"
        @click="selectScenario(key as FiscalScenarioId)"
      >
        {{ sc.label }}
        <UBadge
          :color="activeScenario === key ? 'secondary' : 'neutral'"
          variant="soft"
          size="xs"
          class="ml-1"
        >
          {{ sc.badge }}
        </UBadge>
      </UButton>
    </div>

    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <!-- Magnitude slider -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">政策衝擊規模</span>
            <UBadge color="primary" variant="solid" size="sm" class="font-mono">
              ${{ magnitude }}B
            </UBadge>
          </div>
          <USlider
            v-model="magnitude"
            :min="50"
            :max="350"
            :step="25"
            color="primary"
            class="w-full"
            @update:model-value="emit('complete')"
          />
          <p class="text-xs leading-relaxed text-slate-600 dark:text-stone-400">
            {{ scenarios[activeScenario].summary }}
          </p>
        </div>

        <!-- Before / After KPI Grid -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-[11px] font-semibold text-stone-500 dark:text-stone-400">實質利率 r</div>
            <div class="mt-0.5 text-base font-bold font-mono text-slate-900 dark:text-stone-100">
              {{ eqBase.r.toFixed(1) }}% → {{ eqNow.r.toFixed(2) }}%
            </div>
            <div class="text-[11px] font-mono" :class="delta.r > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'">
              {{ formatSigned(delta.r, 2, '%') }}
            </div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-[11px] font-semibold text-stone-500 dark:text-stone-400">實質匯率 E</div>
            <div class="mt-0.5 text-base font-bold font-mono text-slate-900 dark:text-stone-100">
              {{ eqBase.e.toFixed(2) }} → {{ eqNow.e.toFixed(2) }}
            </div>
            <div class="text-[11px] font-mono" :class="delta.e > 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-amber-600 dark:text-amber-400'">
              {{ delta.e > 0 ? '升值' : '貶值' }} {{ formatSigned(delta.e, 2) }}
            </div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-[11px] font-semibold text-stone-500 dark:text-stone-400">國內投資 I</div>
            <div class="mt-0.5 text-base font-bold font-mono text-slate-900 dark:text-stone-100">${{ eqNow.investment }}B</div>
            <div class="text-[11px] font-mono" :class="delta.investment >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'">
              {{ formatSigned(delta.investment, 0, 'B') }}
            </div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-[11px] font-semibold text-stone-500 dark:text-stone-400">淨出口 NX (=NCO)</div>
            <div class="mt-0.5 text-base font-bold font-mono text-slate-900 dark:text-stone-100">${{ eqNow.nx }}B</div>
            <div class="text-[11px] font-mono" :class="delta.nx >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'">
              {{ formatSigned(delta.nx, 0, 'B') }}
            </div>
          </div>
        </div>

        <!-- 5-Step Causal Chain Stepper -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-slate-800 dark:text-stone-200">五步驟因果傳導（點選高亮對應圖表）</span>
            <button
              v-if="activeStep !== 0"
              type="button"
              class="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              @click="activeStep = 0"
            >
              顯示全部
            </button>
          </div>
          <button
            v-for="(step, idx) in scenarios[activeScenario].steps"
            :key="step.title"
            type="button"
            class="w-full text-left rounded-lg border p-2.5 transition-colors cursor-pointer"
            :class="activeStep === idx + 1
              ? 'border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/40'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 hover:bg-stone-100/60 dark:hover:bg-stone-800/60'"
            @click="selectStep(idx + 1)"
          >
            <div class="text-xs font-bold text-slate-800 dark:text-stone-200">{{ step.title }}</div>
            <p class="mt-0.5 text-[11px] leading-relaxed text-slate-600 dark:text-stone-400">{{ step.detail }}</p>
          </button>
        </div>
      </div>

      <div class="lg:col-span-7 min-w-0">
        <OpenEconomyThreePanelSvg
          :params="currentParams"
          :highlight-panel="currentHighlight"
        />
      </div>
    </div>
  </section>
</template>
