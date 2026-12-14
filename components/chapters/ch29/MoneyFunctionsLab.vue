<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  US_MONEY_STOCK_DATA,
  LIQUIDITY_ITEMS,
  GOLD_FILTER_STEPS,
  calcCurrencyPerAdult
} from '~/utils/ch29Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref<string>('functions')
const tabs = [
  { label: '三大職能與種類', value: 'functions', icon: 'i-lucide-coins' },
  { label: '黃金篩選器', value: 'gold', icon: 'i-lucide-sparkles' },
  { label: '流動性光譜', value: 'liquidity', icon: 'i-lucide-layers' },
  { label: 'M1 / M2 與現金謎題', value: 'measures', icon: 'i-lucide-bar-chart-3' }
]

const selectedKind = ref<'commodity' | 'fiat'>('fiat')
const goldStepIndex = ref(0)
const selectedLiquidityId = ref(LIQUIDITY_ITEMS[0].id)

const selectedLiquidity = computed(() =>
  LIQUIDITY_ITEMS.find(item => item.id === selectedLiquidityId.value) ?? LIQUIDITY_ITEMS[0]
)

const currencyPerAdult = computed(() =>
  Math.round(calcCurrencyPerAdult(US_MONEY_STOCK_DATA.currency, 245))
)

const m1PctOfM2 = computed(() =>
  ((US_MONEY_STOCK_DATA.m1 / US_MONEY_STOCK_DATA.m2) * 100).toFixed(1)
)

const m2OnlyPctOfM2 = computed(() =>
  ((US_MONEY_STOCK_DATA.m2OnlyAssets / US_MONEY_STOCK_DATA.m2) * 100).toFixed(1)
)

function touch() {
  emit('complete')
}

function selectTab(val: string | number) {
  activeTab.value = String(val)
  touch()
}

function setGoldStep(idx: number) {
  goldStepIndex.value = idx
  touch()
}

function selectLiquidity(id: string) {
  selectedLiquidityId.value = id
  touch()
}

function reset() {
  activeTab.value = 'functions'
  selectedKind.value = 'fiat'
  goldStepIndex.value = 0
  selectedLiquidityId.value = LIQUIDITY_ITEMS[0].id
}
</script>

<template>
  <section
    id="sec-money-functions"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">核心概念 · 貨幣的本質</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Money, Functions & Liquidity</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          貨幣的本質、三大職能與流動性光譜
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

    <div class="mt-4 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 餐廳裡的幾張紙鈔
      </div>
      當你走進餐廳享用一頓豐盛的餐點，結帳時只交給老闆幾張印有人像與圖案的紙鈔，老闆卻非常開心地收下了。這些紙本身不能吃也不能保暖，為什麼他願意接受？因為在沒有貨幣的<strong>以物易物（Barter）</strong>世界裡，你必須剛好擁有老闆想要的東西（例如幫他洗碗或割草），也就是罕見的<strong>雙重需求巧合（Double Coincidence of Wants）</strong>。貨幣讓「間接交易」成為可能：老闆拿你的錢付給廚師、廚師付托兒費、老師請你割草，每個人都能專注做自己最擅長的事。
    </div>

    <div class="mt-5">
      <UTabs
        :model-value="activeTab"
        :items="tabs"
        color="primary"
        variant="pill"
        @update:model-value="selectTab"
      />
    </div>

    <!-- Tab 1: Functions & Kinds -->
    <div v-if="activeTab === 'functions'" class="mt-5 space-y-5">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
        <div class="rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 min-w-0">
          <div class="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-bold text-sm mb-2">
            <UIcon name="i-lucide-arrow-left-right" class="w-4 h-4 shrink-0" />
            交易媒介（Medium of Exchange）
          </div>
          <p class="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
            買方向賣方購買商品與服務時交付的物品。當每個人都相信下一位賣家也會接受它，交易便能順暢進行。
          </p>
        </div>
        <div class="rounded-xl border border-amber-100 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/30 p-4 min-w-0">
          <div class="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-bold text-sm mb-2">
            <UIcon name="i-lucide-ruler" class="w-4 h-4 shrink-0" />
            計價單位（Unit of Account）
          </div>
          <p class="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
            用來標示價格與記錄債務的共同尺度。襯衫標價 $30、漢堡標價 $3，而不是麻煩地寫成「10 個漢堡」。
          </p>
        </div>
        <div class="rounded-xl border border-emerald-100 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 min-w-0">
          <div class="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold text-sm mb-2">
            <UIcon name="i-lucide-piggy-bank" class="w-4 h-4 shrink-0" />
            價值儲存（Store of Value）
          </div>
          <p class="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
            將購買力從今天轉移到未來。雖然股票、債券與房子也能儲存價值，但當物價上漲（通膨）時，貨幣購買力會下降。
          </p>
        </div>
      </div>

      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h3 class="text-sm font-bold text-stone-900 dark:text-stone-100">貨幣的兩種形態對照</h3>
          <div class="flex flex-wrap gap-2">
            <UButton
              size="xs"
              :color="selectedKind === 'commodity' ? 'secondary' : 'neutral'"
              :variant="selectedKind === 'commodity' ? 'solid' : 'soft'"
              @click="selectedKind = 'commodity'; touch()"
            >
              商品貨幣（Commodity Money）
            </UButton>
            <UButton
              size="xs"
              :color="selectedKind === 'fiat' ? 'primary' : 'neutral'"
              :variant="selectedKind === 'fiat' ? 'solid' : 'soft'"
              @click="selectedKind = 'fiat'; touch()"
            >
              法定貨幣（Fiat Money）
            </UButton>
          </div>
        </div>

        <div v-if="selectedKind === 'commodity'" class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-amber-200 dark:border-amber-800/70 p-3.5">
            <div class="font-bold text-amber-800 dark:text-amber-300 mb-1">具備「內在價值（Intrinsic Value）」</div>
            <p class="leading-relaxed">
              就算不被當作貨幣使用，本身依然有實用或裝飾價值。當經濟體以黃金為貨幣，或紙鈔可隨時兌換等值黃金時，稱為<strong>金本位（Gold Standard）</strong>。
            </p>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-amber-200 dark:border-amber-800/70 p-3.5">
            <div class="font-bold text-amber-800 dark:text-amber-300 mb-1">經典案例：黃金與香菸</div>
            <p class="leading-relaxed">
              二戰戰俘營中，以及 1980 年代末蘇聯解體、盧布信心崩潰時，就連不抽菸的人也願意接受<strong>香菸</strong>作為付款方式，因為他們確信別人之後也願意收。
            </p>
          </div>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-indigo-200 dark:border-indigo-800/70 p-3.5">
            <div class="font-bold text-indigo-800 dark:text-indigo-300 mb-1">沒有內在價值，靠「政府法令」確立</div>
            <p class="leading-relaxed">
              比較政府發行的鈔票與桌遊「大富翁」紙鈔，兩者都是紙。前者能買晚餐，是因為政府頒布法令賦予其法定貨幣地位（Legal Tender），並打擊偽鈔。
            </p>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-indigo-200 dark:border-indigo-800/70 p-3.5">
            <div class="font-bold text-indigo-800 dark:text-indigo-300 mb-1">成功的關鍵：社會共識與預期</div>
            <p class="leading-relaxed">
              光靠政府下令還不夠。若民眾懷疑未來沒人想收這種錢，即使政府沒廢除官方貨幣，人們也會轉向更被信任的替代貨幣（如外幣或香菸）。
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 2: Gold Filter -->
    <div v-if="activeTab === 'gold'" class="mt-5 space-y-4">
      <p class="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
        元素週期表共有 118 種化學元素，為什麼人類數千年來幾乎總是不約而同挑中<strong>黃金（Gold）</strong>？依序點擊以下五道科學關卡，淘汰不適合作為貨幣的元素。
      </p>
      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="(step, idx) in GOLD_FILTER_STEPS"
          :key="step.id"
          size="xs"
          :color="goldStepIndex === idx ? 'secondary' : 'neutral'"
          :variant="goldStepIndex === idx ? 'solid' : 'soft'"
          @click="setGoldStep(idx)"
        >
          {{ idx + 1 }}. {{ step.criterion.split('：')[1] }}
        </UButton>
      </div>

      <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-4 sm:p-5">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
          <div class="font-bold text-stone-900 dark:text-stone-100 text-sm sm:text-base">
            {{ GOLD_FILTER_STEPS[goldStepIndex].criterion }}
          </div>
          <UBadge color="secondary" variant="solid" size="sm">
            剩餘候選元素：{{ GOLD_FILTER_STEPS[goldStepIndex].remainingCount }} / 118
          </UBadge>
        </div>
        <UProgress
          :model-value="Math.round((GOLD_FILTER_STEPS[goldStepIndex].remainingCount / 118) * 100)"
          color="secondary"
          size="md"
        />
        <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
            <div class="text-xs font-bold text-rose-600 dark:text-rose-400 mb-1">本關淘汰</div>
            <div class="text-stone-800 dark:text-stone-200">{{ GOLD_FILTER_STEPS[goldStepIndex].eliminated }}</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
            <div class="text-xs font-bold text-emerald-700 dark:text-emerald-300 mb-1">為什麼？</div>
            <div class="text-stone-700 dark:text-stone-300 leading-relaxed">{{ GOLD_FILTER_STEPS[goldStepIndex].reason }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 3: Liquidity Spectrum -->
    <div v-if="activeTab === 'liquidity'" class="mt-5 space-y-4">
      <p class="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
        <strong>流動性（Liquidity）</strong>衡量一項資產轉換成交易媒介的難易程度。點選下方任一資產，觀察它在光譜上的位置與特性。人們配置財富時，必須在「高流動性」與「良好價值儲存／報酬」之間權衡。
      </p>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        <button
          v-for="item in LIQUIDITY_ITEMS"
          :key="item.id"
          type="button"
          class="text-left rounded-xl border p-3.5 transition-all cursor-pointer"
          :class="selectedLiquidityId === item.id
            ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 ring-1 ring-indigo-500'
            : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-indigo-300 dark:hover:border-indigo-700'"
          @click="selectLiquidity(item.id)"
        >
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="text-xs font-bold text-indigo-700 dark:text-indigo-300">流動性第 {{ item.liquidityRank }} 名</span>
            <UBadge :color="item.liquidityRank <= 2 ? 'success' : item.liquidityRank <= 3 ? 'warning' : 'neutral'" variant="subtle" size="xs">
              {{ item.category }}
            </UBadge>
          </div>
          <div class="font-semibold text-sm text-stone-900 dark:text-stone-100">{{ item.nameZh }}</div>
          <div class="text-xs text-stone-500 dark:text-stone-400">{{ item.nameEn }}</div>
        </button>
      </div>

      <UAlert
        color="primary"
        variant="subtle"
        icon="i-lucide-info"
        :title="`${selectedLiquidity.nameZh}（${selectedLiquidity.nameEn}）`"
        :description="selectedLiquidity.description"
      />
    </div>

    <!-- Tab 4: M1 / M2 & Credit Card / Currency Puzzle -->
    <div v-if="activeTab === 'measures'" class="mt-5 space-y-5">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">
            美國貨幣存量兩種衡量指標：M1 vs. M2（單位：十億美元，2013 年 1 月）
          </div>
          <svg
            viewBox="0 0 420 230"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="M1 與 M2 貨幣存量堆疊長條圖"
          >
            <!-- Y axis -->
            <line x1="62" y1="22" x2="62" y2="188" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
            <line x1="62" y1="188" x2="395" y2="188" stroke="var(--econ-svg-muted)" stroke-width="1.5" />

            <!-- Horizontal guides -->
            <line x1="62" y1="30" x2="395" y2="30" stroke="var(--econ-svg-grid)" stroke-dasharray="4 3" />
            <text x="56" y="34" text-anchor="end" fill="var(--econ-svg-muted)" font-size="11">$10,413</text>

            <line x1="62" y1="150" x2="395" y2="150" stroke="var(--econ-svg-grid)" stroke-dasharray="4 3" />
            <text x="56" y="154" text-anchor="end" fill="var(--econ-svg-muted)" font-size="11">$2,481</text>

            <text x="56" y="191" text-anchor="end" fill="var(--econ-svg-muted)" font-size="11">$0</text>

            <!-- M1 stacked bar (total height = 38px for 2481 -> ~150 to 188) -->
            <!-- Currency = 1100/2481 * 38 = 17px -->
            <rect x="105" y="171" width="90" height="17" fill="#4f46e5" rx="2" />
            <!-- Checkable = 1381/2481 * 38 = 21px -->
            <rect x="105" y="150" width="90" height="21" fill="#818cf8" rx="2" />
            <text x="150" y="143" text-anchor="middle" fill="var(--econ-svg-indigo-text)" font-size="12" font-weight="700">M1</text>
            <text x="150" y="206" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11">通貨 $1,100</text>
            <text x="150" y="220" text-anchor="middle" fill="var(--econ-svg-muted)" font-size="10">活期類 $1,381</text>

            <!-- M2 stacked bar (total height = 158px for 10413 -> 30 to 188) -->
            <rect x="255" y="150" width="100" height="38" fill="#6366f1" rx="2" />
            <text x="305" y="173" text-anchor="middle" fill="var(--econ-svg-surface)" font-size="11" font-weight="600">M1 ({{ m1PctOfM2 }}%)</text>

            <rect x="255" y="30" width="100" height="120" fill="#10b981" rx="2" />
            <text x="305" y="78" text-anchor="middle" fill="var(--econ-svg-surface)" font-size="11" font-weight="700">儲蓄・小額定存</text>
            <text x="305" y="94" text-anchor="middle" fill="var(--econ-svg-surface)" font-size="11">貨幣市場基金等</text>
            <text x="305" y="112" text-anchor="middle" fill="var(--econ-svg-area-emerald)" font-size="11">$7,932 ({{ m2OnlyPctOfM2 }}%)</text>
            <text x="305" y="22" text-anchor="middle" fill="var(--econ-svg-emerald-text)" font-size="12" font-weight="700">M2</text>
            <text x="305" y="206" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11">總計 $10,413B</text>
            <text x="305" y="220" text-anchor="middle" fill="var(--econ-svg-muted)" font-size="10">含 M1 全部項目</text>
          </svg>
        </div>

        <div class="lg:col-span-5 min-w-0 space-y-3">
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30 p-4">
            <div class="flex items-center gap-2 text-rose-700 dark:text-rose-300 font-bold text-sm mb-1.5">
              <UIcon name="i-lucide-credit-card" class="w-4 h-4 shrink-0" />
              為什麼信用卡不算貨幣？
            </div>
            <p class="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
              信用卡不是「付款工具」，而是<strong>「延後付款」</strong>的工具。刷卡時銀行先替你墊錢，月底你仍要用活期帳戶存款還債。相對地，<strong>簽帳金融卡（Debit Card）</strong>直接從銀行帳戶扣款，背後的帳戶餘額就計入貨幣供給。
            </p>
          </div>

          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-4">
            <div class="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-bold text-sm mb-1.5">
              <UIcon name="i-lucide-search" class="w-4 h-4 shrink-0" />
              消失的現金：人均 ${{ currencyPerAdult.toLocaleString() }} 去哪了？
            </div>
            <p class="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
              美國流通通貨高達 $1.1 兆，平均每位成人（16 歲以上，約 2.45 億人）分到 <strong>${{ currencyPerAdult.toLocaleString() }}</strong>。但多數人錢包裡沒這麼多錢，主要原因有二：<strong>① 大量美元在海外流通</strong>（替代不穩定的當地貨幣）；<strong>② 非法交易與逃稅者</strong>傾向持有不留銀行紀錄、無法追查的現金。
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
