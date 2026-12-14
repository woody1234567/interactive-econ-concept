<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  CH36_DEBATE_COMPASS,
  CH36_FLASHCARDS,
  CH36_QUIZ_QUESTIONS,
  CH36_PROBLEMS
} from '~/utils/ch36Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch36')

const activeTab = ref<string>('compass')
const tabs = [
  { label: '六大辯論立場羅盤', value: 'compass', icon: 'i-lucide-compass' },
  { label: '核心概念字卡', value: 'flashcards', icon: 'i-lucide-layers' },
  { label: '隨堂測驗（6 題）', value: 'quiz', icon: 'i-lucide-clipboard-check' },
  { label: '實務應用題', value: 'problems', icon: 'i-lucide-book-open-check' }
]

const compassChoices = ref<Record<string, 'pro' | 'con' | null>>({})

function pickCompass(id: string, side: 'pro' | 'con') {
  compassChoices.value = { ...compassChoices.value, [id]: side }
  emit('complete')
}

const compassPickedCount = computed(
  () => Object.values(compassChoices.value).filter(v => v !== null).length
)

const flipped = ref<Record<string, boolean>>({})

function toggleCard(key: string) {
  flipped.value = { ...flipped.value, [key]: !flipped.value[key] }
  emit('complete')
}

const correctCount = computed(() =>
  CH36_QUIZ_QUESTIONS.filter(q => progress.value.quizAnswers[q.id] === q.correctId).length
)

function chooseOption(questionId: string, optionId: string) {
  const nextAnswers = { ...progress.value.quizAnswers, [questionId]: optionId }
  const nextCorrect = CH36_QUIZ_QUESTIONS.filter(q => nextAnswers[q.id] === q.correctId).length
  saveQuizAnswer(questionId, optionId, nextCorrect)
  emit('complete')
}

const problemAccordionItems = computed(() =>
  CH36_PROBLEMS.map((p, idx) => ({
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
          <UBadge color="success" variant="subtle" size="sm">綜合評量與立場統整</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Policy Compass, Flashcards, Quiz & Problems</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          政策羅盤、核心字卡、隨堂測驗與應用題
        </h2>
      </div>
      <UBadge color="primary" variant="soft" size="sm" class="self-start sm:self-auto">
        測驗答對：{{ correctCount }} / {{ CH36_QUIZ_QUESTIONS.length }}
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

    <!-- Policy Compass -->
    <div v-if="activeTab === 'compass'" class="mt-5 space-y-4">
      <div class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
          結語 · 沒有白吃的午餐，也沒有標準答案
        </div>
        經濟學的價值不在於替你選出唯一正確的立場，而是幫你看清每一項動聽口號背後隱藏的代價與權衡。點選你在六大辯論中的傾向，檢視你的選擇所對應的政策權衡！
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div
          v-for="item in CH36_DEBATE_COMPASS"
          :key="item.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-2.5"
        >
          <div class="text-sm font-bold text-stone-900 dark:text-stone-100">{{ item.topic }}</div>
          <div class="flex flex-wrap gap-2">
            <UButton
              size="xs"
              :color="compassChoices[item.id] === 'pro' ? 'primary' : 'neutral'"
              :variant="compassChoices[item.id] === 'pro' ? 'solid' : 'soft'"
              @click="pickCompass(item.id, 'pro')"
            >
              正方：{{ item.proLabel }}
            </UButton>
            <UButton
              size="xs"
              :color="compassChoices[item.id] === 'con' ? 'secondary' : 'neutral'"
              :variant="compassChoices[item.id] === 'con' ? 'solid' : 'soft'"
              @click="pickCompass(item.id, 'con')"
            >
              反方：{{ item.conLabel }}
            </UButton>
          </div>
          <p class="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
            <strong>核心權衡：</strong>{{ item.tradeOff }}
          </p>
        </div>
      </div>

      <UAlert
        v-if="compassPickedCount === CH36_DEBATE_COMPASS.length"
        color="success"
        variant="soft"
        title="你已完成六大總體政策立場思考！"
        description="無論你偏向積極干預或市場紀律，只要每次聽到「只有好處、沒有代價」的政策承諾時懂得追問背後的隱藏成本，你就真正學會像經濟學家一樣思考了。"
      />
    </div>

    <!-- Flashcards -->
    <div v-else-if="activeTab === 'flashcards'" class="mt-5">
      <p class="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mb-4">
        點擊任一張字卡翻面，查看白話定義與生活範例。
      </p>
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <button
          v-for="card in CH36_FLASHCARDS"
          :key="card.termEn"
          type="button"
          class="text-left rounded-xl border p-4 min-h-[148px] flex flex-col justify-between transition-all cursor-pointer"
          :class="
            flipped[card.termEn]
              ? 'border-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/40'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 hover:border-indigo-300 dark:hover:border-indigo-700'
          "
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
    <div v-else-if="activeTab === 'quiz'" class="mt-5 space-y-5">
      <div
        v-for="(q, index) in CH36_QUIZ_QUESTIONS"
        :key="q.id"
        class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4"
      >
        <div class="text-sm font-bold text-stone-900 dark:text-stone-100 mb-3">
          {{ index + 1 }}. {{ q.prompt }}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            v-for="opt in q.options"
            :key="opt.id"
            type="button"
            class="text-left rounded-lg border px-3.5 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer"
            :class="[
              progress.quizAnswers[q.id] === opt.id
                ? opt.id === q.correctId
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                  : 'border-rose-500 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold'
                : progress.quizAnswers[q.id] && opt.id === q.correctId
                  ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                  : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-indigo-300 dark:hover:border-indigo-700 text-stone-700 dark:text-stone-300'
            ]"
            @click="chooseOption(q.id, opt.id)"
          >
            <span class="font-bold uppercase mr-1.5">{{ opt.id }}.</span>
            {{ opt.text }}
          </button>
        </div>

        <UAlert
          v-if="progress.quizAnswers[q.id]"
          class="mt-3"
          :color="progress.quizAnswers[q.id] === q.correctId ? 'success' : 'error'"
          variant="soft"
          :title="progress.quizAnswers[q.id] === q.correctId ? '答對了！' : `再檢視一下，正確答案為 (${q.correctId.toUpperCase()})`"
          :description="q.explanation"
        />
      </div>
    </div>

    <!-- Problems and Applications -->
    <div v-else class="mt-5">
      <p class="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mb-4">
        展開各題查看題幹與分步驟解析，練習將六大辯論工具套用到真實政策分析中。
      </p>
      <UAccordion :items="problemAccordionItems">
        <template #body="{ item }">
          <div class="space-y-3 pb-2 text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
            <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 p-3">
              <strong>題目：</strong>{{ item.content }}
            </div>
            <div class="space-y-2 pl-1">
              <div
                v-for="(step, sIdx) in item.steps"
                :key="sIdx"
                class="flex items-start gap-2"
              >
                <UBadge color="primary" variant="subtle" size="xs" class="mt-0.5 shrink-0">
                  步驟 {{ sIdx + 1 }}
                </UBadge>
                <span>{{ step }}</span>
              </div>
            </div>
          </div>
        </template>
      </UAccordion>
    </div>
  </section>
</template>
