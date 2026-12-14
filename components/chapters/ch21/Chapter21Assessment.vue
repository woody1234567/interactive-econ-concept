<script setup lang="ts">
import { computed, ref } from 'vue'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch21')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'budget-constraint',
    termEn: 'Budget Constraint',
    termZh: '預算限制線',
    definition: '在既定所得與商品價格下，消費者所能負擔的各種商品消費組合的邊界；其斜率等於兩商品的相對價格。',
    example: '例：月薪 $1,000、披薩 $10、可樂 $2，最多買 100 份披薩或 500 公升可樂，斜率為 5。'
  },
  {
    id: 'indifference-curve',
    termEn: 'Indifference Curve',
    termZh: '無異曲線',
    definition: '將所有帶給消費者「相同滿足感（效用）」的商品組合連結而成的曲線；越高的無異曲線越受偏好且彼此絕不相交。',
    example: '例：對你而言「3 份披薩配 8 公升可樂」與「6 份披薩配 4 公升可樂」一樣開心，兩點便在同一條無異曲線上。'
  },
  {
    id: 'mrs',
    termEn: 'Marginal Rate of Substitution (MRS)',
    termZh: '邊際替代率',
    definition: '在維持同等滿足感的前提下，消費者願意用多少單位的另一種商品，來換取多 1 單位的某商品（即無異曲線的斜率）。',
    example: '例：極餓但不太渴時，願意拿 6 公升可樂換 1 份披薩（MRS = 6）；吃飽後只願拿 1 公升換 1 份（MRS = 1）。'
  },
  {
    id: 'perfect-substitutes',
    termEn: 'Perfect Substitutes',
    termZh: '完全替代品',
    definition: '邊際替代率固定不變、無異曲線呈現「筆直斜線」的兩種商品。',
    example: '例：5 分硬幣與 10 分硬幣，你永遠願意以 2 枚 5 分換 1 枚 10 分（MRS 恆為 2）。'
  },
  {
    id: 'perfect-complements',
    termEn: 'Perfect Complements',
    termZh: '完全互補品',
    definition: '必須依固定比例搭配使用、無異曲線呈現「90 度直角（L 型）」的兩種商品。',
    example: '例：左腳鞋與右腳鞋；5 隻左腳配 7 隻右腳的滿足感與 5 雙完全相同。'
  },
  {
    id: 'normal-good',
    termEn: 'Normal Good',
    termZh: '正常財',
    definition: '當消費者所得增加時，需求量也隨之增加的商品。',
    example: '例：多數餐廳餐點、服飾、休閒旅遊與高品質飲品。'
  },
  {
    id: 'inferior-good',
    termEn: 'Inferior Good',
    termZh: '劣等財',
    definition: '當消費者所得增加時，需求量反而減少的商品（因為消費者改買更高級的替代品）。',
    example: '例：公車搭乘（所得提高後許多人改買私家車或搭計程車）。'
  },
  {
    id: 'income-effect',
    termEn: 'Income Effect',
    termZh: '所得效果',
    definition: '價格變動使消費者的實質購買力改變、移動到較高或較低的無異曲線，進而造成的消費量變化。',
    example: '例：可樂降價讓你感覺變有錢了，於是把多出來的購買力分給披薩與可樂。'
  },
  {
    id: 'substitution-effect',
    termEn: 'Substitution Effect',
    termZh: '替代效果',
    definition: '價格變動改變相對價格，使消費者沿著「同一條」無異曲線移動到新邊際替代率之處，多買相對變便宜的商品。',
    example: '例：可樂降價使披薩相對變貴，即使維持原滿足度不變，也會多買可樂、少買披薩。'
  },
  {
    id: 'giffen-good',
    termEn: 'Giffen Good',
    termZh: '季芬財',
    definition: '一種極為罕見的強烈劣等財：當價格上漲時，負所得效果強烈到壓過替代效果，導致需求量反而上升（需求曲線向右上傾斜）。',
    example: '例：愛爾蘭饑荒時期的馬鈴薯，或中國湖南貧困家戶田野實驗中的主食稻米。'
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
    id: 'ch21-q1',
    question: '1. Emilio 收入 $100，只買披薩（$10）與汽水（$2）。下列哪一種情況會讓他的預算限制線「平行向外移動」？',
    options: [
      { id: 'a', text: '披薩跌到 $5、汽水跌到 $1，同時收入減半為 $50' },
      { id: 'b', text: '披薩漲到 $20、汽水漲到 $4，收入維持 $100 不變' },
      { id: 'c', text: '披薩跌到 $8、汽水跌到 $1，收入增加到 $120' },
      { id: 'd', text: '披薩漲到 $20、汽水漲到 $4，收入增加到 $400' }
    ],
    correctId: 'd',
    explanation: '平行外移必須「相對價格不變（維持 10/2 = 5）」且「實質購買力上升」。選項 D 中相對價格 20/4 = 5 不變，但最大購買量翻倍（披薩由 10 變 20、汽水由 50 變 100），故平行外移！'
  },
  {
    id: 'ch21-q2',
    question: '2. 在無異曲線上的任何一點，該點的斜率衡量的是消費者的什麼？',
    options: [
      { id: 'a', text: '總所得水準' },
      { id: 'b', text: '願意用一種商品交換另一種商品的比率（邊際替代率）' },
      { id: 'c', text: '市場上兩種商品的客觀價格比' },
      { id: 'd', text: '商品的需求價格彈性' }
    ],
    correctId: 'b',
    explanation: '無異曲線的斜率就是邊際替代率（MRS），衡量消費者在維持相同滿足感下，主觀願意用一種商品換取另一種商品的交換率。'
  },
  {
    id: 'ch21-q3',
    question: '3. Matthew 與 Susan 都是追求最適的消費者，市場上襯衫每件 $100、帽子每頂 $50。Matthew 買了 4 件襯衫和 16 頂帽子，Susan 買了 6 件襯衫和 12 頂帽子。由此可推論 Matthew 的邊際替代率為 ___ 頂帽子/件襯衫，而 Susan 為 ___。',
    options: [
      { id: 'a', text: '2；1' },
      { id: 'b', text: '2；2' },
      { id: 'c', text: '4；1' },
      { id: 'd', text: '4；2' }
    ],
    correctId: 'b',
    explanation: '在最適選擇點，所有消費者的邊際替代率都必須等於市場相對價格（$100 / $50 = 2 頂帽子/件襯衫），無論他們實際購買的數量比例為何，兩人的 MRS 皆為 2。'
  },
  {
    id: 'ch21-q4',
    question: '4. Charlie 只買牛奶和麥片。牛奶是正常財，麥片是劣等財。當牛奶價格上漲時，Charlie 會買：',
    options: [
      { id: 'a', text: '兩種商品都變少' },
      { id: 'b', text: '更多牛奶、更少麥片' },
      { id: 'c', text: '更少牛奶、更多麥片' },
      { id: 'd', text: '更少牛奶，但麥片購買量變化不確定' }
    ],
    correctId: 'c',
    explanation: '牛奶漲價時：對牛奶（正常財），替代效果與所得效果都使購買量減少；對麥片（劣等財），牛奶變貴的替代效果使他改買更多麥片，變窮的所得效果也使他買更多劣等財（麥片），兩股力量同向，故麥片必定增加！'
  },
  {
    id: 'ch21-q5',
    question: '5. 如果義大利麵的價格上漲，結果某位消費者反而買了「更多」義大利麵，我們可以推論：',
    options: [
      { id: 'a', text: '義大利麵是正常財，且所得效果大於替代效果' },
      { id: 'b', text: '義大利麵是正常財，且替代效果大於所得效果' },
      { id: 'c', text: '義大利麵是劣等財，且所得效果大於替代效果' },
      { id: 'd', text: '義大利麵是劣等財，且替代效果大於所得效果' }
    ],
    correctId: 'c',
    explanation: '漲價反而買更多即為「季芬財」，必要條件是該商品為強烈劣等財，且使購買量上升的所得效果超過使購買量下降的替代效果。'
  },
  {
    id: 'ch21-q6',
    question: '6. 一個人的勞動供給曲線會「向右上傾斜」（加薪時願意工作更多小時），條件是：',
    options: [
      { id: 'a', text: '休閒是正常財' },
      { id: 'b', text: '消費是正常財' },
      { id: 'c', text: '休閒的所得效果大於替代效果' },
      { id: 'd', text: '休閒的替代效果大於所得效果' }
    ],
    correctId: 'd',
    explanation: '加薪使休閒的機會成本變貴（替代效果 → 少休閒、多工作），但同時讓人變有錢（所得效果 → 多休閒、少工作）。只有當替代效果大於所得效果時，加薪才會增加工時。'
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
    label: '應用題 1：巴西霜害讓咖啡大漲，Jennifer 的咖啡與可頌（皆正常財）會怎麼變？',
    content:
      '(1) 預算限制線變化：咖啡漲價使咖啡軸的截距向內縮減，可頌軸截距不變，預算線向內旋轉。\n(2) 咖啡購買量：因為咖啡是正常財，替代效果（咖啡相對變貴）與所得效果（實質變窮）都指向減少咖啡，因此咖啡必減。\n(3) 可頌購買量方向不確定：替代效果讓人改買相對便宜的可頌（+），但所得效果讓人變窮而少買可頌（-）。若替代效果 > 所得效果，可頌消費增加；若所得效果 > 替代效果，可頌消費反而減少。'
  },
  {
    label: '應用題 2：通膨中性——Jim 的薪水與牛奶、餅乾價格同時上漲 10%',
    content:
      '第一年 Jim 賺 $100，牛奶 $2/夸脫、餅乾 $4/打：最多買 50 夸脫牛奶或 25 打餅乾，相對價格為 2 夸脫牛奶/打餅乾。\n第二年薪水漲 10% 變成 $110，牛奶變 $2.2、餅乾變 $4.4：最多依然買 50 夸脫牛奶（110/2.2）或 25 打餅乾（110/4.4），相對價格也維持 2 不變！\n結論：預算限制線完全沒有移動，Jim 的最適消費組合與第一年一模一樣（經濟學稱此為無貨幣幻覺）。'
  },
  {
    label: '應用題 3：大學生餐費 $60（餐廳每餐 $6、杯湯 $1.50 → $2.00）的季芬財計算',
    content:
      '(1) 原價（杯湯 $1.50）：預算 $60 一半花在餐廳（$30 → 5 餐）、一半花在杯湯（$30 → 20 杯），點 A = (5 餐, 20 杯湯)。\n(2) 漲價後（杯湯漲至 $2.00）：學生只剩 30% 預算（$18 → 3 餐）吃餐廳，其餘 70% 預算（$42 → 21 杯）買杯湯，點 B = (3 餐, 21 杯湯)。\n(3) 結論：杯湯價格從 $1.50 漲到 $2.00，購買量卻從 20 杯增加到 21 杯！這代表杯湯對她而言是強烈劣等財，且所得效果壓過替代效果——杯湯正是需求曲線向右上傾斜的「季芬財（Giffen Good）」。'
  },
  {
    label: '應用題 4：政府開徵 15% 所得稅，會讓人工作變多還是變少？',
    content:
      '開徵 15% 所得稅等同於「稅後時薪下降 15%」，使消費—休閒預算線以 100 小時休閒截距為支點向內旋轉（變平緩）。\n• 替代效果：休閒變便宜了（少工作一小時損失的稅後薪水變少），誘使人們多休息、減少工時。\n• 所得效果：繳稅讓人變窮了，若休閒是正常財，人們買不起那麼多休閒，反而被迫多加班來維持生計。\n因此所得稅究竟讓人工作變少、變多或不變，取決於替代效果與所得效果何者較大！'
  },
  {
    label: '應用題 5：五位消費者的蘋果（$1）與梨子（$2）邊際效用診斷表',
    content:
      '最適條件為 MU_蘋果 / $1 = MU_梨子 / $2（即 MU_梨子 應等於 MU_蘋果 的 2 倍）：\n• Claire（蘋果 MU=6, 梨子 MU=12）：6/1 = 12/2 = 6 → 已達最適！\n• Alex（蘋果 MU=3, 梨子 MU=6）：3/1 = 6/2 = 3 → 已達最適！\n• Phil（蘋果 MU=6, 梨子 MU=6）：蘋果每元效用 6 > 梨子 3 → 應多買蘋果、少買梨子。\n• Haley（蘋果 MU=6, 梨子 MU=3）：蘋果每元效用 6 > 梨子 1.5 → 應多買蘋果、少買梨子。\n• Luke（蘋果 MU=3, 梨子 MU=12）：蘋果每元效用 3 < 梨子 6 → 應多買梨子、少買蘋果。'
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
          核心概念字卡、隨堂選擇測驗與生活實戰習題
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
      <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">三、生活實戰習題（點擊展開逐步詳解）</h3>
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
