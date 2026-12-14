<script setup lang="ts">
import { BookOpen, Car, CheckCircle2, Coffee, Globe2, Shirt, Tv } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

interface DailyItem {
  id: string
  time: string
  item: string
  origin: string
  detail: string
  icon: any
}

const dailyItems: DailyItem[] = [
  {
    id: 'breakfast',
    time: '07:30',
    item: '柳橙汁與咖啡',
    origin: '美國佛羅里達 & 巴西',
    detail: '你早上倒了一杯來自佛羅里達的柳橙汁，搭配巴西咖啡豆煮成的咖啡。',
    icon: Coffee
  },
  {
    id: 'news',
    time: '07:45',
    item: '晨間新聞與電視',
    origin: '美國紐約 & 中國',
    detail: '你用中國製造的電視機，收看從紐約播送的新聞節目。',
    icon: Tv
  },
  {
    id: 'clothes',
    time: '08:00',
    item: '今日穿搭',
    origin: '喬治亞州 & 泰國',
    detail: '衣服的棉花種植於喬治亞州，並在泰國的工廠縫製而成。',
    icon: Shirt
  },
  {
    id: 'commute',
    time: '08:20',
    item: '開車上學',
    origin: '全球超過十個國家',
    detail: '你開的車是由來自世界十幾個國家製造的零件組裝而成。',
    icon: Car
  },
  {
    id: 'textbook',
    time: '09:00',
    item: '閱讀書籍',
    origin: '跨區域出版與造紙供應鏈',
    detail: '一本書的誕生仰賴多地分工：由某地的作者撰寫、另一地的出版社排版發行，並印在遠方林區樹木製成的紙張上。',
    icon: BookOpen
  }
]

const inspectedIds = ref<string[]>(['breakfast'])
const selectedId = ref<string>('breakfast')

const selectedItem = computed(() => dailyItems.find((d) => d.id === selectedId.value) ?? dailyItems[0])

function selectItem(id: string) {
  selectedId.value = id
  if (!inspectedIds.value.includes(id)) {
    inspectedIds.value.push(id)
  }
  if (inspectedIds.value.length === dailyItems.length) {
    emit('complete')
  }
}
</script>

<template>
  <section id="sec-intro" class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
        <Globe2 class="h-4 w-4" />
        <span>導論 · Economic Interdependence</span>
      </div>
      <span class="text-xs text-slate-500 dark:text-stone-400">
        已探索 {{ inspectedIds.length }} / {{ dailyItems.length }} 項日常物品
      </span>
    </div>

    <h2 class="mt-2 text-2xl font-bold text-slate-900 dark:text-stone-100">
      你的一天，仰賴多少素未謀面的人？
    </h2>
    <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
      每天早上醒來，我們就已經置身於高度<strong>相互依存（Interdependence）</strong>的全球經濟中。點擊下方你一天的行程，看看這些商品與服務來自哪裡：
    </p>

    <div class="mt-6 grid gap-3 sm:grid-cols-5">
      <button
        v-for="entry in dailyItems"
        :key="entry.id"
        type="button"
        class="flex flex-col items-start rounded-xl border p-3.5 text-left transition-all"
        :class="
          selectedId === entry.id
            ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 ring-2 ring-indigo-200 dark:ring-indigo-800'
            : 'border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
        "
        @click="selectItem(entry.id)"
      >
        <div class="flex w-full items-center justify-between">
          <span class="text-xs font-mono font-semibold text-slate-400 dark:text-stone-500">{{ entry.time }}</span>
          <CheckCircle2
            v-if="inspectedIds.includes(entry.id)"
            class="h-4 w-4 text-emerald-500"
          />
        </div>
        <component :is="entry.icon" class="mt-2 h-5 w-5 text-indigo-600 dark:text-indigo-400" />
        <div class="mt-2 text-sm font-bold text-slate-900 dark:text-stone-100">{{ entry.item }}</div>
        <div class="mt-0.5 text-xs text-slate-500 dark:text-stone-400">{{ entry.origin }}</div>
      </button>
    </div>

    <div class="mt-5 rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/35 p-4">
      <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300">
        {{ selectedItem.time }} · {{ selectedItem.item }}（{{ selectedItem.origin }}）
      </div>
      <p class="mt-1 text-sm text-slate-700 dark:text-stone-300">
        {{ selectedItem.detail }}
      </p>
    </div>

    <div class="mt-5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 p-4 text-sm text-amber-950 dark:text-amber-100 leading-relaxed">
      <strong>核心問題：</strong>這些素未謀面的人既不是出於無私的慷慨，也不是受政府機關強制指派才為你生產這些商品——他們之所以願意為你種咖啡、縫衣服、組裝汽車，是因為<strong>透過交換與貿易，雙方都能得到回報</strong>。為什麼「分工並與他人交易」會比「什麼都自己做」更好？本章將用一個簡單卻顛覆直覺的小故事，帶你親眼見證：<strong>貿易能使每個人變得更好（Trade can make everyone better off）</strong>。
    </div>
  </section>
</template>
