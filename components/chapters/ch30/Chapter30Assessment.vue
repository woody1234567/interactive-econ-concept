<script setup lang="ts">
import {
  CH30_FLASHCARDS,
  CH30_QUIZ_QUESTIONS,
  CH30_PROBLEMS
} from '~/utils/ch30Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()
</script>

<template>
  <AssessmentSection
    chapter-key="ch30"
    :flashcards="CH30_FLASHCARDS"
    :quiz-questions="CH30_QUIZ_QUESTIONS"
    :problems="CH30_PROBLEMS"
    @complete="emit('complete')"
  />
</template>
