<script setup lang="ts">
import {
  CH35_FLASHCARDS,
  CH35_QUIZ_QUESTIONS,
  CH35_PROBLEMS
} from '~/utils/ch35Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()
</script>

<template>
  <AssessmentSection
    chapter-key="ch35"
    :flashcards="CH35_FLASHCARDS"
    :quiz-questions="CH35_QUIZ_QUESTIONS"
    :problems="CH35_PROBLEMS"
    @complete="emit('complete')"
  />
</template>
