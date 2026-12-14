<script setup lang="ts">
import OpenEconomyGoodsLab from '~/components/chapters/ch31/OpenEconomyGoodsLab.vue'
import CapitalFlowIdentityLab from '~/components/chapters/ch31/CapitalFlowIdentityLab.vue'
import SavingInvestmentOpenLab from '~/components/chapters/ch31/SavingInvestmentOpenLab.vue'
import ExchangeRateLab from '~/components/chapters/ch31/ExchangeRateLab.vue'
import PurchasingPowerParityLab from '~/components/chapters/ch31/PurchasingPowerParityLab.vue'
import BigMacPppLab from '~/components/chapters/ch31/BigMacPppLab.vue'
import Chapter31Assessment from '~/components/chapters/ch31/Chapter31Assessment.vue'

useHead({
  title: 'Chapter 31：開放經濟體總體經濟學：基本概念 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch31')

const sections = [
  { id: 'sec-open-goods', label: '開放經濟與商品貿易流' },
  { id: 'sec-capital-identity', label: '國際資本流與 NCO = NX' },
  { id: 'sec-saving-investment', label: '儲蓄、投資與逆差診斷' },
  { id: 'sec-exchange-rates', label: '名目與實質匯率實驗室' },
  { id: 'sec-ppp', label: '購買力平價與通膨效應' },
  { id: 'sec-big-mac', label: '大麥克指數與現實限制' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch31"
    part-label="Part XI · The Macroeconomics of Open Economies · Chapter 31"
    title-zh="開放經濟體總體經濟學：基本概念"
    subtitle-en="Open-Economy Macroeconomics: Basic Concepts"
    :sections="sections"
  >
    <OpenEconomyGoodsLab @complete="markSectionComplete('sec-open-goods')" />
    <CapitalFlowIdentityLab @complete="markSectionComplete('sec-capital-identity')" />
    <SavingInvestmentOpenLab @complete="markSectionComplete('sec-saving-investment')" />
    <ExchangeRateLab @complete="markSectionComplete('sec-exchange-rates')" />
    <PurchasingPowerParityLab @complete="markSectionComplete('sec-ppp')" />
    <BigMacPppLab @complete="markSectionComplete('sec-big-mac')" />
    <Chapter31Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
