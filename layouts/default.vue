<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import { CHAPTERS } from '~/data/chapters'

const chapterMenuItems = computed<DropdownMenuItem[][]>(() => [
  CHAPTERS.filter(ch => ch.status === 'available').map(ch => ({
    label: `Ch ${ch.number}：${ch.titleZh}`,
    icon: 'i-lucide-book-open',
    to: `/chapters/${ch.number}`
  }))
])
</script>

<template>
  <div class="min-h-screen flex flex-col bg-stone-50 text-slate-900">
    <header class="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <NuxtLink to="/" class="flex items-center gap-2.5 group">
          <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm group-hover:bg-indigo-700 transition-colors">
            <UIcon name="i-lucide-graduation-cap" class="h-5 w-5" />
          </div>
          <div>
            <div class="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
              互動式經濟學原理
            </div>
            <div class="text-xs text-slate-500">
              Interactive Mankiw Economics
            </div>
          </div>
        </NuxtLink>

        <nav class="flex items-center gap-2 sm:gap-3 text-sm font-medium">
          <UButton
            to="/"
            variant="ghost"
            color="neutral"
            size="sm"
            icon="i-lucide-layout-grid"
          >
            章節目錄
          </UButton>
          <UDropdownMenu :items="chapterMenuItems" :content="{ align: 'end' }">
            <UButton
              color="primary"
              variant="soft"
              size="sm"
              icon="i-lucide-book-open"
              trailing-icon="i-lucide-chevron-down"
            >
              快速切換章節
            </UButton>
          </UDropdownMenu>
        </nav>
      </div>
    </header>

    <main class="flex-1">
      <slot />
    </main>

    <footer class="border-t border-stone-200 bg-white py-8 text-center text-xs text-slate-500">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p>參考教材：N. Gregory Mankiw, <em>Principles of Economics</em> — 互動式學習實驗室</p>
        <p class="mt-1 text-slate-400">
          Built with Nuxt 3 + Nuxt UI + Tailwind CSS · 學習進度目前儲存於本機瀏覽器 (localStorage)，未來可無縫擴充後端資料庫。
        </p>
      </div>
    </footer>
  </div>
</template>
