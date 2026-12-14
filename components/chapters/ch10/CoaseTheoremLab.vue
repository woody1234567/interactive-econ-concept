<script setup lang="ts">
import { computeCoaseOutcome, type InitialRightHolder } from '~/utils/ch10Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const dickBenefit = ref(500)
const janeCost = ref(800)
const transactionCost = ref(0)
const initialRight = ref<InitialRightHolder>('dick')

const coase = computed(() =>
  computeCoaseOutcome({
    dickBenefit: dickBenefit.value,
    janeCost: janeCost.value,
    transactionCost: transactionCost.value,
    initialRight: initialRight.value
  })
)

function applyPreset(preset: 'jane-pays' | 'dick-keeps' | 'right-reversed' | 'high-tc') {
  if (preset === 'jane-pays') {
    dickBenefit.value = 500
    janeCost.value = 800
    transactionCost.value = 0
    initialRight.value = 'dick'
  } else if (preset === 'dick-keeps') {
    dickBenefit.value = 1000
    janeCost.value = 800
    transactionCost.value = 0
    initialRight.value = 'dick'
  } else if (preset === 'right-reversed') {
    dickBenefit.value = 1000
    janeCost.value = 800
    transactionCost.value = 0
    initialRight.value = 'jane'
  } else {
    dickBenefit.value = 500
    janeCost.value = 800
    transactionCost.value = 350
    initialRight.value = 'dick'
  }
  emit('complete')
}

function resetCoase() {
  applyPreset('jane-pays')
}

const maxScale = 1500
const toPct = (v: number) => `${Math.max(0, Math.min(100, (v / maxScale) * 100))}%`

const privateSolutions = [
  {
    icon: 'i-lucide-heart-handshake',
    title: '道德規範與社會制裁',
    desc: '大多數人不亂丟垃圾，並非因為罰單抓很嚴，而是出於「己所不欲，勿施於人」的黃金律——這本質上就是要求我們自發內部化外部性。'
  },
  {
    icon: 'i-lucide-gift',
    title: '慈善捐款與非營利組織',
    desc: '環保團體（如塞拉俱樂部）與校友捐款給大學，皆是以私人資金支持具正向外部性的活動；政府也透過捐款抵稅來鼓勵這類私人解方。'
  },
  {
    icon: 'i-lucide-git-merge',
    title: '企業垂直／水平整合（合併）',
    desc: '相鄰的蘋果園與養蜂場互相提供正向外部性（授粉與花蜜）。若兩者合併為同一家公司，單一業主就會自動選擇社會最適的果樹與蜂箱數量。'
  },
  {
    icon: 'i-lucide-file-signature',
    title: '私人契約（Contracts）',
    desc: '即使不合併，果農與蜂農也能簽訂契約，約定種植果樹數量、養蜂規模與彼此的補償金額，讓雙方共同受惠。'
  }
]

const failureReasons = [
  {
    label: '1. 交易成本過高（Transaction Costs）',
    icon: 'i-lucide-receipt',
    content: '雙方在達成並執行協議的過程中可能需要聘請律師、翻譯或公證人。只要交易成本超過談判能創造的淨利益（例如上方實驗中將交易成本調高至超過 $300），雙方就會乾脆放棄協商，讓無效率繼續存在。'
  },
  {
    label: '2. 談判僵局與漫天喊價（Bargaining Breakdown）',
    icon: 'i-lucide-swords',
    content: '即使有明確的雙贏區間（例如 $500 到 $800 之間），Dick 可能堅持要價 $750、Jane 卻只願出 $550，雙方都想多搶一點剩餘而僵持不下，就像歷史上的勞資罷工與戰爭一樣導致談判破局。'
  },
  {
    label: '3. 利害關係人過多（Large Number of Parties）',
    icon: 'i-lucide-users',
    content: '若一家工廠污染整座湖泊、影響數百名漁夫，要把數百人全部組織起來共同分攤出資與工廠談判幾乎不可能。此時就需要政府作為「集體行動機構」，代表全體受害者出手介入。'
  }
]
</script>

<template>
  <section
    id="sec-coase"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="success" variant="subtle" size="sm">私人解方 · 寇斯定理</UBadge>
          <UBadge :color="coase.isEfficient ? 'success' : 'error'" variant="soft" size="sm">
            {{ coase.isEfficient ? '達成社會效率' : '談判失敗（無效率）' }}
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          不用政府出手也行？私人解方與寇斯定理（Coase Theorem）
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetCoase"
      >
        重設預設值
      </UButton>
    </div>

    <div class="rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · Dick 的愛犬 Spot 與失眠鄰居 Jane
      </div>
      Dick 養了一隻叫 Spot 的狗，每天陪他散步帶來極大快樂；但 Spot 半夜愛叫，讓隔壁鄰居 Jane 徹夜難眠。
      經濟學家羅納德・寇斯（Ronald Coase）提出著名的<strong>寇斯定理（Coase Theorem）</strong>：
      只要私人雙方能夠<strong>無成本地進行協商</strong>，無論法律一開始把權利判給 Dick（有權養狗）還是判給 Jane（有權享安寧），市場都能靠私下交易自行解決外部性，達到最有效率的結果！
    </div>

    <!-- Preset Buttons -->
    <div class="flex flex-wrap gap-2">
      <UButton size="xs" variant="soft" color="primary" @click="applyPreset('jane-pays')">
        情境 1：Jane 付錢請 Dick 送走狗（$500 vs. $800）
      </UButton>
      <UButton size="xs" variant="soft" color="secondary" @click="applyPreset('dick-keeps')">
        情境 2：Dick 愛狗勝過噪音成本（$1,000 vs. $800）
      </UButton>
      <UButton size="xs" variant="soft" color="success" @click="applyPreset('right-reversed')">
        情境 3：權利反轉給 Jane（檢驗效率不變）
      </UButton>
      <UButton size="xs" variant="soft" color="error" @click="applyPreset('high-tc')">
        情境 4：高額律師／翻譯費（交易成本破局）
      </UButton>
    </div>

    <!-- Interactive Bargaining Workbench -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4 min-w-0">
        <div class="space-y-2">
          <div class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">初始法律權利歸屬（Initial Property Rights）</div>
          <div class="flex flex-wrap gap-2">
            <UButton
              size="xs"
              :color="initialRight === 'dick' ? 'primary' : 'neutral'"
              :variant="initialRight === 'dick' ? 'solid' : 'outline'"
              icon="i-lucide-dog"
              @click="initialRight = 'dick'; emit('complete')"
            >
              Dick 有權養狗
            </UButton>
            <UButton
              size="xs"
              :color="initialRight === 'jane' ? 'primary' : 'neutral'"
              :variant="initialRight === 'jane' ? 'solid' : 'outline'"
              icon="i-lucide-volume-x"
              @click="initialRight = 'jane'; emit('complete')"
            >
              Jane 有權要求安寧
            </UButton>
          </div>
        </div>

        <div class="space-y-1.5">
          <div class="flex items-center justify-between text-xs sm:text-sm">
            <span class="font-semibold text-indigo-800 dark:text-indigo-300">Dick 養狗的利益</span>
            <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">${{ dickBenefit }}</span>
          </div>
          <USlider
            v-model="dickBenefit"
            :min="100"
            :max="1400"
            :step="50"
            color="primary"
            @update:model-value="emit('complete')"
          />
        </div>

        <div class="space-y-1.5">
          <div class="flex items-center justify-between text-xs sm:text-sm">
            <span class="font-semibold text-rose-800 dark:text-rose-300">Jane 承受狗叫的成本</span>
            <span class="font-mono font-bold text-rose-700 dark:text-rose-300">${{ janeCost }}</span>
          </div>
          <USlider
            v-model="janeCost"
            :min="100"
            :max="1400"
            :step="50"
            color="error"
            @update:model-value="emit('complete')"
          />
        </div>

        <div class="space-y-1.5 pt-2 border-t border-stone-200 dark:border-stone-800">
          <div class="flex items-center justify-between text-xs sm:text-sm">
            <span class="font-semibold text-amber-800 dark:text-amber-300">交易成本（律師／翻譯／協調費）</span>
            <span class="font-mono font-bold text-amber-700 dark:text-amber-300">${{ transactionCost }}</span>
          </div>
          <USlider
            v-model="transactionCost"
            :min="0"
            :max="600"
            :step="25"
            color="secondary"
            @update:model-value="emit('complete')"
          />
        </div>
      </div>

      <!-- Right Bargaining Result Visualization -->
      <div class="lg:col-span-7 space-y-4 min-w-0">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
            <div class="text-xs text-slate-500 dark:text-stone-400">社會最適結果（效率標準）</div>
            <div class="text-base font-bold text-slate-900 dark:text-stone-100 mt-0.5">
              {{
                coase.efficientOutcome === 'keep'
                  ? 'Dick 繼續養 Spot（利益 > 成本）'
                  : coase.efficientOutcome === 'remove'
                    ? '送走 Spot（噪音成本 > 養狗利益）'
                    : '留或不留皆可（利益 = 成本）'
              }}
            </div>
          </div>
          <div
            class="rounded-xl border p-3.5"
            :class="coase.isEfficient ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30' : 'border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30'"
          >
            <div class="text-xs" :class="coase.isEfficient ? 'text-emerald-800 dark:text-emerald-300' : 'text-rose-800 dark:text-rose-300'">
              實際談判結果
            </div>
            <div
              class="text-base font-bold mt-0.5"
              :class="coase.isEfficient ? 'text-emerald-900 dark:text-emerald-200' : 'text-rose-900 dark:text-rose-200'"
            >
              {{ coase.actualOutcome === 'keep' ? 'Dick 留下 Spot' : 'Spot 被送走' }}
              <span class="text-xs font-medium">
                （{{ coase.isEfficient ? '符合效率' : '陷入無效率' }}）
              </span>
            </div>
          </div>
        </div>

        <!-- Visual Bargaining Range Number Line -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span class="font-bold text-slate-800 dark:text-stone-200">可成交談判區間數線（$0 – $1,500）</span>
            <span v-if="coase.minPrice !== null && coase.maxPrice !== null" class="font-mono font-bold text-emerald-700 dark:text-emerald-300">
              雙贏價格帶：${{ coase.minPrice }} ～ ${{ coase.maxPrice }}
            </span>
            <span v-else class="text-slate-500 dark:text-stone-400">
              {{ coase.bargainNeeded ? '交易成本過高，無雙贏成交區間' : '初始狀態已有效率，無需付費交易' }}
            </span>
          </div>

          <div class="relative h-12 pt-4">
            <div class="h-2 w-full rounded-full bg-stone-200 dark:bg-stone-700 relative">
              <!-- Bargaining Window Highlight -->
              <div
                v-if="coase.minPrice !== null && coase.maxPrice !== null"
                class="absolute top-0 h-2 rounded-full bg-emerald-500"
                :style="{
                  left: toPct(coase.minPrice),
                  width: `${((coase.maxPrice - coase.minPrice) / maxScale) * 100}%`
                }"
              />
              <!-- Dick marker -->
              <div
                class="absolute -top-1.5 -translate-x-1/2 flex flex-col items-center"
                :style="{ left: toPct(dickBenefit) }"
              >
                <div class="w-4 h-4 rounded-full bg-indigo-600 border-2 border-white dark:border-stone-900 shadow" />
                <span class="text-[11px] font-mono font-semibold text-indigo-700 dark:text-indigo-300 mt-0.5 whitespace-nowrap">
                  Dick ${{ dickBenefit }}
                </span>
              </div>
              <!-- Jane marker -->
              <div
                class="absolute -top-1.5 -translate-x-1/2 flex flex-col items-center"
                :style="{ left: toPct(janeCost) }"
              >
                <div class="w-4 h-4 rounded-full bg-rose-600 border-2 border-white dark:border-stone-900 shadow" />
                <span class="text-[11px] font-mono font-semibold text-rose-700 dark:text-rose-300 mt-5 whitespace-nowrap">
                  Jane ${{ janeCost }}
                </span>
              </div>
            </div>
          </div>
          <div class="h-4" />
        </div>

        <UAlert
          :color="!coase.isEfficient ? 'error' : coase.bargainNeeded ? 'success' : 'info'"
          variant="soft"
          :icon="!coase.isEfficient ? 'i-lucide-alert-triangle' : 'i-lucide-handshake'"
          :title="
            !coase.isEfficient
              ? `交易成本 ($${transactionCost}) 吞噬了潛在合作利得 ($${coase.grossGain})！`
              : coase.payer === 'jane'
                ? `協議成立：Jane 付給 Dick $${coase.suggestedPrice}（介於 $${coase.minPrice}–$${coase.maxPrice}）換取送走 Spot`
                : coase.payer === 'dick'
                  ? `協議成立：Dick 付給 Jane $${coase.suggestedPrice}（介於 $${coase.minPrice}–$${coase.maxPrice}）換取繼續養 Spot`
                  : '無需付費協議：初始權利歸屬已直接對應社會最適結果'
          "
          :description="
            !coase.isEfficient
              ? '因為談判與簽約成本高於合作能創造的總利益，雙方選擇放棄協商，外部性無法靠私人市場解決。'
              : '試著切換上方的「初始法律權利歸屬」按鈕：你會發現無論權利給誰，最終 Spot 留或不留的結果完全一樣，但「誰付錢給誰」（所得分配）會反轉！'
          "
        />
      </div>
    </div>

    <!-- 4 Types of Private Solutions -->
    <div class="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-3">
      <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200">
        現實中的四大私人解決方案
      </h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          v-for="sol in privateSolutions"
          :key="sol.title"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3.5 space-y-1"
        >
          <div class="flex items-center gap-2 font-bold text-xs sm:text-sm text-slate-900 dark:text-stone-100">
            <UIcon :name="sol.icon" class="size-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{{ sol.title }}</span>
          </div>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">{{ sol.desc }}</p>
        </div>
      </div>
    </div>

    <!-- Why Private Solutions Fail -->
    <div class="pt-2 border-t border-stone-100 dark:border-stone-800/80 space-y-2">
      <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200 flex items-center gap-2">
        <UIcon name="i-lucide-shield-alert" class="size-4 text-rose-600 dark:text-rose-400" />
        為什麼私人協商不是每次都有效？
      </h3>
      <UAccordion :items="failureReasons" />
    </div>
  </section>
</template>
