<script setup lang="ts">
import InequalityMeasurementLab from '~/components/chapters/ch20/InequalityMeasurementLab.vue'
import PovertyAndMeasurementLab from '~/components/chapters/ch20/PovertyAndMeasurementLab.vue'
import PoliticalPhilosophyLab from '~/components/chapters/ch20/PoliticalPhilosophyLab.vue'
import AntipovertyPolicyLab from '~/components/chapters/ch20/AntipovertyPolicyLab.vue'
import WorkIncentivesAndTaxLab from '~/components/chapters/ch20/WorkIncentivesAndTaxLab.vue'
import Chapter20Assessment from '~/components/chapters/ch20/Chapter20Assessment.vue'

useHead({
  title: 'Chapter 20：所得不均與貧窮 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch20')

const sections = [
  { id: 'sec-measurement', label: '所得不均與全球比較' },
  { id: 'sec-poverty', label: '貧窮率與量測陷阱' },
  { id: 'sec-philosophy', label: '漏水桶與三大政治哲學' },
  { id: 'sec-policies', label: '反貧窮政策工具箱' },
  { id: 'sec-incentives', label: '工作誘因與跨國稅制悖論' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch20"
    part-label="Part VI · The Economics of Labor Markets · Chapter 20"
    title-zh="所得不均與貧窮"
    subtitle-en="Income Inequality and Poverty"
    :sections="sections"
  >
    <InequalityMeasurementLab @complete="markSectionComplete('sec-measurement')" />
    <PovertyAndMeasurementLab @complete="markSectionComplete('sec-poverty')" />
    <PoliticalPhilosophyLab @complete="markSectionComplete('sec-philosophy')" />
    <AntipovertyPolicyLab @complete="markSectionComplete('sec-policies')" />
    <WorkIncentivesAndTaxLab @complete="markSectionComplete('sec-incentives')" />
    <Chapter20Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
