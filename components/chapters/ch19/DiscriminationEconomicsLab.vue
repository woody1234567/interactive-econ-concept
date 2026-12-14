<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  DISCRIMINATION_EARNINGS_DATA,
  type DiscriminationRegime,
  computeDiscriminationMarket,
  computeTournamentComparison
} from '~/utils/ch19Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Part 1: Confounding factors toggles
const controlEducation = ref(false)
const controlExperience = ref(false)
const controlOccupation = ref(false)

const controlledCount = computed(
  () =>
    (controlEducation.value ? 1 : 0) +
    (controlExperience.value ? 1 : 0) +
    (controlOccupation.value ? 1 : 0)
)

// Part 2: Tournament experiment interactive calculator
const correctAnswers = ref(12)
const perceivedWinProb = ref(40)
const tournamentRes = computed(() =>
  computeTournamentComparison(correctAnswers.value, perceivedWinProb.value)
)

// Part 3: Competitive Market & Profit Motive dynamic simulation
const regime = ref<DiscriminationRegime>('employer')
const round = ref(5)
const customerBiasPremium = ref(6)

const marketState = computed(() =>
  computeDiscriminationMarket(regime.value, round.value, customerBiasPremium.value)
)

const onInteract = () => {
  emit('complete')
}

const setRegime = (r: DiscriminationRegime) => {
  regime.value = r
  round.value = 10
  emit('complete')
}

const resetDefaults = () => {
  controlEducation.value = false
  controlExperience.value = false
  controlOccupation.value = false
  correctAnswers.value = 12
  perceivedWinProb.value = 40
  regime.value = 'employer'
  round.value = 5
  customerBiasPremium.value = 6
}

const formatUsd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`

// SVG helpers for Profit Motive evolution (viewBox 0 0 380 210)
// Round 0..10 -> x: 46..352
// Wage 18..36 -> y: 176..26
const mapRoundX = (r: number) => 46 + (r / 10) * 306
const mapWageY = (w: number) => 176 - ((w - 18) / 18) * 150

const trajectoryPoints = computed(() => {
  const favored: string[] = []
  const disfavored: string[] = []
  for (let r = 0; r <= 10; r++) {
    const s = computeDiscriminationMarket(regime.value, r, customerBiasPremium.value)
    favored.push(`${mapRoundX(r).toFixed(1)},${mapWageY(s.favoredWage).toFixed(1)}`)
    disfavored.push(`${mapRoundX(r).toFixed(1)},${mapWageY(s.disfavoredWage).toFixed(1)}`)
  }
  return {
    favored: favored.join(' '),
    disfavored: disfavored.join(' ')
  }
})
</script>

<template>
  <section
    id="sec-discrimination"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 space-y-6"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">核心專題 · 歧視經濟學</UBadge>
          <UBadge color="warning" variant="soft" size="sm">實證拆解 + 利潤動機模擬</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          歧視的經濟學（The Economics of Discrimination）：衡量難題與市場力量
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

    <!-- Background story -->
    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300 space-y-2">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
        背景故事 · 薪資差距就是雇主歧視嗎？市場競爭會消滅歧視嗎？
      </div>
      <p>
        當市場對條件完全相近、僅因種族、性別、年齡或其他個人特徵不同的人，給予不同工作機會或待遇時，就發生了<strong>歧視（Discrimination）</strong>。
      </p>
      <p>
        美國普查局數據顯示，不同種族與性別的中位數年薪存在明顯落差。但經濟學家在判讀這些數字時格外謹慎：第一，我們必須先排除「學歷、年資與職業選擇」等非歧視因素；第二，如果企業主真的帶有偏見，自由競爭市場裡的「利潤動機」其實是一帖強效解藥——但它也有兩個無法克服的極限！
      </p>
    </div>

    <!-- Part 1: Raw Earnings Table + Confounding Controls -->
    <div class="space-y-3">
      <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
        一、衡量勞動市場歧視的難題（2011 年美國全職勞工中位數年薪）
      </h3>
      <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
        <table class="w-full text-left text-xs sm:text-sm border-collapse">
          <thead class="bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300">
            <tr>
              <th class="px-3 py-2.5 font-semibold">性別</th>
              <th class="px-3 py-2.5 font-semibold text-right">白人（White）</th>
              <th class="px-3 py-2.5 font-semibold text-right">黑人（Black）</th>
              <th class="px-3 py-2.5 font-semibold text-right">黑人較白人低</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-200 dark:divide-stone-800 bg-white dark:bg-stone-900">
            <tr>
              <td class="px-3 py-2.5 font-medium text-slate-800 dark:text-stone-200">男性（Men）</td>
              <td class="px-3 py-2.5 text-right font-semibold">{{ formatUsd(DISCRIMINATION_EARNINGS_DATA.whiteMen) }}</td>
              <td class="px-3 py-2.5 text-right">{{ formatUsd(DISCRIMINATION_EARNINGS_DATA.blackMen) }}</td>
              <td class="px-3 py-2.5 text-right text-rose-700 dark:text-rose-300 font-semibold">-{{ DISCRIMINATION_EARNINGS_DATA.blackVsWhiteMenGapPct }}%</td>
            </tr>
            <tr>
              <td class="px-3 py-2.5 font-medium text-slate-800 dark:text-stone-200">女性（Women）</td>
              <td class="px-3 py-2.5 text-right">{{ formatUsd(DISCRIMINATION_EARNINGS_DATA.whiteWomen) }}</td>
              <td class="px-3 py-2.5 text-right">{{ formatUsd(DISCRIMINATION_EARNINGS_DATA.blackWomen) }}</td>
              <td class="px-3 py-2.5 text-right text-rose-700 dark:text-rose-300 font-semibold">-{{ DISCRIMINATION_EARNINGS_DATA.blackVsWhiteWomenGapPct }}%</td>
            </tr>
            <tr class="bg-stone-50/70 dark:bg-stone-800/60">
              <td class="px-3 py-2.5 font-semibold text-slate-700 dark:text-stone-300">女性較男性低</td>
              <td class="px-3 py-2.5 text-right text-amber-800 dark:text-amber-300 font-semibold">-{{ DISCRIMINATION_EARNINGS_DATA.womenVsMenWhiteGapPct }}%</td>
              <td class="px-3 py-2.5 text-right text-amber-800 dark:text-amber-300 font-semibold">-{{ DISCRIMINATION_EARNINGS_DATA.womenVsMenBlackGapPct }}%</td>
              <td class="px-3 py-2.5 text-right text-xs text-slate-500 dark:text-stone-400">原始統計差距</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Interactive control factors -->
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
        <div class="text-xs font-bold text-slate-800 dark:text-stone-200">
          點選納入控制變數，看看為何「原始平均差距」不等於「雇主歧視程度」：
        </div>
        <div class="flex flex-wrap gap-2">
          <UButton
            size="xs"
            :color="controlEducation ? 'primary' : 'neutral'"
            :variant="controlEducation ? 'solid' : 'soft'"
            @click="controlEducation = !controlEducation; onInteract()"
          >
            {{ controlEducation ? '✓ ' : '' }}控制變數 1：教育程度與學校品質
          </UButton>
          <UButton
            size="xs"
            :color="controlExperience ? 'primary' : 'neutral'"
            :variant="controlExperience ? 'solid' : 'soft'"
            @click="controlExperience = !controlExperience; onInteract()"
          >
            {{ controlExperience ? '✓ ' : '' }}控制變數 2：工作經驗與育兒中斷
          </UButton>
          <UButton
            size="xs"
            :color="controlOccupation ? 'primary' : 'neutral'"
            :variant="controlOccupation ? 'solid' : 'soft'"
            @click="controlOccupation = !controlOccupation; onInteract()"
          >
            {{ controlOccupation ? '✓ ' : '' }}控制變數 3：職業選擇與補償性差異
          </UButton>
        </div>

        <div class="space-y-2 text-xs text-slate-700 dark:text-stone-300">
          <p v-if="controlEducation" class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <strong>人力資本差異（與市場前歧視）：</strong>2011 年 25 歲以上男性中，白人大學畢業率為 32%、黑人為 18%（女性為 31% vs. 21%），且歷史上不同社區公立學校資源落差明顯——這類不平等往往在進入勞動市場<em>之前</em>（政治與教育體制階段）就已形成。
          </p>
          <p v-if="controlExperience" class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <strong>工作經驗差異：</strong>在 25 至 34 歲育兒高峰期，女性勞動參與率約為 75%，男性則為 90%。女性較常因照顧家庭而中斷職涯，使中高齡階段累積的工作年資相對較少。
          </p>
          <p v-if="controlOccupation" class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <strong>補償性工資差異：</strong>男女選擇的職業分布不同（例如行政秘書與長途卡車司機的工作環境與風險不同），部分薪資差異其實反映的是非金錢工作條件。
          </p>
          <p v-if="controlledCount === 0" class="text-slate-500 dark:text-stone-400">
            點擊上方任一按鈕，檢視經濟學家在衡量歧視時必須調整的關鍵背景因素。
          </p>
        </div>
      </div>
    </div>

    <!-- Part 2: Two Famous Empirical Experiments -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <!-- Emily vs Lakisha Field Experiment -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">實證實驗 A：履歷姓名田野實驗</h3>
          <UBadge color="error" variant="subtle" size="xs">控制一切條件</UBadge>
        </div>
        <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
          兩位經濟學家向波士頓與芝加哥超過 1,300 則徵才廣告寄出近 <strong>5,000 份條件完全相同</strong>的假履歷，唯一差別只有姓名：一半使用白人常見姓名（如 Emily Walsh、Greg Baker），一半使用非裔常見姓名（如 Lakisha Washington、Jamal Jones）。
        </p>
        <div class="space-y-2 pt-1">
          <div class="space-y-1">
            <div class="flex justify-between text-xs font-semibold">
              <span class="text-indigo-800 dark:text-indigo-300">白人常見姓名（Emily / Greg）</span>
              <span class="text-indigo-700 dark:text-indigo-300">回電率高出約 +50%</span>
            </div>
            <div class="h-3 w-full rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden">
              <div class="h-full bg-indigo-600 rounded-full" style="width: 100%" />
            </div>
          </div>
          <div class="space-y-1">
            <div class="flex justify-between text-xs font-semibold">
              <span class="text-slate-700 dark:text-stone-300">非裔常見姓名（Lakisha / Jamal）</span>
              <span class="text-rose-700 dark:text-rose-300">基準對照（約三分之二）</span>
            </div>
            <div class="h-3 w-full rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden">
              <div class="h-full bg-rose-500 rounded-full" style="width: 67%" />
            </div>
          </div>
        </div>
        <p class="text-xs text-slate-600 dark:text-stone-400">
          即使在廣告中自稱「平等機會雇主（Equal Opportunity Employer）」的企業，同樣出現顯著差距，證實種族歧視確實存在於勞動市場中。
        </p>
      </div>

      <!-- Gender & Competition Experiment -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">實證實驗 B：性別與競爭意願實驗</h3>
          <UBadge color="warning" variant="subtle" size="xs">計件 vs. 錦標賽</UBadge>
        </div>
        <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
          研究者讓男女各半的四人小組限時做加法題，提供兩種計酬：<strong>計件制（每題 $0.50）</strong>或<strong>四人錦標賽（冠軍每題 $2.00，其餘 $0）</strong>。結果男女答題表現完全相同，卻有 <strong>75% 男性</strong> vs. <strong>35% 女性</strong>選擇參加錦標賽（因男性更容易過度自信，75% 自認會奪冠，女性為 43%）。
        </p>

        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-stone-300">
            <span>你自認奪冠的勝率（4 人平均為 25%）</span>
            <UBadge color="primary" variant="subtle" size="xs">{{ perceivedWinProb }}%</UBadge>
          </div>
          <USlider
            v-model="perceivedWinProb"
            :min="5"
            :max="80"
            :step="5"
            color="primary"
            @update:model-value="onInteract"
          />
          <div class="grid grid-cols-2 gap-2 text-xs pt-1">
            <div class="rounded bg-stone-50 dark:bg-stone-800/60 p-2">
              <div class="text-slate-500 dark:text-stone-400">計件制確定報酬（答對 {{ correctAnswers }} 題）</div>
              <div class="font-bold text-slate-900 dark:text-stone-100">${{ tournamentRes.pieceRatePay.toFixed(2) }}</div>
            </div>
            <div class="rounded bg-stone-50 dark:bg-stone-800/60 p-2">
              <div class="text-slate-500 dark:text-stone-400">錦標賽預期報酬</div>
              <div
                class="font-bold"
                :class="tournamentRes.betterChoice === 'tournament' ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'"
              >
                ${{ tournamentRes.tournamentExpectedPay.toFixed(2) }}
              </div>
            </div>
          </div>
          <div class="text-xs text-slate-600 dark:text-stone-400">
            損益兩平勝率為 <strong>25%</strong>：高估實力會讓低表現者過度參賽，低估實力則讓高表現者錯失高薪機會。
          </div>
        </div>
      </div>
    </div>

    <!-- Part 3: Profit Motive vs Customer & Government Discrimination -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-4">
      <div>
        <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
          二、競爭市場的天然解藥「利潤動機（Profit Motive）」與兩大極限
        </h3>
        <p class="text-xs text-slate-600 dark:text-stone-400 mt-1">
          假設 A、B 兩群員工生產力完全相同，但一開始市場歧視 B 群（A 群時薪 $32、B 群時薪 $22）。切換三種情境並推進市場競爭回合，看看工資差距會不會消失！
        </p>
      </div>

      <div class="flex flex-wrap gap-2">
        <UButton
          size="xs"
          :color="regime === 'employer' ? 'success' : 'neutral'"
          :variant="regime === 'employer' ? 'solid' : 'soft'"
          @click="setRegime('employer')"
        >
          情境 1：純雇主歧視（自由競爭）
        </UButton>
        <UButton
          size="xs"
          :color="regime === 'customer' ? 'warning' : 'neutral'"
          :variant="regime === 'customer' ? 'solid' : 'soft'"
          @click="setRegime('customer')"
        >
          情境 2：顧客歧視（顧客願多付錢）
        </UButton>
        <UButton
          size="xs"
          :color="regime === 'government' ? 'error' : 'neutral'"
          :variant="regime === 'government' ? 'solid' : 'soft'"
          @click="setRegime('government')"
        >
          情境 3：政府強制歧視（隔離法規）
        </UButton>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <!-- SVG Wage Convergence Chart -->
        <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 sm:p-4 space-y-2">
          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="font-bold text-slate-800 dark:text-stone-200">競爭回合與兩群體時薪演化圖</span>
            <UBadge
              :color="marketState.wageGap === 0 ? 'success' : 'error'"
              variant="subtle"
              size="xs"
            >
              目前工資差距：${{ marketState.wageGap }} / hr
            </UBadge>
          </div>
          <svg viewBox="0 0 380 210" class="w-full h-auto max-w-full select-none">
            <!-- Axes -->
            <line x1="46" y1="176" x2="360" y2="176" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line x1="46" y1="176" x2="46" y2="18" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <text x="8" y="24" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">時薪</text>
            <text x="296" y="198" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">競爭回合</text>

            <!-- Equal productivity benchmark $27 -->
            <line
              x1="46"
              :y1="mapWageY(27)"
              x2="352"
              :y2="mapWageY(27)"
              stroke="var(--econ-svg-muted-slate)"
              stroke-width="1.2"
              stroke-dasharray="4 4"
            />
            <text x="8" :y="mapWageY(27) + 4" class="fill-slate-500 dark:fill-stone-400 text-[11px]">$27</text>
            <text x="8" :y="mapWageY(32) + 4" class="fill-indigo-700 dark:fill-indigo-300 text-[11px]">$32</text>
            <text x="8" :y="mapWageY(22) + 4" class="fill-rose-700 dark:fill-rose-300 text-[11px]">$22</text>

            <!-- Trajectories -->
            <polyline
              :points="trajectoryPoints.favored"
              fill="none"
              stroke="#4f46e5"
              stroke-width="2.5"
            />
            <polyline
              :points="trajectoryPoints.disfavored"
              fill="none"
              stroke="#e11d48"
              stroke-width="2.5"
            />

            <!-- Current round vertical guide -->
            <line
              :x1="mapRoundX(round)"
              y1="24"
              :x2="mapRoundX(round)"
              y2="176"
              stroke="#059669"
              stroke-width="1.5"
              stroke-dasharray="3 3"
            />
            <circle :cx="mapRoundX(round)" :cy="mapWageY(marketState.favoredWage)" r="5" fill="#4f46e5" />
            <circle :cx="mapRoundX(round)" :cy="mapWageY(marketState.disfavoredWage)" r="5" fill="#e11d48" />

            <!-- Legend -->
            <text x="220" y="34" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">● 受偏好群體（A 群）</text>
            <text x="220" y="50" class="fill-rose-700 dark:fill-rose-300 text-[11px] font-bold">● 受歧視群體（B 群）</text>
          </svg>
        </div>

        <!-- Controls & Diagnosis -->
        <div class="lg:col-span-5 min-w-0 space-y-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 space-y-3">
            <div class="space-y-1.5">
              <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
                <span>市場自由進出競爭回合</span>
                <span>第 {{ round }} 回合 / 10</span>
              </div>
              <USlider v-model="round" :min="0" :max="10" :step="1" color="primary" @update:model-value="onInteract" />
            </div>

            <div v-if="regime === 'customer'" class="space-y-1.5 pt-1 border-t border-stone-100 dark:border-stone-800/80">
              <div class="flex justify-between text-xs font-semibold text-amber-800 dark:text-amber-300">
                <span>有偏見顧客願多付的溢價</span>
                <span>${{ customerBiasPremium }}</span>
              </div>
              <USlider
                v-model="customerBiasPremium"
                :min="0"
                :max="10"
                :step="1"
                color="warning"
                @update:model-value="onInteract"
              />
            </div>

            <div class="grid grid-cols-2 gap-2 text-xs">
              <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 p-2.5">
                <div class="text-slate-500 dark:text-stone-400">A 群 / B 群時薪</div>
                <div class="font-bold text-slate-900 dark:text-stone-100">
                  ${{ marketState.favoredWage }} / ${{ marketState.disfavoredWage }}
                </div>
              </div>
              <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 p-2.5">
                <div class="text-slate-500 dark:text-stone-400">非歧視廠商市占率</div>
                <div class="font-bold text-emerald-700 dark:text-emerald-300">{{ marketState.nondiscFirmSharePct }}%</div>
              </div>
            </div>
          </div>

          <UAlert
            :color="regime === 'employer' ? 'success' : regime === 'customer' ? 'warning' : 'error'"
            variant="soft"
            icon="i-lucide-scale"
            :title="regime === 'employer' ? '利潤動機消弭雇主歧視' : regime === 'customer' ? '顧客偏見讓歧視得以存續' : '政府法規阻斷市場修正'"
            :description="marketState.diagnosis"
          />
        </div>
      </div>

      <!-- Historical Case Studies -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 space-y-1">
          <div class="font-bold text-slate-900 dark:text-stone-100">歷史案例：早期美國南方種族隔離電車</div>
          <p class="text-slate-600 dark:text-stone-400 leading-relaxed">
            經濟史研究發現，20 世紀初南方城市的電車種族隔離其實是<strong>政府立法強制</strong>的結果。電車公司反而強烈反對隔離法，因為保留專屬空位大幅增加營運成本、侵蝕利潤——這印證了企業主通常更在乎賺錢而非歧視。
          </p>
        </div>
        <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 space-y-1">
          <div class="font-bold text-slate-900 dark:text-stone-100">實證案例：職業運動與球員卡市場的顧客歧視</div>
          <p class="text-slate-600 dark:text-stone-400 leading-relaxed">
            職業運動有客觀的打擊率與得分紀錄。早期研究發現，在能力相當下，黑人職籃選手薪資曾低 20% 且白人球員較多的球隊進場人數較高；1990 年研究也發現黑人打者與投手的舊球員卡售價分別低 10% 與 13%——當顧客（球迷）帶有偏見時，即使球隊老闆只在乎利潤，薪資差距仍會持續存在。
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
