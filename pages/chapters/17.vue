<script setup lang="ts">
import OligopolyMarketLab from '~/components/chapters/ch17/OligopolyMarketLab.vue'
import OligopolySizeLab from '~/components/chapters/ch17/OligopolySizeLab.vue'
import PrisonersDilemmaLab from '~/components/chapters/ch17/PrisonersDilemmaLab.vue'
import RepeatedGameLab from '~/components/chapters/ch17/RepeatedGameLab.vue'
import AntitrustPolicyLab from '~/components/chapters/ch17/AntitrustPolicyLab.vue'
import Chapter17Assessment from '~/components/chapters/ch17/Chapter17Assessment.vue'

useHead({
  title: 'Chapter 17：寡占市場 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch17')

const sections = [
  { id: 'sec-duopoly', label: '雙占市場與卡特爾崩解' },
  { id: 'sec-oligopoly-size', label: '寡占家數與市場收斂' },
  { id: 'sec-prisoners-dilemma', label: '囚徒困境與優勢策略' },
  { id: 'sec-repeated-game', label: '重複賽局與以牙還牙' },
  { id: 'sec-antitrust', label: '反托拉斯法與三大爭議' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch17"
    part-label="Part V · Firm Behavior and the Organization of Industry · Chapter 17"
    title-zh="寡占市場"
    subtitle-en="Oligopoly"
    :sections="sections"
  >
    <OligopolyMarketLab @complete="markSectionComplete('sec-duopoly')" />
    <OligopolySizeLab @complete="markSectionComplete('sec-oligopoly-size')" />
    <PrisonersDilemmaLab @complete="markSectionComplete('sec-prisoners-dilemma')" />
    <RepeatedGameLab @complete="markSectionComplete('sec-repeated-game')" />
    <AntitrustPolicyLab @complete="markSectionComplete('sec-antitrust')" />
    <Chapter17Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
