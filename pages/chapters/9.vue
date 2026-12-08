<script setup lang="ts">
import WorldPriceDeterminants from '~/components/chapters/ch09/WorldPriceDeterminants.vue'
import TradeWelfareLab from '~/components/chapters/ch09/TradeWelfareLab.vue'
import TariffQuotaLab from '~/components/chapters/ch09/TariffQuotaLab.vue'
import TradeArgumentsLab from '~/components/chapters/ch09/TradeArgumentsLab.vue'
import TradePolicyDebatesLab from '~/components/chapters/ch09/TradePolicyDebatesLab.vue'
import Chapter9Assessment from '~/components/chapters/ch09/Chapter9Assessment.vue'

useHead({
  title: 'Chapter 9：應用：國際貿易 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch09')

const sections = [
  { id: 'sec-world-price', label: '世界價格與比較利益' },
  { id: 'sec-winners-losers', label: '貿易的贏家與輸家' },
  { id: 'sec-tariff-quota', label: '關稅與進口配額實驗室' },
  { id: 'sec-trade-arguments', label: '五大論點攻防與四大紅利' },
  { id: 'sec-policy-debates', label: '貿易政治、WTO 與發明家寓言' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與應用習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch09"
    part-label="Part III · Markets and Welfare · Chapter 9"
    title-zh="應用：國際貿易"
    subtitle-en="Application: International Trade"
    :sections="sections"
  >
    <WorldPriceDeterminants @complete="markSectionComplete('sec-world-price')" />
    <TradeWelfareLab @complete="markSectionComplete('sec-winners-losers')" />
    <TariffQuotaLab @complete="markSectionComplete('sec-tariff-quota')" />
    <TradeArgumentsLab @complete="markSectionComplete('sec-trade-arguments')" />
    <TradePolicyDebatesLab @complete="markSectionComplete('sec-policy-debates')" />
    <Chapter9Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
