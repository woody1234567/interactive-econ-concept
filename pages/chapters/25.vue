<script setup lang="ts">
import WorldGrowthExplorer from '~/components/chapters/ch25/WorldGrowthExplorer.vue'
import ProductivityEngineLab from '~/components/chapters/ch25/ProductivityEngineLab.vue'
import SavingCatchUpLab from '~/components/chapters/ch25/SavingCatchUpLab.vue'
import HumanCapitalInstitutionsLab from '~/components/chapters/ch25/HumanCapitalInstitutionsLab.vue'
import PopulationGrowthLab from '~/components/chapters/ch25/PopulationGrowthLab.vue'
import Chapter25Assessment from '~/components/chapters/ch25/Chapter25Assessment.vue'

useHead({
  title: 'Chapter 25：生產與成長 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch25')

const sections = [
  { id: 'sec-world-growth', label: '全球成長與複利奇蹟' },
  { id: 'sec-productivity', label: '生產力引擎與生產函數' },
  { id: 'sec-saving-catchup', label: '儲蓄、報酬遞減與追趕' },
  { id: 'sec-institutions', label: '人力資本、制度與貿易' },
  { id: 'sec-population', label: '人口成長的三面效應' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch25"
    part-label="Part IX · The Real Economy in the Long Run · Chapter 25"
    title-zh="生產與成長"
    subtitle-en="Production and Growth"
    :sections="sections"
  >
    <WorldGrowthExplorer @complete="markSectionComplete('sec-world-growth')" />
    <ProductivityEngineLab @complete="markSectionComplete('sec-productivity')" />
    <SavingCatchUpLab @complete="markSectionComplete('sec-saving-catchup')" />
    <HumanCapitalInstitutionsLab @complete="markSectionComplete('sec-institutions')" />
    <PopulationGrowthLab @complete="markSectionComplete('sec-population')" />
    <Chapter25Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
