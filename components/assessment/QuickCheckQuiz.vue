<script setup lang="ts">
import {
  countCorrectQuizAnswers,
  normalizeQuizQuestions,
  type AssessmentQuizQuestionInput
} from '~/utils/assessment'

const props = defineProps<{
  chapterKey: string
  questions: AssessmentQuizQuestionInput[]
}>()

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress(props.chapterKey)

const normalizedQuestions = computed(() => normalizeQuizQuestions(props.questions))

function chooseOption(questionId: string, optionId: string) {
  const nextAnswers = { ...progress.value.quizAnswers, [questionId]: optionId }
  const nextCorrect = countCorrectQuizAnswers(props.questions, nextAnswers)
  saveQuizAnswer(questionId, optionId, nextCorrect)
  emit('complete')
}
</script>

<template>
  <div class="space-y-4 sm:space-y-5">
    <p class="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
      點選選項立即查看解析，作答紀錄會自動儲存在瀏覽器中。
    </p>

    <div
      v-for="q in normalizedQuestions"
      :key="q.id"
      class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4"
    >
      <div class="text-xs sm:text-sm font-bold text-stone-900 dark:text-stone-100 mb-3 leading-relaxed">
        {{ q.displayTitle }}
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          v-for="opt in q.options"
          :key="opt.id"
          type="button"
          class="flex items-start justify-between gap-2 text-left rounded-lg border px-3.5 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer"
          :class="[
            progress.quizAnswers[q.id] === opt.id
              ? opt.id === q.correctId
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                : 'border-rose-500 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold'
              : progress.quizAnswers[q.id] && opt.id === q.correctId
                ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-indigo-300 dark:hover:border-indigo-700 text-stone-700 dark:text-stone-300'
          ]"
          @click="chooseOption(q.id, opt.id)"
        >
          <span class="min-w-0 leading-relaxed">
            <span v-if="!opt.hasPrefix" class="font-bold uppercase mr-1.5">{{ opt.id }}.</span>
            {{ opt.displayText }}
          </span>

          <UIcon
            v-if="progress.quizAnswers[q.id] && opt.id === q.correctId"
            name="i-lucide-check-circle-2"
            class="h-4 w-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400"
          />
          <UIcon
            v-else-if="progress.quizAnswers[q.id] === opt.id && opt.id !== q.correctId"
            name="i-lucide-x-circle"
            class="h-4 w-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400"
          />
        </button>
      </div>

      <UAlert
        v-if="progress.quizAnswers[q.id]"
        class="mt-3"
        :color="progress.quizAnswers[q.id] === q.correctId ? 'success' : 'error'"
        variant="soft"
        :icon="progress.quizAnswers[q.id] === q.correctId ? 'i-lucide-check-circle-2' : 'i-lucide-x-circle'"
        :title="
          progress.quizAnswers[q.id] === q.correctId
            ? '答對了！'
            : `再檢視一下，正確答案為 (${q.correctId.toUpperCase()})`
        "
        :description="q.explanation"
      />
    </div>
  </div>
</template>
