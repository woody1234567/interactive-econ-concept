<script setup lang="ts">
import {
  normalizeFlashcards,
  type AssessmentFlashcardInput
} from '~/utils/assessment'

const props = withDefaults(
  defineProps<{
    cards: AssessmentFlashcardInput[]
    hint?: string
  }>(),
  {
    hint: '點擊任一張字卡翻面，查看白話定義與生活範例。'
  }
)

const emit = defineEmits<{
  (e: 'interact'): void
}>()

const normalizedCards = computed(() => normalizeFlashcards(props.cards))

const flipped = ref<Record<string, boolean>>({})

const flippedCount = computed(() =>
  normalizedCards.value.filter(card => flipped.value[card.key]).length
)

function toggleCard(key: string) {
  flipped.value = { ...flipped.value, [key]: !flipped.value[key] }
  emit('interact')
}
</script>

<template>
  <div>
    <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
      <p class="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
        {{ hint }}
      </p>
      <UBadge color="primary" variant="subtle" size="sm" class="shrink-0">
        已檢視 {{ flippedCount }} / {{ normalizedCards.length }} 張
      </UBadge>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
      <button
        v-for="card in normalizedCards"
        :key="card.key"
        type="button"
        class="text-left rounded-xl border p-4 min-h-[144px] flex flex-col justify-between transition-all cursor-pointer min-w-0"
        :class="
          flipped[card.key]
            ? 'border-indigo-400 bg-indigo-50/60 dark:border-indigo-700 dark:bg-indigo-950/40 shadow-sm'
            : 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
        "
        @click="toggleCard(card.key)"
      >
        <template v-if="!flipped[card.key]">
          <div>
            <div class="text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1">
              點擊翻面看定義
            </div>
            <div class="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
              {{ card.termZh }}
            </div>
            <div class="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              {{ card.termEn }}
            </div>
          </div>
          <div class="text-xs text-stone-400 dark:text-stone-500 flex items-center gap-1 mt-3">
            <UIcon name="i-lucide-rotate-cw" class="w-3.5 h-3.5 shrink-0" />
            翻轉查看說明
          </div>
        </template>

        <template v-else>
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300">
                {{ card.termZh }}
              </div>
              <UIcon
                name="i-lucide-eye-off"
                class="w-3.5 h-3.5 text-slate-400 dark:text-stone-500 shrink-0"
              />
            </div>
            <p class="text-xs leading-relaxed text-stone-800 dark:text-stone-200">
              {{ card.definition }}
            </p>
            <div
              v-if="card.formula"
              class="inline-block rounded bg-white dark:bg-stone-900 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/70"
            >
              {{ card.formula }}
            </div>
            <p
              v-if="card.example"
              class="text-xs text-stone-600 dark:text-stone-400 border-t border-indigo-200/70 dark:border-indigo-800/60 pt-2 leading-relaxed"
            >
              {{ card.example }}
            </p>
          </div>
        </template>
      </button>
    </div>
  </div>
</template>
