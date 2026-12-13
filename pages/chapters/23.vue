<script setup lang="ts">
import IncomeExpenditureLab from '~/components/chapters/ch23/IncomeExpenditureLab.vue'
import GdpMeasurementLab from '~/components/chapters/ch23/GdpMeasurementLab.vue'
import GdpComponentsLab from '~/components/chapters/ch23/GdpComponentsLab.vue'
import RealNominalGdpLab from '~/components/chapters/ch23/RealNominalGdpLab.vue'
import GdpWellbeingLab from '~/components/chapters/ch23/GdpWellbeingLab.vue'
import Chapter23Assessment from '~/components/chapters/ch23/Chapter23Assessment.vue'

useHead({
  title: 'Chapter 23：衡量一國的所得 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch23')

const sections = [
  { id: 'sec-income-expenditure', label: '總體經濟與所得支出循環' },
  { id: 'sec-gdp-measurement', label: 'GDP 定義、附加價值與所得階梯' },
  { id: 'sec-gdp-components', label: 'GDP 四大組成與交易記帳' },
  { id: 'sec-real-nominal', label: '名目、實質 GDP 與平減指數' },
  { id: 'sec-gdp-wellbeing', label: 'GDP 與經濟福祉的跨國驗證' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch23"
    part-label="Part VIII · The Data of Macroeconomics · Chapter 23"
    title-zh="衡量一國的所得"
    subtitle-en="Measuring a Nation's Income"
    :sections="sections"
  >
    <IncomeExpenditureLab @complete="markSectionComplete('sec-income-expenditure')" />
    <GdpMeasurementLab @complete="markSectionComplete('sec-gdp-measurement')" />
    <GdpComponentsLab @complete="markSectionComplete('sec-gdp-components')" />
    <RealNominalGdpLab @complete="markSectionComplete('sec-real-nominal')" />
    <GdpWellbeingLab @complete="markSectionComplete('sec-gdp-wellbeing')" />
    <Chapter23Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
