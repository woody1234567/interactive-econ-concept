<script setup lang="ts">
import TimeValueLab from '~/components/chapters/ch27/TimeValueLab.vue'
import RiskAndInsuranceLab from '~/components/chapters/ch27/RiskAndInsuranceLab.vue'
import PortfolioRiskReturnLab from '~/components/chapters/ch27/PortfolioRiskReturnLab.vue'
import AssetValuationLab from '~/components/chapters/ch27/AssetValuationLab.vue'
import EfficientMarketsLab from '~/components/chapters/ch27/EfficientMarketsLab.vue'
import Chapter27Assessment from '~/components/chapters/ch27/Chapter27Assessment.vue'

useHead({
  title: 'Chapter 27：財務金融的基本工具 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch27')

const sections = [
  { id: 'sec-time-value', label: '現值、終值與複利魔力' },
  { id: 'sec-risk-insurance', label: '風險趨避與保險市場' },
  { id: 'sec-portfolio', label: '分散投資與風險報酬權衡' },
  { id: 'sec-valuation', label: '資產評價與基本面分析' },
  { id: 'sec-emh', label: '效率市場與市場非理性' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch27"
    part-label="Part IX · The Real Economy in the Long Run · Chapter 27"
    title-zh="財務金融的基本工具"
    subtitle-en="The Basic Tools of Finance"
    :sections="sections"
  >
    <TimeValueLab @complete="markSectionComplete('sec-time-value')" />
    <RiskAndInsuranceLab @complete="markSectionComplete('sec-risk-insurance')" />
    <PortfolioRiskReturnLab @complete="markSectionComplete('sec-portfolio')" />
    <AssetValuationLab @complete="markSectionComplete('sec-valuation')" />
    <EfficientMarketsLab @complete="markSectionComplete('sec-emh')" />
    <Chapter27Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
