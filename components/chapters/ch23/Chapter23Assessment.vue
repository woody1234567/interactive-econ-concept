<script setup lang="ts">
const emit = defineEmits<{ (e: 'complete'): void }>()

const { progress, saveQuizAnswer } = useLearningProgress('ch23')

interface Flashcard {
  id: string
  termZh: string
  termEn: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'fc-1',
    termZh: '個體經濟學',
    termEn: 'Microeconomics',
    definition: '研究個別家戶與廠商如何做決策，以及他們如何在個別市場中互動的學門。',
    example: '咖啡店如何定價、家庭如何分配每月預算。'
  },
  {
    id: 'fc-2',
    termZh: '總體經濟學',
    termEn: 'Macroeconomics',
    definition: '研究整個經濟體層級現象的學門，包括通貨膨脹、失業率與長期經濟成長。',
    example: '全國實質 GDP 成長率、央行如何因應景氣衰退。'
  },
  {
    id: 'fc-3',
    termZh: '國內生產毛額（GDP）',
    termEn: 'Gross Domestic Product',
    definition: '在一特定期間內，一國境內所生產之所有最終財貨與勞務的市場總價值。',
    example: '同時衡量一國的總所得與對新產出商品勞務的總支出。'
  },
  {
    id: 'fc-4',
    termZh: '消費（C）',
    termEn: 'Consumption',
    definition: '家戶在財貨（耐久財、非耐久財）與勞務（含教育、醫療）上的支出，但不包含購買新屋。',
    example: '買冰箱、吃披薩、理髮與大學學費，通常佔 GDP 約七成。'
  },
  {
    id: 'fc-5',
    termZh: '投資（I）',
    termEn: 'Investment',
    definition: '購買未來用來生產更多財貨與勞務的資本設備、廠房建築、存貨變動，以及家戶購買新建住宅。',
    example: '車廠擴建產線、新完工的透天厝、年底新增的商品庫存（不含買賣股票）。'
  },
  {
    id: 'fc-6',
    termZh: '政府購買（G）',
    termEn: 'Government Purchases',
    definition: '中央與地方政府購買財貨與勞務的支出，含公務員薪資與公共工程，但不含移轉性支付。',
    example: '重鋪高速公路、支付公立教師薪資；不含社會安全年金與失業救濟。'
  },
  {
    id: 'fc-7',
    termZh: '淨出口（NX）',
    termEn: 'Net Exports',
    definition: '外國人購買本國產品的支出（出口）減去本國居民購買外國產品的支出（進口）。',
    example: '波音客機賣給英國航空使 NX 增加；國人買瑞典 Volvo 汽車使 NX 減少（與 C 抵銷）。'
  },
  {
    id: 'fc-8',
    termZh: '名目 GDP',
    termEn: 'Nominal GDP',
    definition: '以「當期市場價格」計算之財貨與勞務總產值，同時受到產量與物價變動影響。',
    example: '2015 年產量 × 2015 年當期價格。'
  },
  {
    id: 'fc-9',
    termZh: '實質 GDP',
    termEn: 'Real GDP',
    definition: '以「固定基期年價格」計算之財貨與勞務總產值，剔除物價波動、純粹反映實質產量變化。',
    example: '2015 年產量 × 2013 年基期價格；衡量經濟成長的標準依據。'
  },
  {
    id: 'fc-10',
    termZh: 'GDP 平減指數',
    termEn: 'GDP Deflator',
    definition: '名目 GDP 除以實質 GDP 再乘以 100 的物價水準指標，基期年恆等於 100。',
    example: '平減指數從 100 升至 171，代表整體物價水準上漲 71%。'
  }
]

const flippedIds = ref<Record<string, boolean>>({})

function toggleCard(id: string) {
  flippedIds.value = { ...flippedIds.value, [id]: !flippedIds.value[id] }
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
    id: 'q23-1',
    question: '如果一根熱狗賣 $2、一個漢堡賣 $4，那麼生產 30 根熱狗對 GDP 的貢獻等同於生產幾個漢堡？',
    options: [
      { id: 'a', text: '5 個' },
      { id: 'b', text: '15 個' },
      { id: 'c', text: '30 個' },
      { id: 'd', text: '60 個' }
    ],
    correctId: 'b',
    explanation: 'GDP 以市場價格衡量價值。30 根熱狗市值 = 30 × $2 = $60；每個漢堡 $4，故等於 $60 ÷ $4 = 15 個漢堡。'
  },
  {
    id: 'q23-2',
    question: '牧羊人安格斯把羊毛以 $20 賣給織毛衣師傅巴納比。巴納比織了 2 件市價各 $40 的毛衣，其中 1 件賣給顧客，另 1 件留在店裡架上待日後出售。請問這個經濟體的 GDP 是多少？',
    options: [
      { id: 'a', text: '$40' },
      { id: 'b', text: '$60' },
      { id: 'c', text: '$80' },
      { id: 'd', text: '$100' }
    ],
    correctId: 'c',
    explanation: '羊毛 $20 是中間財不重複計入；已售出毛衣計入消費 $40，留在架上的毛衣計入存貨投資 $40，合計 GDP = $80。'
  },
  {
    id: 'q23-3',
    question: '下列哪一項交易「不會」增加美國的 GDP？',
    options: [
      { id: 'a', text: '法國航空向美國波音公司購買一架客機' },
      { id: 'b', text: '通用汽車在北卡羅來納州興建一座新車廠' },
      { id: 'c', text: '紐約市政府支付薪資給一名警察' },
      { id: 'd', text: '聯邦政府寄出一張社會安全福利支票給你的祖母' }
    ],
    correctId: 'd',
    explanation: '社會安全福利屬於移轉性支付（Transfer Payment），並非交換當期生產的商品或勞務，因此不計入政府購買 G 與 GDP。'
  },
  {
    id: 'q23-4',
    question: '一位美國人買了一雙在義大利製造的皮鞋，美國國民所得帳會如何記錄這筆交易？',
    options: [
      { id: 'a', text: '淨出口與 GDP 雙雙上升' },
      { id: 'b', text: '淨出口與 GDP 雙雙下降' },
      { id: 'c', text: '淨出口下降，但 GDP 維持不變' },
      { id: 'd', text: '淨出口不變，但 GDP 上升' }
    ],
    correctId: 'c',
    explanation: '消費 C 增加皮鞋金額，同時進口增加使淨出口 NX 減少相同金額，兩者在 Y = C + I + G + NX 中完全抵銷，GDP 不變。'
  },
  {
    id: 'q23-5',
    question: '在典型大型經濟體（例如美國）的 GDP 四大組成中，佔比最大的是哪一項？',
    options: [
      { id: 'a', text: '消費（Consumption, C）' },
      { id: 'b', text: '投資（Investment, I）' },
      { id: 'c', text: '政府購買（Government Purchases, G）' },
      { id: 'd', text: '淨出口（Net Exports, NX）' }
    ],
    correctId: 'a',
    explanation: '家戶消費（C）通常佔美國 GDP 約 70% 左右，遠高於政府購買（約 20%）與投資（約 13%）。'
  },
  {
    id: 'q23-6',
    question: '如果整個經濟體所有商品的「產量都增加 10%」，同時所有商品的「價格都下跌 10%」，會發生什麼結果？',
    options: [
      { id: 'a', text: '實質 GDP 上升 10%，名目 GDP 下降 10%' },
      { id: 'b', text: '實質 GDP 上升 10%，名目 GDP 幾乎不變（約下降 1%）' },
      { id: 'c', text: '實質 GDP 不變，名目 GDP 上升 10%' },
      { id: 'd', text: '實質 GDP 不變，名目 GDP 下降 10%' }
    ],
    correctId: 'b',
    explanation: '實質 GDP 固定基期價格，因此產量增 10% 使實質 GDP 精確上升 10%；名目 GDP = P × Q，(0.9 × 1.1 = 0.99)，與原水準幾乎不變（依標準近似說法為維持不變）。'
  }
]

const selectedAnswers = computed(() => progress.value.quizAnswers)

const score = computed(() =>
  quizQuestions.filter((q) => selectedAnswers.value[q.id] === q.correctId).length
)

function chooseOption(qId: string, optId: string) {
  const nextAnswers = { ...selectedAnswers.value, [qId]: optId }
  const nextCorrect = quizQuestions.filter((q) => nextAnswers[q.id] === q.correctId).length
  saveQuizAnswer(qId, optId, nextCorrect)
  emit('complete')
}

const applicationProblems = [
  {
    label: '應用題 1 · 七筆生活交易的 GDP 組成歸類',
    content:
      '判斷下列交易影響哪個 GDP 項目：(a) 家庭買新冰箱 → C 增加；(b) 阿姨買全新房屋 → I 增加（新屋屬投資）；(c) 福特從庫存賣出一台野馬 → C 增加、I 減少（存貨減少），GDP 淨變動為 0；(d) 你買一個披薩 → C 增加；(e) 加州重鋪 101 號公路 → G 增加；(f) 父母買一瓶法國紅酒 → C 增加、NX 減少，GDP 不變；(g) 本田在俄亥俄州擴建工廠 → I 增加（境內生產計入美國 GDP）。'
  },
  {
    label: '應用題 2 · 牛奶與蜂蜜之國：純量增 vs. 純通膨（2013–2015）',
    content:
      '假設某國只產牛奶與蜂蜜：2013 年牛奶 $1×100 + 蜂蜜 $2×50；2014 年 $1×200 + $2×100；2015 年 $2×200 + $4×100（以 2013 為基期）。(a) 名目 GDP 依序為 $200、$400、$800；實質 GDP 依序為 $200、$400、$400；GDP 平減指數依序為 100、100、200。(b) 2014 年名目與實質皆 +100%、平減指數 0%（物價沒變）；2015 年名目與平減指數皆 +100%、實質 0%（產量沒變）。(c) 2014 年經濟福祉提升較大，因為實質產量翻倍，而 2015 年純粹是物價翻倍。'
  },
  {
    label: '應用題 3 · 十年名目與實質 GDP 複合成長率計算（2002–2012）',
    content:
      '2002 年美國名目 GDP 為 $10,642B（平減指數 92.2），2012 年為 $15,676B（平減指數 115.4，基期 2005）。(a) 名目年均複合成長率 = [(15,676/10,642)^(1/10) − 1] × 100% ≈ 3.95%；(b) 平減指數年均成長率（通膨）= [(115.4/92.2)^(1/10) − 1] × 100% ≈ 2.27%；(c) 2002 年實質 GDP = 10,642 / 0.922 ≈ $11,542B；(d) 2012 年實質 GDP = 15,676 / 1.154 ≈ $13,584B；(e) 實質年均成長率 ≈ 1.64%。名目成長高於實質成長，因為這十年間物價持續上漲。'
  },
  {
    label: '應用題 4 · 小麥農 ($100) → 麵粉廠 ($150) → 麵包店 ($180) 的附加價值',
    content:
      '(a) 本經濟體 GDP = 最終商品麵包的市場價值 = $180。(b) 各生產者附加價值：農夫 $100 − $0 = $100；麵粉廠 $150 − $100 = $50；麵包店 $180 − $150 = $30。(c) 三者附加價值總和 = $100 + $50 + $30 = $180，與最終財 GDP 完全相等！這揭示了計算 GDP 的另一種方法：加總生產鏈每一階段的「附加價值」。'
  },
  {
    label: '應用題 5 · 巴瑞理髮店一日營收的五大所得指標',
    content:
      '巴瑞一日收剪髮費 $400，設備折舊 $50，剩餘 $350 中繳交 $30 銷售稅、保留 $100 盈餘供日後買設備、領回 $220 工資，並從工資中繳 $70 個人所得稅。計算結果：(a) GDP = $400；(b) 國民生產淨額 NNP = $400 − $50 = $350；(c) 國民所得 NI = $350；(d) 個人所得 PI = $350 − $30 − $100 = $220；(e) 可支配個人所得 DPI = $220 − $70 = $150。'
  }
]
</script>

<template>
  <section
    id="sec-assessment"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="success" variant="subtle" size="sm">綜合評量 · 複習與實戰</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          核心字卡、隨堂選擇題與實戰應用題
        </h2>
      </div>
      <UBadge :color="score === quizQuestions.length ? 'success' : 'primary'" variant="subtle">
        隨堂測驗得分：{{ score }} / {{ quizQuestions.length }}
      </UBadge>
    </div>

    <!-- 1. Key Concepts Flashcards -->
    <div class="space-y-3">
      <div>
        <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">1. 核心概念翻轉字卡（點擊卡片查看定義與實例）</h3>
        <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400">先試著用自己的話說出定義，再點擊翻面核對。</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all cursor-pointer min-h-[124px] flex flex-col justify-between"
          :class="
            flippedIds[card.id]
              ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/35'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="toggleCard(card.id)"
        >
          <div v-if="!flippedIds[card.id]" class="space-y-1">
            <div class="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
              {{ card.termEn }}
            </div>
            <div class="text-base font-extrabold text-slate-900 dark:text-stone-100">{{ card.termZh }}</div>
            <div class="pt-3 text-xs text-slate-400 dark:text-stone-500 flex items-center gap-1">
              <UIcon name="i-lucide-refresh-cw" class="w-3.5 h-3.5" />
              點擊翻面看定義
            </div>
          </div>
          <div v-else class="space-y-1.5">
            <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300">{{ card.termZh }}（{{ card.termEn }}）</div>
            <p class="text-xs leading-relaxed text-slate-700 dark:text-stone-300">{{ card.definition }}</p>
            <p class="text-xs leading-relaxed text-emerald-800 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/35 rounded px-2 py-1">
              例：{{ card.example }}
            </p>
          </div>
        </button>
      </div>
    </div>

    <!-- 2. Quick Check Multiple Choice -->
    <div class="border-t border-stone-200 dark:border-stone-800 pt-5 space-y-4">
      <div>
        <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">2. 隨堂選擇題（自動儲存作答進度）</h3>
        <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400">點選答案即可獲得即時解析，檢驗對 GDP 衡量與平減指數的掌握度。</p>
      </div>

      <div class="space-y-4">
        <div
          v-for="(q, idx) in quizQuestions"
          :key="q.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3"
        >
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100">
            Q{{ idx + 1 }}. {{ q.question }}
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <UButton
              v-for="opt in q.options"
              :key="opt.id"
              block
              class="justify-start text-left"
              size="sm"
              :color="
                selectedAnswers[q.id] === opt.id
                  ? opt.id === q.correctId
                    ? 'success'
                    : 'error'
                  : 'neutral'
              "
              :variant="selectedAnswers[q.id] === opt.id ? 'solid' : 'outline'"
              @click="chooseOption(q.id, opt.id)"
            >
              <span class="font-bold mr-1.5 uppercase">{{ opt.id }}.</span>
              <span class="whitespace-normal">{{ opt.text }}</span>
            </UButton>
          </div>

          <div
            v-if="selectedAnswers[q.id]"
            class="rounded-lg p-3 text-xs sm:text-sm leading-relaxed"
            :class="
              selectedAnswers[q.id] === q.correctId
                ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800/70'
                : 'bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 border border-rose-200 dark:border-rose-800/70'
            "
          >
            <strong>{{ selectedAnswers[q.id] === q.correctId ? '答對了！' : '再確認一下：' }}</strong>
            {{ q.explanation }}
          </div>
        </div>
      </div>
    </div>

    <!-- 3. Problems & Applications -->
    <div class="border-t border-stone-200 dark:border-stone-800 pt-5 space-y-3">
      <div>
        <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">3. 實戰計算與應用題（展開核對逐步解析）</h3>
        <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400">先自行試算或推論，再點擊展開查看完整解題步驟。</p>
      </div>

      <UAccordion :items="applicationProblems" />
    </div>
  </section>
</template>
