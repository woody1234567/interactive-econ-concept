<script setup lang="ts">
import IntroScarcity from '~/components/chapters/ch01/IntroScarcity.vue'
import TradeoffsAndOpportunityCost from '~/components/chapters/ch01/TradeoffsAndOpportunityCost.vue'
import MarginalAndIncentives from '~/components/chapters/ch01/MarginalAndIncentives.vue'
import MarketsAndGovernment from '~/components/chapters/ch01/MarketsAndGovernment.vue'
import MacroPrinciplesLab from '~/components/chapters/ch01/MacroPrinciplesLab.vue'
import Chapter1Assessment from '~/components/chapters/ch01/Chapter1Assessment.vue'

useHead({
  title: 'Chapter 1：經濟學十大原理 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch01')

const sections = [
  { id: 'sec-intro', label: '導論：稀少性與十大原理' },
  { id: 'sec-tradeoffs', label: '1-1a–b 權衡取捨與機會成本' },
  { id: 'sec-marginal', label: '1-1c–d 邊際思考與誘因反應' },
  { id: 'sec-markets', label: '1-2 貿易、市場與政府角色' },
  { id: 'sec-macro', label: '1-3 生產力、通膨與短期權衡' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch01"
    part-label="Part I · Introduction · Chapter 1"
    title-zh="經濟學十大原理"
    subtitle-en="Ten Principles of Economics (Mankiw pp. 3–18)"
    :sections="sections"
  >
    <IntroScarcity @complete="markSectionComplete('sec-intro')" />
    <TradeoffsAndOpportunityCost @complete="markSectionComplete('sec-tradeoffs')" />
    <MarginalAndIncentives @complete="markSectionComplete('sec-marginal')" />
    <MarketsAndGovernment @complete="markSectionComplete('sec-markets')" />
    <MacroPrinciplesLab @complete="markSectionComplete('sec-macro')" />
    <Chapter1Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
