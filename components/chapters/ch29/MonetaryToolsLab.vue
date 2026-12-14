<script setup lang="ts">
import { ref, computed } from 'vue'
import { MONETARY_TOOLS } from '~/utils/ch29Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const policyDirection = ref<'expand' | 'contract'>('expand')
const selectedToolId = ref(MONETARY_TOOLS[0].id)

const selectedTool = computed(() =>
  MONETARY_TOOLS.find(t => t.id === selectedToolId.value) ?? MONETARY_TOOLS[0]
)

const reserveTools = computed(() => MONETARY_TOOLS.filter(t => t.group === 'reserves'))
const ratioTools = computed(() => MONETARY_TOOLS.filter(t => t.group === 'ratio'))

function setDirection(dir: 'expand' | 'contract') {
  policyDirection.value = dir
  emit('complete')
}

function selectTool(id: string) {
  selectedToolId.value = id
  emit('complete')
}

function reset() {
  policyDirection.value = 'expand'
  selectedToolId.value = MONETARY_TOOLS[0].id
}
</script>

<template>
  <section
    id="sec-monetary-tools"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">政策工具 · 間接調控</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Tools of Monetary Control</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          中央銀行四大貨幣政策工具箱
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="reset"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-4 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 兩組調控水庫流量的槓桿
      </div>
      在部分準備銀行制度下，貨幣有一大半是商業銀行透過放貸創造出來的，因此央行對貨幣供給的控制是<strong>間接的</strong>。央行手上有四大政策工具，可分成兩大類：<strong>第一類改變「準備金數量」</strong>（決定水庫裡有多少原始水）；<strong>第二類改變「準備率與貨幣乘數」</strong>（決定每滴水能循環放大幾倍）。
    </div>

    <!-- Direction switch -->
    <div class="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5">
      <div class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200">選擇貨幣政策方向：</div>
      <div class="flex flex-wrap gap-2">
        <UButton
          size="xs"
          icon="i-lucide-arrow-up-right"
          :color="policyDirection === 'expand' ? 'success' : 'neutral'"
          :variant="policyDirection === 'expand' ? 'solid' : 'soft'"
          @click="setDirection('expand')"
        >
          擴張貨幣供給（寬鬆）
        </UButton>
        <UButton
          size="xs"
          icon="i-lucide-arrow-down-right"
          :color="policyDirection === 'contract' ? 'error' : 'neutral'"
          :variant="policyDirection === 'contract' ? 'solid' : 'soft'"
          @click="setDirection('contract')"
        >
          緊縮貨幣供給（回收）
        </UButton>
      </div>
    </div>

    <div class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <!-- Tool groups -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div>
          <div class="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 mb-2">
            A. 影響準備金數量的工具
          </div>
          <div class="space-y-2">
            <button
              v-for="tool in reserveTools"
              :key="tool.id"
              type="button"
              class="w-full text-left rounded-xl border p-3 transition-all cursor-pointer"
              :class="selectedToolId === tool.id
                ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 ring-1 ring-indigo-500'
                : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-indigo-300 dark:hover:border-indigo-700'"
              @click="selectTool(tool.id)"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="font-bold text-sm text-stone-900 dark:text-stone-100">{{ tool.nameZh }}</span>
                <UBadge color="primary" variant="subtle" size="xs">{{ tool.group === 'reserves' ? '準備金' : '準備率' }}</UBadge>
              </div>
              <div class="text-xs text-stone-500 dark:text-stone-400 mt-0.5">{{ tool.nameEn }}</div>
            </button>
          </div>
        </div>

        <div>
          <div class="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 mb-2">
            B. 影響準備率與貨幣乘數的工具
          </div>
          <div class="space-y-2">
            <button
              v-for="tool in ratioTools"
              :key="tool.id"
              type="button"
              class="w-full text-left rounded-xl border p-3 transition-all cursor-pointer"
              :class="selectedToolId === tool.id
                ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/35 ring-1 ring-amber-500'
                : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-amber-300 dark:hover:border-amber-700'"
              @click="selectTool(tool.id)"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="font-bold text-sm text-stone-900 dark:text-stone-100">{{ tool.nameZh }}</span>
                <UBadge color="secondary" variant="subtle" size="xs">乘數</UBadge>
              </div>
              <div class="text-xs text-stone-500 dark:text-stone-400 mt-0.5">{{ tool.nameEn }}</div>
            </button>
          </div>
        </div>
      </div>

      <!-- Detail transmission chain -->
      <div class="lg:col-span-7 min-w-0 space-y-4">
        <div
          class="rounded-xl border p-4 sm:p-5"
          :class="policyDirection === 'expand'
            ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30'
            : 'border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30'"
        >
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 class="font-bold text-base text-stone-900 dark:text-stone-100">
                {{ selectedTool.nameZh }}（{{ selectedTool.nameEn }}）
              </h3>
              <div class="text-xs text-stone-500 dark:text-stone-400 mt-0.5">使用頻率：{{ selectedTool.frequency }}</div>
            </div>
            <UBadge
              :color="policyDirection === 'expand' ? 'success' : 'error'"
              variant="solid"
              size="sm"
            >
              {{ policyDirection === 'expand' ? '擴張操作' : '緊縮操作' }}
            </UBadge>
          </div>

          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3.5 mb-3">
            <div class="text-xs font-bold text-stone-500 dark:text-stone-400 mb-1">央行行動</div>
            <div class="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
              {{ policyDirection === 'expand' ? selectedTool.expansionAction : selectedTool.contractionAction }}
            </div>
          </div>

          <div class="space-y-2">
            <div
              v-for="(step, idx) in (policyDirection === 'expand' ? selectedTool.expansionChain : selectedTool.contractionChain)"
              :key="idx"
              class="flex items-start gap-2.5 rounded-lg bg-white/90 dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 px-3 py-2 text-xs sm:text-sm text-stone-800 dark:text-stone-200"
            >
              <span
                class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white mt-0.5"
                :class="policyDirection === 'expand' ? 'bg-emerald-600' : 'bg-rose-600'"
              >
                {{ idx + 1 }}
              </span>
              <span>{{ step }}</span>
            </div>
          </div>

          <p class="mt-3 text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
            <strong>重點備註：</strong>{{ selectedTool.note }}
          </p>
        </div>

        <UAlert
          color="neutral"
          variant="subtle"
          icon="i-lucide-landmark"
          title="危機後的「退場策略」挑戰"
          description="2008–2009 年救市後，銀行在央行帳上累積了龐大超額準備。當景氣回溫時，央行必須防止銀行突然把這些錢大量貸放引發通膨，主要靠「調升準備金利率」（墊高短期利率地板）搭配「逆回購協議／定期存款／賣出長債」收回過剩流動性。"
        />
      </div>
    </div>
  </section>
</template>
