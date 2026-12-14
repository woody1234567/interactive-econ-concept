<script setup lang="ts">
const emit = defineEmits<{
  (e: 'complete'): void
}>()

const { progress, saveQuizAnswer } = useLearningProgress('ch13')

interface Flashcard {
  id: string
  termEn: string
  termZh: string
  definition: string
  example: string
}

const flashcards: Flashcard[] = [
  {
    id: 'total-revenue',
    termEn: 'Total Revenue (TR)',
    termZh: '總收益',
    definition: '企業銷售其產品與服務所獲得的總金額，等於「產量 × 售價」。',
    example: '例：餅乾工廠賣出 10,000 片餅乾、每片 $2，總收益就是 $20,000。'
  },
  {
    id: 'total-cost',
    termEn: 'Total Cost (TC)',
    termZh: '總成本',
    definition: '企業在生產過程中所使用全部投入的市場價值總和（包含所有外顯與隱含機會成本）。',
    example: '例：麵粉、薪資、廠房租金，以及老闆投入自家工廠所放棄的薪水與定存利息。'
  },
  {
    id: 'profit',
    termEn: 'Profit',
    termZh: '利潤',
    definition: '企業的總收益減去總成本；經濟學通常假設企業的核心目標是追求利潤最大化。',
    example: '公式：利潤 = 總收益 (TR) − 總成本 (TC)。'
  },
  {
    id: 'explicit-costs',
    termEn: 'Explicit Costs',
    termZh: '外顯成本',
    definition: '需要企業實際支付現金流出的投入成本。',
    example: '例：支付給供應商的原料費、員工薪資、店面租金與銀行貸款利息。'
  },
  {
    id: 'implicit-costs',
    termEn: 'Implicit Costs',
    termZh: '隱含成本',
    definition: '不需要企業支付現金、但老闆或企業因使用自有資源而放棄的機會成本。',
    example: '例：老闆放棄去當工程師的年薪、或動用自家存款買設備而少賺的銀行利息。'
  },
  {
    id: 'economic-profit',
    termEn: 'Economic Profit',
    termZh: '經濟利潤',
    definition: '總收益減去「所有機會成本（外顯成本 + 隱含成本）」。唯有經濟利潤為正，企業才真正值得留在市場。',
    example: '例：賣檸檬水收入 $60、材料費 $10、放棄割草收入 $40，經濟利潤為 $10。'
  },
  {
    id: 'accounting-profit',
    termEn: 'Accounting Profit',
    termZh: '會計利潤',
    definition: '總收益只減去「外顯成本」；因為忽略了隱含成本，會計利潤通常大於經濟利潤。',
    example: '例：同一個檸檬水攤，會計師只扣 $10 材料費，帳面會計利潤為 $50。'
  },
  {
    id: 'production-function',
    termEn: 'Production Function',
    termZh: '生產函數',
    definition: '描述「投入數量（例如員工人數）」與「產品產量（例如餅乾片數）」之間對應關係的曲線。',
    example: '例：1 名員工烤 50 片、2 名員工烤 90 片、3 名員工烤 120 片。'
  },
  {
    id: 'marginal-product',
    termEn: 'Marginal Product (MP)',
    termZh: '邊際產量',
    definition: '在生產過程中「多投入 1 單位生產要素」所帶來的總產量增加量，也是生產函數的斜率。',
    example: '例：員工從 1 人增至 2 人，產量從 50 片增至 90 片，第 2 位員工的邊際產量為 40 片。'
  },
  {
    id: 'diminishing-mp',
    termEn: 'Diminishing Marginal Product',
    termZh: '邊際產量遞減',
    definition: '在固定設備與空間下，隨著投入量持續增加，每新增 1 單位投入所帶來的額外產量逐漸減少的現象。',
    example: '例：廚房太擠導致大家搶烤箱，第 1 至第 6 位員工的邊際產量依序由 50 片遞減至 5 片。'
  },
  {
    id: 'fixed-costs',
    termEn: 'Fixed Costs (FC)',
    termZh: '固定成本',
    definition: '短期內不隨產量多寡而改變的成本，即使產量為零仍必須支付。',
    example: '例：咖啡店每月店面租金、全職會計師薪水或已簽約的設備租賃費。'
  },
  {
    id: 'variable-costs',
    termEn: 'Variable Costs (VC)',
    termZh: '變動成本',
    definition: '會隨著企業產量增減而同步變化的成本；產量為零時變動成本為零。',
    example: '例：咖啡豆、鮮奶、外帶紙杯與隨忙閒排班的兼職人員薪資。'
  },
  {
    id: 'average-total-cost',
    termEn: 'Average Total Cost (ATC)',
    termZh: '平均總成本',
    definition: '總成本除以產量（TC / Q），代表典型一單位產品所分攤的總成本，通常呈 U 型。',
    example: '例：煮 5 杯咖啡總成本 $6.50，平均每杯總成本為 $1.30。'
  },
  {
    id: 'average-fixed-cost',
    termEn: 'Average Fixed Cost (AFC)',
    termZh: '平均固定成本',
    definition: '固定成本除以產量（FC / Q）；隨著產量增加，固定成本被更多人分攤，AFC 永遠持續下降。',
    example: '例：固定成本 $3.00，做 1 杯時 AFC 為 $3.00，做 10 杯時降為 $0.30。'
  },
  {
    id: 'average-variable-cost',
    termEn: 'Average Variable Cost (AVC)',
    termZh: '平均變動成本',
    definition: '變動成本除以產量（VC / Q）；因邊際產量遞減，通常會隨產量增加而上升（或先降後升）。',
    example: '例：煮 10 杯咖啡變動成本 $12.00，平均每杯變動成本為 $1.20。'
  },
  {
    id: 'marginal-cost',
    termEn: 'Marginal Cost (MC)',
    termZh: '邊際成本',
    definition: '每多生產 1 單位產品所引發的總成本增加量（ΔTC / ΔQ），決定了「多接一張單值不划算」。',
    example: '例：產量由 2 杯增至 3 杯，總成本由 $3.80 升至 $4.50，第 3 杯的邊際成本為 $0.70。'
  },
  {
    id: 'efficient-scale',
    termEn: 'Efficient Scale',
    termZh: '有效規模',
    definition: '能使企業「平均總成本（ATC）降至最低點」的產量水準，也是 MC 曲線由下往上穿過 ATC 的交點。',
    example: '例：Conrad 咖啡店在每小時 5–6 杯時達到最低平均總成本 $1.30。'
  },
  {
    id: 'economies-of-scale',
    termEn: 'Economies of Scale',
    termZh: '規模經濟',
    definition: '長期平均總成本（LRATC）隨著產量擴大而下降的特性，常源自專業分工與組裝線效率。',
    example: '例：大型別針工廠與汽車組裝線讓每位工人專精單一工序，大幅壓低每單位成本。'
  },
  {
    id: 'diseconomies-of-scale',
    termEn: 'Diseconomies of Scale',
    termZh: '規模不經濟',
    definition: '長期平均總成本（LRATC）隨著產量擴大而上升的特性，常源自超大型組織的溝通與協調困難。',
    example: '例：跨國巨企部門過多、層層審批導致管理失靈，每輛車的平均成本反而上升。'
  },
  {
    id: 'constant-returns-to-scale',
    termEn: 'Constant Returns to Scale',
    termZh: '規模報酬不變',
    definition: '長期平均總成本（LRATC）不隨產量變動而保持平坦不變的區間。',
    example: '例：車廠日產量在 1,000 至 1,600 輛之間時，每輛車長期平均成本都穩定維持在 $10,000。'
  }
]

const flippedIds = ref<Record<string, boolean>>({})
function toggleFlip(id: string) {
  flippedIds.value[id] = !flippedIds.value[id]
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
    prompt: '1. Raj 擺了兩小時的檸檬水攤，花 $10 買原料並賣出 $60 的檸檬水。在這兩小時裡，他原本可以幫鄰居割草賺 $40。請問 Raj 的會計利潤與經濟利潤分別是多少？',
    options: [
      { id: 'a', text: '會計利潤 $50，經濟利潤 $10' },
      { id: 'b', text: '會計利潤 $90，經濟利潤 $50' },
      { id: 'c', text: '會計利潤 $10，經濟利潤 $50' },
      { id: 'd', text: '會計利潤 $50，經濟利潤 $90' }
    ],
    correctId: 'a',
    explanation: '外顯成本為 $10（原料），因此會計利潤 = $60 − $10 = $50；再加上放棄割草的隱含成本 $40，總機會成本為 $50，故經濟利潤 = $60 − $50 = $10。'
  },
  {
    id: 'q2',
    prompt: '2. 「邊際產量遞減（Diminishing Marginal Product）」解釋了為何隨著企業產量增加：',
    options: [
      { id: 'a', text: '生產函數與總成本曲線都會變得更陡峭' },
      { id: 'b', text: '生產函數與總成本曲線都會變得更平緩' },
      { id: 'c', text: '生產函數變得更陡峭，而總成本曲線變得更平緩' },
      { id: 'd', text: '生產函數變得更平緩，而總成本曲線變得更陡峭' }
    ],
    correctId: 'd',
    explanation: '邊際產量遞減代表每多雇一位員工增加的產量越來越少，因此生產函數斜率變平；反過來說，想多產出一單位需要投入更多人力，故總成本曲線斜率越來越陡。'
  },
  {
    id: 'q3',
    prompt: '3. 某工廠生產 1,000 單位產品的總成本為 $5,000；若將產量提高至 1,001 單位，總成本會上升到 $5,008。這項資訊告訴我們什麼？',
    options: [
      { id: 'a', text: '邊際成本為 $5，平均變動成本為 $8' },
      { id: 'b', text: '邊際成本為 $8，平均變動成本為 $5' },
      { id: 'c', text: '邊際成本為 $5，平均總成本為 $8' },
      { id: 'd', text: '邊際成本為 $8，平均總成本為 $5' }
    ],
    correctId: 'd',
    explanation: '在 1,000 單位時，平均總成本 ATC = $5,000 / 1,000 = $5；多生產第 1,001 單位所增加的總成本即為邊際成本 MC = $5,008 − $5,000 = $8。'
  },
  {
    id: 'q4',
    prompt: '4. 某企業目前生產 20 單位，平均總成本（ATC）為 $25，邊際成本（MC）為 $15。如果企業將產量增加到 21 單位，下列何者必然發生？',
    options: [
      { id: 'a', text: '邊際成本一定會下降' },
      { id: 'b', text: '邊際成本一定會上升' },
      { id: 'c', text: '平均總成本一定會下降' },
      { id: 'd', text: '平均總成本一定會上升' }
    ],
    correctId: 'c',
    explanation: '只要邊際成本（$15）低於平均總成本（$25），就像下一科考得比累積 GPA 低一樣，多生產這 1 單位必然會把平均總成本往下拉。'
  },
  {
    id: 'q5',
    prompt: '5. 政府決定對所有披薩店開徵每年 $1,000 的固定營業執照費。這項措施會導致哪幾條成本曲線移動？',
    options: [
      { id: 'a', text: '平均總成本（ATC）與邊際成本（MC）' },
      { id: 'b', text: '平均總成本（ATC）與平均固定成本（AFC）' },
      { id: 'c', text: '平均變動成本（AVC）與邊際成本（MC）' },
      { id: 'd', text: '平均變動成本（AVC）與平均固定成本（AFC）' }
    ],
    correctId: 'b',
    explanation: '年度固定執照費不隨披薩產量改變，屬於固定成本（FC）。因此只會讓 AFC 與 ATC 上移，完全不影響 AVC 與 MC。'
  },
  {
    id: 'q6',
    prompt: '6. 如果較高的產量能讓員工進行高度專業分工、各司其職，該企業很可能會呈現「________」，且長期平均總成本「________」。',
    options: [
      { id: 'a', text: '規模經濟（economies of scale）；下降' },
      { id: 'b', text: '規模經濟（economies of scale）；上升' },
      { id: 'c', text: '規模不經濟（diseconomies of scale）；下降' },
      { id: 'd', text: '規模不經濟（diseconomies of scale）；上升' }
    ],
    correctId: 'a',
    explanation: '專業分工提高每位員工的生產效率，使長期平均總成本隨產量擴大而下降，這正是規模經濟的核心來源。'
  }
]

function selectAnswer(q: QuizQuestion, optId: string) {
  const nextAnswers = { ...progress.value.quizAnswers, [q.id]: optId }
  const nextCorrect = quizQuestions.filter((item) => nextAnswers[item.id] === item.correctId).length
  saveQuizAnswer(q.id, optId, nextCorrect)
  emit('complete')
}

const answeredCount = computed(() => Object.keys(progress.value.quizAnswers).length)
const correctCount = computed(
  () => quizQuestions.filter((q) => progress.value.quizAnswers[q.id] === q.correctId).length
)

const problemItems = [
  {
    label: '習題 1：姑姑想開五金行，預估年營收 $510,000 該不該開？',
    content:
      '【題目情境】姑姑打算開一家五金行，預估每年店租與進貨需花費 $500,000，此外她必須辭去原本年薪 $50,000 的會計師工作。如果她預估一年可賣出 $510,000 的商品，她應該開店嗎？\n\n【逐步解析】\n1. 外顯成本（店租＋進貨）= $500,000。\n2. 隱含成本（放棄的會計師年薪）= $50,000。\n3. 總機會成本 = $500,000 + $50,000 = $550,000。\n4. 雖然帳面「會計利潤」為 $510,000 − $500,000 = +$10,000，但「經濟利潤」= $510,000 − $550,000 = -$40,000。\n5. 結論：不應該開店，因為繼續當會計師能讓她的淨收入多出 $40,000。'
  },
  {
    label: '習題 2：商業漁夫的捕魚時數、邊際產量與總成本曲線',
    content:
      '【題目情境】漁夫記錄捕魚 0 到 5 小時的漁獲量分別為 0、10、18、24、28、30 磅。他的釣竿固定成本為 $10，個人時間的機會成本為每小時 $5。\n\n【逐步解析】\n1. 各小時的邊際產量（MP）：第 1 小時 10 磅、第 2 小時 8 磅、第 3 小時 6 磅、第 4 小時 4 磅、第 5 小時 2 磅——呈現明顯的「邊際產量遞減」。\n2. 生產函數形狀：橫軸為捕魚小時、縱軸為漁獲磅數，曲線隨小時數增加越來越平緩。\n3. 各小時總成本（TC = $10 + $5 × 小時）：0 hr 為 $10、1 hr（10 磅）為 $15、2 hr（18 磅）為 $20、3 hr（24 磅）為 $25、4 hr（28 磅）為 $30、5 hr（30 磅）為 $35。\n4. 總成本曲線形狀：隨漁獲量增加越來越陡峭，因為後期多釣 2 磅就要多花 1 小時（$5）。'
  },
  {
    label: '習題 3：掃把公司 Nimbus 的完整成本表與雙重規律',
    content:
      '【題目情境】Nimbus 公司固定成本 $200/天，每位員工日薪 $100。0 到 7 名員工的日產量分別為 0、20、50、90、120、140、150、155 支掃把。\n\n【逐步解析】\n1. 邊際產量（MP）：第 1–7 人依序為 20、30、40、30、20、10、5（先因分工遞增，第 4 人起開始遞減）。\n2. 總成本（TC）：$200、$300、$400、$500、$600、$700、$800、$900。\n3. 平均總成本（ATC = TC/Q）：第 1–7 人分別為 $15.00、$8.00、$5.56、$5.00、$5.00、$5.33、$5.81（典型 U 型，在 120–140 支達到最低 $5.00）。\n4. 邊際成本（MC = ΔTC/ΔQ = $100/MP）：依序為 $5.00、$3.33、$2.50、$3.33、$5.00、$10.00、$20.00。\n5. 核心規律：MP 上升時 MC 下降，MP 下降時 MC 上升；且當 MC < ATC 時 ATC 下降，當 MC > ATC 時 ATC 上升。'
  },
  {
    label: '習題 4：數位音樂播放器 $550 緊急訂單——該不該接？（財務長陷阱題）',
    content:
      '【題目情境】你是數位音樂播放器公司的財務長，目前產量 600 台且已全數售罄。產量 600 台時 ATC 為 $300；若增產到 601 台，ATC 會上升為 $301。現在有位急客願意出價 $550 買下第 601 台，你該接單嗎？\n\n【逐步解析】\n千萬別被「$301 < $550」的平均成本誤導，必須計算第 601 台的「邊際成本（MC）」！\n1. 600 台的總成本 = 600 × $300 = $180,000。\n2. 601 台的總成本 = 601 × $301 = $180,901。\n3. 第 601 台的邊際成本 MC = $180,901 − $180,000 = $901！\n4. 結論：應該拒絕這張訂單！因為多做這 1 台會讓公司額外增加 $901 的成本，卻只進帳 $550，接單反而淨虧損 $351。'
  },
  {
    label: '習題 5：從長期總成本表判別三家企業的規模經濟／不經濟',
    content:
      '【題目情境】產量 Q = 1 至 7 時，三家公司的長期總成本如下：\n• A 公司：$60, $70, $80, $90, $100, $110, $120\n• B 公司：$11, $24, $39, $56, $75, $96, $119\n• C 公司：$21, $34, $49, $66, $85, $106, $129\n\n【逐步解析】\n計算各家公司的長期平均總成本（LRATC = TC / Q）：\n1. A 公司 LRATC：$60, $35, $26.7, $22.5, $20, $18.3, $17.1 → 全程遞減，屬於「規模經濟」。\n2. B 公司 LRATC：$11, $12, $13, $14, $15, $16, $17 → 全程遞增，屬於「規模不經濟」。\n3. C 公司 LRATC：$21, $17, $16.3, $16.5, $17, $17.7, $18.4 → 產量 1–3 為「規模經濟」（LRATC 下降），產量 3–7 轉為「規模不經濟」（LRATC 上升）。'
  }
]

const tabs = [
  { label: '核心字卡 (20)', value: 'flashcards', icon: 'i-lucide-layers' },
  { label: '隨堂測驗 (6)', value: 'quiz', icon: 'i-lucide-check-circle-2' },
  { label: '應用習題 (5)', value: 'problems', icon: 'i-lucide-book-open' }
]
const activeTab = ref('flashcards')
</script>

<template>
  <section
    id="sec-assessment"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <UBadge color="primary" variant="subtle">綜合驗收與練習</UBadge>
          <UBadge color="success" variant="soft">
            測驗進度 {{ answeredCount }}/{{ quizQuestions.length }}（答對 {{ correctCount }} 題）
          </UBadge>
        </div>
        <h2 class="mt-2 text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          核心概念字卡、隨堂測驗與實戰習題
        </h2>
      </div>
    </div>

    <div class="mt-4">
      <UTabs v-model="activeTab" :items="tabs" class="w-full" />
    </div>

    <!-- Tab 1: Flashcards -->
    <div v-if="activeTab === 'flashcards'" class="mt-5 space-y-3">
      <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400">
        點擊任一張字卡翻面查看白話定義與生活範例，快速鞏固本章 20 個核心成本術語。
      </p>
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        <button
          v-for="card in flashcards"
          :key="card.id"
          type="button"
          class="text-left rounded-xl border p-4 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-400"
          :class="
            flippedIds[card.id]
              ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/35 shadow-sm'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 hover:border-indigo-200 dark:hover:border-indigo-800/70 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="toggleFlip(card.id)"
        >
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ card.termZh }}</div>
              <div class="text-xs font-medium text-indigo-700 dark:text-indigo-300">{{ card.termEn }}</div>
            </div>
            <UIcon
              :name="flippedIds[card.id] ? 'i-lucide-eye-off' : 'i-lucide-rotate-cw'"
              class="w-4 h-4 text-slate-400 dark:text-stone-500 shrink-0 mt-0.5"
            />
          </div>

          <div v-if="flippedIds[card.id]" class="mt-3 pt-3 border-t border-indigo-200/70 dark:border-indigo-800/60 space-y-2 text-xs leading-relaxed">
            <p class="text-slate-800 dark:text-stone-200">{{ card.definition }}</p>
            <p class="text-indigo-800 dark:text-indigo-300 bg-white/80 dark:bg-stone-900/80 rounded-lg p-2 border border-indigo-100 dark:border-indigo-900/60">
              {{ card.example }}
            </p>
          </div>
          <div v-else class="mt-3 text-xs text-slate-500 dark:text-stone-400">
            點擊翻看定義與生活實例 →
          </div>
        </button>
      </div>
    </div>

    <!-- Tab 2: Quick Check Multiple Choice -->
    <div v-else-if="activeTab === 'quiz'" class="mt-5 space-y-4">
      <div
        v-for="q in quizQuestions"
        :key="q.id"
        class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3"
      >
        <div class="text-sm font-semibold text-slate-900 dark:text-stone-100 leading-relaxed">
          {{ q.prompt }}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            v-for="opt in q.options"
            :key="opt.id"
            type="button"
            class="text-left rounded-lg border px-3 py-2.5 text-xs sm:text-sm transition-colors cursor-pointer"
            :class="
              progress.quizAnswers[q.id] === opt.id
                ? opt.id === q.correctId
                  ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold'
                  : 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold'
                : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-indigo-300 dark:hover:border-indigo-700 text-slate-700 dark:text-stone-300'
            "
            @click="selectAnswer(q, opt.id)"
          >
            <span class="font-mono font-bold mr-1.5 uppercase">{{ opt.id }}.</span>
            {{ opt.text }}
          </button>
        </div>

        <UAlert
          v-if="progress.quizAnswers[q.id]"
          :color="progress.quizAnswers[q.id] === q.correctId ? 'success' : 'error'"
          variant="subtle"
          :icon="progress.quizAnswers[q.id] === q.correctId ? 'i-lucide-check-circle-2' : 'i-lucide-x-circle'"
          :title="progress.quizAnswers[q.id] === q.correctId ? '答對了！' : '再想一下喔！'"
          :description="q.explanation"
        />
      </div>
    </div>

    <!-- Tab 3: Problems and Applications -->
    <div v-else class="mt-5 space-y-3">
      <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400">
        點開下方實戰應用題，先自己動筆算算看，再對照逐步解析檢查觀念是否完全融會貫通。
      </p>
      <UAccordion
        :items="problemItems"
        type="multiple"
        :ui="{ body: 'whitespace-pre-line text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300 pb-4' }"
        @update:model-value="emit('complete')"
      />
    </div>
  </section>
</template>
