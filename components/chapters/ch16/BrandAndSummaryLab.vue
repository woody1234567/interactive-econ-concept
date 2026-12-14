<script setup lang="ts">
import {
  MARKET_COMPARISON_ROWS,
  type ComparisonGroup
} from '~/utils/ch16Economy'

const emit = defineEmits<{ (e: 'complete'): void }>()

const dinnerChoice = ref<'chain' | 'local' | null>(null)
const activeGroupFilter = ref<'all' | ComparisonGroup>('all')

const filteredRows = computed(() => {
  if (activeGroupFilter.value === 'all') return MARKET_COMPARISON_ROWS
  return MARKET_COMPARISON_ROWS.filter((r) => r.group === activeGroupFilter.value)
})

function chooseDinner(choice: 'chain' | 'local') {
  dinnerChoice.value = choice
  emit('complete')
}

function setFilter(filter: 'all' | ComparisonGroup) {
  activeGroupFilter.value = filter
  emit('complete')
}

const groupMeta: Record<
  ComparisonGroup,
  { label: string; badgeColor: 'neutral' | 'error' | 'success' }
> = {
  'all-shared': { label: '三者共同特徵', badgeColor: 'neutral' },
  'like-monopoly': { label: '像獨占之處', badgeColor: 'error' },
  'like-competition': { label: '像完全競爭之處', badgeColor: 'success' }
}
</script>

<template>
  <section
    id="sec-brand-summary"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="secondary" variant="subtle" size="sm">品牌經濟學 · 全章總結</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">三種市場結構對照</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          品牌名稱（Brand Names）的功過，與三種市場結構總比較
        </h2>
      </div>
    </div>

    <!-- Self-Contained Background Story -->
    <div
      class="rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300"
    >
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 陌生小鎮的午餐抉擇
      </div>
      想像你獨自開車長途旅行，中午在一座從沒來過的小鎮停下來找午餐。路邊剛好並排著兩家店：左邊是招牌熟悉的全國連鎖速食店，右邊是一間沒聽過的在地家庭餐館。在地小館也許手藝更好、價格更實惠，但你完全無從得知；連鎖速食店雖然貴一點，但你在全國任何城市都知道它吃起來是什麼味道。你會推開哪一扇門？
    </div>

    <!-- Interactive Brand Dilemma Card -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div class="lg:col-span-6 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3">
        <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">做出你的旅行午餐選擇</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            class="text-left rounded-xl border p-3.5 transition-all cursor-pointer"
            :class="
              dinnerChoice === 'chain'
                ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 ring-2 ring-indigo-200 dark:ring-indigo-800'
                : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-indigo-300 dark:hover:border-indigo-700'
            "
            @click="chooseDinner('chain')"
          >
            <div class="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-stone-100">
              <UIcon name="i-lucide-store" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              全國連鎖品牌速食店
            </div>
            <p class="text-xs text-slate-600 dark:text-stone-400 mt-1.5 leading-relaxed">
              品質標準化、全國口味一致，但價格略高於無名小店。
            </p>
          </button>

          <button
            type="button"
            class="text-left rounded-xl border p-3.5 transition-all cursor-pointer"
            :class="
              dinnerChoice === 'local'
                ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/35 ring-2 ring-amber-200 dark:ring-amber-800'
                : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-amber-300 dark:hover:border-amber-700'
            "
            @click="chooseDinner('local')"
          >
            <div class="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-stone-100">
              <UIcon name="i-lucide-utensils" class="w-4 h-4 text-amber-600 dark:text-amber-400" />
              陌生在地無名小館
            </div>
            <p class="text-xs text-slate-600 dark:text-stone-400 mt-1.5 leading-relaxed">
              可能是平價美食驚喜，也可能衛生或口味不如預期。
            </p>
          </button>
        </div>

        <UAlert
          v-if="dinnerChoice"
          :color="dinnerChoice === 'chain' ? 'primary' : 'warning'"
          variant="subtle"
          :title="
            dinnerChoice === 'chain'
              ? '這正是品牌辯護派所強調的「理性信任」'
              : '你願意承擔資訊不確定性，換取潛在的高性價比'
          "
          :description="
            dinnerChoice === 'chain'
              ? '對跨城市旅客而言，連鎖品牌提供了事前難以驗證的品質資訊；而且一旦某間分店爆發食安危機，損失的不只單店，而是全國數千家門市多年累積的品牌商譽，因此總部有極強的財務誘因嚴格把關品質！'
              : '若這家小館真的美味又便宜，你當然賺到了！但經濟學家指出，一旦發生食物中毒，無名小店頂多關門收攤，損失遠小於全國連鎖品牌；因此對風險趨避的陌生旅客來說，願意多付一點錢買品牌保障完全合理。'
          "
        />
      </div>

      <!-- Brand Names Pro vs Con -->
      <div class="lg:col-span-6 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-4 space-y-2">
          <div class="text-xs font-bold text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
            <UIcon name="i-lucide-thumbs-down" class="w-4 h-4" />
            品牌批判派觀點
          </div>
          <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
            以藥局架上的知名品牌阿斯匹靈與學名藥、或知名可樂與自有品牌可樂為例，兩者成分幾乎無異，卻賣出明顯價差。
          </p>
          <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
            早期獨占性競爭理論先驅 Edward Chamberlin 甚至主張，品牌誘發消費者的非理性溢價，政府不該保護排他性商標。
          </p>
        </div>

        <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 space-y-2">
          <div class="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
            <UIcon name="i-lucide-thumbs-up" class="w-4 h-4" />
            品牌辯護派兩大論點
          </div>
          <ul class="text-xs text-slate-700 dark:text-stone-300 space-y-1.5 list-disc pl-4 leading-relaxed">
            <li>
              <strong>品質資訊功能</strong>：當購買前難以判斷品質時，品牌成為可靠的品質捷徑。
            </li>
            <li>
              <strong>聲譽維持誘因</strong>：品牌背後押注了龐大商譽資產，迫使廠商長期維持穩定品質，不敢砸了自己招牌。
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Three-Way Market Structure Comparison Table -->
    <div class="space-y-3">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
            全章核心總覽：獨占性競爭為何是「獨占」與「完全競爭」的混合體？
          </h3>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
            點擊下方篩選條件，拆解獨占性競爭分別繼承了哪一邊的基因。
          </p>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <UButton
            size="xs"
            :color="activeGroupFilter === 'all' ? 'primary' : 'neutral'"
            :variant="activeGroupFilter === 'all' ? 'solid' : 'outline'"
            @click="setFilter('all')"
          >
            全部顯示 (9)
          </UButton>
          <UButton
            size="xs"
            :color="activeGroupFilter === 'all-shared' ? 'primary' : 'neutral'"
            :variant="activeGroupFilter === 'all-shared' ? 'solid' : 'outline'"
            @click="setFilter('all-shared')"
          >
            三者皆同
          </UButton>
          <UButton
            size="xs"
            :color="activeGroupFilter === 'like-monopoly' ? 'error' : 'neutral'"
            :variant="activeGroupFilter === 'like-monopoly' ? 'solid' : 'outline'"
            @click="setFilter('like-monopoly')"
          >
            像獨占之處
          </UButton>
          <UButton
            size="xs"
            :color="activeGroupFilter === 'like-competition' ? 'success' : 'neutral'"
            :variant="activeGroupFilter === 'like-competition' ? 'solid' : 'outline'"
            @click="setFilter('like-competition')"
          >
            像完全競爭之處
          </UButton>
        </div>
      </div>

      <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
        <table class="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr class="bg-stone-100/80 dark:bg-stone-800/80 text-slate-700 dark:text-stone-300 border-b border-stone-200 dark:border-stone-800">
              <th class="py-2.5 px-3 font-bold">比較項目</th>
              <th class="py-2.5 px-3 font-bold text-emerald-800 dark:text-emerald-300">完全競爭</th>
              <th class="py-2.5 px-3 font-bold text-indigo-800 dark:text-indigo-300 bg-indigo-50/70 dark:bg-indigo-950/40">獨占性競爭</th>
              <th class="py-2.5 px-3 font-bold text-rose-800 dark:text-rose-300">獨占</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-200 dark:divide-stone-800 bg-white dark:bg-stone-900">
            <tr
              v-for="row in filteredRows"
              :key="row.id"
              class="hover:bg-stone-50/60 dark:hover:bg-stone-800/60 transition-colors"
            >
              <td class="py-2.5 px-3 font-medium text-slate-800 dark:text-stone-200">
                <div class="flex flex-wrap items-center gap-1.5">
                  <UBadge :color="groupMeta[row.group].badgeColor" variant="soft" size="xs">
                    {{ groupMeta[row.group].label }}
                  </UBadge>
                  <span>{{ row.featureZh }}</span>
                </div>
              </td>
              <td class="py-2.5 px-3 text-slate-700 dark:text-stone-300">{{ row.perfectCompetition }}</td>
              <td class="py-2.5 px-3 font-semibold text-indigo-900 dark:text-indigo-200 bg-indigo-50/40 dark:bg-indigo-950/30">
                {{ row.monopolisticCompetition }}
              </td>
              <td class="py-2.5 px-3 text-slate-700 dark:text-stone-300">{{ row.monopoly }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
