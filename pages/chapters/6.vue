<script setup lang="ts">
import PriceCeilingLab from '~/components/chapters/ch06/PriceCeilingLab.vue'
import PriceFloorLab from '~/components/chapters/ch06/PriceFloorLab.vue'
import PolicyEvaluationLab from '~/components/chapters/ch06/PolicyEvaluationLab.vue'
import TaxEquivalenceLab from '~/components/chapters/ch06/TaxEquivalenceLab.vue'
import TaxIncidenceLab from '~/components/chapters/ch06/TaxIncidenceLab.vue'
import Chapter6Assessment from '~/components/chapters/ch06/Chapter6Assessment.vue'

useHead({
  title: 'Chapter 6：供給、需求與政府政策 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch06')

const sections = [
  { id: 'sec-price-ceiling', label: '價格上限、短缺與租金管制' },
  { id: 'sec-price-floor', label: '價格下限、剩餘與最低工資' },
  { id: 'sec-policy-evaluation', label: '評估價格管制與補貼替代' },
  { id: 'sec-tax-equivalence', label: '租稅楔子與買賣課稅等價性' },
  { id: 'sec-tax-incidence', label: '彈性與租稅歸宿' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與應用習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch06"
    part-label="Part II · How Markets Work · Chapter 6"
    title-zh="供給、需求與政府政策"
    subtitle-en="Supply, Demand, and Government Policies"
    :sections="sections"
  >
    <PriceCeilingLab @complete="markSectionComplete('sec-price-ceiling')" />
    <PriceFloorLab @complete="markSectionComplete('sec-price-floor')" />
    <PolicyEvaluationLab @complete="markSectionComplete('sec-policy-evaluation')" />
    <TaxEquivalenceLab @complete="markSectionComplete('sec-tax-equivalence')" />
    <TaxIncidenceLab @complete="markSectionComplete('sec-tax-incidence')" />
    <Chapter6Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
