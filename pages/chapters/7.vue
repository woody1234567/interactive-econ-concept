<script setup lang="ts">
import WelfareIntroAndConsumerAuction from '~/components/chapters/ch07/WelfareIntroAndConsumerAuction.vue'
import ConsumerSurplusPriceLab from '~/components/chapters/ch07/ConsumerSurplusPriceLab.vue'
import ProducerSurplusAuctionLab from '~/components/chapters/ch07/ProducerSurplusAuctionLab.vue'
import MarketEfficiencyPlannerLab from '~/components/chapters/ch07/MarketEfficiencyPlannerLab.vue'
import RealWorldAndMarketFailureLab from '~/components/chapters/ch07/RealWorldAndMarketFailureLab.vue'
import Chapter7Assessment from '~/components/chapters/ch07/Chapter7Assessment.vue'

useHead({
  title: 'Chapter 7：消費者、生產者與市場效率 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch07')

const sections = [
  { id: 'sec-consumer-auction', label: '願付價格與消費者剩餘拍賣室' },
  { id: 'sec-cs-price-lab', label: '平滑需求曲線與降價拆解' },
  { id: 'sec-producer-surplus', label: '機會成本與生產者剩餘' },
  { id: 'sec-market-efficiency', label: '社會規劃者與市場效率' },
  { id: 'sec-real-world', label: '智慧停車、器官市場與市場失靈' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與應用習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch07"
    part-label="Part III · Markets and Welfare · Chapter 7"
    title-zh="消費者、生產者與市場效率"
    subtitle-en="Consumers, Producers, and the Efficiency of Markets"
    :sections="sections"
  >
    <WelfareIntroAndConsumerAuction @complete="markSectionComplete('sec-consumer-auction')" />
    <ConsumerSurplusPriceLab @complete="markSectionComplete('sec-cs-price-lab')" />
    <ProducerSurplusAuctionLab @complete="markSectionComplete('sec-producer-surplus')" />
    <MarketEfficiencyPlannerLab @complete="markSectionComplete('sec-market-efficiency')" />
    <RealWorldAndMarketFailureLab @complete="markSectionComplete('sec-real-world')" />
    <Chapter7Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
