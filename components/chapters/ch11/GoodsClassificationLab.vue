<script setup lang="ts">
import { classifyGood, type GoodCategory } from '~/utils/ch11Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

interface ClassificationItem {
  id: string
  nameZh: string
  nameEn: string
  icon: string
  hint: string
  excludable: boolean
  rival: boolean
  explanation: string
}

const quizItems: ClassificationItem[] = [
  {
    id: 'ice-cream',
    nameZh: '甜筒冰淇淋',
    nameEn: 'Ice-cream Cone',
    icon: 'i-lucide-ice-cream-cone',
    hint: '不付錢就買不到；你吃掉這支，別人就不能吃同一支。',
    excludable: true,
    rival: true,
    explanation: '同時具備「排他性」與「消費敵對性」，是典型的私有財，市場價格能有效配置資源。'
  },
  {
    id: 'tornado-siren',
    nameZh: '小鎮龍捲風警報器',
    nameEn: 'Tornado Siren',
    icon: 'i-lucide-siren',
    hint: '警報響起時無法阻止任何人聽見，而且你聽見也不會減少別人聽到的效果。',
    excludable: false,
    rival: false,
    explanation: '既不具排他性也不具消費敵對性，屬於公共財，私人市場往往因搭便車問題而供給不足。'
  },
  {
    id: 'ocean-fish',
    nameZh: '大洋中的野生魚群',
    nameEn: 'Fish in the Ocean',
    icon: 'i-lucide-fish',
    hint: '廣闊海洋難以阻擋漁船捕撈；但一艘船多捕一噸，其他漁船能捕的就少了。',
    excludable: false,
    rival: true,
    explanation: '不具排他性但具消費敵對性，屬於共有資源，容易因負向外部性而遭到過度捕撈。'
  },
  {
    id: 'fire-protection',
    nameZh: '小鎮消防服務（收費制）',
    nameEn: 'Fire Protection',
    icon: 'i-lucide-flame',
    hint: '技術上可以只救有繳費的住戶；但只要消防隊已成立，多保護一棟房子的額外成本很低。',
    excludable: true,
    rival: false,
    explanation: '具排他性但不具消費敵對性，屬於俱樂部財（自然獨占的一種形態）。'
  },
  {
    id: 'national-defense',
    nameZh: '國防安全',
    nameEn: 'National Defense',
    icon: 'i-lucide-shield-check',
    hint: '一旦國家受到防衛，所有境內居民都會同時受惠，無法將單一公民排除在外。',
    excludable: false,
    rival: false,
    explanation: '國防是最經典也最昂貴的公共財之一，幾乎所有經濟學家都同意應由政府以稅收提供。'
  },
  {
    id: 'cable-tv',
    nameZh: '加密有線電視／串流平台',
    nameEn: 'Cable TV / Streaming',
    icon: 'i-lucide-tv',
    hint: '沒付訂閱費就無法解鎖觀看，但多一位訂戶同時收看不會減損其他觀眾的畫質。',
    excludable: true,
    rival: false,
    explanation: '可收費排除未付費者，且在頻寬充裕下不具敵對性，是日常生活中最常見的俱樂部財。'
  }
]

const selectedItemId = ref<string>(quizItems[0].id)
const userAnswers = ref<Record<string, GoodCategory>>({})

const activeItem = computed(
  () => quizItems.find((item) => item.id === selectedItemId.value) ?? quizItems[0]
)

const activeCorrectCategory = computed(
  () => classifyGood(activeItem.value.excludable, activeItem.value.rival).category
)

const answeredCount = computed(() => Object.keys(userAnswers.value).length)
const correctCount = computed(() =>
  quizItems.filter(
    (item) =>
      userAnswers.value[item.id] === classifyGood(item.excludable, item.rival).category
  ).length
)

function chooseCategory(category: GoodCategory) {
  userAnswers.value[activeItem.value.id] = category
  emit('complete')
}

// Dynamic boundary switcher
interface BoundaryScenario {
  id: string
  label: string
  toggleATitle: string
  toggleAOn: string
  toggleAOff: string
  toggleBTitle: string
  toggleBOn: string
  toggleBOff: string
  note: (excludable: boolean, rival: boolean) => string
}

const boundaryScenarios: BoundaryScenario[] = [
  {
    id: 'road',
    label: '公路與收費站',
    toggleATitle: '是否設立收費站（排他性）',
    toggleAOn: '有收費站（收費公路）',
    toggleAOff: '無收費站（免費公路）',
    toggleBTitle: '交通是否擁擠（敵對性）',
    toggleBOn: '尖峰塞車（多一車就更慢）',
    toggleBOff: '離峰順暢（車流稀少）',
    note: (ex, riv) => {
      if (ex && riv) return '尖峰收費公路：既有門檻收費，又因車多互相排擠 → 變成「私有財」。'
      if (ex && !riv) return '離峰收費公路：有門檻收費，但多一輛車不會拖慢他人 → 變成「俱樂部財」。'
      if (!ex && riv) return '尖峰免費公路：人人免費上路卻互相卡在車陣中 → 變成「共有資源」。'
      return '離峰免費公路：免費開放且一路暢通無阻 → 變成「公共財」。'
    }
  },
  {
    id: 'wifi',
    label: '機場免費 Wi-Fi',
    toggleATitle: '是否改採付費登入（排他性）',
    toggleAOn: '需付費購買通行碼',
    toggleAOff: '完全免費開放連線',
    toggleBTitle: '同時連線人數（敵對性）',
    toggleBOn: '旅客爆滿、網速大幅拖慢',
    toggleBOff: '只有少數旅客使用、網速飛快',
    note: (ex, riv) => {
      if (ex && riv) return '付費且頻寬吃緊的 Wi-Fi：須付費且會互搶頻寬 → 接近「私有財」。'
      if (ex && !riv) return '付費且頻寬充裕的商務 Wi-Fi：付費排除他人但不影響速度 → 屬於「俱樂部財」。'
      if (!ex && riv) return '免費卻塞爆的機場 Wi-Fi：誰都能連，但每多一人就拖慢大家速度 → 淪為「共有資源」。'
      return '初期少人使用的免費機場 Wi-Fi：免費且不拖慢他人 → 屬於「公共財」。'
    }
  },
  {
    id: 'lighthouse',
    label: '海岸燈塔與煙火',
    toggleATitle: '能否向主要受益者收費（排他性）',
    toggleAOn: '對單一港口業主收費（不付錢就關燈）／遊樂園收門票',
    toggleAOff: '服務開放海域眾多船長／小鎮免費仰望夜空',
    toggleBTitle: '同時觀賞／導航是否互搶（敵對性）',
    toggleBOn: '假設觀景席位有限、人擠人遮擋視線',
    toggleBOff: '多一艘船或一位觀眾不減少他人效益',
    note: (ex, riv) => {
      if (ex && !riv) return '19 世紀英國私營燈塔向附近港口收費，或迪士尼樂園內施放煙火：只要能鎖定受益者收費，就轉化為俱樂部財／準私有財！'
      if (!ex && !riv) return '開放海域燈塔與小鎮公開煙火：受益者眾多且無法排除未付費者，屬於典型「公共財」。'
      if (ex && riv) return '限量高價付費觀景台：既可排除未購票者，席位又有限 → 「私有財」。'
      return '免費但人滿為患的熱門海岸觀景區：免費進入卻互相遮擋擁擠 → 「共有資源」。'
    }
  }
]

const activeScenarioId = ref<string>('road')
const simExcludable = ref<boolean>(false)
const simRival = ref<boolean>(false)

const activeScenario = computed(
  () => boundaryScenarios.find((s) => s.id === activeScenarioId.value) ?? boundaryScenarios[0]
)

const simResult = computed(() => classifyGood(simExcludable.value, simRival.value))

function selectScenario(id: string) {
  activeScenarioId.value = id
  emit('complete')
}

function toggleSim(axis: 'excludable' | 'rival', val: boolean) {
  if (axis === 'excludable') simExcludable.value = val
  else simRival.value = val
  emit('complete')
}

function resetLab() {
  selectedItemId.value = quizItems[0].id
  userAnswers.value = {}
  activeScenarioId.value = 'road'
  simExcludable.value = false
  simRival.value = false
}

const categoryCards: Array<{
  category: GoodCategory
  titleZh: string
  titleEn: string
  excludable: boolean
  rival: boolean
  examples: string[]
  badgeColor: 'primary' | 'secondary' | 'error' | 'success'
}> = [
  {
    category: 'private',
    titleZh: '私有財',
    titleEn: 'Private Goods',
    excludable: true,
    rival: true,
    examples: ['甜筒冰淇淋', '衣服與餐點', '尖峰收費公路'],
    badgeColor: 'primary'
  },
  {
    category: 'club',
    titleZh: '俱樂部財',
    titleEn: 'Club Goods',
    excludable: true,
    rival: false,
    examples: ['收費消防保護', '加密有線電視', '離峰收費公路'],
    badgeColor: 'secondary'
  },
  {
    category: 'common',
    titleZh: '共有資源',
    titleEn: 'Common Resources',
    excludable: false,
    rival: true,
    examples: ['大洋中的魚群', '乾淨空氣與環境', '尖峰免費公路'],
    badgeColor: 'error'
  },
  {
    category: 'public',
    titleZh: '公共財',
    titleEn: 'Public Goods',
    excludable: false,
    rival: false,
    examples: ['龍捲風警報器', '國防安全', '離峰免費公路'],
    badgeColor: 'success'
  }
]
</script>

<template>
  <section
    id="sec-goods-classification"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">核心概念 · 財貨分類</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">排他性 × 消費敵對性</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          為什麼「免費的東西」反而最容易讓市場失靈？
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetLab"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained narrative hook -->
    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 「生命中最美好的事物都是免費的」？
      </div>
      大自然免費賜予我們河流、山脈、海灘與海洋魚群，政府也免費提供公園、遊樂場與國慶遊行。然而在經濟學裡，當一項有價值的物品<strong>沒有標上價格</strong>，買賣雙方就失去了價格訊號的指引——市場可以把「甜筒冰淇淋」分配得恰到好處，卻保護不了乾淨的空氣，也無法自動建出保護小鎮的龍捲風警報器。為了看清市場何時靈光、何時失靈，經濟學家只用兩個問題，就把世上所有財貨分成四大類。
    </div>

    <!-- Two key definitions -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
      <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4">
        <div class="flex items-center gap-2 text-indigo-900 dark:text-indigo-200 font-bold text-sm mb-1">
          <UIcon name="i-lucide-lock" class="size-4 shrink-0" />
          <span>排他性（Excludability）</span>
        </div>
        <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
          能否在合理成本下<strong>阻止未付費的人使用</strong>這項財貨？例如不付錢就不給冰淇淋（具排他性），但無法阻止沒付錢的路人聽見龍捲風警報（不具排他性）。
        </p>
      </div>
      <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-4">
        <div class="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-bold text-sm mb-1">
          <UIcon name="i-lucide-users" class="size-4 shrink-0" />
          <span>消費敵對性（Rivalry in Consumption）</span>
        </div>
        <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
          當一個人使用這項財貨時，是否會<strong>減少其他人同時使用的能力或品質</strong>？例如你吃掉一支冰淇淋，別人就少一支（具敵對性）；但多一人欣賞煙火不影響他人（不具敵對性）。
        </p>
      </div>
    </div>

    <!-- Part A: Interactive 2x2 Classification Challenge -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
            互動實驗一 · 四象限財貨分類挑戰
          </h3>
          <p class="text-xs text-slate-600 dark:text-stone-400">
            先挑選一項生活中的財貨，再點擊下方四象限中你認為正確的分類！
          </p>
        </div>
        <UBadge color="primary" variant="soft" size="sm">
          已完成 {{ answeredCount }} / {{ quizItems.length }}（答對 {{ correctCount }} 題）
        </UBadge>
      </div>

      <!-- Item selector pills -->
      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="item in quizItems"
          :key="item.id"
          :icon="item.icon"
          size="xs"
          :color="
            selectedItemId === item.id
              ? 'primary'
              : userAnswers[item.id] === classifyGood(item.excludable, item.rival).category
                ? 'success'
                : 'neutral'
          "
          :variant="selectedItemId === item.id ? 'solid' : 'soft'"
          @click="selectedItemId = item.id"
        >
          {{ item.nameZh }}
        </UButton>
      </div>

      <!-- Active item prompt -->
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-2">
        <div class="flex flex-wrap items-center gap-2">
          <UIcon :name="activeItem.icon" class="size-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span class="font-bold text-slate-900 dark:text-stone-100 text-sm sm:text-base">
            {{ activeItem.nameZh }}
          </span>
          <span class="text-xs text-slate-500 dark:text-stone-400">({{ activeItem.nameEn }})</span>
        </div>
        <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400">
          提示：{{ activeItem.hint }}
        </p>
      </div>

      <!-- 2x2 Matrix Buttons -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          v-for="card in categoryCards"
          :key="card.category"
          type="button"
          class="text-left rounded-xl border-2 p-4 transition-all cursor-pointer bg-white dark:bg-stone-900 hover:border-indigo-400 focus:outline-none"
          :class="[
            userAnswers[activeItem.id] === card.category
              ? card.category === activeCorrectCategory
                ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/30'
                : 'border-rose-500 bg-rose-50/40 dark:bg-rose-950/30'
              : 'border-stone-200 dark:border-stone-800'
          ]"
          @click="chooseCategory(card.category)"
        >
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="font-bold text-slate-900 dark:text-stone-100 text-sm">
              {{ card.titleZh }}
              <span class="text-xs font-normal text-slate-500 dark:text-stone-400">({{ card.titleEn }})</span>
            </span>
            <UBadge :color="card.badgeColor" variant="subtle" size="xs">
              {{ card.excludable ? '可排他' : '不可排他' }} · {{ card.rival ? '具敵對性' : '無敵對性' }}
            </UBadge>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="ex in card.examples"
              :key="ex"
              class="text-xs px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800 text-slate-600 dark:text-stone-400"
            >
              {{ ex }}
            </span>
          </div>
        </button>
      </div>

      <!-- Instant Feedback -->
      <UAlert
        v-if="userAnswers[activeItem.id]"
        :color="userAnswers[activeItem.id] === activeCorrectCategory ? 'success' : 'error'"
        variant="subtle"
        :icon="
          userAnswers[activeItem.id] === activeCorrectCategory
            ? 'i-lucide-check-circle-2'
            : 'i-lucide-alert-circle'
        "
        :title="
          userAnswers[activeItem.id] === activeCorrectCategory
            ? `答對了！「${activeItem.nameZh}」屬於${classifyGood(activeItem.excludable, activeItem.rival).labelZh}（${classifyGood(activeItem.excludable, activeItem.rival).labelEn}）`
            : `再想一下！這項財貨其實是${classifyGood(activeItem.excludable, activeItem.rival).labelZh}（${classifyGood(activeItem.excludable, activeItem.rival).labelEn}）`
        "
        :description="activeItem.explanation"
      />
    </div>

    <!-- Part B: Dynamic Boundary Simulator -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
      <div>
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
          互動實驗二 · 財貨邊界會「變身」嗎？
        </h3>
        <p class="text-xs text-slate-600 dark:text-stone-400">
          四象限的界線並非一成不變，往往取決於「技術能否收費」與「使用人數是否飽和」。切換下方條件，觀察同一項財貨如何跨象限移動：
        </p>
      </div>

      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="sc in boundaryScenarios"
          :key="sc.id"
          size="xs"
          :color="activeScenarioId === sc.id ? 'primary' : 'neutral'"
          :variant="activeScenarioId === sc.id ? 'solid' : 'soft'"
          @click="selectScenario(sc.id)"
        >
          {{ sc.label }}
        </UButton>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <!-- Controls -->
        <div class="lg:col-span-6 space-y-3 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 space-y-2">
            <div class="text-xs font-bold text-slate-700 dark:text-stone-300">{{ activeScenario.toggleATitle }}</div>
            <div class="flex flex-wrap gap-2">
              <UButton
                size="xs"
                :color="simExcludable ? 'primary' : 'neutral'"
                :variant="simExcludable ? 'solid' : 'outline'"
                @click="toggleSim('excludable', true)"
              >
                是：{{ activeScenario.toggleAOn }}
              </UButton>
              <UButton
                size="xs"
                :color="!simExcludable ? 'primary' : 'neutral'"
                :variant="!simExcludable ? 'solid' : 'outline'"
                @click="toggleSim('excludable', false)"
              >
                否：{{ activeScenario.toggleAOff }}
              </UButton>
            </div>
          </div>

          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 space-y-2">
            <div class="text-xs font-bold text-slate-700 dark:text-stone-300">{{ activeScenario.toggleBTitle }}</div>
            <div class="flex flex-wrap gap-2">
              <UButton
                size="xs"
                :color="simRival ? 'secondary' : 'neutral'"
                :variant="simRival ? 'solid' : 'outline'"
                @click="toggleSim('rival', true)"
              >
                是：{{ activeScenario.toggleBOn }}
              </UButton>
              <UButton
                size="xs"
                :color="!simRival ? 'secondary' : 'neutral'"
                :variant="!simRival ? 'solid' : 'outline'"
                @click="toggleSim('rival', false)"
              >
                否：{{ activeScenario.toggleBOff }}
              </UButton>
            </div>
          </div>

          <UAlert
            :color="simResult.colorToken"
            variant="subtle"
            icon="i-lucide-sparkles"
            :title="`目前歸類：${simResult.labelZh}（${simResult.labelEn}）`"
            :description="`${activeScenario.note(simExcludable, simRival)} ${simResult.marketOutcomeZh}`"
          />
        </div>

        <!-- SVG 2x2 Position Map -->
        <div class="lg:col-span-6 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 sm:p-4">
          <svg
            viewBox="0 0 380 250"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="財貨四象限動態位置圖"
          >
            <!-- Headers -->
            <text x="225" y="18" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 font-bold" font-size="12">
              具消費敵對性（Rival）？
            </text>
            <text x="145" y="38" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 font-semibold" font-size="11">
              是（Yes）
            </text>
            <text x="295" y="38" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 font-semibold" font-size="11">
              否（No）
            </text>

            <text
              x="22"
              y="142"
              text-anchor="middle"
              transform="rotate(-90 22 142)"
              class="fill-slate-700 dark:fill-stone-200 font-bold"
              font-size="12"
            >
              具排他性（Excludable）？
            </text>
            <text x="58" y="96" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 font-semibold" font-size="11">
              是
            </text>
            <text x="58" y="188" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 font-semibold" font-size="11">
              否
            </text>

            <!-- Quadrant 1: Private (Top-Left) -->
            <rect
              x="76"
              y="48"
              width="142"
              height="90"
              rx="10"
              :fill="simResult.category === 'private' ? '#e0e7ff' : '#f8fafc'"
              :stroke="simResult.category === 'private' ? '#4f46e5' : '#cbd5e1'"
              :stroke-width="simResult.category === 'private' ? 2.5 : 1"
            />
            <text x="147" y="84" text-anchor="middle" class="fill-slate-900 dark:fill-stone-100 font-bold" font-size="13">
              私有財
            </text>
            <text x="147" y="102" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400" font-size="11">
              Private Goods
            </text>
            <text x="147" y="122" text-anchor="middle" class="fill-indigo-700 dark:fill-indigo-300" font-size="10">
              市場運作有效率
            </text>

            <!-- Quadrant 2: Club (Top-Right) -->
            <rect
              x="226"
              y="48"
              width="142"
              height="90"
              rx="10"
              :fill="simResult.category === 'club' ? '#fef3c7' : '#f8fafc'"
              :stroke="simResult.category === 'club' ? '#d97706' : '#cbd5e1'"
              :stroke-width="simResult.category === 'club' ? 2.5 : 1"
            />
            <text x="297" y="84" text-anchor="middle" class="fill-slate-900 dark:fill-stone-100 font-bold" font-size="13">
              俱樂部財
            </text>
            <text x="297" y="102" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400" font-size="11">
              Club Goods
            </text>
            <text x="297" y="122" text-anchor="middle" class="fill-amber-700 dark:fill-amber-300" font-size="10">
              可收費 · 自然獨占
            </text>

            <!-- Quadrant 3: Common (Bottom-Left) -->
            <rect
              x="76"
              y="146"
              width="142"
              height="90"
              rx="10"
              :fill="simResult.category === 'common' ? '#ffe4e6' : '#f8fafc'"
              :stroke="simResult.category === 'common' ? '#e11d48' : '#cbd5e1'"
              :stroke-width="simResult.category === 'common' ? 2.5 : 1"
            />
            <text x="147" y="182" text-anchor="middle" class="fill-slate-900 dark:fill-stone-100 font-bold" font-size="13">
              共有資源
            </text>
            <text x="147" y="200" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400" font-size="11">
              Common Resources
            </text>
            <text x="147" y="220" text-anchor="middle" class="fill-rose-700 dark:fill-rose-300" font-size="10">
              負向外部性 → 過度使用
            </text>

            <!-- Quadrant 4: Public (Bottom-Right) -->
            <rect
              x="226"
              y="146"
              width="142"
              height="90"
              rx="10"
              :fill="simResult.category === 'public' ? '#d1fae5' : '#f8fafc'"
              :stroke="simResult.category === 'public' ? '#059669' : '#cbd5e1'"
              :stroke-width="simResult.category === 'public' ? 2.5 : 1"
            />
            <text x="297" y="182" text-anchor="middle" class="fill-slate-900 dark:fill-stone-100 font-bold" font-size="13">
              公共財
            </text>
            <text x="297" y="200" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400" font-size="11">
              Public Goods
            </text>
            <text x="297" y="220" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300" font-size="10">
              正向外部性 → 供給不足
            </text>

            <!-- Active Marker Dot -->
            <circle
              :cx="simRival ? 147 : 297"
              :cy="simExcludable ? 64 : 162"
              r="6"
              fill="var(--econ-svg-text)"
            />
          </svg>
        </div>
      </div>
    </div>
  </section>
</template>
