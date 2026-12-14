<script setup lang="ts">
import { ArrowRightLeft, CheckCircle2, Coins, Play, RefreshCw, XCircle } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// View layer toggle: both | dollars | goods
type FlowLayer = 'both' | 'dollars' | 'goods'
const activeLayer = ref<FlowLayer>('both')

// Dollar Tour (Starbucks coffee example, p. 23)
interface TourStep {
  step: number
  title: string
  segment: 'spending' | 'revenue' | 'wages' | 'income'
  description: string
}

const tourSteps: TourStep[] = [
  {
    step: 1,
    title: '① 家戶支出（Spending）',
    segment: 'spending',
    description: '1 美元從你的錢包出發，你走進星巴克（商品與服務市場）買了一杯咖啡，這筆錢成為家戶支出。'
  },
  {
    step: 2,
    title: '② 廠商營收（Revenue）',
    segment: 'revenue',
    description: '這 1 美元進入星巴克的收銀機，轉化為廠商銷售咖啡的營業收入（Revenue）。'
  },
  {
    step: 3,
    title: '③ 支付要素成本（Wages, Rent, Profit）',
    segment: 'wages',
    description: '星巴克拿這 1 美元到生產要素市場支付店員工資、店面租金，剩餘部分則為老闆的利潤。'
  },
  {
    step: 4,
    title: '④ 回到家戶所得（Income）',
    segment: 'income',
    description: '店員、房東與股東本身都是家戶成員，這 1 美元再次進入某個家戶的錢包，準備開啟下一輪循環！'
  }
]

const activeTourIndex = ref<number | null>(null)
const currentTourStep = computed(() =>
  activeTourIndex.value !== null ? tourSteps[activeTourIndex.value] : null
)

function nextTourStep() {
  if (activeTourIndex.value === null) {
    activeTourIndex.value = 0
  } else {
    activeTourIndex.value = (activeTourIndex.value + 1) % tourSteps.length
  }
  emit('complete')
}

function resetTour() {
  activeTourIndex.value = null
  activeLayer.value = 'both'
}

// Problem 1 (p. 35): Interactive Circular-Flow Classification
interface ActivityQuestion {
  id: string
  prompt: string
  correctMarket: 'goods' | 'factors'
  explanation: string
}

const activities: ActivityQuestion[] = [
  {
    id: 'a',
    prompt: '(a) Selena 付給雜貨店老闆 $1 買了一夸脫牛奶。',
    correctMarket: 'goods',
    explanation: '商品與服務市場：貨幣流向為 Selena（家戶支出）→ 雜貨店（廠商營收）；實物流向為牛奶（廠商→家戶）。'
  },
  {
    id: 'b',
    prompt: '(b) Stuart 在速食店打工，每小時賺取 $4.50 工資。',
    correctMarket: 'factors',
    explanation: '生產要素市場：實物流向為 Stuart 提供勞動（家戶→廠商）；貨幣流向為速食店支付工資（廠商→家戶所得）。'
  },
  {
    id: 'c',
    prompt: '(c) Shanna 花了 $30 去理髮店剪頭髮。',
    correctMarket: 'goods',
    explanation: '商品與服務市場：貨幣流向為 Shanna 支付 $30（家戶支出→廠商營收）；實物流向為理髮服務（廠商→家戶）。'
  },
  {
    id: 'd',
    prompt: '(d) Salma 持有 Acme Industrial 公司 10% 股權，獲得 $10,000 分紅。',
    correctMarket: 'factors',
    explanation: '生產要素市場：Salma 提供資本所有權（家戶→廠商），Acme 支付利潤/股利（廠商→家戶所得）。'
  }
]

const userAnswers = ref<Record<string, 'goods' | 'factors'>>({})

function answerActivity(id: string, market: 'goods' | 'factors') {
  userAnswers.value = { ...userAnswers.value, [id]: market }
  emit('complete')
}

const correctActivityCount = computed(() =>
  activities.reduce((acc, item) => acc + (userAnswers.value[item.id] === item.correctMarket ? 1 : 0), 0)
)
</script>

<template>
  <section id="sec-circular-flow" class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
    <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
      <ArrowRightLeft class="h-4 w-4" />
      <span>經濟模型一 · 循環流程圖 (Circular-Flow Diagram)</span>
    </div>
    <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
      第一個經濟模型：循環流程圖（Circular-Flow Diagram）
    </h2>

    <div class="mt-3 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        情境故事 · 你花在星巴克的 1 美元，最後跑去哪裡了？
      </div>
      每天早上你走進咖啡店買一杯咖啡，手上的鈔票交給店員後並沒有從世界上消失——它成為咖啡店的營收，接著變成店員的薪水、房東的租金與老闆的利潤，最後又回到某個家庭的錢包裡，準備去買下一杯咖啡或一頓晚餐。為了看清整個社會的金錢與商品怎麼流動，經濟學家刻意省略政府與國際貿易，建立了一個只有「家戶」與「廠商」的精簡模型。
    </div>

    <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
      <strong>循環流程圖（Circular-Flow Diagram）</strong>將經濟體分為兩類決策者——<strong>家戶（Households）</strong>與<strong>廠商（Firms）</strong>，以及兩大市場——<strong>商品與服務市場</strong>（買賣咖啡、食物、理髮等成品）與<strong>生產要素市場</strong>（買賣用來生產商品的三大投入：<strong>勞動 Labor、土地 Land、資本 Capital</strong>，例如廠房與機器）。外圈代表<strong>貨幣流向</strong>，內圈代表<strong>實物與要素流向</strong>。點擊下方「追蹤 1 美元的旅程」跟著鈔票走一圈！
    </p>

    <!-- Controls -->
    <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap gap-1.5">
        <button
          type="button"
          class="rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all"
          :class="
            activeLayer === 'both'
              ? 'border-indigo-500 bg-indigo-600 text-white'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
          "
          @click="activeLayer = 'both'; emit('complete')"
        >
          同時顯示內外圈
        </button>
        <button
          type="button"
          class="rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all"
          :class="
            activeLayer === 'dollars'
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-700 dark:text-stone-300 hover:border-emerald-300 dark:hover:border-emerald-700'
          "
          @click="activeLayer = 'dollars'; emit('complete')"
        >
          只看外圈：貨幣流向
        </button>
        <button
          type="button"
          class="rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all"
          :class="
            activeLayer === 'goods'
              ? 'border-amber-600 bg-amber-600 text-white'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-700 dark:text-stone-300 hover:border-amber-300 dark:hover:border-amber-700'
          "
          @click="activeLayer = 'goods'; emit('complete')"
        >
          只看內圈：商品與要素流向
        </button>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors"
          @click="nextTourStep"
        >
          <Play class="h-3.5 w-3.5" />
          {{ activeTourIndex === null ? '追蹤 1 美元的旅程' : `下一步 (${activeTourIndex + 1}/4)` }}
        </button>
        <button
          v-if="activeTourIndex !== null || activeLayer !== 'both'"
          type="button"
          class="inline-flex items-center gap-1 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-800/60"
          @click="resetTour"
        >
          <RefreshCw class="h-3 w-3" />
          重設
        </button>
      </div>
    </div>

    <!-- Interactive SVG Circular-Flow Diagram -->
    <div class="mt-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
      <svg viewBox="0 0 680 390" class="w-full h-auto select-none">
        <defs>
          <marker id="arrow-dollar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
          </marker>
          <marker id="arrow-dollar-hi" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#047857" />
          </marker>
          <marker id="arrow-goods" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#d97706" />
          </marker>
        </defs>

        <!-- OUTER LOOP: Flow of Dollars (Counter-clockwise: Households -> Top -> Firms -> Bottom -> Households) -->
        <g v-if="activeLayer === 'both' || activeLayer === 'dollars'">
          <!-- Spending: Households (right) -> Top Market -->
          <path
            d="M 575 150 L 575 55 L 445 55"
            fill="none"
            :stroke="currentTourStep?.segment === 'spending' ? '#047857' : '#10b981'"
            :stroke-width="currentTourStep?.segment === 'spending' ? 4.5 : 2.5"
            :marker-end="currentTourStep?.segment === 'spending' ? 'url(#arrow-dollar-hi)' : 'url(#arrow-dollar)'"
          />
          <text x="515" y="42" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold">
            支出 (Spending)
          </text>

          <!-- Revenue: Top Market -> Firms (left) -->
          <path
            d="M 235 55 L 105 55 L 105 148"
            fill="none"
            :stroke="currentTourStep?.segment === 'revenue' ? '#047857' : '#10b981'"
            :stroke-width="currentTourStep?.segment === 'revenue' ? 4.5 : 2.5"
            :marker-end="currentTourStep?.segment === 'revenue' ? 'url(#arrow-dollar-hi)' : 'url(#arrow-dollar)'"
          />
          <text x="165" y="42" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold">
            營收 (Revenue)
          </text>

          <!-- Wages, rent, profit: Firms (left) -> Bottom Market -->
          <path
            d="M 105 245 L 105 335 L 233 335"
            fill="none"
            :stroke="currentTourStep?.segment === 'wages' ? '#047857' : '#10b981'"
            :stroke-width="currentTourStep?.segment === 'wages' ? 4.5 : 2.5"
            :marker-end="currentTourStep?.segment === 'wages' ? 'url(#arrow-dollar-hi)' : 'url(#arrow-dollar)'"
          />
          <text x="160" y="355" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold">
            工資、租金與利潤
          </text>

          <!-- Income: Bottom Market -> Households (right) -->
          <path
            d="M 445 335 L 575 335 L 575 247"
            fill="none"
            :stroke="currentTourStep?.segment === 'income' ? '#047857' : '#10b981'"
            :stroke-width="currentTourStep?.segment === 'income' ? 4.5 : 2.5"
            :marker-end="currentTourStep?.segment === 'income' ? 'url(#arrow-dollar-hi)' : 'url(#arrow-dollar)'"
          />
          <text x="520" y="355" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold">
            所得 (Income)
          </text>
        </g>

        <!-- INNER LOOP: Flow of Inputs & Outputs (Clockwise: Firms -> Top -> Households -> Bottom -> Firms) -->
        <g v-if="activeLayer === 'both' || activeLayer === 'goods'">
          <!-- Goods sold: Firms -> Top Market -->
          <path
            d="M 145 150 L 145 88 L 233 88"
            fill="none"
            stroke="#d97706"
            stroke-width="2.5"
            marker-end="url(#arrow-goods)"
          />
          <text x="188" y="112" text-anchor="middle" class="fill-amber-700 dark:fill-amber-300 text-[10px] font-semibold">
            售出商品與服務
          </text>

          <!-- Goods bought: Top Market -> Households -->
          <path
            d="M 445 88 L 535 88 L 535 148"
            fill="none"
            stroke="#d97706"
            stroke-width="2.5"
            marker-end="url(#arrow-goods)"
          />
          <text x="492" y="112" text-anchor="middle" class="fill-amber-700 dark:fill-amber-300 text-[10px] font-semibold">
            購入商品與服務
          </text>

          <!-- Labor, land, capital: Households -> Bottom Market -->
          <path
            d="M 535 245 L 535 302 L 447 302"
            fill="none"
            stroke="#d97706"
            stroke-width="2.5"
            marker-end="url(#arrow-goods)"
          />
          <text x="488" y="288" text-anchor="middle" class="fill-amber-700 dark:fill-amber-300 text-[10px] font-semibold">
            勞動、土地與資本
          </text>

          <!-- Factors of production: Bottom Market -> Firms -->
          <path
            d="M 235 302 L 145 302 L 145 247"
            fill="none"
            stroke="#d97706"
            stroke-width="2.5"
            marker-end="url(#arrow-goods)"
          />
          <text x="190" y="288" text-anchor="middle" class="fill-amber-700 dark:fill-amber-300 text-[10px] font-semibold">
            生產要素投入
          </text>
        </g>

        <!-- TOP NODE: Markets for Goods and Services -->
        <rect x="235" y="24" width="210" height="82" rx="14" fill="var(--econ-svg-area-indigo)" stroke="#6366f1" stroke-width="2" />
        <text x="340" y="48" text-anchor="middle" class="fill-indigo-900 dark:fill-indigo-200 text-[12px] font-bold">
          商品與服務市場
        </text>
        <text x="340" y="64" text-anchor="middle" class="fill-indigo-600 dark:fill-indigo-400 text-[10px] font-semibold">
          Markets for Goods and Services
        </text>
        <text x="340" y="83" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[10px]">
          廠商賣出 · 家戶買入
        </text>

        <!-- BOTTOM NODE: Markets for Factors of Production -->
        <rect x="235" y="284" width="210" height="82" rx="14" fill="var(--econ-svg-area-amber)" stroke="#f59e0b" stroke-width="2" />
        <text x="340" y="308" text-anchor="middle" class="fill-amber-900 dark:fill-amber-200 text-[12px] font-bold">
          生產要素市場
        </text>
        <text x="340" y="324" text-anchor="middle" class="fill-amber-700 dark:fill-amber-300 text-[10px] font-semibold">
          Markets for Factors of Production
        </text>
        <text x="340" y="343" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[10px]">
          家戶賣出 · 廠商買入
        </text>

        <!-- LEFT NODE: Firms -->
        <rect x="36" y="150" width="160" height="95" rx="14" fill="var(--econ-svg-surface)" stroke="var(--econ-svg-axis)" stroke-width="2" />
        <text x="116" y="176" text-anchor="middle" class="fill-slate-900 dark:fill-stone-100 text-[13px] font-bold">
          廠商 (Firms)
        </text>
        <text x="116" y="198" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[10px]">
          • 生產並銷售商品與服務
        </text>
        <text x="116" y="216" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[10px]">
          • 雇用並使用生產要素
        </text>

        <!-- RIGHT NODE: Households -->
        <rect x="484" y="150" width="160" height="95" rx="14" fill="var(--econ-svg-surface)" stroke="var(--econ-svg-axis)" stroke-width="2" />
        <text x="564" y="176" text-anchor="middle" class="fill-slate-900 dark:fill-stone-100 text-[13px] font-bold">
          家戶 (Households)
        </text>
        <text x="564" y="198" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[10px]">
          • 購買並消費商品與服務
        </text>
        <text x="564" y="216" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[10px]">
          • 擁有並出售生產要素
        </text>

        <!-- CENTER LEGEND -->
        <rect x="255" y="168" width="170" height="58" rx="10" fill="var(--econ-svg-surface)" stroke="var(--econ-svg-grid)" />
        <line x1="270" y1="188" x2="298" y2="188" stroke="#10b981" stroke-width="2.5" marker-end="url(#arrow-dollar)" />
        <text x="308" y="192" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-semibold">外圈：貨幣流向</text>
        <line x1="270" y1="210" x2="298" y2="210" stroke="#d97706" stroke-width="2.5" marker-end="url(#arrow-goods)" />
        <text x="308" y="214" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-semibold">內圈：實物與要素流向</text>
      </svg>

      <!-- Active Dollar Tour Banner -->
      <div
        v-if="currentTourStep"
        class="mt-3 flex items-start gap-3 rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/35 p-3.5 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200"
      >
        <Coins class="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
        <div>
          <div class="font-bold">{{ currentTourStep.title }}</div>
          <p class="mt-0.5 leading-relaxed">{{ currentTourStep.description }}</p>
        </div>
      </div>
    </div>

    <!-- Interactive Mini-Game: Problem 1 (p. 35) -->
    <div class="mt-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
            即時演練：判斷日常交易發生在哪個市場？
          </h3>
          <p class="text-xs text-slate-500 dark:text-stone-400 mt-0.5">
            點擊判斷以下 4 個日常活動屬於「商品與服務市場」還是「生產要素市場」。
          </p>
        </div>
        <span class="rounded-full bg-indigo-100 dark:bg-indigo-950/60 px-3 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-300">
          答對：{{ correctActivityCount }} / {{ activities.length }}
        </span>
      </div>

      <div class="mt-4 grid gap-3 sm:grid-cols-2">
        <div
          v-for="act in activities"
          :key="act.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5"
        >
          <p class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">{{ act.prompt }}</p>
          <div class="mt-2.5 flex gap-2">
            <button
              type="button"
              class="flex-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all"
              :class="
                userAnswers[act.id] === 'goods'
                  ? act.correctMarket === 'goods'
                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-300'
                    : 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-800 dark:text-rose-300'
                  : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
              "
              @click="answerActivity(act.id, 'goods')"
            >
              商品與服務市場
            </button>
            <button
              type="button"
              class="flex-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all"
              :class="
                userAnswers[act.id] === 'factors'
                  ? act.correctMarket === 'factors'
                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-300'
                    : 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-800 dark:text-rose-300'
                  : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-700 dark:text-stone-300 hover:border-amber-300 dark:hover:border-amber-700'
              "
              @click="answerActivity(act.id, 'factors')"
            >
              生產要素市場
            </button>
          </div>

          <div
            v-if="userAnswers[act.id]"
            class="mt-2.5 flex items-start gap-1.5 rounded-lg p-2 text-[11px] leading-relaxed"
            :class="
              userAnswers[act.id] === act.correctMarket
                ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200'
            "
          >
            <CheckCircle2 v-if="userAnswers[act.id] === act.correctMarket" class="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
            <XCircle v-else class="h-3.5 w-3.5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
            <span>{{ act.explanation }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
