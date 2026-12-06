<script setup lang="ts">
import DemandElasticityLab from '~/components/chapters/ch05/DemandElasticityLab.vue'
import TotalRevenueLinearLab from '~/components/chapters/ch05/TotalRevenueLinearLab.vue'
import OtherDemandElasticitiesLab from '~/components/chapters/ch05/OtherDemandElasticitiesLab.vue'
import SupplyElasticityLab from '~/components/chapters/ch05/SupplyElasticityLab.vue'
import ElasticityApplicationsLab from '~/components/chapters/ch05/ElasticityApplicationsLab.vue'
import Chapter5Assessment from '~/components/chapters/ch05/Chapter5Assessment.vue'

useHead({
  title: 'Chapter 5：彈性與其應用 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch05')

const sections = [
  { id: 'sec-demand-elasticity', label: '5-1a–d 需求價格彈性與中點法' },
  { id: 'sec-total-revenue', label: '5-1e–f 總收益與線性需求曲線' },
  { id: 'sec-other-elasticities', label: '5-1g 所得與交叉價格彈性' },
  { id: 'sec-supply-elasticity', label: '5-2 供給彈性與產能瓶頸' },
  { id: 'sec-applications', label: '5-3 供需與彈性的三大應用' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch05"
    part-label="Part II · How Markets Work · Chapter 5"
    title-zh="彈性與其應用"
    subtitle-en="Elasticity and Its Application (Mankiw pp. 89–110)"
    :sections="sections"
  >
    <DemandElasticityLab @complete="markSectionComplete('sec-demand-elasticity')" />
    <TotalRevenueLinearLab @complete="markSectionComplete('sec-total-revenue')" />
    <OtherDemandElasticitiesLab @complete="markSectionComplete('sec-other-elasticities')" />
    <SupplyElasticityLab @complete="markSectionComplete('sec-supply-elasticity')" />
    <ElasticityApplicationsLab @complete="markSectionComplete('sec-applications')" />
    <Chapter5Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
