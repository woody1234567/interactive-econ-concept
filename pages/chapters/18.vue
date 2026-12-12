<script setup lang="ts">
import FactorIncomeAndDerivedDemand from '~/components/chapters/ch18/FactorIncomeAndDerivedDemand.vue'
import LaborDemandVMPFLab from '~/components/chapters/ch18/LaborDemandVMPFLab.vue'
import LaborSupplyTradeoffLab from '~/components/chapters/ch18/LaborSupplyTradeoffLab.vue'
import LaborMarketEquilibriumLab from '~/components/chapters/ch18/LaborMarketEquilibriumLab.vue'
import LandCapitalLinkagesLab from '~/components/chapters/ch18/LandCapitalLinkagesLab.vue'
import Chapter18Assessment from '~/components/chapters/ch18/Chapter18Assessment.vue'

useHead({
  title: 'Chapter 18：生產要素市場 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch18')

const sections = [
  { id: 'sec-derived-demand', label: '所得分配與衍生需求' },
  { id: 'sec-labor-demand', label: '生產函數與 VMPL 勞動需求' },
  { id: 'sec-labor-supply', label: '勞動供給與休閒權衡' },
  { id: 'sec-labor-equilibrium', label: '勞動均衡、生產力與獨買' },
  { id: 'sec-land-capital', label: '土地、資本與要素連動' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch18"
    part-label="Part VI · The Economics of Labor Markets · Chapter 18"
    title-zh="生產要素市場"
    subtitle-en="The Markets for the Factors of Production"
    :sections="sections"
  >
    <FactorIncomeAndDerivedDemand @complete="markSectionComplete('sec-derived-demand')" />
    <LaborDemandVMPFLab @complete="markSectionComplete('sec-labor-demand')" />
    <LaborSupplyTradeoffLab @complete="markSectionComplete('sec-labor-supply')" />
    <LaborMarketEquilibriumLab @complete="markSectionComplete('sec-labor-equilibrium')" />
    <LandCapitalLinkagesLab @complete="markSectionComplete('sec-land-capital')" />
    <Chapter18Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
