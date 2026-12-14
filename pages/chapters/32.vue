<script setup lang="ts">
import OpenEconomyMarketsLab from '~/components/chapters/ch32/OpenEconomyMarketsLab.vue'
import ThreePanelEquilibriumLab from '~/components/chapters/ch32/ThreePanelEquilibriumLab.vue'
import BudgetDeficitLab from '~/components/chapters/ch32/BudgetDeficitLab.vue'
import TradePolicyParadoxLab from '~/components/chapters/ch32/TradePolicyParadoxLab.vue'
import CapitalFlightAndChinaLab from '~/components/chapters/ch32/CapitalFlightAndChinaLab.vue'
import Chapter32Assessment from '~/components/chapters/ch32/Chapter32Assessment.vue'

useHead({
  title: 'Chapter 32：開放經濟的總體經濟理論 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch32')

const sections = [
  { id: 'sec-open-markets', label: '雙市場基礎：資金與外匯' },
  { id: 'sec-three-panel', label: '三圖連動同時均衡沙盒' },
  { id: 'sec-budget-deficit', label: '財政政策與雙赤字模擬' },
  { id: 'sec-trade-policy', label: '貿易政策悖論與產業衝擊' },
  { id: 'sec-capital-flight', label: '資本外逃與強勢貨幣思辨' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch32"
    part-label="Part XI · The Macroeconomics of Open Economies · Chapter 32"
    title-zh="開放經濟的總體經濟理論"
    subtitle-en="A Macroeconomic Theory of the Open Economy"
    :sections="sections"
  >
    <OpenEconomyMarketsLab @complete="markSectionComplete('sec-open-markets')" />
    <ThreePanelEquilibriumLab @complete="markSectionComplete('sec-three-panel')" />
    <BudgetDeficitLab @complete="markSectionComplete('sec-budget-deficit')" />
    <TradePolicyParadoxLab @complete="markSectionComplete('sec-trade-policy')" />
    <CapitalFlightAndChinaLab @complete="markSectionComplete('sec-capital-flight')" />
    <Chapter32Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
