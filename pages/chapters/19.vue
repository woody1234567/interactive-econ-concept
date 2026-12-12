<script setup lang="ts">
import CompensatingDifferentialsLab from '~/components/chapters/ch19/CompensatingDifferentialsLab.vue'
import HumanCapitalLab from '~/components/chapters/ch19/HumanCapitalLab.vue'
import AbilitySignalingSuperstarLab from '~/components/chapters/ch19/AbilitySignalingSuperstarLab.vue'
import AboveEquilibriumWagesLab from '~/components/chapters/ch19/AboveEquilibriumWagesLab.vue'
import DiscriminationEconomicsLab from '~/components/chapters/ch19/DiscriminationEconomicsLab.vue'
import Chapter19Assessment from '~/components/chapters/ch19/Chapter19Assessment.vue'

useHead({
  title: 'Chapter 19：所得與歧視 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch19')

const sections = [
  { id: 'sec-compensating', label: '補償性工資差異' },
  { id: 'sec-human-capital', label: '人力資本與大學投資' },
  { id: 'sec-ability-signaling', label: '學歷訊號與超級巨星' },
  { id: 'sec-above-eq', label: '高於均衡的工資' },
  { id: 'sec-discrimination', label: '歧視的經濟學' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch19"
    part-label="Part VI · The Economics of Labor Markets · Chapter 19"
    title-zh="所得與歧視"
    subtitle-en="Earnings and Discrimination"
    :sections="sections"
  >
    <CompensatingDifferentialsLab @complete="markSectionComplete('sec-compensating')" />
    <HumanCapitalLab @complete="markSectionComplete('sec-human-capital')" />
    <AbilitySignalingSuperstarLab @complete="markSectionComplete('sec-ability-signaling')" />
    <AboveEquilibriumWagesLab @complete="markSectionComplete('sec-above-eq')" />
    <DiscriminationEconomicsLab @complete="markSectionComplete('sec-discrimination')" />
    <Chapter19Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
