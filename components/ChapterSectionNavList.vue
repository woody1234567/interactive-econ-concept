<script setup lang="ts">
export interface ChapterSectionItem {
  id: string
  label: string
}

const props = withDefaults(
  defineProps<{
    sections: ChapterSectionItem[]
    isSectionComplete: (sectionId: string) => boolean
    variant?: 'mobile' | 'desktop'
  }>(),
  {
    variant: 'desktop'
  }
)

const emit = defineEmits<{
  (e: 'navigate', sectionId: string): void
  (e: 'toggle', sectionId: string): void
}>()

const isMobile = computed(() => props.variant === 'mobile')
</script>

<template>
  <nav class="space-y-1">
    <div
      v-for="sec in sections"
      :key="sec.id"
      class="flex items-center justify-between rounded-lg font-medium text-slate-700 hover:bg-indigo-50/70 hover:text-indigo-700 dark:text-stone-300 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-300 transition-colors"
      :class="isMobile ? 'px-2.5 py-2.5 text-sm' : 'px-2 py-2 text-xs'"
    >
      <a
        :href="`#${sec.id}`"
        class="flex-1 truncate pr-2"
        :class="isMobile ? 'py-0.5' : ''"
        @click="emit('navigate', sec.id)"
      >
        {{ sec.label }}
      </a>

      <button
        v-if="isMobile"
        type="button"
        class="p-1.5 -mr-1.5 cursor-pointer flex items-center"
        :aria-label="isSectionComplete(sec.id) ? '標記為未完成' : '標記為已完成'"
        @click="emit('toggle', sec.id)"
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

      <UTooltip
        v-else
        :text="isSectionComplete(sec.id) ? '標記為未完成' : '標記為已完成'"
      >
        <button
          type="button"
          class="cursor-pointer flex items-center"
          :aria-label="isSectionComplete(sec.id) ? '標記為未完成' : '標記為已完成'"
          @click="emit('toggle', sec.id)"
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
</template>
