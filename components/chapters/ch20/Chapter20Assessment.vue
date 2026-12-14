<script setup lang="ts">
import { computed, ref } from 'vue'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch20')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'poverty-rate',
    termEn: 'Poverty Rate',
    termZh: '貧窮率',
    definition: '家庭年所得低於官方設定的絕對標準（貧窮線）的人口佔總人口的百分比。',
    example: '例：2011 年美國貧窮率為 15.0%，表示約有 15% 的人口生活在對應家庭人數的貧窮線以下。'
  },
  {
    id: 'poverty-line',
    termEn: 'Poverty Line',
    termZh: '貧窮線',
    definition: '政府依家庭人數設定的絕對所得門檻（約為足夠溫飽飲食費用的 3 倍），每年隨物價水準調整。',
    example: '例：2011 年美國四口之家的貧窮線為 $23,021。'
  },
  {
    id: 'in-kind-transfers',
    termEn: 'In-Kind Transfers',
    termZh: '實物移轉',
    definition: '政府或慈善機構以商品或服務（而非現金）形式提供給貧窮者的補助。',
    example: '例：食物券（Food Stamps）、租屋補助券與政府醫療補助（Medicaid）。'
  },
  {
    id: 'life-cycle',
    termEn: 'Life Cycle',
    termZh: '生命週期',
    definition: '人一生中所得隨年齡呈現的可預測規律變化：年輕時偏低、約 50 歲達高峰、65 歲退休後驟降。',
    example: '例：大學生常借學貸、中年努力儲蓄、退休後動用積蓄，使各年齡層的消費比年所得平穩得多。'
  },
  {
    id: 'permanent-income',
    termEn: 'Permanent Income',
    termZh: '恆常所得',
    definition: '個人或家庭排除短暫衝擊後的正常或長期平均所得，是決定長期消費水準的核心依據。',
    example: '例：佛州柳橙農因單年霜害收入大減，但只要仰賴儲蓄或借貸，仍可維持與恆常所得相符的生活水準。'
  },
  {
    id: 'utilitarianism',
    termEn: 'Utilitarianism',
    termZh: '功利主義',
    definition: '主張政府應選擇能使社會全體成員「總效用」極大化的政策之政治哲學。',
    example: '例：因邊際效用遞減而支持某種程度的重分配，但考量誘因扭曲（漏水桶），反對完全平分所得。'
  },
  {
    id: 'utility',
    termEn: 'Utility',
    termZh: '效用',
    definition: '個人從自身處境與消費中獲得的快樂或滿足程度，是功利主義衡量福祉的核心指標。',
    example: '例：對年薪 $20,000 的人而言，多獲得 $1,000 帶來的額外效用通常高於年薪 $80,000 的人。'
  },
  {
    id: 'liberalism',
    termEn: 'Liberalism',
    termZh: '自由主義（羅爾斯學派）',
    definition: '主張政府應採取「無知之幕」背後公正觀察者會認同的正義政策之政治哲學。',
    example: '例：假設出生前不知自己會是富人或窮人，因此支持建立強而有力的底層保障。'
  },
  {
    id: 'maximin-criterion',
    termEn: 'Maximin Criterion',
    termZh: '極大化最小值準則',
    definition: '羅爾斯提出的分配準則：政府政策應以「極大化社會中處境最差者的福祉」為首要目標。',
    example: '例：比較兩種制度時，優先選擇讓最底層家庭所得較高的方案，但仍容許有助於激勵生產的差距。'
  },
  {
    id: 'social-insurance',
    termEn: 'Social Insurance',
    termZh: '社會保險',
    definition: '旨在保護人們免於遭遇不利事件風險的政府政策；從無知之幕視角看，所得重分配即是一種保險。',
    example: '例：就像屋主購買火災險，社會透過累進稅與福利保障，替每個人投保「出生在貧困家庭」的風險。'
  },
  {
    id: 'libertarianism',
    termEn: 'Libertarianism',
    termZh: '自由至上主義',
    definition: '主張政府僅應懲罰犯罪與執行自願契約，而不應為了特定分配結果強制進行所得重分配。',
    example: '例：諾齊克強調「機會均等」與「程序正義」，只要沒有偷竊詐欺，自願交易產生的差距即屬公平。'
  },
  {
    id: 'welfare',
    termEn: 'Welfare',
    termZh: '社會福利',
    definition: '政府用來補助有特定需求（如扶養幼童或身心障礙）之低所得家庭的各項計畫統稱。',
    example: '例：貧困家庭臨時援助（TANF）與補充保障收入（SSI）。'
  },
  {
    id: 'negative-income-tax',
    termEn: 'Negative Income Tax',
    termZh: '負所得稅',
    definition: '向高所得家庭課稅、並直接向低所得家庭發放現金補貼（「繳負稅」）的一體化稅制。',
    example: '例：若公式為 (1/3 × 所得) − $10,000，年所得 $15,000 的家庭應繳 -$5,000，即領取 $5,000 支票。'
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
    id: 'ch20-q1',
    question: '1. 在美國的所得分配中，最窮的五分之一（後 20%）家庭約賺取全國總所得的多少百分比，而最富的五分之一（前 20%）約賺取多少百分比？',
    options: [
      { id: 'a', text: '約 2% 與 65%' },
      { id: 'b', text: '約 4% 與 45%' },
      { id: 'c', text: '約 10% 與 35%' },
      { id: 'd', text: '約 15% 與 25%' }
    ],
    correctId: 'b',
    explanation: '近數十年來，美國後 20% 家庭約佔全國總所得的 4%–5%（2011 年為 3.8%），前 20% 約佔 40%–50%（2011 年為 48.9%），最接近「4% 與 45%」。'
  },
  {
    id: 'ch20-q2',
    question: '2. 當我們把各國的所得不均程度做國際比較時，美國的位置屬於下列何者？',
    options: [
      { id: 'a', text: '全世界所得分配最平均的國家之一' },
      { id: 'b', text: '全世界所得分配最不平均的國家之一' },
      { id: 'c', text: '比多數已開發國家平均，但比許多開發中國家不均' },
      { id: 'd', text: '比多數已開發國家不均，但比許多開發中國家平均' }
    ],
    correctId: 'd',
    explanation: '美國前 20% 與後 20% 的倍數（約 8.5 倍）高於日本（3.4）、德國（4.3）等已開發國家，但明顯低於巴西（17.6）、南非（20.2）等開發中國家。'
  },
  {
    id: 'ch20-q3',
    question: '3. 功利主義者認為，只要符合下列哪項條件，把所得從富人重分配給窮人就是值得的？',
    options: [
      { id: 'a', text: '社會中處境最差的人能從中受惠' },
      { id: 'b', text: '繳稅出資的富人自己同意這項政策' },
      { id: 'c', text: '每個人稅後的所得正好等於其邊際產量' },
      { id: 'd', text: '對工作誘因造成的扭曲損失（漏水）不至於過大' }
    ],
    correctId: 'd',
    explanation: '功利主義者在「邊際效用遞減帶來的好處」與「誘因扭曲造成的漏水損失」之間做權衡；只要誘因扭曲不至於過大而使總效用下降，重分配就是值得的。'
  },
  {
    id: 'ch20-q4',
    question: '4. 羅爾斯提出「無知之幕」背後的「原初立場」思想實驗，最主要是為了突顯哪一項事實？',
    options: [
      { id: 'a', text: '大多數窮人不知道如何找好工作來脫貧' },
      { id: 'b', text: '每個人出生在社會的哪個階層，很大程度上取決於運氣' },
      { id: 'c', text: '富人擁有的錢多到根本不知道怎麼花完' },
      { id: 'd', text: '唯有每個人起點完全相同時，市場結果才有效率' }
    ],
    correctId: 'b',
    explanation: '無知之幕讓我們抽離既得利益，正視出身背景與天賦充滿運氣成分，進而客觀思考什麼樣的社會制度與安全網才是公平的。'
  },
  {
    id: 'ch20-q5',
    question: '5. 下列哪一項最準確地描述了「負所得稅（Negative Income Tax）」政策？',
    options: [
      { id: 'a', text: '低所得個人直接從政府領取現金移轉補貼' },
      { id: 'b', text: '政府可以在完全不扭曲任何誘因的情況下籌集稅收' },
      { id: 'c', text: '每個人繳的稅都比傳統所得稅更少' },
      { id: 'd', text: '部分納稅人落在拉弗曲線的錯誤那一側' }
    ],
    correctId: 'a',
    explanation: '負所得稅透過統一公式讓高所得者繳稅、低所得者「繳負稅」，也就是直接由政府發放現金補貼給低所得家庭。'
  },
  {
    id: 'ch20-q6',
    question: '6. 如果一項反貧窮計畫的補助金額會隨著個人所得增加而逐步取消（遞減），該計畫會產生什麼效果？',
    options: [
      { id: 'a', text: '鼓勵窮人投入更多工時與努力' },
      { id: 'b', text: '導致非技術勞動市場出現超額供給' },
      { id: 'c', text: '提高窮人面對的有效邊際稅率' },
      { id: 'd', text: '比普及所有人的計畫花費更多政府預算' }
    ],
    correctId: 'c',
    explanation: '每多賺 1 美元就損失部分福利補助，等同於對新增所得課稅，大幅提高了窮人實際面對的有效邊際稅率，進而削弱工作誘因。'
  }
]

const selectAnswer = (q: QuizQuestion, optId: string) => {
  const nextAnswers = { ...progress.value.quizAnswers, [q.id]: optId }
  const nextCorrect = quizQuestions.filter((item) => nextAnswers[item.id] === item.correctId).length
  saveQuizAnswer(q.id, optId, nextCorrect)
  emit('complete')
}

const correctCount = computed(() =>
  quizQuestions.filter((q) => progress.value.quizAnswers[q.id] === q.correctId).length
)

const problems = [
  {
    label: '習題 1：兩個社群的貧富差距與貧窮比較（羅爾斯會選哪一個？）',
    content:
      '【題目】甲社群有 10 戶年所得 $100,000、10 戶年所得 $20,000；乙社群有 10 戶年所得 $200,000、10 戶年所得 $22,000。\n\n【分步解析】\n(1) 所得不均比較：甲社群高低倍數為 5 倍（$100k ÷ $20k），乙社群為 9.1 倍（$200k ÷ $22k），因此「乙社群」分配較不均。\n(2) 貧窮嚴重度：貧窮線為絕對標準，甲社群底層僅 $20,000（低於乙社群的 $22,000），因此「甲社群」的貧窮問題較嚴重。\n(3) 羅爾斯選擇：依 Maximin 準則只看最差處境，乙社群底層 $22,000 > $20,000，故羅爾斯偏好乙社群。'
  },
  {
    label: '習題 2：「漏水桶」比喻中的漏水來源與政策立場差異',
    content:
      '【題目】在美國重分配體系中，哪些因素會造成「水桶漏水」？相信水桶很漏 vs. 不太漏的人，政策立場會有何不同？\n\n【分步解析】\n(1) 漏水來源：包含政府徵稅與發放福利的行政管理成本、高所得稅率對工作與投資的負面誘因（無謂損失），以及福利隨所得遞減造成的高有效邊際稅率，削弱低所得者的工作意願。\n(2) 立場差異：若決策者認為水桶「漏水嚴重」（誘因扭曲大），便會主張較少重分配以保護經濟大餅；反之，若認為漏水輕微，則會支持較積極的重分配政策。'
  },
  {
    label: '習題 3：十人社會的三派哲學對決',
    content:
      '【題目】十人社會有兩種可能分配：方案甲為 9 人各 $30,000、1 人 $10,000；方案乙為 10 人全部各 $25,000。功利主義、羅爾斯與諾齊克各怎麼看？\n\n【分步解析】\n(1) 功利主義：若從方案甲重分配，因邊際效用遞減，給 $10,000 者加錢帶來的效用增幅大於富人減錢的損失；但須比較改採方案乙時總所得減少 $30,000 的代價是否過大。\n(2) 羅爾斯：方案乙將最差者的所得從 $10,000 提高到 $25,000，完全符合極大化最小值準則，故認為方案乙更公平。\n(3) 諾齊克：拒絕僅憑數字結果評斷公平；只要方案甲是透過自願交換、沒有偷竊詐欺而形成，政府便無權強制改為方案乙。'
  },
  {
    label: '習題 4：政府花 $10,000 提供醫療補助（Medicaid），該如何評價？',
    content:
      '【題目】假設醫療補助每位受惠家庭花費政府 $10,000（四口之家貧窮線約 $23,000）。若改發 $10,000 現金，多數貧窮家庭會全數拿去買醫療保險嗎？這對量測貧窮與政策選擇有何啟示？\n\n【分步解析】\n(1) 消費選擇：對年所得低於 $23,000 的家庭而言，食物、房租、暖氣與育兒可能更迫切，拿到 $10,000 現金後大多不會全額買保單。\n(2) 量測啟示：這意味著受惠者對這份醫療補助的主觀價值「低於」政府付出的 $10,000 成本；直接按政府成本計入所得，可能會過度低估真實貧窮率。\n(3) 政策啟示：支持現金者會據此主張「發 $10,000 現金能帶給窮人更大滿足」；支持實物者則認為醫療保障具有社會價值，仍應確保弱勢者獲得基本照護。'
  },
  {
    label: '習題 5：比較傳統福利（TANF）與勞動所得稅收抵免（EITC）對勞動供給的影響',
    content:
      '【題目】TANF 在低所得母親多賺 1 美元時會減少補助，而 EITC 在所得起初增加時反而提高退稅補助。兩者對勞動供給影響有何不同？若廢除 TANF 全改為 EITC 會有什麼缺點？\n\n【分步解析】\n(1) TANF：因補助隨收入遞減，等同課徵高有效邊際稅率，降低低所得母親外出工作的誘因（減少勞動供給）。\n(2) EITC：在初期階段（Phase-in），多工作反而領更多退稅，等同提高實質時薪，能鼓勵原本不工作的人進入勞動市場（增加勞動供給）。\n(3) 全面取代的缺點：EITC 只補助「有工作收入」的人，若完全廢除 TANF，將使因失業、照顧嬰幼兒、生病或身心障礙而無法工作的極端弱勢家庭失去最後一道安全網。'
  }
]
</script>

<template>
  <section id="sec-assessment" class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6">
    <div>
      <UBadge color="primary" variant="subtle" size="sm" class="mb-1.5">
        學習檢核 · 觀念鞏固
      </UBadge>
      <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
        六、核心名詞字卡、隨堂測驗與應用習題
      </h2>
    </div>

    <!-- 1. Flashcards -->
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
          核心名詞翻轉字卡（點擊卡片查看定義與生活實例）
        </h3>
        <span class="text-xs text-slate-500 dark:text-stone-400">共 {{ flashcards.length }} 張</span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all cursor-pointer min-h-[132px] flex flex-col justify-between"
          :class="
            flippedIds[card.id]
              ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/35'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 hover:border-indigo-300 dark:hover:border-indigo-700'
          "
          @click="toggleCard(card.id)"
        >
          <div v-if="!flippedIds[card.id]" class="space-y-1.5">
            <div class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">
              {{ card.termEn }}
            </div>
            <div class="text-base font-bold text-slate-900 dark:text-stone-100">
              {{ card.termZh }}
            </div>
            <div class="text-xs text-slate-500 dark:text-stone-400 pt-2 flex items-center gap-1">
              <UIcon name="i-lucide-rotate-cw" class="w-3.5 h-3.5" />
              點擊翻面查看解釋
            </div>
          </div>
          <div v-else class="space-y-2">
            <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300">
              {{ card.termZh }}（{{ card.termEn }}）
            </div>
            <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">{{ card.definition }}</p>
            <p class="text-xs text-slate-600 dark:text-stone-400 bg-white/80 dark:bg-stone-900/80 rounded-lg p-2 border border-indigo-100 dark:border-indigo-900/60">
              {{ card.example }}
            </p>
          </div>
        </button>
      </div>
    </div>

    <!-- 2. Quick Check Multiple Choice -->
    <div class="space-y-4 pt-2 border-t border-stone-200 dark:border-stone-800">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
          隨堂單選測驗（即時批改與進度儲存）
        </h3>
        <UBadge :color="correctCount === quizQuestions.length ? 'success' : 'primary'" variant="soft">
          答對 {{ correctCount }} / {{ quizQuestions.length }} 題
        </UBadge>
      </div>

      <div class="space-y-4">
        <div
          v-for="q in quizQuestions"
          :key="q.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3"
        >
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100 leading-relaxed">
            {{ q.question }}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              v-for="opt in q.options"
              :key="opt.id"
              type="button"
              class="text-left rounded-lg border px-3 py-2.5 text-xs sm:text-sm transition-all cursor-pointer"
              :class="
                progress.quizAnswers[q.id] === opt.id
                  ? opt.id === q.correctId
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                    : 'border-rose-500 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold'
                  : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
              "
              @click="selectAnswer(q, opt.id)"
            >
              <span class="font-mono font-bold uppercase mr-1.5">{{ opt.id }}.</span>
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
            <strong>{{ progress.quizAnswers[q.id] === q.correctId ? '答對了！' : '再想想看：' }}</strong>
            {{ q.explanation }}
          </div>
        </div>
      </div>
    </div>

    <!-- 3. Problems and Applications -->
    <div class="space-y-3 pt-2 border-t border-stone-200 dark:border-stone-800">
      <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
        應用習題與分步解析
      </h3>
      <UAccordion :items="problems" type="multiple">
        <template #body="{ item }">
          <div class="whitespace-pre-line text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed bg-stone-50/70 dark:bg-stone-800/60 rounded-lg p-3.5 border border-stone-200 dark:border-stone-800">
            {{ item.content }}
          </div>
        </template>
      </UAccordion>
    </div>
  </section>
</template>
