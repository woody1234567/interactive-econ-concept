<script setup lang="ts">
import { computed, ref } from 'vue'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch17')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'oligopoly',
    termEn: 'Oligopoly',
    termZh: '寡占市場',
    definition: '只有少數幾家賣家提供相似或相同商品的市場結構；任一廠商的決策都會顯著影響其他同業的利潤。',
    example: '例：網球四大品牌、國際原油市場、少數幾家大型航空公司或電信商。'
  },
  {
    id: 'game-theory',
    termEn: 'Game Theory',
    termZh: '賽局理論',
    definition: '研究人們在「策略性情境」下如何行為的學問——做決定時必須把他人可能的反應納入考量。',
    example: '例：下棋、寡占廠商決定產量與定價、兩國間的軍備談判。'
  },
  {
    id: 'collusion',
    termEn: 'Collusion',
    termZh: '勾結',
    definition: '市場上的競爭廠商之間，針對要生產多少數量或訂定多少價格所達成的協議。',
    example: '例：兩家航空公司私下通話約定隔天同步將機票調漲 20%。'
  },
  {
    id: 'cartel',
    termEn: 'Cartel',
    termZh: '卡特爾',
    definition: '透過勾結而採取一致行動、宛如單一獨占者運作的一群廠商或國家。',
    example: '例：石油輸出國組織（OPEC）定期開會協調各會員國的原油產量配額。'
  },
  {
    id: 'nash-equilibrium',
    termEn: 'Nash Equilibrium',
    termZh: '納許均衡',
    definition: '互動中的每一位經濟參與者，在給定其他人的策略下，都已經選擇了自己最佳策略的穩定狀態。',
    example: '例：雙占水井賽局中雙方各抽 40 加侖，任一方單獨增產或減產利潤都會變差。'
  },
  {
    id: 'prisoners-dilemma',
    termEn: "Prisoners' Dilemma",
    termZh: '囚徒困境',
    definition: '兩個被捕嫌犯之間的經典賽局，說明即使合作對雙方都有利，個人私利仍會讓合作難以維持。',
    example: '例：邦妮與克萊德都招供各關 8 年，比雙方沉默各關 1 年更糟；卡特爾偷增產亦同。'
  },
  {
    id: 'dominant-strategy',
    termEn: 'Dominant Strategy',
    termZh: '優勢策略',
    definition: '無論其他參與者選擇什麼策略，對該玩家而言永遠是最好的那一個策略。',
    example: '例：在囚徒困境中，不管同夥沉默或招供，選擇「招供」刑期都比較短。'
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
    id: 'ch17-q1',
    question: '1. 寡占市場（Oligopoly）最核心的特徵是什麼？',
    options: [
      { id: 'a', text: '每家廠商都生產與其他廠商截然不同的商品' },
      { id: 'b', text: '市場上只有單一廠商面對整條市場需求曲線' },
      { id: 'c', text: '每家廠商都將市場價格視為既定、無法影響價格' },
      { id: 'd', text: '少數幾家廠商彼此牽制並採取策略性互動' }
    ],
    correctId: 'd',
    explanation: '寡占的本質在於賣家家數極少，每家廠商的決策都會影響對手利潤，因此必須進行策略性思考。'
  },
  {
    id: 'ch17-q2',
    question: '2. 如果一個寡占產業成功組成合作卡特爾，其總產量會 ______ 完全競爭水準，且 ______ 獨占水準。',
    options: [
      { id: 'a', text: '小於；大於' },
      { id: 'b', text: '大於；小於' },
      { id: 'c', text: '小於；等於' },
      { id: 'd', text: '等於；大於' }
    ],
    correctId: 'c',
    explanation: '成功運作的卡特爾會像單一獨占者一樣限產以極大化總利潤，因此產量等於獨占水準，並小於完全競爭水準。'
  },
  {
    id: 'ch17-q3',
    question: '3. 如果寡占廠商沒有合作，而是各自獨立決定產量，市場總產量會 ______ 完全競爭水準，且 ______ 獨占水準。',
    options: [
      { id: 'a', text: '小於；大於' },
      { id: 'b', text: '大於；小於' },
      { id: 'c', text: '小於；等於' },
      { id: 'd', text: '等於；大於' }
    ],
    correctId: 'a',
    explanation: '追求私利會讓廠商產出超過獨占產量（例如雙占 Q=80 > 獨占 Q=60），但因顧及價格效果，仍不會到達完全競爭水準（Q=120）。'
  },
  {
    id: 'ch17-q4',
    question: '4. 當寡占市場的廠商數量變得非常龐大時，產業總產量會趨近於 ______ 完全競爭水準，且 ______ 獨占水準。',
    options: [
      { id: 'a', text: '小於；大於' },
      { id: 'b', text: '大於；小於' },
      { id: 'c', text: '小於；等於' },
      { id: 'd', text: '等於；大於' }
    ],
    correctId: 'd',
    explanation: '隨著廠商數增加，每家廠商的價格效果逐漸消失，最後每家都成為價格接受者，總產量趨近於完全競爭水準（大於獨占水準）。'
  },
  {
    id: 'ch17-q5',
    question: '5. 囚徒困境（Prisoners’ Dilemma）這個兩人賽局主要說明了什麼道理？',
    options: [
      { id: 'a', text: '合作結果對兩個人而言都比納許均衡更糟' },
      { id: 'b', text: '即使合作結果對其中一人較好，對另一人一定較差' },
      { id: 'c', text: '即使合作對雙方都比納許均衡更好，每個人仍可能有誘因不合作' },
      { id: 'd', text: '理性且自利的個體自然會避開對雙方都較差的納許均衡' }
    ],
    correctId: 'c',
    explanation: '囚徒困境的核心矛盾正是：雖然合作能讓雙方都更好，但個人私利（優勢策略）仍會驅使雙方走向較差的納許均衡。'
  },
  {
    id: 'ch17-q6',
    question: '6. 政府制定反托拉斯法（Antitrust Laws）的主要目的是什麼？',
    options: [
      { id: 'a', text: '協助寡占產業中的廠商更容易達成合作協議' },
      { id: 'b', text: '鼓勵企業大規模併購以取得規模經濟' },
      { id: 'c', text: '阻止國內企業將生產基地外移至海外' },
      { id: 'd', text: '防止廠商採取勾結或限制競爭的行為，以維護市場競爭' }
    ],
    correctId: 'd',
    explanation: '反托拉斯法旨在禁止價格勾結與過度集中市場力量的行為，促使寡占廠商彼此競爭、保護消費者與社會福利。'
  }
]

const selectAnswer = (q: QuizQuestion, optionId: string) => {
  const nextAnswers = { ...progress.value.quizAnswers, [q.id]: optionId }
  const nextCorrect = quizQuestions.filter(
    (item) => nextAnswers[item.id] === item.correctId
  ).length
  saveQuizAnswer(q.id, optionId, nextCorrect)
  emit('complete')
}

const answeredCount = computed(
  () => quizQuestions.filter((q) => Boolean(progress.value.quizAnswers[q.id])).length
)
const correctCount = computed(
  () => quizQuestions.filter((q) => progress.value.quizAnswers[q.id] === q.correctId).length
)

const practiceItems = [
  {
    label: '習題 1：俄羅斯與南非的鑽石卡特爾（MC = $1,000）',
    icon: 'i-lucide-gem',
    content:
      '【題目設定】假設開採每顆鑽石的邊際成本固定為 $1,000，世界需求為：P=$8,000 時 Q=5,000；P=$7,000 時 Q=6,000；P=$6,000 時 Q=7,000；P=$5,000 時 Q=8,000；P=$4,000 時 Q=9,000；P=$3,000 時 Q=10,000；P=$2,000 時 Q=11,000；P=$1,000 時 Q=12,000。\n' +
      '• (a) 完全競爭（眾多賣家）：價格會被壓到 P = MC = $1,000，總產量 Q = 12,000 顆，利潤為 $0。\n' +
      '• (b) 單一獨占者：計算各點總利潤 (P − 1,000) × Q：Q=6,000 時為 $3,600 萬；Q=7,000 時為 $5,000 × 7,000 = $3,500 萬；Q=5,000 時為 $7,000 × 5,000 = $3,500 萬。因此獨占最適解為 P = $7,000、Q = 6,000 顆，最大總利潤 $3,600 萬。\n' +
      '• (c) 卡特爾平分與偷增產：俄、南非各分 3,000 顆，P = $7,000，南非賺 ($7,000 − $1,000) × 3,000 = $1,800 萬。若俄羅斯守信產 3,000 顆，南非偷增產 1,000 顆（產 4,000 顆），總產量變 7,000 顆、市價跌至 $6,000，南非利潤反而升至 ($6,000 − $1,000) × 4,000 = $2,000 萬！\n' +
      '• (d) 結論：因為單方違約可多賺 $200 萬，兩國都有強烈動機偷偷超產，導致卡特爾極易瓦解。'
  },
  {
    label: '習題 2：美墨關稅貿易賽局與北美自由貿易協定（NAFTA）',
    icon: 'i-lucide-scale',
    content:
      '【題目設定】假設美墨兩國領袖認為關稅報酬如下：雙方低關稅各得 $250 億；雙方高關稅各得 $200 億；若一方高關稅、另一方低關稅，高關稅方得 $300 億、低關稅方得 $100 億。\n' +
      '• 優勢策略與納許均衡：不管對方採低或高關稅，本國選「高關稅」報酬都較高（$300 億 > $250 億；$200 億 > $100 億）。因此「高關稅」是雙方的優勢策略，納許均衡為（高關稅，高關稅），各得 $200 億。\n' +
      '• NAFTA 的意義：這是標準的囚徒困境！透過簽署具約束力的雙邊自由貿易協定，兩國同步降稅，就能脫離 $200 億的壞均衡，一起躍升至各得 $250 億的合作結果。\n' +
      '• 經濟學反思：在真實的國際貿易理論中，單方面降低關稅通常本身就能增進本國總剩餘（消費者受惠大於生產者損失），但政治人物常誤以為「降稅是讓利」，因此多邊條約在政治上仍是促成自由貿易的關鍵工具。'
  },
  {
    label: '習題 3：分組報告賽局——努力 vs. 偷懶（含重視成績的隊友）',
    icon: 'i-lucide-users',
    content:
      '【題目設定】你和同學合做一份報告共拿一個成績：兩人都努力得 A（各享 40 分快樂）；僅一人努力得 B（各享 30 分）；都不努力得 D（各享 10 分）；努力做事會消耗 25 分快樂。\n' +
      '• 單次分組的報酬矩陣：兩人都努力 → (15, 15)；你努力他偷懶 → (5, 30)；你偷懶他努力 → (30, 5)；兩人都偷懶 → (10, 10)。\n' +
      '• 結果：無論對方努不努力，自己「偷懶」的淨快樂都比較高（30 > 15 且 10 > 5），雙方都偷懶拿 D（各得 10 分），陷入囚徒困境。\n' +
      '• 整學期重複合作：若未來還有好幾份報告，雙方可用「以牙還牙」約束彼此，合作拿 A 的長期報酬（每份 15 分）將勝過互相擺爛拿 D（每份 10 分）。\n' +
      '• 若換成超重視成績的隊友（B 得 50 分、A 得 80 分）：對她而言努力的淨快樂永遠高於偷懶（55 > 50 且 25 > 10），「努力」變成她的優勢策略！於是她努力、你偷懶，你爽拿 B 且不用做事（30 分），你當然超想找她當隊友，但她會避開你、只想找另一個同樣努力的人拿 A（55 分）！'
  },
  {
    label: '習題 4：咖啡巨頭的恐嚇有效嗎？（不可信威脅）',
    icon: 'i-lucide-coffee',
    content:
      '【題目設定】小型咖啡商 Little Kona 考慮進入由 Big Brew 主導的市場。若 Kona 進入：Brew 維持高價則 Brew 賺 $300 萬、Kona 賺 $200 萬；Brew 砍低價則 Brew 僅賺 $100 萬、Kona 虧 $100 萬。若 Kona 不進入：Brew 高價賺 $700 萬、低價賺 $200 萬，Kona 皆為 $0。\n' +
      '• 優勢策略分析：Kona 沒有優勢策略（取決於 Brew 的價格）；但對 Big Brew 而言，不論 Kona 進不進入，「維持高價」永遠比「砍低價」賺得多（$300 萬 > $100 萬；$700 萬 > $200 萬），高價是 Brew 的優勢策略。\n' +
      '• 納許均衡：既然 Kona 知道 Brew 一定會維持高價，Kona 的最佳選擇就是「進入市場」（賺 $200 萬 > $0）。唯一納許均衡為（進入，高價）。\n' +
      '• Big Brew 的恐嚇可信嗎？Big Brew 放話「你敢進來我就砍價讓你虧錢！」這是「不可信威脅（Empty Threat）」——一旦 Kona 真的進來，Brew 砍價只會讓自己利潤從 $300 萬暴跌到 $100 萬，理性的 Brew 絕不會這麼做，因此 Kona 不該被嚇退。'
  }
]
</script>

<template>
  <section
    id="sec-assessment"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6"
  >
    <div>
      <div class="flex flex-wrap items-center gap-2 mb-1">
        <UBadge color="primary" variant="subtle">總結與檢核</UBadge>
        <UBadge color="neutral" variant="soft">字卡・測驗・實戰習題</UBadge>
      </div>
      <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
        核心名詞字卡、隨堂測驗與實戰習題
      </h2>
    </div>

    <!-- 1. Flashcards -->
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
          <UIcon name="i-lucide-layers" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          核心觀念翻轉字卡（點擊卡片查看定義與生活案例）
        </h3>
        <span class="text-xs text-slate-500 dark:text-stone-400">共 {{ flashcards.length }} 張</span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all cursor-pointer min-h-[138px] flex flex-col justify-between"
          :class="
            flippedIds[card.id]
              ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/60 dark:bg-indigo-950/40 shadow-sm'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="toggleCard(card.id)"
        >
          <template v-if="!flippedIds[card.id]">
            <div>
              <div class="text-xs font-mono text-indigo-600 dark:text-indigo-400 font-semibold">{{ card.termEn }}</div>
              <div class="text-base font-bold text-slate-900 dark:text-stone-100 mt-1">{{ card.termZh }}</div>
            </div>
            <div class="text-xs text-slate-500 dark:text-stone-400 flex items-center gap-1 mt-4">
              <UIcon name="i-lucide-rotate-cw" class="w-3.5 h-3.5" />
              點擊翻面看白話解釋
            </div>
          </template>
          <template v-else>
            <div class="space-y-1.5">
              <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300">{{ card.termZh }}</div>
              <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">{{ card.definition }}</p>
              <p class="text-[11px] text-slate-600 dark:text-stone-400 bg-white/80 dark:bg-stone-900/80 rounded-lg px-2.5 py-1.5 border border-indigo-100 dark:border-indigo-900/60">
                {{ card.example }}
              </p>
            </div>
          </template>
        </button>
      </div>
    </div>

    <!-- 2. Quick Check Multiple Choice -->
    <div class="space-y-4 pt-2 border-t border-stone-200 dark:border-stone-800">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
          <UIcon name="i-lucide-check-circle-2" class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          隨堂單選測驗（作答進度自動儲存）
        </h3>
        <UBadge color="success" variant="subtle">
          已作答 {{ answeredCount }} / {{ quizQuestions.length }} ・ 答對 {{ correctCount }} 題
        </UBadge>
      </div>

      <div class="space-y-4">
        <div
          v-for="q in quizQuestions"
          :key="q.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3"
        >
          <div class="text-sm font-semibold text-slate-900 dark:text-stone-100">{{ q.question }}</div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              v-for="opt in q.options"
              :key="opt.id"
              type="button"
              class="text-left rounded-lg border px-3 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer"
              :class="
                progress.quizAnswers[q.id] === opt.id
                  ? opt.id === q.correctId
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100 font-semibold'
                    : 'border-rose-500 bg-rose-50 dark:bg-rose-950/35 text-rose-950 dark:text-rose-100 font-semibold'
                  : progress.quizAnswers[q.id] && opt.id === q.correctId
                    ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                    : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-indigo-300 dark:hover:border-indigo-700 text-slate-700 dark:text-stone-300'
              "
              @click="selectAnswer(q, opt.id)"
            >
              <span class="font-mono font-bold mr-1.5 uppercase">{{ opt.id }}.</span>
              {{ opt.text }}
            </button>
          </div>

          <div
            v-if="progress.quizAnswers[q.id]"
            class="rounded-lg p-3 text-xs sm:text-sm leading-relaxed"
            :class="
              progress.quizAnswers[q.id] === q.correctId
                ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800/70'
                : 'bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 border border-rose-200 dark:border-rose-800/70'
            "
          >
            <strong>{{ progress.quizAnswers[q.id] === q.correctId ? '答對了！' : '再想一下：' }}</strong>
            {{ q.explanation }}
          </div>
        </div>
      </div>
    </div>

    <!-- 3. Problems and Applications -->
    <div class="space-y-3 pt-2 border-t border-stone-200 dark:border-stone-800">
      <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
        <UIcon name="i-lucide-book-open-check" class="w-4 h-4 text-amber-600 dark:text-amber-400" />
        精選實戰習題與逐步解析（點擊展開詳解）
      </h3>

      <UAccordion :items="practiceItems" type="multiple">
        <template #body="{ item }">
          <div class="whitespace-pre-line text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300 pb-2">
            {{ item.content }}
          </div>
        </template>
      </UAccordion>
    </div>
  </section>
</template>
