<script setup lang="ts">
import WhyMonopoliesLab from '~/components/chapters/ch15/WhyMonopoliesLab.vue'
import MonopolyPricingLab from '~/components/chapters/ch15/MonopolyPricingLab.vue'
import MonopolyWelfareLab from '~/components/chapters/ch15/MonopolyWelfareLab.vue'
import PriceDiscriminationLab from '~/components/chapters/ch15/PriceDiscriminationLab.vue'
import PublicPolicyMonopolyLab from '~/components/chapters/ch15/PublicPolicyMonopolyLab.vue'
import Chapter15Assessment from '~/components/chapters/ch15/Chapter15Assessment.vue'

useHead({
  title: 'Chapter 15：獨佔 | 互動式經濟學原理'
})

const { markSectionComplete } = useLearningProgress('ch15')

const sections = [
  { id: 'sec-why-monopolies', label: '獨佔成因、進入障礙與自然獨佔' },
  { id: 'sec-monopoly-pricing', label: '獨佔收益與定價法則' },
  { id: 'sec-welfare-cost', label: '獨佔的社會福利代價與無謂損失' },
  { id: 'sec-price-discrimination', label: '差別定價與生活實例' },
  { id: 'sec-public-policy', label: '公共政策與競爭獨佔總比較' },
  { id: 'sec-assessment', label: '字卡、隨堂測驗與習題' }
]
</script>

<template>
  <ChapterPageShell
    chapter-key="ch15"
    part-label="Part V · Firm Behavior and the Organization of Industry · Chapter 15"
    title-zh="獨佔"
    subtitle-en="Monopoly"
    :sections="sections"
  >
    <WhyMonopoliesLab @complete="markSectionComplete('sec-why-monopolies')" />
    <MonopolyPricingLab @complete="markSectionComplete('sec-monopoly-pricing')" />
    <MonopolyWelfareLab @complete="markSectionComplete('sec-welfare-cost')" />
    <PriceDiscriminationLab @complete="markSectionComplete('sec-price-discrimination')" />
    <PublicPolicyMonopolyLab @complete="markSectionComplete('sec-public-policy')" />
    <Chapter15Assessment @complete="markSectionComplete('sec-assessment')" />
  </ChapterPageShell>
</template>
