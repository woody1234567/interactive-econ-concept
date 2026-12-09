<script setup lang="ts">
import GoodsClassificationLab from '~/components/chapters/ch11/GoodsClassificationLab.vue'
import FreeRiderAndPublicGoodsLab from '~/components/chapters/ch11/FreeRiderAndPublicGoodsLab.vue'
import CostBenefitAnalysisLab from '~/components/chapters/ch11/CostBenefitAnalysisLab.vue'
import TragedyOfCommonsLab from '~/components/chapters/ch11/TragedyOfCommonsLab.vue'
import CommonResourcesAndPropertyRightsLab from '~/components/chapters/ch11/CommonResourcesAndPropertyRightsLab.vue'
import Chapter11Assessment from '~/components/chapters/ch11/Chapter11Assessment.vue'

useHead({
  title: 'Chapter 11：公共財與共有資源 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch11')

const sections = [
  { id: 'sec-goods-classification', label: '財貨四象限與動態邊界' },
  { id: 'sec-public-goods', label: '公共財與搭便車問題' },
  { id: 'sec-cost-benefit', label: '成本效益與生命價值' },
  { id: 'sec-tragedy-of-commons', label: '共有財悲劇與矯正稅' },
  { id: 'sec-common-resources-property', label: '擁擠定價、大象與產權' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch11"
    part-label="Part IV · The Economics of the Public Sector · Chapter 11"
    title-zh="公共財與共有資源"
    subtitle-en="Public Goods and Common Resources"
    :sections="sections"
  >
    <GoodsClassificationLab @complete="markSectionComplete('sec-goods-classification')" />
    <FreeRiderAndPublicGoodsLab @complete="markSectionComplete('sec-public-goods')" />
    <CostBenefitAnalysisLab @complete="markSectionComplete('sec-cost-benefit')" />
    <TragedyOfCommonsLab @complete="markSectionComplete('sec-tragedy-of-commons')" />
    <CommonResourcesAndPropertyRightsLab
      @complete="markSectionComplete('sec-common-resources-property')"
    />
    <Chapter11Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
