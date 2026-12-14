<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  DEFAULT_OPEN_ECONOMY_PARAMS,
  solveOpenEconomyEquilibrium,
  compareEquilibria,
  evaluateQuotaSectorEffects,
  formatSigned,
  type OpenEconomyParams
} from '~/utils/ch32Economy'
import OpenEconomyThreePanelSvg from '~/components/chapters/ch32/OpenEconomyThreePanelSvg.vue'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

type TradePolicyMode = 'quota' | 'balanced-subsidy' | 'deficit-subsidy'

const policyMode = ref<TradePolicyMode>('quota')
const policyStrength = ref(100)

const policyOptions: { id: TradePolicyMode; label: string; tag: string }[] = [
  { id: 'quota', label: '進口配額／關稅／VER', tag: '僅移 D_FX' },
  { id: 'balanced-subsidy', label: '財政平衡出口補貼', tag: '僅移 D_FX' },
  { id: 'deficit-subsidy', label: '舉債融通的出口補貼', tag: 'D_FX 右移 + S 左移' }
]

const currentParams = computed<OpenEconomyParams>(() => {
  if (policyMode.value === 'deficit-subsidy') {
    return {
      ...DEFAULT_OPEN_ECONOMY_PARAMS,
      deltaNX: policyStrength.value,
      deltaS: -policyStrength.value
    }
  }
  return {
    ...DEFAULT_OPEN_ECONOMY_PARAMS,
    deltaNX: policyStrength.value
  }
})

const eqBase = computed(() => solveOpenEconomyEquilibrium(DEFAULT_OPEN_ECONOMY_PARAMS))
const eqNow = computed(() => solveOpenEconomyEquilibrium(currentParams.value))
const delta = computed(() => compareEquilibria(eqBase.value, eqNow.value))
const sector = computed(() => evaluateQuotaSectorEffects(policyStrength.value))

function selectMode(mode: TradePolicyMode) {
  policyMode.value = mode
  emit('complete')
}

function resetDefaults() {
  policyMode.value = 'quota'
  policyStrength.value = 100
}
</script>

<template>
  <section
    id="sec-trade-policy"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="secondary" variant="subtle" size="sm">政策衝擊二 · 貿易保護悖論</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Trade Policy: Tariffs, Quotas & Export Subsidies</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          貿易政策悖論：為何進口配額無法縮減貿易逆差？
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

    <div class="mt-4 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 汽車業遊說團與波音的無奈
      </div>
      美國汽車製造業面對日本車廠的激烈競爭，遊說政府對日本進口車實施<strong>進口配額（Import Quota）</strong>或「自動出口設限（VER）」，宣稱只要少買日本車就能縮小全國貿易逆差。然而在開放經濟模型裡，<strong>NX = NCO = S − I</strong>：只要沒有改變國民儲蓄（S）或國內投資（I），貿易政策就完全無法撼動總體貿易餘額！相反地，匯率升值會讓其他美國出口產業（例如波音客機）付出代價。
    </div>

    <!-- Policy mode selector -->
    <div class="mt-5 flex flex-wrap gap-2">
      <UButton
        v-for="opt in policyOptions"
        :key="opt.id"
        size="sm"
        :color="policyMode === opt.id ? 'primary' : 'neutral'"
        :variant="policyMode === opt.id ? 'solid' : 'outline'"
        @click="selectMode(opt.id)"
      >
        {{ opt.label }}
        <UBadge
          :color="policyMode === opt.id ? 'secondary' : 'neutral'"
          variant="soft"
          size="xs"
          class="ml-1"
        >
          {{ opt.tag }}
        </UBadge>
      </UButton>
    </div>

    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">貿易干預強度（ΔNX 初始推力）</span>
            <UBadge color="secondary" variant="solid" size="sm" class="font-mono">
              +${{ policyStrength }}B
            </UBadge>
          </div>
          <USlider
            v-model="policyStrength"
            :min="25"
            :max="150"
            :step="25"
            color="secondary"
            class="w-full"
            @update:model-value="emit('complete')"
          />
        </div>

        <!-- Result alert -->
        <UAlert
          :color="policyMode === 'deficit-subsidy' ? 'error' : 'warning'"
          variant="soft"
          :icon="policyMode === 'deficit-subsidy' ? 'i-lucide-trending-down' : 'i-lucide-scale'"
          :title="policyMode === 'quota'
            ? '結論：總體淨出口變動為 $0B（進出口同幅縮減）'
            : policyMode === 'balanced-subsidy'
              ? '結論：財政平衡出口補貼同樣讓總體淨出口變動為 $0B'
              : `結論：舉債補貼出口反而讓淨出口惡化 ${formatSigned(delta.nx, 0, 'B')}！`"
          :description="policyMode === 'quota'
            ? `進口配額使外匯需求右移，美元實質升值 +${sector.appreciationPct}%（E：${eqBase.e.toFixed(2)} → ${eqNow.e.toFixed(2)}），直接抵銷減少進口的貿易順差效果。`
            : policyMode === 'balanced-subsidy'
              ? `出口補貼推升美元實質升值 +${sector.appreciationPct}%，壓抑其他出口並刺激進口，總體貿易餘額絲毫未變（進出口同幅增加）。`
              : `不增稅不減支的出口補貼會擴大預算赤字（S 左移），推升利率 r 至 ${eqNow.r.toFixed(2)}% 並壓低 NCO，外匯供給左移叠加需求右移，使美元大升至 ${eqNow.e.toFixed(2)}，貿易逆差不減反增！`"
        />

        <!-- Microeconomic Winners vs Losers Card -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3">
          <div class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-stone-400">
            個體衝擊拆解：誰贏了？誰輸了？
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div class="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-3">
              <div class="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                <UIcon name="i-lucide-car" class="h-4 w-4 shrink-0" />
                受保護產業（如通用汽車）
              </div>
              <div class="mt-1 font-mono text-sm font-bold text-emerald-900 dark:text-emerald-200">
                淨銷售變化：+${{ sector.protectedIndustryGain }}B
              </div>
              <p class="mt-1 text-[11px] text-emerald-800/80 dark:text-emerald-300/80">
                日本進口車變少，國內車廠競爭壓力減輕，美日雙邊淨出口上升。
              </p>
            </div>
            <div class="rounded-lg border border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30 p-3">
              <div class="flex items-center gap-1.5 text-xs font-bold text-rose-800 dark:text-rose-300">
                <UIcon name="i-lucide-plane" class="h-4 w-4 shrink-0" />
                其他出口業（如波音客機）
              </div>
              <div class="mt-1 font-mono text-sm font-bold text-rose-900 dark:text-rose-200">
                淨銷售變化：-${{ Math.abs(sector.exportIndustryLoss) }}B
              </div>
              <p class="mt-1 text-[11px] text-rose-800/80 dark:text-rose-300/80">
                美元升值讓波音難敵歐洲空中巴士，美歐雙邊淨出口下降，剛好抵銷整體貿易效果。
              </p>
            </div>
          </div>
          <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 px-3 py-2 text-[11px] text-stone-600 dark:text-stone-400">
            <strong>經濟學核心洞見：</strong>貿易政策的影響本質上是<strong>個體經濟（特定產業與雙邊貿易重分配）</strong>，而非總體貿易餘額；保護單一產業還會犧牲自由貿易的專業化比較利益。
          </div>
        </div>
      </div>

      <div class="lg:col-span-7 min-w-0">
        <OpenEconomyThreePanelSvg
          :params="currentParams"
          :highlight-panel="policyMode === 'deficit-subsidy' ? 'all' : 'fx'"
        />
      </div>
    </div>
  </section>
</template>
