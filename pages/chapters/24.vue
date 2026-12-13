<script setup lang="ts">
import CpiBasketLab from '~/components/chapters/ch24/CpiBasketLab.vue'
import CpiBiasLab from '~/components/chapters/ch24/CpiBiasLab.vue'
import CpiVsGdpDeflatorLab from '~/components/chapters/ch24/CpiVsGdpDeflatorLab.vue'
import PurchasingPowerLab from '~/components/chapters/ch24/PurchasingPowerLab.vue'
import InterestRateLab from '~/components/chapters/ch24/InterestRateLab.vue'
import Chapter24Assessment from '~/components/chapters/ch24/Chapter24Assessment.vue'

useHead({
  title: 'Chapter 24：衡量生活成本 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch24')

const sections = [
  { id: 'sec-cpi-builder', label: 'CPI 五步驟與購物籃' },
  { id: 'sec-cpi-bias', label: 'CPI 三大衡量偏誤' },
  { id: 'sec-cpi-vs-gdp', label: 'CPI vs. GDP 平減指數' },
  { id: 'sec-inflation-correction', label: '跨時空購買力與指數化' },
  { id: 'sec-interest-rates', label: '名目與實質利率' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch24"
    part-label="Part VIII · The Data of Macroeconomics · Chapter 24"
    title-zh="衡量生活成本"
    subtitle-en="Measuring the Cost of Living"
    :sections="sections"
  >
    <CpiBasketLab @complete="markSectionComplete('sec-cpi-builder')" />
    <CpiBiasLab @complete="markSectionComplete('sec-cpi-bias')" />
    <CpiVsGdpDeflatorLab @complete="markSectionComplete('sec-cpi-vs-gdp')" />
    <PurchasingPowerLab @complete="markSectionComplete('sec-inflation-correction')" />
    <InterestRateLab @complete="markSectionComplete('sec-interest-rates')" />
    <Chapter24Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
