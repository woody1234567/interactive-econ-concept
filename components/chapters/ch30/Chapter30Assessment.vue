<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  CH30_FLASHCARDS,
  CH30_QUIZ_QUESTIONS,
  CH30_PROBLEMS
} from '~/utils/ch30Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch30')

const activeTab = ref<string>('flashcards')
const tabs = [
  { label: '核心概念字卡（11 張）', value: 'flashcards', icon: 'i-lucide-layers' },
  { label: '隨堂測驗（6 題）', value: 'quiz', icon: 'i-lucide-clipboard-check' },
  { label: '實務應用題（5 題）', value: 'problems', icon: 'i-lucide-book-open-check' }
]

const flipped = ref<Record<string, boolean>>({})

function toggleCard(key: string) {
  flipped.value = { ...flipped.value, [key]: !flipped.value[key] }
  emit('complete')
}

const answeredCount = computed(() => Object.keys(progress.value.quizAnswers).length)
const correctCount = computed(() =>
  CH30_QUIZ_QUESTIONS.filter(q => progress.value.quizAnswers[q.id] === q.correctId).length
)

function chooseOption(questionId: string, optionId: string) {
  const nextAnswers = { ...progress.value.quizAnswers, [questionId]: optionId }
  const nextCorrect = CH30_QUIZ_QUESTIONS.filter(q => nextAnswers[q.id] === q.correctId).length
  saveQuizAnswer(questionId, optionId, nextCorrect)
  emit('complete')
}

const problemAccordionItems = computed(() =>
  CH30_PROBLEMS.map((p, idx) => ({
    label: `應用題 ${idx + 1}：${p.title}`,
    content: p.prompt,
    steps: p.steps
  }))
)
</script>

<template>
  <section
    id="sec-assessment"
    class="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="success" variant="subtle" size="sm">綜合評量</UBadge>
          <span class="text-xs font-medium text-stone-500">Flashcards, Quiz & Problems</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900">
          字卡、隨堂測驗與實務應用題
        </h2>
      </div>
      <UBadge color="primary" variant="soft" size="sm" class="self-start sm:self-auto">
        測驗答對：{{ correctCount }} / {{ CH30_QUIZ_QUESTIONS.length }}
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
      <p class="text-xs sm:text-sm text-stone-600 mb-4">
        點擊任一張字卡翻面，複習本章 11 個核心經濟學名詞的定義與生活案例。
      </p>
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <button
          v-for="card in CH30_FLASHCARDS"
          :key="card.termEn"
          type="button"
          class="text-left rounded-xl border p-4 min-h-[140px] flex flex-col justify-between transition-all cursor-pointer"
          :class="flipped[card.termEn]
            ? 'border-indigo-400 bg-indigo-50/60'
            : 'border-stone-200 bg-stone-50/40 hover:border-indigo-300'"
          @click="toggleCard(card.termEn)"
        >
          <template v-if="!flipped[card.termEn]">
            <div>
              <div class="text-xs font-bold text-indigo-600 mb-1">點擊翻面看定義</div>
              <div class="text-base font-bold text-stone-900">{{ card.termZh }}</div>
              <div class="text-xs text-stone-500 mt-0.5">{{ card.termEn }}</div>
            </div>
            <div class="text-xs text-stone-400 flex items-center gap-1 mt-3">
              <UIcon name="i-lucide-rotate-cw" class="w-3.5 h-3.5" />
              翻轉查看說明
            </div>
          </template>
          <template v-else>
            <div class="space-y-2">
              <div class="text-xs font-bold text-indigo-800">{{ card.termZh }}</div>
              <p class="text-xs sm:text-sm text-stone-800 leading-relaxed">{{ card.definition }}</p>
              <p class="text-xs text-stone-600 border-t border-indigo-200/70 pt-2">
                <strong>例子：</strong>{{ card.example }}
              </p>
            </div>
          </template>
        </button>
      </div>
    </div>

    <!-- Quick Check Multiple Choice -->
    <div v-if="activeTab === 'quiz'" class="mt-5 space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-stone-600">
        <span>已完成作答：{{ answeredCount }} / {{ CH30_QUIZ_QUESTIONS.length }} 題</span>
        <span class="font-bold text-emerald-700">目前答對：{{ correctCount }} 題</span>
      </div>

      <div
        v-for="(q, idx) in CH30_QUIZ_QUESTIONS"
        :key="q.id"
        class="rounded-xl border border-stone-200 bg-stone-50/40 p-4 space-y-3"
      >
        <div class="font-bold text-sm sm:text-base text-stone-900 leading-snug">
          {{ idx + 1 }}. {{ q.prompt }}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            v-for="opt in q.options"
            :key="opt.id"
            type="button"
            class="text-left rounded-lg border px-3 py-2.5 text-xs sm:text-sm transition-all cursor-pointer"
            :class="[
              progress.quizAnswers[q.id] === opt.id
                ? (opt.id === q.correctId
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold'
                  : 'border-rose-500 bg-rose-50 text-rose-900 font-semibold')
                : (progress.quizAnswers[q.id] && opt.id === q.correctId
                  ? 'border-emerald-400 bg-emerald-50/60 text-emerald-800'
                  : 'border-stone-200 bg-white text-stone-700 hover:border-indigo-300')
            ]"
            @click="chooseOption(q.id, opt.id)"
          >
            <span class="uppercase font-bold mr-1.5">{{ opt.id }}.</span>
            {{ opt.text }}
          </button>
        </div>

        <UAlert
          v-if="progress.quizAnswers[q.id]"
          :color="progress.quizAnswers[q.id] === q.correctId ? 'success' : 'error'"
          variant="subtle"
          :icon="progress.quizAnswers[q.id] === q.correctId ? 'i-lucide-check-circle-2' : 'i-lucide-x-circle'"
          :title="progress.quizAnswers[q.id] === q.correctId ? '答對了！' : `正確答案是 (${q.correctId.toUpperCase()})`"
          :description="q.explanation"
        />
      </div>
    </div>

    <!-- Problems and Applications -->
    <div v-if="activeTab === 'problems'" class="mt-5 space-y-4">
      <p class="text-xs sm:text-sm text-stone-600">
        展開每一道應用題，先自行思考或計算，再核對分步驟解析。
      </p>
      <UAccordion :items="problemAccordionItems">
        <template #content="{ item }">
          <div class="pb-4 space-y-3 text-xs sm:text-sm text-stone-700">
            <p class="rounded-lg bg-stone-50 border border-stone-200 p-3 leading-relaxed">
              {{ item.content }}
            </p>
            <div class="space-y-1.5 pl-1">
              <div
                v-for="(step, sIdx) in item.steps"
                :key="sIdx"
                class="flex items-start gap-2"
              >
                <span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold mt-0.5">
                  {{ sIdx + 1 }}
                </span>
                <span class="leading-relaxed">{{ step }}</span>
              </div>
            </div>
          </div>
        </template>
      </UAccordion>
    </div>
  </section>
</template>
