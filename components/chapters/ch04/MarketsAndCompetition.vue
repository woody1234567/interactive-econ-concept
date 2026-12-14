<script setup lang="ts">
import { CheckCircle2, HelpCircle, Scale, Store, TrendingDown, TrendingUp } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

interface OpeningEvent {
  id: string
  headline: string
  market: string
  question: string
  answer: 'up' | 'down'
  explanation: string
}

const openingEvents: OpeningEvent[] = [
  {
    id: 'florida',
    headline: '佛羅里達州遭遇嚴重寒流',
    market: '全美超市的柳橙汁市場',
    question: '柳橙汁的價格會怎麼變化？',
    answer: 'up',
    explanation: '寒流凍傷柳橙作物，原料減少使柳橙汁的「供給曲線左移」，市場價格上升。'
  },
  {
    id: 'caribbean',
    headline: '新英格蘭地區進入溫暖夏季',
    market: '加勒比海度假村飯店市場',
    question: '加勒比海飯店房價會怎麼變化？',
    answer: 'down',
    explanation: '夏天氣溫轉暖，前往熱帶避寒的旅客減少，飯店房間的「需求曲線左移」，房價大幅下跌。'
  },
  {
    id: 'mideast',
    headline: '中東地區爆發戰爭',
    market: '美國汽油與二手耗油凱迪拉克（Cadillac）市場',
    question: '汽油價格上升時，二手耗油凱迪拉克車價會怎麼變化？',
    answer: 'down',
    explanation: '中東戰事減少原油供給使汽油漲價；汽油與大型耗油汽車為互補品（Complements），汽油變貴導致二手凱迪拉克需求左移、車價下跌。'
  }
]

const guesses = ref<Record<string, 'up' | 'down'>>({})

function makeGuess(id: string, dir: 'up' | 'down') {
  guesses.value[id] = dir
  if (Object.keys(guesses.value).length >= 2) {
    emit('complete')
  }
}

interface MarketType {
  id: string
  nameZh: string
  nameEn: string
  example: string
  sellers: string
  product: string
  pricePower: string
  badgeClass: string
}

const marketTypes: MarketType[] = [
  {
    id: 'perfect',
    nameZh: '完全競爭市場',
    nameEn: 'Perfectly Competitive Market',
    example: '小麥市場（Wheat Market）',
    sellers: '數以千計的農夫與數百萬消費者',
    product: '商品完全相同（同質商品）',
    pricePower: '價格接受者（Price Takers）：單一買賣家對市價毫無影響力',
    badgeClass: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70'
  },
  {
    id: 'competitive',
    nameZh: '高度競爭市場',
    nameEn: 'Competitive Market',
    example: '小鎮的冰淇淋市場（Ice Cream）',
    sellers: '多家店面分散各地、許多顧客自由挑選',
    product: '商品高度相似但略有差異',
    pricePower: '各賣家對價格的控制極為有限，若漲價顧客就會轉向別家',
    badgeClass: 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/70'
  },
  {
    id: 'monopoly',
    nameZh: '獨占市場',
    nameEn: 'Monopoly',
    example: '地方唯一的有線電視公司（Cable TV）',
    sellers: '市場上只有唯一一家賣家',
    product: '無相近替代品',
    pricePower: '價格制定者（Price Maker）：單一賣家可自行決定價格',
    badgeClass: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/70'
  }
]

const selectedMarketId = ref<string>('perfect')
const selectedMarket = computed(
  () => marketTypes.find((m) => m.id === selectedMarketId.value) ?? marketTypes[0]
)

const showQuickQuizAnswer = ref(false)
function selectMarket(id: string) {
  selectedMarketId.value = id
  emit('complete')
}
</script>

<template>
  <section id="sec-markets" class="scroll-mt-24 space-y-6">
    <!-- Card 1: Opening Hook -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
        <Store class="h-4 w-4" />
        <span>市場導覽 · 市場與競爭</span>
      </div>
      <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
        為什麼這些商品的價格會劇烈波動？
      </h2>

      <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
        <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
          開場情境 · 翻開早報，三則看似無關的價格新聞
        </div>
        某年冬天佛羅里達州突然降下罕見寒霜、新英格蘭地區迎來陽光普照的夏季、遠在中東的產油區突然爆發戰火——這三件事距離遙遠、性質截然不同，卻都在幾天內讓超市柳橙汁、加勒比海度假村和二手大型轎車的標價劇烈變動。它們背後其實都遵循同一組核心力量：<strong>供給（Supply）</strong>與<strong>需求（Demand）</strong>。
      </div>

      <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
        在正式學習模型之前，先憑日常直覺點選下方三個真實事件，預測它們的價格走勢：
      </p>

      <div class="mt-5 grid gap-4 md:grid-cols-3">
        <div
          v-for="ev in openingEvents"
          :key="ev.id"
          class="flex flex-col justify-between rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4"
        >
          <div>
            <div class="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{{ ev.market }}</div>
            <h3 class="mt-1 text-base font-bold text-slate-900 dark:text-stone-100">{{ ev.headline }}</h3>
            <p class="mt-2 text-xs text-slate-600 dark:text-stone-400">{{ ev.question }}</p>
          </div>

          <div class="mt-4">
            <div class="grid grid-cols-2 gap-2">
              <button
                type="button"
                class="flex items-center justify-center gap-1 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-all"
                :class="
                  guesses[ev.id] === 'up'
                    ? ev.answer === 'up'
                      ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-300'
                      : 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-800 dark:text-rose-300'
                    : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
                "
                @click="makeGuess(ev.id, 'up')"
              >
                <TrendingUp class="h-3.5 w-3.5" />
                價格上升
              </button>
              <button
                type="button"
                class="flex items-center justify-center gap-1 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-all"
                :class="
                  guesses[ev.id] === 'down'
                    ? ev.answer === 'down'
                      ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-300'
                      : 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-800 dark:text-rose-300'
                    : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
                "
                @click="makeGuess(ev.id, 'down')"
              >
                <TrendingDown class="h-3.5 w-3.5" />
                價格下跌
              </button>
            </div>

            <div
              v-if="guesses[ev.id]"
              class="mt-3 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-2.5 text-xs leading-relaxed text-slate-700 dark:text-stone-300"
            >
              <span
                class="font-bold"
                :class="guesses[ev.id] === ev.answer ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'"
              >
                {{ guesses[ev.id] === ev.answer ? '預測正確！' : '方向相反喔：' }}
              </span>
              {{ ev.explanation }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Card 2: Market & Competition Spectrum -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
        <Scale class="h-4 w-4" />
        <span>市場結構 · 什麼是市場與競爭？</span>
      </div>
      <h3 class="mt-1 text-xl font-bold text-slate-900 dark:text-stone-100">
        市場結構光譜探索器
      </h3>
      <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
        說到「市場」，你可能會想到菜市場或股票交易所，但在經濟學中，<strong>市場（Market）</strong>不一定有實體聚會地點——只要是一群買賣特定商品或服務的買家與賣家，就構成一個市場！例如散落在小鎮各個街角的冰淇淋店與顧客，雖然沒有約在同一時間地點見面，仍共同構成了小鎮的冰淇淋市場。買家群體決定需求，賣家群體決定供給。本章以最純粹的<strong>完全競爭市場（Perfectly Competitive Market）</strong>作為起點，點擊下方不同市場結構比較差異：
      </p>

      <div class="mt-4 flex flex-wrap gap-2">
        <button
          v-for="m in marketTypes"
          :key="m.id"
          type="button"
          class="rounded-xl border px-4 py-2 text-xs sm:text-sm font-semibold transition-all"
          :class="
            selectedMarketId === m.id
              ? 'border-indigo-500 bg-indigo-600 text-white shadow-sm'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="selectMarket(m.id)"
        >
          {{ m.nameZh }}
        </button>
      </div>

      <div class="mt-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 class="text-lg font-bold text-slate-900 dark:text-stone-100">
              {{ selectedMarket.nameZh }}
              <span class="text-sm font-medium text-indigo-600 dark:text-indigo-400">({{ selectedMarket.nameEn }})</span>
            </h4>
          </div>
          <span
            class="rounded-full border px-3 py-1 text-xs font-semibold"
            :class="selectedMarket.badgeClass"
          >
            代表案例：{{ selectedMarket.example }}
          </span>
        </div>

        <div class="mt-4 grid gap-3 sm:grid-cols-3 text-xs sm:text-sm">
          <div class="rounded-lg bg-white dark:bg-stone-900 p-3.5 border border-stone-200 dark:border-stone-800">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-stone-500">買賣家規模</div>
            <p class="mt-1 font-medium text-slate-800 dark:text-stone-200">{{ selectedMarket.sellers }}</p>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 p-3.5 border border-stone-200 dark:border-stone-800">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-stone-500">商品特徵</div>
            <p class="mt-1 font-medium text-slate-800 dark:text-stone-200">{{ selectedMarket.product }}</p>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 p-3.5 border border-stone-200 dark:border-stone-800">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-stone-500">價格影響力</div>
            <p class="mt-1 font-medium text-slate-800 dark:text-stone-200">{{ selectedMarket.pricePower }}</p>
          </div>
        </div>
      </div>

      <!-- Quick Quiz Box (p. 67) -->
      <div class="mt-5 rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-4">
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-start gap-2.5">
            <HelpCircle class="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <div class="text-xs sm:text-sm text-slate-800 dark:text-stone-200">
              <span class="font-bold text-amber-800 dark:text-amber-300">隨堂小思考：</span>
              什麼是市場？完全競爭市場必須具備哪兩項核心特徵？
            </div>
          </div>
          <button
            type="button"
            class="shrink-0 rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-stone-900 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/60"
            @click="showQuickQuizAnswer = !showQuickQuizAnswer"
          >
            {{ showQuickQuizAnswer ? '隱藏解答' : '查看解答' }}
          </button>
        </div>
        <div
          v-if="showQuickQuizAnswer"
          class="mt-3 rounded-lg bg-white dark:bg-stone-900 p-3 text-xs leading-relaxed text-slate-700 dark:text-stone-300 border border-amber-200 dark:border-amber-800/70 space-y-1"
        >
          <p class="flex items-center gap-1.5">
            <CheckCircle2 class="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span><strong>市場（Market）</strong>：特定商品或服務的一群買家與賣家。</span>
          </p>
          <p class="flex items-center gap-1.5">
            <CheckCircle2 class="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span><strong>完全競爭兩大特徵</strong>：(1) 市場上提供的商品完全相同；(2) 買家與賣家數量極多，單一參與者都無法影響市價，皆為價格接受者（Price Takers）。</span>
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
