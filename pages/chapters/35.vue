<script setup lang="ts">
import PhillipsCurveAdAsLab from '~/components/chapters/ch35/PhillipsCurveAdAsLab.vue'
import LongRunPhillipsLab from '~/components/chapters/ch35/LongRunPhillipsLab.vue'
import ExpectationsShiftLab from '~/components/chapters/ch35/ExpectationsShiftLab.vue'
import SupplyShockLab from '~/components/chapters/ch35/SupplyShockLab.vue'
import DisinflationLab from '~/components/chapters/ch35/DisinflationLab.vue'
import HistoricalErasExplorer from '~/components/chapters/ch35/HistoricalErasExplorer.vue'
import Chapter35Assessment from '~/components/chapters/ch35/Chapter35Assessment.vue'

useHead({
  title: 'Chapter 35：通貨膨脹與失業之間的短期權衡 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch35')

const sections = [
  { id: 'sec-phillips-adas', label: '菲利浦曲線與 AD-AS 連動' },
  { id: 'sec-long-run-phillips', label: '長期垂直曲線與自然失業率' },
  { id: 'sec-expectations-shift', label: '通膨預期與曲線移動' },
  { id: 'sec-supply-shocks', label: '供給衝擊與停滯性通膨' },
  { id: 'sec-disinflation', label: '犧牲比率與央行公信力' },
  { id: 'sec-historical-eras', label: '美國半世紀真實軌跡' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch35"
    part-label="Part XII · Short-Run Economic Fluctuations · Chapter 35"
    title-zh="通貨膨脹與失業之間的短期權衡"
    subtitle-en="The Short-Run Trade-off between Inflation and Unemployment"
    :sections="sections"
  >
    <PhillipsCurveAdAsLab @complete="markSectionComplete('sec-phillips-adas')" />
    <LongRunPhillipsLab @complete="markSectionComplete('sec-long-run-phillips')" />
    <ExpectationsShiftLab @complete="markSectionComplete('sec-expectations-shift')" />
    <SupplyShockLab @complete="markSectionComplete('sec-supply-shocks')" />
    <DisinflationLab @complete="markSectionComplete('sec-disinflation')" />
    <HistoricalErasExplorer @complete="markSectionComplete('sec-historical-eras')" />
    <Chapter35Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
