<script setup lang="ts">
import MoralHazardLab from '~/components/chapters/ch22/MoralHazardLab.vue'
import AdverseSelectionLab from '~/components/chapters/ch22/AdverseSelectionLab.vue'
import VotingParadoxLab from '~/components/chapters/ch22/VotingParadoxLab.vue'
import MedianVoterLab from '~/components/chapters/ch22/MedianVoterLab.vue'
import BehavioralBiasLab from '~/components/chapters/ch22/BehavioralBiasLab.vue'
import FairnessAndTimeLab from '~/components/chapters/ch22/FairnessAndTimeLab.vue'
import Chapter22Assessment from '~/components/chapters/ch22/Chapter22Assessment.vue'

useHead({
  title: 'Chapter 22：個體經濟學的前沿 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch22')

const sections = [
  { id: 'sec-moral-hazard', label: '隱藏行動與道德風險' },
  { id: 'sec-adverse-selection', label: '檸檬市場、訊號與篩選' },
  { id: 'sec-voting-paradox', label: '投票悖論與阿羅定理' },
  { id: 'sec-median-voter', label: '中位數選民與政治現實' },
  { id: 'sec-behavioral-bias', label: '有限理性與左位數偏誤' },
  { id: 'sec-fairness-time', label: '公平直覺、跨期與神經經濟' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch22"
    part-label="Part VII · Topics for Further Study · Chapter 22"
    title-zh="個體經濟學的前沿"
    subtitle-en="Frontiers of Microeconomics"
    :sections="sections"
  >
    <MoralHazardLab @complete="markSectionComplete('sec-moral-hazard')" />
    <AdverseSelectionLab @complete="markSectionComplete('sec-adverse-selection')" />
    <VotingParadoxLab @complete="markSectionComplete('sec-voting-paradox')" />
    <MedianVoterLab @complete="markSectionComplete('sec-median-voter')" />
    <BehavioralBiasLab @complete="markSectionComplete('sec-behavioral-bias')" />
    <FairnessAndTimeLab @complete="markSectionComplete('sec-fairness-time')" />
    <Chapter22Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
