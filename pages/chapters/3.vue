<script setup lang="ts">
import GlobalInterdependenceIntro from '~/components/chapters/ch03/GlobalInterdependenceIntro.vue'
import PpfExplorer from '~/components/chapters/ch03/PpfExplorer.vue'
import TradeSimulator from '~/components/chapters/ch03/TradeSimulator.vue'
import ComparativeAdvantageLab from '~/components/chapters/ch03/ComparativeAdvantageLab.vue'
import ApplicationsSection from '~/components/chapters/ch03/ApplicationsSection.vue'
import Chapter3Assessment from '~/components/chapters/ch03/Chapter3Assessment.vue'

useHead({
  title: 'Chapter 3：相互依存與貿易利得 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch03')

const sections = [
  { id: 'sec-intro', label: '導論：全球相互依存' },
  { id: 'sec-ppf', label: '3-1a 生產可能邊界 (PPF)' },
  { id: 'sec-trade', label: '3-1b 專業化與貿易模擬' },
  { id: 'sec-comparative', label: '3-2 比較利益與貿易價格' },
  { id: 'sec-applications', label: '3-3 現實應用與國際貿易' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch03"
    part-label="Part I · Introduction · Chapter 3"
    title-zh="相互依存與貿易利得"
    subtitle-en="Interdependence and the Gains from Trade (Mankiw pp. 47–61)"
    :sections="sections"
  >
    <GlobalInterdependenceIntro @complete="markSectionComplete('sec-intro')" />
    <PpfExplorer @complete="markSectionComplete('sec-ppf')" />
    <TradeSimulator @complete="markSectionComplete('sec-trade')" />
    <ComparativeAdvantageLab @complete="markSectionComplete('sec-comparative')" />
    <ApplicationsSection @complete="markSectionComplete('sec-applications')" />
    <Chapter3Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
