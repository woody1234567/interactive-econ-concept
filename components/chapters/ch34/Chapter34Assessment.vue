<script setup lang="ts">
import {
  CH34_FLASHCARDS,
  CH34_QUIZ_QUESTIONS,
  CH34_PROBLEMS
} from '~/utils/ch34Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()
</script>

<template>
  <AssessmentSection
    chapter-key="ch34"
    :flashcards="CH34_FLASHCARDS"
    :quiz-questions="CH34_QUIZ_QUESTIONS"
    :problems="CH34_PROBLEMS"
    @complete="emit('complete')"
  />
</template>
