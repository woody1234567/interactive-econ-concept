<script setup lang="ts">
import MarketSpectrumLab from '~/components/chapters/ch16/MarketSpectrumLab.vue'
import ShortLongRunLab from '~/components/chapters/ch16/ShortLongRunLab.vue'
import WelfareComparisonLab from '~/components/chapters/ch16/WelfareComparisonLab.vue'
import AdvertisingSignalLab from '~/components/chapters/ch16/AdvertisingSignalLab.vue'
import BrandAndSummaryLab from '~/components/chapters/ch16/BrandAndSummaryLab.vue'
import Chapter16Assessment from '~/components/chapters/ch16/Chapter16Assessment.vue'

useHead({
  title: 'Chapter 16：獨占性競爭 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch16')

const sections = [
  { id: 'sec-market-spectrum', label: '市場光譜與三大特徵' },
  { id: 'sec-short-long-run', label: '短期決策與長期相切均衡' },
  { id: 'sec-welfare-comparison', label: '超額產能、加價與福利' },
  { id: 'sec-advertising-signal', label: '廣告論戰與品質訊號' },
  { id: 'sec-brand-summary', label: '品牌名稱與市場總比較' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch16"
    part-label="Part V · Firm Behavior and the Organization of Industry · Chapter 16"
    title-zh="獨占性競爭"
    subtitle-en="Monopolistic Competition"
    :sections="sections"
  >
    <MarketSpectrumLab @complete="markSectionComplete('sec-market-spectrum')" />
    <ShortLongRunLab @complete="markSectionComplete('sec-short-long-run')" />
    <WelfareComparisonLab @complete="markSectionComplete('sec-welfare-comparison')" />
    <AdvertisingSignalLab @complete="markSectionComplete('sec-advertising-signal')" />
    <BrandAndSummaryLab @complete="markSectionComplete('sec-brand-summary')" />
    <Chapter16Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
