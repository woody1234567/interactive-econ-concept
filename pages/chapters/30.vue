<script setup lang="ts">
import InflationOverviewIntro from '~/components/chapters/ch30/InflationOverviewIntro.vue'
import MoneyMarketEquilibriumLab from '~/components/chapters/ch30/MoneyMarketEquilibriumLab.vue'
import ClassicalDichotomyLab from '~/components/chapters/ch30/ClassicalDichotomyLab.vue'
import QuantityEquationVelocityLab from '~/components/chapters/ch30/QuantityEquationVelocityLab.vue'
import HyperinflationTaxLab from '~/components/chapters/ch30/HyperinflationTaxLab.vue'
import FisherEffectLab from '~/components/chapters/ch30/FisherEffectLab.vue'
import ExpectedInflationCostsLab from '~/components/chapters/ch30/ExpectedInflationCostsLab.vue'
import InflationTaxDistortionLab from '~/components/chapters/ch30/InflationTaxDistortionLab.vue'
import UnexpectedInflationDeflationLab from '~/components/chapters/ch30/UnexpectedInflationDeflationLab.vue'
import Chapter30Assessment from '~/components/chapters/ch30/Chapter30Assessment.vue'

useHead({
  title: 'Chapter 30：貨幣成長與通貨膨脹 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch30')

const sections = [
  { id: 'sec-overview', label: '物價膨脹與歷史光譜' },
  { id: 'sec-money-market', label: '貨幣供需與貨幣注入' },
  { id: 'sec-classical-dichotomy', label: '古典二分法與貨幣中立' },
  { id: 'sec-quantity-equation', label: '流通速度與數量方程式' },
  { id: 'sec-hyperinflation', label: '通膨稅與惡性通膨' },
  { id: 'sec-fisher-effect', label: '費雪效果與名目利率' },
  { id: 'sec-expected-costs', label: '通膨謬誤與預期代價' },
  { id: 'sec-tax-distortions', label: '通膨引發的稅制扭曲' },
  { id: 'sec-unexpected-deflation', label: '未預期衝擊、通縮與綠野仙蹤' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch30"
    part-label="Part X · Money and Prices in the Long Run · Chapter 30"
    title-zh="貨幣成長與通貨膨脹"
    subtitle-en="Money Growth and Inflation"
    :sections="sections"
  >
    <InflationOverviewIntro @complete="markSectionComplete('sec-overview')" />
    <MoneyMarketEquilibriumLab @complete="markSectionComplete('sec-money-market')" />
    <ClassicalDichotomyLab @complete="markSectionComplete('sec-classical-dichotomy')" />
    <QuantityEquationVelocityLab @complete="markSectionComplete('sec-quantity-equation')" />
    <HyperinflationTaxLab @complete="markSectionComplete('sec-hyperinflation')" />
    <FisherEffectLab @complete="markSectionComplete('sec-fisher-effect')" />
    <ExpectedInflationCostsLab @complete="markSectionComplete('sec-expected-costs')" />
    <InflationTaxDistortionLab @complete="markSectionComplete('sec-tax-distortions')" />
    <UnexpectedInflationDeflationLab @complete="markSectionComplete('sec-unexpected-deflation')" />
    <Chapter30Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
