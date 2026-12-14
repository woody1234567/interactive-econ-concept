<script setup lang="ts">
import { computed, ref } from 'vue'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch15')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'monopoly',
    termEn: 'Monopoly',
    termZh: '獨佔廠商',
    definition: '某種缺乏相近替代品之商品的唯一賣家，擁有市場勢力並能主動制定價格（Price Maker）。',
    example: '例：擁有 Windows 作業系統著作權的微軟、或小鎮唯一一家自來水公司。'
  },
  {
    id: 'barriers-to-entry',
    termEn: 'Barriers to Entry',
    termZh: '進入障礙',
    definition: '阻擋其他潛在競爭者進入市場的三類力量：獨佔性資源、政府法令特許（專利／著作權）與自然獨佔。',
    example: '例：20 年新藥專利讓原開發藥廠在保護期內成為唯一合法賣家。'
  },
  {
    id: 'natural-monopoly',
    termEn: 'Natural Monopoly',
    termZh: '自然獨佔',
    definition: '因顯著的規模經濟（平均總成本持續下降），由單一廠商供應全市場的成本低於兩家以上廠商分攤的產業。',
    example: '例：城市自來水管網、輸配電網、尚未壅塞的跨河收費大橋。'
  },
  {
    id: 'mr-less-than-p',
    termEn: 'Output vs. Price Effect (MR < P)',
    termZh: '產量效果與價格效果',
    definition: '獨佔者想多賣 1 單位就必須對所有買家降價，降價損失（價格效果）使邊際收益永遠小於售價（MR < P）。',
    example: '例：水價從 $8 降到 $7 多賣第 4 加侖，產量效果 +$7、價格效果 -$3，MR 僅 $4。'
  },
  {
    id: 'monopoly-pricing',
    termEn: 'Monopoly Pricing (P > MR = MC)',
    termZh: '獨佔定價法則',
    definition: '先找 MR = MC 決定利潤極大化產量，再往上對照需求曲線決定最高售價；獨佔沒有供給曲線。',
    example: '例：固定成本上升只會減少獨佔利潤，並不會改變 MR、MC 與最適售價。'
  },
  {
    id: 'monopoly-dwl',
    termEn: 'Deadweight Loss of Monopoly',
    termZh: '獨佔無謂損失',
    definition: '因獨佔價高於邊際成本，使部分願付價值高於成本的買家放棄購買，導致社會總剩餘縮減的損失。',
    example: '例：獨佔利潤本身屬於移轉，但錯失互利交易的三角形面積是真實社會損失。'
  },
  {
    id: 'price-discrimination',
    termEn: 'Price Discrimination & Arbitrage',
    termZh: '差別定價與套利',
    definition: '對相同成本的商品向不同顧客收取不同價格；前提是能區隔市場並防止低買高賣的「套利」行為。',
    example: '例：機票週六過夜優惠、電影敬老票、折價券與大學獎助學金。'
  },
  {
    id: 'antitrust-synergies',
    termEn: 'Antitrust Laws & Synergies',
    termZh: '反托拉斯法與綜效',
    definition: '政府用以防止壟斷併購與拆分獨佔企業的法律；但審查時須權衡合併帶來的降成本「綜效」。',
    example: '例：美國依反托拉斯法拆分 AT&T，但也須評估銀行合併節省行政成本的綜效。'
  }
]

const flippedIds = ref<Record<string, boolean>>({})
const toggleCard = (id: string) => {
  flippedIds.value[id] = !flippedIds.value[id]
  emit('complete')
}

interface QuizQuestion {
  id: string
  question: string
  options: { id: string; text: string }[]
  correctId: string
  explanation: string
}

const quizQuestions: QuizQuestion[] = [
  {
    id: 'ch15-q1',
    question: '1. 當一家廠商隨著產量增加呈現下列哪一項特徵時，該產業屬於「自然獨佔（Natural Monopoly）」？',
    options: [
      { id: 'a', text: '邊際收益（MR）遞減' },
      { id: 'b', text: '邊際成本（MC）遞增' },
      { id: 'c', text: '平均收益（AR）遞減' },
      { id: 'd', text: '平均總成本（ATC）持續下降' }
    ],
    correctId: 'd',
    explanation: '自然獨佔的核心是規模經濟，也就是在相關產量範圍內平均總成本（ATC）隨產量增加而持續下降，單一廠商生產成本最低。'
  },
  {
    id: 'ch15-q2',
    question: '2. 對一家採行「單一定價」且追求利潤極大化的獨佔廠商而言，價格（P）、邊際收益（MR）與邊際成本（MC）的關係為何？',
    options: [
      { id: 'a', text: 'P = MR 且 MR = MC' },
      { id: 'b', text: 'P > MR 且 MR = MC' },
      { id: 'c', text: 'P = MR 且 MR > MC' },
      { id: 'd', text: 'P > MR 且 MR > MC' }
    ],
    correctId: 'b',
    explanation: '利潤極大化要求 MR = MC；而獨佔者面對向下傾斜的需求線，增產必須降價，故 P > MR。綜合起來即 P > MR = MC。'
  },
  {
    id: 'ch15-q3',
    question: '3. 如果一家獨佔廠商的「固定成本（Fixed Costs）」上升，它的最適定價與利潤分別會如何變化？',
    options: [
      { id: 'a', text: '價格上升，利潤下降' },
      { id: 'b', text: '價格下降，利潤上升' },
      { id: 'c', text: '價格上升，利潤不變' },
      { id: 'd', text: '價格不變，利潤下降' }
    ],
    correctId: 'd',
    explanation: '固定成本不會改變邊際成本（MC），也不影響需求或邊際收益（MR），因此 MR = MC 決定的產量與定價完全不變，但總成本增加使利潤下降。'
  },
  {
    id: 'ch15-q4',
    question: '4. 與社會總剩餘極大化的最適水準相比，獨佔廠商所選擇的結果通常是：',
    options: [
      { id: 'a', text: '產量過低、價格過高' },
      { id: 'b', text: '產量過高、價格過低' },
      { id: 'c', text: '產量與價格都過高' },
      { id: 'd', text: '產量與價格都過低' }
    ],
    correctId: 'a',
    explanation: '社會最適點位於 P = MC，但獨佔者在 MR = MC 處停產並向上訂定高於 MC 的價格，導致產量不足、價格偏高。'
  },
  {
    id: 'ch15-q5',
    question: '5. 獨佔之所以會產生「無謂損失（Deadweight Loss）」，根本原因是什麼？',
    options: [
      { id: 'a', text: '獨佔廠商賺取的利潤比競爭廠商高' },
      { id: 'b', text: '部分放棄購買的潛在消費者，其實對商品的願付價值高於邊際成本' },
      { id: 'c', text: '有購買商品的消費者支付了高於邊際成本的價格，使消費者剩餘減少' },
      { id: 'd', text: '獨佔廠商未將價格定在等於平均收益的水準' }
    ],
    correctId: 'b',
    explanation: '有買到的人多付的錢只是移轉成獨佔利潤，並未縮小總剩餘；真正的無謂損失來自「願意出高於 MC 卻因獨佔高價而沒買成」的錯失交易。'
  },
  {
    id: 'ch15-q6',
    question: '6. 當一家獨佔廠商從「單一定價」改採「完全差別定價（Perfect Price Discrimination）」時，下列哪一項會「減少」？',
    options: [
      { id: 'a', text: '總生產數量' },
      { id: 'b', text: '獨佔廠商的利潤' },
      { id: 'c', text: '消費者剩餘' },
      { id: 'd', text: '社會總剩餘' }
    ],
    correctId: 'c',
    explanation: '完全差別定價讓每位願付 ≥ MC 的顧客都依其最高願付價格成交，因此產量、利潤與社會總剩餘都增加（DWL 歸零），唯有消費者剩餘降為 $0。'
  }
]

const selectedAnswers = ref<Record<string, string>>({})

const getChosenOption = (qId: string): string | undefined => {
  return selectedAnswers.value[qId] ?? progress.value.quizAnswers[qId]
}

const chooseAnswer = (q: QuizQuestion, optionId: string) => {
  selectedAnswers.value[q.id] = optionId
  const nextCorrect = quizQuestions.filter((item) => {
    const ans = item.id === q.id ? optionId : getChosenOption(item.id)
    return ans === item.correctId
  }).length
  saveQuizAnswer(q.id, optionId, nextCorrect)
  emit('complete')
}

const correctCount = computed(() => {
  return quizQuestions.filter((q) => getChosenOption(q.id) === q.correctId).length
})

const answeredCount = computed(() => {
  return quizQuestions.filter((q) => Boolean(getChosenOption(q.id))).length
})

const problems = [
  {
    label: '習題 1：暢銷小說出版社（固定版稅從 $200 萬漲到 $300 萬會漲書價嗎？）',
    icon: 'i-lucide-book-text',
    content:
      '【題目】某出版社面臨暢銷小說需求：P = $100 − Q/10,000（$90 賣 10 萬本、$80 賣 20 萬本……$10 賣 90 萬本）。付給作者固定稿費 $200 萬，每印一本邊際成本為 $10。\n\n【解析】\n1. MR = 100 − Q/5,000，令 MR = MC ($10) 可得 Q* = 45 萬本（在離散十萬單位表中，Q = 40 萬本定價 $60 與 Q = 50 萬本定價 $50 的利潤皆為 $1,800 萬，並列最高）。\n2. 若作者要求稿費從 $200 萬漲到 $300 萬：稿費屬於「固定成本」，不影響 MR 與 MC，因此出版社不會提高書價，只是淨利潤減少 $100 萬！\n3. 若改以社會效率最大化（P = MC = $10）定價：賣出 90 萬本，總營收剛好抵銷印書變動成本，出版社將虧損固定稿費 $200 萬。'
  },
  {
    label: '習題 2：跨河大橋自然獨佔（私人公司不願蓋，政府卻應該蓋？）',
    icon: 'i-lucide-milestone',
    content:
      '【題目】興建一座跨河大橋須花費固定成本 $200 萬，維護邊際成本為 $0。全生命週期通行需求為 Q = (8 − P) × 10 萬車次（過橋費 $4 時有 40 萬車次，免費時有 80 萬車次）。\n\n【解析】\n1. 私人公司若興建，最高營收發生在過橋費 P = $4、通行 40 萬車次，總營收僅 $160 萬，扣除 $200 萬建造成本反而虧損 $40 萬，故私人公司不會興建。\n2. 若由政府興建並依社會最適定價 P = MC = $0（免費通行），通行量達 80 萬車次，消費者總剩餘 = 0.5 × $8 × 80 萬 = $320 萬。\n3. 扣除 $200 萬建造成本後，社會淨福利高達 +$120 萬！因此即使私人無利可圖，政府仍值得興建這座橋。'
  },
  {
    label: '習題 3：小鎮唯一酒館的三位合夥人目標對決',
    icon: 'i-lucide-beer',
    content:
      '【題目】Larry、Curly 與 Moe 合開鎮上唯一的酒館。Larry 想在不虧錢的前提下賣出最多杯酒；Curly 想讓總營收最高；Moe 想賺取最大利潤。三人偏好的價格與產量如何排序？\n\n【解析】\n• Moe（利潤最大）：選在 MR = MC 處，產量最低、價格最高。\n• Curly（營收最大）：選在 MR = 0 處（因 MC > 0，故產量高於 Moe、價格低於 Moe）。\n• Larry（不虧錢下的最大銷量）：選在需求曲線與平均總成本交點 P = ATC 處，產量最高、價格最低。\n結論：產量排序 Larry > Curly > Moe；售價排序 Moe > Curly > Larry。'
  },
  {
    label: '習題 4：小鎮劇場差別定價 vs. 立法禁止差別定價',
    icon: 'i-lucide-theater',
    content:
      '【題目】小鎮演出固定成本 $2,000、邊際成本 $0。成人需求最高在 $7 買 300 張（營收 $2,100）；兒童需求最高在 $4 買 200 張（營收 $800）。若市議會立法禁止對成人與兒童收不同票價，誰受害、誰受惠？\n\n【解析】\n1. 允許差別定價：成人票 $7（賣 300 張）、兒童票 $4（賣 200 張），總營收 $2,900，淨利 $900。\n2. 禁止差別定價：單一票價訂 $7 賣 300 張（營收 $2,100、利潤 $100）勝過訂 $4 賣 500 張（營收 $2,000、利潤 $0）。\n3. 結果：劇團利潤暴跌 $800，200 位兒童完全看不到戲；成人票價仍是 $7 沒變好。這條禁令沒讓任何人變好，反而害慘劇團與兒童！若固定成本升至 $2,500，差別定價仍賺 $400，禁止後劇團乾脆停演，連 300 位成人都沒戲看！'
  },
  {
    label: '習題 5：Ectenia 經濟學博物館（定額稅免費入館 vs. 門票自負盈虧）',
    icon: 'i-lucide-building-2',
    content:
      '【題目】博物館固定成本 $240 萬、變動成本 $0。全鎮 10 萬名居民每人每年參觀需求皆為 Q = 10 − P。\n\n【解析】\n1. 市長方案（每人課 $24 定額稅並免費入館）：每人參觀 10 次，個人消費者剩餘 = 0.5 × 10 × 10 = $50，扣除 $24 稅負後，每人淨福利 = $26。\n2. 反對派方案（不課稅、靠門票收支平衡）：需滿足 P × (10 − P) × 10 萬 = $240 萬 → P(10 − P) = 24，最低損益兩平票價為 P = $4（每人參觀 6 次）。此時每人消費者剩餘 = 0.5 × (10 − 4) × 6 = $18。\n3. 比較：所有居民在免費方案下（$26）都比收 $4 門票（$18）過得更好！但在現實中，若居民對博物館的喜好差異很大，不愛逛博物館的納稅人就會傾向支持使用者付費的門票制。'
  }
]
</script>

<template>
  <section
    id="sec-assessment"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6"
  >
    <div>
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
        學習檢核 · 概念字卡、測驗與實戰習題
      </div>
      <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
        6. 關鍵概念字卡、隨堂測驗與應用習題
      </h2>
    </div>

    <!-- Part 1: Flashcards -->
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200">
          關鍵概念字卡（點擊卡片翻面檢視定義與生活例子）
        </h3>
        <UBadge color="primary" variant="subtle" size="sm">
          共 {{ flashcards.length }} 張概念卡
        </UBadge>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all cursor-pointer min-h-[144px] flex flex-col justify-between"
          :class="
            flippedIds[card.id]
              ? 'border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/40 shadow-sm'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="toggleCard(card.id)"
        >
          <template v-if="!flippedIds[card.id]">
            <div>
              <div class="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                {{ card.termEn }}
              </div>
              <div class="text-base font-bold text-slate-900 dark:text-stone-100 mt-1">
                {{ card.termZh }}
              </div>
            </div>
            <div class="text-xs text-slate-500 dark:text-stone-400 flex items-center gap-1 mt-3">
              <UIcon name="i-lucide-refresh-cw" class="w-3.5 h-3.5" />
              點擊翻看解釋
            </div>
          </template>
          <template v-else>
            <div class="space-y-1.5">
              <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300">{{ card.termZh }}</div>
              <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">{{ card.definition }}</p>
              <p class="text-xs text-slate-600 dark:text-stone-400 bg-white/80 dark:bg-stone-900/80 rounded-lg p-2 border border-indigo-100 dark:border-indigo-900/60">
                {{ card.example }}
              </p>
            </div>
          </template>
        </button>
      </div>
    </div>

    <!-- Part 2: Quick Check Multiple Choice -->
    <div class="space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200">
          隨堂選擇題（作答紀錄將自動保存）
        </h3>
        <UBadge
          :color="answeredCount === quizQuestions.length && correctCount === quizQuestions.length ? 'success' : 'neutral'"
          variant="subtle"
          size="sm"
        >
          答對 {{ correctCount }} / {{ quizQuestions.length }} 題（已作答 {{ answeredCount }} 題）
        </UBadge>
      </div>

      <div class="space-y-3">
        <div
          v-for="q in quizQuestions"
          :key="q.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3"
        >
          <div class="text-xs sm:text-sm font-bold text-slate-900 dark:text-stone-100 leading-relaxed">
            {{ q.question }}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              v-for="opt in q.options"
              :key="opt.id"
              type="button"
              class="text-left rounded-lg border px-3 py-2 text-xs sm:text-sm transition-all cursor-pointer"
              :class="[
                getChosenOption(q.id) === opt.id
                  ? opt.id === q.correctId
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                    : 'border-rose-500 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold'
                  : getChosenOption(q.id) && opt.id === q.correctId
                    ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                    : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-indigo-300 dark:hover:border-indigo-700 text-slate-700 dark:text-stone-300'
              ]"
              @click="chooseAnswer(q, opt.id)"
            >
              <span class="uppercase font-bold mr-1.5">{{ opt.id }}.</span>{{ opt.text }}
            </button>
          </div>
          <UAlert
            v-if="getChosenOption(q.id)"
            :color="getChosenOption(q.id) === q.correctId ? 'success' : 'error'"
            variant="subtle"
            :icon="getChosenOption(q.id) === q.correctId ? 'i-lucide-check-circle-2' : 'i-lucide-x-circle'"
            :title="getChosenOption(q.id) === q.correctId ? '答對了！' : `再想一下（正確答案為 ${q.correctId.toUpperCase()}）`"
            :description="q.explanation"
          />
        </div>
      </div>
    </div>

    <!-- Part 3: Problems and Applications -->
    <div class="space-y-3">
      <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200">
        實戰應用習題（點擊展開逐步詳解）
      </h3>
      <UAccordion
        :items="problems"
        type="multiple"
        :ui="{ body: 'whitespace-pre-line text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300 bg-stone-50/60 dark:bg-stone-800/60 p-3.5 rounded-lg' }"
        @update:model-value="emit('complete')"
      />
    </div>
  </section>
</template>
