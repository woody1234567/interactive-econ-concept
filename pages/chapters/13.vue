<script setup lang="ts">
import WhatAreCostsLab from '~/components/chapters/ch13/WhatAreCostsLab.vue'
import ProductionFunctionLab from '~/components/chapters/ch13/ProductionFunctionLab.vue'
import CostMeasuresLab from '~/components/chapters/ch13/CostMeasuresLab.vue'
import TypicalCostCurvesLab from '~/components/chapters/ch13/TypicalCostCurvesLab.vue'
import ShortLongRunScaleLab from '~/components/chapters/ch13/ShortLongRunScaleLab.vue'
import Chapter13Assessment from '~/components/chapters/ch13/Chapter13Assessment.vue'

useHead({
  title: 'Chapter 13：生產成本 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch13')

const sections = [
  { id: 'sec-what-are-costs', label: '什麼是成本？經濟與會計利潤' },
  { id: 'sec-production-function', label: '生產函數與總成本曲線' },
  { id: 'sec-cost-measures', label: '固定、變動、平均與邊際成本' },
  { id: 'sec-typical-curves', label: '典型成本曲線與稅負移位' },
  { id: 'sec-short-long-run', label: '短期與長期成本及規模經濟' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch13"
    part-label="Part V · Firm Behavior and the Organization of Industry · Chapter 13"
    title-zh="生產成本"
    subtitle-en="The Costs of Production"
    :sections="sections"
  >
    <WhatAreCostsLab @complete="markSectionComplete('sec-what-are-costs')" />
    <ProductionFunctionLab @complete="markSectionComplete('sec-production-function')" />
    <CostMeasuresLab @complete="markSectionComplete('sec-cost-measures')" />
    <TypicalCostCurvesLab @complete="markSectionComplete('sec-typical-curves')" />
    <ShortLongRunScaleLab @complete="markSectionComplete('sec-short-long-run')" />
    <Chapter13Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
