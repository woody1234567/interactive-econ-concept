<script setup lang="ts">
import { MICRO_MACRO_CASES, formatCh23Usd } from '~/utils/ch23Economy'

const emit = defineEmits<{ (e: 'complete'): void }>()

const lawnService = ref(100)
const coffeeSpending = ref(60)
const housingRent = ref(240)

const totalFlow = computed(() => lawnService.value + coffeeSpending.value + housingRent.value)
const wagesShare = computed(() => Math.round(totalFlow.value * 0.6))
const rentShare = computed(() => Math.round(totalFlow.value * 0.2))
const profitShare = computed(() => totalFlow.value - wagesShare.value - rentShare.value)

const answers = ref<Record<string, 'micro' | 'macro'>>({})

const answeredCount = computed(() => Object.keys(answers.value).length)
const correctCount = computed(() =>
  MICRO_MACRO_CASES.filter((c) => answers.value[c.id] === c.category).length
)

function selectCategory(id: string, choice: 'micro' | 'macro') {
  answers.value = { ...answers.value, [id]: choice }
  emit('complete')
}

function handleSliderInteract() {
  emit('complete')
}

function resetDefaults() {
  lawnService.value = 100
  coffeeSpending.value = 60
  housingRent.value = 240
  answers.value = {}
}
</script>

<template>
  <section
    id="sec-income-expenditure"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">核心概念 · 總體經濟全景</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">循環流程模擬</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          為什麼整個經濟體的「總所得」永遠等於「總支出」？
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetDefaults"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 畢業求職與小琳的 100 美元
      </div>
      當你大學畢業開始找全職工作時，順利與否往往取決於當時的整體景氣：在經濟擴張期，企業增產、職缺充沛；在緊縮期，企業裁員、好工作一職難求。為了幫國家經濟「做健康檢查」，經濟學家最常看的就是<strong>國內生產毛額（Gross Domestic Product, GDP）</strong>。想像一個最單純的交易：小琳付了 <strong>$100</strong> 請阿德幫她修剪草坪。小琳多花了 $100（支出），阿德就多賺了 $100（所得）——每一筆交易都有買方與賣方，因此對整個經濟體而言，<strong>總支出必定等於總所得</strong>！
    </div>

    <!-- Interactive Circular Flow Simulator -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Controls -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-4">
          <div class="text-sm font-bold text-slate-800 dark:text-stone-200 flex items-center gap-2">
            <UIcon name="i-lucide-sliders-horizontal" class="text-indigo-600 dark:text-indigo-400" />
            調整家戶消費交易金額
          </div>

          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-medium text-slate-700 dark:text-stone-300">草坪修剪服務（小琳 → 阿德）</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh23Usd(lawnService) }}</span>
            </div>
            <USlider
              v-model="lawnService"
              :min="0"
              :max="300"
              :step="10"
              color="primary"
              @update:model-value="handleSliderInteract"
            />
          </div>

          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-medium text-slate-700 dark:text-stone-300">咖啡與日常餐飲消費</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh23Usd(coffeeSpending) }}</span>
            </div>
            <USlider
              v-model="coffeeSpending"
              :min="0"
              :max="300"
              :step="10"
              color="primary"
              @update:model-value="handleSliderInteract"
            />
          </div>

          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-medium text-slate-700 dark:text-stone-300">住房與其他商品勞務</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh23Usd(housingRent) }}</span>
            </div>
            <USlider
              v-model="housingRent"
              :min="0"
              :max="500"
              :step="20"
              color="primary"
              @update:model-value="handleSliderInteract"
            />
          </div>
        </div>

        <!-- Synchronized Accounting KPIs -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/60 dark:bg-indigo-950/40 p-3">
            <div class="text-xs font-medium text-indigo-700 dark:text-indigo-300">商品市場總支出 (= GDP)</div>
            <div class="mt-1 text-xl font-extrabold text-indigo-900 dark:text-indigo-200">{{ formatCh23Usd(totalFlow) }}</div>
            <div class="mt-0.5 text-xs text-indigo-700/80 dark:text-indigo-300/80">家戶支出 = 廠商收益</div>
          </div>
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35 p-3">
            <div class="text-xs font-medium text-emerald-700 dark:text-emerald-300">要素市場總所得 (= GDP)</div>
            <div class="mt-1 text-xl font-extrabold text-emerald-900 dark:text-emerald-200">{{ formatCh23Usd(totalFlow) }}</div>
            <div class="mt-0.5 text-xs text-emerald-700/80 dark:text-emerald-300/80">
              工資 {{ formatCh23Usd(wagesShare) }} + 租金 {{ formatCh23Usd(rentShare) }} + 利潤 {{ formatCh23Usd(profitShare) }}
            </div>
          </div>
        </div>

        <UAlert
          color="neutral"
          variant="subtle"
          icon="i-lucide-info"
          title="真實經濟更複雜，但恆等式依然成立"
          description="即使家戶會儲蓄與繳稅、政府與企業也會購買商品，只要有交易發生，買方花掉的每一塊錢仍會變成某位賣方的所得。"
        />
      </div>

      <!-- Circular Flow SVG -->
      <div class="lg:col-span-7 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="text-xs font-semibold text-slate-600 dark:text-stone-400 mb-2 flex flex-wrap items-center justify-between gap-2">
            <span>簡化經濟體循環流程圖（Circular-Flow Diagram）</span>
            <span class="inline-flex items-center gap-3">
              <span class="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> 貨幣流動
              </span>
              <span class="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                <span class="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> 財貨／要素流動
              </span>
            </span>
          </div>

          <svg
            viewBox="0 0 480 300"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="循環流程圖顯示總支出與總所得恆等於 GDP"
          >
            <defs>
              <marker id="ch23-arrow-green" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <path d="M0,1 L7,4 L0,7 Z" fill="#059669" />
              </marker>
              <marker id="ch23-arrow-amber" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <path d="M0,1 L7,4 L0,7 Z" fill="#d97706" />
              </marker>
            </defs>

            <!-- Outer green money flow paths (Clockwise: Households -> Top Goods Market -> Firms -> Bottom Factor Market -> Households) -->
            <!-- Households (right) to Top Market -->
            <path
              d="M 395 118 C 395 45, 360 32, 315 32"
              fill="none"
              stroke="#059669"
              stroke-width="3"
              marker-end="url(#ch23-arrow-green)"
            />
            <!-- Top Market to Firms (left) -->
            <path
              d="M 165 32 C 120 32, 85 45, 85 112"
              fill="none"
              stroke="#059669"
              stroke-width="3"
              marker-end="url(#ch23-arrow-green)"
            />
            <!-- Firms (left) to Bottom Market -->
            <path
              d="M 85 182 C 85 255, 120 268, 165 268"
              fill="none"
              stroke="#059669"
              stroke-width="3"
              marker-end="url(#ch23-arrow-green)"
            />
            <!-- Bottom Market to Households (right) -->
            <path
              d="M 315 268 C 360 268, 395 255, 395 188"
              fill="none"
              stroke="#059669"
              stroke-width="3"
              marker-end="url(#ch23-arrow-green)"
            />

            <!-- Inner amber real flow paths (Counter-clockwise) -->
            <path
              d="M 110 118 C 110 74, 138 66, 165 66"
              fill="none"
              stroke="#d97706"
              stroke-width="2.2"
              stroke-dasharray="5 3"
              marker-end="url(#ch23-arrow-amber)"
            />
            <path
              d="M 315 66 C 342 66, 370 74, 370 112"
              fill="none"
              stroke="#d97706"
              stroke-width="2.2"
              stroke-dasharray="5 3"
              marker-end="url(#ch23-arrow-amber)"
            />
            <path
              d="M 370 182 C 370 226, 342 234, 315 234"
              fill="none"
              stroke="#d97706"
              stroke-width="2.2"
              stroke-dasharray="5 3"
              marker-end="url(#ch23-arrow-amber)"
            />
            <path
              d="M 165 234 C 138 234, 110 226, 110 188"
              fill="none"
              stroke="#d97706"
              stroke-width="2.2"
              stroke-dasharray="5 3"
              marker-end="url(#ch23-arrow-amber)"
            />

            <!-- Top Box: Goods & Services Market -->
            <rect x="170" y="18" width="140" height="58" rx="12" fill="var(--econ-svg-area-indigo)" stroke="#6366f1" stroke-width="2" />
            <text x="240" y="42" text-anchor="middle" class="fill-indigo-900 dark:fill-indigo-200 font-bold" style="font-size: 12px;">商品與勞務市場</text>
            <text x="240" y="60" text-anchor="middle" class="fill-indigo-700 dark:fill-indigo-300" style="font-size: 11px;">Goods &amp; Services</text>

            <!-- Bottom Box: Factor Market -->
            <rect x="170" y="224" width="140" height="58" rx="12" fill="var(--econ-svg-area-emerald)" stroke="#10b981" stroke-width="2" />
            <text x="240" y="248" text-anchor="middle" class="fill-emerald-900 dark:fill-emerald-200 font-bold" style="font-size: 12px;">生產要素市場</text>
            <text x="240" y="266" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300" style="font-size: 11px;">Factors of Production</text>

            <!-- Left Box: Firms -->
            <rect x="25" y="120" width="115" height="60" rx="12" fill="var(--econ-svg-area-amber)" stroke="#f59e0b" stroke-width="2" />
            <text x="82.5" y="146" text-anchor="middle" class="fill-amber-900 dark:fill-amber-200 font-bold" style="font-size: 13px;">廠商 Firms</text>
            <text x="82.5" y="164" text-anchor="middle" class="fill-amber-700 dark:fill-amber-300" style="font-size: 11px;">生產並雇用要素</text>

            <!-- Right Box: Households -->
            <rect x="340" y="120" width="115" height="60" rx="12" fill="var(--econ-svg-surface-alt)" stroke="var(--econ-svg-muted-slate)" stroke-width="2" />
            <text x="397.5" y="146" text-anchor="middle" class="fill-slate-900 dark:fill-stone-100 font-bold" style="font-size: 13px;">家戶 Households</text>
            <text x="397.5" y="164" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300" style="font-size: 11px;">消費並提供要素</text>

            <!-- Center Equation Badge -->
            <rect x="165" y="122" width="150" height="56" rx="10" fill="var(--econ-svg-surface)" stroke="var(--econ-svg-grid-slate)" stroke-width="1.5" />
            <text x="240" y="144" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 font-semibold" style="font-size: 11px;">GDP 同步衡量</text>
            <text x="240" y="164" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 font-extrabold" style="font-size: 13px;">
              支出 = 所得 = {{ formatCh23Usd(totalFlow) }}
            </text>

            <!-- Flow labels -->
            <text x="398" y="26" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 font-bold" style="font-size: 11px;">
              總支出 {{ formatCh23Usd(totalFlow) }}
            </text>
            <text x="82" y="26" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 font-bold" style="font-size: 11px;">
              廠商收益 {{ formatCh23Usd(totalFlow) }}
            </text>
            <text x="76" y="292" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 font-bold" style="font-size: 11px;">
              工資/租金/利潤 {{ formatCh23Usd(totalFlow) }}
            </text>
            <text x="404" y="292" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 font-bold" style="font-size: 11px;">
              家戶總所得 {{ formatCh23Usd(totalFlow) }}
            </text>
          </svg>
        </div>
      </div>
    </div>

    <!-- Micro vs Macro Quick Classifier -->
    <div class="mt-6 border-t border-stone-200 dark:border-stone-800 pt-5">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <div>
          <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
            互動小測驗：個體經濟學（Micro）vs. 總體經濟學（Macro）
          </h3>
          <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400">
            點擊判斷下列六則經濟新聞分別屬於個體視角（單一家戶／廠商／市場）或總體視角（整體經濟現象）。
          </p>
        </div>
        <UBadge :color="correctCount === MICRO_MACRO_CASES.length ? 'success' : 'primary'" variant="subtle">
          已作答 {{ answeredCount }}/{{ MICRO_MACRO_CASES.length }} · 答對 {{ correctCount }} 題
        </UBadge>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div
          v-for="item in MICRO_MACRO_CASES"
          :key="item.id"
          class="rounded-xl border p-3.5 transition-colors flex flex-col justify-between gap-3"
          :class="
            !answers[item.id]
              ? 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40'
              : answers[item.id] === item.category
                ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/30'
                : 'border-rose-300 dark:border-rose-700 bg-rose-50/40 dark:bg-rose-950/30'
          "
        >
          <p class="text-xs sm:text-sm font-medium text-slate-800 dark:text-stone-200 leading-relaxed">
            {{ item.statement }}
          </p>
          <div class="space-y-2">
            <div class="flex flex-wrap gap-2">
              <UButton
                size="xs"
                :color="answers[item.id] === 'micro' ? (item.category === 'micro' ? 'success' : 'error') : 'neutral'"
                :variant="answers[item.id] === 'micro' ? 'solid' : 'outline'"
                @click="selectCategory(item.id, 'micro')"
              >
                個體經濟學
              </UButton>
              <UButton
                size="xs"
                :color="answers[item.id] === 'macro' ? (item.category === 'macro' ? 'success' : 'error') : 'neutral'"
                :variant="answers[item.id] === 'macro' ? 'solid' : 'outline'"
                @click="selectCategory(item.id, 'macro')"
              >
                總體經濟學
              </UButton>
            </div>
            <p
              v-if="answers[item.id]"
              class="text-xs leading-relaxed"
              :class="answers[item.id] === item.category ? 'text-emerald-800 dark:text-emerald-300' : 'text-rose-800 dark:text-rose-300'"
            >
              <strong v-if="answers[item.id] === item.category">答對了！</strong>
              <strong v-else>再想一下：</strong>
              {{ item.explanation }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
