<script setup lang="ts">
const emit = defineEmits<{ (e: 'complete'): void }>()

const { progress, saveQuizAnswer } = useLearningProgress('ch16')

interface Flashcard {
  id: string
  termZh: string
  termEn: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'fc-imperfect',
    termZh: '不完全競爭',
    termEn: 'Imperfect Competition',
    definition: '介於完全競爭與獨占之間的市場結構，廠商既面臨同業競爭，又擁有某種程度的定價能力。',
    example: '現實世界中絕大多數產業都屬於不完全競爭，包含寡占與獨占性競爭。'
  },
  {
    id: 'fc-oligopoly',
    termZh: '寡占與四大廠商集中度',
    termEn: 'Oligopoly & Concentration Ratio',
    definition: '由少數幾家大廠主導、產品同質或相似的市場；四大廠商集中度衡量前四大業者的合計市佔率。',
    example: '香菸（98%）、飛機製造（81%）、早餐穀片（80%）都屬高度集中的寡占市場。'
  },
  {
    id: 'fc-mc',
    termZh: '獨占性競爭',
    termEn: 'Monopolistic Competition',
    definition: '具備「眾多賣家、產品差異化、自由進出」三大特徵的市場結構。',
    example: '小說、餐廳、手搖飲、服飾、電影與電腦遊戲皆屬典型案例。'
  },
  {
    id: 'fc-excess',
    termZh: '超額產能',
    termEn: 'Excess Capacity',
    definition: '獨占性競爭廠商在長期均衡時，產量落在平均總成本（ATC）曲線下降段，低於有效率規模的現象。',
    example: '餐廳平時總有空位，技術上能多接待客人來壓低單位成本，但為了維持售價而選擇不降價擴產。'
  },
  {
    id: 'fc-efficient-scale',
    termZh: '有效率規模',
    termEn: 'Efficient Scale',
    definition: '使平均總成本（ATC）達到最低點的產量水準。完全競爭廠商長期必生產於此點。',
    example: '若總成本 TC = 50 + Q²，ATC 最低點出現在 Q = √50 ≈ 7.07，高於獨占性競爭長期產量 Q* = 5。'
  },
  {
    id: 'fc-markup',
    termZh: '價格加價',
    termEn: 'Markup over Marginal Cost',
    definition: '售價高於邊際成本（P > MC）的差額。即使長期經濟利潤為零（P = ATC），獨占性競爭仍保有正加價。',
    example: '正因為 P > MC，每多賣一單位都有邊際貢獻，商家才會寄送優惠券積極招攬新客。'
  },
  {
    id: 'fc-entry-ext',
    termZh: '進入外部性',
    termEn: 'Product-Variety vs. Business-Stealing Externalities',
    definition: '新廠商進入會帶來正向的「產品多樣性外部性」（消費者受惠）與負向的「搶奪商機外部性」（原業者受損）。',
    example: '因兩股力量方向相反，市場上的差異化商品家數可能過少，也可能過多。'
  },
  {
    id: 'fc-signal',
    termZh: '廣告作為品質訊號',
    termEn: 'Advertising as a Signal of Quality',
    definition: '廠商願意投入高昂廣告費本身就是品質保證——只有回購率高的好產品才能靠長期重複購買回收廣告成本。',
    example: '即使天價廣告只請明星微笑吃穀片、沒講成分，消費者依此推論產品好吃仍是理性的。'
  },
  {
    id: 'fc-brand',
    termZh: '品牌聲譽誘因',
    termEn: 'Brand Name Reputation Incentive',
    definition: '知名品牌不僅在購買前提供品質資訊，更因龐大商譽押注而賦予企業嚴格維持品質的財務誘因。',
    example: '全國連鎖餐廳若發生食安事件將重創全數門市商譽，因此比無名小店更有誘因嚴格控管衛生。'
  }
]

const flipped = ref<Record<string, boolean>>({})

function toggleCard(id: string) {
  flipped.value = { ...flipped.value, [id]: !flipped.value[id] }
  emit('complete')
}

interface QuizQuestion {
  id: string
  prompt: string
  options: { id: string; text: string }[]
  correctId: string
  explanation: string
}

const quizQuestions: QuizQuestion[] = [
  {
    id: 'q1',
    prompt: '下列哪一項條件「不」屬於獨占性競爭市場中廠商的特徵？',
    options: [
      { id: 'a', text: '生產與競爭對手有所差異的產品' },
      { id: 'b', text: '被動接受市場決定的價格（價格接受者）' },
      { id: 'c', text: '在短期與長期都追求利潤極大化' },
      { id: 'd', text: '長期可自由進入或退出市場' }
    ],
    correctId: 'b',
    explanation: '因產品具有差異化，獨占性競爭廠商面對負斜率需求曲線，擁有一定的定價能力，並非價格接受者。'
  },
  {
    id: 'q2',
    prompt: '下列哪一種商品最符合「獨占性競爭」的定義？',
    options: [
      { id: 'a', text: '小麥' },
      { id: 'b', text: '自來水' },
      { id: 'c', text: '原油' },
      { id: 'd', text: '汽水與軟性飲料' }
    ],
    correctId: 'd',
    explanation: '小麥與原油屬同質大宗商品（近似完全競爭），自來水屬自然獨占；飲料市場產品高度差異化且品牌眾多，最貼近獨占性競爭。'
  },
  {
    id: 'q3',
    prompt: '在什麼情況下，獨占性競爭廠商會決定「增加產量」以提高利潤？',
    options: [
      { id: 'a', text: '邊際收益大於邊際成本（MR > MC）' },
      { id: 'b', text: '邊際收益大於平均總成本（MR > ATC）' },
      { id: 'c', text: '價格大於邊際成本（P > MC）' },
      { id: 'd', text: '價格大於平均總成本（P > ATC）' }
    ],
    correctId: 'a',
    explanation: '只要多賣一單位帶來的邊際收益高於邊際成本（MR > MC），增產就能增加利潤。注意 P > MC 並不代表 MR > MC。'
  },
  {
    id: 'q4',
    prompt: '在什麼條件下，新廠商會有誘因「進入」一個獨占性競爭市場？',
    options: [
      { id: 'a', text: '邊際收益大於邊際成本（MR > MC）' },
      { id: 'b', text: '邊際收益大於平均總成本（MR > ATC）' },
      { id: 'c', text: '價格大於邊際成本（P > MC）' },
      { id: 'd', text: '價格大於平均總成本（P > ATC）' }
    ],
    correctId: 'd',
    explanation: '當售價 P > ATC 時，既有廠商正賺取正經濟利潤，這會吸引新競爭者進入市場分一杯羹。'
  },
  {
    id: 'q5',
    prompt: '關於處於「長期均衡」的獨占性競爭市場，下列敘述何者正確？',
    options: [
      { id: 'a', text: '價格大於邊際成本（P > MC）' },
      { id: 'b', text: '價格等於邊際收益（P = MR）' },
      { id: 'c', text: '廠商長期維持正經濟利潤' },
      { id: 'd', text: '廠商生產在平均總成本的最低點' }
    ],
    correctId: 'a',
    explanation: '長期均衡時自由進出使 P = ATC（零經濟利潤），需求線與 ATC 相切於下降段，因此產量小於有效率規模，且因負斜率需求仍有 P > MR = MC。'
  },
  {
    id: 'q6',
    prompt: '如果廣告讓消費者對特定品牌更加忠誠、不在乎價差，這會使該品牌的需求價格彈性____，並使價格高於邊際成本的加價（Markup）____。',
    options: [
      { id: 'a', text: '上升；上升' },
      { id: 'b', text: '上升；下降' },
      { id: 'c', text: '下降；上升' },
      { id: 'd', text: '下降；下降' }
    ],
    correctId: 'c',
    explanation: '品牌忠誠度提高會讓消費者對漲價較不敏感（需求彈性下降），賦予廠商更大市場勢力來拉高加價。'
  },
  {
    id: 'q7',
    prompt: '在「廣告作為品質訊號」的穀片故事中，為什麼「廉價廣告」無法向消費者證明產品好吃？',
    options: [
      { id: 'a', text: '因為廉價廣告的畫面不夠精美' },
      { id: 'b', text: '因為廣告太便宜時，連難吃的廠商單靠首次試吃就能回本而跟風打廣告' },
      { id: 'c', text: '因為高品質廠商從不購買便宜廣告' },
      { id: 'd', text: '因為政府會禁止低價廣告播出' }
    ],
    correctId: 'b',
    explanation: '只有當廣告費高到讓沒有回購率的低品質廠商「一打就虧」時，廣告支出才能形成有效的分離訊號。'
  },
  {
    id: 'q8',
    prompt: '新品牌進入獨占性競爭市場時，對既有競爭廠商造成客源與利潤流失，這稱為什麼現象？',
    options: [
      { id: 'a', text: '產品多樣性外部性（正向外部性）' },
      { id: 'b', text: '規模經濟外部性' },
      { id: 'c', text: '搶奪商機外部性（負向外部性）' },
      { id: 'd', text: '自然獨占外部性' }
    ],
    correctId: 'c',
    explanation: '新進廠商搶走既有業者的顧客與利潤，屬於負向的搶奪商機外部性（Business-Stealing Externality）。'
  }
]

const selectedOptions = ref<Record<string, string>>({})

onMounted(() => {
  selectedOptions.value = { ...progress.value.quizAnswers }
})

function selectAnswer(q: QuizQuestion, optId: string) {
  const next = { ...selectedOptions.value, [q.id]: optId }
  selectedOptions.value = next
  const nextCorrect = quizQuestions.filter((item) => next[item.id] === item.correctId).length
  saveQuizAnswer(q.id, optId, nextCorrect)
  emit('complete')
}

const quizScore = computed(() =>
  quizQuestions.filter((q) => selectedOptions.value[q.id] === q.correctId).length
)

const quizAnswered = computed(() => Object.keys(selectedOptions.value).length)

const problemItems = [
  {
    label: '習題 1｜飲品市場大分類：自來水、瓶裝水、可樂與啤酒分別屬於哪種市場？',
    content:
      '• 自來水（獨占 Monopoly）：單一地區由一家公用事業透過管線獨家供應，具自然獨占特性。\n• 瓶裝水（獨占性競爭 Monopolistic Competition）：眾多品牌競爭，但透過水源、口感與包裝塑造差異，進出門檻低。\n• 可樂（寡占 Oligopoly）：雖然有小品牌，但全球市場主要由可口可樂與百事可樂兩大巨頭高度主導。\n• 啤酒（寡占或獨占性競爭）：主流平價啤酒由少數跨國酒商高度集中（寡占），但精釀啤酒市場有大量獨立酒廠與獨特風味（獨占性競爭）。'
  },
  {
    label: '習題 2｜牙膏品牌 Sparkle 的長期均衡與管制衝擊',
    content:
      'Sparkle 是眾多牙膏品牌之一，目前處於長期均衡：\n1. 利潤：因自由進出，長期均衡必為「零經濟利潤（P = ATC）」，需求線與 ATC 相切於 MR = MC 對應的產量 Q*。\n2. 福利與無謂損失：消費者剩餘為需求線下方、P* 上方的三角形；因 P* > MC，產量低於社會最適水準（P = MC），在 Q* 與社會最適產量之間產生無謂損失（DWL）。\n3. 若政府強制 Sparkle 生產社會最適產量（令 P = MC）：因為長期均衡原本就在 ATC 下降段且 P = ATC，強制降價至 MC 會導致 P < ATC，Sparkle 將陷入虧損而面臨倒閉（除非政府補貼），消費者短期雖買到便宜牙膏，長期卻可能失去該品牌選擇。'
  },
  {
    label: '習題 3｜N 家廠商的代數求解：需求 Q = 100/N − P，總成本 TC = 50 + Q²',
    content:
      '• (a) N 增加時，每家廠商的需求曲線會「向左下方移動」（截距 100/N 變小），因為市場瓜分者變多。\n• (b) 利潤極大化令 MR = MC：100/N − 2Q = 2Q ⇒ 4Q = 100/N ⇒ 每家產量 Q* = 25/N。\n• (c) 代回需求線得售價 P* = 100/N − 25/N = 75/N。\n• (d) 每家利潤 π = P*·Q* − (50 + Q*²) = 1875/N² − 50 − 625/N² = 1250/N² − 50。\n• (e) 長期均衡令 π = 0：1250/N² = 50 ⇒ N² = 25 ⇒ 長期共有 N* = 5 家廠商（此時每家 Q* = 5、P* = 15、MC = 10、ATC = 15）。'
  },
  {
    label: '習題 4｜堅果鎮花生醬揭密：當差異化消失、轉為完全競爭後會怎樣？',
    content:
      '原本花生醬市場處於獨占性競爭長期均衡（P > MC，P = ATC，產量低於有效率規模）。某天消費者倡議者揭露所有品牌成分完全相同，市場隨即轉為完全競爭並重新達到長期均衡：\n• 價格 P：下降（從原本切於 ATC 下降段的較高價，降到 ATC 最低點）。\n• 單店產量 Q：增加（從有超額產能的產量，擴張到有效率規模）。\n• 平均總成本 ATC：下降（滑落至最低點 min ATC）。\n• 邊際成本 MC：上升（因產量增加且 MC 曲線正斜率，MC 上升至等於新價格）。\n• 經濟利潤：維持不變（兩種市場結構的長期經濟利潤皆為 0）。'
  },
  {
    label: '習題 5｜Sleek 球鞋：消費者更在意設計風格差異，長期價格與彈性如何變化？',
    content:
      '• 短期獲利時，新鞋廠湧入會使 Sleek 的需求線左移，價格與產量下降、經濟利潤歸零。\n• 若消費者隨時間變得更重視不同品牌間的風格差異，每雙鞋的替代性降低，單一廠商的需求價格彈性會「下降」（需求曲線變得更陡峭）。\n• 較陡峭的需求曲線與 U 型 ATC 曲線相切時，切點會落在更左側、更高的位置：因此長期下 Sleek 的「售價上升、單店產量下降（超額產能擴大）」，但因自由進出依然存在，長期經濟利潤仍維持為「零」。\n• 在利潤極大化點，因為 MR = MC > 0，而線性或一般需求線只有在「富有彈性區間（彈性 > 1）」邊際收益才為正，所以 Sleek 的定價點必位於需求線的富有彈性區段！'
  }
]
</script>

<template>
  <section
    id="sec-assessment"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-8"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">學習檢核 · 評量中心</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">字卡 · 測驗 · 應用題</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          核心概念字卡、隨堂測驗與實戰習題
        </h2>
      </div>
      <UBadge color="success" variant="soft" size="sm">
        測驗進度：{{ quizAnswered }} / {{ quizQuestions.length }}（答對 {{ quizScore }} 題）
      </UBadge>
    </div>

    <!-- Part 1: Key Concepts Flashcards -->
    <div class="space-y-3">
      <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
        <UIcon name="i-lucide-layers" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        1. 核心概念翻轉字卡（點擊卡片翻面）
      </h3>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all cursor-pointer min-h-[140px] flex flex-col justify-between"
          :class="
            flipped[card.id]
              ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/35'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="toggleCard(card.id)"
        >
          <template v-if="!flipped[card.id]">
            <div>
              <div class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">點擊查看定義</div>
              <div class="text-base font-bold text-slate-900 dark:text-stone-100">{{ card.termZh }}</div>
              <div class="text-xs text-slate-500 dark:text-stone-400 mt-0.5">{{ card.termEn }}</div>
            </div>
            <div class="text-xs text-slate-400 dark:text-stone-500 flex items-center gap-1 mt-3">
              <UIcon name="i-lucide-rotate-cw" class="w-3.5 h-3.5" /> 翻轉字卡
            </div>
          </template>
          <template v-else>
            <div class="space-y-2">
              <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300">{{ card.termZh }}</div>
              <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">{{ card.definition }}</p>
              <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed border-t border-indigo-200/70 dark:border-indigo-800/60 pt-1.5">
                <strong>例子：</strong>{{ card.example }}
              </p>
            </div>
          </template>
        </button>
      </div>
    </div>

    <!-- Part 2: Quick Check Multiple Choice -->
    <div class="space-y-4">
      <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
        <UIcon name="i-lucide-check-square" class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
        2. 隨堂選擇題（作答自動儲存進度）
      </h3>

      <div class="space-y-3">
        <div
          v-for="(q, idx) in quizQuestions"
          :key="q.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3"
        >
          <div class="text-xs sm:text-sm font-bold text-slate-900 dark:text-stone-100">
            {{ idx + 1 }}. {{ q.prompt }}
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              v-for="opt in q.options"
              :key="opt.id"
              type="button"
              class="text-left rounded-lg border px-3 py-2 text-xs sm:text-sm transition-colors cursor-pointer"
              :class="
                selectedOptions[q.id] === opt.id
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
            v-if="selectedOptions[q.id]"
            class="rounded-lg p-3 text-xs leading-relaxed"
            :class="
              selectedOptions[q.id] === q.correctId
                ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800/70'
                : 'bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 border border-rose-200 dark:border-rose-800/70'
            "
          >
            <strong>{{ selectedOptions[q.id] === q.correctId ? '答對了！' : '再確認一下：' }}</strong>
            {{ q.explanation }}
          </div>
        </div>
      </div>
    </div>

    <!-- Part 3: Problems and Applications -->
    <div class="space-y-3">
      <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
        <UIcon name="i-lucide-book-open-check" class="w-4 h-4 text-amber-600 dark:text-amber-400" />
        3. 實戰應用習題（點擊展開逐步解析）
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
