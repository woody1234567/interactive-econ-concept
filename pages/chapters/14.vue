<script setup lang="ts">
import CompetitiveRevenueLab from '~/components/chapters/ch14/CompetitiveRevenueLab.vue'
import ProfitMaxSupplyLab from '~/components/chapters/ch14/ProfitMaxSupplyLab.vue'
import ShutdownExitSunkLab from '~/components/chapters/ch14/ShutdownExitSunkLab.vue'
import MarketSupplyZeroProfitLab from '~/components/chapters/ch14/MarketSupplyZeroProfitLab.vue'
import DemandShiftUpwardLab from '~/components/chapters/ch14/DemandShiftUpwardLab.vue'
import Chapter14Assessment from '~/components/chapters/ch14/Chapter14Assessment.vue'

useHead({
  title: 'Chapter 14：競爭市場中的廠商 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch14')

const sections = [
  { id: 'sec-market-revenue', label: '競爭市場與價格接受者收益' },
  { id: 'sec-profit-max', label: '利潤極大化與供給曲線' },
  { id: 'sec-shutdown-sunk', label: '短期歇業、長期退出與沉沒成本' },
  { id: 'sec-market-supply', label: '市場供給與零經濟利潤之謎' },
  { id: 'sec-demand-shift-upward', label: '需求衝擊動態與正斜率長期供給' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch14"
    part-label="Part V · Firm Behavior and the Organization of Industry · Chapter 14"
    title-zh="競爭市場中的廠商"
    subtitle-en="Firms in Competitive Markets"
    :sections="sections"
  >
    <CompetitiveRevenueLab @complete="markSectionComplete('sec-market-revenue')" />
    <ProfitMaxSupplyLab @complete="markSectionComplete('sec-profit-max')" />
    <ShutdownExitSunkLab @complete="markSectionComplete('sec-shutdown-sunk')" />
    <MarketSupplyZeroProfitLab @complete="markSectionComplete('sec-market-supply')" />
    <DemandShiftUpwardLab @complete="markSectionComplete('sec-demand-shift-upward')" />
    <Chapter14Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
