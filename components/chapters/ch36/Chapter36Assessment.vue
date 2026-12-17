<script setup lang="ts">
import {
  CH36_DEBATE_COMPASS,
  CH36_FLASHCARDS,
  CH36_QUIZ_QUESTIONS,
  CH36_PROBLEMS
} from '~/utils/ch36Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const extraTabs = [
  { label: '六大辯論立場羅盤', value: 'compass', icon: 'i-lucide-compass' }
]

const compassChoices = ref<Record<string, 'pro' | 'con' | null>>({})

function pickCompass(id: string, side: 'pro' | 'con') {
  compassChoices.value = { ...compassChoices.value, [id]: side }
  emit('complete')
}

const compassPickedCount = computed(
  () => Object.values(compassChoices.value).filter(v => v !== null).length
)
</script>

<template>
  <AssessmentSection
    chapter-key="ch36"
    badge-label="綜合評量與立場統整"
    subtitle-en="Policy Compass, Flashcards, Quiz & Problems"
    title="政策羅盤、核心字卡、隨堂測驗與應用題"
    problems-hint="展開各題查看題幹與分步驟解析，練習將六大辯論工具套用到真實政策分析中。"
    :extra-tabs="extraTabs"
    default-tab="compass"
    :flashcards="CH36_FLASHCARDS"
    :quiz-questions="CH36_QUIZ_QUESTIONS"
    :problems="CH36_PROBLEMS"
    @complete="emit('complete')"
  >
    <template #tab-compass>
      <div class="space-y-4">
        <div class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
          <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
            結語 · 沒有白吃的午餐，也沒有標準答案
          </div>
          經濟學的價值不在於替你選出唯一正確的立場，而是幫你看清每一項動聽口號背後隱藏的代價與權衡。點選你在六大辯論中的傾向，檢視你的選擇所對應的政策權衡！
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div
            v-for="item in CH36_DEBATE_COMPASS"
            :key="item.id"
            class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-2.5"
          >
            <div class="text-sm font-bold text-stone-900 dark:text-stone-100">{{ item.topic }}</div>
            <div class="flex flex-wrap gap-2">
              <UButton
                size="xs"
                :color="compassChoices[item.id] === 'pro' ? 'primary' : 'neutral'"
                :variant="compassChoices[item.id] === 'pro' ? 'solid' : 'soft'"
                @click="pickCompass(item.id, 'pro')"
              >
                正方：{{ item.proLabel }}
              </UButton>
              <UButton
                size="xs"
                :color="compassChoices[item.id] === 'con' ? 'secondary' : 'neutral'"
                :variant="compassChoices[item.id] === 'con' ? 'solid' : 'soft'"
                @click="pickCompass(item.id, 'con')"
              >
                反方：{{ item.conLabel }}
              </UButton>
            </div>
            <p class="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
              <strong>核心權衡：</strong>{{ item.tradeOff }}
            </p>
          </div>
        </div>

        <UAlert
          v-if="compassPickedCount === CH36_DEBATE_COMPASS.length"
          color="success"
          variant="soft"
          title="你已完成六大總體政策立場思考！"
          description="無論你偏向積極干預或市場紀律，只要每次聽到「只有好處、沒有代價」的政策承諾時懂得追問背後的隱藏成本，你就真正學會像經濟學家一樣思考了。"
        />
      </div>
    </template>
  </AssessmentSection>
</template>
