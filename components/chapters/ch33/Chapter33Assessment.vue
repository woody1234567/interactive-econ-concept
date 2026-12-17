<script setup lang="ts">
import {
  CH33_FLASHCARDS,
  CH33_QUIZ_QUESTIONS,
  CH33_PROBLEMS
} from '~/utils/ch33Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()
</script>

<template>
  <AssessmentSection
    chapter-key="ch33"
    :flashcards="CH33_FLASHCARDS"
    :quiz-questions="CH33_QUIZ_QUESTIONS"
    :problems="CH33_PROBLEMS"
    @complete="emit('complete')"
  />
</template>
