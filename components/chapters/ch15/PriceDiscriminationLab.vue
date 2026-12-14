<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  evaluateReadalotParable,
  formatCh15Currency,
  type ReadalotStrategy
} from '~/utils/ch15Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const hasInteracted = ref(false)
const markDone = () => {
  if (!hasInteracted.value) {
    hasInteracted.value = true
    emit('complete')
  }
}

// Part 1: Readalot Publishing Parable
const strategy = ref<ReadalotStrategy>('discriminate')
const readalot = computed(() => evaluateReadalotParable(strategy.value))

const strategyButtons: Array<{ key: ReadalotStrategy; label: string; color: 'primary' | 'secondary' | 'success' | 'error' }> = [
  { key: 'single-high', label: '單一高價 ($30)', color: 'primary' },
  { key: 'single-low', label: '單一低價 ($5)', color: 'secondary' },
  { key: 'discriminate', label: '跨國差別定價 ($30 / $5)', color: 'success' },
  { key: 'arbitrage', label: '書商套利破功', color: 'error' }
]

const strategyInsight = computed(() => {
  if (strategy.value === 'single-high') {
    return {
      color: 'warning' as const,
      title: '單一定價 $30：放棄 40 萬一般讀者，造成 $200 萬無謂損失',
      desc: '只賣給 10 萬鐵粉雖能賺 $100 萬利潤，但另外 40 萬名願意花 $5 買零成本電子書的讀者全被拒於門外，產生龐大的社會無謂損失。'
    }
  }
  if (strategy.value === 'single-low') {
    return {
      color: 'info' as const,
      title: '單一定價 $5：所有人都買得到，但出版社少賺 $50 萬',
      desc: '50 萬讀者全部買單、無謂損失歸零，且鐵粉爽賺 $250 萬消費者剩餘；但對追求利潤最大化的出版社而言，利潤僅剩 $50 萬，不如訂 $30。'
    }
  }
  if (strategy.value === 'discriminate') {
    return {
      color: 'success' as const,
      title: '差別定價奇蹟：利潤暴增至 $300 萬，同時消滅全部無謂損失！',
      desc: '向澳洲鐵粉收 $30、美國讀者收 $5，不只讓出版社利潤翻三倍，也讓原本買不到書的 40 萬人如願讀到小說——經濟總大餅變大了（增加的福利全歸出版社利潤）。'
    }
  }
  return {
    color: 'error' as const,
    title: '套利（Arbitrage）瓦解差別定價！',
    desc: '如果澳洲書商能以 $5 大批掃貨美國版、再運回澳洲以低於 $30 轉賣，就沒人願意向出版社買 $30 原價書。因此差別定價的前提是「能隔離市場並防止套利」。'
  }
})

// Part 3: 5 Everyday Examples of Price Discrimination
const exampleTab = ref('airline')
const exampleTabs = [
  { label: '機票週六過夜', value: 'airline', icon: 'i-lucide-plane' },
  { label: '電影票分齡', value: 'movie', icon: 'i-lucide-clapperboard' },
  { label: '折價券', value: 'coupon', icon: 'i-lucide-scissors' },
  { label: '大學獎助學金', value: 'college', icon: 'i-lucide-graduation-cap' },
  { label: '大量購買折扣', value: 'bulk', icon: 'i-lucide-package' }
]

const exampleDetails: Record<string, { title: string; how: string; why: string }> = {
  airline: {
    title: '航空機票：包含「週六過夜」的來回票反而便宜得多',
    how: '航空公司不需要知道旅客身分，只靠「是否跨越週六晚上」就能自動篩選客群。',
    why: '商務客願付價格高且週五急著回家陪家人；觀光客願付價格低但樂意多留週末，航空公司藉此精準差別定價。'
  },
  movie: {
    title: '電影院：兒童與長輩享有優惠票價',
    how: '同一個放映廳座位，提供給大人或小孩的邊際成本完全一樣，但票價卻不同。',
    why: '電影院具備在地獨佔力，且兒童與銀髮族的願付價格通常低於上班族，分齡收費能同時提高上座率與總利潤。'
  },
  coupon: {
    title: '超市與品牌折價券：為何不直接全面降價 $0.50？',
    how: '透過「必須花時間剪報、領券或輸入折扣碼」這道門檻，讓顧客自我分類。',
    why: '高薪忙碌的消費者時間寶貴、懶得領券（願付高價）；預算有限的消費者願意花時間換折扣，廠商因此能只對價格敏感者降價。'
  },
  college: {
    title: '高等教育：高名目學費（Sticker Price）搭配獎助學金',
    how: '名校先訂定高昂表定學費，再依家庭所得發放大量補助（例如哈佛大學多數學生領有高額助學金）。',
    why: '富裕家庭願付能力高、支付全額學費；中低收入學生透過補助以較低淨價入學，這本質上就是以所得區隔的差別定價。'
  },
  bulk: {
    title: '量販與麵包店：單顆甜甜圈 $0.50，買一打只要 $5',
    how: '差別定價也能發生在「同一位顧客身上」：第 1 顆收較高單價，第 12 顆收較低單價。',
    why: '因為邊際效用遞減，顧客對第 12 顆的願付價格遠低於第 1 顆；大量折扣鼓勵顧客多買，擴大雙方交易量。'
  }
}

const currentExample = computed(() => exampleDetails[exampleTab.value] ?? exampleDetails.airline!)

const resetDefaults = () => {
  strategy.value = 'discriminate'
  exampleTab.value = 'airline'
}
</script>

<template>
  <section
    id="sec-price-discrimination"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1">
          定價策略 · 差別定價與市場區隔
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          4. 差別定價（Price Discrimination）：利潤與福利的驚奇翻轉
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetDefaults"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 出版社社長的難題：一本電子書該賣 $30 還是 $5？
      </div>
      假設你是出版社社長，剛付了 <strong>$200 萬</strong> 簽下暢銷作家的新電子書（多賣一份的邊際成本為 $0）。市調顯示有兩群讀者：澳洲有 <strong>10 萬名鐵粉</strong>願出 $30，美國有 <strong>40 萬名一般讀者</strong>最多只願出 $5。如果只能訂一個價格，你會怎麼選？如果能對不同市場收取不同價格——也就是<strong>差別定價（Price Discrimination）</strong>——結果又會如何？
    </div>

    <!-- Interactive 1: Readalot Publishing Parable -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="btn in strategyButtons"
          :key="btn.key"
          size="xs"
          :color="strategy === btn.key ? btn.color : 'neutral'"
          :variant="strategy === btn.key ? 'solid' : 'soft'"
          @click="strategy = btn.key; markDone()"
        >
          {{ btn.label }}
        </UButton>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
          <div class="text-xs text-slate-500 dark:text-stone-400">總銷售本數</div>
          <div class="text-lg font-bold text-slate-900 dark:text-stone-100 mt-0.5">{{ readalot.totalSold.toLocaleString() }} 本</div>
          <div class="text-xs text-slate-500 dark:text-stone-400">澳 {{ readalot.auSold.toLocaleString() }} / 美 {{ readalot.usSold.toLocaleString() }}</div>
        </div>
        <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-3">
          <div class="text-xs text-emerald-700 dark:text-emerald-300">出版社淨利潤（扣 $2M 版稅）</div>
          <div class="text-lg font-bold text-emerald-800 dark:text-emerald-300 mt-0.5">{{ formatCh15Currency(readalot.profit) }}</div>
          <div class="text-xs text-slate-500 dark:text-stone-400">總營收 {{ formatCh15Currency(readalot.totalRevenue) }}</div>
        </div>
        <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3">
          <div class="text-xs text-indigo-700 dark:text-indigo-300">消費者剩餘 CS</div>
          <div class="text-lg font-bold text-indigo-800 dark:text-indigo-300 mt-0.5">{{ formatCh15Currency(readalot.consumerSurplus) }}</div>
        </div>
        <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-3">
          <div class="text-xs text-rose-700 dark:text-rose-300">無謂損失 DWL</div>
          <div class="text-lg font-bold text-rose-700 dark:text-rose-300 mt-0.5">{{ formatCh15Currency(readalot.deadweightLoss) }}</div>
        </div>
      </div>

      <UAlert
        :color="strategyInsight.color"
        variant="subtle"
        icon="i-lucide-book-open-check"
        :title="strategyInsight.title"
        :description="strategyInsight.desc"
      />
    </div>

    <!-- Visual Comparison: Single Price vs Perfect Price Discrimination -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 min-w-0">
        <div class="text-xs font-bold text-slate-700 dark:text-stone-300 mb-1.5">
          (a) 單一定價獨佔：有消費者剩餘，但存在無謂損失（DWL）
        </div>
        <svg viewBox="0 0 280 190" class="w-full h-auto max-w-full select-none" role="img" aria-label="單一定價獨佔福利圖">
          <polygon points="36,24 36,84 126,84" fill="#6366f1" fill-opacity="0.22" />
          <rect x="36" y="84" width="90" height="54" fill="#10b981" fill-opacity="0.24" />
          <polygon points="126,84 126,138 207,138" fill="#f43f5e" fill-opacity="0.32" />

          <line x1="36" y1="18" x2="36" y2="164" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <line x1="36" y1="164" x2="262" y2="164" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <line x1="36" y1="24" x2="246" y2="164" stroke="#2563eb" stroke-width="2.2" />
          <line x1="36" y1="24" x2="141" y2="164" stroke="#dc2626" stroke-width="1.8" />
          <line x1="36" y1="138" x2="256" y2="138" stroke="#d97706" stroke-width="2" />

          <text x="50" y="68" class="fill-indigo-800 dark:fill-indigo-300 text-[10px] font-bold">CS</text>
          <text x="64" y="114" class="fill-emerald-800 dark:fill-emerald-300 text-[10px] font-bold">利潤</text>
          <text x="136" y="128" class="fill-rose-800 dark:fill-rose-300 text-[10px] font-bold">DWL</text>
          <text x="252" y="133" text-anchor="end" class="fill-amber-700 dark:fill-amber-300 text-[10px] font-bold">MC</text>
          <text x="148" y="182" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-semibold">銷售量 Q</text>
        </svg>
      </div>

      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 min-w-0">
        <div class="text-xs font-bold text-slate-700 dark:text-stone-300 mb-1.5">
          (b) 完全差別定價：DWL 歸零、總剩餘最大，但 CS 全部轉為利潤
        </div>
        <svg viewBox="0 0 280 190" class="w-full h-auto max-w-full select-none" role="img" aria-label="完全差別定價福利圖">
          <polygon points="36,24 36,138 207,138" fill="#10b981" fill-opacity="0.28" />

          <line x1="36" y1="18" x2="36" y2="164" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <line x1="36" y1="164" x2="262" y2="164" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <line x1="36" y1="24" x2="246" y2="164" stroke="#2563eb" stroke-width="2.2" />
          <line x1="36" y1="138" x2="256" y2="138" stroke="#d97706" stroke-width="2" />

          <text x="72" y="108" class="fill-emerald-800 dark:fill-emerald-300 text-[11px] font-bold">全部剩餘皆歸獨佔利潤</text>
          <text x="72" y="124" class="fill-emerald-700 dark:fill-emerald-300 text-[10px]">（CS = $0，DWL = $0）</text>
          <text x="252" y="133" text-anchor="end" class="fill-amber-700 dark:fill-amber-300 text-[10px] font-bold">MC</text>
          <text x="148" y="182" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-semibold">銷售量 Q（達社會最適）</text>
        </svg>
      </div>
    </div>

    <!-- Interactive 2: 5 Real-World Examples -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3">
      <div class="text-sm font-bold text-slate-900 dark:text-stone-100">
        生活無所不在的差別定價：廠商如何辨識你的願付價格？
      </div>
      <UTabs v-model="exampleTab" :items="exampleTabs" color="primary" @update:model-value="markDone">
        <template #content>
          <div class="pt-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-2">
            <div class="text-sm font-bold text-indigo-900 dark:text-indigo-200">{{ currentExample.title }}</div>
            <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
              <strong>運作方式：</strong>{{ currentExample.how }}
            </p>
            <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
              <strong>經濟學原理：</strong>{{ currentExample.why }}
            </p>
          </div>
        </template>
      </UTabs>
    </div>
  </section>
</template>
