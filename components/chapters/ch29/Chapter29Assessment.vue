<script setup lang="ts">
import {
  CH29_FLASHCARDS,
  CH29_QUIZ_QUESTIONS,
  CH29_PROBLEMS
} from '~/utils/ch29Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()
</script>

<template>
  <AssessmentSection
    chapter-key="ch29"
    :flashcards="CH29_FLASHCARDS"
    :quiz-questions="CH29_QUIZ_QUESTIONS"
    :problems="CH29_PROBLEMS"
    @complete="emit('complete')"
  />
</template>
