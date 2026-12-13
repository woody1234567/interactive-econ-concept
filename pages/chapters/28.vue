<script setup lang="ts">
import LaborForceClassifierLab from '~/components/chapters/ch28/LaborForceClassifierLab.vue'
import UnemploymentMeasurementLab from '~/components/chapters/ch28/UnemploymentMeasurementLab.vue'
import UnemploymentDurationLab from '~/components/chapters/ch28/UnemploymentDurationLab.vue'
import JobSearchUILab from '~/components/chapters/ch28/JobSearchUILab.vue'
import MinimumWageStructLab from '~/components/chapters/ch28/MinimumWageStructLab.vue'
import UnionSpilloverLab from '~/components/chapters/ch28/UnionSpilloverLab.vue'
import EfficiencyWageLab from '~/components/chapters/ch28/EfficiencyWageLab.vue'
import Chapter28Assessment from '~/components/chapters/ch28/Chapter28Assessment.vue'

useHead({
  title: 'Chapter 28：失業 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch28')

const sections = [
  { id: 'sec-labor-force', label: '勞動力分類與失業率' },
  { id: 'sec-measurement-gaps', label: '自然失業率與統計盲點' },
  { id: 'sec-duration-paradox', label: '失業期間悖論模擬' },
  { id: 'sec-job-search', label: '工作搜尋與失業保險' },
  { id: 'sec-minimum-wage', label: '結構性失業與最低工資' },
  { id: 'sec-unions', label: '工會與雙部門外溢效應' },
  { id: 'sec-efficiency-wage', label: '效率工資與五美元日薪' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch28"
    part-label="Part IX · 長期實質經濟 · Chapter 28"
    title-zh="失業"
    subtitle-en="Unemployment"
    :sections="sections"
  >
    <LaborForceClassifierLab @complete="markSectionComplete('sec-labor-force')" />
    <UnemploymentMeasurementLab @complete="markSectionComplete('sec-measurement-gaps')" />
    <UnemploymentDurationLab @complete="markSectionComplete('sec-duration-paradox')" />
    <JobSearchUILab @complete="markSectionComplete('sec-job-search')" />
    <MinimumWageStructLab @complete="markSectionComplete('sec-minimum-wage')" />
    <UnionSpilloverLab @complete="markSectionComplete('sec-unions')" />
    <EfficiencyWageLab @complete="markSectionComplete('sec-efficiency-wage')" />
    <Chapter28Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
