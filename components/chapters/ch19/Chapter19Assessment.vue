<script setup lang="ts">
import { computed, ref } from 'vue'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch19')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'compensating-differential',
    termEn: 'Compensating Differential',
    termZh: '補償性工資差異',
    definition: '為了抵銷不同工作在非金錢特性（如安全、舒適度、作息、樂趣）上的差異，在市場中自然形成的工資差額。',
    example: '例：煤礦工、大夜班作業員或凌晨垃圾車清潔員，比同教育水準的輕鬆日班工作領取更高時薪。'
  },
  {
    id: 'human-capital',
    termEn: 'Human Capital',
    termZh: '人力資本',
    definition: '累積在人身上的投資總和，包含學校教育與在職訓練；透過現在投入資源來提升未來的生產力。',
    example: '例：念四年大學、學習程式開發技能、或在企業接受專業培訓，與個人緊密相連。'
  },
  {
    id: 'signaling',
    termEn: 'Signaling Theory of Education',
    termZh: '教育訊號理論',
    definition: '認為教育本身未必大幅提升生產力，而是高能力者用來向雇主證明自身天生能力的篩選訊號。',
    example: '例：顧問公司錄用數學系畢業生，雖工作用不到高等微積分，但相信能念完數學系的人很聰明。'
  },
  {
    id: 'superstar',
    termEn: 'Superstar Phenomenon',
    termZh: '超級巨星現象',
    definition: '當所有顧客都想消費最強者，且科技讓最強者能以低成本同時服務全市場時，頂尖人士賺取天價收入的現象。',
    example: '例：電影明星、流行歌手與職業網球巨星；相反地，木匠與牙醫因無法大量複製而無超級巨星。'
  },
  {
    id: 'union',
    termEn: 'Union',
    termZh: '工會',
    definition: '代表勞工與雇主集體協商工資與勞動條件的勞工組織，常使工會成員工資高於市場均衡水準。',
    example: '例：實證研究顯示，工會勞工的薪資通常比條件相近的非工會勞工高出 10% 至 20%。'
  },
  {
    id: 'strike',
    termEn: 'Strike',
    termZh: '罷工',
    definition: '由工會發起、有組織地向企業撤回勞動供給的集體行動，是工會爭取更高工資的重要談判籌碼。',
    example: '例：航空公司機師工會或汽車廠工會在薪資談判破裂時發起集體停工。'
  },
  {
    id: 'efficiency-wages',
    termEn: 'Efficiency Wages',
    termZh: '效率工資',
    definition: '企業自願支付高於市場均衡水準的工資，藉此提高員工生產力、降低離職率並吸引高素質人才。',
    example: '例：某製造商明知付較低薪水也招得到人，仍自願開出當地兩倍薪資以提升員工忠誠度與效率。'
  },
  {
    id: 'discrimination',
    termEn: 'Discrimination',
    termZh: '歧視',
    definition: '市場對條件相似、僅在種族、族群、性別、年齡或其他個人特徵上不同的個體，提供不同機會與待遇。',
    example: '例：條件完全相同的履歷僅因姓名暗示不同族裔，在求職市場獲得截然不同的面試回電率。'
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
    id: 'ch19-q1',
    question: '1. Ricky 辭去高中數學老師的工作，回到學校進修最新的程式設計技術，畢業後在軟體公司找到一份薪水更高的工作。這是以下哪種概念的例子？',
    options: [
      { id: 'a', text: '補償性工資差異（Compensating Differential）' },
      { id: 'b', text: '人力資本（Human Capital）' },
      { id: 'c', text: '訊號（Signaling）' },
      { id: 'd', text: '效率工資（Efficiency Wages）' }
    ],
    correctId: 'b',
    explanation: 'Ricky 投入時間與資源學習實用的新程式技能，直接提升了自己的生產力與薪資，這是典型的人力資本投資。'
  },
  {
    id: 'ch19-q2',
    question: '2. Lucy 和 Ethel 在同一家百貨公司工作。負責在門口微笑迎賓的 Lucy，薪水比負責打掃廁所的 Ethel 低。這種薪資差異最符合哪種概念？',
    options: [
      { id: 'a', text: '補償性工資差異（Compensating Differential）' },
      { id: 'b', text: '人力資本（Human Capital）' },
      { id: 'c', text: '訊號（Signaling）' },
      { id: 'd', text: '效率工資（Efficiency Wages）' }
    ],
    correctId: 'a',
    explanation: '打掃廁所比迎賓更辛苦且不愉快，雇主必須支付較高薪水來抵銷工作環境的非金錢不適感，屬於補償性工資差異。'
  },
  {
    id: 'ch19-q3',
    question: '3. Fred 經營一家小型製造廠。即使他開出較低薪水也能輕易招滿員工，他仍自願支付當地同業兩倍的薪水，因為他相信高薪能讓員工更忠誠、更賣力。這是哪種概念？',
    options: [
      { id: 'a', text: '補償性工資差異（Compensating Differential）' },
      { id: 'b', text: '人力資本（Human Capital）' },
      { id: 'c', text: '訊號（Signaling）' },
      { id: 'd', text: '效率工資（Efficiency Wages）' }
    ],
    correctId: 'd',
    explanation: '企業自願支付高於市場均衡的薪資，以換取更低離職率、更高努力度與更佳員工素質，這就是效率工資理論。'
  },
  {
    id: 'ch19-q4',
    question: '4. 一家商業顧問公司錄用了大學主修數學的 Vivian。她的新工作完全用不到大學學的數學知識，但公司認為「能從數學系順利畢業的人一定很聰明」。這是哪種概念？',
    options: [
      { id: 'a', text: '補償性工資差異（Compensating Differential）' },
      { id: 'b', text: '人力資本（Human Capital）' },
      { id: 'c', text: '訊號（Signaling）' },
      { id: 'd', text: '效率工資（Efficiency Wages）' }
    ],
    correctId: 'c',
    explanation: '這份工作不需要數學知識本身，學位扮演的是向雇主傳達「天生能力優異」的篩選訊號（Signaling）。'
  },
  {
    id: 'ch19-q5',
    question: '5. 經濟學家很難僅從各族群的平均薪資數據，直接精準衡量勞動市場中的歧視程度，最主要的原因是什麼？',
    options: [
      { id: 'a', text: '工資統計數據高度機密，研究者無法取得' },
      { id: 'b', text: '企業為了隱瞞歧視，普遍向政府謊報員工薪資' },
      { id: 'c', text: '不同族群的勞工在個人特質（如學歷、年資）與從事的工作類型上本就存在差異' },
      { id: 'd', text: '所有族群都適用同一套最低工資法規' }
    ],
    correctId: 'c',
    explanation: '原始薪資差距混雜了教育程度、學校品質、工作經驗與職業補償性差異等因素，必須控制這些變數才能分離出歧視效果。'
  },
  {
    id: 'ch19-q6',
    question: '6. 在廠商可自由進出市場的完全競爭環境中，市場競爭的「利潤動機」傾向於自動消除哪一種來源造成的工資歧視？',
    options: [
      { id: 'a', text: '雇主歧視（Employers）' },
      { id: 'b', text: '顧客歧視（Customers）' },
      { id: 'c', text: '政府歧視（Government）' },
      { id: 'd', text: '以上皆是' }
    ],
    correctId: 'a',
    explanation: '自由競爭與利潤動機是雇主歧視的天然解藥，因為不歧視的廠商能以較低成本勝出；但若歧視來自顧客偏見或政府法規，競爭市場無法自行消除。'
  }
]

const selectOption = (q: QuizQuestion, optionId: string) => {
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

const problems = [
  {
    label: '應用題 1：為什麼大學生願意做無薪或低薪的暑期實習？',
    content:
      '(1) 機會成本：接受無薪實習的機會成本，是學生放棄去從事其他有薪暑期打工（例如餐廳、零售或家教）本來可以賺到的薪水。\n(2) 為什麼仍願意做？實習能累積寶貴的「人力資本」（實務經驗、人脈與技能），同時也向未來雇主釋放強烈的正向「訊號」（展現對該產業的熱情與能力），屬於以短期低薪換取長期回報的投資。\n(3) 未來收入比較：曾做過實習的畢業生，長期職涯薪資通常高於只做高薪但無技能累積之暑期打工的同儕——這可視為對當初放棄短期薪資的補償性報酬。'
  },
  {
    label: '應用題 2：為什麼單一最低工資對「青少年」市場的扭曲大於「成年人」？',
    content:
      '理由一：青少年通常教育程度與工作經驗較少，其邊際產出價值與市場均衡工資較低，因此單一法定最低工資對青少年市場更容易「具約束力（高於均衡）」，造成較大比例的失業。\n理由二：青少年的勞動需求與供給通常較具彈性（企業更容易用機器或有經驗的成人取代青少年），因此相同幅度的工資上調，會導致青少年就業量大幅萎縮。這也是部分經濟學家主張為青少年設立較低「次最低工資（Subminimum Wage）」的原因。'
  },
  {
    label: '應用題 3：如果大學規定所有科系教授「同薪」，經濟學教授為何授課時數較少？',
    content:
      '經濟學教授在大學以外（如金融業、顧問業、科技業）有極高薪的就業選擇，因此市場均衡薪資高於部分其他學科。如果學校硬性規定所有系所教授領取相同薪水，為了留住經濟學教授，學校就必須提供「非金錢條件」作為補償——例如減輕授課時數或增加研究經費。這正是補償性工資差異的反向應用：既然金錢薪資被鎖死，就用更好的工作條件來達成均衡。'
  },
  {
    label: '應用題 4：一百多年前「錄音技術」的發明，如何改變頂尖與普通音樂家的收入？',
    content:
      '在錄音設備發明之前，聽眾只能到現場聽音樂會，頂尖音樂家一次能服務的觀眾極有限，因此各地的普通樂師都能在當地茶館、劇院穩定謀生。\n錄音技術發明後，音樂市場突然同時滿足超級巨星的兩大條件：聽眾都想聽最強演奏家，且唱片能以極低成本複製給百萬人。結果是：頂尖音樂家躍升為「超級巨星」、收入暴增；但許多普通音樂家因為聽眾改買頂尖明星的唱片，收入反而下滑甚至被迫轉行。'
  },
  {
    label: '應用題 5：教師績效薪資（Merit Pay）的利弊，以及為何學區會開出高於鄰近地區的薪水？',
    content:
      '(1) 績效薪資的優點：能直接激勵教師提升教學品質，並吸引高能力的優秀人才投入教育界。\n(2) 反對與挑戰：較資深或表現平平的教師可能反對；最大實務挑戰在於「如何客觀衡量教學績效」——若只看標準化考試分數，可能導致教師只教考試技巧而忽略學生創意與品格培養。\n(3) 為何學區自願付高於鄰區的薪水？這是「效率工資」策略：吸引最頂尖的老師前來應徵、降低優秀教師跳槽率，並激勵老師更用心教學。'
  },
  {
    label: '應用題 6：前聯準會主席葛林斯潘（Alan Greenspan）1960 年代專雇女性經濟學家的商業策略',
    content:
      '1960 年代多數顧問公司歧視女性經濟學家，導致優秀女性經濟學家的市場薪資被嚴重低估。葛林斯潘經營顧問公司時表示：「我一向平等看待男女，而且正因為別人不這麼做，優秀的女性經濟學家比男性更便宜。」\n(1) 這完全是「利潤極大化」的理性商業行為，同時也客觀上為受歧視的女性創造了機會。\n(2) 若越來越多雇主效法，對女性經濟學家的需求上升、男性需求相對下降，最終將消除男女薪資差距。\n(3) 其他公司當時沒有跟進，可能是因為雇主自身帶有強烈偏見、害怕得罪有偏見的企業客戶（顧客歧視），或受限於當時的職場文化慣性。'
  }
]
</script>

<template>
  <section
    id="sec-assessment"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 space-y-8"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="success" variant="subtle" size="sm">學習檢核 · 記憶與應用</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">
            隨堂測驗：{{ correctCount }} / {{ quizQuestions.length }} 答對（已作答 {{ answeredCount }} 題）
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          核心概念字卡、隨堂選擇測驗與生活應用題
        </h2>
      </div>
    </div>

    <!-- 1. Flashcards -->
    <div class="space-y-3">
      <div class="flex items-center justify-between gap-2">
        <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">一、核心概念互動字卡（點擊翻面）</h3>
        <span class="text-xs text-slate-500 dark:text-stone-400">共 {{ flashcards.length }} 張</span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all cursor-pointer min-h-[140px] flex flex-col justify-between"
          :class="
            flippedIds[card.id]
              ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/60 dark:bg-indigo-950/40 shadow-sm'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="toggleCard(card.id)"
        >
          <template v-if="!flippedIds[card.id]">
            <div>
              <div class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">{{ card.termEn }}</div>
              <div class="text-base font-bold text-slate-900 dark:text-stone-100">{{ card.termZh }}</div>
            </div>
            <div class="text-xs text-slate-400 dark:text-stone-500 flex items-center gap-1 pt-3">
              <UIcon name="i-lucide-rotate-cw" class="size-3.5" />
              <span>點擊查看白話定義與實例</span>
            </div>
          </template>
          <template v-else>
            <div class="space-y-2">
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

    <!-- 2. Quick Check Multiple Choice -->
    <div class="space-y-4">
      <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">二、隨堂選擇測驗（即時回饋並自動存檔）</h3>
      <div class="space-y-4">
        <div
          v-for="q in quizQuestions"
          :key="q.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3"
        >
          <div class="text-sm font-semibold text-slate-900 dark:text-stone-100 leading-relaxed">
            {{ q.question }}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              v-for="opt in q.options"
              :key="opt.id"
              type="button"
              class="text-left rounded-lg border px-3 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer"
              :class="[
                progress.quizAnswers[q.id] === opt.id
                  ? opt.id === q.correctId
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                    : 'border-rose-500 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold'
                  : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
              ]"
              @click="selectOption(q, opt.id)"
            >
              <span class="uppercase font-bold mr-1.5">{{ opt.id }}.</span>
              {{ opt.text }}
            </button>
          </div>
          <UAlert
            v-if="progress.quizAnswers[q.id]"
            :color="progress.quizAnswers[q.id] === q.correctId ? 'success' : 'error'"
            variant="soft"
            :icon="progress.quizAnswers[q.id] === q.correctId ? 'i-lucide-check-circle-2' : 'i-lucide-x-circle'"
            :title="progress.quizAnswers[q.id] === q.correctId ? '答對了！' : `再想一下（正確答案為 ${q.correctId.toUpperCase()}）`"
            :description="q.explanation"
          />
        </div>
      </div>
    </div>

    <!-- 3. Problems and Applications -->
    <div class="space-y-3">
      <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">三、生活應用與思考題（點擊展開詳解）</h3>
      <UAccordion :items="problems" type="multiple">
        <template #body="{ item }">
          <div class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed whitespace-pre-line pb-2">
            {{ item.content }}
          </div>
        </template>
      </UAccordion>
    </div>
  </section>
</template>
