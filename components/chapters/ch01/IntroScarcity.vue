<script setup lang="ts">
import { BookOpen, Compass, Home, Layers, Users, Globe } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

interface PrinciplePreview {
  num: number
  group: 'decisions' | 'interact' | 'economy'
  titleZh: string
  titleEn: string
  hook: string
  targetId: string
}

const principles: PrinciplePreview[] = [
  {
    num: 1,
    group: 'decisions',
    titleZh: '人們面臨權衡取捨',
    titleEn: 'People Face Trade-offs',
    hook: '天下沒有白吃的午餐：時間、大砲與奶油、效率與公平之間的取捨。',
    targetId: 'sec-tradeoffs'
  },
  {
    num: 2,
    group: 'decisions',
    titleZh: '某物的成本是為了得到它所放棄的東西',
    titleEn: 'The Cost of Something Is What You Give Up to Get It',
    hook: '讀大學最大的成本往往不是學費，而是你放棄的工作時間與薪資。',
    targetId: 'sec-tradeoffs'
  },
  {
    num: 3,
    group: 'decisions',
    titleZh: '理性的人在邊際思考',
    titleEn: 'Rational People Think at the Margin',
    hook: '決策不是看平均成本，而是比較「多做一單位」的邊際效益與邊際成本。',
    targetId: 'sec-marginal'
  },
  {
    num: 4,
    group: 'decisions',
    titleZh: '人們對誘因做出反應',
    titleEn: 'People Respond to Incentives',
    hook: '價格與政策會改變獎懲結構，甚至帶來意想不到的間接後果。',
    targetId: 'sec-marginal'
  },
  {
    num: 5,
    group: 'interact',
    titleZh: '貿易能使每個人變得更好',
    titleEn: 'Trade Can Make Everyone Better Off',
    hook: '貿易不是零和的球賽，專業分工讓家庭與國家都能以更低成本享受多元商品。',
    targetId: 'sec-markets'
  },
  {
    num: 6,
    group: 'interact',
    titleZh: '市場通常是組織經濟活動的好方法',
    titleEn: 'Markets Are Usually a Good Way to Organize Economic Activity',
    hook: '亞當斯密的「看不見的手」透過價格訊號，將個人自利引導為社會福祉。',
    targetId: 'sec-markets'
  },
  {
    num: 7,
    group: 'interact',
    titleZh: '政府有時能改善市場結果',
    titleEn: 'Governments Can Sometimes Improve Market Outcomes',
    hook: '保護財產權、修補外部性與市場力量失靈，或透過政策追求更公平的分配。',
    targetId: 'sec-markets'
  },
  {
    num: 8,
    group: 'economy',
    titleZh: '一國的生活水準取決於其生產能力',
    titleEn: "A Country's Standard of Living Depends on Its Ability to Produce Goods and Services",
    hook: '幾乎所有國家間的所得差距，核心都來自於「生產力（Productivity）」的差異。',
    targetId: 'sec-macro'
  },
  {
    num: 9,
    group: 'economy',
    titleZh: '當政府印製過多貨幣時，物價上漲',
    titleEn: 'Prices Rise When the Government Prints Too Much Money',
    hook: '長期且嚴重的通貨膨脹，幾乎總是源自於貨幣供給的過度成長。',
    targetId: 'sec-macro'
  },
  {
    num: 10,
    group: 'economy',
    titleZh: '社會面臨通膨與失業之間的短期權衡',
    titleEn: 'Society Faces a Short-Run Trade-off between Inflation and Unemployment',
    hook: '短期內刺激總需求能降低失業，但也可能推升物價壓力，左右景氣循環。',
    targetId: 'sec-macro'
  }
]

const activeGroup = ref<'all' | 'decisions' | 'interact' | 'economy'>('all')
const selectedPrinciple = ref<PrinciplePreview>(principles[0])

const filteredPrinciples = computed(() =>
  activeGroup.value === 'all'
    ? principles
    : principles.filter((p) => p.group === activeGroup.value)
)

function selectPrinciple(p: PrinciplePreview) {
  selectedPrinciple.value = p
  emit('complete')
}

function setGroup(group: 'all' | 'decisions' | 'interact' | 'economy') {
  activeGroup.value = group
  const first = group === 'all' ? principles[0] : principles.find((p) => p.group === group)
  if (first) selectedPrinciple.value = first
  emit('complete')
}
</script>

<template>
  <section id="sec-intro" class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
    <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
      <BookOpen class="h-4 w-4" />
      <span>Introduction · 導論與十大原理總覽</span>
    </div>
    <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
      從「家庭管理」出發：為什麼我們需要經濟學？
    </h2>

    <!-- Self-contained Opening Story -->
    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 每天晚上都在上演的分配難題
      </div>
      想像星期五晚上，全家人剛結束忙碌的一週回到家：冰箱裡只剩最後一塊蛋糕，客廳只有一台電視，家裡也只有一輛車，但每個人都想要不同的東西；同時，晚餐得有人煮、碗盤得有人洗。即使沒有任何人上過經濟學課，每個家庭每天其實都在解決同一個問題——<strong>如何在有限的時間、金錢與資源下，安排誰做什麼、誰得到什麼</strong>。整個國家與社會，只不過是把這個家庭難題放大了幾百萬倍。
    </div>

    <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
      這正是為什麼英文的 <strong class="text-slate-900 dark:text-stone-100">Economy</strong> 源自希臘文 <em class="font-serif text-indigo-700 dark:text-indigo-300">oikonomos</em>，意為「管理家庭的人」。無論是一個家庭或整個社會，都面臨相同的基本限制——<strong class="text-slate-900 dark:text-stone-100">稀少性（Scarcity）</strong>：資源有限，無法滿足人們所有的慾望。因此，<strong class="text-slate-900 dark:text-stone-100">經濟學（Economics）</strong>就是研究社會如何管理其稀少資源的學問，而本章將用十個核心原理，帶你一次掌握經濟學家看世界的基本框架。
    </p>

    <!-- Household vs Society analogy -->
    <div class="mt-5 grid gap-4 sm:grid-cols-2">
      <div class="rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/35 p-4">
        <div class="flex items-center gap-2 text-sm font-bold text-indigo-900 dark:text-indigo-200">
          <Home class="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <span>家庭管理（Household）</span>
        </div>
        <ul class="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-stone-300">
          <li>• 誰負責煮晚餐？誰負責洗衣服？</li>
          <li>• 誰可以得到多出來的那份甜點？誰今天可以開車？</li>
          <li>• 必須將有限的時間、預算與資源，依成員能力與需求進行分配。</li>
        </ul>
      </div>

      <div class="rounded-xl border border-amber-100 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/30 p-4">
        <div class="flex items-center gap-2 text-sm font-bold text-amber-900 dark:text-amber-200">
          <Globe class="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <span>社會經濟（Society）</span>
        </div>
        <ul class="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-stone-300">
          <li>• 誰去種糧食、誰製衣、誰設計電腦軟體？</li>
          <li>• 誰吃魚子醬、誰吃馬鈴薯？誰開法拉利、誰搭公車？</li>
          <li>• 大多數社會並非由獨裁者分配，而是透過數百萬家庭與企業的互動決定。</li>
        </ul>
      </div>
    </div>

    <!-- Interactive Table 1 Map -->
    <div class="mt-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 sm:p-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-stone-200">
          <Compass class="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <span>互動地圖：經濟學十大原理（點擊原理探索重點）</span>
        </div>

        <div class="flex flex-wrap gap-1.5">
          <button
            type="button"
            class="rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors"
            :class="activeGroup === 'all' ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-stone-900 text-slate-600 dark:text-stone-400 border border-stone-200 dark:border-stone-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40'"
            @click="setGroup('all')"
          >
            全部 (10)
          </button>
          <button
            type="button"
            class="rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors"
            :class="activeGroup === 'decisions' ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-stone-900 text-slate-600 dark:text-stone-400 border border-stone-200 dark:border-stone-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40'"
            @click="setGroup('decisions')"
          >
            1–4 個人決策
          </button>
          <button
            type="button"
            class="rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors"
            :class="activeGroup === 'interact' ? 'bg-amber-600 text-white' : 'bg-white dark:bg-stone-900 text-slate-600 dark:text-stone-400 border border-stone-200 dark:border-stone-800 hover:bg-amber-50 dark:hover:bg-amber-950/35'"
            @click="setGroup('interact')"
          >
            5–7 人們互動
          </button>
          <button
            type="button"
            class="rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors"
            :class="activeGroup === 'economy' ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-stone-900 text-slate-600 dark:text-stone-400 border border-stone-200 dark:border-stone-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/35'"
            @click="setGroup('economy')"
          >
            8–10 整體經濟
          </button>
        </div>
      </div>

      <div class="mt-4 grid gap-2 sm:grid-cols-2">
        <button
          v-for="p in filteredPrinciples"
          :key="p.num"
          type="button"
          class="flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all"
          :class="
            selectedPrinciple.num === p.num
              ? 'border-indigo-400 bg-white dark:bg-stone-900 shadow-sm ring-1 ring-indigo-200 dark:ring-indigo-800'
              : 'border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-stone-900/70 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="selectPrinciple(p)"
        >
          <span
            class="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
            :class="
              p.group === 'decisions'
                ? 'bg-indigo-600'
                : p.group === 'interact'
                  ? 'bg-amber-500'
                  : 'bg-emerald-600'
            "
          >
            {{ p.num }}
          </span>
          <div class="min-w-0">
            <div class="text-xs font-bold text-slate-900 dark:text-stone-100">{{ p.titleZh }}</div>
            <div class="truncate text-[11px] text-slate-500 dark:text-stone-400">{{ p.titleEn }}</div>
          </div>
        </button>
      </div>

      <!-- Selected Principle Detail Bar -->
      <div class="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-white dark:bg-stone-900 p-4 sm:flex-row sm:items-center">
        <div>
          <div class="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-300">
            <Layers v-if="selectedPrinciple.group === 'decisions'" class="h-3.5 w-3.5" />
            <Users v-else-if="selectedPrinciple.group === 'interact'" class="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            <Globe v-else class="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>原理 {{ selectedPrinciple.num }}：{{ selectedPrinciple.titleZh }}（{{ selectedPrinciple.titleEn }}）</span>
          </div>
          <p class="mt-1 text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
            {{ selectedPrinciple.hook }}
          </p>
        </div>
        <a
          :href="`#${selectedPrinciple.targetId}`"
          class="shrink-0 rounded-lg bg-indigo-600 px-3.5 py-2 text-center text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
        >
          前往對應互動單元 →
        </a>
      </div>
    </div>
  </section>
</template>
