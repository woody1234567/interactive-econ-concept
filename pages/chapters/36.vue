<script setup lang="ts">
import StabilizationLagLab from '~/components/chapters/ch36/StabilizationLagLab.vue'
import SpendingVsTaxCutsLab from '~/components/chapters/ch36/SpendingVsTaxCutsLab.vue'
import RulesVsDiscretionLab from '~/components/chapters/ch36/RulesVsDiscretionLab.vue'
import ZeroInflationLab from '~/components/chapters/ch36/ZeroInflationLab.vue'
import BalancedBudgetLab from '~/components/chapters/ch36/BalancedBudgetLab.vue'
import SavingTaxReformLab from '~/components/chapters/ch36/SavingTaxReformLab.vue'
import Chapter36Assessment from '~/components/chapters/ch36/Chapter36Assessment.vue'

useHead({
  title: 'Chapter 36：總體經濟政策的六大辯論 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch36')

const sections = [
  { id: 'sec-stabilization', label: '辯論一：積極穩定 vs. 順其自然' },
  { id: 'sec-spending-vs-tax', label: '辯論二：擴大支出 vs. 減稅刺激' },
  { id: 'sec-rules-vs-discretion', label: '辯論三：貨幣法則 vs. 權衡裁量' },
  { id: 'sec-zero-inflation', label: '辯論四：零通膨 vs. 溫和通膨' },
  { id: 'sec-balanced-budget', label: '辯論五：平衡預算 vs. 適度赤字' },
  { id: 'sec-saving-tax', label: '辯論六：鼓勵儲蓄稅改 vs. 公平' },
  { id: 'sec-assessment', label: '政策羅盤、字卡、測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch36"
    part-label="Part XIII · Final Thoughts · Chapter 36"
    title-zh="總體經濟政策的六大辯論"
    subtitle-en="Six Debates over Macroeconomic Policy"
    :sections="sections"
  >
    <StabilizationLagLab @complete="markSectionComplete('sec-stabilization')" />
    <SpendingVsTaxCutsLab @complete="markSectionComplete('sec-spending-vs-tax')" />
    <RulesVsDiscretionLab @complete="markSectionComplete('sec-rules-vs-discretion')" />
    <ZeroInflationLab @complete="markSectionComplete('sec-zero-inflation')" />
    <BalancedBudgetLab @complete="markSectionComplete('sec-balanced-budget')" />
    <SavingTaxReformLab @complete="markSectionComplete('sec-saving-tax')" />
    <Chapter36Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
