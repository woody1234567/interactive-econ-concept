<script setup lang="ts">
import FinancialInstitutionsLab from '~/components/chapters/ch26/FinancialInstitutionsLab.vue'
import NationalAccountsLab from '~/components/chapters/ch26/NationalAccountsLab.vue'
import LoanableFundsLab from '~/components/chapters/ch26/LoanableFundsLab.vue'
import PolicyExperimentsLab from '~/components/chapters/ch26/PolicyExperimentsLab.vue'
import DebtAndCrisisLab from '~/components/chapters/ch26/DebtAndCrisisLab.vue'
import Chapter26Assessment from '~/components/chapters/ch26/Chapter26Assessment.vue'

useHead({
  title: 'Chapter 26：儲蓄、投資與金融體系 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch26')

const sections = [
  { id: 'sec-institutions', label: '金融體系地圖與籌資' },
  { id: 'sec-accounts', label: '國民儲蓄與投資恆等式' },
  { id: 'sec-loanable-funds', label: '可貸資金市場與均衡' },
  { id: 'sec-policies', label: '三大政策與排擠效果' },
  { id: 'sec-debt-crisis', label: '百年國債與金融危機' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch26"
    part-label="Part IX · The Real Economy in the Long Run · Chapter 26"
    title-zh="儲蓄、投資與金融體系"
    subtitle-en="Saving, Investment, and the Financial System"
    :sections="sections"
  >
    <FinancialInstitutionsLab @complete="markSectionComplete('sec-institutions')" />
    <NationalAccountsLab @complete="markSectionComplete('sec-accounts')" />
    <LoanableFundsLab @complete="markSectionComplete('sec-loanable-funds')" />
    <PolicyExperimentsLab @complete="markSectionComplete('sec-policies')" />
    <DebtAndCrisisLab @complete="markSectionComplete('sec-debt-crisis')" />
    <Chapter26Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
