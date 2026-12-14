<script setup lang="ts">
export interface ChapterSectionItem {
  id: string
  label: string
}

const props = defineProps<{
  chapterKey: string
  partLabel: string
  titleZh: string
  subtitleEn: string
  sections: ChapterSectionItem[]
}>()

const { progress, toggleSectionComplete, resetProgress, isSectionComplete } =
  useLearningProgress(props.chapterKey)

const toast = useToast()
const mobileNavOpen = ref(false)

const completionPercent = computed(() =>
  props.sections.length === 0
    ? 0
    : Math.min(100, Math.round((progress.value.completedSections.length / props.sections.length) * 100))
)

const hasAnyProgress = computed(
  () => progress.value.completedSections.length > 0 || Object.keys(progress.value.quizAnswers).length > 0
)

function handleReset() {
  resetProgress()
  toast.add({
    title: '已重設本章學習進度',
    description: '本機儲存的單元完成紀錄與測驗作答已清除。',
    icon: 'i-lucide-rotate-ccw',
    color: 'neutral'
  })
}
</script>

<template>
  <div>
    <!-- Sticky Mobile/Tablet Chapter Bar -->
    <div
      class="sticky top-[53px] sm:top-[61px] z-30 border-b border-stone-200 bg-white/95 dark:border-stone-800 dark:bg-stone-900/95 backdrop-blur lg:hidden"
    >
      <div class="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:px-6">
        <USlideover
          v-model:open="mobileNavOpen"
          title="章節導覽"
          :description="titleZh"
          side="left"
        >
          <UButton
            variant="soft"
            color="primary"
            size="xs"
            icon="i-lucide-list-tree"
          >
            章節導覽 ({{ progress.completedSections.length }}/{{ sections.length }})
          </UButton>

          <template #body>
            <nav class="space-y-1">
              <div
                v-for="sec in sections"
                :key="sec.id"
                class="flex items-center justify-between rounded-lg px-2.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-indigo-50/70 hover:text-indigo-700 dark:text-stone-300 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-300 transition-colors"
              >
                <a
                  :href="`#${sec.id}`"
                  class="flex-1 truncate pr-2 py-0.5"
                  @click="mobileNavOpen = false"
                >
                  {{ sec.label }}
                </a>
                <button
                  type="button"
                  class="p-1.5 -mr-1.5"
                  :aria-label="isSectionComplete(sec.id) ? '標記為未完成' : '標記為已完成'"
                  @click="toggleSectionComplete(sec.id)"
                >
                  <UIcon
                    v-if="isSectionComplete(sec.id)"
                    name="i-lucide-check-circle-2"
                    class="h-5 w-5 text-emerald-500"
                  />
                  <UIcon
                    v-else
                    name="i-lucide-circle"
                    class="h-5 w-5 text-slate-300 hover:text-indigo-400 dark:text-stone-600 dark:hover:text-indigo-400"
                  />
                </button>
              </div>
            </nav>
          </template>
        </USlideover>

        <div class="flex items-center gap-2 min-w-0">
          <div class="hidden xs:block sm:block w-20">
            <UProgress
              :model-value="completionPercent"
              color="primary"
              size="xs"
            />
          </div>
          <span class="font-mono text-xs font-semibold text-indigo-700 dark:text-indigo-300 shrink-0">
            {{ completionPercent }}%
          </span>
          <UButton
            to="/"
            variant="ghost"
            color="neutral"
            size="xs"
            icon="i-lucide-arrow-left"
          >
            目錄
          </UButton>
        </div>
      </div>
    </div>

    <div class="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
      <!-- Top Breadcrumb & Chapter Banner -->
      <div class="mb-6 sm:mb-8">
        <div class="hidden lg:flex items-center justify-between gap-2">
          <UButton
            to="/"
            variant="link"
            color="primary"
            size="xs"
            icon="i-lucide-arrow-left"
            class="px-0 font-semibold"
          >
            返回章節目錄
          </UButton>
        </div>

        <div class="lg:mt-3 flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-indigo-950 to-slate-900 p-4 text-white sm:flex-row sm:items-center sm:p-6 lg:p-8 dark:ring-1 dark:ring-white/10">
          <div class="min-w-0">
            <div class="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-amber-300">
              {{ partLabel }}
            </div>
            <h1 class="mt-1 text-xl font-extrabold tracking-tight sm:text-3xl">
              {{ titleZh }}
            </h1>
            <p class="mt-1 text-xs sm:text-sm text-indigo-200">
              {{ subtitleEn }}
            </p>
          </div>

          <div class="w-full sm:w-auto sm:min-w-[220px] rounded-xl bg-white/10 p-3.5 sm:p-4 backdrop-blur ring-1 ring-white/15">
            <div class="flex items-center justify-between text-xs font-semibold text-indigo-100">
              <span>本章完成度</span>
              <span class="font-mono text-amber-300">{{ completionPercent }}%</span>
            </div>
            <UProgress
              :model-value="completionPercent"
              color="secondary"
              size="sm"
              class="mt-2"
            />
            <div class="mt-2 flex items-center justify-between text-[11px] text-indigo-200/80">
              <span>已完成 {{ progress.completedSections.length }} / {{ sections.length }} 單元</span>
              <button
                v-if="hasAnyProgress"
                type="button"
                class="inline-flex items-center gap-1 hover:text-white underline cursor-pointer"
                @click="handleReset"
              >
                <UIcon name="i-lucide-rotate-ccw" class="h-3 w-3" />
                重設
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Layout: Sticky Desktop Sidebar + Interactive Sections -->
      <div class="grid gap-6 lg:gap-8 lg:grid-cols-[240px_1fr] lg:items-start">
        <aside class="hidden lg:block lg:sticky lg:top-24">
          <div class="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
            <div class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-stone-500 px-2 mb-2">
              章節導覽
            </div>
            <nav class="space-y-1">
              <div
                v-for="sec in sections"
                :key="sec.id"
                class="flex items-center justify-between rounded-lg px-2 py-2 text-xs font-medium text-slate-700 hover:bg-indigo-50/70 hover:text-indigo-700 dark:text-stone-300 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-300 transition-colors"
              >
                <a :href="`#${sec.id}`" class="flex-1 truncate pr-2">
                  {{ sec.label }}
                </a>
                <UTooltip :text="isSectionComplete(sec.id) ? '標記為未完成' : '標記為已完成'">
                  <button
                    type="button"
                    class="cursor-pointer flex items-center"
                    @click="toggleSectionComplete(sec.id)"
                  >
                    <UIcon
                      v-if="isSectionComplete(sec.id)"
                      name="i-lucide-check-circle-2"
                      class="h-4 w-4 text-emerald-500"
                    />
                    <UIcon
                      v-else
                      name="i-lucide-circle"
                      class="h-4 w-4 text-slate-300 hover:text-indigo-400 dark:text-stone-600 dark:hover:text-indigo-400"
                    />
                  </button>
                </UTooltip>
              </div>
            </nav>
          </div>
        </aside>

        <div class="space-y-6 sm:space-y-8 min-w-0">
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>
