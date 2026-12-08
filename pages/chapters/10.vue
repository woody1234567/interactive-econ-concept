<script setup lang="ts">
import ExternalitiesIntroLab from '~/components/chapters/ch10/ExternalitiesIntroLab.vue'
import ExternalityMarketLab from '~/components/chapters/ch10/ExternalityMarketLab.vue'
import PollutionPolicyLab from '~/components/chapters/ch10/PollutionPolicyLab.vue'
import CoaseTheoremLab from '~/components/chapters/ch10/CoaseTheoremLab.vue'
import ZlurpWelfareLab from '~/components/chapters/ch10/ZlurpWelfareLab.vue'
import Chapter10Assessment from '~/components/chapters/ch10/Chapter10Assessment.vue'

useHead({
  title: 'Chapter 10：外部性 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch10')

const sections = [
  { id: 'sec-intro', label: '什麼是外部性？' },
  { id: 'sec-market-lab', label: '外部性與市場無效率' },
  { id: 'sec-public-policy', label: '公共政策與許可證交易' },
  { id: 'sec-coase', label: '私人解方與寇斯定理' },
  { id: 'sec-zlurp', label: '胡村 Zlurp 福利實戰' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch10"
    part-label="Part IV · The Economics of the Public Sector · Chapter 10"
    title-zh="外部性"
    subtitle-en="Externalities"
    :sections="sections"
  >
    <ExternalitiesIntroLab @complete="markSectionComplete('sec-intro')" />
    <ExternalityMarketLab @complete="markSectionComplete('sec-market-lab')" />
    <PollutionPolicyLab @complete="markSectionComplete('sec-public-policy')" />
    <CoaseTheoremLab @complete="markSectionComplete('sec-coase')" />
    <ZlurpWelfareLab @complete="markSectionComplete('sec-zlurp')" />
    <Chapter10Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
