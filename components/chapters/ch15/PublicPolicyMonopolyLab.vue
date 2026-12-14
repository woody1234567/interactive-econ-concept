<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  formatCh15Currency,
  solveNaturalMonopolyRegulation,
  type RegulationMode
} from '~/utils/ch15Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const hasInteracted = ref(false)
const markDone = () => {
  if (!hasInteracted.value) {
    hasInteracted.value = true
    emit('complete')
  }
}

// Part 1: Natural Monopoly Regulation Dilemma
const regMode = ref<RegulationMode>('mc-pricing')
const regResult = computed(() => solveNaturalMonopolyRegulation(regMode.value, 1200, 10, 100))

// SVG for Natural Monopoly Regulation (viewBox 0 0 420 255, Q: 0..105, P: 0..105)
const rBox = { left: 48, right: 396, top: 18, bottom: 218 }
const mapRX = (q: number) => rBox.left + (Math.min(105, Math.max(0, q)) / 105) * (rBox.right - rBox.left)
const mapRY = (p: number) => rBox.bottom - (Math.min(105, Math.max(0, p)) / 105) * (rBox.bottom - rBox.top)

const natAtcPath = computed(() => {
  const pts: string[] = []
  for (let q = 14; q <= 102; q += 2) {
    const atc = 10 + 1200 / q
    if (atc <= 102) {
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${mapRX(q).toFixed(1)} ${mapRY(atc).toFixed(1)}`)
    }
  }
  return pts.join(' ')
})

const regAlert = computed(() => {
  if (regMode.value === 'unregulated') {
    return {
      color: 'warning' as const,
      title: '放任不管：獨佔高價 $55，造成 $1,012.50 無謂損失',
      desc: '廠商按 MR = MC 只供應 45 單位，雖賺取 $825 利潤，但消費者負擔沉重且社會產量只有最適水準的一半。'
    }
  }
  if (regMode.value === 'mc-pricing') {
    return {
      color: 'error' as const,
      title: '邊際成本定價兩難（P = MC = $10）：無謂損失為 $0，但廠商虧損 $1,200！',
      desc: '自然獨佔的 ATC 持續下降，因此 MC 永遠低於 ATC。強迫廠商照 MC 定價會讓它倒閉退出；政府若改用稅收補貼虧損，課稅本身又會製造新的無謂損失！'
    }
  }
  return {
    color: 'primary' as const,
    title: '平均成本定價（P = ATC ≈ $26.28）：廠商零經濟利潤，但仍有兩大缺點',
    desc: '折衷方案讓廠商剛好收支平衡不需政府補貼，但 (1) 售價仍高於 MC，殘留 $132.50 無謂損失；(2) 若廠商知道降成本會被主管機關跟著降價，便失去提高效率的誘因！'
  }
})

// Part 2: Four Public Policies Tabs
const policyTab = ref('antitrust')
const policyTabs = [
  { label: '1. 反托拉斯法', value: 'antitrust', icon: 'i-lucide-gavel' },
  { label: '2. 價格管制', value: 'regulation', icon: 'i-lucide-sliders-horizontal' },
  { label: '3. 公營事業', value: 'public', icon: 'i-lucide-landmark' },
  { label: '4. 無為而治', value: 'nothing', icon: 'i-lucide-hand' }
]

const policyDetails: Record<string, { title: string; pros: string; cons: string }> = {
  antitrust: {
    title: '以反托拉斯法（Antitrust Laws）促進競爭',
    pros: '透過謝爾曼法（1890）與克萊頓法（1914），政府可阻止壟斷性併購（如擋下微軟收購 Intuit）、拆分巨頭（如 1984 年拆分 AT&T）並禁止同業聯合定價。',
    cons: '部分企業合併其實是為了共享行政資源與降低成本（稱為「綜效 Synergies」）；政府官員未必能準確分辨哪起併購利大於弊。'
  },
  regulation: {
    title: '管制自然獨佔的定價行為',
    pros: '常見於水、電等公用事業，避免自然獨佔者利用民生必需品漫天喊價。',
    cons: '面臨「MC 定價導致虧損」與「ATC 定價殘留無謂損失」的兩難，且容易削弱廠商主動降低成本的誘因。'
  },
  public: {
    title: '由政府直接經營（公營事業 Public Ownership）',
    pros: '許多國家由政府直接經營自來水、電力或郵政（如美國郵政 USPS），免去監管私人獨佔者的資訊不對稱。',
    cons: '經濟學家通常較偏好民營：私人業主為了利潤會嚴控成本、撤換失職經理；公營體系缺乏利潤誘因，選民只能靠緩慢的政治選票監督。'
  },
  nothing: {
    title: '無為而治（Doing Nothing）',
    pros: '諾貝爾獎得主 George Stigler 指出，現實中所有政府干預都不完美，若市場失靈幅度很小，不干預反而能避免更嚴重的「政治失靈」。',
    cons: '若面對真正缺乏替代品的強大獨佔者，完全放任仍會造成顯著的高價與無謂損失。'
  }
}
const currentPolicy = computed(() => policyDetails[policyTab.value] ?? policyDetails.antitrust!)

// Part 3: Competition vs Monopoly Summary Table
const comparisonRows = [
  { metric: '廠商核心目標', comp: '利潤極大化', mono: '利潤極大化', same: true },
  { metric: '利潤極大化法則', comp: 'MR = MC', mono: 'MR = MC', same: true },
  { metric: '短期可否賺經濟利潤？', comp: '可以', mono: '可以', same: true },
  { metric: '市場廠商數量', comp: '眾多', mono: '唯一一家', same: false },
  { metric: '邊際收益與價格關係', comp: 'MR = P', mono: 'MR < P', same: false },
  { metric: '價格與邊際成本關係', comp: 'P = MC', mono: 'P > MC', same: false },
  { metric: '產量是否達社會福利極大？', comp: '是（無無謂損失）', mono: '否（產量過低、有 DWL）', same: false },
  { metric: '長期自由進出？', comp: '可以（長期經濟利潤 = 0）', mono: '不可（長期可維持正利潤）', same: false },
  { metric: '能否實行差別定價？', comp: '不能', mono: '可以', same: false }
]

const resetDefaults = () => {
  regMode.value = 'mc-pricing'
  policyTab.value = 'antitrust'
}
</script>

<template>
  <section
    id="sec-public-policy"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
          公共政策 · 管制兩難與市場結構總整理
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          5. 政府面對獨佔的四大政策與完全競爭總比較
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
    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 當政府想幫水電公司「訂出最公平的價格」
      </div>
      既然獨佔會少賣又賣貴，那政府直接規定自來水公司「照邊際成本定價（P = MC）」不就完美了嗎？試著點擊下方自然獨佔管制模擬器，你會發現一件出乎意料的事：在平均總成本持續下降的自然獨佔裡，強迫 P = MC 竟然會讓公司天天虧大錢！
    </div>

    <!-- Interactive 1: Natural Monopoly Regulation SVG -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5 space-y-2.5">
          <div class="text-xs font-bold text-slate-700 dark:text-stone-300">選擇政府對自然獨佔的管制方案</div>
          <div class="flex flex-wrap gap-2">
            <UButton
              size="xs"
              :color="regMode === 'unregulated' ? 'warning' : 'neutral'"
              :variant="regMode === 'unregulated' ? 'solid' : 'soft'"
              @click="regMode = 'unregulated'; markDone()"
            >
              不管制 (MR = MC)
            </UButton>
            <UButton
              size="xs"
              :color="regMode === 'mc-pricing' ? 'error' : 'neutral'"
              :variant="regMode === 'mc-pricing' ? 'solid' : 'soft'"
              @click="regMode = 'mc-pricing'; markDone()"
            >
              邊際成本定價 (P = MC)
            </UButton>
            <UButton
              size="xs"
              :color="regMode === 'atc-pricing' ? 'primary' : 'neutral'"
              :variant="regMode === 'atc-pricing' ? 'solid' : 'soft'"
              @click="regMode = 'atc-pricing'; markDone()"
            >
              平均成本定價 (P = ATC)
            </UButton>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">管制售價 / 產量</div>
            <div class="text-base font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">
              {{ formatCh15Currency(regResult.price, 1) }} / {{ regResult.quantity }} 單位
            </div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">廠商盈虧（ATC={{ formatCh15Currency(regResult.atc, 1) }}）</div>
            <div
              class="text-base font-bold mt-0.5"
              :class="regResult.profit > 0 ? 'text-emerald-700 dark:text-emerald-300' : regResult.profit < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-800 dark:text-stone-200'"
            >
              {{ formatCh15Currency(regResult.profit) }}
            </div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">無謂損失 DWL</div>
            <div class="text-base font-bold text-rose-600 dark:text-rose-400 mt-0.5">{{ formatCh15Currency(regResult.deadweightLoss, 1) }}</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">所需政府補貼</div>
            <div class="text-base font-bold text-amber-700 dark:text-amber-300 mt-0.5">{{ formatCh15Currency(regResult.subsidyNeeded) }}</div>
          </div>
        </div>

        <UAlert
          :color="regAlert.color"
          variant="subtle"
          icon="i-lucide-scale"
          :title="regAlert.title"
          :description="regAlert.desc"
        />
      </div>

      <div class="lg:col-span-7 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 min-w-0">
        <svg viewBox="0 0 420 255" class="w-full h-auto max-w-full select-none" role="img" aria-label="自然獨佔價格管制兩難圖">
          <!-- Loss box when P = MC -->
          <rect
            v-if="regMode === 'mc-pricing'"
            :x="rBox.left"
            :y="mapRY(regResult.atc)"
            :width="Math.max(0, mapRX(regResult.quantity) - rBox.left)"
            :height="Math.max(0, mapRY(regResult.price) - mapRY(regResult.atc))"
            fill="#f43f5e"
            fill-opacity="0.28"
            stroke="#e11d48"
            stroke-width="1"
          />

          <!-- Profit box when unregulated -->
          <rect
            v-if="regMode === 'unregulated'"
            :x="rBox.left"
            :y="mapRY(regResult.price)"
            :width="Math.max(0, mapRX(regResult.quantity) - rBox.left)"
            :height="Math.max(0, mapRY(regResult.atc) - mapRY(regResult.price))"
            fill="#10b981"
            fill-opacity="0.22"
            stroke="#059669"
            stroke-width="1"
          />

          <!-- Axes -->
          <line :x1="rBox.left" :y1="rBox.top" :x2="rBox.left" :y2="rBox.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <line :x1="rBox.left" :y1="rBox.bottom" :x2="rBox.right" :y2="rBox.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <text :x="(rBox.left + rBox.right) / 2" y="246" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">產量 Q</text>

          <!-- Demand, MR, MC, ATC -->
          <line :x1="mapRX(0)" :y1="mapRY(100)" :x2="mapRX(100)" :y2="mapRY(0)" stroke="#2563eb" stroke-width="2.4" />
          <line :x1="mapRX(0)" :y1="mapRY(100)" :x2="mapRX(50)" :y2="mapRY(0)" stroke="#fca5a5" stroke-width="1.8" stroke-dasharray="4 3" />
          <line :x1="rBox.left" :x2="rBox.right" :y1="mapRY(10)" :y2="mapRY(10)" stroke="#dc2626" stroke-width="2.2" />
          <path :d="natAtcPath" fill="none" stroke="#0d9488" stroke-width="2.5" />

          <!-- Active point guides -->
          <line :x1="rBox.left" :y1="mapRY(regResult.price)" :x2="mapRX(regResult.quantity)" :y2="mapRY(regResult.price)" stroke="#4f46e5" stroke-dasharray="4 3" />
          <line :x1="mapRX(regResult.quantity)" :y1="mapRY(Math.max(regResult.price, regResult.atc))" :x2="mapRX(regResult.quantity)" :y2="rBox.bottom" stroke="#4f46e5" stroke-dasharray="4 3" />
          <circle :cx="mapRX(regResult.quantity)" :cy="mapRY(regResult.price)" r="5.5" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />

          <text v-if="regMode === 'mc-pricing'" :x="mapRX(38)" :y="mapRY(16.5)" class="fill-rose-800 dark:fill-rose-300 text-[11px] font-bold">
            虧損面積 (-$1,200)
          </text>
          <text :x="rBox.right - 6" :y="mapRY(25)" text-anchor="end" class="fill-teal-700 dark:fill-teal-300 text-[11px] font-bold">ATC</text>
          <text :x="rBox.right - 6" :y="mapRY(12)" text-anchor="end" class="fill-red-600 dark:fill-red-400 text-[11px] font-bold">MC=$10</text>
          <text :x="mapRX(92)" :y="mapRY(14)" class="fill-blue-700 dark:fill-blue-300 text-[11px] font-bold">D</text>
          <text :x="rBox.left - 6" :y="mapRY(regResult.price) + 4" text-anchor="end" class="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-bold">
            ${{ Math.round(regResult.price) }}
          </text>
        </svg>
      </div>
    </div>

    <!-- Interactive 2: Four Public Policies -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3">
      <div class="text-sm font-bold text-slate-900 dark:text-stone-100">
        政策工具箱：政府應對獨佔的四種路徑與利弊權衡
      </div>
      <UTabs v-model="policyTab" :items="policyTabs" color="primary" @update:model-value="markDone">
        <template #content>
          <div class="pt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-3.5">
              <div class="text-xs font-bold text-emerald-800 dark:text-emerald-300 mb-1">核心機制與優點（{{ currentPolicy.title }}）</div>
              <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">{{ currentPolicy.pros }}</p>
            </div>
            <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-3.5">
              <div class="text-xs font-bold text-rose-800 dark:text-rose-300 mb-1">現實挑戰與副作用</div>
              <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">{{ currentPolicy.cons }}</p>
            </div>
          </div>
        </template>
      </UTabs>
    </div>

    <!-- Summary Comparison Table: Competition vs Monopoly -->
    <div class="space-y-2.5">
      <div class="text-sm font-bold text-slate-900 dark:text-stone-100">
        總整理：完全競爭市場 vs. 獨佔市場完整對照
      </div>
      <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900">
        <table class="w-full text-xs sm:text-sm text-left border-collapse">
          <thead class="bg-stone-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300">
            <tr>
              <th class="px-3 py-2.5 font-semibold">比較項目</th>
              <th class="px-3 py-2.5 font-semibold">完全競爭（Competition）</th>
              <th class="px-3 py-2.5 font-semibold">獨佔（Monopoly）</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-100 dark:divide-stone-800">
            <tr
              v-for="row in comparisonRows"
              :key="row.metric"
              :class="row.same ? 'bg-indigo-50/30 dark:bg-indigo-950/30' : 'bg-white dark:bg-stone-900'"
            >
              <td class="px-3 py-2 font-semibold text-slate-800 dark:text-stone-200">
                {{ row.metric }}
                <UBadge v-if="row.same" color="primary" variant="soft" size="xs" class="ml-1">相同</UBadge>
              </td>
              <td class="px-3 py-2 text-slate-700 dark:text-stone-300">{{ row.comp }}</td>
              <td class="px-3 py-2 text-slate-700 dark:text-stone-300">{{ row.mono }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
