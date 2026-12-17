<script setup lang="ts">
import type {
  AssessmentFlashcardInput,
  AssessmentProblemInput,
  AssessmentQuizQuestionInput
} from '~/utils/assessment'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const flashcards: AssessmentFlashcardInput[] = [
  {
    id: 'cfd',
    termEn: 'Circular-Flow Diagram',
    termZh: '循環流程圖',
    definition: '一種視覺化的經濟模型，用來展示貨幣與商品／要素如何透過市場在家戶與廠商之間循環流動。'
  },
  {
    id: 'ppf',
    termEn: 'Production Possibilities Frontier',
    termZh: '生產可能邊界',
    definition: '顯示在既定的生產要素與生產技術下，經濟體所能生產的各種產出組合的圖形。'
  },
  {
    id: 'micro',
    termEn: 'Microeconomics',
    termZh: '個體經濟學',
    definition: '研究家戶與廠商如何做決策，以及他們如何在特定市場中互動的經濟學分支。'
  },
  {
    id: 'macro',
    termEn: 'Macroeconomics',
    termZh: '總體經濟學',
    definition: '研究整體經濟現象的經濟學分支，包含通貨膨脹、失業率與經濟成長。'
  },
  {
    id: 'positive',
    termEn: 'Positive Statements',
    termZh: '實證陳述',
    definition: '試圖描述「世界實際上是什麼樣子」的主張，原則上可透過檢驗數據證據來證實或反駁。'
  },
  {
    id: 'normative',
    termEn: 'Normative Statements',
    termZh: '規範陳述',
    definition: '試圖主張「世界應該是什麼樣子」的處方性陳述，涉及價值判斷與倫理觀點，無法單靠數據決定。'
  }
]

const quizQuestions: AssessmentQuizQuestionInput[] = [
  {
    id: 'q1',
    question: '1. 經濟模型（An economic model）是指：',
    options: [
      { id: 'a', text: 'a. 一台複製經濟體運作的機械裝置。' },
      { id: 'b', text: 'b. 對經濟體完全詳盡、寫實的描述。' },
      { id: 'c', text: 'c. 對經濟體某個層面的簡化呈現（simplified representation）。' },
      { id: 'd', text: 'd. 一套能精準預測經濟未來的電腦程式。' }
    ],
    correctId: 'c',
    explanation: '如同生物課的塑膠人體模型，所有經濟模型都刻意省略次要細節、簡化現實，以聚焦在最重要的核心機制上。'
  },
  {
    id: 'q2',
    question: '2. 循環流程圖（Circular-Flow Diagram）顯示，在「生產要素市場」中：',
    options: [
      { id: 'a', text: 'a. 家戶是賣方，廠商是買方。' },
      { id: 'b', text: 'b. 家戶是買方，廠商是賣方。' },
      { id: 'c', text: 'c. 家戶與廠商雙方都是買方。' },
      { id: 'd', text: 'd. 家戶與廠商雙方都是賣方。' }
    ],
    correctId: 'a',
    explanation: '家戶擁有勞動、土地與資本，在生產要素市場將這些要素「賣」給廠商；廠商則是要素市場的「買」方。'
  },
  {
    id: 'q3',
    question: '3. 落在生產可能邊界（PPF）內部（inside）的點代表：',
    options: [
      { id: 'a', text: 'a. 有效率，但不可行。' },
      { id: 'b', text: 'b. 可行，但無效率。' },
      { id: 'c', text: 'c. 既有效率又可行。' },
      { id: 'd', text: 'd. 既無效率又不可行。' }
    ],
    correctId: 'b',
    explanation: '如同前面 PPF 圖上的點 D，落在 PPF 內部代表現有資源可以達成（可行），但尚未充分利用資源（無效率）。'
  },
  {
    id: 'q4',
    question: '4. 某經濟體只生產熱狗與漢堡。若一項醫學發現指出熱狗對健康有驚人益處而改變消費者偏好，這將會：',
    options: [
      { id: 'a', text: 'a. 使生產可能邊界向外擴張。' },
      { id: 'b', text: 'b. 使生產可能邊界向內收縮。' },
      { id: 'c', text: 'c. 使經濟體「沿著」原本的生產可能邊界移動。' },
      { id: 'd', text: 'd. 使經濟體移動到生產可能邊界內部。' }
    ],
    correctId: 'c',
    explanation: '消費者偏好改變並未增加生產要素或改進生產技術，因此 PPF 本身不會移動，經濟體只是沿著既有 PPF 移往生產更多熱狗、較少漢堡的組合點。'
  },
  {
    id: 'q5',
    question: '5. 下列主題皆屬於「個體經濟學（Microeconomics）」的研究範疇，何者「除外」？',
    options: [
      { id: 'a', text: 'a. 香菸稅對青少年吸菸行為的影響。' },
      { id: 'b', text: 'b. 微軟市場力量在軟體定價中的角色。' },
      { id: 'c', text: 'c. 反貧窮計畫在減少無家可歸人數上的成效。' },
      { id: 'd', text: 'd. 政府預算赤字對全國經濟成長的影響。' }
    ],
    correctId: 'd',
    explanation: '政府預算赤字與整體經濟成長屬於整個國家的總體現象，因此 (d) 屬於總體經濟學（Macroeconomics）。'
  },
  {
    id: 'q6',
    question: '6. 下列何者是「實證陳述（Positive Statement）」而非規範陳述？',
    options: [
      { id: 'a', text: 'a. X 法案將會減少國民所得。' },
      { id: 'b', text: 'b. X 法案是一項很好的立法。' },
      { id: 'c', text: 'c. 國會應當通過 X 法案。' },
      { id: 'd', text: 'd. 總統應該否決 X 法案。' }
    ],
    correctId: 'a',
    explanation: '(a) 描述 X 法案對國民所得的客觀影響，可用理論與數據檢驗；(b)(c)(d) 皆包含「好／應當／應該」等價值判斷，屬於規範陳述。'
  }
]

const problems: AssessmentProblemInput[] = [
  {
    id: 'p2',
    number: 1,
    title: '槍砲與奶油 PPF：鷹派與鴿派誰的「和平紅利」較大？',
    prompt:
      '假設社會只生產軍備（「槍砲」）與消費品（「奶油」），且存在鷹派（偏好高軍備）與鴿派（偏好低軍備）。若鄰國裁軍使兩派同時將槍砲產量減少「相同數量」，哪一派獲得的「和平紅利（奶油產量增加量）」較大？',
    solution: [
      '因為資源具有專業化特性（部分資源較適合造武器，部分較適合生產民生用品），槍砲與奶油的 PPF 呈「向外凸出（bowed-out）」形狀。',
      '鷹派位於 PPF 上「槍砲很多、奶油很少」的區段，此處曲線斜率非常陡峭（放棄 1 單位槍砲能換回大量奶油，因為連原本擅長做奶油的資源都被迫去造槍砲了）。',
      '因此當兩派減少相同數量的槍砲時，鷹派釋放回民生部門的資源能創造出遠大於鴿派的奶油增量——鷹派獲得更大的「和平紅利（Peace Dividend）」。'
    ]
  },
  {
    id: 'p3',
    number: 2,
    title: '潔淨環境 vs. 工業產出的 PPF 與綠色發電技術',
    prompt:
      '以 PPF 描繪「潔淨環境」與「工業產出」的權衡。如果工程師研發出排放更少污染物的新型發電技術，PPF 會如何變化？',
    solution: [
      'PPF 的形狀與位置由現有資源與減污／生產技術決定。在技術不變下，想增加工業產出往往須犧牲部分環境品質。',
      '新型低污染發電技術屬於技術進步，會使 PPF 沿著「潔淨環境」軸線（或整體）向外移動，代表在相同工業產出下能擁有更乾淨的環境，甚至同時提升兩者。'
    ]
  },
  {
    id: 'p4',
    number: 3,
    title: 'Larry、Moe 與 Curly 的三人分段 PPF（割草 vs. 洗車）',
    prompt:
      '三人每天各工作 10 小時。每小時產能：Larry 可割 1 草坪或洗 1 車；Moe 可割 1 草坪或洗 2 車；Curly 可割 2 草坪或洗 1 車。計算配置 A（全割草）、B（全洗車）、C（每人各花一半時間）、D（Larry 各半、Moe 只洗車、Curly 只割草）的產出，並找出無效率的配置。',
    solution: [
      'A（全割草）：Larry 10 + Moe 10 + Curly 20 = 40 草坪、0 輛車（有效率）。',
      'B（全洗車）：Larry 10 + Moe 20 + Curly 10 = 0 草坪、40 輛車（有效率）。',
      'C（每人各半）：Larry (5,5) + Moe (5,10) + Curly (10,5) = 20 草坪、20 輛車。',
      'D（專業分工）：Larry (5,5) + Moe (0,20) + Curly (20,0) = 25 草坪、25 輛車（有效率）。',
      '結論：配置 C (20, 20) 是「無效率」的！因為在總工時不變下，改採配置 D (25, 25) 能同時割更多草坪並洗更多車；PPF 依序由機會成本最低的 Curly → Larry → Moe 轉向割草，形成向外凸出的折線 (0,40) → (20,30) → (30,20) → (40,0)。'
    ]
  }
]
</script>

<template>
  <AssessmentSection
    chapter-key="ch02"
    :flashcards="flashcards"
    :quiz-questions="quizQuestions"
    :problems="problems"
    @complete="emit('complete')"
  />
</template>
