<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  CH34_FLASHCARDS,
  CH34_QUIZ_QUESTIONS,
  CH34_PROBLEMS
} from '~/utils/ch34Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch34')

const activeTab = ref<string>('flashcards')
const tabs = [
  { label: '核心概念字卡', value: 'flashcards', icon: 'i-lucide-layers' },
  { label: '隨堂測驗（6 題）', value: 'quiz', icon: 'i-lucide-clipboard-check' },
  { label: '實務應用題', value: 'problems', icon: 'i-lucide-book-open-check' }
]

const flipped = ref<Record<string, boolean>>({})

function toggleCard(key: string) {
  flipped.value = { ...flipped.value, [key]: !flipped.value[key] }
  emit('complete')
}

const correctCount = computed(() =>
  CH34_QUIZ_QUESTIONS.filter(q => progress.value.quizAnswers[q.id] === q.correctId).length
)

function chooseOption(questionId: string, optionId: string) {
  const nextAnswers = { ...progress.value.quizAnswers, [questionId]: optionId }
  const nextCorrect = CH34_QUIZ_QUESTIONS.filter(q => nextAnswers[q.id] === q.correctId).length
  saveQuizAnswer(questionId, optionId, nextCorrect)
  emit('complete')
}

const problemAccordionItems = computed(() =>
  CH34_PROBLEMS.map((p, idx) => ({
    label: `應用題 ${idx + 1}：${p.title}`,
    content: p.prompt,
    steps: p.steps
  }))
)
</script>

<template>
  <section
    id="sec-assessment"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="success" variant="subtle" size="sm">綜合評量</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Flashcards, Quiz & Problems</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          字卡、隨堂測驗與實務應用題
        </h2>
      </div>
      <UBadge color="primary" variant="soft" size="sm" class="self-start sm:self-auto">
        測驗答對：{{ correctCount }} / {{ CH34_QUIZ_QUESTIONS.length }}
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

    <!-- Flashcards -->
    <div v-if="activeTab === 'flashcards'" class="mt-5">
      <p class="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mb-4">
        點擊任一張字卡翻面，查看白話定義與生活範例。
      </p>
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <button
          v-for="card in CH34_FLASHCARDS"
          :key="card.termEn"
          type="button"
          class="text-left rounded-xl border p-4 min-h-[140px] flex flex-col justify-between transition-all cursor-pointer"
          :class="flipped[card.termEn]
            ? 'border-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/40'
            : 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 hover:border-indigo-300 dark:hover:border-indigo-700'"
          @click="toggleCard(card.termEn)"
        >
          <template v-if="!flipped[card.termEn]">
            <div>
              <div class="text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1">點擊翻面看定義</div>
              <div class="text-base font-bold text-stone-900 dark:text-stone-100">{{ card.termZh }}</div>
              <div class="text-xs text-stone-500 dark:text-stone-400 mt-0.5">{{ card.termEn }}</div>
            </div>
            <div class="text-xs text-stone-400 dark:text-stone-500 flex items-center gap-1 mt-3">
              <UIcon name="i-lucide-rotate-cw" class="w-3.5 h-3.5" />
              翻轉查看說明
            </div>
          </template>
          <template v-else>
            <div class="space-y-2">
              <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300">{{ card.termZh }}</div>
              <p class="text-xs sm:text-sm text-stone-800 dark:text-stone-200 leading-relaxed">{{ card.definition }}</p>
              <p class="text-xs text-stone-600 dark:text-stone-400 border-t border-indigo-200/70 dark:border-indigo-800/60 pt-2">
                <strong>例子：</strong>{{ card.example }}
              </p>
            </div>
          </template>
        </button>
      </div>
    </div>

    <!-- Quick Check Multiple Choice -->
    <div v-if="activeTab === 'quiz'" class="mt-5 space-y-5">
      <div
        v-for="(q, idx) in CH34_QUIZ_QUESTIONS"
        :key="q.id"
        class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3"
      >
        <div class="text-sm font-bold text-stone-900 dark:text-stone-100 leading-relaxed">
          {{ idx + 1 }}. {{ q.question }}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            v-for="opt in q.options"
            :key="opt.id"
            type="button"
            class="text-left rounded-lg border px-3 py-2.5 text-xs sm:text-sm transition-all cursor-pointer"
            :class="progress.quizAnswers[q.id] === opt.id
              ? (opt.id === q.correctId
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                : 'border-rose-500 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold')
              : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-indigo-300 dark:hover:border-indigo-700 text-stone-700 dark:text-stone-300'"
            @click="chooseOption(q.id, opt.id)"
          >
            <span class="font-bold uppercase mr-1.5">{{ opt.id }}.</span>
            {{ opt.label }}
          </button>
        </div>
        <UAlert
          v-if="progress.quizAnswers[q.id]"
          :color="progress.quizAnswers[q.id] === q.correctId ? 'success' : 'error'"
          variant="soft"
          :icon="progress.quizAnswers[q.id] === q.correctId ? 'i-lucide-check-circle-2' : 'i-lucide-x-circle'"
          :title="progress.quizAnswers[q.id] === q.correctId ? '答對了！' : `再想一下（正確答案為 ${q.correctId.toUpperCase()}）`"
          :description="q.explanation"
        />
      </div>
    </div>

    <!-- Problems and Applications -->
    <div v-if="activeTab === 'problems'" class="mt-5 space-y-3">
      <p class="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
        展開各題查看題目敘述與分步驟經濟學解析。
      </p>
      <UAccordion :items="problemAccordionItems">
        <template #body="{ item }">
          <div class="space-y-3 pb-2 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
            <p class="rounded-lg bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 p-3 leading-relaxed">
              {{ item.content }}
            </p>
            <ol class="space-y-2 list-decimal pl-5">
              <li v-for="(step, sIdx) in item.steps" :key="sIdx" class="leading-relaxed">
                {{ step }}
              </li>
            </ol>
          </div>
        </template>
      </UAccordion>
    </div>
  </section>
</template>
