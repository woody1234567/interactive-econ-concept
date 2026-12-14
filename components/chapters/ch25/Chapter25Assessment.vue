<script setup lang="ts">
import { computed, ref } from 'vue'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch25')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'productivity',
    termEn: 'Productivity',
    termZh: '生產力',
    definition: '每單位勞動投入（例如每工作一小時）所能生產的商品與服務數量，是決定一國長期生活水準的最關鍵因素。',
    example: '例：魯賓遜每小時捕獲的魚越多，他能享用的晚餐與閒暇就越豐富。'
  },
  {
    id: 'physical-capital',
    termEn: 'Physical Capital',
    termZh: '實物資本',
    definition: '用來生產商品與服務的機器設備、工具與廠房存量；它本身也是過去生產過程所製造出來的「被生產要素」。',
    example: '例：木匠使用的電動鋸、車床、工廠建築與運輸卡車。'
  },
  {
    id: 'human-capital',
    termEn: 'Human Capital',
    termZh: '人力資本',
    definition: '勞動者透過教育、職業訓練、工作經驗與健康營養所累積的知識、技能與體能。',
    example: '例：大學專業學位、醫師臨床訓練、在職技術培訓與良好的幼年營養。'
  },
  {
    id: 'natural-resources',
    termEn: 'Natural Resources',
    termZh: '自然資源',
    definition: '由大自然提供的生產投入，包含可再生資源（森林、漁業）與不可再生資源（石油、礦藏）。有助富裕但並非必要條件。',
    example: '例：沙烏地阿拉伯的油田；但日本缺乏自然資源仍靠貿易與科技致富。'
  },
  {
    id: 'technological-knowledge',
    termEn: 'Technological Knowledge',
    termZh: '技術知識',
    definition: '整個社會對於「如何以最佳方式生產商品與服務」的理解（如教科書的內容品質），包含公共知識、專有配方與專利技術。',
    example: '例：福特的汽車組裝線、光纖通訊技術與新藥化學分子式。'
  },
  {
    id: 'constant-returns-to-scale',
    termEn: 'Constant Returns to Scale',
    termZh: '規模報酬不變',
    definition: '生產函數的一項重要性質：若將所有投入要素（勞動、實物資本、人力資本、自然資源）同步變為 x 倍，總產出也會精準變為 x 倍。',
    example: '例：將工廠規模、員工與機器全數加倍，總產量也剛好翻倍，但每位工人的平均產出不變。'
  },
  {
    id: 'diminishing-returns',
    termEn: 'Diminishing Returns',
    termZh: '報酬遞減',
    definition: '隨著某項投入（如實物資本）存量持續增加，每多增加一單位投入所能帶來的額外產出會越來越小。',
    example: '例：給徒手勞工第一台推土機產出大增；但當每人已有十台機器時，多加一台的邊際效益微乎其微。'
  },
  {
    id: 'catch-up-effect',
    termEn: 'Catch-Up Effect',
    termZh: '追趕效應',
    definition: '在其他條件相同下，起步較貧窮的國家因為原本資本存量極低、資本邊際報酬極高，往往比已開發富國更容易實現高速成長。',
    example: '例：1960–1990 年南韓與美國投資占比相近，但南韓年成長逾 6%，美國僅約 2%。'
  },
  {
    id: 'fdi-vs-fpi',
    termEn: 'Foreign Direct vs. Portfolio Investment',
    termZh: '外人直接投資 vs. 證券投資',
    definition: '外人直接投資（FDI）由外資擁有並實際經營工廠；外人證券投資（FPI）則是外資出錢買股票或債券，但由當地人經營。',
    example: '例：豐田在美國設廠屬 FDI；美國投資人購買台積電股票則屬 FPI。'
  },
  {
    id: 'outward-inward-policies',
    termEn: 'Outward- vs. Inward-Oriented Policies',
    termZh: '外向型 vs. 內向型政策',
    definition: '外向型政策積極消除貿易障礙以融入全球市場；內向型政策則透過關稅與限制保護國內產業，往往導致成長停滯。',
    example: '例：台灣、新加坡與南韓採外向政策高速起飛；20 世紀阿根廷採內向政策則相對落後。'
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
    id: 'ch25-q1',
    question: '1. 過去一世紀以來，美國人均實質 GDP 平均每年大約成長 ____%，這意味著平均所得大約每 ____ 年就會翻倍一次。',
    options: [
      { id: 'a', text: '2%，14 年' },
      { id: 'b', text: '2%，35 年' },
      { id: 'c', text: '5%，14 年' },
      { id: 'd', text: '5%，35 年' }
    ],
    correctId: 'b',
    explanation: '美國百年長期人均實質 GDP 年均成長約 2%；依 70 法則（70 ÷ 2 = 35），平均所得大約每 35 年翻倍一次。'
  },
  {
    id: 'ch25-q2',
    question: '2. 世界上富裕國家（如日本、德國）的人均所得，大約是貧窮國家（如巴基斯坦、印度）的幾倍？',
    options: [
      { id: 'a', text: '約 3 倍' },
      { id: 'b', text: '約 6 倍' },
      { id: 'c', text: '約 12 倍' },
      { id: 'd', text: '約 36 倍' }
    ],
    correctId: 'c',
    explanation: '日本與德國人均實質 GDP 約 3.5 萬至 3.8 萬美元，印度與巴基斯坦約 2,800 至 3,300 美元，差距約為 12 倍（超過十倍）。'
  },
  {
    id: 'ch25-q3',
    question: '3. 多數經濟學家 ____ 自然資源最終會限制經濟成長。他們舉出的關鍵證據是：經通膨調整後，多數自然資源的實質價格在長期呈現 ____ 趨勢。',
    options: [
      { id: 'a', text: '擔憂；上升' },
      { id: 'b', text: '擔憂；下降' },
      { id: 'c', text: '不擔憂；上升' },
      { id: 'd', text: '不擔憂；穩定或下降' }
    ],
    correctId: 'd',
    explanation: '市場價格反映稀缺程度。長期而言多數自然資源的實質價格並未飆漲，反而保持穩定或下跌，顯示技術進步與替代品開發的速度勝過資源消耗。'
  },
  {
    id: 'ch25-q4',
    question: '4. 由於資本具有「報酬遞減（Diminishing Returns）」的特性，提高全國儲蓄與投資率並不會帶來較高的：',
    options: [
      { id: 'a', text: '長期人均所得水準' },
      { id: 'b', text: '短期人均所得水準' },
      { id: 'c', text: '長期經濟成長率' },
      { id: 'd', text: '短期經濟成長率' }
    ],
    correctId: 'c',
    explanation: '提高儲蓄率會在過渡期（數十年）帶來較高成長率，並永久提高長期的人均所得與生產力「水準」；但因資本報酬遞減，長期成長率最終仍會回落。'
  },
  {
    id: 'ch25-q5',
    question: '5. 當日本汽車製造商豐田（Toyota）在美國擴建汽車工廠時，對美國的 GDP 與 GNP 最可能產生什麼影響？',
    options: [
      { id: 'a', text: 'GDP 上升，但 GNP 下降' },
      { id: 'b', text: 'GNP 上升，但 GDP 下降' },
      { id: 'c', text: 'GDP 與 GNP 皆上升，且 GDP 增幅大於 GNP' },
      { id: 'd', text: 'GDP 與 GNP 皆上升，且 GNP 增幅大於 GDP' }
    ],
    correctId: 'c',
    explanation: '工廠在美國境內生產，全部產出都計入美國 GDP；但部分利潤會匯回日本母公司，只有美國員工薪資與在地所得計入美國 GNP，因此兩者皆增且 GDP 增幅較大。'
  },
  {
    id: 'ch25-q6',
    question: '6. 18 世紀經濟思想家馬爾薩斯（Thomas Robert Malthus）認為，人口持續成長將會導致什麼結果？',
    options: [
      { id: 'a', text: '持續超出地球糧食生產能力，使人類注定永陷貧窮與飢荒' },
      { id: 'b', text: '稀釋每位工人平均擁有的機器資本存量，壓低生產力' },
      { id: 'c', text: '誕生更多科學家與發明家，加速全人類的技術進步' },
      { id: 'd', text: '隨著節育觀念普及而自動降回永續水準' }
    ],
    correctId: 'a',
    explanation: '馬爾薩斯主張人口增長速度遠快於糧食供給，唯有貧困與災厄能抑制人口；選項 B 屬於現代資本稀釋理論，選項 C 則是克雷默的技術進步假說。'
  }
]

const selectAnswer = (qId: string, optionId: string) => {
  const nextAnswers = { ...progress.value.quizAnswers, [qId]: optionId }
  const nextCorrect = quizQuestions.filter((q) => nextAnswers[q.id] === q.correctId).length
  saveQuizAnswer(qId, optionId, nextCorrect)
  emit('complete')
}

const score = computed(() => {
  return quizQuestions.filter((q) => progress.value.quizAnswers[q.id] === q.correctId).length
})

const answeredCount = computed(() => {
  return quizQuestions.filter((q) => Boolean(progress.value.quizAnswers[q.id])).length
})

const problems = [
  {
    label: '實戰題 1：既然美國進口大量商品，為何還說高生活水準必須靠本國生產力？',
    content:
      '【解析】國際貿易並非單向贈與，而是以本國生產的商品去交換外國商品。美國之所以能向全球進口大量汽車、電子產品與消費品，正是因為美國工人具有極高生產力，能生產高價值的軟體、飛機、農產品與金融服務出口（或以具購買力的美元償付）。如果一個國家自己沒有生產力，就拿不出有價值的東西去跟世界交換，自然無法透過進口維持高生活水準。'
  },
  {
    label: '實戰題 2：假設社會決定減少當期消費、增加投資，會對誰有利、對誰不利？',
    content:
      '【解析】(1) 對成長的影響：增加投資會累積更多實物資本，在未來數十年間推升經濟成長率，並永久提高未來的生產力與人均所得水準。(2) 受益與受損群體：受惠者是「年輕世代與未來世代」（以及資本財產業的從業人員），他們將享有更高的長期所得與消費；受損者則是「當下的消費世代（特別是年長者）」以及消費品產業，因為他們在當期必須犧牲消費，卻未必活到享受長期資本紅利的那一天。'
  },
  {
    label: '實戰題 3：國民所得帳把「學費」算作消費支出，你認為教育與醫療支出屬於消費還是投資？',
    content:
      '【解析】從經濟學本質來看，教育支出（學費、書籍與求學時間）是對「人力資本」的投資，能顯著提升未來的生產力與終身所得（雖然同時也帶有學習樂趣的消費成分）。政府對醫療保健的支出同樣具有雙重性質：針對兒童與青壯年的疫苗、營養與醫療能直接提升未來數十年的勞動生產力，偏向「人力資本投資」；針對高齡退休人口的照護雖然極具人道與福利價值，但因不再重返勞動市場，在生產力模型中較接近「社會消費」。'
  },
  {
    label: '實戰題 4：投資資本的機會成本是什麼？一個國家有可能「過度投資」嗎？',
    content:
      '【解析】投資實物資本的機會成本是「放棄當下的消費」；投資人力資本（唸書）的機會成本則是「放棄求學期間原本可以賺取的薪資與休閒」。是的，國家有可能過度投資！由於資本存在報酬遞減，當資本存量已經高到新增機器所帶來的微薄產出，甚至低於維護與折舊成本（或低於人們對當期消費的重視程度）時，繼續強迫儲蓄反而會降低國民一生的總消費福祉。人力資本亦同，若每個人都無限期唸書而不投入生產，社會當期產出將嚴重不足。'
  },
  {
    label: '實戰題 5：外國投資人在美國大舉設廠與買股，為何「有外資」勝過「沒外資」，但「本國人自己投資」又更好？',
    content:
      '【解析】(1) 有外資勝過沒外資：外國資金增加了美國境內的機器與廠房（資本存量），提高美國勞工的邊際生產力與實質薪資，同時也可能引進海外管理與製造技術。(2) 本國人自己投資更好：若由美國人自己儲蓄並投資，所有資本利潤與股利都將留在美國居民手中，使美國人的國民總所得（GNP）與 GDP 同步最大化，而不必將部分利潤匯回海外投資人。'
  },
  {
    label: '實戰題 6：女性受教權、健康與亞當史密斯的「和平、輕稅與公正司法」如何促進成長？',
    content:
      '【解析】(1) 提升開發中國家女性中學就學率有雙重紅利：直接增加全國人力資本存量與生產力；同時提高女性的就業機會與生育機會成本，減緩過快的人口成長與資本稀釋，並改善下一代兒童的營養與教育。(2) 亞當史密斯的三條件正呼應現代制度經濟學：「和平」代表政治穩定、避免戰亂摧毀資本；「輕稅」保留工作與投資誘因；「公正司法」確保產權受保障與契約被履行，讓市場價格這隻看不見的手順暢協調分工。'
  }
]
</script>

<template>
  <section id="sec-assessment" class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-8">
    <div>
      <div class="flex flex-wrap items-center gap-2 mb-1">
        <UBadge color="success" variant="subtle" size="sm">總複習 · 字卡、測驗與應用題</UBadge>
      </div>
      <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">觀念字卡、隨堂測驗與實戰習題</h2>
    </div>

    <!-- 1. Flashcards -->
    <div class="space-y-3">
      <div class="flex items-center justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">一、核心名詞翻轉字卡（點擊卡片查看白話定義與實例）</h3>
        <UBadge color="neutral" variant="soft" size="xs">{{ flashcards.length }} 張字卡</UBadge>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all cursor-pointer min-h-[132px] flex flex-col justify-between"
          :class="
            flippedIds[card.id]
              ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/35 shadow-sm'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="toggleCard(card.id)"
        >
          <template v-if="!flippedIds[card.id]">
            <div>
              <div class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">{{ card.termEn }}</div>
              <div class="text-base font-bold text-slate-900 dark:text-stone-100">{{ card.termZh }}</div>
            </div>
            <div class="flex items-center gap-1 text-xs text-slate-500 dark:text-stone-400 mt-4">
              <UIcon name="i-lucide-rotate-cw" class="w-3.5 h-3.5" />
              <span>點擊翻面看解說</span>
            </div>
          </template>
          <template v-else>
            <div class="space-y-2">
              <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300">{{ card.termZh }}（{{ card.termEn }}）</div>
              <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">{{ card.definition }}</p>
              <p class="text-xs text-slate-500 dark:text-stone-400 border-t border-indigo-200/70 dark:border-indigo-800/60 pt-1.5">{{ card.example }}</p>
            </div>
          </template>
        </button>
      </div>
    </div>

    <!-- 2. Quick Check Multiple Choice -->
    <div class="space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">二、隨堂選擇題（自動儲存作答紀錄）</h3>
        <UBadge :color="score === quizQuestions.length ? 'success' : 'primary'" variant="subtle" size="sm">
          目前答對：{{ score }} / {{ quizQuestions.length }}（已作答 {{ answeredCount }} 題）
        </UBadge>
      </div>

      <div class="space-y-4">
        <div
          v-for="q in quizQuestions"
          :key="q.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3"
        >
          <div class="text-sm font-semibold text-slate-900 dark:text-stone-100 leading-relaxed">{{ q.question }}</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              v-for="opt in q.options"
              :key="opt.id"
              type="button"
              class="text-left rounded-lg border px-3 py-2.5 text-xs sm:text-sm transition-all cursor-pointer"
              :class="{
                'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100 font-semibold':
                  progress.quizAnswers[q.id] === opt.id && opt.id === q.correctId,
                'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-950 dark:text-rose-100 font-semibold':
                  progress.quizAnswers[q.id] === opt.id && opt.id !== q.correctId,
                'border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200':
                  Boolean(progress.quizAnswers[q.id]) && progress.quizAnswers[q.id] !== opt.id && opt.id === q.correctId,
                'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700':
                  !progress.quizAnswers[q.id] ||
                  (progress.quizAnswers[q.id] !== opt.id && opt.id !== q.correctId)
              }"
              @click="selectAnswer(q.id, opt.id)"
            >
              <span class="font-bold uppercase mr-1.5">{{ opt.id }}.</span>{{ opt.text }}
            </button>
          </div>
          <UAlert
            v-if="progress.quizAnswers[q.id]"
            :color="progress.quizAnswers[q.id] === q.correctId ? 'success' : 'error'"
            variant="subtle"
            :icon="progress.quizAnswers[q.id] === q.correctId ? 'i-lucide-check-circle-2' : 'i-lucide-x-circle'"
            :title="progress.quizAnswers[q.id] === q.correctId ? '答對了！' : `再想一下！正確答案為 (${q.correctId.toUpperCase()})`"
            :description="q.explanation"
          />
        </div>
      </div>
    </div>

    <!-- 3. Problems and Applications -->
    <div class="space-y-3">
      <div>
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">三、實戰應用與思考題（點擊展開逐步解析）</h3>
        <p class="text-xs text-slate-600 dark:text-stone-400">先試著用本章建立的生產力、報酬遞減與制度框架自行作答，再展開參考解析。</p>
      </div>
      <UAccordion :items="problems" @click="emit('complete')" />
    </div>
  </section>
</template>
