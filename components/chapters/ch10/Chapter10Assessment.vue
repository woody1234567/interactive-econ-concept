<script setup lang="ts">
const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch10')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'externality',
    termEn: 'Externality',
    termZh: '外部性',
    definition: '一個人的經濟活動對旁觀者（第三者）的福祉造成影響，但雙方既未支付也未收到任何補償的現象。',
    example: '例：造紙廠排放戴奧辛危害周邊居民健康，或屋主修復古蹟讓路人免費欣賞美感。'
  },
  {
    id: 'negative-externality',
    termEn: 'Negative Externality',
    termZh: '負向外部性',
    definition: '當某項活動對旁觀者造成不利影響時，社會成本高於私人成本，導致自由市場的均衡產量「大於」社會最適產量。',
    example: '例：煉鋁廠排放黑煙、汽車廢氣、半夜吠叫的鄰居小狗。'
  },
  {
    id: 'positive-externality',
    termEn: 'Positive Externality',
    termZh: '正向外部性',
    definition: '當某項活動為旁觀者帶來額外好處時，社會價值高於私人價值，導致自由市場的均衡產量「小於」社會最適產量。',
    example: '例：教育帶來較低犯罪率與更理性選民、滅火器降低鄰居遭波及的火災風險。'
  },
  {
    id: 'internalizing',
    termEn: 'Internalizing the Externality',
    termZh: '內部化外部性',
    definition: '透過課稅、補貼、財產權或合併等方式改變誘因，讓買賣雙方在做決策時把自身行為對旁觀者的外部影響納入考量。',
    example: '例：對高污染鋁材課徵每噸等於外部成本的稅，使廠商與消費者看見完整的社會成本。'
  },
  {
    id: 'technology-spillover',
    termEn: 'Technology Spillover',
    termZh: '技術外溢',
    definition: '一家廠商的研發與生產活動所產生的新知識進入社會知識庫，讓其他廠商也能受惠的正向外部性。',
    example: '例：工業機器人或半導體研發帶動整體產業升級，政府常以專利保護或研發減稅因應。'
  },
  {
    id: 'command-and-control',
    termEn: 'Command-and-Control Policies',
    termZh: '命令與控制政策（直接管制）',
    definition: '政府直接以法令強制要求或禁止特定行為（如一律規定每家工廠減排相同量或強制裝設特定設備），往往資訊需求高且減排總成本較高。',
    example: '例：禁止傾倒有毒廢液入水源，或規定每家工廠年排污量一律不得超過 300 噸。'
  },
  {
    id: 'corrective-tax',
    termEn: 'Corrective Tax (Pigovian Tax)',
    termZh: '矯正稅（庇古稅）',
    definition: '針對具負向外部性的活動所課徵的稅，目的是誘導私人決策者承擔社會成本。不同於一般稅收，矯正稅在籌措財源的同時還能提高經濟效率。',
    example: '例：汽油稅同時對應塞車、事故與空污；碳稅則為每公噸二氧化碳定價。'
  },
  {
    id: 'tradable-permits',
    termEn: 'Tradable Pollution Permits',
    termZh: '可交易污染許可證',
    definition: '政府限定總污染上限並核發可自由買賣的排污許可證，讓減排成本低的廠商多減排並出售額度，最終以最低社會總成本達成環保目標。',
    example: '例：美國 1990 年《清潔空氣法》修正案建立的二氧化硫（SO₂）排放交易市場。'
  },
  {
    id: 'coase-theorem',
    termEn: 'Coase Theorem & Transaction Costs',
    termZh: '寇斯定理與交易成本',
    definition: '寇斯定理指出：只要私人能無成本地針對資源配置進行協商，無論初始財產權歸誰，都能自行解決外部性達到效率；但現實中的交易成本（律師費、協調成本）常讓私人談判破局。',
    example: '例：Dick 與鄰居 Jane 協商狗叫問題；但若工廠污染湖泊影響數百名漁夫，協調成本過高便需政府介入。'
  }
]

const flippedCards = ref<Record<string, boolean>>({})
function toggleCard(id: string) {
  flippedCards.value[id] = !flippedCards.value[id]
  emit('complete')
}

interface QuizQuestion {
  id: string
  question: string
  options: Array<{ id: string; text: string }>
  correctId: string
  explanation: string
}

const quizQuestions: QuizQuestion[] = [
  {
    id: 'q1',
    question: '1. 下列哪一個情境屬於「正向外部性（Positive Externality）」的例子？',
    options: [
      { id: 'a', text: 'a. Bob 幫 Hillary 修剪草坪並收取 $100 報酬' },
      { id: 'b', text: 'b. Bob 除草時割草機排出的廢氣讓鄰居 Kristen 必須吸入' },
      { id: 'c', text: 'c. Hillary 剛修剪整齊的草坪讓整個社區街景變得更賞心悅目' },
      { id: 'd', text: 'd. 鄰居們付錢給 Hillary，請她承諾定期修剪草坪' }
    ],
    correctId: 'c',
    explanation: '修剪整齊的草坪讓鄰居與路人免費享有更美觀的社區環境，且鄰居未支付任何補償，屬於典型的正向外部性。選項 a 與 d 皆有付費補償，選項 b 則是負向外部性。'
  },
  {
    id: 'q2',
    question: '2. 若某商品的生產過程會產生負向外部性，則社會成本曲線會位在供給曲線的 ________，且社會最適產量會 ________ 市場均衡產量。',
    options: [
      { id: 'a', text: 'a. 上方；大於' },
      { id: 'b', text: 'b. 上方；小於' },
      { id: 'c', text: 'c. 下方；大於' },
      { id: 'd', text: 'd. 下方；小於' }
    ],
    correctId: 'b',
    explanation: '負向外部性使每單位生產的社會成本 = 私人成本 + 外部成本，因此社會成本曲線位在私人供給曲線「上方」，與需求曲線交出的社會最適產量會「小於」市場均衡產量。'
  },
  {
    id: 'q3',
    question: '3. 當政府針對某具負向外部性的商品，課徵一筆正好等於每單位外部成本的矯正稅時，這會 ________ 消費者支付的價格，並使市場結果變得 ________ 效率。',
    options: [
      { id: 'a', text: 'a. 提高；更有效率' },
      { id: 'b', text: 'b. 提高；較無效率' },
      { id: 'c', text: 'c. 降低；更有效率' },
      { id: 'd', text: 'd. 降低；較無效率' }
    ],
    correctId: 'a',
    explanation: '矯正稅會使供給曲線向上平移至與社會成本曲線重合，因此消費者支付的價格上升、產量縮減至社會最適水準，消除了過度生產的無謂損失，使市場更有效率。'
  },
  {
    id: 'q4',
    question: '4. 關於「矯正稅（Corrective Taxes）」，下列哪一項敘述是【錯誤】的？',
    options: [
      { id: 'a', text: 'a. 經濟學家通常偏好矯正稅勝過命令與控制管制' },
      { id: 'b', text: 'b. 矯正稅能為政府帶來稅收' },
      { id: 'c', text: 'c. 矯正稅會像一般稅收一樣造成無謂損失' },
      { id: 'd', text: 'd. 矯正稅會減少該市場的交易數量' }
    ],
    correctId: 'c',
    explanation: '一般稅收會扭曲誘因並造成無謂損失；但矯正稅是為了糾正原本的負向外部性，將資源配置推向社會最適點，因此不但不造成無謂損失，反而能消除無謂損失、增進效率！'
  },
  {
    id: 'q5',
    question: '5. 政府拍賣 500 單位的污染許可證，每單位成交價為 $50，共籌得 $25,000 收入。這項政策等同於對每單位污染課徵多少金額的矯正稅？',
    options: [
      { id: 'a', text: 'a. $10' },
      { id: 'b', text: 'b. $50' },
      { id: 'c', text: 'c. $450' },
      { id: 'd', text: 'd. $500' }
    ],
    correctId: 'b',
    explanation: '在污染權市場上，限量 500 單位所決定的均衡價格為每單位 $50；若政府改為直接設定每單位 $50 的矯正稅，廠商在該價格下同樣會選擇排放 500 單位，兩者完全等價。'
  },
  {
    id: 'q6',
    question: '6. 在下列哪一種情況下，「寇斯定理（Coase Theorem）」將【不再適用】？',
    options: [
      { id: 'a', text: 'a. 兩方之間存在非常顯著的外部性' },
      { id: 'b', text: 'b. 法院系統嚴格執行所有私人契約' },
      { id: 'c', text: 'c. 高昂的交易成本使雙方難以進行協商' },
      { id: 'd', text: 'd. 雙方都完全了解外部性的大小與影響' }
    ],
    correctId: 'c',
    explanation: '寇斯定理成立的核心前提是「私人能無成本地進行協商並執行協議」。一旦交易成本（如律師費、翻譯費或龐大人數的協調成本）過高，私人協商就可能失敗，定理便無法適用。'
  }
]

function selectOption(q: QuizQuestion, optionId: string) {
  const nextAnswers = { ...progress.value.quizAnswers, [q.id]: optionId }
  const nextCorrect = quizQuestions.filter((item) => nextAnswers[item.id] === item.correctId).length
  saveQuizAnswer(q.id, optionId, nextCorrect)
  emit('complete')
}

const quizScore = computed(() => {
  return quizQuestions.filter((q) => progress.value.quizAnswers[q.id] === q.correctId).length
})

const answeredQuizCount = computed(() => {
  return quizQuestions.filter((q) => Boolean(progress.value.quizAnswers[q.id])).length
})

const problemItems = [
  {
    label: '習題 1：汽車防盜鎖（方向盤鎖）vs. 隱形 GPS 追蹤器（Lojack）的外部性比較',
    icon: 'i-lucide-car',
    content:
      '【題目】保護愛車防竊有兩種裝置：一是顯眼的方向盤鎖（讓小偷難以偷走你的車），二是隱藏式 GPS 追蹤器 Lojack（車被偷後警方能循線逮捕竊賊）。哪一種對其他車主造成負向外部性？哪一種帶來正向外部性？有何政策意涵？\n\n' +
      '【解答步驟】\n' +
      '1. 方向盤鎖（負向外部性）：小偷一眼就看到你的車上鎖，不會因此金盆洗手，反而轉而偷竊旁邊未上鎖的車輛，把失竊風險轉嫁給其他車主。\n' +
      '2. 隱形 GPS 追蹤器（正向外部性）：小偷事前不知道哪台車有裝，偷車後反而讓警方順藤摸瓜破獲整個竊車集團，大幅降低全體車主的失竊風險。\n' +
      '3. 政策意涵：由於市場會過度購買方向盤鎖、過少安裝隱形追蹤器，政府或保險公司可補貼隱形 GPS 追蹤器（或給予明顯保費折扣），以內部化其正向外部性。'
  },
  {
    label: '習題 2：社區劇院的雙重外部性（每張票 $5 交通成本 + $2 夜間治安效益）',
    icon: 'i-lucide-theater',
    content:
      '【題目】某劇團申請在社區興建新劇院。都市規劃師研究發現：(a) 劇院吸引車潮造成周邊每張門票 $5 的交通壅塞成本；(b) 夜間排練與散場人潮改善街道安全，帶來每張票 $2 的外部效益。請問社會最適產量與市場均衡有何不同？政府應採取什麼政策？\n\n' +
      '【解答步驟】\n' +
      '1. 交通壅塞屬於負向外部性（每張票外部成本 $5），使社會成本曲線高於私人供給曲線 $5。\n' +
      '2. 夜間治安改善屬於正向外部性（每張票外部效益 $2），使社會價值曲線高於私人需求曲線 $2。\n' +
      '3. 兩者抵銷後，每張票仍有「淨負向外部性 $3」（$5 − $2 = $3），因此自由市場的門票交易量會大於社會最適產量。\n' +
      '4. 最適政策：政府可對每張劇院門票課徵 $3 的矯正稅，即可讓市場均衡精準收斂至社會最適產量（你也可以回到上方第二節的「社區劇院」分頁親自驗證！）。'
  },
  {
    label: '習題 3：胡村（Whoville）Zlurp 飲料的私人自願減量 vs. $1 矯正稅',
    icon: 'i-lucide-cup-soda',
    content:
      '【題目】胡村居民對 Zlurp 飲料第 1–5 瓶的願付價格依序為 $5、$4、$3、$2、$1。每瓶私人成本為 $1.50（水平供給），每瓶污染外部成本為 $1.00。比較：(a) 無稅均衡、(b) 居民 Cindy 自願少喝 1 瓶、(c) 市長課徵 $1 矯正稅下的每人總剩餘。\n\n' +
      '【解答步驟】\n' +
      '1. 無稅市場：只要願付價格 ≥ $1.50 就會買，每人買 4 瓶。CS = (5−1.5)+(4−1.5)+(3−1.5)+(2−1.5) = $8.00；外部成本 = 4 × $1 = $4.00；每人總剩餘 = $8.00 − $4.00 = $4.00。\n' +
      '2. Cindy 自願少喝第 4 瓶：她個人少賺 $2.00 − $1.50 = $0.50 的消費者剩餘，但幫全村省下 $1.00 的污染成本，使全村總剩餘淨增 $0.50（對單一居民而言，她犧牲了自己而造福了大家）。\n' +
      '3. 市長課徵 $1 矯正稅：售價漲為 $2.50，每人改買 3 瓶。CS = (5−2.5)+(4−2.5)+(3−2.5) = $4.50；外部成本 = $3.00；政府稅收 = $3.00；每人總剩餘 = $4.50 + $3.00 − $3.00 = $4.50（比無稅時高出 $0.50，達到社會最適！）。'
  },
  {
    label: '習題 4：快樂谷（Happy Valley）三家工廠的可交易污染許可證計算',
    icon: 'i-lucide-factory',
    content:
      '【題目】快樂谷有三家工廠：A 廠原排污 70 單位（減排成本 $20/單位）、B 廠原排污 80 單位（減排成本 $25/單位）、C 廠原排污 50 單位（減排成本 $10/單位）。政府希望總排污從 200 降到 120 單位，發給每廠各 40 張可交易許可證。誰買誰賣？總減排成本是多少？若不准交易會貴多少？\n\n' +
      '【解答步驟】\n' +
      '1. 允許交易時：總共需減排 80 單位，由成本最低者優先減排。C 廠（$10）全部減排 50 單位並賣出全部 40 張許可證；A 廠（$20）減排剩下的 30 單位並自用 40 張許可證；B 廠（$25）完全不減排，向 C 廠買進 40 張許可證（共持 80 張）。\n' +
      '2. 允許交易總成本 = C 廠 (50 × $10) + A 廠 (30 × $20) + B 廠 ($0) = $500 + $600 = $1,100。\n' +
      '3. 若不准交易：A 廠需減 30 單位（$600）、B 廠需減 40 單位（$1,000）、C 廠需減 10 單位（$100），總成本 = $1,700。\n' +
      '4. 結論：不准交易會讓社會多花 $1,700 − $1,100 = $600 的冤枉錢！'
  }
]
</script>

<template>
  <section
    id="sec-assessment"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 space-y-6"
  >
    <div>
      <div class="flex flex-wrap items-center gap-2 mb-1">
        <UBadge color="primary" variant="subtle" size="sm">總複習 · 自我檢測</UBadge>
        <UBadge color="success" variant="soft" size="sm">
          測驗進度 {{ answeredQuizCount }} / {{ quizQuestions.length }}（答對 {{ quizScore }} 題）
        </UBadge>
      </div>
      <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
        重點概念字卡、隨堂測驗與應用習題
      </h2>
    </div>

    <!-- 1. Key Concepts Flashcards -->
    <div class="space-y-3">
      <div class="flex items-center justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200 flex items-center gap-2">
          <UIcon name="i-lucide-layers" class="size-4 text-indigo-600 dark:text-indigo-400" />
          重點概念字卡（點擊翻面檢視白話定義與實例）
        </h3>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all cursor-pointer min-h-[152px] flex flex-col justify-between gap-2"
          :class="
            flippedCards[card.id]
              ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/35'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 hover:border-indigo-200 dark:hover:border-indigo-800/70 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="toggleCard(card.id)"
        >
          <template v-if="!flippedCards[card.id]">
            <div class="space-y-1">
              <div class="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                {{ card.termEn }}
              </div>
              <div class="text-base font-bold text-slate-900 dark:text-stone-100">
                {{ card.termZh }}
              </div>
            </div>
            <div class="text-xs text-slate-500 dark:text-stone-400 flex items-center gap-1">
              <UIcon name="i-lucide-refresh-cw" class="size-3.5" />
              點擊翻看定義與生活例子
            </div>
          </template>
          <template v-else>
            <div class="space-y-1.5">
              <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300">
                {{ card.termZh }}（{{ card.termEn }}）
              </div>
              <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">{{ card.definition }}</p>
              <p class="text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50/80 dark:bg-emerald-950/40 rounded-lg px-2.5 py-1.5 leading-relaxed">
                {{ card.example }}
              </p>
            </div>
          </template>
        </button>
      </div>
    </div>

    <!-- 2. Quick Check Multiple Choice -->
    <div class="pt-4 border-t border-stone-200 dark:border-stone-800 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200 flex items-center gap-2">
          <UIcon name="i-lucide-check-square" class="size-4 text-emerald-600 dark:text-emerald-400" />
          隨堂選擇題（Quick Check）
        </h3>
        <span class="text-xs text-slate-500 dark:text-stone-400">作答紀錄會自動儲存在瀏覽器中</span>
      </div>

      <div class="space-y-4">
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
              class="text-left rounded-lg border px-3 py-2 text-xs sm:text-sm transition-colors cursor-pointer"
              :class="
                progress.quizAnswers[q.id] === opt.id
                  ? opt.id === q.correctId
                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                    : 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold'
                  : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
              "
              @click="selectOption(q, opt.id)"
            >
              {{ opt.text }}
            </button>
          </div>
          <div
            v-if="progress.quizAnswers[q.id]"
            class="rounded-lg p-3 text-xs leading-relaxed"
            :class="
              progress.quizAnswers[q.id] === q.correctId
                ? 'bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 text-emerald-900 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/70 text-rose-900 dark:text-rose-200'
            "
          >
            <strong class="mr-1">
              {{ progress.quizAnswers[q.id] === q.correctId ? '答對了！' : `再試一次（正確答案為 ${q.correctId}）：` }}
            </strong>
            {{ q.explanation }}
          </div>
        </div>
      </div>
    </div>

    <!-- 3. Problems and Applications -->
    <div class="pt-4 border-t border-stone-200 dark:border-stone-800 space-y-3">
      <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200 flex items-center gap-2">
        <UIcon name="i-lucide-book-open-check" class="size-4 text-amber-600 dark:text-amber-400" />
        精選應用習題與分步詳解
      </h3>
      <UAccordion :items="problemItems">
        <template #body="{ item }">
          <div class="whitespace-pre-line text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed pb-2">
            {{ item.content }}
          </div>
        </template>
      </UAccordion>
    </div>
  </section>
</template>
