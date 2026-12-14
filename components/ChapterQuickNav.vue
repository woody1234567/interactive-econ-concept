<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core'
import { CHAPTERS } from '~/data/chapters'
import {
  filterChaptersForQuickNav,
  groupChaptersByPart,
  type ChapterScope
} from '~/utils/chapterQuickNav'

const open = ref(false)
const searchQuery = ref('')
const activeScope = ref<ChapterScope>('all')

const route = useRoute()

const currentChapterNumber = computed<number | null>(() => {
  const match = route.path.match(/^\/chapters\/(\d+)(?:\/|$)/)
  if (!match) return null
  const num = Number(match[1])
  return Number.isFinite(num) ? num : null
})

const filteredChapters = computed(() =>
  filterChaptersForQuickNav(CHAPTERS, activeScope.value, searchQuery.value)
)

const groupedParts = computed(() => groupChaptersByPart(filteredChapters.value))

const scopeOptions: { value: ChapterScope; label: string; count: number }[] = [
  { value: 'all', label: '全部章節', count: CHAPTERS.length },
  {
    value: 'micro',
    label: '個體經濟 (Ch 1–22)',
    count: CHAPTERS.filter((c) => c.number < 23).length
  },
  {
    value: 'macro',
    label: '總體經濟 (Ch 23–36)',
    count: CHAPTERS.filter((c) => c.number >= 23).length
  }
]

function resetFilters() {
  searchQuery.value = ''
  activeScope.value = 'all'
}

function handleSelectChapter() {
  open.value = false
}

onKeyStroke('k', (e) => {
  if (e.metaKey || e.ctrlKey) {
    e.preventDefault()
    open.value = !open.value
  }
})
</script>

<template>
  <UModal
    v-model:open="open"
    title="全書 36 章快速導引"
    description="依循 Mankiw《經濟學原理》13 篇架構，搜尋或點選任一章節立即前往"
    :ui="{
      content: 'sm:max-w-5xl max-h-[88vh] flex flex-col',
      body: 'overflow-y-auto p-4 sm:p-6'
    }"
  >
    <UButton
      color="primary"
      variant="solid"
      size="sm"
      icon="i-lucide-compass"
      aria-label="開啟 36 章快速導引"
      class="cursor-pointer font-semibold shadow-sm"
      @click="open = true"
    >
      <span>快速導引</span>
      <span
        class="hidden sm:inline-flex items-center rounded-full bg-white/20 px-1.5 py-0.5 text-[11px] font-bold leading-none tabular-nums"
      >
        36章
      </span>
    </UButton>

    <template #body>
      <!-- Search and Scope Filters -->
      <div
        class="sticky -top-4 sm:-top-6 z-10 -mx-4 sm:-mx-6 mb-5 border-b border-stone-200 bg-white/95 dark:border-stone-800 dark:bg-stone-900/95 px-4 py-3 sm:px-6 backdrop-blur"
      >
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <UInput
            v-model="searchQuery"
            icon="i-lucide-search"
            placeholder="搜尋章節編號（如 14）、中文或英文標題..."
            size="md"
            class="w-full sm:max-w-sm"
            autofocus
          >
            <template v-if="searchQuery.length > 0" #trailing>
              <UButton
                color="neutral"
                variant="ghost"
                size="xs"
                icon="i-lucide-x"
                aria-label="清除搜尋"
                @click="searchQuery = ''"
              />
            </template>
          </UInput>

          <div class="flex flex-wrap items-center gap-1.5">
            <UButton
              v-for="opt in scopeOptions"
              :key="opt.value"
              :color="activeScope === opt.value ? 'primary' : 'neutral'"
              :variant="activeScope === opt.value ? 'soft' : 'ghost'"
              size="xs"
              class="cursor-pointer rounded-full font-medium"
              @click="activeScope = opt.value"
            >
              {{ opt.label }} ({{ opt.count }})
            </UButton>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div
        v-if="groupedParts.length === 0"
        class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-stone-50 dark:border-stone-700 dark:bg-stone-900/60 py-12 text-center"
      >
        <UIcon name="i-lucide-search-x" class="h-10 w-10 text-slate-400 dark:text-stone-500" />
        <p class="mt-3 text-sm font-semibold text-slate-700 dark:text-stone-200">
          找不到符合「{{ searchQuery }}」的章節
        </p>
        <p class="mt-1 text-xs text-slate-500 dark:text-stone-400">
          可嘗試輸入章節數字（1–36）或關鍵字（例如：彈性、GDP、貨幣）
        </p>
        <UButton
          color="primary"
          variant="soft"
          size="sm"
          class="mt-4 cursor-pointer"
          @click="resetFilters"
        >
          重設篩選條件
        </UButton>
      </div>

      <!-- 36 Chapters Grouped by Part -->
      <div v-else class="space-y-6">
        <section
          v-for="group in groupedParts"
          :key="group.part"
          class="space-y-2.5"
        >
          <div class="flex items-center justify-between gap-2 border-b border-stone-100 dark:border-stone-800 pb-1.5">
            <h3 class="text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-400">
              {{ group.part }}
            </h3>
            <span class="text-[11px] font-medium text-slate-400 dark:text-stone-500 tabular-nums">
              {{ group.chapters.length }} 章
            </span>
          </div>

          <div class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            <NuxtLink
              v-for="ch in group.chapters"
              :key="ch.number"
              :to="`/chapters/${ch.number}`"
              class="group flex items-start gap-2.5 rounded-xl border p-2.5 transition-all"
              :class="
                currentChapterNumber === ch.number
                  ? 'border-indigo-500 bg-indigo-50/90 ring-1 ring-indigo-500 dark:bg-indigo-950/60 dark:border-indigo-400'
                  : 'border-stone-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/40 hover:shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/40'
              "
              @click="handleSelectChapter"
            >
              <span
                class="mt-0.5 inline-flex h-6 min-w-10 shrink-0 items-center justify-center rounded-md px-1.5 text-xs font-bold tabular-nums transition-colors"
                :class="
                  currentChapterNumber === ch.number
                    ? 'bg-indigo-600 text-white'
                    : 'bg-indigo-50 text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-950/70 dark:text-indigo-300'
                "
              >
                Ch {{ ch.number }}
              </span>
              <div class="min-w-0 flex-1">
                <div class="truncate text-sm font-semibold text-slate-900 dark:text-stone-100">
                  {{ ch.titleZh }}
                </div>
                <div class="truncate text-[11px] text-slate-500 dark:text-stone-400">
                  {{ ch.titleEn }}
                </div>
              </div>
              <UIcon
                name="i-lucide-chevron-right"
                class="mt-1 h-4 w-4 shrink-0 text-slate-300 dark:text-stone-600 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-500 dark:group-hover:text-indigo-400"
              />
            </NuxtLink>
          </div>
        </section>
      </div>
    </template>

    <template #footer>
      <div class="flex w-full items-center justify-between text-xs text-slate-500 dark:text-stone-400">
        <span>
          顯示 <strong class="text-slate-800 dark:text-stone-200 tabular-nums">{{ filteredChapters.length }}</strong> / {{ CHAPTERS.length }} 章
        </span>
        <span class="hidden sm:inline-flex items-center gap-1">
          快捷鍵：
          <kbd class="rounded border border-stone-300 bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300 px-1.5 py-0.5 font-mono text-[10px] text-slate-700">Ctrl</kbd>
          +
          <kbd class="rounded border border-stone-300 bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300 px-1.5 py-0.5 font-mono text-[10px] text-slate-700">K</kbd>
        </span>
      </div>
    </template>
  </UModal>
</template>
