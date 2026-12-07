<script setup lang="ts">
import MarketsAndCompetition from '~/components/chapters/ch04/MarketsAndCompetition.vue'
import DemandLab from '~/components/chapters/ch04/DemandLab.vue'
import SupplyLab from '~/components/chapters/ch04/SupplyLab.vue'
import EquilibriumSandbox from '~/components/chapters/ch04/EquilibriumSandbox.vue'
import ComparativeStaticsLab from '~/components/chapters/ch04/ComparativeStaticsLab.vue'
import PriceAllocationAndNews from '~/components/chapters/ch04/PriceAllocationAndNews.vue'
import Chapter4Assessment from '~/components/chapters/ch04/Chapter4Assessment.vue'

useHead({
  title: 'Chapter 4：供給與需求的市場力量 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch04')

const sections = [
  { id: 'sec-markets', label: '市場與競爭' },
  { id: 'sec-demand', label: '需求曲線與市場需求' },
  { id: 'sec-supply', label: '供給曲線與市場供給' },
  { id: 'sec-equilibrium', label: '市場均衡、剩餘與短缺' },
  { id: 'sec-comparative', label: '比較靜態與供需變動九宮格' },
  { id: 'sec-allocation', label: '價格配置與災後漲價' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch04"
    part-label="Part II · How Markets Work · Chapter 4"
    title-zh="供給與需求的市場力量"
    subtitle-en="The Market Forces of Supply and Demand"
    :sections="sections"
  >
    <MarketsAndCompetition @complete="markSectionComplete('sec-markets')" />
    <DemandLab @complete="markSectionComplete('sec-demand')" />
    <SupplyLab @complete="markSectionComplete('sec-supply')" />
    <EquilibriumSandbox @complete="markSectionComplete('sec-equilibrium')" />
    <ComparativeStaticsLab @complete="markSectionComplete('sec-comparative')" />
    <PriceAllocationAndNews @complete="markSectionComplete('sec-allocation')" />
    <Chapter4Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
