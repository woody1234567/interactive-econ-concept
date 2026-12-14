<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  DEFAULT_MORAL_HAZARD_PARAMS,
  evaluateMoralHazard
} from '~/utils/ch22Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const efficiencyPremium = ref(DEFAULT_MORAL_HAZARD_PARAMS.efficiencyPremium)
const delayedBonus = ref(DEFAULT_MORAL_HAZARD_PARAMS.delayedBonus)
const monitoringPct = ref(Math.round(DEFAULT_MORAL_HAZARD_PARAMS.monitoringProb * 100))

const result = computed(() =>
  evaluateMoralHazard({
    marketWage: DEFAULT_MORAL_HAZARD_PARAMS.marketWage,
    efficiencyPremium: efficiencyPremium.value,
    delayedBonus: delayedBonus.value,
    monitoringProb: monitoringPct.value / 100,
    effortCost: DEFAULT_MORAL_HAZARD_PARAMS.effortCost
  })
)

watch([efficiencyPremium, delayedBonus, monitoringPct], () => {
  emit('complete')
})

const resetDefaults = () => {
  efficiencyPremium.value = DEFAULT_MORAL_HAZARD_PARAMS.efficiencyPremium
  delayedBonus.value = DEFAULT_MORAL_HAZARD_PARAMS.delayedBonus
  monitoringPct.value = Math.round(DEFAULT_MORAL_HAZARD_PARAMS.monitoringProb * 100)
}

const applyPreset = (type: 'lax' | 'strict' | 'balanced') => {
  if (type === 'lax') {
    efficiencyPremium.value = 100
    delayedBonus.value = 150
    monitoringPct.value = 25
  } else if (type === 'strict') {
    efficiencyPremium.value = 200
    delayedBonus.value = 300
    monitoringPct.value = 70
  } else {
    efficiencyPremium.value = 300
    delayedBonus.value = 450
    monitoringPct.value = 45
  }
  emit('complete')
}

// SVG bar chart geometry
const maxUtility = 3600
const barHeight = (val: number) => Math.max(8, Math.min(145, (val / maxUtility) * 145))

const scenarioTab = ref('workplace')
const scenarioItems = [
  { label: '職場偷懶', value: 'workplace', icon: 'i-lucide-briefcase' },
  { label: '火災保險', value: 'insurance', icon: 'i-lucide-flame' },
  { label: '洪災救濟', value: 'flood', icon: 'i-lucide-waves' },
  { label: '公司治理', value: 'corporate', icon: 'i-lucide-building-2' }
]
</script>

<template>
  <section
    id="sec-moral-hazard"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 lg:p-8 space-y-6"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">不對稱資訊 · 隱藏行動</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">互動模擬</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          1. 隱藏行動：委託人、代理人與道德風險
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-stone-400 mt-0.5">
          Hidden Actions: Principals, Agents, and Moral Hazard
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
      class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300"
    >
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 老闆不在店裡的時候
      </div>
      想像你開了一家連鎖咖啡店，雇用了一位門市店長幫你顧店。你沒辦法 24 小時盯著他看，所以店長對自己「到底有多認真工作」的了解遠遠多過你——這就是<strong>不對稱資訊（Information Asymmetry）</strong>。在經濟學中，請人辦事的雇主稱為<strong>委託人（Principal）</strong>，替人辦事的員工稱為<strong>代理人（Agent）</strong>。當監控不完美時，代理人容易產生偷懶或做出不利於委託人行為的傾向，這就是<strong>道德風險（Moral Hazard）</strong>。你該如何透過制度設計，讓店長自願認真工作？
    </div>

    <!-- Interactive Principal-Agent Lab -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Controls -->
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-sm font-semibold text-slate-800 dark:text-stone-200">雇主的三大防偷懶工具</span>
            <div class="flex flex-wrap gap-1.5">
              <UButton size="xs" variant="soft" color="error" @click="applyPreset('lax')">
                放任管理
              </UButton>
              <UButton size="xs" variant="soft" color="warning" @click="applyPreset('strict')">
                高壓監控
              </UButton>
              <UButton size="xs" variant="soft" color="success" @click="applyPreset('balanced')">
                誘因對齊
              </UButton>
            </div>
          </div>

          <!-- Slider 1: Monitoring -->
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-medium text-slate-700 dark:text-stone-300">1. 監控抓包機率（監視器／稽核）</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ monitoringPct }}%</span>
            </div>
            <USlider v-model="monitoringPct" :min="5" :max="80" :step="5" color="primary" />
            <p class="text-xs text-slate-500 dark:text-stone-400">
              監控越嚴密，偷懶被開除的機率越高，但企業的監控成本（設備與稽核人力）也會以平方快速上升。
            </p>
          </div>

          <!-- Slider 2: Efficiency Wage -->
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-medium text-slate-700 dark:text-stone-300">2. 效率工資溢酬（高於市場均薪 $2,000）</span>
              <span class="font-mono font-bold text-amber-700 dark:text-amber-300">+${{ efficiencyPremium }}</span>
            </div>
            <USlider v-model="efficiencyPremium" :min="0" :max="700" :step="50" color="secondary" />
            <p class="text-xs text-slate-500 dark:text-stone-400">
              薪水高於市場水準時，員工一旦被抓包解僱就找不到同樣高薪的工作，偷懶的代價變大。
            </p>
          </div>

          <!-- Slider 3: Delayed Bonus -->
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-medium text-slate-700 dark:text-stone-300">3. 遞延報酬（年終獎金／年資加薪）</span>
              <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">+${{ delayedBonus }}</span>
            </div>
            <USlider v-model="delayedBonus" :min="0" :max="800" :step="50" color="success" />
            <p class="text-xs text-slate-500 dark:text-stone-400">
              將部分薪資延後發放，若中途偷懶被開除就會全數喪失這筆獎金。
            </p>
          </div>
        </div>

        <!-- KPI Summary -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">偷懶被抓預期損失</div>
            <div class="text-lg font-bold font-mono text-indigo-700 dark:text-indigo-300 mt-0.5">
              ${{ result.expectedPenalty }}
            </div>
            <div class="text-[11px] text-slate-500 dark:text-stone-400">需 ≥ 努力成本 $300</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">雇主預期淨利</div>
            <div
              class="text-lg font-bold font-mono mt-0.5"
              :class="result.firmExpectedProfit >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'"
            >
              ${{ result.firmExpectedProfit }}
            </div>
            <div class="text-[11px] text-slate-500 dark:text-stone-400">
              含監控成本 ${{ result.monitoringCost }}
            </div>
          </div>
        </div>
      </div>

      <!-- SVG Chart & Diagnosis -->
      <div class="lg:col-span-7 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">
              代理人預期效用對照（認真工作 vs. 偷懶摸魚）
            </span>
            <UBadge
              :color="result.willWork ? 'success' : 'error'"
              variant="subtle"
              size="sm"
            >
              {{ result.willWork ? '誘因對齊：員工選擇認真工作' : '道德風險：員工選擇偷懶摸魚' }}
            </UBadge>
          </div>

          <svg
            viewBox="0 0 420 220"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="代理人認真工作與偷懶的預期效用長條圖"
          >
            <!-- Grid lines -->
            <line x1="56" y1="30" x2="396" y2="30" stroke="var(--econ-svg-grid)" stroke-dasharray="4 4" />
            <line x1="56" y1="80" x2="396" y2="80" stroke="var(--econ-svg-grid)" stroke-dasharray="4 4" />
            <line x1="56" y1="130" x2="396" y2="130" stroke="var(--econ-svg-grid)" stroke-dasharray="4 4" />
            <line x1="56" y1="180" x2="396" y2="180" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
            <line x1="56" y1="22" x2="56" y2="180" stroke="var(--econ-svg-muted)" stroke-width="1.5" />

            <!-- Y-axis labels -->
            <text x="48" y="34" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">$3,600</text>
            <text x="48" y="84" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">$2,400</text>
            <text x="48" y="134" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">$1,200</text>
            <text x="48" y="183" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">$0</text>

            <!-- Bar 1: Work Hard -->
            <rect
              x="108"
              :y="180 - barHeight(result.workUtility)"
              width="86"
              :height="barHeight(result.workUtility)"
              rx="6"
              :fill="result.willWork ? '#10b981' : '#94a3b8'"
            />
            <text
              x="151"
              :y="172 - barHeight(result.workUtility)"
              text-anchor="middle"
              class="fill-slate-800 dark:fill-stone-200 text-[12px] font-bold"
            >
              ${{ result.workUtility }}
            </text>
            <text x="151" y="199" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 text-[12px] font-semibold">
              認真工作效用
            </text>
            <text x="151" y="213" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">
              (總薪資 − 努力成本)
            </text>

            <!-- Bar 2: Shirk -->
            <rect
              x="252"
              :y="180 - barHeight(result.shirkExpectedUtility)"
              width="86"
              :height="barHeight(result.shirkExpectedUtility)"
              rx="6"
              :fill="result.willWork ? '#94a3b8' : '#f43f5e'"
            />
            <text
              x="295"
              :y="172 - barHeight(result.shirkExpectedUtility)"
              text-anchor="middle"
              class="fill-slate-800 dark:fill-stone-200 text-[12px] font-bold"
            >
              ${{ result.shirkExpectedUtility }}
            </text>
            <text x="295" y="199" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 text-[12px] font-semibold">
              偷懶預期效用
            </text>
            <text x="295" y="213" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">
              (省力但有 {{ monitoringPct }}% 風險)
            </text>
          </svg>
        </div>

        <UAlert
          :color="result.willWork ? 'success' : 'error'"
          variant="soft"
          :icon="result.willWork ? 'i-lucide-check-circle-2' : 'i-lucide-alert-triangle'"
          :title="
            result.willWork
              ? `防偷懶成功！認真工作比偷懶多出 $${result.netWorkIncentive} 預期效用`
              : `防偷懶失敗！偷懶比認真工作多出 $${Math.abs(result.netWorkIncentive)} 預期效用`
          "
          :description="
            result.willWork
              ? '當「抓包機率 × (效率工資溢酬 + 遞延獎金)」大於努力成本 ($300)，代理人會理性選擇努力工作。試著調整組合，看看如何在不花太多監控成本下維持高淨利！'
              : '目前的懲罰誘因不足。試著提高「監控機率」、「效率工資」或「遞延獎金」，讓偷懶被開除的預期損失超過 $300。'
          "
        />
      </div>
    </div>

    <!-- Real-world & Corporate Governance Tabs -->
    <div class="pt-2 border-t border-stone-200 dark:border-stone-800 space-y-3">
      <div class="text-sm font-semibold text-slate-800 dark:text-stone-200">
        走出咖啡店：道德風險如何出現在保險、公共政策與現代企業？
      </div>
      <UTabs v-model="scenarioTab" :items="scenarioItems" color="primary" variant="pill">
        <template #content="{ item }">
          <div class="mt-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-2 leading-relaxed">
            <template v-if="item.value === 'workplace'">
              <p>
                <strong>雇主與員工：</strong>除了裝設監視器與績效考核，許多公司會刻意支付「高於市場均衡的效率工資」，並設計年終獎金或隨年資遞增的薪資結構。員工年紀越長薪水越高，不只反映經驗累積，也是企業降低道德風險的策略。
              </p>
            </template>
            <template v-else-if="item.value === 'insurance'">
              <p>
                <strong>保險公司（委託人）與投保屋主（代理人）：</strong>買了全額火災保險的屋主，往往會買太少滅火器——因為買滅火器的錢由屋主自付，但降低火災損失的好處卻多半歸保險公司。因此保險公司常在合約中強制要求加裝煙霧偵測器或滅火設備。
              </p>
            </template>
            <template v-else-if="item.value === 'flood'">
              <p>
                <strong>政府與河岸住戶：</strong>家庭可能為了美麗的河岸風景而在高淹水風險區蓋房子，因為他們知道萬一淹水，政府會負擔大筆救災補助。政府雖可劃設禁建區，但仍難以完全掌握每個家庭承擔的風險。
              </p>
            </template>
            <template v-else>
              <p>
                <strong>公司治理（所有權與經營權分離）：</strong>在大型股份有限公司裡，<strong>股東</strong>是委託人，<strong>專業經理人（CEO）</strong>是代理人。經理人可能追求豪華辦公室、私人飛機或盲目擴張商業帝國，而非幫股東極大化利潤。
              </p>
              <p>
                雖然<strong>董事會</strong>負責監督經理人並發放績效獎金與股票選擇權（Stock Options），但董事本身也是股東的代理人！一旦董事會與管理層關係過於親密、怠於監督，就可能爆發如安隆（Enron）、泰科（Tyco）與世界通訊（WorldCom）等掏空股東利益的重大醜聞。
              </p>
            </template>
          </div>
        </template>
      </UTabs>
    </div>
  </section>
</template>
