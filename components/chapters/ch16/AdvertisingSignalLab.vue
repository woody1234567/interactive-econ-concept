<script setup lang="ts">
import {
  AD_INTENSITY_CATEGORIES,
  DEFAULT_SIGNALING_PARAMS,
  EYEGLASSES_EXPERIMENT,
  calcEyeglassesSavingsPercent,
  calculateSignalingOutcome,
  ch16Round2 as round2
} from '~/utils/ch16Economy'

const emit = defineEmits<{ (e: 'complete'): void }>()

const adCostM = ref<number>(DEFAULT_SIGNALING_PARAMS.adCostM)
const goodRepeatBoxes = ref<number>(DEFAULT_SIGNALING_PARAMS.goodRepeatBoxes)
const pricePerBox = ref<number>(DEFAULT_SIGNALING_PARAMS.pricePerBox)

const debateTabs = [
  { label: '批判觀點：操弄偏好', value: 'critique' },
  { label: '辯護觀點：促進競爭', value: 'defense' }
]
const activeDebate = ref<string>('critique')

const eyeglassesSavings = calcEyeglassesSavingsPercent()

const signaling = computed(() =>
  calculateSignalingOutcome({
    adCostM: adCostM.value,
    pricePerBox: pricePerBox.value,
    marginalCost: 0,
    triersM: 1,
    goodRepeatBoxes: goodRepeatBoxes.value,
    badRepeatBoxes: 1
  })
)

function applyPreset(adCost: number, repeat: number, price = 3) {
  adCostM.value = adCost
  goodRepeatBoxes.value = repeat
  pricePerBox.value = price
  emit('complete')
}

function resetSignaling() {
  applyPreset(
    DEFAULT_SIGNALING_PARAMS.adCostM,
    DEFAULT_SIGNALING_PARAMS.goodRepeatBoxes,
    DEFAULT_SIGNALING_PARAMS.pricePerBox
  )
}

// Visual bar width helper (max scale $50M)
function barWidthPercent(val: number): number {
  return Math.min(100, Math.max(4, (Math.abs(val) / 48) * 100))
}
</script>

<template>
  <section
    id="sec-advertising-signal"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">互動實驗 · 廣告經濟學</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">品質訊號與自然實驗</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          廣告是浪費還是資訊？自然實驗與品質訊號（Advertising as a Signal）
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetSignaling"
      >
        重設訊號模型
      </UButton>
    </div>

    <!-- Self-Contained Background Story -->
    <div
      class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300"
    >
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 為什麼大明星微笑吃穀片的 30 秒廣告要花 1,000 萬美元？
      </div>
      現代人每天打開手機、電視或走在路上，幾乎躲不開鋪天蓋地的廣告。當一家廠商販售差異化商品、且售價高於邊際成本（<strong class="text-slate-900 dark:text-stone-100">P &gt; MC</strong>）時，每多拉來一位顧客都能增加利潤，因此廣告成了獨占性競爭市場的自然現象。但令人納悶的是：許多天價廣告根本沒交代成分、營養或價格，只找巨星微笑說「真好吃！」——廠商是不是在亂燒錢？消費者受這類廣告吸引，真的不理性嗎？
    </div>

    <!-- Top Row: Advertising Intensity + Debate & Eyeglasses Experiment -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <!-- Ad Intensity Chart -->
      <div class="lg:col-span-5 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3">
        <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
          哪些產業最愛砸錢打廣告？（廣告費佔營收比例）
        </h3>
        <div class="space-y-3">
          <div
            v-for="cat in AD_INTENSITY_CATEGORIES"
            :key="cat.id"
            class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 space-y-1.5"
          >
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-bold text-slate-800 dark:text-stone-200">{{ cat.labelZh }}</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">
                {{
                  cat.percentMin === cat.percentMax
                    ? `${cat.percentMin}%`
                    : `${cat.percentMin}%–${cat.percentMax}%`
                }}
              </span>
            </div>
            <div class="h-2 w-full rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
              <div
                class="h-full rounded-full bg-indigo-500"
                :style="{ width: `${Math.min(100, cat.displayBar * 5)}%` }"
              />
            </div>
            <div class="text-xs text-slate-500 dark:text-stone-400">代表：{{ cat.examples }}</div>
            <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">{{ cat.reason }}</p>
          </div>
        </div>
      </div>

      <!-- Debate Tabs + Eyeglasses Natural Experiment -->
      <div class="lg:col-span-7 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3">
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">經濟學界的廣告大論戰</h3>
          <UTabs
            v-model="activeDebate"
            :items="debateTabs"
            color="primary"
            variant="pill"
            size="sm"
            @update:model-value="emit('complete')"
          />

          <div
            v-if="activeDebate === 'critique'"
            class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-2 leading-relaxed"
          >
            <p>
              <strong class="text-rose-800 dark:text-rose-300">1. 心理操弄而非資訊</strong>：例如汽水廣告常拍一群年輕人在海灘開派對，暗示「喝了就能變受歡迎」，憑空創造原本不存在的慾望。
            </p>
            <p>
              <strong class="text-rose-800 dark:text-rose-300">2. 阻礙競爭並拉高價格</strong>：廣告誇大品牌差異、培養品牌忠誠度，讓消費者對價格變遲鈍（<strong>需求彈性下降</strong>），廠商便能收取更高的價格加價（Markup）。
            </p>
          </div>

          <div
            v-else
            class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-2 leading-relaxed"
          >
            <p>
              <strong class="text-emerald-800 dark:text-emerald-300">1. 提供關鍵市場資訊</strong>：傳達商品價格、新產品問世與門市位置，幫助消費者做出更好的購買選擇。
            </p>
            <p>
              <strong class="text-emerald-800 dark:text-emerald-300">2. 促進競爭與降低門檻</strong>：當消費者掌握各家報價，就能輕易比價（<strong>需求彈性上升</strong>），削弱廠商市場勢力；新進業者也能靠廣告快速吸引顧客。美國法院近年也因此陸續推翻過去禁止律師、醫師與藥師打廣告的法規。
            </p>
          </div>
        </div>

        <!-- Natural Experiment: Eyeglasses Prices -->
        <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <UIcon name="i-lucide-glasses" class="w-4 h-4 text-emerald-700 dark:text-emerald-300" />
              <h3 class="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                經典自然實驗：眼鏡廣告禁令讓眼鏡變貴還是變便宜？
              </h3>
            </div>
            <UBadge color="success" variant="subtle" size="xs">
              允許廣告降價逾 {{ eyeglassesSavings.percent1960s }}%
            </UBadge>
          </div>
          <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
            1960 年代美國各州對驗光師能否刊登眼鏡價格廣告規定不一（部分州全面禁止，部分州完全開放）。經濟學家 Lee Benham 比較兩類州別的實際成交價後發現，結果一面倒支持「廣告促進競爭」：
          </p>
          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-xl bg-white dark:bg-stone-900 border border-rose-200 dark:border-rose-800/70 p-3 text-center">
              <div class="text-xs text-slate-500 dark:text-stone-400">禁止廣告的州</div>
              <div class="font-mono text-xl font-bold text-rose-700 dark:text-rose-300 mt-1">
                ${{ EYEGLASSES_EXPERIMENT.prohibited1960s }}
              </div>
              <div class="text-xs text-slate-500 dark:text-stone-400 mt-0.5">
                （換算物價約 ${{ EYEGLASSES_EXPERIMENT.prohibited2012 }}）
              </div>
            </div>
            <div class="rounded-xl bg-white dark:bg-stone-900 border border-emerald-300 dark:border-emerald-700 p-3 text-center">
              <div class="text-xs text-slate-500 dark:text-stone-400">允許廣告的州</div>
              <div class="font-mono text-xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">
                ${{ EYEGLASSES_EXPERIMENT.allowed1960s }}
              </div>
              <div class="text-xs text-emerald-700 dark:text-emerald-300 font-semibold mt-0.5">
                （換算約 ${{ EYEGLASSES_EXPERIMENT.allowed2012 }}，便宜逾 20%）
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Interactive Quality Signaling Simulator -->
    <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/30 dark:bg-indigo-950/30 p-4 sm:p-5 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
            互動實驗室：天價廣告如何成為「品質訊號」？（好穀片 vs. 難吃穀片）
          </h3>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
            兩家食品廠各研發了一款新早餐穀片，只要花錢打廣告就能吸引 <strong>100 萬名消費者</strong>試吃第一盒。若好吃，顧客未來一年會回購多盒；若難吃，顧客吃一盒就不再買！
          </p>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <UButton size="xs" color="primary" variant="soft" @click="applyPreset(10, 12, 3)">
            經典有效訊號 ($10M)
          </UButton>
          <UButton size="xs" color="error" variant="soft" @click="applyPreset(2, 12, 3)">
            廉價廣告失靈 ($2M)
          </UButton>
          <UButton size="xs" color="neutral" variant="soft" @click="applyPreset(40, 12, 3)">
            預算過高 ($40M)
          </UButton>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <!-- Sliders -->
        <div class="lg:col-span-5 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
              <span class="font-bold text-slate-800 dark:text-stone-200">全國廣告活動花費（百萬美元）</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">${{ adCostM }}M</span>
            </div>
            <USlider
              v-model="adCostM"
              :min="1"
              :max="42"
              :step="1"
              color="primary"
              @update:model-value="emit('complete')"
            />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
              <span class="font-bold text-slate-800 dark:text-stone-200">好穀片一年累積購買盒數（含首次試吃）</span>
              <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">{{ goodRepeatBoxes }} 盒</span>
            </div>
            <USlider
              v-model="goodRepeatBoxes"
              :min="2"
              :max="18"
              :step="1"
              color="success"
              @update:model-value="emit('complete')"
            />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
              <span class="font-bold text-slate-800 dark:text-stone-200">每盒售價淨利（假設邊際成本 ≈ $0）</span>
              <span class="font-mono font-bold text-amber-700 dark:text-amber-300">${{ pricePerBox }} / 盒</span>
            </div>
            <USlider
              v-model="pricePerBox"
              :min="1"
              :max="5"
              :step="0.5"
              color="secondary"
              @update:model-value="emit('complete')"
            />
          </div>

          <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 p-3 text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
            <strong>有效訊號區間：</strong>廣告費必須落在
            <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">
              ${{ round2(signaling.minEffectiveAdCostM) }}M ～ ${{ round2(signaling.maxEffectiveAdCostM) }}M
            </span>
            之間，才能嚇阻難吃廠商跟風、同時讓好廠商有利可圖！
          </div>
        </div>

        <!-- Live Payoff Visual & Equilibrium Diagnosis -->
        <div class="lg:col-span-7 min-w-0 space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <!-- Good Firm Card -->
            <div
              class="rounded-xl border p-4 space-y-2 bg-white dark:bg-stone-900"
              :class="signaling.goodAdvertises ? 'border-emerald-300 dark:border-emerald-700' : 'border-stone-200 dark:border-stone-800'"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-sm font-bold text-slate-900 dark:text-stone-100">高品質穀片廠</span>
                <UBadge :color="signaling.goodAdvertises ? 'success' : 'neutral'" variant="subtle" size="xs">
                  {{ signaling.goodAdvertises ? '決定打廣告' : '放棄打廣告' }}
                </UBadge>
              </div>
              <div class="text-xs text-slate-500 dark:text-stone-400">
                100 萬人 × {{ goodRepeatBoxes }} 盒 × ${{ pricePerBox }} =
                <strong class="font-mono text-slate-800 dark:text-stone-200">${{ round2(signaling.goodGrossProfitM) }}M</strong> 營收
              </div>
              <div class="space-y-1">
                <div class="flex justify-between text-xs">
                  <span>扣除廣告費後淨利</span>
                  <span
                    class="font-mono font-bold"
                    :class="signaling.goodNetProfitM > 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'"
                  >
                    {{ signaling.goodNetProfitM >= 0 ? '+' : '-' }}${{ round2(Math.abs(signaling.goodNetProfitM)) }}M
                  </span>
                </div>
                <div class="h-2.5 w-full rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
                  <div
                    class="h-full rounded-full transition-all"
                    :class="signaling.goodNetProfitM > 0 ? 'bg-emerald-500' : 'bg-rose-400'"
                    :style="{ width: `${barWidthPercent(signaling.goodNetProfitM)}%` }"
                  />
                </div>
              </div>
            </div>

            <!-- Bad Firm Card -->
            <div
              class="rounded-xl border p-4 space-y-2 bg-white dark:bg-stone-900"
              :class="signaling.badAdvertises ? 'border-amber-300 dark:border-amber-700' : 'border-rose-200 dark:border-rose-800/70'"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-sm font-bold text-slate-900 dark:text-stone-100">低品質穀片廠</span>
                <UBadge :color="signaling.badAdvertises ? 'secondary' : 'error'" variant="subtle" size="xs">
                  {{ signaling.badAdvertises ? '跟風打廣告！' : '不敢打廣告' }}
                </UBadge>
              </div>
              <div class="text-xs text-slate-500 dark:text-stone-400">
                100 萬人 × 僅 1 盒 × ${{ pricePerBox }} =
                <strong class="font-mono text-slate-800 dark:text-stone-200">${{ round2(signaling.badGrossProfitM) }}M</strong> 營收
              </div>
              <div class="space-y-1">
                <div class="flex justify-between text-xs">
                  <span>扣除廣告費後淨利</span>
                  <span
                    class="font-mono font-bold"
                    :class="signaling.badNetProfitM > 0 ? 'text-amber-700 dark:text-amber-300' : 'text-rose-700 dark:text-rose-300'"
                  >
                    {{ signaling.badNetProfitM >= 0 ? '+' : '-' }}${{ round2(Math.abs(signaling.badNetProfitM)) }}M
                  </span>
                </div>
                <div class="h-2.5 w-full rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
                  <div
                    class="h-full rounded-full transition-all"
                    :class="signaling.badNetProfitM > 0 ? 'bg-amber-500' : 'bg-rose-500'"
                    :style="{ width: `${barWidthPercent(signaling.badNetProfitM)}%` }"
                  />
                </div>
              </div>
            </div>
          </div>

          <UAlert
            :color="
              signaling.equilibrium === 'separating'
                ? 'success'
                : signaling.equilibrium === 'pooling-all'
                  ? 'warning'
                  : 'neutral'
            "
            variant="subtle"
            :icon="
              signaling.equilibrium === 'separating'
                ? 'i-lucide-badge-check'
                : 'i-lucide-alert-triangle'
            "
            :title="signaling.headline"
            :description="signaling.explanation"
          />

          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
            <strong>最反直覺的洞見：</strong>在品質訊號理論中，<em>「廣告裡說了什麼內容」其實並不重要</em>！真正傳遞給消費者的關鍵資訊，是廠商<strong>願意燒掉巨額廣告費的決心</strong>——因為只有對自家回購率有信心的好產品才燒得起。
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
