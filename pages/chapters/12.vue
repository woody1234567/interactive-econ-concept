<script setup lang="ts">
import GovernmentFinanceLab from '~/components/chapters/ch12/GovernmentFinanceLab.vue'
import TaxEfficiencyLab from '~/components/chapters/ch12/TaxEfficiencyLab.vue'
import MarginalAverageTaxLab from '~/components/chapters/ch12/MarginalAverageTaxLab.vue'
import TaxEquityLab from '~/components/chapters/ch12/TaxEquityLab.vue'
import TaxIncidenceTradeoffLab from '~/components/chapters/ch12/TaxIncidenceTradeoffLab.vue'
import Chapter12Assessment from '~/components/chapters/ch12/Chapter12Assessment.vue'

useHead({
  title: 'Chapter 12：稅制的設計 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch12')

const sections = [
  { id: 'sec-gov-finance', label: '政府收支與高齡化財政' },
  { id: 'sec-tax-efficiency', label: '無謂損失、儲蓄與行政負擔' },
  { id: 'sec-marginal-average', label: '邊際稅率、平均稅率與定額稅' },
  { id: 'sec-tax-equity', label: '受益原則、量能與水平垂直公平' },
  { id: 'sec-incidence-tradeoff', label: '蒼蠅紙謬誤、稅式支出與權衡' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch12"
    part-label="Part IV · The Economics of the Public Sector · Chapter 12"
    title-zh="稅制的設計"
    subtitle-en="The Design of the Tax System"
    :sections="sections"
  >
    <GovernmentFinanceLab @complete="markSectionComplete('sec-gov-finance')" />
    <TaxEfficiencyLab @complete="markSectionComplete('sec-tax-efficiency')" />
    <MarginalAverageTaxLab @complete="markSectionComplete('sec-marginal-average')" />
    <TaxEquityLab @complete="markSectionComplete('sec-tax-equity')" />
    <TaxIncidenceTradeoffLab @complete="markSectionComplete('sec-incidence-tradeoff')" />
    <Chapter12Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
