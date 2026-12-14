<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  COLLEGE_ROI_BENCHMARKS,
  EDUCATION_EARNINGS_DATA,
  computeCollegeInvestment,
  computeSkillMarkets
} from '~/utils/ch19Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const tradeShock = ref(5)
const techShock = ref(6)

const tuitionAndFees = ref(42000)
const foregoneEarnings = ref(40000)
const financialAid = ref(12000)
const roomAndBoard = ref(36000)
const lifetimePremium = ref(450000)

const skillRes = computed(() => computeSkillMarkets(tradeShock.value, techShock.value))
const investRes = computed(() =>
  computeCollegeInvestment(
    tuitionAndFees.value,
    foregoneEarnings.value,
    financialAid.value,
    roomAndBoard.value,
    lifetimePremium.value
  )
)

const onInteract = () => {
  emit('complete')
}

const resetDefaults = () => {
  tradeShock.value = 5
  techShock.value = 6
  tuitionAndFees.value = 42000
  foregoneEarnings.value = 40000
  financialAid.value = 12000
  roomAndBoard.value = 36000
  lifetimePremium.value = 450000
}

// SVG helpers for Skilled vs Unskilled Markets (viewBox 0 0 320 210)
// L: 0..160 -> x: 42..294
// W: 0..85  -> y: 178..22
const mapX = (l: number) => 42 + (Math.max(0, Math.min(160, l)) / 160) * 252
const mapY = (w: number) => 178 - (Math.max(0, Math.min(85, w)) / 85) * 156

const formatUsd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`
</script>

<template>
  <section
    id="sec-human-capital"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 space-y-6"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">核心概念 · 教育與技能投資</UBadge>
          <UBadge color="success" variant="soft" size="sm">歷史數據 + 投資報酬試算</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          人力資本（Human Capital）、技能溢酬擴大與大學投資報酬率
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
    <div class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300 space-y-2">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
        背景故事 · 學費三十年暴漲近五成，念大學還划算嗎？
      </div>
      <p>
        農夫的曳引機、工廠的機器設備屬於「物質資本」，而透過教育與在職訓練累積在人身上的知識與技能，則是<strong>人力資本（Human Capital）</strong>。就像購買機器一樣，念大學需要現在投入時間與金錢，來換取未來更高的生產力與薪資。
      </p>
      <p>
        過去數十年間，大學學費大幅攀升，引發「念大學還值不值得？」的爭論。然而美國實證數據卻顯示：大學畢業生相對於高中畢業生的「薪資溢酬」不但沒有縮小，反而從 1970 年代到 2010 年代幾乎翻倍！為什麼高技能與低技能勞工的薪資差距越拉越大？
      </p>
    </div>

    <!-- Historical Earnings Data Table -->
    <div class="space-y-2">
      <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200">
        真實歷史數據：美國全職勞工平均年薪（依學歷與性別，已調整通膨為 2011 年美元）
      </h3>
      <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
        <table class="w-full text-left text-xs sm:text-sm border-collapse">
          <thead class="bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300">
            <tr>
              <th class="px-3 py-2.5 font-semibold">族群與年份</th>
              <th class="px-3 py-2.5 font-semibold text-right">高中畢業（無大學）</th>
              <th class="px-3 py-2.5 font-semibold text-right">大學畢業</th>
              <th class="px-3 py-2.5 font-semibold text-right">大學學歷薪資溢酬</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-200 dark:divide-stone-800 bg-white dark:bg-stone-900">
            <tr v-for="row in EDUCATION_EARNINGS_DATA" :key="`${row.group}-${row.year}`">
              <td class="px-3 py-2.5 font-medium text-slate-800 dark:text-stone-200">
                {{ row.groupLabel }}（{{ row.year }} 年）
              </td>
              <td class="px-3 py-2.5 text-right text-slate-600 dark:text-stone-400">{{ formatUsd(row.highSchool) }}</td>
              <td class="px-3 py-2.5 text-right font-semibold text-indigo-700 dark:text-indigo-300">{{ formatUsd(row.college) }}</td>
              <td class="px-3 py-2.5 text-right">
                <UBadge :color="row.year === 2011 ? 'success' : 'neutral'" variant="subtle" size="sm">
                  +{{ row.premiumPct }}%
                </UBadge>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Two Hypotheses Simulator -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-4">
      <div>
        <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
          互動實驗一：為什麼技能薪資差距不斷擴大？（兩大經濟假說模擬）
        </h3>
        <p class="text-xs text-slate-600 dark:text-stone-400 mt-1">
          經濟學家提出兩大解釋：<strong>國際貿易擴張</strong>（進口低技能商品、出口高技能商品）與<strong>科技變革</strong>（電腦取代文書檔案員、增加程式設計師需求）。調整下方滑桿，觀察雙市場需求曲線如何聯動！
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-stone-300">
            <span>假說 A：國際貿易擴張強度（進口低技能／出口高技能）</span>
            <UBadge color="primary" variant="subtle" size="sm">{{ tradeShock }} / 10</UBadge>
          </div>
          <USlider v-model="tradeShock" :min="0" :max="10" :step="1" color="primary" @update:model-value="onInteract" />
        </div>
        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-stone-300">
            <span>假說 B：電腦與自動化科技衝擊強度</span>
            <UBadge color="warning" variant="subtle" size="sm">{{ techShock }} / 10</UBadge>
          </div>
          <USlider v-model="techShock" :min="0" :max="10" :step="1" color="warning" @update:model-value="onInteract" />
        </div>
      </div>

      <!-- Dual Skill Market SVGs -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- Skilled Market -->
        <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs sm:text-sm font-bold text-indigo-800 dark:text-indigo-300">高技能勞動市場（需求上升 ↑）</span>
            <UBadge color="primary" variant="solid" size="sm">時薪 ${{ skillRes.skilled.wage }}</UBadge>
          </div>
          <svg viewBox="0 0 320 210" class="w-full h-auto max-w-full select-none">
            <line x1="42" y1="178" x2="300" y2="178" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line x1="42" y1="178" x2="42" y2="18" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <text x="12" y="24" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">時薪</text>
            <text x="256" y="198" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">勞動量</text>

            <!-- Supply: W = 20 + 0.2L -->
            <line :x1="mapX(0)" :y1="mapY(20)" :x2="mapX(160)" :y2="mapY(52)" stroke="#d97706" stroke-width="2.2" />
            <text :x="mapX(148)" :y="mapY(52) - 5" class="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">S</text>

            <!-- Base Demand: W = 64 - 0.3L -->
            <line :x1="mapX(0)" :y1="mapY(64)" :x2="mapX(160)" :y2="mapY(16)" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" stroke-dasharray="4 4" />
            <!-- Shifted Demand -->
            <line
              :x1="mapX(0)"
              :y1="mapY(Math.min(85, skillRes.skilled.demandIntercept))"
              :x2="mapX(160)"
              :y2="mapY(Math.max(0, skillRes.skilled.demandIntercept - 48))"
              stroke="#4f46e5"
              stroke-width="2.5"
            />
            <text :x="mapX(132)" :y="mapY(Math.max(4, skillRes.skilled.demandIntercept - 40)) - 6" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">
              D'
            </text>

            <!-- Equilibrium dot -->
            <line
              x1="42"
              :y1="mapY(skillRes.skilled.wage)"
              :x2="mapX(skillRes.skilled.employment)"
              :y2="mapY(skillRes.skilled.wage)"
              stroke="#4f46e5"
              stroke-width="1.2"
              stroke-dasharray="3 3"
            />
            <circle :cx="mapX(skillRes.skilled.employment)" :cy="mapY(skillRes.skilled.wage)" r="5" fill="#4f46e5" />
            <text x="5" :y="mapY(skillRes.skilled.wage) + 4" class="fill-indigo-800 dark:fill-indigo-300 text-[11px] font-bold">
              ${{ skillRes.skilled.wage }}
            </text>
          </svg>
        </div>

        <!-- Unskilled Market -->
        <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs sm:text-sm font-bold text-rose-800 dark:text-rose-300">低技能勞動市場（需求下降 ↓）</span>
            <UBadge color="error" variant="solid" size="sm">時薪 ${{ skillRes.unskilled.wage }}</UBadge>
          </div>
          <svg viewBox="0 0 320 210" class="w-full h-auto max-w-full select-none">
            <line x1="42" y1="178" x2="300" y2="178" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line x1="42" y1="178" x2="42" y2="18" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <text x="12" y="24" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">時薪</text>
            <text x="256" y="198" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">勞動量</text>

            <!-- Supply: W = 12 + 0.2L -->
            <line :x1="mapX(0)" :y1="mapY(12)" :x2="mapX(160)" :y2="mapY(44)" stroke="#d97706" stroke-width="2.2" />
            <text :x="mapX(148)" :y="mapY(44) - 5" class="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">S</text>

            <!-- Base Demand: W = 44 - 0.3L -->
            <line :x1="mapX(0)" :y1="mapY(44)" :x2="mapX(146)" :y2="mapY(0)" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" stroke-dasharray="4 4" />
            <!-- Shifted Demand -->
            <line
              :x1="mapX(0)"
              :y1="mapY(skillRes.unskilled.demandIntercept)"
              :x2="mapX(Math.min(160, skillRes.unskilled.demandIntercept / 0.3))"
              :y2="mapY(Math.max(0, skillRes.unskilled.demandIntercept - 48))"
              stroke="#e11d48"
              stroke-width="2.5"
            />
            <text :x="mapX(20)" :y="mapY(Math.max(8, skillRes.unskilled.demandIntercept - 6)) - 6" class="fill-rose-700 dark:fill-rose-300 text-[11px] font-bold">
              D'
            </text>

            <!-- Equilibrium dot -->
            <line
              x1="42"
              :y1="mapY(skillRes.unskilled.wage)"
              :x2="mapX(skillRes.unskilled.employment)"
              :y2="mapY(skillRes.unskilled.wage)"
              stroke="#e11d48"
              stroke-width="1.2"
              stroke-dasharray="3 3"
            />
            <circle :cx="mapX(skillRes.unskilled.employment)" :cy="mapY(skillRes.unskilled.wage)" r="5" fill="#e11d48" />
            <text x="5" :y="mapY(skillRes.unskilled.wage) + 4" class="fill-rose-800 dark:fill-rose-300 text-[11px] font-bold">
              ${{ skillRes.unskilled.wage }}
            </text>
          </svg>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
          <div class="text-xs text-slate-500 dark:text-stone-400">高／低技能時薪差距</div>
          <div class="text-lg font-bold text-indigo-700 dark:text-indigo-300">${{ skillRes.wageGap }} / hr</div>
        </div>
        <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
          <div class="text-xs text-slate-500 dark:text-stone-400">高技能薪資溢酬比例</div>
          <div class="text-lg font-bold text-amber-700 dark:text-amber-300">+{{ skillRes.skillPremiumPct }}%</div>
        </div>
        <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
          <div class="text-xs text-slate-500 dark:text-stone-400">兩大假說共識</div>
          <div class="text-xs font-medium text-slate-700 dark:text-stone-300 mt-1">
            貿易與科技都使高技能需求右移、低技能需求左移，共同擴大所得不均。
          </div>
        </div>
      </div>
    </div>

    <!-- College ROI Benchmark & Calculator -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <!-- ROI Comparison Bars -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
        <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
          互動實驗二：把錢拿去念大學 vs. 買股票、黃金或房地產？
        </h3>
        <p class="text-xs text-slate-600 dark:text-stone-400">
          根據美國布魯金斯學會（Hamilton Project）長期研究，投資四年制大學學位的年化實質報酬率超過 <strong>15%</strong>，是股市長期平均報酬的兩倍以上！
        </p>
        <div class="space-y-2.5 pt-1">
          <div v-for="item in COLLEGE_ROI_BENCHMARKS" :key="item.id" class="space-y-1">
            <div class="flex items-center justify-between text-xs">
              <span :class="item.highlight ? 'font-bold text-indigo-800 dark:text-indigo-300' : 'text-slate-700 dark:text-stone-300'">
                {{ item.label }}
              </span>
              <span :class="item.highlight ? 'font-bold text-indigo-700 dark:text-indigo-300' : 'font-semibold text-slate-600 dark:text-stone-400'">
                {{ item.annualReturnPct }}%
              </span>
            </div>
            <div class="h-2.5 w-full rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden">
              <div
                class="h-full rounded-full transition-all"
                :class="item.highlight ? 'bg-indigo-600' : 'bg-amber-500/80'"
                :style="{ width: `${Math.max(4, (item.annualReturnPct / 16) * 100)}%` }"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Opportunity Cost Calculator -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
        <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
          四年制大學「經濟成本 vs. 終身額外收入」試算
        </h3>
        <div class="space-y-2.5">
          <div>
            <div class="flex justify-between text-xs font-medium text-slate-700 dark:text-stone-300 mb-1">
              <span>四年學雜費（牌價）</span>
              <span>{{ formatUsd(tuitionAndFees) }}</span>
            </div>
            <USlider v-model="tuitionAndFees" :min="15000" :max="120000" :step="1000" color="primary" @update:model-value="onInteract" />
          </div>
          <div>
            <div class="flex justify-between text-xs font-medium text-slate-700 dark:text-stone-300 mb-1">
              <span>放棄的四年工作所得（機會成本）</span>
              <span>{{ formatUsd(foregoneEarnings) }}</span>
            </div>
            <USlider v-model="foregoneEarnings" :min="20000" :max="100000" :step="2000" color="warning" @update:model-value="onInteract" />
          </div>
          <div>
            <div class="flex justify-between text-xs font-medium text-slate-700 dark:text-stone-300 mb-1">
              <span>獎助學金減免（扣除項目）</span>
              <span class="text-emerald-700 dark:text-emerald-300">-{{ formatUsd(financialAid) }}</span>
            </div>
            <USlider v-model="financialAid" :min="0" :max="40000" :step="1000" color="success" @update:model-value="onInteract" />
          </div>
          <div>
            <div class="flex justify-between text-xs font-medium text-slate-500 dark:text-stone-400 mb-1">
              <span>四年食宿費（不計入念大學的額外成本！）</span>
              <span class="line-through">{{ formatUsd(roomAndBoard) }}</span>
            </div>
            <USlider v-model="roomAndBoard" :min="20000" :max="60000" :step="2000" color="neutral" @update:model-value="onInteract" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5 pt-1">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-xs text-slate-500 dark:text-stone-400">實際經濟總成本</div>
            <div class="text-base font-bold text-rose-700 dark:text-rose-300">{{ formatUsd(investRes.totalEconomicCost) }}</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-xs text-slate-500 dark:text-stone-400">終身淨增加所得（折現後）</div>
            <div class="text-base font-bold text-emerald-700 dark:text-emerald-300">{{ formatUsd(investRes.netLifetimeGain) }}</div>
          </div>
        </div>
        <p class="text-xs text-slate-600 dark:text-stone-400">
          提示：不論上不上大學，人都要吃飯睡覺，因此<strong>食宿費不屬於念大學的額外機會成本</strong>。目前效益成本比達 <strong>{{ investRes.benefitCostRatio }} 倍</strong>。
        </p>
      </div>
    </div>
  </section>
</template>
