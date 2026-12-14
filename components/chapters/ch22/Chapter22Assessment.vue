<script setup lang="ts">
import { computed, ref } from 'vue'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch22')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'moral-hazard',
    termEn: 'Moral Hazard',
    termZh: '道德風險',
    definition: '當代理人受到不完美監控時，傾向於做出不誠實、偷懶或對委託人不利行為的風險。',
    example: '例：買了全額車險或火險後，車主與屋主降低防範警覺；或在老闆不在時偷懶的員工。'
  },
  {
    id: 'agent',
    termEn: 'Agent',
    termZh: '代理人',
    definition: '在委託—代理關係中，受雇並代替另一方（委託人）執行某項任務的人。',
    example: '例：門市員工、上市公司的專業經理人（CEO）、代為管理資金的基金經理人。'
  },
  {
    id: 'principal',
    termEn: 'Principal',
    termZh: '委託人',
    definition: '在委託—代理關係中，委託另一方（代理人）代為執行某項任務的人。',
    example: '例：雇用員工的老闆、擁有公司股權的股東、請房仲賣房的屋主。'
  },
  {
    id: 'adverse-selection',
    termEn: 'Adverse Selection',
    termZh: '逆向選擇',
    definition: '在買賣雙方資訊不對稱（隱藏特徵）下，市場上未被觀察到的品質組合變得越來越不利於不知情方的傾向。',
    example: '例：二手車市場中好車主因出價過低而退出，留下大量故障「檸檬車」；高風險病患更積極投保健保。'
  },
  {
    id: 'signaling',
    termEn: 'Signaling',
    termZh: '訊號傳遞',
    definition: '擁有私人資訊的「知情方」主動採取某項有成本的行動，以可信地向不知情方揭露自身高品質的行為。',
    example: '例：高能力學生取得名校文憑、優質品牌投放昂貴電視廣告、伴侶花心思挑禮物證明愛意。'
  },
  {
    id: 'screening',
    termEn: 'Screening',
    termZh: '篩選機制',
    definition: '缺乏資訊的「不知情方」主動採取行動或設計合約選單，誘導知情方揭露其私人資訊的行為。',
    example: '例：買二手車前要求技師檢驗、車險公司提供「低保費＋高自負額」與「高保費＋零自負額」讓駕駛自行分流。'
  },
  {
    id: 'political-economy',
    termEn: 'Political Economy',
    termZh: '政治經濟學',
    definition: '運用經濟學的分析方法與自利誘因模型，來研究政府制度、投票規則與政治人物如何運作的領域（又稱公共選擇）。',
    example: '例：分析多數決投票悖論、兩黨政見為何向中間靠攏、以及連任動機如何影響公共預算。'
  },
  {
    id: 'condorcet-paradox',
    termEn: 'Condorcet Paradox',
    termZh: '孔多塞悖論',
    definition: '在三個以上選項的民主投票中，兩兩多數決無法保證產生具備「遞移性」的社會偏好（可能出現 A 勝 B、B 勝 C、C 又勝 A 的循環）。',
    example: '例：當三派選民意見循環時，誰能決定投票順序（議程設定），誰就能讓自己偏好的方案勝出。'
  },
  {
    id: 'arrows-impossibility',
    termEn: "Arrow's Impossibility Theorem",
    termZh: '阿羅不可能定理',
    definition: '數學證明：沒有任何投票制度能同時滿足「一致同意、遞移性、無關選項獨立性（IIA）、無獨裁者」四項理想條件。',
    example: '例：多數決違反遞移性；波達積分制則會因「無關第三選項退出」而讓原本前兩名的勝負反轉。'
  },
  {
    id: 'median-voter-theorem',
    termEn: 'Median Voter Theorem',
    termZh: '中位數選民定理',
    definition: '當選民在單一連續軸線上選擇最接近自己偏好的政策時，多數決必會選出排在最中間的「中位數選民」所偏好的結果。',
    example: '例：兩黨為了贏得超過 50% 選票，政見往往會不斷向中間選民靠攏。'
  },
  {
    id: 'behavioral-economics',
    termEn: 'Behavioral Economics',
    termZh: '行為經濟學',
    definition: '將心理學對人類有限理性、認知偏誤、公平感與跨期拖延的洞見融入經濟學分析的新興領域。',
    example: '例：研究最後通牒賽局的公平直覺、401(k) 預設選項慣性與承諾儲蓄機制。'
  },
  {
    id: 'left-digit-bias',
    termEn: 'Left-Digit Bias',
    termZh: '左位數偏誤',
    definition: '消費者在評估價格或數值時，過度關注最左邊第一位數字，導致跨過整數位數時產生不成比例的反應。',
    example: '例：商品定價 $4.99 比 $5.00 賣得更好；二手車里程從 79,000 跳到 80,000 英里時價格出現斷崖暴跌。'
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
    id: 'q1',
    question:
      '1. 因為小艾有嚴重的家族遺傳病史，所以她主動購買了高額醫療保險；而家族身體健康的小傑則選擇不買保險。這是哪一種經濟現象的例子？',
    options: [
      { id: 'a', text: '道德風險（Moral Hazard）' },
      { id: 'b', text: '逆向選擇（Adverse Selection）' },
      { id: 'c', text: '訊號傳遞（Signaling）' },
      { id: 'd', text: '篩選機制（Screening）' }
    ],
    correctId: 'b',
    explanation:
      '小艾擁有保險公司不知道的「隱藏特徵（健康風險）」，高風險者更傾向投保、低風險者不投保，使投保族群品質惡化，這是典型的「逆向選擇」。'
  },
  {
    id: 'q2',
    question:
      '2. 喬治買了一張身故理賠 100 萬美元的壽險保單。買完保險後，他不再顧忌風險，放心投入他最愛的極限高空彈跳。這是哪一種現象的例子？',
    options: [
      { id: 'a', text: '道德風險（Moral Hazard）' },
      { id: 'b', text: '逆向選擇（Adverse Selection）' },
      { id: 'c', text: '訊號傳遞（Signaling）' },
      { id: 'd', text: '篩選機制（Screening）' }
    ],
    correctId: 'a',
    explanation:
      '在投保之後因為有保險兜底、監控不完美，導致個人改變行為去承擔更大風險（「隱藏行動」），這屬於「道德風險」。'
  },
  {
    id: 'q3',
    question:
      '3. 在核發醫療保單之前，克萊默保險公司強制要求所有申請人先接受健康檢查，並對已有重大病史者收取較高保費。這是哪一種機制？',
    options: [
      { id: 'a', text: '道德風險（Moral Hazard）' },
      { id: 'b', text: '逆向選擇（Adverse Selection）' },
      { id: 'c', text: '訊號傳遞（Signaling）' },
      { id: 'd', text: '篩選機制（Screening）' }
    ],
    correctId: 'd',
    explanation:
      '由「不知情方（保險公司）」主動採取健檢措施，以揭露申請人的私人健康資訊，稱為「篩選機制（Screening）」。'
  },
  {
    id: 'q4',
    question: '4. 孔多塞投票悖論（Condorcet Paradox）如何呼應阿羅不可能定理？它證明兩兩多數決：',
    options: [
      { id: 'a', text: '與「一致同意」原則相矛盾' },
      { id: 'b', text: '可能產生不具備「遞移性（Transitivity）」的社會偏好' },
      { id: 'c', text: '違反「無關選項獨立性（IIA）」' },
      { id: 'd', text: '會讓某位選民成為實質獨裁者' }
    ],
    correctId: 'b',
    explanation:
      '孔多塞悖論顯示，即使每位選民個人偏好都符合遞移性，彙總成多數決時仍可能出現 A 勝 B、B 勝 C、C 又勝 A 的循環，違反「遞移性」。'
  },
  {
    id: 'q5',
    question:
      '5. 兩位鎮長候選人正在辯論年度煙火預算。在 100 位選民中，有 40 人想花 $30,000、30 人想花 $10,000、30 人想花 $0。依中位數選民定理，哪個預算立場將勝出？',
    options: [
      { id: 'a', text: '$10,000' },
      { id: 'b', text: '$15,000' },
      { id: 'c', text: '$20,000' },
      { id: 'd', text: '$30,000' }
    ],
    correctId: 'a',
    explanation:
      '將 100 位選民由低到高排列：第 1–30 位偏好 $0，第 31–60 位偏好 $10,000，第 61–100 位偏好 $30,000。位於正中央的第 50／51 位中位數選民偏好 $10,000（即便 $30,000 是眾數，仍會以 40:60 敗給 $10,000）。'
  },
  {
    id: 'q6',
    question: '6. 行為經濟學中的「最後通牒賽局（Ultimatum Game）」實驗證明人們：',
    options: [
      { id: 'a', text: '對自身能力過度自信' },
      { id: 'b', text: '在策略互動中總是精準執行納許均衡' },
      { id: 'c', text: '在意公平，甚至願意犧牲自身利益來懲罰不公' },
      { id: 'd', text: '在跨期決策上容易前後不一致' }
    ],
    correctId: 'c',
    explanation:
      '傳統賽局理論預測 $99–$1 會被接受，但真實實驗中回應者常拒絕極低出價，寧可拿 $0 也要懲罰自私的提議者，顯示人們天生在意公平。'
  }
]

const selectedAnswers = computed(() => progress.value.quizAnswers || {})
const answeredCount = computed(() => Object.keys(selectedAnswers.value).length)
const correctCount = computed(() =>
  quizQuestions.filter((q) => selectedAnswers.value[q.id] === q.correctId).length
)

const chooseOption = (q: QuizQuestion, optId: string) => {
  const nextAnswers = { ...selectedAnswers.value, [q.id]: optId }
  const nextCorrect = quizQuestions.filter((item) => nextAnswers[item.id] === item.correctId).length
  saveQuizAnswer(q.id, optId, nextCorrect)
  emit('complete')
}

const problems = [
  {
    label: '習題 1：健保公司為了增加利潤而調漲保費，為什麼可能反而虧更多？',
    content:
      '假設一家健康保險公司原本每年收取 $5,000 家庭保費，總裁提議調漲到 $6,000 以提高利潤。\n\n【解析】\n① 會引發「逆向選擇（Adverse Selection）」問題。\n② 當保費調高到 $6,000，原本覺得自己身體健康、醫療需求低的家庭最容易選擇退保；留下來的投保人平均健康狀況會變得「更差」，平均理賠支出隨之攀升。\n③ 因此公司的利潤「不一定會增加」，甚至可能因為投保池嚴重惡化而陷入虧損螺旋。'
  },
  {
    label: '習題 2：三位好友用波達計數法選晚餐餐廳，中途兩家店關門竟然讓結果大翻盤？',
    content:
      '三位好友對四家餐廳的偏好依序為：\n• 瑞秋與羅斯：義式 > 中式 > 墨式 > 法式\n• 喬伊：中式 > 墨式 > 法式 > 義式\n\n【解析】\n(a) 四選一波達計數（4/3/2/1 分）：\n  • 義式 = 4 + 4 + 1 = 9 分\n  • 中式 = 3 + 3 + 4 = 10 分（勝出！）\n  • 墨式 = 2 + 2 + 3 = 7 分；法式 = 1 + 1 + 2 = 4 分。\n(b) 抵達前發現墨式與法式沒開，剩下義式與中式二選一（2/1 分）：\n  • 義式 = 2 + 2 + 1 = 5 分（反超勝出！）\n  • 中式 = 1 + 1 + 2 = 4 分。\n(c) 與阿羅不可能定理的關聯：兩個根本沒選上的「無關選項（墨式、法式）」消失後，居然讓義式與中式的勝負顛倒，證明波達計數法違反了「無關選項獨立性（IIA）」。'
  },
  {
    label: '習題 3：三位室友選電視劇——議程操縱與策略性投票',
    content:
      '三位室友偏好：\n• 錢德勒：NCIS > Glee > Homeland\n• 菲比：Glee > Homeland > NCIS\n• 莫妮卡：Homeland > NCIS > Glee\n\n【解析】\n(a) 波達計數法：三部劇各獲得 1 個第一、1 個第二、1 個第三，全部同為 6 分平手。\n(b) 莫妮卡提議先比 NCIS vs Glee，勝者再戰 Homeland：誠實投票下，第一輪 NCIS 勝 Glee（2:1），第二輪 Homeland 勝 NCIS（2:1），最終由莫妮卡最愛的 Homeland 勝出！\n(c) 錢德勒不該同意（他最討厭 Homeland），他會希望先比 Glee vs Homeland，讓勝者再戰 NCIS。\n(d) 若被迫接受莫妮卡的議程，錢德勒在第一輪可以「策略性謊報」改投 Glee，讓 Glee 晉級第二輪並以 2:1 擊敗 Homeland——雖然沒看到第一志願 NCIS，但成功避免了最討厭的 Homeland！'
  },
  {
    label: '習題 4：五位室友決定週末看幾部電影——多數決能達到公共財效率嗎？',
    content:
      '每片 DVD 租金 $15 由五人平分（每人每片付 $3）。五人對第 1–5 部電影的願付價格分別為：\n• 第 1 部：$14, $10, $8, $4, $2（總願付 $38 ≥ $15）\n• 第 2 部：$12, $8, $4, $2, $0（總願付 $26 ≥ $15）\n• 第 3 部：$10, $6, $2, $0, $0（總願付 $18 ≥ $15）\n• 第 4 部：$6, $2, $0, $0, $0（總願付 $8 < $15）\n\n【解析】\n(a) 社會效率最適數量：總剩餘極大化為「3 部電影」（前 3 部邊際社會利益均大於 $15）。\n(b) 每位室友各自最偏好的部數（個人願付 ≥ $3）：昆汀 4 部、史派克 3 部、雷利 2 部、馬丁 1 部、史蒂芬 0 部。\n(c) 中位數室友（雷利）偏好「2 部」。\n(d) 若針對「3 部 vs 2 部」投票：雷利、馬丁、史蒂芬三人偏好 2 部，以 3:2 擊敗 3 部！\n(e) 結論：中位數選民（2 部）能擊敗所有提案，證明多數決「無法保證」公共財供給達到社會效率（因為多數決忽略了昆汀與史派克對第 3 部電影的強烈偏好強度）。'
  },
  {
    label: '習題 5：一英里海灘上的兩家冰淇淋攤，最後會擺在哪裡？',
    content:
      '海灘長 1 英里，遊客均勻分佈且只向最近的攤販買冰。兩家攤販都想搶最多客人。\n\n【解析】\n兩家冰淇淋攤最終會緊緊相鄰，全部擠在「海灘正中央（0.5 英里處）」！只要任何一方偏離中點，另一方只要緊貼其靠中點的一側，就能囊括超過一半的遊客。這與「中位數選民定理」中兩大政黨不斷向中間選民靠攏的經濟邏輯完全一致（又稱霍特林模型 Hotelling Model）。'
  },
  {
    label: '習題 6：政府救助弱勢族群，該直接發「現金」還是提供「免費愛心餐」？',
    content:
      '從三個不同的經濟學視角剖析這項政策爭論：\n\n【解析】\n(a) 傳統理性消費者理論（支持發放現金）：受助者最了解自己的需求，現金讓他們能在預算線上自由選擇最需要的物資（房租、醫療或食物），效用高於強制指定食物。\n(b) 不對稱資訊視角（支持免費供餐）：政府無法分辨誰真的急需幫助、誰只是想領免費補助。設置免費食堂是一種「篩選機制（Screening）」，因為只有真正有需要的人願意花時間排隊領取簡樸餐點，能避免資源被濫用。\n(c) 行為經濟學視角（支持免費供餐）：若部分受助者有跨期不一致或自制力問題，現金可能被一時衝動花在菸酒或非必需品上；直接提供食物能確保基本溫飽，發揮保護與承諾效果。'
  }
]
</script>

<template>
  <section
    id="sec-assessment"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 lg:p-8 space-y-8"
  >
    <div>
      <div class="flex flex-wrap items-center gap-2 mb-1.5">
        <UBadge color="primary" variant="subtle" size="sm">複習與評量</UBadge>
        <UBadge color="success" variant="soft" size="sm">進度自動儲存</UBadge>
      </div>
      <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
        7. 核心概念字卡、隨堂測驗與應用習題
      </h2>
      <p class="text-xs sm:text-sm text-slate-500 dark:text-stone-400 mt-0.5">
        Key Concepts Flashcards, Quick Check Multiple Choice &amp; Problems
      </p>
    </div>

    <!-- 1. Flashcards -->
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
          <UIcon name="i-lucide-layers" class="text-indigo-600 dark:text-indigo-400 shrink-0" />
          核心概念字卡（點擊翻轉看白話定義與舉例）
        </h3>
        <span class="text-xs text-slate-500 dark:text-stone-400">共 {{ flashcards.length }} 張</span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          :class="
            flippedIds[card.id]
              ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/35 shadow-sm'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 hover:border-indigo-200 dark:hover:border-indigo-800/70 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="toggleCard(card.id)"
        >
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ card.termZh }}</div>
              <div class="text-xs font-medium text-indigo-700 dark:text-indigo-300 mt-0.5">{{ card.termEn }}</div>
            </div>
            <UIcon
              :name="flippedIds[card.id] ? 'i-lucide-eye' : 'i-lucide-rotate-cw'"
              class="text-slate-400 dark:text-stone-500 shrink-0 mt-0.5"
            />
          </div>

          <div v-if="flippedIds[card.id]" class="mt-3 pt-3 border-t border-indigo-200/70 dark:border-indigo-800/60 space-y-2 text-xs leading-relaxed">
            <p class="text-slate-800 dark:text-stone-200">{{ card.definition }}</p>
            <p class="text-slate-600 dark:text-stone-400 bg-white/80 dark:bg-stone-900/80 rounded-lg p-2 border border-indigo-100 dark:border-indigo-900/60">
              {{ card.example }}
            </p>
          </div>
          <div v-else class="mt-3 text-xs text-slate-400 dark:text-stone-500">
            點擊展開白話定義與生活實例 →
          </div>
        </button>
      </div>
    </div>

    <!-- 2. Quick Check Multiple Choice -->
    <div class="pt-6 border-t border-stone-200 dark:border-stone-800 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h3 class="text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
          <UIcon name="i-lucide-circle-check-big" class="text-emerald-600 dark:text-emerald-400 shrink-0" />
          隨堂測驗（Quick Check）
        </h3>
        <UBadge color="primary" variant="subtle" size="sm">
          已完成 {{ answeredCount }} / {{ quizQuestions.length }} 題 · 答對 {{ correctCount }} 題
        </UBadge>
      </div>

      <div class="space-y-4">
        <div
          v-for="q in quizQuestions"
          :key="q.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3"
        >
          <div class="text-xs sm:text-sm font-semibold text-slate-900 dark:text-stone-100 leading-relaxed">
            {{ q.question }}
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              v-for="opt in q.options"
              :key="opt.id"
              type="button"
              class="text-left rounded-lg border px-3 py-2.5 text-xs sm:text-sm transition-colors"
              :class="[
                selectedAnswers[q.id] === opt.id
                  ? opt.id === q.correctId
                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                    : 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold'
                  : selectedAnswers[q.id] && opt.id === q.correctId
                    ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                    : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/30'
              ]"
              @click="chooseOption(q, opt.id)"
            >
              <span class="font-mono font-bold uppercase mr-1.5">{{ opt.id }}.</span>
              {{ opt.text }}
            </button>
          </div>

          <div
            v-if="selectedAnswers[q.id]"
            class="rounded-lg p-3 text-xs leading-relaxed border"
            :class="
              selectedAnswers[q.id] === q.correctId
                ? 'bg-emerald-50/70 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800/70 text-emerald-900 dark:text-emerald-200'
                : 'bg-rose-50/70 dark:bg-rose-950/35 border-rose-200 dark:border-rose-800/70 text-rose-900 dark:text-rose-200'
            "
          >
            <strong>{{ selectedAnswers[q.id] === q.correctId ? '答對了！' : '再想想看：' }}</strong>
            {{ q.explanation }}
          </div>
        </div>
      </div>
    </div>

    <!-- 3. Problems and Applications -->
    <div class="pt-6 border-t border-stone-200 dark:border-stone-800 space-y-3">
      <h3 class="text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
        <UIcon name="i-lucide-book-open-check" class="text-amber-600 dark:text-amber-400 shrink-0" />
        精選應用習題（點擊展開逐步解析）
      </h3>
      <UAccordion :items="problems" type="multiple">
        <template #content="{ item }">
          <div class="pb-3 pt-1 px-1 text-xs sm:text-sm text-slate-700 dark:text-stone-300 whitespace-pre-line leading-relaxed">
            {{ item.content }}
          </div>
        </template>
      </UAccordion>
    </div>
  </section>
</template>
