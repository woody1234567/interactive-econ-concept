<script setup lang="ts">
import FluctuationFactsLab from '~/components/chapters/ch33/FluctuationFactsLab.vue'
import ClassicalVsShortRunLab from '~/components/chapters/ch33/ClassicalVsShortRunLab.vue'
import AggregateDemandLab from '~/components/chapters/ch33/AggregateDemandLab.vue'
import LongRunSupplyLab from '~/components/chapters/ch33/LongRunSupplyLab.vue'
import ShortRunSupplyLab from '~/components/chapters/ch33/ShortRunSupplyLab.vue'
import AdShockLab from '~/components/chapters/ch33/AdShockLab.vue'
import AsShockLab from '~/components/chapters/ch33/AsShockLab.vue'
import Chapter33Assessment from '~/components/chapters/ch33/Chapter33Assessment.vue'

useHead({
  title: 'Chapter 33：總合需求與總合供給 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch33')

const sections = [
  { id: 'sec-fluctuation-facts', label: '景氣波動的三大事實' },
  { id: 'sec-classical-vs-shortrun', label: '古典二分法與短期現實' },
  { id: 'sec-aggregate-demand', label: '總合需求曲線（AD）' },
  { id: 'sec-long-run-supply', label: '長期總合供給（LRAS）' },
  { id: 'sec-short-run-supply', label: '短期總合供給（SRAS）' },
  { id: 'sec-ad-shocks', label: '總合需求衝擊與危機' },
  { id: 'sec-as-shocks', label: '供給衝擊與停滯性通膨' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch33"
    part-label="Part XII · Short-Run Economic Fluctuations · Chapter 33"
    title-zh="總合需求與總合供給"
    subtitle-en="Aggregate Demand and Aggregate Supply"
    :sections="sections"
  >
    <FluctuationFactsLab @complete="markSectionComplete('sec-fluctuation-facts')" />
    <ClassicalVsShortRunLab @complete="markSectionComplete('sec-classical-vs-shortrun')" />
    <AggregateDemandLab @complete="markSectionComplete('sec-aggregate-demand')" />
    <LongRunSupplyLab @complete="markSectionComplete('sec-long-run-supply')" />
    <ShortRunSupplyLab @complete="markSectionComplete('sec-short-run-supply')" />
    <AdShockLab @complete="markSectionComplete('sec-ad-shocks')" />
    <AsShockLab @complete="markSectionComplete('sec-as-shocks')" />
    <Chapter33Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
