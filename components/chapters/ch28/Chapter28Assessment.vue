<script setup lang="ts">
import { computed, ref } from 'vue'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch28')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'labor-force',
    termEn: 'Labor Force',
    termZh: '勞動力',
    definition: '全體勞動者的總人數，包含「就業者」與「失業者」兩類。',
    example: '例：就業者 142.5 百萬人＋失業者 12.5 百萬人＝勞動力 155.0 百萬人。'
  },
  {
    id: 'unemployment-rate',
    termEn: 'Unemployment Rate',
    termZh: '失業率',
    definition: '勞動力之中沒有工作且積極求職者所占的百分比（失業者 ÷ 勞動力 × 100%）。',
    example: '例：12.5 ÷ 155.0 × 100% ≈ 8.1%。'
  },
  {
    id: 'lfpr',
    termEn: 'Labor-Force Participation Rate',
    termZh: '勞動參與率',
    definition: '成年總人口（16 歲以上）之中屬於勞動力的百分比（勞動力 ÷ 成人人口 × 100%）。',
    example: '例：155.0 ÷ 243.3 × 100% ≈ 63.7%。'
  },
  {
    id: 'natural-rate',
    termEn: 'Natural Rate of Unemployment',
    termZh: '自然失業率',
    definition: '經濟體在長期正常運作下所經歷的常態失業率；實際失業率會圍繞此水準上下波動。',
    example: '例：即使景氣穩健，仍會因求職時間與制度因素存在約 5%～5.5% 的自然失業率。'
  },
  {
    id: 'cyclical',
    termEn: 'Cyclical Unemployment',
    termZh: '循環性失業',
    definition: '實際失業率偏離自然失業率的部分，與短期景氣興衰密切相關。',
    example: '例：當實際失業率 8.1%、自然失業率 5.5% 時，循環性失業為 +2.6 個百分點。'
  },
  {
    id: 'discouraged',
    termEn: 'Discouraged Workers',
    termZh: '沮喪勞工',
    definition: '想工作但因反覆求職失敗而放棄尋找工作的人；不計入官方失業率。',
    example: '例：投遞數十封履歷毫無回音後決定暫時停止求職的失業者。'
  },
  {
    id: 'frictional',
    termEn: 'Frictional Unemployment',
    termZh: '摩擦性失業',
    definition: '因為勞工需要時間尋找最符合自身興趣與專長的工作所產生的失業（通常屬短期）。',
    example: '例：剛畢業的大學生或因產業轉移而正在轉換跑道的工程師。'
  },
  {
    id: 'structural',
    termEn: 'Structural Unemployment',
    termZh: '結構性失業',
    definition: '某些勞動市場中的職缺數量不足以容納所有想工作的人所產生的失業（通常因工資高於均衡水準）。',
    example: '例：法定最低工資、工會協商或效率工資導致勞動供給大於勞動需求。'
  },
  {
    id: 'job-search',
    termEn: 'Job Search',
    termZh: '工作搜尋',
    definition: '勞工根據自身偏好與技能，在市場上與合適職缺進行媒合的過程。',
    example: '例：透過人力銀行、校園徵才、網路職缺平台與親友介紹尋找新工作。'
  },
  {
    id: 'ui',
    termEn: 'Unemployment Insurance',
    termZh: '失業保險',
    definition: '政府設立的社會保險制度，在勞工非自願失業時提供部分所得保障。',
    example: '例：典型的給付標準為原薪的 50%，最長給付 26 週。'
  },
  {
    id: 'union',
    termEn: 'Union',
    termZh: '工會',
    definition: '代表勞工與雇主就薪資、福利與工作條件進行談判的勞工組織。',
    example: '例：汽車廠或航空業的員工工會，在北歐多國會員覆蓋率超過半數。'
  },
  {
    id: 'collective-bargaining',
    termEn: 'Collective Bargaining',
    termZh: '集體協商',
    definition: '工會代表全體會員與企業共同議定僱用條件與薪資福利的談判過程。',
    example: '例：工會與汽車公司簽訂涵蓋未來三年的薪資調整與加班費合約。'
  },
  {
    id: 'strike',
    termEn: 'Strike',
    termZh: '罷工',
    definition: '當勞資談判破裂時，工會組織勞工集體停止提供勞動的施壓行動。',
    example: '例：產線全面停擺會造成企業營收與利潤損失，進而提高資方讓步可能。'
  },
  {
    id: 'efficiency-wages',
    termEn: 'Efficiency Wages',
    termZh: '效率工資',
    definition: '企業為了提升員工健康、降低流動率、吸引好人才與減少怠工，自願支付的高於均衡水準的工資。',
    example: '例：1914 年福特汽車推出的日薪 5 美元制度（約當時市場行情的兩倍）。'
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
    question: '艾克特尼亞國（Ectenia）總人口 100 人：40 人全職工作、20 人半職但想轉全職、10 人正在積極求職、10 人想工作但灰心放棄求職、10 人是全職學生、10 人已退休。請問該國「失業者」有多少人？',
    options: [
      { id: 'a', text: '10 人' },
      { id: 'b', text: '20 人' },
      { id: 'c', text: '30 人' },
      { id: 'd', text: '40 人' }
    ],
    correctId: 'a',
    explanation: '只有「未就業且積極求職」的 10 人算作失業者。半職者算就業者；沮喪勞工、全職學生與退休族則屬於非勞動力。'
  },
  {
    id: 'q2',
    question: '延續上題，請問艾克特尼亞國的「勞動力（Labor Force）」規模為多少人？',
    options: [
      { id: 'a', text: '50 人' },
      { id: 'b', text: '60 人' },
      { id: 'c', text: '70 人' },
      { id: 'd', text: '80 人' }
    ],
    correctId: 'c',
    explanation: '勞動力＝就業者＋失業者＝(40 全職＋20 半職)＋10 失業＝70 人。'
  },
  {
    id: 'q3',
    question: '「失業保險制度（Unemployment Insurance）」最主要的政策目標為何？',
    options: [
      { id: 'a', text: '降低失業者的求職投入程度' },
      { id: 'b', text: '減少勞工失業時面臨的所得不確定性' },
      { id: 'c', text: '增強工會在薪資談判中的角色' },
      { id: 'd', text: '徹底消除摩擦性失業' }
    ],
    correctId: 'b',
    explanation: '失業保險的初衷是在勞工非自願失業時提供部分所得保障、減輕經濟衝擊（雖然副作用是可能降低求職急迫感並略微增加摩擦性失業）。'
  },
  {
    id: 'q4',
    question: '根據美國勞動統計資料，在領取時薪的勞工之中，大約有多少百分比的薪資「等於或低於」聯邦法定最低工資？',
    options: [
      { id: 'a', text: '約 2%' },
      { id: 'b', text: '約 5%' },
      { id: 'c', text: '約 15%' },
      { id: 'd', text: '約 40%' }
    ],
    correctId: 'b',
    explanation: '近年資料顯示約有 5% 的時薪勞工薪資在最低工資水準或以下，主要集中在年輕族群、兼職者與餐飲休閒服務業。'
  },
  {
    id: 'q5',
    question: '經濟學實證研究通常發現，工會會員的薪資比條件相似的非工會勞工高出約多少百分比？',
    options: [
      { id: 'a', text: '約 2%' },
      { id: 'b', text: '約 5%' },
      { id: 'c', text: '約 15%（約 10%～20%）' },
      { id: 'd', text: '約 40%' }
    ],
    correctId: 'c',
    explanation: '工會透過集體協商與罷工威脅，通常能讓會員獲得比相似非工會勞工高出約 10%～20%（中間值約 15%）的薪資溢酬。'
  },
  {
    id: 'q6',
    question: '根據「效率工資理論（Efficiency-Wage Theory）」，下列哪一項敘述正確？',
    options: [
      { id: 'a', text: '企業有時會發現支付高於均衡水準的工資反而更有利可圖' },
      { id: 'b', text: '勞動剩餘一定會迫使企業大幅降薪' },
      { id: 'c', text: '部門移動是造成摩擦性失業的主要原因' },
      { id: 'd', text: '工作權法會削弱工會的議價能力' }
    ],
    correctId: 'a',
    explanation: '效率工資理論的核心洞見是：高薪能提升員工健康、減少流動率、吸引優秀人才並抑制怠工，因此企業即使面對勞動剩餘也願意自願維持高薪。'
  }
]

const selectedAnswers = computed(() => progress.value.quizAnswers ?? {})

const selectOption = (q: QuizQuestion, optionId: string) => {
  const nextAnswers: Record<string, string> = {
    ...selectedAnswers.value,
    [q.id]: optionId
  }
  const nextCorrect = quizQuestions.filter(item => nextAnswers[item.id] === item.correctId).length
  saveQuizAnswer(q.id, optionId, nextCorrect)
  emit('complete')
}

const correctCount = computed(() =>
  quizQuestions.filter(q => selectedAnswers.value[q.id] === q.correctId).length
)

const problems = [
  {
    label: '應用題 1：從官方人口數字計算四大勞動指標',
    content: '某年 1 月的統計資料顯示：成年人口中就業者 143,322,000 人、失業者 12,332,000 人、非勞動力 89,008,000 人。請計算：(a) 成人總人口 = 143,322,000 + 12,332,000 + 89,008,000 = 244,662,000 人；(b) 勞動力 = 143,322,000 + 12,332,000 = 155,654,000 人；(c) 勞動參與率 = 155,654,000 ÷ 244,662,000 × 100% ≈ 63.6%；(d) 失業率 = 12,332,000 ÷ 155,654,000 × 100% ≈ 7.9%。'
  },
  {
    label: '應用題 2：就業人數增加 490 萬，為何失業人數只減少 270 萬？',
    content: '2010 年至 2013 年初，美國就業人數大增 490 萬人，但失業人數卻只少了 270 萬人。兩者完全可以同時發生，因為這段期間約有 220 萬名原本「不在勞動力內」的人（如剛畢業的學生、重返職場的家管或原本放棄求職的沮喪勞工）加入了就業市場。新工作不見得全被原本登記失業的人填補，因此失業人數降幅會小於就業人數增幅。'
  },
  {
    label: '應用題 3：六種情境下「失業率」vs.「就業人口比」的變化',
    content: '(a) 車廠倒閉且被裁員工立即找工作：失業率上升、就業人口比下降；(b) 失業者灰心停止求職：失業率下降（移出勞動力）、就業人口比不變；(c) 大學生畢業找不到工作：兩者皆往較差方向變動（失業率上升、就業人口比不變）；(d) 畢業生立即就業：失業率下降、就業人口比上升；(e) 股市大漲讓 60 歲員工提早退休：失業率略升（分母縮小）、就業人口比下降；(f) 醫療進步延長退休者壽命：失業率不變、就業人口比下降（成人總人口分母變大）。'
  },
  {
    label: '應用題 4：政府強制雇主提供每小時成本 $4 的健保給付',
    content: '(a) 每小時僱用成本增加 $4，勞動需求曲線向下（左）移動 $4；(b) 若勞工認為該給付價值剛好等於 $4，則勞動供給曲線也會向下（右）移動 $4；(c) 若工資可自由調整，均衡名目工資剛好下降 $4、就業人數不變，雇主與勞工整體處境皆不變；(d) 若原本工資只高出法定最低工資 $3，工資最多只能降 $3，會卡在最低工資形成每小時多出 $1 成本，導致就業減少、失業增加；(e) 若勞工覺得這項給付毫無價值，供給曲線不會移動，最後均衡工資降幅小於 $4，且就業人數會萎縮。'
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
        <UBadge color="primary" variant="subtle" size="sm">
          學習評量 · 複習與實戰
        </UBadge>
      </div>
      <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
        重點字卡、隨堂測驗與應用習題
      </h2>
    </div>

    <!-- Flashcards -->
    <div>
      <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200 mb-3">
        核心名詞翻面字卡（點擊翻轉）
      </h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all min-h-[128px] flex flex-col justify-between"
          :class="
            flippedIds[card.id]
              ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/70 dark:bg-indigo-950/40'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="toggleCard(card.id)"
        >
          <template v-if="!flippedIds[card.id]">
            <div>
              <div class="text-xs font-medium text-indigo-600 dark:text-indigo-400">{{ card.termEn }}</div>
              <div class="mt-1 text-base font-bold text-slate-900 dark:text-stone-100">{{ card.termZh }}</div>
            </div>
            <div class="text-[11px] text-slate-400 dark:text-stone-500 mt-3 flex items-center gap-1">
              <UIcon name="i-lucide-rotate-cw" class="h-3.5 w-3.5" />
              點擊查看定義與舉例
            </div>
          </template>
          <template v-else>
            <div class="space-y-1.5">
              <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300">{{ card.termZh }}</div>
              <p class="text-xs leading-relaxed text-slate-700 dark:text-stone-300">{{ card.definition }}</p>
              <p class="text-[11px] leading-relaxed text-slate-500 dark:text-stone-400 border-t border-indigo-100 dark:border-indigo-900/60 pt-1.5">{{ card.example }}</p>
            </div>
          </template>
        </button>
      </div>
    </div>

    <!-- Quick Check Multiple Choice -->
    <div class="pt-2 border-t border-stone-200 dark:border-stone-800">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200">隨堂單選測驗（即時回饋）</h3>
        <UBadge color="success" variant="soft" size="sm">
          目前答對 {{ correctCount }} / {{ quizQuestions.length }} 題
        </UBadge>
      </div>

      <div class="space-y-4">
        <div
          v-for="(q, idx) in quizQuestions"
          :key="q.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3"
        >
          <div class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200 leading-relaxed">
            {{ idx + 1 }}. {{ q.question }}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              v-for="opt in q.options"
              :key="opt.id"
              type="button"
              class="rounded-lg border px-3 py-2 text-left text-xs sm:text-sm transition-colors"
              :class="
                selectedAnswers[q.id] === opt.id
                  ? opt.id === q.correctId
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                    : 'border-rose-500 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold'
                  : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
              "
              @click="selectOption(q, opt.id)"
            >
              <span class="uppercase font-bold mr-1.5">{{ opt.id }}.</span>{{ opt.text }}
            </button>
          </div>
          <div
            v-if="selectedAnswers[q.id]"
            class="rounded-lg p-2.5 text-xs leading-relaxed"
            :class="selectedAnswers[q.id] === q.correctId ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-300' : 'bg-rose-50 dark:bg-rose-950/35 text-rose-800 dark:text-rose-300'"
          >
            <strong>{{ selectedAnswers[q.id] === q.correctId ? '回答正確！' : '再複習一下：' }}</strong>
            {{ q.explanation }}
          </div>
        </div>
      </div>
    </div>

    <!-- Problems and Applications -->
    <div class="pt-2 border-t border-stone-200 dark:border-stone-800">
      <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200 mb-3">
        精選應用習題（展開查看分步詳解）
      </h3>
      <UAccordion :items="problems" @update:model-value="emit('complete')" />
    </div>
  </section>
</template>
