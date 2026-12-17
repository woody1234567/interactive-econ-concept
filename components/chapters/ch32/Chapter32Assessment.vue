<script setup lang="ts">
import {
  CH32_FLASHCARDS,
  CH32_QUIZ_QUESTIONS,
  CH32_PROBLEMS
} from '~/utils/ch32Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()
</script>

<template>
  <AssessmentSection
    chapter-key="ch32"
    :flashcards="CH32_FLASHCARDS"
    :quiz-questions="CH32_QUIZ_QUESTIONS"
    :problems="CH32_PROBLEMS"
    @complete="emit('complete')"
  />
</template>
