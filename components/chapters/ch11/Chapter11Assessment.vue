<script setup lang="ts">
const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch11')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'excludability',
    termEn: 'Excludability',
    termZh: '排他性',
    definition: '一項財貨的特性，指是否能在合理成本下阻止未付費的人使用該財貨。',
    example: '例：冰淇淋店只要不交給沒付錢的客人就能排除使用；但龍捲風警報響起時無法阻止路人聽見。'
  },
  {
    id: 'rivalry',
    termEn: 'Rivalry in Consumption',
    termZh: '消費敵對性',
    definition: '一項財貨的特性，指一個人的消費或使用是否會減少其他人同時使用該財貨的能力。',
    example: '例：你吃掉一支甜筒，別人就少了一支（具敵對性）；但多一人觀賞煙火不減損他人樂趣（無敵對性）。'
  },
  {
    id: 'private-goods',
    termEn: 'Private Goods',
    termZh: '私有財',
    definition: '同時具備「排他性」與「消費敵對性」的財貨；市場價格訊號能有效率地配置這類資源。',
    example: '例：甜筒冰淇淋、衣服、餐廳餐點、尖峰時段的收費高速公路。'
  },
  {
    id: 'public-goods',
    termEn: 'Public Goods',
    termZh: '公共財',
    definition: '既不具「排他性」也不具「消費敵對性」的財貨；容易因搭便車問題在自由市場下供給不足。',
    example: '例：國防、龍捲風警報器、基礎科學定理、不塞車的免費公路。'
  },
  {
    id: 'common-resources',
    termEn: 'Common Resources',
    termZh: '共有資源',
    definition: '具備「消費敵對性」但不具「排他性」的財貨；人們免費取用卻排擠他人，容易遭到過度使用。',
    example: '例：大洋中的魚群、乾淨空氣與水源、尖峰塞車的免費公路、中世紀公共牧場。'
  },
  {
    id: 'club-goods',
    termEn: 'Club Goods',
    termZh: '俱樂部財',
    definition: '具備「排他性」但不具「消費敵對性」的財貨；可透過收費排除未付費者，常屬於自然獨占形態。',
    example: '例：收費消防服務、加密有線電視、離峰順暢的收費公路。'
  },
  {
    id: 'free-rider',
    termEn: 'Free Rider',
    termZh: '搭便車者',
    definition: '享受某項財貨帶來的好處，卻刻意避免為此付費的人；這會導致私人市場無法有效提供公共財。',
    example: '例：喜歡看公共電視影集卻從不捐款支持，或站在場外免費欣賞小鎮國慶煙火的居民。'
  },
  {
    id: 'cost-benefit-analysis',
    termEn: 'Cost–Benefit Analysis',
    termZh: '成本效益分析',
    definition: '評估政府是否該提供某項公共財、以及應提供多少數量時，將社會總效益與總成本換算成相同單位加以比較的研究方法。',
    example: '例：比較裝設紅綠燈的 $10,000 成本與降低致命車禍風險帶來的 $50,000 預期效益。'
  },
  {
    id: 'tragedy-of-commons',
    termEn: 'Tragedy of the Commons',
    termZh: '共有財悲劇',
    definition: '一則經典寓言，說明為什麼缺乏產權保護的共有資源在人們各自追求私利下，會被使用得比社會最適水準更過度。',
    example: '例：中世紀牧場因過度放牧而荒蕪、公海漁業枯竭、尖峰時段免費道路嚴重塞車。'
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
    question: '1. 下列哪兩類財貨具有「排他性（Excludable）」？',
    options: [
      { id: 'a', text: 'a. 私有財與俱樂部財' },
      { id: 'b', text: 'b. 私有財與共有資源' },
      { id: 'c', text: 'c. 公共財與俱樂部財' },
      { id: 'd', text: 'd. 公共財與共有資源' }
    ],
    correctId: 'a',
    explanation: '「私有財」與「俱樂部財」都能透過收費或門檻阻止未付費者使用（具排他性）；「公共財」與「共有資源」則不具排他性。'
  },
  {
    id: 'q2',
    question: '2. 下列哪兩類財貨具有「消費敵對性（Rival in Consumption）」？',
    options: [
      { id: 'a', text: 'a. 私有財與俱樂部財' },
      { id: 'b', text: 'b. 私有財與共有資源' },
      { id: 'c', text: 'c. 公共財與俱樂部財' },
      { id: 'd', text: 'd. 公共財與共有資源' }
    ],
    correctId: 'b',
    explanation: '「私有財」（如冰淇淋）與「共有資源」（如海洋魚群）都具消費敵對性——一個人用掉或捕走，別人能用的就變少了。'
  },
  {
    id: 'q3',
    question: '3. 下列哪一項屬於「公共財（Public Good）」的例子？',
    options: [
      { id: 'a', text: 'a. 私人住宅' },
      { id: 'b', text: 'b. 國防安全' },
      { id: 'c', text: 'c. 餐廳餐點' },
      { id: 'd', text: 'd. 大洋中的魚群' }
    ],
    correctId: 'b',
    explanation: '國防安全既無法排除單一公民受保護，多一人受保護也不會減損他人安全，是經典的公共財。住宅與餐點是私有財，海洋魚群是共有資源。'
  },
  {
    id: 'q4',
    question: '4. 下列哪一項屬於「共有資源（Common Resource）」的例子？',
    options: [
      { id: 'a', text: 'a. 私人住宅' },
      { id: 'b', text: 'b. 國防安全' },
      { id: 'c', text: 'c. 餐廳餐點' },
      { id: 'd', text: 'd. 大洋中的魚群' }
    ],
    correctId: 'd',
    explanation: '大洋中的魚群難以阻擋各國漁船捕撈（無排他性），但一艘船多捕就會減少其他漁船的漁獲（具消費敵對性），屬於典型的共有資源。'
  },
  {
    id: 'q5',
    question: '5. 在沒有政府介入的情況下，公共財通常會面臨什麼問題？',
    options: [
      { id: 'a', text: 'a. 市場力量會有效率地提供最適數量' },
      { id: 'b', text: 'b. 供給不足（Underprovided）' },
      { id: 'c', text: 'c. 過度使用（Overused）' },
      { id: 'd', text: 'd. 成為一種自然獨占' }
    ],
    correctId: 'b',
    explanation: '公共財因不具排他性而產生搭便車問題（正向外部性），私人業者難以回收成本，因此在缺乏政府介入下會「供給不足」。'
  },
  {
    id: 'q6',
    question: '6. 在沒有政府介入的情況下，共有資源通常會面臨什麼問題？',
    options: [
      { id: 'a', text: 'a. 市場力量會有效率地配置使用量' },
      { id: 'b', text: 'b. 供給不足（Underprovided）' },
      { id: 'c', text: 'c. 過度使用（Overused）' },
      { id: 'd', text: 'd. 成為一種自然獨占' }
    ],
    correctId: 'c',
    explanation: '共有資源免費開放但具消費敵對性，每位使用者忽略了自己對他人造成的負向外部性，因此在缺乏政府介入或產權界定下會遭到「過度使用」。'
  }
]

function selectQuizOption(q: QuizQuestion, optionId: string) {
  const nextAnswers = { ...progress.value.quizAnswers, [q.id]: optionId }
  const totalCorrect = quizQuestions.filter(
    (item) => nextAnswers[item.id] === item.correctId
  ).length
  saveQuizAnswer(q.id, optionId, totalCorrect)
  emit('complete')
}

const quizScore = computed(() =>
  quizQuestions.filter((q) => progress.value.quizAnswers[q.id] === q.correctId).length
)

const answeredQuizCount = computed(() =>
  quizQuestions.filter((q) => Boolean(progress.value.quizAnswers[q.id])).length
)

const problemItems = [
  {
    label: '習題 1 · 地方政府提供的五項服務分別屬於哪一類財貨？為何政府連非公共財也提供？',
    content:
      '【題目】請判斷警政保護、道路除雪、教育、鄉村道路與市區街道各屬何種財貨？又為什麼政府經常提供並非純粹公共財的項目？\n\n【解答】\n1. 警政保護：一般視為公共財（保護社區治安具威懾效果），但若警力吃緊、派去處理 A 案就無法處理 B 案，則帶有些許共有資源或俱樂部財性質。\n2. 道路除雪：對不塞車的道路而言屬公共財；對繁忙市區道路則像共有資源。\n3. 教育：具排他性（學校可收學費與設入學門檻）且教室名額有限具敵對性，屬於「私有財」（但帶有強大正向外部性）。\n4. 鄉村道路（少車、免費）：不排他也不敵對 → 公共財。\n5. 市區街道（尖峰塞車、免費）：不排他但具敵對性 → 共有資源。\n6. 政府之所以也提供非公共財（如教育、道路），是出於正向外部性考量、自然獨占效率、管理共有資源避免塞車，或基於社會公平與基本保障。'
  },
  {
    label: '習題 2 · Charlie 愛看公共電視影集卻從不捐款：經濟學稱之為何？市場有解法嗎？',
    content:
      '【題目】Charlie 非常喜歡收看地方公共電視台播出的《唐頓莊園》，但每逢電視台募款活動他從不捐一毛錢。\n\n【解答】\n1. 經濟學稱像 Charlie 這樣享受好處卻不願付費的人為「搭便車者（Free Rider）」。\n2. 政府解法：以一般稅收支應公共電視台預算，讓所有受益民眾共同分攤成本。\n3. 私人市場解法：透過播送商業廣告向廣告商收費（讓觀眾用觀看廣告時間間接付費）；而「加密有線電視／串流平台」的出現更是直接改變了技術條件——業者可以將未付費者排除在外，把原本的公共財轉化為「俱樂部財」。'
  },
  {
    label: '習題 3 · 機場免費高速 Wi-Fi：從少人用到人潮爆滿，財貨屬性怎麼變？',
    content:
      '【題目】某城市機場提供免費高速無線網路。起初只有少數旅客連線，後來越來越多旅客發現並同時使用，網速開始大幅變慢。\n\n【解答】\n1. 初期少人使用時：免費開放（不排他），且多一人連線不影響別人網速（無敵對性）→ 屬於「公共財」。\n2. 旅客爆滿、網速變慢後：仍然免費（不排他），但每多一人就搶走頻寬拖慢他人（具敵對性）→ 轉變為「共有資源」。\n3. 衍生問題與解方：會出現過度使用與網路塞車（共有財悲劇）。機場可透過「收取小額連線費」、「限制免費高速時數（超時收費）」或「單一裝置頻寬上限」來矯正擁擠外部性。'
  },
  {
    label: '習題 4 · 為什麼高速公路旁常見垃圾，自家院子卻幾乎沒有？',
    content:
      '【題目】請用本章的經濟學概念，解釋為何高速公路路肩常堆滿垃圾，但私人住宅的庭院卻很少出現垃圾。\n\n【解答】\n高速公路路肩屬於「共有資源」（沒有單一私人所有權人維護），駕駛人隨手丟垃圾會對所有用路人造成負向外部性，卻不必承擔清理成本；相反地，自家院子是「私有財」，產權明確歸屬屋主本人，屋主自己承擔環境髒亂的全部後果，因此有強烈誘因保持整潔並阻止他人亂丟垃圾。'
  },
  {
    label: '習題 5 · 華盛頓地鐵為什麼在尖峰時段收取較高票價？',
    content:
      '【題目】許多大眾運輸系統（如華盛頓特區地鐵 Metro）在上下班尖峰時段收取比離峰更高的票價，背後有什麼經濟邏輯？\n\n【解答】\n離峰時段車廂空曠，多一位乘客幾乎不會影響其他人（無敵對性）；但尖峰時段車廂爆滿，每多一位乘客就會讓車廂更擁擠、拖慢上下車速度，對其他乘客造成負向外部性。收取較高的尖峰票價就像一種「擁擠矯正費」，能誘導時間較彈性的旅客改搭離峰班次，提高整體運輸效率。'
  },
  {
    label: '習題 6 · 富裕小鎮與貧窮小鎮評估紅綠燈時，該用不同的「生命價值」嗎？（開放思辨）',
    content:
      '【題目】高所得者通常比低所得者更願意花錢購買汽車安全配備以降低死亡風險。若一個富裕小鎮與一個貧窮小鎮各自評估是否裝設紅綠燈，成本效益分析師應該對富裕小鎮採用較高的統計生命價值嗎？\n\n【解答】\n這是一個結合「效率」與「公平倫理」的經典辯論：\n• 支持差異化的觀點（效率角度）：如果這筆預算完全由各鎮居民自行課稅負擔，那麼使用當地居民實際願付價格才能反映該鎮在「安全 vs. 其他民生支出（如食物、醫療、住宅）」之間的真實機會成本——強迫貧窮小鎮用極高標準投資紅綠燈，可能排擠更迫切的基本生活資源。\n• 反對差異化的觀點（公平與生命平等角度）：在國家級公共政策中，若因所得高低而賦予不同人命不同價格，會嚴重違背「人命生而平等」的道德共識，也容易加劇弱勢社區的安全落差，因此實務上聯邦機構（如美國交通部）通常對全國統一採用單一統計生命價值。'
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
        <UBadge color="primary" variant="subtle" size="sm">綜合評量</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">字卡 · 隨堂測驗 · 應用習題</UBadge>
      </div>
      <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
        核心概念複習與實戰測驗
      </h2>
    </div>

    <!-- 1. Key Concepts Flashcards -->
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
          一、核心概念翻轉字卡（點擊卡片查看定義與生活案例）
        </h3>
        <UBadge color="neutral" variant="soft" size="xs">共 {{ flashcards.length }} 張</UBadge>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all cursor-pointer min-h-[140px] flex flex-col justify-between"
          :class="
            flippedCards[card.id]
              ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/40 dark:bg-indigo-950/30'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 hover:border-indigo-300 dark:hover:border-indigo-700'
          "
          @click="toggleCard(card.id)"
        >
          <template v-if="!flippedCards[card.id]">
            <div>
              <div class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">{{ card.termEn }}</div>
              <div class="text-base font-bold text-slate-900 dark:text-stone-100">{{ card.termZh }}</div>
            </div>
            <div class="flex items-center gap-1 text-xs text-slate-500 dark:text-stone-400 mt-4">
              <UIcon name="i-lucide-rotate-cw" class="size-3.5" />
              <span>點擊翻面看白話定義</span>
            </div>
          </template>
          <template v-else>
            <div class="space-y-2">
              <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300">{{ card.termZh }}（{{ card.termEn }}）</div>
              <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">{{ card.definition }}</p>
              <p class="text-xs text-slate-500 dark:text-stone-400 leading-relaxed">{{ card.example }}</p>
            </div>
          </template>
        </button>
      </div>
    </div>

    <!-- 2. Quick Check Multiple Choice -->
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
          二、隨堂多選測驗（作答進度自動儲存）
        </h3>
        <UBadge :color="quizScore === quizQuestions.length ? 'success' : 'primary'" variant="subtle" size="sm">
          得分：{{ quizScore }} / {{ quizQuestions.length }}（已作答 {{ answeredQuizCount }} 題）
        </UBadge>
      </div>

      <div class="space-y-4">
        <div
          v-for="q in quizQuestions"
          :key="q.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3"
        >
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ q.question }}</div>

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
              @click="selectQuizOption(q, opt.id)"
            >
              {{ opt.text }}
            </button>
          </div>

          <UAlert
            v-if="progress.quizAnswers[q.id]"
            :color="progress.quizAnswers[q.id] === q.correctId ? 'success' : 'error'"
            variant="subtle"
            :icon="progress.quizAnswers[q.id] === q.correctId ? 'i-lucide-check-circle-2' : 'i-lucide-x-circle'"
            :title="progress.quizAnswers[q.id] === q.correctId ? '答對了！' : '答錯了，看看解析：'"
            :description="q.explanation"
          />
        </div>
      </div>
    </div>

    <!-- 3. Problems and Applications -->
    <div class="space-y-3">
      <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
        三、延伸應用習題與分步解析
      </h3>
      <UAccordion :items="problemItems" type="multiple">
        <template #body="{ item }">
          <div class="whitespace-pre-line text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed pb-2">
            {{ item.content }}
          </div>
        </template>
      </UAccordion>
    </div>
  </section>
</template>
