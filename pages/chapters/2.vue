<script setup lang="ts">
import ScientificMethodLab from '~/components/chapters/ch02/ScientificMethodLab.vue'
import CircularFlowLab from '~/components/chapters/ch02/CircularFlowLab.vue'
import PpfSimulatorLab from '~/components/chapters/ch02/PpfSimulatorLab.vue'
import MicroMacroNormativeLab from '~/components/chapters/ch02/MicroMacroNormativeLab.vue'
import EconomistDisagreementLab from '~/components/chapters/ch02/EconomistDisagreementLab.vue'
import GraphingAppendixLab from '~/components/chapters/ch02/GraphingAppendixLab.vue'
import Chapter2Assessment from '~/components/chapters/ch02/Chapter2Assessment.vue'

useHead({
  title: 'Chapter 2：像經濟學家一樣思考 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch02')

const sections = [
  { id: 'sec-scientific', label: '2-1a–c 科學方法與假設藝術' },
  { id: 'sec-circular-flow', label: '2-1d 循環流程圖 (Figure 1)' },
  { id: 'sec-ppf', label: '2-1e 生產可能邊界 (PPF)' },
  { id: 'sec-roles', label: '2-1f & 2-2 角色與政策顧問' },
  { id: 'sec-disagree', label: '2-3 分歧原因與共識 (Table 1)' },
  { id: 'sec-appendix', label: '附錄：需求移動、斜率與因果' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch02"
    part-label="Part I · Introduction · Chapter 2"
    title-zh="像經濟學家一樣思考"
    subtitle-en="Thinking Like an Economist (Mankiw pp. 19–45, incl. Graphing Appendix)"
    :sections="sections"
  >
    <ScientificMethodLab @complete="markSectionComplete('sec-scientific')" />
    <CircularFlowLab @complete="markSectionComplete('sec-circular-flow')" />
    <PpfSimulatorLab @complete="markSectionComplete('sec-ppf')" />
    <MicroMacroNormativeLab @complete="markSectionComplete('sec-roles')" />
    <EconomistDisagreementLab @complete="markSectionComplete('sec-disagree')" />
    <GraphingAppendixLab @complete="markSectionComplete('sec-appendix')" />
    <Chapter2Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
