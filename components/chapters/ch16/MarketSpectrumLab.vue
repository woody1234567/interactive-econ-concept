<script setup lang="ts">
import {
  CONCENTRATION_INDUSTRIES,
  MARKET_CLASSIFICATION_ITEMS,
  type MarketStructureType
} from '~/utils/ch16Economy'

const emit = defineEmits<{ (e: 'complete'): void }>()

const selectedStructure = ref<MarketStructureType>('monopolistic-competition')
const userAnswers = ref<Record<string, MarketStructureType>>({})
const showAllConcentration = ref(true)

const structureMeta: Record<
  MarketStructureType,
  {
    labelZh: string
    labelEn: string
    badgeColor: 'primary' | 'secondary' | 'success' | 'error'
    firmCount: string
    productType: string
    pricingPower: string
    examples: string
    summary: string
  }
> = {
  monopoly: {
    labelZh: '獨占',
    labelEn: 'Monopoly',
    badgeColor: 'error',
    firmCount: '僅 1 家廠商',
    productType: '無相近替代品',
    pricingPower: '高度定價權（價格決定者）',
    examples: '自來水、地方配電、有線電視幹線',
    summary: '單一賣家掌控整個市場且存在高進入障礙，長期也能維持正經濟利潤。'
  },
  oligopoly: {
    labelZh: '寡占',
    labelEn: 'Oligopoly',
    badgeColor: 'secondary',
    firmCount: '少數幾家大廠',
    productType: '同質或相似產品',
    pricingPower: '策略互動決定價格',
    examples: '香菸、飛機製造、網球、早餐穀片',
    summary: '市場由少數巨頭主導（四大廠商集中度高），每家廠商決策時都必須預測對手的反應。'
  },
  'monopolistic-competition': {
    labelZh: '獨占性競爭',
    labelEn: 'Monopolistic Competition',
    badgeColor: 'primary',
    firmCount: '眾多賣家',
    productType: '差異化產品（相似但不同）',
    pricingPower: '有限定價權（面對負斜率需求）',
    examples: '小說、電影、餐廳、咖啡館、服飾、電腦遊戲',
    summary: '每家廠商對自己的獨特產品擁有小型獨占權，但因為進出自由且替代品眾多，長期利潤會被壓回零。'
  },
  'perfect-competition': {
    labelZh: '完全競爭',
    labelEn: 'Perfect Competition',
    badgeColor: 'success',
    firmCount: '眾多賣家',
    productType: '完全同質產品',
    pricingPower: '無定價權（價格接受者）',
    examples: '小麥、鮮奶、精煉銅',
    summary: '買賣雙方眾多且商品完全相同，任何賣家只要略微漲價就會失去全部顧客，價格必等於邊際成本。'
  }
}

const structureOrder: MarketStructureType[] = [
  'monopoly',
  'oligopoly',
  'monopolistic-competition',
  'perfect-competition'
]

function selectStructure(type: MarketStructureType) {
  selectedStructure.value = type
  emit('complete')
}

function answerItem(itemId: string, choice: MarketStructureType) {
  userAnswers.value = { ...userAnswers.value, [itemId]: choice }
  emit('complete')
}

function resetClassification() {
  userAnswers.value = {}
}

const answeredCount = computed(() => Object.keys(userAnswers.value).length)
const correctCount = computed(() =>
  MARKET_CLASSIFICATION_ITEMS.filter(
    (item) => userAnswers.value[item.id] === item.answer
  ).length
)
</script>

<template>
  <section
    id="sec-market-spectrum"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">核心概念 · 市場結構光譜</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">不完全競爭</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          介於獨占與完全競爭之間：獨占性競爭（Monopolistic Competition）
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetClassification"
      >
        重設分類挑戰
      </UButton>
    </div>

    <!-- Self-Contained Background Story -->
    <div
      class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300"
    >
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 假期前走進書店的經濟謎題
      </div>
      想像你在放長假前走進一間書店，想挑一本書陪伴旅程。書架上擺滿懸疑推理、驚悚小說、歷史傳記與奇幻愛情，成千上萬位作者與出版社都在爭奪你的目光，任何人都可以寫書出版，因此這個行業多數人並不好賺——這聽起來很像「競爭市場」。但翻到書背看定價，一本精裝小說竟然要賣
      <strong class="text-slate-900 dark:text-stone-100">$25</strong>，而印刷廠多印一本的邊際成本不到
      <strong class="text-slate-900 dark:text-stone-100">$5</strong>！因為每本書的故事都是獨一無二的，出版社握有一定的定價權——這又有點像「獨占」。這種同時混合「獨占」與「競爭」特質的市場，經濟學稱之為<strong class="text-indigo-700 dark:text-indigo-300">獨占性競爭（Monopolistic Competition）</strong>。
    </div>

    <!-- Interactive 4-Market Structure Decision Tree SVG + Inspector -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">點擊下方四種市場節點，查看分類邏輯</span>
          <span class="text-xs text-slate-500 dark:text-stone-400">兩道判斷問題 → 四大市場結構</span>
        </div>

        <svg
          viewBox="0 0 460 270"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="四種市場結構互動決策樹"
        >
          <!-- Question 1 Box -->
          <rect
            x="145"
            y="10"
            width="170"
            height="34"
            rx="8"
            fill="var(--econ-svg-teal-text)"
          />
          <text
            x="230"
            y="31"
            text-anchor="middle"
            class="fill-white text-[12px] font-bold"
          >
            問題 1：市場上有幾家廠商？
          </text>

          <!-- Branches from Q1 -->
          <line
            x1="185"
            y1="44"
            x2="58"
            y2="164"
            :stroke="selectedStructure === 'monopoly' ? '#e11d48' : '#94a3b8'"
            :stroke-width="selectedStructure === 'monopoly' ? 3 : 1.5"
          />
          <line
            x1="210"
            y1="44"
            x2="170"
            y2="164"
            :stroke="selectedStructure === 'oligopoly' ? '#d97706' : '#94a3b8'"
            :stroke-width="selectedStructure === 'oligopoly' ? 3 : 1.5"
          />
          <line
            x1="265"
            y1="44"
            x2="342"
            y2="92"
            :stroke="
              selectedStructure === 'monopolistic-competition' ||
              selectedStructure === 'perfect-competition'
                ? '#4f46e5'
                : '#94a3b8'
            "
            :stroke-width="
              selectedStructure === 'monopolistic-competition' ||
              selectedStructure === 'perfect-competition'
                ? 3
                : 1.5
            "
          />

          <!-- Branch Labels Q1 -->
          <text x="104" y="102" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">
            僅 1 家
          </text>
          <text x="184" y="102" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">
            少數幾家
          </text>
          <text x="328" y="70" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">
            眾多廠商
          </text>

          <!-- Question 2 Box -->
          <rect
            x="262"
            y="92"
            width="160"
            height="34"
            rx="8"
            fill="#4f46e5"
          />
          <text
            x="342"
            y="113"
            text-anchor="middle"
            class="fill-white text-[12px] font-bold"
          >
            問題 2：產品是否差異化？
          </text>

          <!-- Branches from Q2 -->
          <line
            x1="315"
            y1="126"
            x2="286"
            y2="164"
            :stroke="selectedStructure === 'monopolistic-competition' ? '#4f46e5' : '#94a3b8'"
            :stroke-width="selectedStructure === 'monopolistic-competition' ? 3 : 1.5"
          />
          <line
            x1="368"
            y1="126"
            x2="400"
            y2="164"
            :stroke="selectedStructure === 'perfect-competition' ? '#059669' : '#94a3b8'"
            :stroke-width="selectedStructure === 'perfect-competition' ? 3 : 1.5"
          />

          <text x="275" y="150" text-anchor="middle" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-semibold">
            差異化產品
          </text>
          <text x="412" y="150" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-semibold">
            同質產品
          </text>

          <!-- Leaf 1: Monopoly -->
          <g class="cursor-pointer" @click="selectStructure('monopoly')">
            <rect
              x="8"
              y="164"
              width="100"
              height="94"
              rx="10"
              :fill="selectedStructure === 'monopoly' ? '#fff1f2' : '#ffffff'"
              :stroke="selectedStructure === 'monopoly' ? '#e11d48' : '#cbd5e1'"
              :stroke-width="selectedStructure === 'monopoly' ? 2.5 : 1.5"
            />
            <text x="58" y="188" text-anchor="middle" class="fill-rose-700 dark:fill-rose-300 text-[12px] font-bold">
              獨占
            </text>
            <text x="58" y="204" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[10px]">
              Monopoly
            </text>
            <text x="58" y="226" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px]">
              • 自來水
            </text>
            <text x="58" y="244" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px]">
              • 地方電力
            </text>
          </g>

          <!-- Leaf 2: Oligopoly -->
          <g class="cursor-pointer" @click="selectStructure('oligopoly')">
            <rect
              x="120"
              y="164"
              width="100"
              height="94"
              rx="10"
              :fill="selectedStructure === 'oligopoly' ? '#fffbeb' : '#ffffff'"
              :stroke="selectedStructure === 'oligopoly' ? '#d97706' : '#cbd5e1'"
              :stroke-width="selectedStructure === 'oligopoly' ? 2.5 : 1.5"
            />
            <text x="170" y="188" text-anchor="middle" class="fill-amber-700 dark:fill-amber-300 text-[12px] font-bold">
              寡占
            </text>
            <text x="170" y="204" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[10px]">
              Oligopoly
            </text>
            <text x="170" y="226" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px]">
              • 香菸
            </text>
            <text x="170" y="244" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px]">
              • 飛機製造
            </text>
          </g>

          <!-- Leaf 3: Monopolistic Competition -->
          <g class="cursor-pointer" @click="selectStructure('monopolistic-competition')">
            <rect
              x="232"
              y="164"
              width="108"
              height="94"
              rx="10"
              :fill="selectedStructure === 'monopolistic-competition' ? '#eef2ff' : '#ffffff'"
              :stroke="selectedStructure === 'monopolistic-competition' ? '#4f46e5' : '#cbd5e1'"
              :stroke-width="selectedStructure === 'monopolistic-competition' ? 2.5 : 1.5"
            />
            <text x="286" y="188" text-anchor="middle" class="fill-indigo-700 dark:fill-indigo-300 text-[12px] font-bold">
              獨占性競爭
            </text>
            <text x="286" y="204" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[10px]">
              Monop. Comp.
            </text>
            <text x="286" y="226" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px]">
              • 小說與電影
            </text>
            <text x="286" y="244" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px]">
              • 餐廳與咖啡
            </text>
          </g>

          <!-- Leaf 4: Perfect Competition -->
          <g class="cursor-pointer" @click="selectStructure('perfect-competition')">
            <rect
              x="350"
              y="164"
              width="102"
              height="94"
              rx="10"
              :fill="selectedStructure === 'perfect-competition' ? '#ecfdf5' : '#ffffff'"
              :stroke="selectedStructure === 'perfect-competition' ? '#059669' : '#cbd5e1'"
              :stroke-width="selectedStructure === 'perfect-competition' ? 2.5 : 1.5"
            />
            <text x="401" y="188" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 text-[12px] font-bold">
              完全競爭
            </text>
            <text x="401" y="204" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[10px]">
              Perfect Comp.
            </text>
            <text x="401" y="226" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px]">
              • 小麥
            </text>
            <text x="401" y="244" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px]">
              • 精煉銅
            </text>
          </g>
        </svg>
      </div>

      <!-- Selected Structure Detail Card -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
              {{ structureMeta[selectedStructure].labelZh }}
              <span class="text-xs font-normal text-slate-500 dark:text-stone-400">
                ({{ structureMeta[selectedStructure].labelEn }})
              </span>
            </h3>
            <UBadge :color="structureMeta[selectedStructure].badgeColor" variant="subtle">
              目前檢視
            </UBadge>
          </div>
          <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 leading-relaxed">
            {{ structureMeta[selectedStructure].summary }}
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 p-2.5 border border-stone-100 dark:border-stone-800/80">
              <div class="text-slate-500 dark:text-stone-400 mb-0.5">廠商數量</div>
              <div class="font-semibold text-slate-800 dark:text-stone-200">{{ structureMeta[selectedStructure].firmCount }}</div>
            </div>
            <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 p-2.5 border border-stone-100 dark:border-stone-800/80">
              <div class="text-slate-500 dark:text-stone-400 mb-0.5">產品特質</div>
              <div class="font-semibold text-slate-800 dark:text-stone-200">{{ structureMeta[selectedStructure].productType }}</div>
            </div>
            <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 p-2.5 border border-stone-100 dark:border-stone-800/80 sm:col-span-2">
              <div class="text-slate-500 dark:text-stone-400 mb-0.5">定價能力與常見例子</div>
              <div class="font-semibold text-slate-800 dark:text-stone-200">
                {{ structureMeta[selectedStructure].pricingPower }} · {{ structureMeta[selectedStructure].examples }}
              </div>
            </div>
          </div>
        </div>

        <!-- 3 Core Attributes of Monopolistic Competition -->
        <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 space-y-2">
          <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300 flex items-center gap-1.5">
            <UIcon name="i-lucide-sparkles" class="w-4 h-4" />
            獨占性競爭的三大核心特徵
          </div>
          <ul class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-1.5 list-disc pl-4">
            <li>
              <strong>眾多賣家（Many Sellers）</strong>：許多廠商同時爭奪同一群顧客，個別廠商規模相對市場很小。
            </li>
            <li>
              <strong>產品差異化（Product Differentiation）</strong>：每家產品至少略有不同，因此面對<strong>負斜率需求曲線</strong>，不再只是價格接受者。
            </li>
            <li>
              <strong>自由進出（Free Entry and Exit）</strong>：沒有人為或法規門檻，長期進出會把經濟利潤壓縮至零。
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Four-Firm Concentration Ratio Bar Chart -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
            怎麼區分「寡占」與「獨占性競爭」？看四大廠商集中度（Concentration Ratio）
          </h3>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
            衡量市場上最大的四家廠商合計佔總產量的百分比。多數產業低於 50%；高度集中者（如 75%～98%）屬於典型寡占。
          </p>
        </div>
        <UButton
          size="xs"
          variant="soft"
          color="neutral"
          @click="showAllConcentration = !showAllConcentration"
        >
          {{ showAllConcentration ? '僅看高度集中寡占' : '顯示全部對照' }}
        </UButton>
      </div>

      <div class="space-y-2.5">
        <div
          v-for="ind in CONCENTRATION_INDUSTRIES.filter(
            (i) => showAllConcentration || i.structure === 'oligopoly'
          )"
          :key="ind.id"
          class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 space-y-1.5"
        >
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-semibold text-slate-800 dark:text-stone-200">
              {{ ind.nameZh }}
              <span class="text-xs font-normal text-slate-500 dark:text-stone-400">({{ ind.nameEn }})</span>
            </span>
            <div class="flex items-center gap-2">
              <UBadge
                :color="ind.structure === 'oligopoly' ? 'secondary' : 'primary'"
                variant="soft"
                size="xs"
              >
                {{ ind.structure === 'oligopoly' ? '寡占' : '多數競爭產業' }}
              </UBadge>
              <span class="font-mono font-bold text-slate-900 dark:text-stone-100">
                {{ ind.id === 'typical-mc' ? '< 50%' : `${ind.ratio}%` }}
              </span>
            </div>
          </div>
          <div class="h-2.5 w-full rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
            <div
              class="h-full rounded-full transition-all duration-300"
              :class="ind.structure === 'oligopoly' ? 'bg-amber-500' : 'bg-indigo-500'"
              :style="{ width: `${ind.ratio}%` }"
            />
          </div>
          <p class="text-xs text-slate-500 dark:text-stone-400">{{ ind.note }}</p>
        </div>
      </div>
    </div>

    <!-- Interactive Market Classification Challenge -->
    <div class="space-y-3">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
            實戰分類挑戰：幫 10 種日常商品找到對應的市場結構
          </h3>
          <p class="text-xs text-slate-600 dark:text-stone-400">
            現實世界的界線有時並不絕對，試著依照「賣家數量」與「產品差異化程度」做出最佳判斷。
          </p>
        </div>
        <UBadge color="primary" variant="soft" size="sm">
          已答 {{ answeredCount }} / {{ MARKET_CLASSIFICATION_ITEMS.length }} · 答對 {{ correctCount }} 題
        </UBadge>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          v-for="item in MARKET_CLASSIFICATION_ITEMS"
          :key="item.id"
          class="rounded-xl border p-3.5 space-y-2.5 transition-colors"
          :class="
            !userAnswers[item.id]
              ? 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900'
              : userAnswers[item.id] === item.answer
                ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/30'
                : 'border-rose-300 dark:border-rose-700 bg-rose-50/40 dark:bg-rose-950/30'
          "
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div class="font-bold text-sm text-slate-900 dark:text-stone-100">
                {{ item.nameZh }}
                <span class="text-xs font-normal text-slate-500 dark:text-stone-400">({{ item.nameEn }})</span>
              </div>
              <div class="text-xs text-slate-500 dark:text-stone-400 mt-0.5">
                提示：{{ item.firmCountHint }} · {{ item.productHint }}
              </div>
            </div>
            <UBadge
              v-if="userAnswers[item.id]"
              :color="userAnswers[item.id] === item.answer ? 'success' : 'error'"
              variant="subtle"
              size="xs"
            >
              {{ userAnswers[item.id] === item.answer ? '正確' : '再想想' }}
            </UBadge>
          </div>

          <div class="flex flex-wrap gap-1.5">
            <UButton
              v-for="opt in structureOrder"
              :key="opt"
              size="xs"
              :color="
                userAnswers[item.id] === opt
                  ? opt === item.answer
                    ? 'success'
                    : 'error'
                  : 'neutral'
              "
              :variant="userAnswers[item.id] === opt ? 'solid' : 'outline'"
              @click="answerItem(item.id, opt)"
            >
              {{ structureMeta[opt].labelZh }}
            </UButton>
          </div>

          <p
            v-if="userAnswers[item.id]"
            class="text-xs leading-relaxed pt-1 border-t border-stone-200/70 dark:border-stone-800/70"
            :class="userAnswers[item.id] === item.answer ? 'text-emerald-800 dark:text-emerald-300' : 'text-rose-800 dark:text-rose-300'"
          >
            {{ item.explanation }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
