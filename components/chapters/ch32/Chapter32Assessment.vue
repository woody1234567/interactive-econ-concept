<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  CH32_FLASHCARDS,
  CH32_QUIZ_QUESTIONS,
  CH32_PROBLEMS
} from '~/utils/ch32Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch32')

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

const answeredCount = computed(() => Object.keys(progress.value.quizAnswers).length)
const correctCount = computed(() =>
  CH32_QUIZ_QUESTIONS.filter(q => progress.value.quizAnswers[q.id] === q.correctId).length
)

function chooseOption(questionId: string, optionId: string) {
  const nextAnswers = { ...progress.value.quizAnswers, [questionId]: optionId }
  const nextCorrect = CH32_QUIZ_QUESTIONS.filter(q => nextAnswers[q.id] === q.correctId).length
  saveQuizAnswer(questionId, optionId, nextCorrect)
  emit('complete')
}

const problemAccordionItems = computed(() =>
  CH32_PROBLEMS.map((p, idx) => ({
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
        測驗答對：{{ correctCount }} / {{ CH32_QUIZ_QUESTIONS.length }}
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
          v-for="card in CH32_FLASHCARDS"
          :key="card.termEn"
          type="button"
          class="text-left rounded-xl border p-4 min-h-[150px] flex flex-col justify-between transition-all cursor-pointer"
          :class="flipped[card.termEn]
            ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/35'
            : 'border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'"
          @click="toggleCard(card.termEn)"
        >
          <template v-if="!flipped[card.termEn]">
            <div>
              <div class="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                點擊翻面查看解釋
              </div>
              <div class="mt-2 text-base font-bold text-slate-900 dark:text-stone-100">
                {{ card.termZh }}
              </div>
              <div class="mt-1 text-xs font-medium text-stone-500 dark:text-stone-400">
                {{ card.termEn }}
              </div>
            </div>
            <div class="mt-4 flex items-center justify-end text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <span>翻開定義</span>
              <UIcon name="i-lucide-refresh-cw" class="ml-1 h-3.5 w-3.5" />
            </div>
          </template>
          <template v-else>
            <div class="space-y-2">
              <div class="text-xs font-bold text-indigo-900 dark:text-indigo-200">
                {{ card.termZh }}（{{ card.termEn }}）
              </div>
              <p class="text-xs leading-relaxed text-slate-700 dark:text-stone-300">
                {{ card.definition }}
              </p>
              <p class="text-[11px] leading-relaxed text-slate-600 dark:text-stone-400 border-t border-indigo-200/70 dark:border-indigo-800/60 pt-1.5">
                <strong class="text-indigo-800 dark:text-indigo-300">實例：</strong>{{ card.example }}
              </p>
            </div>
          </template>
        </button>
      </div>
    </div>

    <!-- Quick Check Quiz -->
    <div v-else-if="activeTab === 'quiz'" class="mt-5 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-stone-600 dark:text-stone-400">
        <span>已作答 {{ answeredCount }} / {{ CH32_QUIZ_QUESTIONS.length }} 題（作答紀錄自動儲存於本機）</span>
        <span class="font-semibold text-emerald-700 dark:text-emerald-300">目前答對 {{ correctCount }} 題</span>
      </div>

      <div
        v-for="(q, idx) in CH32_QUIZ_QUESTIONS"
        :key="q.id"
        class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3"
      >
        <div class="text-xs sm:text-sm font-bold text-slate-900 dark:text-stone-100">
          第 {{ idx + 1 }} 題：{{ q.question }}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            v-for="opt in q.options"
            :key="opt.id"
            type="button"
            class="text-left rounded-lg border px-3 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer"
            :class="progress.quizAnswers[q.id] === opt.id
              ? (opt.id === q.correctId
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                : 'border-rose-500 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold')
              : (progress.quizAnswers[q.id] && opt.id === q.correctId
                ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700')"
            @click="chooseOption(q.id, opt.id)"
          >
            <span class="font-mono uppercase mr-1.5 font-bold">{{ opt.id }}.</span>{{ opt.text }}
          </button>
        </div>
        <UAlert
          v-if="progress.quizAnswers[q.id]"
          :color="progress.quizAnswers[q.id] === q.correctId ? 'success' : 'error'"
          variant="soft"
          :icon="progress.quizAnswers[q.id] === q.correctId ? 'i-lucide-check-circle-2' : 'i-lucide-x-circle'"
          :title="progress.quizAnswers[q.id] === q.correctId ? '答對了！' : `再想一下，正確答案是 (${q.correctId.toUpperCase()})`"
          :description="q.explanation"
        />
      </div>
    </div>

    <!-- Problems and Applications -->
    <div v-else class="mt-5 space-y-3">
      <p class="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
        展開下列實務應用題，先自己用開放經濟三圖模型推演，再核對逐步解析。
      </p>
      <UAccordion
        :items="problemAccordionItems"
        type="multiple"
        @update:model-value="emit('complete')"
      >
        <template #body="{ item }">
          <div class="space-y-3 pb-2 text-xs sm:text-sm">
            <p class="leading-relaxed text-slate-700 dark:text-stone-300 bg-stone-50 dark:bg-stone-800/60 rounded-lg p-3 border border-stone-200 dark:border-stone-800">
              {{ item.content }}
            </p>
            <ol class="space-y-1.5 list-decimal list-inside text-slate-700 dark:text-stone-300 leading-relaxed pl-1">
              <li v-for="(step, sIdx) in item.steps" :key="sIdx">
                {{ step }}
              </li>
            </ol>
          </div>
        </template>
      </UAccordion>
    </div>
  </section>
</template>
