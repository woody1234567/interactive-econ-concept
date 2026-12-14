<script setup lang="ts">
import { computed, ref } from 'vue'
import { calcJobSearchUITradeoff, formatPct } from '~/utils/ch28Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeShift = ref('oil-drop')
const shiftTabs = [
  { label: '油價下跌', value: 'oil-drop' },
  { label: '油價上漲', value: 'oil-rise' },
  { label: '筆電偏好轉換', value: 'tech-shift' }
]

const shiftDetails = computed(() => {
  if (activeShift.value === 'oil-drop') {
    return {
      contracting: '阿拉斯加採油產業',
      contractReason: '原油價格下跌 → 利潤縮水 → 減產與裁員',
      expanding: '密西根汽車製造業',
      expandReason: '汽油變便宜 → 消費者更願意買車 → 擴產與徵才',
      takeaway: '即使整體消費總量不變，產業間的需求轉移（Sectoral Shift）仍需要時間讓工人跨區、跨業重新媒合。'
    }
  }
  if (activeShift.value === 'oil-rise') {
    return {
      contracting: '密西根汽車製造業',
      contractReason: '油價飆漲 → 養車成本提高 → 車市降溫裁員',
      expanding: '阿拉斯加採油產業',
      expandReason: '原油價值上升 → 鑽探活動增加 → 招募人手',
      takeaway: '油價劇烈波動會同時製造「失業的人」與「找不到人的職缺」，這就是摩擦性失業難以歸零的原因。'
    }
  }
  return {
    contracting: '傳統桌機／A 品牌工廠',
    contractReason: '消費者轉向新品牌與行動裝置 → 訂單流失裁員',
    expanding: '熱門 B 品牌與雲端產業',
    expandReason: '市占率成長 → 急需工程師與產線技術員',
    takeaway: '高度動態的市場經濟每年都有超過 10% 製造業職位消失、同時創造大量新職位，帶動長期生產力進步。'
  }
})

const uiReplacementRatePct = ref(50)
const uiDurationWeeks = ref(26)
const matchingEfficiency = ref(55)

const uiResult = computed(() =>
  calcJobSearchUITradeoff({
    uiReplacementRatePct: uiReplacementRatePct.value,
    uiDurationWeeks: uiDurationWeeks.value,
    matchingEfficiency: matchingEfficiency.value
  })
)

const policyItems = [
  {
    label: '真實實驗：快速再就業獎金的效果',
    content: '1985 年伊利諾州曾隨機挑選一群申請失業給付的勞工，承諾只要在 11 週內找到新工作就發給 500 美元獎金。結果顯示，這組人的平均失業期間比對照組縮短了 7%，證明「誘因設計」會直接影響求職投入程度。'
  },
  {
    label: '給付期滿前後的求職行為變化',
    content: '追蹤研究發現，失業保險通常會在 6 個月或 1 年後到期；就在給付即將停發的那段時間，失業者找到新工作的機率會顯著跳升。這說明失業保險在減輕經濟壓力的同時，也確實降低了部分求職急迫感。'
  },
  {
    label: '公共政策辯論：政府該介入媒合嗎？',
    content: '支持者認為政府就業站與職業訓練能加速勞工從衰退產業轉型至成長產業、減少不公平；反對者則認為民間人力銀行、網路徵才、校園徵才與企業內訓通常比政府更有效率，能更精準傳遞職缺與技能資訊。'
  },
  {
    label: '福利制度是否壓低了整體就業率？',
    content: '有經濟學者指出，除了延長失業給付外，食物券、身心障礙給付與高等教育補助等政策若設計不當，可能降低部分人口進入或留在職場的誘因。然而，也有人強調這些制度是重要的社會安全網，因此如何兼顧保障與誘因始終是重大權衡。'
  }
]

const resetDefaults = () => {
  activeShift.value = 'oil-drop'
  uiReplacementRatePct.value = 50
  uiDurationWeeks.value = 26
  matchingEfficiency.value = 55
}
</script>

<template>
  <section
    id="sec-job-search"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">
            成因一 · 摩擦性失業
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          工作搜尋、部門移動與失業保險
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
        背景故事 · 為什麼明明有職缺，還是有人失業？
      </div>
      每個人的專長、興趣與居住地都不同，每一份工作的條件也千差萬別，而且職缺資訊不會瞬間傳遍整個國家。當經濟體發生變化、員工需要花時間尋找最適合自己的工作時，所產生的短期失業稱為<strong>摩擦性失業（Frictional Unemployment）</strong>。
    </div>

    <!-- Sectoral Shifts Switcher -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200">部門移動（Sectoral Shifts）模擬</h3>
        <UTabs v-model="activeShift" :items="shiftTabs" size="xs" @update:model-value="emit('complete')" />
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-white dark:bg-stone-900 p-3.5">
          <div class="flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-300 mb-1">
            <UIcon name="i-lucide-trending-down" class="h-4 w-4" />
            需求萎縮部門（裁員釋出人力）
          </div>
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ shiftDetails.contracting }}</div>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-1">{{ shiftDetails.contractReason }}</p>
        </div>
        <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-white dark:bg-stone-900 p-3.5">
          <div class="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 mb-1">
            <UIcon name="i-lucide-trending-up" class="h-4 w-4" />
            需求擴張部門（釋出新職缺）
          </div>
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ shiftDetails.expanding }}</div>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-1">{{ shiftDetails.expandReason }}</p>
        </div>
      </div>
      <p class="mt-3 text-xs leading-relaxed text-slate-600 dark:text-stone-400">
        <strong>核心觀念：</strong>{{ shiftDetails.takeaway }}
      </p>
    </div>

    <!-- UI Tradeoff Simulator -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div class="lg:col-span-6 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
        <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200">失業保險（Unemployment Insurance）權衡模擬</h3>

        <div>
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-stone-300 mb-1.5">
            <span>失業給付替代率（原薪比例）</span>
            <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ uiReplacementRatePct }}%</span>
          </div>
          <USlider
            v-model="uiReplacementRatePct"
            :min="0"
            :max="80"
            :step="5"
            color="primary"
            @update:model-value="emit('complete')"
          />
        </div>

        <div>
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-stone-300 mb-1.5">
            <span>最長給付週數</span>
            <span class="font-bold text-amber-700 dark:text-amber-300">{{ uiDurationWeeks }} 週</span>
          </div>
          <USlider
            v-model="uiDurationWeeks"
            :min="0"
            :max="52"
            :step="2"
            color="warning"
            @update:model-value="emit('complete')"
          />
        </div>

        <div>
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-stone-300 mb-1.5">
            <span>資訊與求職媒合效率（網路徵才／培訓）</span>
            <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ matchingEfficiency }} / 100</span>
          </div>
          <USlider
            v-model="matchingEfficiency"
            :min="0"
            :max="100"
            :step="5"
            color="success"
            @update:model-value="emit('complete')"
          />
        </div>
      </div>

      <div class="lg:col-span-6 min-w-0 space-y-3">
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-3">
            <div class="text-xs text-rose-700 dark:text-rose-300">估計摩擦性失業率</div>
            <div class="text-xl font-bold text-rose-800 dark:text-rose-300 mt-0.5">{{ formatPct(uiResult.frictionalUnemploymentPct) }}</div>
            <div class="text-[11px] text-rose-700/80 dark:text-rose-300/80 mt-0.5">平均尋職約 {{ uiResult.avgSpellWeeks }} 週</div>
          </div>
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3">
            <div class="text-xs text-indigo-700 dark:text-indigo-300">所得保障程度</div>
            <div class="text-xl font-bold text-indigo-800 dark:text-indigo-300 mt-0.5">{{ uiResult.incomeProtectionScore }} / 100</div>
            <div class="text-[11px] text-indigo-700/80 dark:text-indigo-300/80 mt-0.5">降低失業收入不確定性</div>
          </div>
        </div>

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3">
          <div>
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="font-medium text-slate-700 dark:text-stone-300">求職投入強度（Search Effort）</span>
              <span class="font-bold text-amber-700 dark:text-amber-300">{{ uiResult.searchEffortIndex }}</span>
            </div>
            <UProgress :model-value="uiResult.searchEffortIndex" color="warning" size="sm" />
          </div>
          <div>
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="font-medium text-slate-700 dark:text-stone-300">工作媒合品質（Match Quality）</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ uiResult.matchQualityScore }}</span>
            </div>
            <UProgress :model-value="uiResult.matchQualityScore" color="success" size="sm" />
          </div>
        </div>

        <p class="text-xs leading-relaxed text-slate-600 dark:text-stone-400">
          失業保險雖然可能拉長失業期間，但也能避免勞工被迫匆忙接受不適合的工作，從而改善長期「人職媒合」品質——因此失業率本身並非衡量國家經濟福祉的唯一指標。
        </p>
      </div>
    </div>

    <div class="mt-5">
      <UAccordion :items="policyItems" />
    </div>
  </section>
</template>
