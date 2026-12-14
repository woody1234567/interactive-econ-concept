<script setup lang="ts">
import { computed, ref } from 'vue'
import { calcDurationParadox, formatPct } from '~/utils/ch28Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const longTermCount = ref(3)
const shortTermPerWeek = ref(1)

const result = computed(() =>
  calcDurationParadox({
    longTermCount: longTermCount.value,
    shortTermPerWeek: shortTermPerWeek.value,
    weeks: 52
  })
)

const displayWeeks = 12 // Show first 12 weeks in visual timeline grid for clarity

const resetDefaults = () => {
  longTermCount.value = 3
  shortTermPerWeek.value = 1
}
</script>

<template>
  <section
    id="sec-duration-paradox"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="secondary" variant="subtle" size="sm">
            經典悖論 · 短期與長期失業
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          失業期間的悖論模擬器
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="resetDefaults"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 每週一走進就業服務站
      </div>
      假設你一整年每週一都去鎮上的就業服務站做紀錄，每次現場都剛好有 <strong>4 位</strong>失業者：其中 <strong>3 位</strong>是每週報到的熟面孔（失業一整年），另 <strong>1 位</strong>則每週都換成不同的人（只失業一週就找到新工作）。這樣看來，失業到底是「多數很快結束」，還是「大多拖很久」？
    </div>

    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-stone-300 mb-1.5">
              <span>長期失業者（全年在站內）</span>
              <span class="font-bold text-rose-700 dark:text-rose-300">{{ longTermCount }} 人</span>
            </div>
            <USlider
              v-model="longTermCount"
              :min="0"
              :max="8"
              :step="1"
              color="error"
              @update:model-value="emit('complete')"
            />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-stone-300 mb-1.5">
              <span>每週輪替短期失業者（僅 1 週）</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ shortTermPerWeek }} 人／週</span>
            </div>
            <USlider
              v-model="shortTermPerWeek"
              :min="0"
              :max="5"
              :step="1"
              color="success"
              @update:model-value="emit('complete')"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-3">
            <div class="text-xs text-emerald-700 dark:text-emerald-300">全年合計遇到</div>
            <div class="text-xl font-bold text-emerald-900 dark:text-emerald-200 mt-0.5">{{ result.totalDistinctPeople }} 人</div>
            <div class="text-[11px] text-emerald-700/80 dark:text-emerald-300/80 mt-0.5">
              短期 {{ result.totalShortTermPeople }} 人 ＋ 長期 {{ result.longTermCount }} 人
            </div>
          </div>
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-3">
            <div class="text-xs text-rose-700 dark:text-rose-300">每週現場看到</div>
            <div class="text-xl font-bold text-rose-900 dark:text-rose-200 mt-0.5">{{ result.observedWeeklyTotal }} 人</div>
            <div class="text-[11px] text-rose-700/80 dark:text-rose-300/80 mt-0.5">
              短期 {{ result.shortTermPerWeek }} 人 ＋ 長期 {{ result.longTermCount }} 人
            </div>
          </div>
        </div>

        <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 space-y-2">
          <div class="flex items-center justify-between text-xs sm:text-sm">
            <span class="text-slate-700 dark:text-stone-300 font-medium">短期失業「次數」占比</span>
            <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ formatPct(result.shortSpellSharePct) }}</span>
          </div>
          <UProgress :model-value="result.shortSpellSharePct" color="success" size="sm" />
          <div class="flex items-center justify-between text-xs sm:text-sm pt-2">
            <span class="text-slate-700 dark:text-stone-300 font-medium">當下「觀察到」的長期占比</span>
            <span class="font-bold text-rose-700 dark:text-rose-300">{{ formatPct(result.longTermObservedSharePct) }}</span>
          </div>
          <UProgress :model-value="result.longTermObservedSharePct" color="error" size="sm" />
        </div>
      </div>

      <!-- 12-week visual grid -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200">前 12 週就業服務站觀察紀錄（縮影）</h3>
          <div class="flex items-center gap-3 text-[11px] text-slate-600 dark:text-stone-400">
            <span class="flex items-center gap-1"><span class="inline-block h-2.5 w-2.5 rounded bg-rose-500" />同一批長期失業者</span>
            <span class="flex items-center gap-1"><span class="inline-block h-2.5 w-2.5 rounded bg-emerald-500" />每週換人的短期失業者</span>
          </div>
        </div>

        <div class="w-full overflow-x-auto">
          <div class="grid gap-1.5 min-w-[320px]" :style="{ gridTemplateColumns: `repeat(${displayWeeks}, minmax(0, 1fr))` }">
            <div v-for="w in displayWeeks" :key="w" class="flex flex-col items-center gap-1">
              <div class="text-[10px] font-medium text-slate-500 dark:text-stone-400">W{{ w }}</div>
              <div class="flex flex-col gap-1 w-full items-center">
                <div
                  v-for="l in longTermCount"
                  :key="`l-${w}-${l}`"
                  class="h-4 w-full max-w-[26px] rounded bg-rose-500/85 border border-rose-600"
                  title="長期失業者（全年重複出現）"
                />
                <div
                  v-for="s in shortTermPerWeek"
                  :key="`s-${w}-${s}`"
                  class="h-4 w-full max-w-[26px] rounded bg-emerald-500/85 border border-emerald-600"
                  title="短期失業者（僅出現 1 週）"
                />
                <div v-if="result.observedWeeklyTotal === 0" class="text-[10px] text-slate-400 dark:text-stone-500">—</div>
              </div>
            </div>
          </div>
        </div>

        <UAlert
          class="mt-4"
          color="primary"
          variant="soft"
          icon="i-lucide-lightbulb"
          title="政策啟示：兩句話同時為真"
          description="「大多數失業次數是短期的，但任何時間點觀察到的失業人口，多數來自長期失業者。」因此，政府在設計協助方案時，必須特別關注少數長期失業的族群。"
        />
      </div>
    </div>
  </section>
</template>
