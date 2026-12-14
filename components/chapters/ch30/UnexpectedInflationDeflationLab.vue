<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  calcLoanRedistribution,
  WIZARD_OF_OZ_ALLEGORIES
} from '~/utils/ch30Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const expectedInf = ref(3)
const actualInf = ref(3)
const selectedAllegoryId = ref<string>('dorothy')

const loan = computed(() =>
  calcLoanRedistribution(20000, 7, 10, expectedInf.value, actualInf.value)
)

const activeAllegory = computed(() =>
  WIZARD_OF_OZ_ALLEGORIES.find(a => a.id === selectedAllegoryId.value) ?? WIZARD_OF_OZ_ALLEGORIES[0]
)

function applyLoanPreset(act: number) {
  actualInf.value = act
  emit('complete')
}

function reset() {
  expectedInf.value = 3
  actualInf.value = 3
  selectedAllegoryId.value = 'dorothy'
}
</script>

<template>
  <section
    id="sec-unexpected-deflation"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">通膨代價（下） · 未預期衝擊與通縮</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Unexpected Inflation, Deflation & Wizard of Oz</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          未預期通膨、通貨緊縮與《綠野仙蹤》的貨幣寓言
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="reset"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 山姆的十年學貸與 19 世紀末的農民風暴
      </div>
      大學生山姆向大銀行借了 $20,000 學貸，約定固定年利率 7%，10 年複利後到期須還款約 $40,000。如果這十年間物價變動跟當初預料的一樣，借貸雙方都很公平；但萬一爆發<strong>未預期的高通膨</strong>，山姆用貶值的鈔票輕鬆還債（銀行吃虧）；反之若陷入<strong>未預期的通貨緊縮</strong>，工資與物價下跌，這筆固定債務就會變成沉重枷鎖（債務人吃大虧）。這正是 1890 年代美國農民高喊「鑄造白銀」、並啟發童話《綠野仙蹤》的真實歷史！
    </div>

    <!-- Part 1: Sam Student Loan Redistribution Simulator -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4 min-w-0">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-sm font-bold text-stone-900 dark:text-stone-100">十年固定利率學貸實質負擔模擬</h3>
          <UBadge color="neutral" variant="soft" size="xs">到期名目應還：${{ Math.round(loan.nominalRepayment).toLocaleString() }}</UBadge>
        </div>

        <div class="flex flex-wrap gap-2">
          <UButton size="xs" variant="soft" color="neutral" @click="applyLoanPreset(3)">
            符合預期 (3%)
          </UButton>
          <UButton size="xs" variant="soft" color="error" @click="applyLoanPreset(15)">
            意外高通膨 (15%)
          </UButton>
          <UButton size="xs" variant="soft" color="primary" @click="applyLoanPreset(-3)">
            意外通貨緊縮 (-3%)
          </UButton>
        </div>

        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-medium text-stone-700 dark:text-stone-300">簽約時預期年通膨率</span>
            <span class="font-bold text-stone-700 dark:text-stone-300">{{ expectedInf }}%</span>
          </div>
          <USlider v-model="expectedInf" :min="0" :max="8" :step="1" color="neutral" @update:model-value="emit('complete')" />
        </div>

        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-medium text-stone-700 dark:text-stone-300">10 年間實際年通膨率</span>
            <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ actualInf }}%</span>
          </div>
          <USlider v-model="actualInf" :min="-5" :max="20" :step="1" color="primary" @update:model-value="emit('complete')" />
        </div>
      </div>

      <div class="lg:col-span-6 space-y-3 min-w-0">
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
            <div class="text-xs text-stone-500 dark:text-stone-400">簽約預期實質償還額</div>
            <div class="text-lg font-bold text-stone-900 dark:text-stone-100 mt-0.5">
              ${{ Math.round(loan.expectedRealRepayment).toLocaleString() }}
            </div>
            <div class="text-xs text-stone-500 dark:text-stone-400">以當年購買力折算</div>
          </div>
          <div
            class="rounded-xl border p-3.5"
            :class="loan.winner === 'borrower'
              ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/35'
              : loan.winner === 'lender'
                ? 'border-rose-300 dark:border-rose-700 bg-rose-50/60 dark:bg-rose-950/35'
                : 'border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50'"
          >
            <div class="text-xs text-stone-600 dark:text-stone-400">實際實質償還負擔</div>
            <div class="text-lg font-bold text-stone-900 dark:text-stone-100 mt-0.5">
              ${{ Math.round(loan.actualRealRepayment).toLocaleString() }}
            </div>
            <div class="text-xs font-semibold mt-0.5" :class="loan.realBurdenChangePct <= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'">
              較預期 {{ loan.realBurdenChangePct >= 0 ? '+' : '' }}{{ loan.realBurdenChangePct.toFixed(1) }}%
            </div>
          </div>
        </div>

        <UAlert
          :color="loan.winner === 'borrower' ? 'success' : loan.winner === 'lender' ? 'error' : 'neutral'"
          variant="subtle"
          icon="i-lucide-arrow-left-right"
          :title="loan.winner === 'borrower'
            ? '財富流向債務人（山姆受益、大銀行受損）'
            : loan.winner === 'lender'
              ? '財富流向債權人（大銀行受益、山姆負擔加重）'
              : '符合預期：沒有發生任意財富重分配'"
          :description="loan.winner === 'borrower'
            ? '實際通膨高於預期，山姆能用購買力較低的美元還清固定債務；且高通膨國家通常通膨波動劇烈，讓借貸雙方都承受額外風險。'
            : loan.winner === 'lender'
              ? '實際通膨低於預期（或出現通縮），山姆必須用購買力更高的美元還債，實質債務大幅膨脹。'
              : '當通膨穩定且可預測時，雙方可將通膨反映在名目利率中，避免意外的財富移轉。'"
        />
      </div>
    </div>

    <!-- Part 2: Deflation Comparison (Friedman Rule vs Reality) -->
    <div class="mt-6 pt-5 border-t border-stone-200 dark:border-stone-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 space-y-1.5">
        <div class="text-xs font-bold text-emerald-800 dark:text-emerald-300">理論上的溫和通縮：傅利曼法則（Friedman Rule）</div>
        <p class="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
          經濟學家傅利曼指出，如果出現<strong>穩定且可預期的小幅通縮</strong>（通縮率等於實質利率），依費雪效果會讓名目利率趨近於 0%，大幅降低持有現金的機會成本，使鞋底成本降至最低。
        </p>
      </div>
      <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-4 space-y-1.5">
        <div class="text-xs font-bold text-rose-800 dark:text-rose-300">為何現實中的通貨緊縮往往更危險？</div>
        <p class="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
          現實中的通縮很少平穩可預期：它不僅同樣造成菜單成本與相對價格扭曲，更常以意外襲擊的形式將財富從<strong>相對弱勢的債務人移轉給債權人</strong>；最重要的是，通縮往往是<strong>整體需求萎縮、所得下滑與失業攀升</strong>的警訊。
        </p>
      </div>
    </div>

    <!-- Part 3: Wizard of Oz Monetary Allegory Decoder -->
    <div class="mt-6 pt-5 border-t border-stone-200 dark:border-stone-800">
      <div class="mb-3">
        <h3 class="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
          歷史解碼：《綠野仙蹤》與 1890 年代銀本位論戰
        </h3>
        <p class="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-1 leading-relaxed">
          1880 至 1896 年美國在金本位下物價大跌 23%，背負沉重債務的西部農民要求「自由鑄造白銀」來增加貨幣供給、減輕實質債務。經濟史學家發現，記者包姆（L. Frank Baum）在 1900 年寫下的《綠野仙蹤》竟暗藏這場貨幣大戰的角色密碼——點擊下方角色卡一一解碼：
        </p>
      </div>

      <div class="flex flex-wrap gap-2 mb-4">
        <UButton
          v-for="item in WIZARD_OF_OZ_ALLEGORIES"
          :key="item.id"
          size="xs"
          :icon="item.icon"
          :color="selectedAllegoryId === item.id ? 'secondary' : 'neutral'"
          :variant="selectedAllegoryId === item.id ? 'solid' : 'soft'"
          @click="selectedAllegoryId = item.id; emit('complete')"
        >
          {{ item.characterZh }}
        </UButton>
      </div>

      <div class="rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50/50 dark:bg-amber-950/30 p-4 flex flex-col sm:flex-row sm:items-start gap-3">
        <div class="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 flex items-center justify-center shrink-0">
          <UIcon :name="activeAllegory.icon" class="w-5 h-5" />
        </div>
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-base font-bold text-stone-900 dark:text-stone-100">{{ activeAllegory.characterZh }}</span>
            <span class="text-xs text-stone-500 dark:text-stone-400">{{ activeAllegory.characterEn }}</span>
            <UBadge color="secondary" variant="subtle" size="xs">象徵：{{ activeAllegory.symbolZh }}</UBadge>
          </div>
          <p class="text-xs sm:text-sm text-stone-700 dark:text-stone-300 mt-2 leading-relaxed">
            {{ activeAllegory.detail }}
          </p>
        </div>
      </div>

      <p class="text-xs text-stone-500 dark:text-stone-400 mt-3 leading-relaxed">
        <strong>歷史結局：</strong>主張銀本位的民粹派雖輸掉 1896 年總統大選，但 1898 年加拿大克朗代克與南非陸續發現大型金礦，使金本位下的貨幣供給自然擴張、物價回升至 1880 年代水準，農民的債務危機也隨之緩解。
      </p>
    </div>
  </section>
</template>
