<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  DEFAULT_LEMONS_PARAMS,
  DEFAULT_SCREENING_PARAMS,
  HEALTH_INSURANCE_TIERS,
  evaluateHealthInsurancePool,
  evaluateInsuranceScreening,
  evaluateLemonsMarket
} from '~/utils/ch22Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Part A: Lemons Market vs Health Insurance Spiral
const marketMode = ref('lemons')
const marketModeItems = [
  { label: '二手車檸檬市場', value: 'lemons', icon: 'i-lucide-car' },
  { label: '健保逆向選擇螺旋', value: 'health', icon: 'i-lucide-heart-pulse' }
]

const peachSharePct = ref(Math.round(DEFAULT_LEMONS_PARAMS.peachShare * 100))
const lemonsResult = computed(() =>
  evaluateLemonsMarket({
    ...DEFAULT_LEMONS_PARAMS,
    peachShare: peachSharePct.value / 100
  })
)

const healthPremium = ref(4500)
const healthResult = computed(() => evaluateHealthInsurancePool(healthPremium.value))

// Part B: Signaling vs Screening
const responseTab = ref('signaling')
const responseItems = [
  { label: '訊號傳遞（知情方主動）', value: 'signaling', icon: 'i-lucide-gift' },
  { label: '篩選機制（不知情方設計）', value: 'screening', icon: 'i-lucide-filter' }
]

const deductibleAmount = ref(DEFAULT_SCREENING_PARAMS.deductibleAmount)
const fullCoveragePremium = ref(DEFAULT_SCREENING_PARAMS.fullCoveragePremium)
const deductiblePremium = ref(DEFAULT_SCREENING_PARAMS.deductiblePremium)

const screeningResult = computed(() =>
  evaluateInsuranceScreening({
    ...DEFAULT_SCREENING_PARAMS,
    fullCoveragePremium: fullCoveragePremium.value,
    deductiblePremium: deductiblePremium.value,
    deductibleAmount: deductibleAmount.value
  })
)

watch([peachSharePct, healthPremium, deductibleAmount, fullCoveragePremium, deductiblePremium], () => {
  emit('complete')
})

const resetDefaults = () => {
  peachSharePct.value = Math.round(DEFAULT_LEMONS_PARAMS.peachShare * 100)
  healthPremium.value = 4500
  deductibleAmount.value = DEFAULT_SCREENING_PARAMS.deductibleAmount
  fullCoveragePremium.value = DEFAULT_SCREENING_PARAMS.fullCoveragePremium
  deductiblePremium.value = DEFAULT_SCREENING_PARAMS.deductiblePremium
}

// SVG coordinates for Lemons Market price meter ($0 - $13,000)
const priceToX = (p: number) => 40 + (Math.max(0, Math.min(13000, p)) / 13000) * 340

// SVG coordinates for Screening cost bars ($0 - $1,800)
const screenCostToW = (c: number) => Math.max(10, Math.min(230, (c / 1800) * 230))
</script>

<template>
  <section
    id="sec-adverse-selection"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 lg:p-8 space-y-6"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">不對稱資訊 · 隱藏特徵</UBadge>
          <UBadge color="secondary" variant="soft" size="sm">市場失靈與對策</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          2. 逆向選擇、檸檬市場與訊號／篩選機制
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-stone-400 mt-0.5">
          Adverse Selection, the Lemons Problem, Signaling &amp; Screening
        </p>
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
    <div
      class="rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300"
    >
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 為什麼新車才開幾週就暴跌數千美元？
      </div>
      想像你走進二手車市場，賣家心裡最清楚車子有沒有暗病，但買家卻看不出來——這就是<strong>隱藏特徵（Hidden Characteristic）</strong>。因為擁有「爛車（俗稱檸檬車，Lemon）」的車主最想趕快脫手，買家自然會擔心買到雷車而壓低出價；結果價格一壓低，擁有好車（蜜桃車，Peach）的車主乾脆不賣了，市場上留下的車越來越差！這種「市場上未被觀察到的品質組合越來越糟」的現象，就叫做<strong>逆向選擇（Adverse Selection）</strong>。
    </div>

    <!-- Part A: Adverse Selection Labs -->
    <UTabs v-model="marketMode" :items="marketModeItems" color="primary" variant="pill">
      <template #content="{ item }">
        <!-- Mode 1: Used Car Lemons Market -->
        <div v-if="item.value === 'lemons'" class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
          <div class="lg:col-span-5 space-y-4 min-w-0">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
              <div class="space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span class="font-medium text-slate-700 dark:text-stone-300">市場上「好車（蜜桃）」比例</span>
                  <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ peachSharePct }}%</span>
                </div>
                <USlider v-model="peachSharePct" :min="0" :max="100" :step="5" color="primary" />
                <div class="flex flex-wrap justify-between text-[11px] text-slate-500 dark:text-stone-400">
                  <span>全都是檸檬車 (0%)</span>
                  <span>臨界門檻 {{ Math.round(lemonsResult.criticalPeachShare * 100) }}%</span>
                  <span>全都是好車 (100%)</span>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2.5 text-xs">
                <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
                  <div class="font-semibold text-emerald-700 dark:text-emerald-300">好車（蜜桃）</div>
                  <div class="text-slate-600 dark:text-stone-400 mt-1">賣家底價：${{ DEFAULT_LEMONS_PARAMS.peachSellerMin.toLocaleString() }}</div>
                  <div class="text-slate-600 dark:text-stone-400">買家估價：${{ DEFAULT_LEMONS_PARAMS.peachBuyerMax.toLocaleString() }}</div>
                </div>
                <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
                  <div class="font-semibold text-amber-700 dark:text-amber-300">爛車（檸檬）</div>
                  <div class="text-slate-600 dark:text-stone-400 mt-1">賣家底價：${{ DEFAULT_LEMONS_PARAMS.lemonSellerMin.toLocaleString() }}</div>
                  <div class="text-slate-600 dark:text-stone-400">買家估價：${{ DEFAULT_LEMONS_PARAMS.lemonBuyerMax.toLocaleString() }}</div>
                </div>
              </div>
            </div>

            <UAlert
              :color="lemonsResult.peachesStayInMarket ? 'success' : 'error'"
              variant="soft"
              :icon="lemonsResult.peachesStayInMarket ? 'i-lucide-check-circle-2' : 'i-lucide-alert-octagon'"
              :title="
                lemonsResult.peachesStayInMarket
                  ? '混合市場存活：好車與壞車都會成交'
                  : '逆向選擇崩潰：好車全數退出，只剩檸檬車！'
              "
              :description="
                lemonsResult.peachesStayInMarket
                  ? `買家期望出價 $${lemonsResult.expectedBuyerValue.toLocaleString()} 高於好車賣家底價 $10,000，好車主願意留在市場交易。`
                  : `買家期望出價僅 $${lemonsResult.expectedBuyerValue.toLocaleString()}，低於好車賣家底價 $10,000！好車主拒絕虧本出售而退出，市場萎縮至只剩 $4,000–$5,000 的檸檬車。`
              "
            />
          </div>

          <div class="lg:col-span-7 min-w-0">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">
                  價格軸線：買家期望出價 vs. 好車賣家底價
                </span>
                <span class="text-xs font-mono font-bold text-indigo-700 dark:text-indigo-300">
                  買家願付 = ${{ lemonsResult.expectedBuyerValue.toLocaleString() }}
                </span>
              </div>

              <svg
                viewBox="0 0 420 175"
                class="w-full h-auto max-w-full select-none"
                role="img"
                aria-label="二手車檸檬市場買家期望出價與賣家底價比較圖"
              >
                <!-- Axis line -->
                <line x1="40" y1="100" x2="380" y2="100" stroke="var(--econ-svg-muted)" stroke-width="2" />

                <!-- Lemons zone ($4,000 - $5,000) -->
                <rect
                  :x="priceToX(4000)"
                  y="88"
                  :width="priceToX(5000) - priceToX(4000)"
                  height="24"
                  rx="4"
                  fill="var(--econ-svg-area-amber)"
                  stroke="#f59e0b"
                  stroke-width="1.5"
                />
                <text :x="priceToX(4500)" y="132" text-anchor="middle" class="fill-amber-700 dark:fill-amber-300 text-[11px] font-semibold">
                  檸檬車區間
                </text>
                <text :x="priceToX(4500)" y="147" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[10px]">
                  $4k–$5k
                </text>

                <!-- Peaches zone ($10,000 - $12,000) -->
                <rect
                  :x="priceToX(10000)"
                  y="88"
                  :width="priceToX(12000) - priceToX(10000)"
                  height="24"
                  rx="4"
                  :fill="lemonsResult.peachesStayInMarket ? '#d1fae5' : '#f1f5f9'"
                  :stroke="lemonsResult.peachesStayInMarket ? '#10b981' : '#94a3b8'"
                  stroke-width="1.5"
                />
                <text
                  :x="priceToX(11000)"
                  y="132"
                  text-anchor="middle"
                  :class="lemonsResult.peachesStayInMarket ? 'fill-emerald-700 dark:fill-emerald-300' : 'fill-slate-400 dark:fill-stone-500'"
                  class="text-[11px] font-semibold"
                >
                  {{ lemonsResult.peachesStayInMarket ? '好車交易區間' : '好車已退出' }}
                </text>
                <text :x="priceToX(11000)" y="147" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[10px]">
                  $10k–$12k
                </text>

                <!-- Peach Seller Min vertical threshold -->
                <line
                  :x1="priceToX(10000)"
                  y1="40"
                  :x2="priceToX(10000)"
                  y2="115"
                  stroke="#e11d48"
                  stroke-width="1.5"
                  stroke-dasharray="4 3"
                />
                <text :x="priceToX(10000)" y="32" text-anchor="middle" class="fill-rose-700 dark:fill-rose-300 text-[11px] font-bold">
                  好車底價 $10k
                </text>

                <!-- Expected buyer value marker -->
                <line
                  :x1="priceToX(lemonsResult.expectedBuyerValue)"
                  y1="56"
                  :x2="priceToX(lemonsResult.expectedBuyerValue)"
                  y2="100"
                  :stroke="lemonsResult.peachesStayInMarket ? '#4f46e5' : '#e11d48'"
                  stroke-width="2.5"
                />
                <circle
                  :cx="priceToX(lemonsResult.expectedBuyerValue)"
                  cy="100"
                  r="6"
                  :fill="lemonsResult.peachesStayInMarket ? '#4f46e5' : '#e11d48'"
                />
                <text
                  :x="priceToX(lemonsResult.expectedBuyerValue)"
                  y="50"
                  text-anchor="middle"
                  :class="lemonsResult.peachesStayInMarket ? 'fill-indigo-700 dark:fill-indigo-300' : 'fill-rose-700 dark:fill-rose-300'"
                  class="text-[12px] font-bold"
                >
                  買家願付 ${{ (lemonsResult.expectedBuyerValue / 1000).toFixed(1) }}k
                </text>
              </svg>

              <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
                <strong>延伸思考：</strong>同樣的邏輯也出現在<strong>勞動市場</strong>（企業降薪時，能力最好的員工最容易離職跳槽，導致留下來的員工平均素質下降，因此企業寧願維持高於均衡的工資）。
              </p>
            </div>
          </div>
        </div>

        <!-- Mode 2: Health Insurance Spiral -->
        <div v-else class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
          <div class="lg:col-span-5 space-y-4 min-w-0">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
              <div class="space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span class="font-medium text-slate-700 dark:text-stone-300">保險公司設定的年度保費</span>
                  <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">${{ healthPremium.toLocaleString() }}</span>
                </div>
                <USlider v-model="healthPremium" :min="2000" :max="12000" :step="250" color="primary" />
              </div>

              <div class="w-full overflow-x-auto">
                <table class="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr class="border-b border-stone-200 dark:border-stone-800 text-slate-500 dark:text-stone-400">
                      <th class="py-1.5 pr-2">族群（佔比）</th>
                      <th class="py-1.5 px-2">預期醫療費</th>
                      <th class="py-1.5 pl-2">狀態</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="tier in HEALTH_INSURANCE_TIERS"
                      :key="tier.label"
                      class="border-b border-stone-100 dark:border-stone-800/80"
                    >
                      <td class="py-1.5 pr-2 font-medium text-slate-800 dark:text-stone-200">
                        {{ tier.label }} ({{ Math.round(tier.share * 100) }}%)
                      </td>
                      <td class="py-1.5 px-2 font-mono text-slate-600 dark:text-stone-400">
                        ${{ tier.expectedCost.toLocaleString() }}
                      </td>
                      <td class="py-1.5 pl-2">
                        <UBadge
                          :color="tier.maxWtp >= healthPremium ? 'success' : 'neutral'"
                          variant="subtle"
                          size="xs"
                        >
                          {{ tier.maxWtp >= healthPremium ? '續保' : '退保' }}
                        </UBadge>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div class="lg:col-span-7 space-y-4 min-w-0">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                <div class="text-xs text-slate-500 dark:text-stone-400">投保人口覆蓋率</div>
                <div class="text-lg font-bold font-mono text-indigo-700 dark:text-indigo-300 mt-0.5">
                  {{ Math.round(healthResult.enrolledShare * 100) }}%
                </div>
              </div>
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                <div class="text-xs text-slate-500 dark:text-stone-400">投保池平均醫療成本</div>
                <div class="text-lg font-bold font-mono text-amber-700 dark:text-amber-300 mt-0.5">
                  ${{ healthResult.avgMedicalCost.toLocaleString() }}
                </div>
              </div>
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                <div class="text-xs text-slate-500 dark:text-stone-400">每張保單盈虧</div>
                <div
                  class="text-lg font-bold font-mono mt-0.5"
                  :class="healthResult.isSustainable ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'"
                >
                  {{ healthResult.profitPerEnrollee >= 0 ? '+' : '' }}${{ healthResult.profitPerEnrollee.toLocaleString() }}
                </div>
              </div>
            </div>

            <UAlert
              :color="healthResult.isSustainable ? 'success' : 'error'"
              variant="soft"
              :icon="healthResult.isSustainable ? 'i-lucide-shield-check' : 'i-lucide-trending-down'"
              :title="
                healthResult.enrolledShare === 0
                  ? '市場完全消失：沒有任何族群願意投保'
                  : healthResult.isSustainable
                    ? `保費可支撐成本，但覆蓋率僅剩 ${Math.round(healthResult.enrolledShare * 100)}%`
                    : '逆向選擇虧損！必須繼續漲價，卻會趕走更多健康人'
              "
              description="試著把保費從 $2,750 一路往上拉：當健康族群覺得太貴而退保，留下來的投保人平均生病機率暴增，迫使保費一路飆升到超過 $10,500，最後只有最高風險族群留在市場。這也是許多學者主張全民健保（強制納保）的重要經濟理由。"
            />
          </div>
        </div>
      </template>
    </UTabs>

    <!-- Part B: Private Market Solutions (Signaling vs Screening) -->
    <div class="pt-4 border-t border-stone-200 dark:border-stone-800 space-y-4">
      <div>
        <h3 class="text-base sm:text-lg font-bold text-slate-900 dark:text-stone-100">
          市場如何自救？訊號傳遞（Signaling）與篩選機制（Screening）
        </h3>
        <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 mt-1">
          資訊不對稱不一定需要政府介入：<strong>知情方</strong>可以主動發出昂貴訊號證明自己，<strong>不知情方</strong>也可以設計測驗或合約選單逼出真相。
        </p>
      </div>

      <UTabs v-model="responseTab" :items="responseItems" color="secondary" variant="pill">
        <template #content="{ item }">
          <!-- Signaling Tab -->
          <div v-if="item.value === 'signaling'" class="mt-4 space-y-4">
            <div class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
              <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
                生活之謎 · 為什麼生日送現金給伴侶容易被分手？
              </div>
              一位男友心想：「我不知道女友喜歡什麼，直接包現金讓她自己買最理性！」結果女友卻覺得他根本不在乎自己而憤怒分手。經濟學的解釋是：<strong>挑禮物是一種「愛的訊號（Signal）」</strong>！
              有效訊號必須符合兩大鐵律：<strong>① 必須付出成本</strong>（免費的話誰都能說「我愛你」），<strong>② 對高品質方而言成本更低（或效益更高）</strong>。真心相愛的人平時就留意對方喜好，挑禮物比較容易；不愛的人則覺得挑禮物很痛苦。相對地，父母直接轉帳生活費給大學生子女通常不會冒犯對方，因為父母的愛不需要透過挑禮物來證明！
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5 space-y-1.5">
                <div class="flex items-center gap-2 font-semibold text-sm text-slate-900 dark:text-stone-100">
                  <UIcon name="i-lucide-gift" class="text-rose-500 shrink-0" />
                  用心挑選禮物
                </div>
                <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
                  <strong>成本：</strong>花時間觀察與挑選。<br />
                  <strong>差異化：</strong>真心在乎對方的人挑禮物成本低，敷衍者成本高，因此禮物能可信傳遞愛意。
                </p>
              </div>
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5 space-y-1.5">
                <div class="flex items-center gap-2 font-semibold text-sm text-slate-900 dark:text-stone-100">
                  <UIcon name="i-lucide-graduation-cap" class="text-indigo-500 shrink-0" />
                  名校大學文憑
                </div>
                <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
                  <strong>成本：</strong>學費與多年讀書時間。<br />
                  <strong>差異化：</strong>高能力者取得學位的學習成本較低，因此即便課程未必直接對應工作，文憑仍是強力能力訊號。
                </p>
              </div>
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5 space-y-1.5">
                <div class="flex items-center gap-2 font-semibold text-sm text-slate-900 dark:text-stone-100">
                  <UIcon name="i-lucide-tv" class="text-amber-500 shrink-0" />
                  昂貴電視廣告
                </div>
                <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
                  <strong>成本：</strong>鉅額廣告投放費。<br />
                  <strong>差異化：</strong>好產品能賺回大量回頭客（效益更高），爛產品打廣告只會賠本，所以「電視熱播」本身就是品質訊號。
                </p>
              </div>
            </div>
          </div>

          <!-- Screening Tab -->
          <div v-else class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
            <div class="lg:col-span-5 space-y-4 min-w-0">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
                <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
                  車險公司分不清誰是<strong>安全駕駛（年事故率 5%）</strong>、誰是<strong>高風險駕駛（年事故率 25%）</strong>。試著調整自負額，設計出一組讓兩類駕駛「自動分流」的保單選單！
                </p>

                <div class="space-y-1.5">
                  <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                    <span class="font-medium text-slate-700 dark:text-stone-300">方案 B 自負額（出險自付上限）</span>
                    <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">${{ deductibleAmount.toLocaleString() }}</span>
                  </div>
                  <USlider v-model="deductibleAmount" :min="0" :max="2400" :step="100" color="primary" />
                  <div class="text-[11px] text-slate-500 dark:text-stone-400">
                    有效分流區間：${{ screeningResult.minSeparatingDeductible }} ＜ 自負額 ＜ ${{ screeningResult.maxSeparatingDeductible }}
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-2.5 text-xs">
                  <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
                    <div class="font-semibold text-slate-800 dark:text-stone-200">方案 A：全額理賠</div>
                    <div class="font-mono text-indigo-700 dark:text-indigo-300 font-bold mt-0.5">${{ fullCoveragePremium }}/年</div>
                    <div class="text-slate-500 dark:text-stone-400">自負額 $0</div>
                  </div>
                  <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
                    <div class="font-semibold text-slate-800 dark:text-stone-200">方案 B：自負額優惠</div>
                    <div class="font-mono text-amber-700 dark:text-amber-300 font-bold mt-0.5">${{ deductiblePremium }}/年</div>
                    <div class="text-slate-500 dark:text-stone-400">自負額 ${{ deductibleAmount }}</div>
                  </div>
                </div>
              </div>
            </div>

            <div class="lg:col-span-7 space-y-4 min-w-0">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">
                    兩類駕駛的年度預期總支出（保費 + 事故率 × 自負額）
                  </span>
                  <UBadge :color="screeningResult.isSeparating ? 'success' : 'warning'" variant="subtle" size="sm">
                    {{ screeningResult.isSeparating ? '篩選成功：兩類駕駛自動分流' : '篩選失敗：兩類人選同一方案' }}
                  </UBadge>
                </div>

                <svg
                  viewBox="0 0 420 175"
                  class="w-full h-auto max-w-full select-none"
                  role="img"
                  aria-label="車險自負額篩選機制預期支出比較圖"
                >
                  <!-- Safe Driver group -->
                  <text x="12" y="24" class="fill-emerald-800 dark:fill-emerald-300 text-[12px] font-bold">
                    安全駕駛（5% 事故率）→ 選擇：{{ screeningResult.safeChoice === 'deductible' ? '方案 B' : '方案 A' }}
                  </text>
                  <text x="12" y="47" class="fill-slate-600 dark:fill-stone-300 text-[11px]">方案 A</text>
                  <rect x="65" y="34" :width="screenCostToW(screeningResult.safeCostFull)" height="18" rx="4" fill="var(--econ-svg-muted-slate)" />
                  <text :x="72 + screenCostToW(screeningResult.safeCostFull)" y="47" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-mono">
                    ${{ screeningResult.safeCostFull }}
                  </text>

                  <text x="12" y="72" class="fill-slate-600 dark:fill-stone-300 text-[11px]">方案 B</text>
                  <rect
                    x="65"
                    y="59"
                    :width="screenCostToW(screeningResult.safeCostDeductible)"
                    height="18"
                    rx="4"
                    :fill="screeningResult.safeChoice === 'deductible' ? '#10b981' : '#cbd5e1'"
                  />
                  <text :x="72 + screenCostToW(screeningResult.safeCostDeductible)" y="72" class="fill-slate-800 dark:fill-stone-200 text-[11px] font-mono font-bold">
                    ${{ screeningResult.safeCostDeductible }}
                  </text>

                  <!-- Divider -->
                  <line x1="12" y1="92" x2="408" y2="92" stroke="var(--econ-svg-grid)" />

                  <!-- Risky Driver group -->
                  <text x="12" y="113" class="fill-rose-800 dark:fill-rose-300 text-[12px] font-bold">
                    高風險駕駛（25% 事故率）→ 選擇：{{ screeningResult.riskyChoice === 'full' ? '方案 A' : '方案 B' }}
                  </text>
                  <text x="12" y="136" class="fill-slate-600 dark:fill-stone-300 text-[11px]">方案 A</text>
                  <rect
                    x="65"
                    y="123"
                    :width="screenCostToW(screeningResult.riskyCostFull)"
                    height="18"
                    rx="4"
                    :fill="screeningResult.riskyChoice === 'full' ? '#4f46e5' : '#cbd5e1'"
                  />
                  <text :x="72 + screenCostToW(screeningResult.riskyCostFull)" y="136" class="fill-slate-800 dark:fill-stone-200 text-[11px] font-mono font-bold">
                    ${{ screeningResult.riskyCostFull }}
                  </text>

                  <text x="12" y="161" class="fill-slate-600 dark:fill-stone-300 text-[11px]">方案 B</text>
                  <rect x="65" y="148" :width="screenCostToW(screeningResult.riskyCostDeductible)" height="18" rx="4" fill="#f59e0b" />
                  <text :x="72 + screenCostToW(screeningResult.riskyCostDeductible)" y="161" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-mono">
                    ${{ screeningResult.riskyCostDeductible }}
                  </text>
                </svg>
              </div>

              <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
                <strong>直覺重點：</strong>高風險駕駛出險機率高，自負額對他們的負擔遠重於安全駕駛。只要自負額夠大（例如 $1,000），安全駕駛會主動挑選「低保費＋高自負額」，高風險駕駛則寧願付高保費買「零自負額」，不用逼問就自動揭露私人資訊！此外，買二手車前請技師驗車（若賣家拒絕就露餡）也是常見的篩選手段。
              </p>
            </div>
          </div>
        </template>
      </UTabs>
    </div>

    <!-- Public Policy Caveats -->
    <UAlert
      color="neutral"
      variant="soft"
      icon="i-lucide-scale"
      title="公共政策啟示：政府該直接接管資訊不對稱的市場嗎？"
      description="即使資訊不對稱會導致市場失靈，政策干預仍面臨三大限制：(1) 私人市場常能透過訊號與篩選自行緩解；(2) 政府通常也沒有比民間更多的私人資訊；(3) 政府本身也是不完美的制度——這正是接下來「政治經濟學」要探討的核心。"
    />
  </section>
</template>
