<script setup lang="ts">
import TaxWedgeWelfareLab from '~/components/chapters/ch08/TaxWedgeWelfareLab.vue'
import LostTradesSimulator from '~/components/chapters/ch08/LostTradesSimulator.vue'
import ElasticityDwlLab from '~/components/chapters/ch08/ElasticityDwlLab.vue'
import LafferCurveLab from '~/components/chapters/ch08/LafferCurveLab.vue'
import TaxPolicyDebate from '~/components/chapters/ch08/TaxPolicyDebate.vue'
import Chapter8Assessment from '~/components/chapters/ch08/Chapter8Assessment.vue'

useHead({
  title: 'Chapter 8：應用：課稅的代價 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch08')

const sections = [
  { id: 'sec-tax-wedge-welfare', label: '租稅楔子與福利面積拆解' },
  { id: 'sec-lost-trades', label: '被消滅的雙贏交易' },
  { id: 'sec-elasticity-dwl', label: '彈性與勞動稅之辯' },
  { id: 'sec-laffer-curve', label: '平方法則與拉弗曲線' },
  { id: 'sec-tax-policy-debate', label: '高稅率與經濟成長論戰' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與應用習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch08"
    part-label="Part III · Markets and Welfare · Chapter 8"
    title-zh="應用：課稅的代價"
    subtitle-en="Application: The Costs of Taxation"
    :sections="sections"
  >
    <TaxWedgeWelfareLab @complete="markSectionComplete('sec-tax-wedge-welfare')" />
    <LostTradesSimulator @complete="markSectionComplete('sec-lost-trades')" />
    <ElasticityDwlLab @complete="markSectionComplete('sec-elasticity-dwl')" />
    <LafferCurveLab @complete="markSectionComplete('sec-laffer-curve')" />
    <TaxPolicyDebate @complete="markSectionComplete('sec-tax-policy-debate')" />
    <Chapter8Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
