<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  VARIABLE_CLASSIFICATION_ITEMS,
  calcMonetaryNeutrality
} from '~/utils/ch30Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const moneyMultiplier = ref(1.0)
const answers = ref<Record<string, 'nominal' | 'real'>>({})

const neutrality = computed(() => calcMonetaryNeutrality(moneyMultiplier.value))

const correctCount = computed(() =>
  VARIABLE_CLASSIFICATION_ITEMS.filter(item => answers.value[item.id] === item.type).length
)

const answeredCount = computed(() => Object.keys(answers.value).length)

function classify(id: string, choice: 'nominal' | 'real') {
  answers.value = { ...answers.value, [id]: choice }
  emit('complete')
}

function reset() {
  moneyMultiplier.value = 1.0
  answers.value = {}
}
</script>

<template>
  <section
    id="sec-classical-dichotomy"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="secondary" variant="subtle" size="sm">核心概念 · 貨幣中立性</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Classical Dichotomy & Monetary Neutrality</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          古典二分法與「縮短碼尺」的貨幣中立性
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

    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 如果政府把「1 碼」從 36 英吋改成 18 英吋
      </div>
      18 世紀經濟學家大衛・休謨（David Hume）提出一個深刻洞見：經濟世界可以分成兩類變數——以貨幣金額衡量的<strong>名目變數（Nominal Variables）</strong>，以及以實體數量或交換比例衡量的<strong>實質變數（Real Variables）</strong>，這就是<strong>古典二分法（Classical Dichotomy）</strong>。貨幣就像衡量長度的尺：如果政府把 1 碼縮短一半，所有路標上的數字（名目距離）都會瞬間翻倍，但兩座城市之間的實際距離（實質變數）絲毫未變！
    </div>

    <!-- Monetary Neutrality Multiplier Sandbox -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 class="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
            長期貨幣中立性模擬器
          </h3>
          <p class="text-xs text-stone-600 dark:text-stone-400">
            調整央行貨幣供給倍數，觀察「名目變數」與「實質變數」截然不同的反應。
          </p>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <UButton size="xs" variant="soft" color="neutral" @click="moneyMultiplier = 0.5; emit('complete')">
            減半 (0.5×)
          </UButton>
          <UButton size="xs" variant="soft" color="neutral" @click="moneyMultiplier = 1; emit('complete')">
            基準 (1.0×)
          </UButton>
          <UButton size="xs" variant="soft" color="primary" @click="moneyMultiplier = 2; emit('complete')">
            翻倍 (2.0×)
          </UButton>
          <UButton size="xs" variant="soft" color="error" @click="moneyMultiplier = 3; emit('complete')">
            三倍 (3.0×)
          </UButton>
        </div>
      </div>

      <div class="space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <span class="font-medium text-stone-700 dark:text-stone-300">貨幣供給倍數（Money Supply Multiplier）</span>
          <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ moneyMultiplier.toFixed(1) }}×</span>
        </div>
        <USlider
          v-model="moneyMultiplier"
          :min="0.5"
          :max="3"
          :step="0.5"
          color="primary"
          @update:model-value="emit('complete')"
        />
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- Nominal Column -->
        <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-white dark:bg-stone-900 p-4">
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="text-xs sm:text-sm font-bold text-rose-800 dark:text-rose-300">名目變數（隨貨幣等比例縮放）</span>
            <UBadge color="error" variant="soft" size="xs">受貨幣影響</UBadge>
          </div>
          <div class="grid grid-cols-2 gap-2.5 text-xs sm:text-sm">
            <div class="rounded-lg bg-rose-50/70 dark:bg-rose-950/35 p-2.5">
              <div class="text-xs text-stone-500 dark:text-stone-400">玉米價格</div>
              <div class="font-bold text-rose-900 dark:text-rose-200 mt-0.5">${{ neutrality.cornPriceUsd.toFixed(2) }}</div>
            </div>
            <div class="rounded-lg bg-rose-50/70 dark:bg-rose-950/35 p-2.5">
              <div class="text-xs text-stone-500 dark:text-stone-400">小麥價格</div>
              <div class="font-bold text-rose-900 dark:text-rose-200 mt-0.5">${{ neutrality.wheatPriceUsd.toFixed(2) }}</div>
            </div>
            <div class="rounded-lg bg-rose-50/70 dark:bg-rose-950/35 p-2.5">
              <div class="text-xs text-stone-500 dark:text-stone-400">名目時薪</div>
              <div class="font-bold text-rose-900 dark:text-rose-200 mt-0.5">${{ neutrality.nominalWageUsd.toFixed(2) }}</div>
            </div>
            <div class="rounded-lg bg-rose-50/70 dark:bg-rose-950/35 p-2.5">
              <div class="text-xs text-stone-500 dark:text-stone-400">名目 GDP</div>
              <div class="font-bold text-rose-900 dark:text-rose-200 mt-0.5">${{ neutrality.nominalGdpUsd.toLocaleString() }}</div>
            </div>
          </div>
        </div>

        <!-- Real Column -->
        <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-white dark:bg-stone-900 p-4">
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300">實質變數（長期完全不受影響）</span>
            <UBadge color="success" variant="soft" size="xs">貨幣中立</UBadge>
          </div>
          <div class="grid grid-cols-2 gap-2.5 text-xs sm:text-sm">
            <div class="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/35 p-2.5">
              <div class="text-xs text-stone-500 dark:text-stone-400">相對價格（玉米/小麥）</div>
              <div class="font-bold text-emerald-900 dark:text-emerald-200 mt-0.5">{{ neutrality.relativeCornToWheat.toFixed(1) }} 蒲式耳小麥</div>
            </div>
            <div class="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/35 p-2.5">
              <div class="text-xs text-stone-500 dark:text-stone-400">實質時薪（可買玉米）</div>
              <div class="font-bold text-emerald-900 dark:text-emerald-200 mt-0.5">{{ neutrality.realWageInCorn.toFixed(1) }} 蒲式耳</div>
            </div>
            <div class="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/35 p-2.5">
              <div class="text-xs text-stone-500 dark:text-stone-400">實質產出（實質 GDP）</div>
              <div class="font-bold text-emerald-900 dark:text-emerald-200 mt-0.5">{{ neutrality.realGdpUnits.toLocaleString() }} 單位</div>
            </div>
            <div class="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/35 p-2.5">
              <div class="text-xs text-stone-500 dark:text-stone-400">實質利率</div>
              <div class="font-bold text-emerald-900 dark:text-emerald-200 mt-0.5">{{ neutrality.realInterestRatePct.toFixed(1) }}%</div>
            </div>
          </div>
        </div>
      </div>

      <UAlert
        color="neutral"
        variant="subtle"
        icon="i-lucide-clock"
        title="短期 vs. 長期的關鍵提醒"
        description="就像突然縮短碼尺在最初幾個月會讓人算錯尺寸一樣，多數經濟學家認為在「1–2 年的短期」內，貨幣變動確實會影響實體產出與就業；但拉長到「數年至十年以上的長期」，貨幣中立性就是相當精準的寫照。"
      />
    </div>

    <!-- Interactive Classification Challenge -->
    <div class="mt-6 pt-5 border-t border-stone-200 dark:border-stone-800">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h3 class="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
            互動分類挑戰：它是名目變數還是實質變數？
          </h3>
          <p class="text-xs text-stone-600 dark:text-stone-400">
            特別留意「相對價格」與「實質利率」——當兩個美元價格相除時，貨幣單位就消掉了！
          </p>
        </div>
        <UBadge color="primary" variant="soft" size="sm">
          已答對：{{ correctCount }} / {{ VARIABLE_CLASSIFICATION_ITEMS.length }}
          <span v-if="answeredCount > 0" class="ml-1 opacity-75">（已作答 {{ answeredCount }}）</span>
        </UBadge>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          v-for="item in VARIABLE_CLASSIFICATION_ITEMS"
          :key="item.id"
          class="rounded-xl border p-3.5 transition-colors"
          :class="!answers[item.id]
            ? 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40'
            : answers[item.id] === item.type
              ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/30'
              : 'border-rose-300 dark:border-rose-700 bg-rose-50/50 dark:bg-rose-950/30'"
        >
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="text-sm font-bold text-stone-900 dark:text-stone-100">{{ item.labelZh }}</div>
              <div class="text-xs text-stone-500 dark:text-stone-400">{{ item.labelEn }} · {{ item.example }}</div>
            </div>
            <div class="flex gap-1.5 shrink-0">
              <UButton
                size="xs"
                :color="answers[item.id] === 'nominal' ? (item.type === 'nominal' ? 'success' : 'error') : 'neutral'"
                :variant="answers[item.id] === 'nominal' ? 'solid' : 'outline'"
                @click="classify(item.id, 'nominal')"
              >
                名目
              </UButton>
              <UButton
                size="xs"
                :color="answers[item.id] === 'real' ? (item.type === 'real' ? 'success' : 'error') : 'neutral'"
                :variant="answers[item.id] === 'real' ? 'solid' : 'outline'"
                @click="classify(item.id, 'real')"
              >
                實質
              </UButton>
            </div>
          </div>
          <p v-if="answers[item.id]" class="text-xs text-stone-700 dark:text-stone-300 mt-2 pt-2 border-t border-stone-200/70 dark:border-stone-800/70">
            <span class="font-bold" :class="answers[item.id] === item.type ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'">
              {{ answers[item.id] === item.type ? '正確！' : '再想一下：' }}
            </span>
            {{ item.explanation }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
