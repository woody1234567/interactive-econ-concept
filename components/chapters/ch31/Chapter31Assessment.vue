<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  CH31_FLASHCARDS,
  CH31_QUIZ_QUESTIONS,
  CH31_PROBLEMS
} from '~/utils/ch31Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch31')

const activeTab = ref<string>('flashcards')
const tabs = [
  { label: '核心概念字卡（15 張）', value: 'flashcards', icon: 'i-lucide-layers' },
  { label: '隨堂測驗（6 題）', value: 'quiz', icon: 'i-lucide-clipboard-check' },
  { label: '實務應用題（6 題）', value: 'problems', icon: 'i-lucide-book-open-check' }
]

const flipped = ref<Record<string, boolean>>({})

function toggleCard(id: string) {
  flipped.value = { ...flipped.value, [id]: !flipped.value[id] }
  emit('complete')
}

const answeredCount = computed(() => Object.keys(progress.value.quizAnswers).length)
const correctCount = computed(() =>
  CH31_QUIZ_QUESTIONS.filter(q => progress.value.quizAnswers[q.id] === q.correctId).length
)

function chooseOption(questionId: string, optionId: string) {
  const nextAnswers = { ...progress.value.quizAnswers, [questionId]: optionId }
  const nextCorrect = CH31_QUIZ_QUESTIONS.filter(q => nextAnswers[q.id] === q.correctId).length
  saveQuizAnswer(questionId, optionId, nextCorrect)
  emit('complete')
}

const problemAccordionItems = computed(() =>
  CH31_PROBLEMS.map((p, idx) => ({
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
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Flashcards, Quiz &amp; Problems</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          字卡、隨堂測驗與實務應用題
        </h2>
      </div>
      <UBadge color="primary" variant="soft" size="sm" class="self-start sm:self-auto">
        測驗答對：{{ correctCount }} / {{ CH31_QUIZ_QUESTIONS.length }}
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
      <p class="text-xs text-stone-500 dark:text-stone-400 mb-3">
        點擊任一張字卡翻面檢視白話定義與生活實例，快速複習開放經濟體 15 個核心術語。
      </p>
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <button
          v-for="card in CH31_FLASHCARDS"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all cursor-pointer min-h-[144px] flex flex-col justify-between"
          :class="flipped[card.id]
            ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/35 shadow-sm'
            : 'border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'"
          @click="toggleCard(card.id)"
        >
          <template v-if="!flipped[card.id]">
            <div>
              <div class="text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-1">點擊翻面</div>
              <div class="text-base font-bold text-stone-900 dark:text-stone-100">{{ card.termZh }}</div>
              <div class="text-xs font-mono text-stone-500 dark:text-stone-400 mt-1">{{ card.termEn }}</div>
            </div>
            <div class="mt-3 text-xs text-stone-400 dark:text-stone-500 flex items-center gap-1">
              <UIcon name="i-lucide-rotate-cw" class="size-3.5" />
              查看定義與實例
            </div>
          </template>
          <template v-else>
            <div class="space-y-2">
              <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300">{{ card.termZh }}（{{ card.termEn }}）</div>
              <p class="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">{{ card.definition }}</p>
              <p class="text-xs text-indigo-700 dark:text-indigo-300 bg-white/80 dark:bg-stone-900/80 rounded-lg p-2 border border-indigo-100 dark:border-indigo-900/60 leading-relaxed">
                <strong>實例：</strong>{{ card.example }}
              </p>
            </div>
          </template>
        </button>
      </div>
    </div>

    <!-- Quick Check Multiple Choice -->
    <div v-else-if="activeTab === 'quiz'" class="mt-5 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-400">
        <span>已作答：{{ answeredCount }} / {{ CH31_QUIZ_QUESTIONS.length }} 題（作答紀錄自動儲存）</span>
        <span class="font-semibold text-emerald-700 dark:text-emerald-300">目前答對 {{ correctCount }} 題</span>
      </div>

      <div
        v-for="(q, idx) in CH31_QUIZ_QUESTIONS"
        :key="q.id"
        class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3"
      >
        <div class="text-sm font-bold text-stone-900 dark:text-stone-100 leading-relaxed">
          {{ idx + 1 }}. {{ q.prompt }}
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            v-for="opt in q.options"
            :key="opt.id"
            type="button"
            class="text-left rounded-lg border px-3 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer"
            :class="[
              progress.quizAnswers[q.id] === opt.id
                ? opt.id === q.correctId
                  ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                  : 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold'
                : progress.quizAnswers[q.id] && opt.id === q.correctId
                  ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200'
                  : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
            ]"
            @click="chooseOption(q.id, opt.id)"
          >
            <span class="font-mono font-bold mr-1.5 uppercase">{{ opt.id }}.</span>
            {{ opt.text }}
          </button>
        </div>

        <UAlert
          v-if="progress.quizAnswers[q.id]"
          :color="progress.quizAnswers[q.id] === q.correctId ? 'success' : 'error'"
          variant="subtle"
          :icon="progress.quizAnswers[q.id] === q.correctId ? 'i-lucide-check-circle-2' : 'i-lucide-x-circle'"
          :title="progress.quizAnswers[q.id] === q.correctId ? '答對了！' : `再想一下，正確答案是 (${q.correctId.toUpperCase()})`"
          :description="q.explanation"
        />
      </div>
    </div>

    <!-- Problems and Applications -->
    <div v-else class="mt-5">
      <p class="text-xs text-stone-500 dark:text-stone-400 mb-3">
        先自行推演每一題的答案，再展開逐步詳解核對邏輯。
      </p>
      <UAccordion :items="problemAccordionItems" @update:model-value="emit('complete')">
        <template #body="{ item }">
          <div class="space-y-3 pb-2 text-xs sm:text-sm">
            <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 p-3 text-stone-800 dark:text-stone-200 leading-relaxed">
              <strong>題目：</strong>{{ item.content }}
            </div>
            <div class="space-y-1.5">
              <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300">逐步解析：</div>
              <ol class="space-y-1.5 list-decimal pl-5 text-stone-700 dark:text-stone-300 leading-relaxed">
                <li v-for="(step, sIdx) in item.steps" :key="sIdx">
                  {{ step }}
                </li>
              </ol>
            </div>
          </div>
        </template>
      </UAccordion>
    </div>
  </section>
</template>
