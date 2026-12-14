<script setup lang="ts">
import { computed, ref } from 'vue'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch14')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'competitive-market',
    termEn: 'Competitive Market',
    termZh: '競爭市場（完全競爭）',
    definition: '擁有眾多買家與賣家、交易高度同質商品，使單一個體無法影響市場價格的市場結構。',
    example: '例：鮮乳市場、小麥市場或鄰近有多家同業的加油站。'
  },
  {
    id: 'price-taker',
    termEn: 'Price Taker',
    termZh: '價格接受者',
    definition: '在競爭市場中，買家與賣家對市價的影響力微乎其微，只能被動接受市場決定的價格。',
    example: '例：單一酪農場若漲價會立刻賣不出去，也沒理由降價，只能照市價 $6 出售。'
  },
  {
    id: 'average-revenue',
    termEn: 'Average Revenue (AR)',
    termZh: '平均收益',
    definition: '總收益除以銷售數量（TR / Q），代表每賣出一單位商品平均收到的金額；對所有類型廠商皆等於價格 P。',
    example: '例：賣出 5 加侖牛奶共收 $30，平均收益 = $30 / 5 = $6 = 售價 P。'
  },
  {
    id: 'marginal-revenue',
    termEn: 'Marginal Revenue (MR)',
    termZh: '邊際收益',
    definition: '每多銷售 1 單位商品所帶來的總收益變動量（ΔTR / ΔQ）。對完全競爭廠商而言，MR 恆等於市場價格 P。',
    example: '例：競爭市場售價 $6 時，多賣 1 加侖永遠多收 $6，因此 P = AR = MR。'
  },
  {
    id: 'profit-max-rule',
    termEn: 'Profit-Maximization Rule',
    termZh: '利潤極大化法則（MR = MC）',
    definition: '若 MR > MC 應增產，若 MC > MR 應減產，直到 MR = MC 為止；競爭市場中即為 P = MC。',
    example: '例：當第 5 加侖牛奶的邊際成本升至 $6 且市價為 $6，產量就應停在此處。'
  },
  {
    id: 'sunk-cost',
    termEn: 'Sunk Cost',
    termZh: '沉沒成本',
    definition: '已經投入且無法收回的成本；理性決策者在評估未來行動時應完全忽略沉沒成本。',
    example: '例：弄丟的 $10 電影票、餐廳短期內退不掉的店面租金與廚房設備折舊。'
  },
  {
    id: 'shutdown-vs-exit',
    termEn: 'Shutdown vs. Exit',
    termZh: '短期歇業與長期退出',
    definition: '短期歇業是暫時停產（仍須付固定成本），條件為 P < AVC；長期退出是永久離開（免付所有成本），條件為 P < ATC。',
    example: '例：當 AVC < P < ATC 時，廠商短期應繼續營業減少虧損，長期則退出市場。'
  },
  {
    id: 'efficient-scale',
    termEn: 'Efficient Scale & Zero Profit',
    termZh: '有效率規模與零經濟利潤',
    definition: '在可自由進出的競爭市場長期均衡中，P = MC = 最低 ATC，廠商經濟利潤為零（會計利潤為正）且處於最低平均成本規模。',
    example: '例：農場帳面會計利潤 $80,000，剛好抵銷自有資金利息 $50,000 與放棄薪資 $30,000。'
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
    id: 'ch14-q1',
    question: '1. 完全競爭市場中的個別廠商會如何面對市場價格？',
    options: [
      { id: 'a', text: '主動訂定價格以追求利潤極大' },
      { id: 'b', text: '刻意降價以搶奪同業的市場占有率' },
      { id: 'c', text: '將市場條件決定的價格視為既定（價格接受者）' },
      { id: 'd', text: '挑選能讓市占率最大的定價策略' }
    ],
    correctId: 'c',
    explanation: '完全競爭市場有眾多買賣雙方且商品高度同質，單一廠商無法左右市價，只能作為價格接受者（Price Taker）。'
  },
  {
    id: 'ch14-q2',
    question: '2. 競爭廠商應選擇哪一個產量來達到利潤極大化？',
    options: [
      { id: 'a', text: '平均總成本（ATC）最低的產量' },
      { id: 'b', text: '邊際成本（MC）等於市場價格（P）的產量' },
      { id: 'c', text: '平均總成本（ATC）等於市場價格（P）的產量' },
      { id: 'd', text: '邊際成本（MC）等於平均總成本（ATC）的產量' }
    ],
    correctId: 'b',
    explanation: '所有利潤極大化廠商皆遵循 MR = MC；對完全競爭廠商而言 MR = P，因此最適產量滿足 P = MC（且 P ≥ AVC）。'
  },
  {
    id: 'ch14-q3',
    question: '3. 競爭廠商的「短期供給曲線」是哪一段曲線？',
    options: [
      { id: 'a', text: '平均總成本（ATC）曲線高於邊際成本（MC）曲線的部分' },
      { id: 'b', text: '平均變動成本（AVC）曲線高於邊際成本（MC）曲線的部分' },
      { id: 'c', text: '邊際成本（MC）曲線高於平均總成本（ATC）曲線的部分' },
      { id: 'd', text: '邊際成本（MC）曲線高於平均變動成本（AVC）曲線的部分' }
    ],
    correctId: 'd',
    explanation: '短期內固定成本為沉沒成本，只要 P ≥ AVC 廠商就會沿著 MC 曲線生產；若 P < AVC 則暫時歇業（產量為 0）。'
  },
  {
    id: 'ch14-q4',
    question: '4. 若一家利潤極大化的競爭廠商目前產量使邊際成本（MC）介於平均變動成本（AVC）與平均總成本（ATC）之間，它應該怎麼做？',
    options: [
      { id: 'a', text: '短期繼續生產，但長期退出市場' },
      { id: 'b', text: '短期暫時歇業，但長期重返市場生產' },
      { id: 'c', text: '短期暫時歇業，且長期退出市場' },
      { id: 'd', text: '短期與長期都應該繼續生產' }
    ],
    correctId: 'a',
    explanation: '因為 P = MC > AVC，短期繼續生產能賺回變動成本並補貼部分固定成本，比歇業少虧；但因 P < ATC 處於虧損，長期應退出市場。'
  },
  {
    id: 'ch14-q5',
    question: '5. 在所有廠商成本相同且可自由進出的完全競爭市場「長期均衡」中，價格（P）、邊際成本（MC）與平均總成本（ATC）三者關係為何？',
    options: [
      { id: 'a', text: 'P > MC 且 P > ATC' },
      { id: 'b', text: 'P > MC 且 P = ATC' },
      { id: 'c', text: 'P = MC 且 P > ATC' },
      { id: 'd', text: 'P = MC 且 P = ATC' }
    ],
    correctId: 'd',
    explanation: '利潤極大化要求 P = MC，自由進出驅動零經濟利潤要求 P = ATC，因此長期均衡必然同時滿足 P = MC = 最低 ATC。'
  },
  {
    id: 'ch14-q6',
    question: '6. 紐約市的蝴蝶餅（Pretzel）攤販原本處於完全競爭的長期均衡。某天市政府宣布向每個攤位課徵每月 $100 的固定執照稅（不隨銷量變動）。這對短期與長期的蝴蝶餅總消費量各有何影響？',
    options: [
      { id: 'a', text: '短期減少，長期不變' },
      { id: 'b', text: '短期增加，長期不變' },
      { id: 'c', text: '短期不變，長期減少' },
      { id: 'd', text: '短期不變，長期增加' }
    ],
    correctId: 'c',
    explanation: '每月 $100 屬於固定成本，短期不會改變邊際成本 MC 與廠商數量，因此短期價格與消費量皆不變；但 ATC 上移使攤販出現虧損，長期部分攤販退出市場，供給左移導致價格上漲、總消費量減少。'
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
    label: '習題 1：吃不完的 $40 龍蝦大餐（沉沒成本判斷）',
    icon: 'i-lucide-utensils-crossed',
    content:
      '【題目】你到城裡最好的餐廳點了一客 $40 龍蝦大餐，吃到一半已經很飽了。約會對象勸你：「這不能打包，而且你都已經付錢了，不吃完太浪費！」你該硬塞下去嗎？\n\n【解析】不該硬吃。$40 的餐費已經支付且無法退還，屬於典型的「沉沒成本（Sunk Cost）」。理性決策只應比較「繼續吃下半隻龍蝦的邊際效益」（已經吃撐了，可能為負值）與「邊際成本」（腸胃不適），與當初花多少錢完全無關。'
  },
  {
    label: '習題 2：Bob 的割草服務（短期歇業 vs. 長期退出）',
    icon: 'i-lucide-scissors',
    content:
      '【題目】Bob 在完全競爭市場經營割草服務，每次收費 $27，目前每天割 10 塊草坪。他的每日總成本是 $280，其中固定成本為 $30。請問他短期該歇業嗎？長期該退出嗎？\n\n【解析】\n1. 每日總收益 TR = $27 × 10 = $270；每日總成本 TC = $280 → 每日虧損 $10。\n2. 每日變動成本 VC = TC − FC = $280 − $30 = $250，因此平均變動成本 AVC = $250 / 10 = $25；平均總成本 ATC = $280 / 10 = $28。\n3. 短期決策：因為 P ($27) > AVC ($25)，繼續割草只虧 $10，比歇業虧掉固定成本 $30 划算，故「短期應繼續營業」。\n4. 長期決策：因為 P ($27) < ATC ($28) 持續虧損，若行情不變，Bob「長期應退出市場」。'
  },
  {
    label: '習題 3：軸承公司 CEO 與 CFO 的雙重決策陷阱',
    icon: 'i-lucide-factory',
    content:
      '【題目】某軸承廠固定成本 FC = $100，生產 0 至 6 箱的變動成本依序為 $0、$50、$70、$90、$140、$200、$360。目前市價為每箱 $50。CEO 見無法獲利決定直接歇業；CFO 則主張第 1 箱 MC = $50 = MR，應生產 1 箱。兩人誰對？\n\n【解析】兩人都錯了！先算出各箱邊際成本 MC：第 1 箱 $50、第 2 箱 $20、第 3 箱 $20、第 4 箱 $50、第 5 箱 $60、第 6 箱 $160。\n• CEO 歇業（Q = 0）：虧損 $100。\n• CFO 產 1 箱（Q = 1）：TR = $50，TC = $150 → 同樣虧損 $100（因為 MC 在第 1 箱後還先下降！）。\n• 真正最佳決策（Q = 3 或 4 箱）：生產 3 箱時 TR = $150，TC = $100 + $90 = $190，虧損縮減至僅 $40（生產 4 箱 TR = $200，TC = $240，同樣只虧 $40），比歇業少虧整整 $60！'
  },
  {
    label: '習題 4：Ectenia 城蘋果派市場（短長期均衡計算）',
    icon: 'i-lucide-pie-chart',
    content:
      '【題目】完全競爭的蘋果派市場需求為 Q_D = (13 − P) × 100（P = $11 時需求 200 個，P = $7 時需求 600 個）。每家店固定成本 FC = $9，第 1 至 6 個派的邊際成本 MC 依序為 $2、$4、$6、$8、$10、$12。\n\n【解析】\n1. 各產量總成本 TC 與平均總成本 ATC：\n   Q=1: TC=$11 (ATC=$11)；Q=2: TC=$15 (ATC=$7.5)；Q=3: TC=$21 (ATC=$7.0 最低)；Q=4: TC=$29 (ATC=$7.25)；Q=5: TC=$39 (ATC=$7.8)；Q=6: TC=$51 (ATC=$8.5)。\n2. 當目前市價 P = $11：市場總需求 200 個；每家店生產至 MC ≤ $11，故每家做 5 個（第 5 個 MC = $10，第 6 個 MC = $12 > $11）。市場共有 200 / 5 = 40 家店，每家賺取利潤 = ($11 × 5) − $39 = $16。\n3. 因為存在正經濟利潤，並非長期均衡。長期自由進入後，價格會被壓低至最低 ATC = $7，每家店生產 3 個、經濟利潤為 $0；此時市場總需求為 600 個，共有 600 / 3 = 200 家蘋果派店。'
  },
  {
    label: '習題 5：高固定成本紡織業面對低價進口布料（$30 → $25）',
    icon: 'i-lucide-ship',
    content:
      '【題目】本國紡織業原處於完全競爭的長期均衡，布料單價 $30。現在國外廠商願意以每單位 $25 大量供應布料。假設本國紡織廠擁有龐大的固定成本，短長期將發生什麼變化？\n\n【解析】\n1. 短期影響：市價由 $30 跌至 $25，本國廠商沿著 MC 曲線減產（P = MC）。由於固定成本龐大、變動成本相對較低，只要 $25 仍高於 AVC，廠商短期仍會繼續生產以減少虧損，但每家都會陷入經濟虧損（P < ATC）。\n2. 長期影響：長期固定成本不再沉沒，虧損將迫使本國高成本紡織廠陸續退出市場，本國廠商數量與國內產量大幅減少（若所有本國廠商最低 ATC 皆為 $30，則本國紡織廠最終將全面退出，全由進口滿足需求）。'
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
