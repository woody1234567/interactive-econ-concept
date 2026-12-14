<script setup lang="ts">
import { CHAPTERS } from "~/data/chapters";

const availableChapters = computed(() =>
  CHAPTERS.filter((ch) => ch.status === "available"),
);

// Track local progress for each available chapter
const progressMap: Record<number, ReturnType<typeof useLearningProgress>> = {};
for (const ch of CHAPTERS) {
  if (ch.status === "available") {
    const key = `ch${String(ch.number).padStart(2, "0")}`;
    progressMap[ch.number] = useLearningProgress(key);
  }
}

function getCompletionRate(chNumber: number, totalSections = 6) {
  const entry = progressMap[chNumber];
  if (!entry) return 0;
  return Math.min(
    100,
    Math.round(
      (entry.progress.value.completedSections.length / totalSections) * 100,
    ),
  );
}
</script>

<template>
  <div>
    <!-- Hero Section -->
    <section
      class="relative overflow-hidden border-b border-stone-200 dark:border-stone-800 bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 text-white"
    >
      <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div class="max-w-3xl">
          <UBadge
            color="primary"
            variant="subtle"
            size="md"
            icon="i-lucide-sparkles"
            class="rounded-full bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-400/30"
          >
            經濟學原理互動式學習平台
          </UBadge>
          <h1 class="mt-4 sm:mt-5 text-2xl font-extrabold tracking-tight sm:text-5xl leading-tight">
            把靜態經濟學課本，<br class="hidden sm:inline" />
            變成可親手操縱的動態實驗室
          </h1>
          <p
            class="mt-3 sm:mt-4 text-sm leading-relaxed text-indigo-100/90 sm:text-lg"
          >
            不再只是背誦定義與死記圖表。透過可拖曳的生產可能邊界（PPF）、即時供需均衡與貿易模擬器，親眼看見經濟學模型如何運作。
          </p>
          <div class="mt-6 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
            <UButton
              to="/chapters/1"
              color="secondary"
              size="lg"
              trailing-icon="i-lucide-arrow-right"
              class="justify-center rounded-xl font-bold text-slate-950 shadow-lg shadow-amber-500/20"
            >
              從 Chapter 1 開始學習
            </UButton>
            <UButton
              to="#chapter-roadmap"
              variant="subtle"
              color="neutral"
              size="lg"
              class="justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/20"
            >
              瀏覽章節藍圖
            </UButton>
          </div>
        </div>
      </div>
    </section>

    <!-- Chapter Roadmap -->
    <section
      id="chapter-roadmap"
      class="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
    >
      <div class="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end sm:gap-4">
        <div>
          <h2 class="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-stone-100">
            章節互動地圖
          </h2>
          <p class="mt-1 text-xs sm:text-sm text-slate-600 dark:text-stone-400">
            依循 Mankiw 教材架構逐步建置，目標擴充至全書 36 章互動教學。
          </p>
        </div>
        <UBadge color="primary" variant="soft" size="md" class="shrink-0">
          目前開放：{{ availableChapters.length }} / 36 章
        </UBadge>
      </div>

      <div class="mt-6 sm:mt-8 grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="ch in CHAPTERS"
          :key="ch.number"
          class="relative flex flex-col justify-between rounded-2xl border p-4 sm:p-6 transition-all"
          :class="
            ch.status === 'available'
              ? 'border-indigo-200 bg-white shadow-md shadow-indigo-900/5 hover:border-indigo-400 hover:shadow-lg dark:border-indigo-900/60 dark:bg-stone-900 dark:shadow-none dark:hover:border-indigo-500'
              : 'border-stone-200 bg-stone-100/60 dark:border-stone-800 dark:bg-stone-900/40 opacity-75'
          "
        >
          <div>
            <div class="flex items-center justify-between gap-2">
              <UBadge
                :color="ch.status === 'available' ? 'primary' : 'neutral'"
                :variant="ch.status === 'available' ? 'solid' : 'soft'"
                size="sm"
                class="font-bold"
              >
                Chapter {{ ch.number }}
              </UBadge>
              <UBadge
                v-if="ch.status === 'available'"
                color="success"
                variant="subtle"
                size="sm"
                icon="i-lucide-check-circle-2"
                class="rounded-full"
              >
                已上線
              </UBadge>
              <UBadge
                v-else
                color="neutral"
                variant="soft"
                size="sm"
                icon="i-lucide-lock"
                class="rounded-full"
              >
                規劃中
              </UBadge>
            </div>

            <div class="mt-3 text-xs font-medium text-slate-500 dark:text-stone-400">
              {{ ch.part }}
            </div>
            <h3 class="mt-1 text-lg font-bold text-slate-900 dark:text-stone-100">
              {{ ch.titleZh }}
            </h3>
            <div class="text-xs font-medium text-slate-500 dark:text-stone-400">
              {{ ch.titleEn }}
            </div>
            <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-300">
              {{ ch.description }}
            </p>
          </div>

          <div class="mt-6 pt-4 border-t border-stone-100 dark:border-stone-800">
            <template v-if="ch.status === 'available'">
              <div
                class="mb-3 flex items-center justify-between text-xs text-slate-500 dark:text-stone-400"
              >
                <span class="inline-flex items-center gap-1">
                  <UIcon name="i-lucide-clock" class="h-3.5 w-3.5" /> 約
                  {{ ch.estimatedMinutes }} 分鐘
                </span>
                <span class="inline-flex items-center gap-1">
                  <UIcon
                    name="i-lucide-sliders-horizontal"
                    class="h-3.5 w-3.5"
                  />
                  {{ ch.interactiveCount }} 個互動模組
                </span>
              </div>

              <!-- Local progress bar -->
              <div
                v-if="getCompletionRate(ch.number, ch.interactiveCount) > 0"
                class="mb-4"
              >
                <div
                  class="flex justify-between text-xs font-medium text-indigo-700 dark:text-indigo-400 mb-1"
                >
                  <span>本機學習進度</span>
                  <span
                    >{{
                      getCompletionRate(ch.number, ch.interactiveCount)
                    }}%</span
                  >
                </div>
                <UProgress
                  :model-value="
                    getCompletionRate(ch.number, ch.interactiveCount)
                  "
                  color="primary"
                  size="sm"
                />
              </div>

              <UButton
                :to="`/chapters/${ch.number}`"
                color="primary"
                block
                size="md"
                icon="i-lucide-book-open"
                trailing-icon="i-lucide-arrow-right"
                class="rounded-xl font-semibold"
              >
                {{
                  getCompletionRate(ch.number, ch.interactiveCount) > 0
                    ? "繼續學習"
                    : "進入互動章節"
                }}
              </UButton>
            </template>
            <template v-else>
              <div class="text-center text-xs font-medium text-slate-400 dark:text-stone-500 py-2">
                待後續章節轉換開放
              </div>
            </template>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
