<script setup lang="ts">
import BudgetConstraintLab from '~/components/chapters/ch21/BudgetConstraintLab.vue'
import IndifferenceCurveLab from '~/components/chapters/ch21/IndifferenceCurveLab.vue'
import ConsumerOptimumLab from '~/components/chapters/ch21/ConsumerOptimumLab.vue'
import IncomeSubstitutionGiffenLab from '~/components/chapters/ch21/IncomeSubstitutionGiffenLab.vue'
import LaborSavingApplicationsLab from '~/components/chapters/ch21/LaborSavingApplicationsLab.vue'
import Chapter21Assessment from '~/components/chapters/ch21/Chapter21Assessment.vue'

useHead({
  title: 'Chapter 21：消費者選擇理論 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch21')

const sections = [
  { id: 'sec-budget', label: '預算限制線與選擇框架' },
  { id: 'sec-indifference', label: '無異曲線與偏好光譜' },
  { id: 'sec-optimum', label: '最適切點與需求推導' },
  { id: 'sec-effects-giffen', label: '兩大效果與季芬財之謎' },
  { id: 'sec-applications', label: '工資勞動與利率儲蓄' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch21"
    part-label="Part VII · Topics for Further Study · Chapter 21"
    title-zh="消費者選擇理論"
    subtitle-en="The Theory of Consumer Choice"
    :sections="sections"
  >
    <BudgetConstraintLab @complete="markSectionComplete('sec-budget')" />
    <IndifferenceCurveLab @complete="markSectionComplete('sec-indifference')" />
    <ConsumerOptimumLab @complete="markSectionComplete('sec-optimum')" />
    <IncomeSubstitutionGiffenLab @complete="markSectionComplete('sec-effects-giffen')" />
    <LaborSavingApplicationsLab @complete="markSectionComplete('sec-applications')" />
    <Chapter21Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
