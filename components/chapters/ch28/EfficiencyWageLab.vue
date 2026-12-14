<script setup lang="ts">
import { computed, ref } from 'vue'
import { calcEfficiencyWageOutcome, formatPct } from '~/utils/ch28Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeMechanism = ref('effort')
const wageMultiplier = ref(2.0) // Ford's $5/day vs $2.50/day going wage
const interdependence = ref(0.85) // High assembly-line interdependence

const mechanismTabs = [
  { label: '健康', value: 'health' },
  { label: '流動率', value: 'turnover' },
  { label: '素質', value: 'quality' },
  { label: '努力度', value: 'effort' }
]

const mechanismInfo = computed(() => {
  switch (activeMechanism.value) {
    case 'health':
      return {
        title: '勞工健康（Worker Health）',
        body: '薪水較高的勞工能負擔更營養的飲食，身體更健康、體力與生產力也更高。這個機制在收入較低的開發中國家特別重要，但對多數已開發國家影響相對較小。'
      }
    case 'turnover':
      return {
        title: '勞工流動率（Worker Turnover）',
        body: '招募與訓練新員工耗費高額成本，且新人初期的熟練度低於老手。企業支付高於均衡的薪水，能讓員工更願意留任，降低整體生產成本。'
      }
    case 'quality':
      return {
        title: '勞工素質（Worker Quality）',
        body: '面試無法百分百看透應徵者的真實能力。如果企業為了省錢而降薪，最優秀的求職者往往有更好的去處而不會來應徵；維持高薪才能吸引更優質的人才庫。'
      }
    default:
      return {
        title: '勞工努力度（Worker Effort）',
        body: '監督員工是否偷懶（怠工，Shirking）既昂貴又不完美。當企業提供高於市場行情的薪水時，員工失去這份工作的代價變大，便會更努力保住飯碗。'
      }
  }
})

const outcome = computed(() =>
  calcEfficiencyWageOutcome({
    wageMultiplier: wageMultiplier.value,
    interdependence: interdependence.value
  })
)

const applyFordPreset = () => {
  wageMultiplier.value = 2.0
  interdependence.value = 0.9
  emit('complete')
}

const resetDefaults = () => {
  wageMultiplier.value = 1.0
  interdependence.value = 0.5
  activeMechanism.value = 'effort'
}
</script>

<template>
  <section
    id="sec-efficiency-wage"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="success" variant="subtle" size="sm">
            成因四 · 效率工資理論
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          效率工資理論與「日薪五美元」策略
        </h2>
      </div>
      <div class="flex flex-wrap gap-2">
        <UButton size="xs" variant="soft" color="success" @click="applyFordPreset">
          套用福特 $5 日薪案例
        </UButton>
        <UButton
          icon="i-lucide-rotate-ccw"
          variant="soft"
          color="neutral"
          size="xs"
          @click="resetDefaults"
        >
          重設
        </UButton>
      </div>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 企業竟然「自願」發兩倍高薪？
      </div>
      最低工資法與工會都是從外部「逼」企業維持高薪；但<strong>效率工資（Efficiency Wages）</strong>指出，就算沒有法規或工會限制，企業有時也會<strong>自願</strong>支付高於市場均衡的薪資——因為高薪能大幅提升員工健康、留任率、素質與工作努力，反而讓單位成本更低、利潤更高。1914 年亨利·福特在裝配線推出日薪 5 美元（約當時行情兩倍），門口瞬間大排長龍，事後他稱這是「做過最棒的節省成本決策」。
    </div>

    <!-- 4 Mechanisms Tabs -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200">四種效率工資機制</h3>
        <UTabs v-model="activeMechanism" :items="mechanismTabs" size="xs" @update:model-value="emit('complete')" />
      </div>
      <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
        <div class="text-sm font-bold text-emerald-800 dark:text-emerald-300">{{ mechanismInfo.title }}</div>
        <p class="mt-1 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-stone-400">{{ mechanismInfo.body }}</p>
      </div>
    </div>

    <!-- Profit & Cost Simulator -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div class="lg:col-span-6 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
        <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200">企業薪酬策略模擬器</h3>

        <div>
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-stone-300 mb-1.5">
            <span>日薪水準（市場均衡 $2.50／日）</span>
            <span class="font-bold text-emerald-700 dark:text-emerald-300">${{ outcome.dailyWage.toFixed(2) }}（{{ wageMultiplier.toFixed(1) }}×）</span>
          </div>
          <USlider
            v-model="wageMultiplier"
            :min="0.8"
            :max="2.2"
            :step="0.1"
            color="success"
            @update:model-value="emit('complete')"
          />
        </div>

        <div>
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-stone-300 mb-1.5">
            <span>員工工作互相依存度（如流水線裝配線）</span>
            <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ Math.round(interdependence * 100) }}%</span>
          </div>
          <USlider
            v-model="interdependence"
            :min="0"
            :max="1"
            :step="0.05"
            color="primary"
            @update:model-value="emit('complete')"
          />
          <p class="mt-1 text-xs text-slate-500 dark:text-stone-400">
            高度互相依存的裝配線中，只要一個人缺席或動作慢，整條產線都會卡住，因此高薪換取低離職與高效率特別划算。
          </p>
        </div>

        <UAlert
          :color="outcome.isAboveEquilibriumOptimal ? 'success' : wageMultiplier > 1 ? 'warning' : 'neutral'"
          variant="soft"
          :icon="outcome.isAboveEquilibriumOptimal ? 'i-lucide-check-circle' : 'i-lucide-scale'"
          :title="
            outcome.isAboveEquilibriumOptimal
              ? '高薪策略成功壓低單位成本！'
              : wageMultiplier > 1
                ? '薪資溢酬高於生產力增幅'
                : '目前位於或低於市場均衡工資'
          "
          :description="
            outcome.isAboveEquilibriumOptimal
              ? '雖然多付了薪水，但生產力提升與離職率下降足以抵銷加薪成本，企業利潤高於均衡工資水準。'
              : '調整工資倍數與工作互相依存度，觀察企業何時願意自願發高薪並造成門口排隊求職（勞動剩餘）。'
          "
        />
      </div>

      <div class="lg:col-span-6 min-w-0 grid grid-cols-2 gap-3">
        <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-3">
          <div class="text-xs text-emerald-700 dark:text-emerald-300">生產力指數（均衡 = 100）</div>
          <div class="text-xl font-bold text-emerald-900 dark:text-emerald-200 mt-0.5">{{ outcome.productivityIndex }}</div>
        </div>
        <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3">
          <div class="text-xs text-indigo-700 dark:text-indigo-300">企業利潤指數（均衡 = 100）</div>
          <div class="text-xl font-bold text-indigo-900 dark:text-indigo-200 mt-0.5">{{ outcome.profitIndex }}</div>
        </div>
        <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-3">
          <div class="text-xs text-amber-700 dark:text-amber-300">員工離職率（年）</div>
          <div class="text-xl font-bold text-amber-900 dark:text-amber-200 mt-0.5">{{ formatPct(outcome.turnoverRatePct) }}</div>
        </div>
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
          <div class="text-xs text-slate-600 dark:text-stone-400">缺勤率</div>
          <div class="text-xl font-bold text-slate-900 dark:text-stone-100 mt-0.5">{{ formatPct(outcome.absenteeismRatePct) }}</div>
        </div>
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
          <div class="text-xs text-slate-600 dark:text-stone-400">單位勞動成本（均衡 = 100）</div>
          <div class="text-xl font-bold mt-0.5" :class="outcome.unitLaborCostIndex < 100 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'">
            {{ outcome.unitLaborCostIndex }}
          </div>
        </div>
        <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-3">
          <div class="text-xs text-rose-700 dark:text-rose-300">排隊超額求職（失業）</div>
          <div class="text-xl font-bold text-rose-800 dark:text-rose-300 mt-0.5">{{ formatPct(outcome.laborSurplusPct) }}</div>
        </div>
      </div>
    </div>
  </section>
</template>
