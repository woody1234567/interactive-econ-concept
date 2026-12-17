<script setup lang="ts">
import {
  countAnsweredQuizQuestions,
  countCorrectQuizAnswers,
  type AssessmentExtraTab,
  type AssessmentFlashcardInput,
  type AssessmentProblemInput,
  type AssessmentQuizQuestionInput
} from '~/utils/assessment'

const props = withDefaults(
  defineProps<{
    chapterKey: string
    flashcards: AssessmentFlashcardInput[]
    quizQuestions: AssessmentQuizQuestionInput[]
    problems: AssessmentProblemInput[]
    badgeLabel?: string
    subtitleEn?: string
    title?: string
    flashcardsHint?: string
    problemsHint?: string
    extraTabs?: AssessmentExtraTab[]
    defaultTab?: string
  }>(),
  {
    badgeLabel: '綜合評量',
    subtitleEn: 'Flashcards, Quiz & Problems',
    title: '核心概念字卡、隨堂測驗與實務應用題',
    extraTabs: () => []
  }
)

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress } = useLearningProgress(props.chapterKey)

const tabs = computed(() => [
  ...props.extraTabs,
  {
    label: `核心概念字卡（${props.flashcards.length}）`,
    value: 'flashcards',
    icon: 'i-lucide-layers'
  },
  {
    label: `隨堂測驗（${props.quizQuestions.length} 題）`,
    value: 'quiz',
    icon: 'i-lucide-clipboard-check'
  },
  {
    label: `實務應用題（${props.problems.length}）`,
    value: 'problems',
    icon: 'i-lucide-book-open-check'
  }
])

const activeTab = ref<string>(
  props.defaultTab ?? props.extraTabs[0]?.value ?? 'flashcards'
)

const correctCount = computed(() =>
  countCorrectQuizAnswers(props.quizQuestions, progress.value.quizAnswers)
)

const answeredCount = computed(() =>
  countAnsweredQuizQuestions(props.quizQuestions, progress.value.quizAnswers)
)

const customProblemSlots = computed(() =>
  props.problems
    .map(p => p.slot)
    .filter((slotName): slotName is string => Boolean(slotName))
)
</script>

<template>
  <section
    id="sec-assessment"
    class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="success" variant="subtle" size="sm">
            {{ badgeLabel }}
          </UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">
            {{ subtitleEn }}
          </span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          {{ title }}
        </h2>
      </div>

      <UBadge
        :color="answeredCount > 0 && correctCount === quizQuestions.length ? 'success' : 'primary'"
        variant="soft"
        size="sm"
        class="self-start sm:self-auto shrink-0"
      >
        測驗答對：{{ correctCount }} / {{ quizQuestions.length }}
      </UBadge>
    </div>

    <div class="mt-5">
      <UTabs
        v-model="activeTab"
        :items="tabs"
        color="primary"
        variant="pill"
      />
    </div>

    <div
      v-for="extra in extraTabs"
      v-show="activeTab === extra.value"
      :key="extra.value"
      class="mt-5"
    >
      <slot :name="`tab-${extra.value}`" />
    </div>

    <div v-if="activeTab === 'flashcards'" class="mt-5">
      <AssessmentFlashcardDeck
        :cards="flashcards"
        :hint="flashcardsHint"
        @interact="emit('complete')"
      />
    </div>

    <div v-else-if="activeTab === 'quiz'" class="mt-5">
      <AssessmentQuickCheckQuiz
        :chapter-key="chapterKey"
        :questions="quizQuestions"
        @complete="emit('complete')"
      />
    </div>

    <div v-else-if="activeTab === 'problems'" class="mt-5">
      <AssessmentProblemsAccordion
        :problems="problems"
        :hint="problemsHint"
      >
        <template
          v-for="slotName in customProblemSlots"
          :key="slotName"
          #[slotName]="slotProps"
        >
          <slot :name="slotName" v-bind="slotProps" />
        </template>
      </AssessmentProblemsAccordion>
    </div>
  </section>
</template>
