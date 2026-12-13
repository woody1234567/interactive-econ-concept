<script setup lang="ts">
import MoneyFunctionsLab from '~/components/chapters/ch29/MoneyFunctionsLab.vue'
import CentralBankLab from '~/components/chapters/ch29/CentralBankLab.vue'
import MoneyMultiplierLab from '~/components/chapters/ch29/MoneyMultiplierLab.vue'
import BankLeverageLab from '~/components/chapters/ch29/BankLeverageLab.vue'
import MonetaryToolsLab from '~/components/chapters/ch29/MonetaryToolsLab.vue'
import MonetaryControlBankRunLab from '~/components/chapters/ch29/MonetaryControlBankRunLab.vue'
import FedFundsRateLab from '~/components/chapters/ch29/FedFundsRateLab.vue'
import Chapter29Assessment from '~/components/chapters/ch29/Chapter29Assessment.vue'

useHead({
  title: 'Chapter 29：貨幣制度 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch29')

const sections = [
  { id: 'sec-money-functions', label: '貨幣的本質與流動性' },
  { id: 'sec-central-bank', label: '央行架構與公開市場操作' },
  { id: 'sec-money-multiplier', label: '部分準備與貨幣乘數' },
  { id: 'sec-bank-leverage', label: '銀行資本與槓桿放大器' },
  { id: 'sec-monetary-tools', label: '四大貨幣政策工具箱' },
  { id: 'sec-monetary-control', label: '控制難題與銀行擠兌' },
  { id: 'sec-fed-funds-rate', label: '聯邦資金利率模擬' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch29"
    part-label="Part X · Money and Prices in the Long Run · Chapter 29"
    title-zh="貨幣制度"
    subtitle-en="The Monetary System"
    :sections="sections"
  >
    <MoneyFunctionsLab @complete="markSectionComplete('sec-money-functions')" />
    <CentralBankLab @complete="markSectionComplete('sec-central-bank')" />
    <MoneyMultiplierLab @complete="markSectionComplete('sec-money-multiplier')" />
    <BankLeverageLab @complete="markSectionComplete('sec-bank-leverage')" />
    <MonetaryToolsLab @complete="markSectionComplete('sec-monetary-tools')" />
    <MonetaryControlBankRunLab @complete="markSectionComplete('sec-monetary-control')" />
    <FedFundsRateLab @complete="markSectionComplete('sec-fed-funds-rate')" />
    <Chapter29Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
