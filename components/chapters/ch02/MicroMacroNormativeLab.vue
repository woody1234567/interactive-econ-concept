<script setup lang="ts">
import { Building2, CheckCircle2, Scale, XCircle } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref<'micro-macro' | 'positive-normative' | 'washington'>('micro-macro')

// Challenge A: Microeconomics vs Macroeconomics (2-1f & Problem 5, p. 36)
interface MicroMacroItem {
  id: string
  text: string
  answer: 'micro' | 'macro'
  reason: string
}

const microMacroItems: MicroMacroItem[] = [
  {
    id: 'm1',
    text: '一個家庭決定要將多少所得存起來',
    answer: 'micro',
    reason: '研究單一家戶的儲蓄決策，屬於個體經濟學（Microeconomics）。'
  },
  {
    id: 'm2',
    text: '政府管制汽車廢氣排放對市場的影響',
    answer: 'micro',
    reason: '探討特定產業（汽車市場）與管制政策的互動，屬於個體經濟學。'
  },
  {
    id: 'm3',
    text: '全國儲蓄率提高對整體經濟成長的影響',
    answer: 'macro',
    reason: '研究整體經濟成長與全國總儲蓄的關聯，屬於總體經濟學（Macroeconomics）。'
  },
  {
    id: 'm4',
    text: '一家公司決定要雇用多少名員工',
    answer: 'micro',
    reason: '探討個別廠商的要素雇用決策，屬於個體經濟學。'
  },
  {
    id: 'm5',
    text: '通貨膨脹率與貨幣數量變動之間的關係',
    answer: 'macro',
    reason: '通貨膨脹與全國貨幣供給皆屬整體經濟現象，屬於總體經濟學。'
  },
  {
    id: 'm6',
    text: '紐約市租金管制對當地租屋市場的影響',
    answer: 'micro',
    reason: '聚焦於特定地區的住宅市場，屬於個體經濟學。'
  }
]

const microMacroAnswers = ref<Record<string, 'micro' | 'macro'>>({})
function chooseMicroMacro(id: string, choice: 'micro' | 'macro') {
  microMacroAnswers.value = { ...microMacroAnswers.value, [id]: choice }
  emit('complete')
}

const microMacroScore = computed(() =>
  microMacroItems.reduce((acc, item) => acc + (microMacroAnswers.value[item.id] === item.answer ? 1 : 0), 0)
)

// Challenge B: Positive vs Normative (2-2a & Problem 6, p. 36)
interface PosNormItem {
  id: string
  speaker?: string
  text: string
  answer: 'positive' | 'normative'
  reason: string
}

const posNormItems: PosNormItem[] = [
  {
    id: 'p1',
    speaker: 'Polly',
    text: '「最低工資法會導致失業。」',
    answer: 'positive',
    reason: '描述「世界是如何運作的」因果關係，原則上可用歷史數據加以驗證或反駁，屬於實證陳述（Positive）。'
  },
  {
    id: 'p2',
    speaker: 'Norm',
    text: '「政府應該調高最低工資。」',
    answer: 'normative',
    reason: '包含「應該（should）」的政策處方，涉及倫理與價值判斷，無法單靠數據驗證，屬於規範陳述（Normative）。'
  },
  {
    id: 'p3',
    text: '「社會在短期面臨通貨膨脹與失業之間的權衡。」',
    answer: 'positive',
    reason: '描述經濟體的客觀現象（菲利浦曲線），可由總體數據檢驗，屬於實證陳述。'
  },
  {
    id: 'p4',
    text: '「聯準會應該降低貨幣成長率。」',
    answer: 'normative',
    reason: '提出政府機關「應該」採取的行動建議，屬於規範陳述。'
  },
  {
    id: 'p5',
    text: '「社會應當要求領取福利救濟金的人積極找工作。」',
    answer: 'normative',
    reason: '涉及「應當（ought to）」與社會價值觀，無法單靠實證資料判定對錯，屬於規範陳述。'
  },
  {
    id: 'p6',
    text: '「較低的稅率會鼓勵人們多工作與多儲蓄。」',
    answer: 'positive',
    reason: '描述稅率誘因對勞動與儲蓄行為的因果預測，可由實證研究檢驗，屬於實證陳述。'
  }
]

const posNormAnswers = ref<Record<string, 'positive' | 'normative'>>({})
function choosePosNorm(id: string, choice: 'positive' | 'normative') {
  posNormAnswers.value = { ...posNormAnswers.value, [id]: choice }
  emit('complete')
}

const posNormScore = computed(() =>
  posNormItems.reduce((acc, item) => acc + (posNormAnswers.value[item.id] === item.answer ? 1 : 0), 0)
)

// Washington Policy Advisers (2-2b & 2-2c, pp. 28-30)
const selectedAdviser = ref<'econ' | 'comm' | 'press' | 'leg' | 'pol'>('econ')
const advisers = [
  {
    id: 'econ' as const,
    role: '經濟顧問（CEA / 財政部 / 聯準會 / CBO）',
    focus: '效率與長期福祉',
    detail:
      '從經濟理論與數據出發，分析政策權衡（「一方面……另一方面……」——杜魯門曾戲稱想找「獨臂經濟學家」）。白宮經濟顧問委員會（CEA）、預算局（OMB）、勞動部、司法部反托拉斯部門、國會預算局（CBO）與聯準會皆聘有大量經濟學家。'
  },
  {
    id: 'comm' as const,
    role: '溝通顧問（Communications Advisers）',
    focus: '公眾理解與話術',
    detail:
      '向總統建議如何向社會大眾清楚解釋政策，並提前預測哪些詞彙或細節可能引發民眾誤解。'
  },
  {
    id: 'press' as const,
    role: '媒體顧問（Press Advisers）',
    focus: '新聞報導與社論風向',
    detail:
      '評估主流媒體將如何報導這項提案，以及各大報紙社論版可能出現哪些批評與觀點。'
  },
  {
    id: 'leg' as const,
    role: '國會聯絡顧問（Legislative Affairs Advisers）',
    focus: '法案通過與修正案',
    detail:
      '評估國會議員的態度、可能提出的修正案，以及最終能真正三讀立法通過的機率。'
  },
  {
    id: 'pol' as const,
    role: '政治顧問（Political Advisers）',
    focus: '選民支持與利益團體',
    detail:
      '分析哪些團體會動員支持或反對、對不同選民群體支持度的衝擊，以及是否連帶影響其他施政議程。'
  }
]
const activeAdviser = computed(() => advisers.find((a) => a.id === selectedAdviser.value) ?? advisers[0]!)
</script>

<template>
  <section id="sec-roles" class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
    <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
      <Scale class="h-4 w-4" />
      <span>經濟學分支與政策顧問 · Subfields &amp; Policy Adviser</span>
    </div>
    <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
      個體 vs. 總體、實證 vs. 規範，以及白宮裡的經濟學家
    </h2>

    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/50 dark:bg-amber-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        情境故事 · 一場關於「最低工資」的對話：Polly 與 Norm 的差別
      </div>
      想像你在咖啡廳聽見兩位經濟學家討論最低工資。<strong>Polly</strong> 說：「最低工資法會導致失業。」她像一位<strong>科學家</strong>，只描述客觀因果，原則上可以靠歷史數據驗證真假——這叫<strong>實證陳述（Positive Statement）</strong>。接著 <strong>Norm</strong> 說：「政府應該調高最低工資。」他像一位<strong>政策顧問</strong>，加上了「應該」的價值判斷，無法單靠數據決定對錯——這叫<strong>規範陳述（Normative Statement）</strong>。
    </div>

    <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
      此外，經濟學也像攝影鏡頭一樣分為兩種視角：<strong>個體經濟學（Microeconomics）</strong>用放大鏡觀察個別家庭、廠商與單一市場；<strong>總體經濟學（Macroeconomics）</strong>則拉高到衛星視角，研究全國的通膨、失業與經濟成長。透過下方三個分頁完成分類挑戰並看看經濟學家在白宮裡扮演什麼角色：
    </p>

    <!-- Mode Switcher Tabs -->
    <div class="mt-5 flex flex-wrap gap-2 border-b border-stone-200 dark:border-stone-800 pb-3">
      <button
        type="button"
        class="rounded-lg px-3.5 py-2 text-xs font-bold transition-all"
        :class="
          activeTab === 'micro-macro'
            ? 'bg-indigo-600 text-white shadow-sm'
            : 'bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-stone-700/70'
        "
        @click="activeTab = 'micro-macro'"
      >
        關卡 A：個體 vs. 總體 ({{ microMacroScore }}/{{ microMacroItems.length }})
      </button>
      <button
        type="button"
        class="rounded-lg px-3.5 py-2 text-xs font-bold transition-all"
        :class="
          activeTab === 'positive-normative'
            ? 'bg-indigo-600 text-white shadow-sm'
            : 'bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-stone-700/70'
        "
        @click="activeTab = 'positive-normative'"
      >
        關卡 B：實證 vs. 規範 ({{ posNormScore }}/{{ posNormItems.length }})
      </button>
      <button
        type="button"
        class="rounded-lg px-3.5 py-2 text-xs font-bold transition-all"
        :class="
          activeTab === 'washington'
            ? 'bg-indigo-600 text-white shadow-sm'
            : 'bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-stone-700/70'
        "
        @click="activeTab = 'washington'; emit('complete')"
      >
        白宮政策決策權衡
      </button>
    </div>

    <!-- Tab 1: Micro vs Macro -->
    <div v-if="activeTab === 'micro-macro'" class="mt-5 grid gap-3 sm:grid-cols-2">
      <div
        v-for="item in microMacroItems"
        :key="item.id"
        class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4"
      >
        <p class="text-xs sm:text-sm font-semibold text-slate-900 dark:text-stone-100">{{ item.text }}</p>
        <div class="mt-3 flex gap-2">
          <button
            type="button"
            class="flex-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all"
            :class="
              microMacroAnswers[item.id] === 'micro'
                ? item.answer === 'micro'
                  ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-300'
                  : 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-800 dark:text-rose-300'
                : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
            "
            @click="chooseMicroMacro(item.id, 'micro')"
          >
            個體經濟學 (Micro)
          </button>
          <button
            type="button"
            class="flex-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all"
            :class="
              microMacroAnswers[item.id] === 'macro'
                ? item.answer === 'macro'
                  ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-300'
                  : 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-800 dark:text-rose-300'
                : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-amber-300 dark:hover:border-amber-700'
            "
            @click="chooseMicroMacro(item.id, 'macro')"
          >
            總體經濟學 (Macro)
          </button>
        </div>

        <div
          v-if="microMacroAnswers[item.id]"
          class="mt-2.5 flex items-start gap-1.5 rounded-lg p-2 text-[11px] leading-relaxed"
          :class="
            microMacroAnswers[item.id] === item.answer
              ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200'
          "
        >
          <CheckCircle2 v-if="microMacroAnswers[item.id] === item.answer" class="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
          <XCircle v-else class="h-3.5 w-3.5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
          <span>{{ item.reason }}</span>
        </div>
      </div>
    </div>

    <!-- Tab 2: Positive vs Normative -->
    <div v-else-if="activeTab === 'positive-normative'" class="mt-5 grid gap-3 sm:grid-cols-2">
      <div
        v-for="item in posNormItems"
        :key="item.id"
        class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4"
      >
        <div v-if="item.speaker" class="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 mb-1">
          {{ item.speaker }}
        </div>
        <p class="text-xs sm:text-sm font-semibold text-slate-900 dark:text-stone-100">{{ item.text }}</p>
        <div class="mt-3 flex gap-2">
          <button
            type="button"
            class="flex-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all"
            :class="
              posNormAnswers[item.id] === 'positive'
                ? item.answer === 'positive'
                  ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-300'
                  : 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-800 dark:text-rose-300'
                : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
            "
            @click="choosePosNorm(item.id, 'positive')"
          >
            實證陳述 (Positive)
          </button>
          <button
            type="button"
            class="flex-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all"
            :class="
              posNormAnswers[item.id] === 'normative'
                ? item.answer === 'normative'
                  ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-300'
                  : 'border-rose-400 bg-rose-50 dark:bg-rose-950/35 text-rose-800 dark:text-rose-300'
                : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-amber-300 dark:hover:border-amber-700'
            "
            @click="choosePosNorm(item.id, 'normative')"
          >
            規範陳述 (Normative)
          </button>
        </div>

        <div
          v-if="posNormAnswers[item.id]"
          class="mt-2.5 flex items-start gap-1.5 rounded-lg p-2 text-[11px] leading-relaxed"
          :class="
            posNormAnswers[item.id] === item.answer
              ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200'
          "
        >
          <CheckCircle2 v-if="posNormAnswers[item.id] === item.answer" class="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
          <XCircle v-else class="h-3.5 w-3.5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
          <span>{{ item.reason }}</span>
        </div>
      </div>
    </div>

    <!-- Tab 3: Economists in Washington -->
    <div v-else class="mt-5 space-y-4">
      <div class="rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-indigo-950 dark:text-indigo-100">
        <div class="flex items-center gap-2 font-bold text-indigo-800 dark:text-indigo-300 mb-1">
          <Building2 class="h-4 w-4" />
          <span>為什麼總統不總是採納經濟學家的建議？（杜魯門的「獨臂經濟學家」笑話）</span>
        </div>
        美國前總統杜魯門曾開玩笑說：「快幫我找一位獨臂經濟學家！」因為他的經濟顧問每次提建議，總是先說「一方面……」，接著又說「另一方面……」。現實政治不是由一位「仁慈國王（Benevolent King）」單獨拍板，在代議民主制度中，找出經濟上最優的政策往往只是最簡單的一步。總統還必須同時聽取以下 5 類顧問的意見：
      </div>

      <div class="flex flex-wrap gap-2">
        <button
          v-for="adv in advisers"
          :key="adv.id"
          type="button"
          class="rounded-lg border px-3 py-2 text-xs font-semibold transition-all"
          :class="
            selectedAdviser === adv.id
              ? 'border-indigo-500 bg-indigo-600 text-white'
              : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
          "
          @click="selectedAdviser = adv.id"
        >
          {{ adv.role }}
        </button>
      </div>

      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
        <div class="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
          核心關注：{{ activeAdviser.focus }}
        </div>
        <div class="mt-1 text-base font-bold text-slate-900 dark:text-stone-100">{{ activeAdviser.role }}</div>
        <p class="mt-2 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
          {{ activeAdviser.detail }}
        </p>
      </div>

      <blockquote class="rounded-xl border-l-4 border-indigo-500 bg-stone-50 dark:bg-stone-800/60 p-4 text-xs leading-relaxed text-slate-700 dark:text-stone-300 italic">
        「經濟學家與政治哲學家的思想，不論對錯，其力量都比一般人所理解的更為強大。實際上，世界正是由此主宰。自以為完全不受知識影響的實務人士，往往正是某位已故經濟學家的奴隸。」—— John Maynard Keynes (1935)
      </blockquote>
    </div>
  </section>
</template>
