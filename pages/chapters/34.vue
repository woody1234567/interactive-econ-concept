<script setup lang="ts">
import LiquidityPreferenceLab from '~/components/chapters/ch34/LiquidityPreferenceLab.vue'
import MoneyAndAdLab from '~/components/chapters/ch34/MoneyAndAdLab.vue'
import RateTargetAndZlbLab from '~/components/chapters/ch34/RateTargetAndZlbLab.vue'
import FiscalMultiplierLab from '~/components/chapters/ch34/FiscalMultiplierLab.vue'
import CrowdingOutAndTaxLab from '~/components/chapters/ch34/CrowdingOutAndTaxLab.vue'
import StabilizationPolicyLab from '~/components/chapters/ch34/StabilizationPolicyLab.vue'
import Chapter34Assessment from '~/components/chapters/ch34/Chapter34Assessment.vue'

useHead({
  title: 'Chapter 34：貨幣與財政政策對總合需求的影響 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch34')

const sections = [
  { id: 'sec-liquidity-preference', label: '流動性偏好與貨幣市場' },
  { id: 'sec-money-and-ad', label: '貨幣市場與 AD 雙圖連動' },
  { id: 'sec-rate-target-zlb', label: '利率目標、零下限與股市' },
  { id: 'sec-fiscal-multiplier', label: '財政政策與支出乘數' },
  { id: 'sec-crowding-out-tax', label: '排擠效果與減稅比較' },
  { id: 'sec-stabilization-policy', label: '穩定政策、落差與自動穩定器' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch34"
    part-label="Part XII · Short-Run Economic Fluctuations · Chapter 34"
    title-zh="貨幣與財政政策對總合需求的影響"
    subtitle-en="The Influence of Monetary and Fiscal Policy on Aggregate Demand"
    :sections="sections"
  >
    <LiquidityPreferenceLab @complete="markSectionComplete('sec-liquidity-preference')" />
    <MoneyAndAdLab @complete="markSectionComplete('sec-money-and-ad')" />
    <RateTargetAndZlbLab @complete="markSectionComplete('sec-rate-target-zlb')" />
    <FiscalMultiplierLab @complete="markSectionComplete('sec-fiscal-multiplier')" />
    <CrowdingOutAndTaxLab @complete="markSectionComplete('sec-crowding-out-tax')" />
    <StabilizationPolicyLab @complete="markSectionComplete('sec-stabilization-policy')" />
    <Chapter34Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
