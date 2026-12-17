<script setup lang="ts">
import {
  CH31_FLASHCARDS,
  CH31_QUIZ_QUESTIONS,
  CH31_PROBLEMS
} from '~/utils/ch31Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()
</script>

<template>
  <AssessmentSection
    chapter-key="ch31"
    :flashcards="CH31_FLASHCARDS"
    :quiz-questions="CH31_QUIZ_QUESTIONS"
    :problems="CH31_PROBLEMS"
    @complete="emit('complete')"
  />
</template>
