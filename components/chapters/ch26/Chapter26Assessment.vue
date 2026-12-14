<script setup lang="ts">
import { computed, ref } from 'vue'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch26')

const activeTab = ref('flashcards')
const tabItems = [
  { label: '核心概念字卡 (13)', value: 'flashcards', icon: 'i-lucide-layers' },
  { label: '隨堂選擇題 (6)', value: 'quiz', icon: 'i-lucide-check-square' },
  { label: '實戰應用習題 (5)', value: 'problems', icon: 'i-lucide-book-open' }
]

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'financial-system',
    termEn: 'Financial System',
    termZh: '金融體系',
    definition: '經濟體中負責將某人的儲蓄與另一人的投資相互媒合的各種機構總稱。',
    example: '例：涵蓋債券市場、股票市場、銀行與共同基金，讓資金從儲蓄者流向有投資計畫的借款人。'
  },
  {
    id: 'financial-markets',
    termEn: 'Financial Markets',
    termZh: '金融市場',
    definition: '儲蓄者可以直接將資金提供給借款人的金融機構（直接金融）。',
    example: '例：大型企業直接對大眾發行公司債或股票募資的債券市場與股票市場。'
  },
  {
    id: 'bond',
    termEn: 'Bond',
    termZh: '債券',
    definition: '載明借款人對持有人還本付息義務的債務憑證（正式借據 IOU），包含到期日、本金與票面利率。',
    example: '例：政府公債、企業公司債與免稅市政債；利率受期限、信用風險與稅務待遇影響。'
  },
  {
    id: 'stock',
    termEn: 'Stock',
    termZh: '股票',
    definition: '代表對一家公司部分所有權與未來利潤請求權的憑證（股權融資）。',
    example: '例：若企業發行 100 萬股，持有 1 股即擁有該公司百萬分之一的所有權，風險與潛在報酬皆高於債券。'
  },
  {
    id: 'financial-intermediaries',
    termEn: 'Financial Intermediaries',
    termZh: '金融中介機構',
    definition: '站在儲蓄者與借款人之間，讓儲蓄者間接提供資金給借款人的金融機構（間接金融）。',
    example: '例：銀行吸收存戶資金後貸放給小型商店，或共同基金匯聚小資資金投資多元資產。'
  },
  {
    id: 'mutual-fund',
    termEn: 'Mutual Fund',
    termZh: '共同基金',
    definition: '向大眾出售基金份額，並將募得資金用來購買多種股票與債券投資組合的機構。',
    example: '例：指數型基金（Index Fund）透過追蹤大盤指數並壓低管理費，讓小額投資人輕鬆分散風險。'
  },
  {
    id: 'national-saving',
    termEn: 'National Saving (Saving)',
    termZh: '國民儲蓄',
    definition: '一個經濟體的總所得扣除民間消費與政府購買支出後所剩餘的總額（S = Y − C − G），在封閉經濟體恆等於投資 I。',
    example: '例：國民儲蓄可拆解為民間儲蓄（Y − T − C）與公共儲蓄（T − G）兩大部分。'
  },
  {
    id: 'private-saving',
    termEn: 'Private Saving',
    termZh: '民間儲蓄',
    definition: '家戶所得扣除淨稅收與消費支出後剩餘的金額（Y − T − C）。',
    example: '例：家庭將領取薪水繳稅並扣除日常開銷後的餘額存入銀行或購買債券。'
  },
  {
    id: 'public-saving',
    termEn: 'Public Saving',
    termZh: '公共儲蓄',
    definition: '政府淨稅收扣除政府購買支出後所剩餘的金額（T − G）。',
    example: '例：稅收大於支出時公共儲蓄為正（預算盈餘）；支出大於稅收時為負（預算赤字）。'
  },
  {
    id: 'budget-surplus',
    termEn: 'Budget Surplus',
    termZh: '預算盈餘',
    definition: '政府稅收超過政府支出的部分（T > G），代表正向公共儲蓄，可用來償還政府債務。',
    example: '例：1990 年代末期經濟繁榮與縮減赤字法案使美國聯邦財政由赤字轉為盈餘。'
  },
  {
    id: 'budget-deficit',
    termEn: 'Budget Deficit',
    termZh: '預算赤字',
    definition: '政府稅收低於政府支出的短缺部分（G > T），代表負向公共儲蓄，需靠發行公債舉債支應。',
    example: '例：戰時軍費大增或景氣衰退導致稅收減少、支出增加，均會形成預算赤字。'
  },
  {
    id: 'market-for-loanable-funds',
    termEn: 'Market for Loanable Funds',
    termZh: '可貸資金市場',
    definition: '儲蓄者供給資金、投資借款人需求資金的簡化單一金融市場，以實質利率作為價格協調供需。',
    example: '例：利率上升時儲蓄意願提高（供給線上移）、投資借貸減少（需求線上移），直至供需出清。'
  },
  {
    id: 'crowding-out',
    termEn: 'Crowding Out',
    termZh: '排擠效果',
    definition: '政府因預算赤字舉債減少國民儲蓄，推升市場實質利率，進而導致民間投資萎縮的現象。',
    example: '例：政府赤字使利率由 5% 升至 6%，部分家庭放棄房貸、企業縮減擴廠，使投資總量下滑。'
  }
]

const flippedIds = ref<Record<string, boolean>>({})
function toggleCard(id: string) {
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
    id: 'ch26-q1',
    question: '1. 妮娜想創業經營冰淇淋餐車但資金不足。她向朋友麥克斯借了 $5,000 並承諾支付 7% 年利息；另向朋友大衛募得 $10,000，承諾分給他三分之一的未來利潤。下列哪項描述最正確？',
    options: [
      { id: 'a', text: '麥克斯是股東，妮娜是債券持有人。' },
      { id: 'b', text: '麥克斯是股東，大衛是債券持有人。' },
      { id: 'c', text: '大衛是股東，妮娜是債券持有人。' },
      { id: 'd', text: '大衛是股東，麥克斯是債券持有人。' }
    ],
    correctId: 'd',
    explanation: '大衛出資換取未來利潤分紅（股權融資），因此是股東；麥克斯借出資金換取固定利息承諾（債權融資），因此是債權人／債券持有人。'
  },
  {
    id: 'ch26-q2',
    question: '2. 如果政府收到的稅收大於政府支出，而家戶的消費金額大於他們的稅後所得，則下列何者正確？',
    options: [
      { id: 'a', text: '民間儲蓄與公共儲蓄皆為正。' },
      { id: 'b', text: '民間儲蓄與公共儲蓄皆為負。' },
      { id: 'c', text: '民間儲蓄為正，但公共儲蓄為負。' },
      { id: 'd', text: '民間儲蓄為負，但公共儲蓄為正。' }
    ],
    correctId: 'd',
    explanation: '公共儲蓄 = T − G > 0（為正）；民間儲蓄 = (Y − T) − C，因消費 C 大於稅後所得 (Y − T)，故民間儲蓄為負。'
  },
  {
    id: 'ch26-q3',
    question: '3. 某封閉經濟體的總所得為 $1,000、政府支出為 $200、淨稅收為 $150、投資為 $250。請問民間儲蓄是多少？',
    options: [
      { id: 'a', text: '$100' },
      { id: 'b', text: '$200' },
      { id: 'c', text: '$300' },
      { id: 'd', text: '$400' }
    ],
    correctId: 'c',
    explanation: '封閉經濟體中 S = I = $250。公共儲蓄 = T − G = 150 − 200 = -$50。由於國民儲蓄 = 民間儲蓄 + 公共儲蓄，故民間儲蓄 = 250 − (-50) = $300。'
  },
  {
    id: 'ch26-q4',
    question: '4. 若一檔熱門理財節目成功說服更多民眾為退休多存錢，可貸資金市場的 ____ 曲線會移動，推動均衡實質利率 ____。',
    options: [
      { id: 'a', text: '供給，上升' },
      { id: 'b', text: '供給，下降' },
      { id: 'c', text: '需求，上升' },
      { id: 'd', text: '需求，下降' }
    ],
    correctId: 'b',
    explanation: '儲蓄意願提高會使可貸資金的「供給曲線」向右移動，在資金變充裕的情況下，均衡實質利率隨之「下降」，並刺激更多投資。'
  },
  {
    id: 'ch26-q5',
    question: '5. 若企業界對新資本設備的未來獲利前景變得更加樂觀，可貸資金市場的 ____ 曲線會移動，推動均衡實質利率 ____。',
    options: [
      { id: 'a', text: '供給，上升' },
      { id: 'b', text: '供給，下降' },
      { id: 'c', text: '需求，上升' },
      { id: 'd', text: '需求，下降' }
    ],
    correctId: 'c',
    explanation: '企業看好投資報酬而擴大借貸投資，會使可貸資金「需求曲線」向右移動，推升均衡實質利率「上升」，同時誘發更多儲蓄。'
  },
  {
    id: 'ch26-q6',
    question: '6. 在 2008 年至 2012 年金融危機與深度衰退期間，美國聯邦政府債務占 GDP 比率呈現何種變化？',
    options: [
      { id: 'a', text: '大幅上升。' },
      { id: 'b', text: '大幅下降。' },
      { id: 'c', text: '穩定維持在歷史高檔。' },
      { id: 'd', text: '穩定維持在歷史低檔。' }
    ],
    correctId: 'a',
    explanation: '深度衰退使稅收自動減少，加上反景氣財政刺激與紓困支出，讓 2009–2012 年預算赤字平均達 GDP 的 9%，帶動債務占 GDP 比率大幅上升。'
  }
]

const selectedAnswers = computed(() => progress.value.quizAnswers)
const answeredCount = computed(() => Object.keys(selectedAnswers.value).length)
const correctCount = computed(
  () => quizQuestions.filter((q) => selectedAnswers.value[q.id] === q.correctId).length
)

function pickAnswer(qId: string, optionId: string) {
  const nextAnswers = { ...selectedAnswers.value, [qId]: optionId }
  const nextCorrect = quizQuestions.filter((q) => nextAnswers[q.id] === q.correctId).length
  saveQuizAnswer(qId, optionId, nextCorrect)
  emit('complete')
}

const applicationProblems = [
  {
    label: '習題 1：四組債券比較，哪一張債券通常會支付較高的利率？',
    icon: 'i-lucide-file-text',
    content:
      '(a) 美國政府公債 vs. 東歐國家政府公債 → 東歐國家公債利率通常較高（信用違約風險較高）。\n(b) 2020 年到期 vs. 2040 年到期債券 → 2040 年到期債券利率較高（到期期限較長，中途急需變現的價格波動風險較大）。\n(c) 可口可樂公司債 vs. 你在自家車庫創辦的軟體公司債 → 車庫軟體公司利率高得多（新創企業信用風險極高）。\n(d) 美國聯邦政府公債 vs. 紐約州政府發行的市政債 → 聯邦公債票面利率通常較高（市政債享有聯邦所得稅免稅優惠，投資人願意接受較低票面利率）。'
  },
  {
    label: '習題 2：許多員工持有大量任職公司的股票，為何企業鼓勵這麼做？員工又有什麼風險？',
    icon: 'i-lucide-briefcase',
    content:
      '【企業為何鼓勵】員工成為股東後，個人財富與公司獲利綁在一起，能激勵員工更努力工作、提升公司績效並降低離職率。\n【為何員工應謹慎】這違反了「風險分散（不要把雞蛋放在同一個籃子）」原則：一旦公司經營不善倒閉，員工將同時面臨「失去薪水工作」與「股票資產歸零」的雙重打擊。'
  },
  {
    label: '習題 3：某封閉經濟體 GDP = $8 兆、淨稅收 = $1.5 兆、民間儲蓄 = $0.5 兆、公共儲蓄 = $0.2 兆，求消費、政府支出、國民儲蓄與投資。',
    icon: 'i-lucide-calculator',
    content:
      '1. 國民儲蓄 S = 民間儲蓄 + 公共儲蓄 = 0.5 + 0.2 = $0.7 兆。\n2. 封閉經濟體恆等式 S = I，因此投資 I = $0.7 兆。\n3. 由民間儲蓄 Y − T − C = 0.5 → 8 − 1.5 − C = 0.5 → 消費 C = $6.0 兆。\n4. 由公共儲蓄 T − G = 0.2 → 1.5 − G = 0.2 → 政府購買 G = $1.3 兆。\n驗算：C + I + G = 6.0 + 0.7 + 1.3 = $8.0 兆 = GDP。'
  },
  {
    label: '習題 4：奇幻島（Funlandia）封閉經濟體：Y = 10,000、C = 6,000、T = 1,500、G = 1,700，投資函數 I = 3,300 − 100r，求各項儲蓄與均衡實質利率。',
    icon: 'i-lucide-percent',
    content:
      '1. 民間儲蓄 = Y − T − C = 10,000 − 1,500 − 6,000 = 2,500。\n2. 公共儲蓄 = T − G = 1,500 − 1,700 = -200（預算赤字）。\n3. 國民儲蓄 S = 2,500 + (-200) = 2,300。\n4. 均衡時投資 I = S = 2,300。\n5. 代入投資函數：2,300 = 3,300 − 100r → 100r = 1,000 → 均衡實質利率 r = 10%。'
  },
  {
    label: '習題 5：假設政府明年多舉債 $200 億，這對利率、民間儲蓄、投資與國民儲蓄有何影響？若家戶預期未來將加稅還債又會如何？',
    icon: 'i-lucide-scale',
    content:
      '1. 政府多借 $200 億使公共儲蓄減少 $200 億，可貸資金供給線左移 $200 億，均衡實質利率上升。\n2. 利率上升使民間儲蓄沿供給線增加，但增幅「小於 $200 億」；因此國民儲蓄與投資皆減少，但減幅「小於 $200 億」（部分被高利率誘發的新增民間儲蓄抵銷）。\n3. 彈性影響：供給或需求越具彈性，均衡投資與儲蓄的變動幅度不同——供給越有彈性，利率升幅較小、投資排擠較輕；需求越有彈性，相同利率上升造成的投資排擠越大。\n4. 若家戶預期未來會加稅還債而「今天主動多存錢」（李嘉圖等價直覺），民間儲蓄增加會部分甚至完全抵銷供給左移，減輕利率上升與排擠效果。'
  }
]
</script>

<template>
  <section
    id="sec-assessment"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          自我檢核 · 綜合複習與實戰演練
        </div>
        <h2 class="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          核心字卡、隨堂測驗與應用習題
        </h2>
      </div>
      <UBadge color="primary" variant="soft" size="md">
        測驗得分：{{ correctCount }} / {{ quizQuestions.length }}
      </UBadge>
    </div>

    <div class="mt-4">
      <UTabs v-model="activeTab" :items="tabItems" color="primary" variant="pill">
        <template #content="{ item }">
          <!-- FLASHCARDS -->
          <div v-if="item.value === 'flashcards'" class="mt-4">
            <p class="text-xs text-slate-500 dark:text-stone-400 mb-3">
              點擊任一張卡片即可翻面檢視白話定義與生活實例。
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
              <button
                v-for="card in flashcards"
                :key="card.id"
                type="button"
                class="text-left rounded-xl border p-4 transition-all cursor-pointer min-h-[135px] flex flex-col justify-between"
                :class="
                  flippedIds[card.id]
                    ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/35 shadow-sm'
                    : 'border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
                "
                @click="toggleCard(card.id)"
              >
                <div v-if="!flippedIds[card.id]" class="space-y-1.5">
                  <div class="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {{ card.termEn }}
                  </div>
                  <div class="text-base font-extrabold text-slate-900 dark:text-stone-100">
                    {{ card.termZh }}
                  </div>
                  <div class="pt-3 text-[11px] text-slate-400 dark:text-stone-500 flex items-center gap-1">
                    <UIcon name="i-lucide-rotate-cw" class="h-3.5 w-3.5" />
                    點擊翻面查看定義
                  </div>
                </div>
                <div v-else class="space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-bold text-indigo-800 dark:text-indigo-300">{{ card.termZh }}</span>
                    <UIcon name="i-lucide-check-circle-2" class="h-4 w-4 text-emerald-500 shrink-0" />
                  </div>
                  <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
                    {{ card.definition }}
                  </p>
                  <p class="text-[11px] text-slate-500 dark:text-stone-400 leading-relaxed border-t border-indigo-100 dark:border-indigo-900/60 pt-1.5">
                    {{ card.example }}
                  </p>
                </div>
              </button>
            </div>
          </div>

          <!-- MULTIPLE CHOICE QUIZ -->
          <div v-else-if="item.value === 'quiz'" class="mt-4 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 px-4 py-2.5 text-xs">
              <span class="text-slate-600 dark:text-stone-400">已作答 {{ answeredCount }} / {{ quizQuestions.length }} 題（作答進度會自動儲存於本機）</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">答對率：{{ Math.round((correctCount / quizQuestions.length) * 100) }}%</span>
            </div>

            <div
              v-for="q in quizQuestions"
              :key="q.id"
              class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3"
            >
              <p class="text-xs sm:text-sm font-bold text-slate-900 dark:text-stone-100 leading-relaxed">
                {{ q.question }}
              </p>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  v-for="opt in q.options"
                  :key="opt.id"
                  type="button"
                  class="text-left rounded-lg border px-3 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer"
                  :class="
                    selectedAnswers[q.id] === opt.id
                      ? opt.id === q.correctId
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                        : 'border-rose-500 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold'
                      : selectedAnswers[q.id] && opt.id === q.correctId
                        ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                        : 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/35 text-slate-700 dark:text-stone-300'
                  "
                  @click="pickAnswer(q.id, opt.id)"
                >
                  <span class="font-mono uppercase mr-1.5">{{ opt.id }}.</span>
                  {{ opt.text }}
                </button>
              </div>

              <div
                v-if="selectedAnswers[q.id]"
                class="rounded-lg p-3 text-xs leading-relaxed"
                :class="
                  selectedAnswers[q.id] === q.correctId
                    ? 'bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 text-emerald-900 dark:text-emerald-200'
                    : 'bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/70 text-rose-900 dark:text-rose-200'
                "
              >
                <strong>{{ selectedAnswers[q.id] === q.correctId ? '答對了！' : '答錯了，正確答案為 ' + q.correctId.toUpperCase() + '：' }}</strong>
                {{ q.explanation }}
              </div>
            </div>
          </div>

          <!-- PROBLEMS & APPLICATIONS -->
          <div v-else class="mt-4 space-y-3">
            <p class="text-xs text-slate-600 dark:text-stone-400">
              先試著自己推導答案，再點擊展開分步詳解：
            </p>
            <UAccordion
              :items="applicationProblems"
              type="multiple"
              @update:model-value="emit('complete')"
            >
              <template #body="{ item: prob }">
                <div class="whitespace-pre-line text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300 pb-2">
                  {{ prob.content }}
                </div>
              </template>
            </UAccordion>
          </div>
        </template>
      </UTabs>
    </div>
  </section>
</template>
