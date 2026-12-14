<template>
  <div class="min-h-screen flex flex-col bg-stone-50 text-slate-900 dark:bg-stone-950 dark:text-stone-100">
    <header
      class="sticky top-0 z-40 border-b border-stone-200 bg-white/90 dark:border-stone-800 dark:bg-stone-900/90 backdrop-blur"
    >
      <div
        class="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3 lg:px-8"
      >
        <NuxtLink to="/" class="flex min-w-0 items-center gap-2 sm:gap-2.5 group">
          <div
            class="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm group-hover:bg-indigo-700 transition-colors"
          >
            <UIcon name="i-lucide-graduation-cap" class="h-4.5 w-4.5 sm:h-5 sm:w-5" />
          </div>
          <div class="min-w-0">
            <div
              class="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-stone-100 sm:text-base"
            >
              互動式經濟學原理
            </div>
            <div class="hidden text-xs text-slate-500 dark:text-stone-400 sm:block">Interactive Economics</div>
          </div>
        </NuxtLink>

        <nav class="flex shrink-0 items-center gap-1.5 sm:gap-2.5 text-sm font-medium">
          <UButton
            to="/"
            variant="soft"
            color="primary"
            size="sm"
            icon="i-lucide-layout-grid"
            aria-label="章節目錄"
          >
            章節目錄
          </UButton>
          <ChapterQuickNav />
          <ColorModeToggle />
        </nav>
      </div>
    </header>

    <main class="flex-1">
      <slot />
    </main>

    <footer
      class="border-t border-stone-200 bg-white py-8 text-center text-xs text-slate-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400"
    >
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p>
          參考教材：N. Gregory Mankiw, <em>Principles of Economics</em> —
          互動式學習實驗室
        </p>
      </div>
    </footer>
  </div>
</template>
