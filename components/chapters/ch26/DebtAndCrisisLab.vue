<script setup lang="ts">
import { computed, ref } from 'vue'
import { US_DEBT_HISTORY_POINTS, US_DEBT_MILESTONES } from '~/utils/ch26Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Debt History Interactive Chart
const selectedMilestoneId = ref(US_DEBT_MILESTONES[4]!.id) // WWII 107% peak default
const selectedMilestone = computed(
  () => US_DEBT_MILESTONES.find((m) => m.id === selectedMilestoneId.value) ?? US_DEBT_MILESTONES[0]!
)

function selectMilestone(id: string) {
  selectedMilestoneId.value = id
  emit('complete')
}

const svg = { w: 460, h: 230, padL: 46, padR: 20, padT: 22, padB: 36 }
const plotW = svg.w - svg.padL - svg.padR
const plotH = svg.h - svg.padT - svg.padB

const minYear = 1790
const maxYear = 2012
const maxPct = 120

const toX = (yr: number) => svg.padL + ((yr - minYear) / (maxYear - minYear)) * plotW
const toY = (pct: number) => svg.padT + plotH - (pct / maxPct) * plotH

const debtPolyline = US_DEBT_HISTORY_POINTS.map(
  (p) => `${toX(p.year).toFixed(1)},${toY(p.debtToGdpPct).toFixed(1)}`
).join(' ')

const debtArea = `${svg.padL},${svg.padT + plotH} ${debtPolyline} ${toX(maxYear).toFixed(1)},${svg.padT + plotH}`

// Financial Crisis 6-Stage Vicious Circle
interface CrisisStage {
  step: number
  title: string
  titleEn: string
  description: string
  example2008: string
}

const crisisStages: CrisisStage[] = [
  {
    step: 1,
    title: '資產價格大幅下跌',
    titleEn: 'Large Decline in Asset Prices',
    description: '某類主要資產經歷繁榮泡沫後價格急劇重挫，引爆金融體系的第一張骨牌。',
    example2008: '2008–2009 年美國房價在短短數年間暴跌約 30%，創下 1930 年代以來最大跌幅。'
  },
  {
    step: 2,
    title: '金融機構資不抵債',
    titleEn: 'Insolvencies at Financial Institutions',
    description: '持有大量相關抵押貸款的銀行與金融機構，因借款人大規模違約而面臨破產危機。',
    example2008: '大批屋主停止償還房貸，押注房市的投資銀行與金融機構相繼倒閉或瀕臨破產。'
  },
  {
    step: 3,
    title: '對金融機構信心崩潰',
    titleEn: 'Decline in Confidence',
    description: '未受存款保險保障的存戶與企業擔心下一家倒閉的就是自己往來的銀行，急忙擠兌提款。',
    example2008: '面對提領潮，銀行被迫折價「大拍賣（Fire-Sale）」資產並全面緊縮放款。'
  },
  {
    step: 4,
    title: '信用緊縮',
    titleEn: 'Credit Crunch',
    description: '即使企業手握極具獲利潛力的好計畫，也借不到資金，金融體系失去媒合儲蓄與投資的功能。',
    example2008: '中小企業與家庭難以取得貸款，正常投資與消費融資全面凍結。'
  },
  {
    step: 5,
    title: '總體經濟衰退',
    titleEn: 'Economic Downturn',
    description: '投資與商品總需求大幅下滑，導致國民所得萎縮、企業裁員、失業率攀升。',
    example2008: '美國與全球主要經濟體陷入深度衰退，財政赤字同步飆升。'
  },
  {
    step: 6,
    title: '惡性循環回頭加劇',
    titleEn: 'Vicious Circle',
    description: '經濟衰退進一步壓低企業獲利與資產價值，回頭觸發第 1 階段，金融危機與經濟衰退互相強化。',
    example2008: '唯有待金融機構逐步修復體質（常搭配政府政策協助），金融中介功能才會重新恢復。'
  }
]

const activeStage = ref(1)

function setStage(step: number) {
  activeStage.value = step
  emit('complete')
}

function nextStage() {
  activeStage.value = activeStage.value >= 6 ? 1 : activeStage.value + 1
  emit('complete')
}

const currentCrisisStage = computed(() => crisisStages[activeStage.value - 1] ?? crisisStages[0]!)
</script>

<template>
  <section
    id="sec-debt-crisis"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div>
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
        歷史實證與風險 · 政府債務與金融危機
      </div>
      <h2 class="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
        百年國債軌跡與金融危機六階段骨牌
      </h2>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 政府負債一定很可怕嗎？金融體系失靈又會怎樣？
      </div>
      衡量一個政府負債沉不沉重，經濟學家最常看的是<strong>「政府債務占 GDP 比率（Debt-to-GDP Ratio）」</strong>——因為 GDP 大致代表國家的稅基規模。回顧超過兩百年的美國國債歷史，你會發現戰爭、減稅與經濟衰退如何大幅改寫財政軌跡；而當金融體系本身陷入危機時，儲蓄流向投資的橋樑甚至會突然中斷。
    </div>

    <!-- Part A: U.S. Debt to GDP History -->
    <div class="mt-5 space-y-4">
      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="m in US_DEBT_MILESTONES"
          :key="m.id"
          size="xs"
          :color="selectedMilestoneId === m.id ? 'primary' : 'neutral'"
          :variant="selectedMilestoneId === m.id ? 'solid' : 'soft'"
          @click="selectMilestone(m.id)"
        >
          {{ m.year }} {{ m.label }}
        </UButton>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="text-xs font-bold text-slate-700 dark:text-stone-300 mb-2">
            美國聯邦政府債務占 GDP 比率（1790–2012，點擊圓點切換時期）
          </div>
          <svg :viewBox="`0 0 ${svg.w} ${svg.h}`" class="w-full h-auto max-w-full select-none" role="img" aria-label="美國聯邦政府債務占GDP比率歷史走勢圖">
            <!-- Horizontal grid lines -->
            <g v-for="pct in [0, 40, 80, 120]" :key="pct">
              <line
                :x1="svg.padL"
                :y1="toY(pct)"
                :x2="svg.w - svg.padR"
                :y2="toY(pct)"
                stroke="var(--econ-svg-grid-slate)"
                stroke-width="1"
              />
              <text :x="svg.padL - 8" :y="toY(pct) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted-slate)">
                {{ pct }}%
              </text>
            </g>

            <!-- Year ticks -->
            <g v-for="yr in [1790, 1830, 1870, 1910, 1950, 1990, 2010]" :key="yr">
              <text :x="toX(yr)" :y="svg.h - 10" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted-slate)">
                {{ yr }}
              </text>
            </g>

            <!-- Area & Line -->
            <polygon :points="debtArea" fill="#6366f1" opacity="0.12" />
            <polyline :points="debtPolyline" fill="none" stroke="#e11d48" stroke-width="2.5" stroke-linejoin="round" />

            <!-- Clickable Milestone Dots -->
            <g
              v-for="m in US_DEBT_MILESTONES"
              :key="m.id"
              class="cursor-pointer"
              @click="selectMilestone(m.id)"
            >
              <circle
                :cx="toX(m.year)"
                :cy="toY(m.debtToGdpPct)"
                :r="selectedMilestoneId === m.id ? 6.5 : 4.5"
                :fill="selectedMilestoneId === m.id ? '#4f46e5' : '#ffffff'"
                stroke="#4f46e5"
                stroke-width="2.2"
              />
            </g>

            <!-- Selected Callout -->
            <text
              :x="Math.min(svg.w - 75, Math.max(svg.padL + 45, toX(selectedMilestone.year)))"
              :y="Math.max(16, toY(selectedMilestone.debtToGdpPct) - 12)"
              text-anchor="middle"
              font-size="11"
              font-weight="700"
              fill="var(--econ-svg-indigo-text)"
            >
              {{ selectedMilestone.year }}：{{ selectedMilestone.debtToGdpPct }}%
            </text>
          </svg>
        </div>

        <div class="lg:col-span-5 space-y-3">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <UBadge color="primary" variant="solid" size="sm">
                {{ selectedMilestone.year }} 年
              </UBadge>
              <span class="font-mono text-sm font-extrabold text-rose-700 dark:text-rose-300">
                債務／GDP ≈ {{ selectedMilestone.debtToGdpPct }}%
              </span>
            </div>
            <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
              {{ selectedMilestone.label }}
            </h3>
            <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
              {{ selectedMilestone.summary }}
            </p>
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-indigo-100 dark:border-indigo-900/60 p-2.5 text-xs text-indigo-900 dark:text-indigo-200 leading-relaxed">
              <strong>經濟學啟示：</strong>{{ selectedMilestone.lesson }}
            </div>
          </div>

          <UAlert
            color="neutral"
            variant="soft"
            icon="i-lucide-shield-check"
            title="為何經濟學家認為「戰時舉債」相對合理？"
            description="第一，維持「稅率平滑（Tax Smoothing）」，避免戰時劇烈加稅嚴重扭曲經濟效率；第二，體現「世代公平」，讓同樣享有和平成果的未來世代共同分攤部分國防成本。"
          />
        </div>
      </div>
    </div>

    <!-- Part B: Financial Crisis 6-Stage Vicious Circle -->
    <div class="mt-6 rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/30 dark:bg-rose-950/25 p-4 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <div class="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
            系統性風險 · 金融危機（Financial Crises）
          </div>
          <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 mt-0.5">
            金融危機六階段惡性循環
          </h3>
        </div>
        <UButton
          size="xs"
          color="error"
          variant="soft"
          icon="i-lucide-play"
          @click="nextStage"
        >
          推進下一階段 ({{ activeStage }}/6)
        </UButton>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        <button
          v-for="stage in crisisStages"
          :key="stage.step"
          type="button"
          class="text-left rounded-xl border p-3 transition-all cursor-pointer"
          :class="
            activeStage === stage.step
              ? 'border-rose-500 bg-white dark:bg-stone-900 shadow-sm ring-2 ring-rose-200 dark:ring-rose-800'
              : 'border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-stone-900/70 hover:border-rose-300 dark:hover:border-rose-700'
          "
          @click="setStage(stage.step)"
        >
          <div class="flex items-center gap-2">
            <span
              class="inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold shrink-0"
              :class="activeStage === stage.step ? 'bg-rose-600 text-white' : 'bg-stone-200 dark:bg-stone-700 text-slate-700 dark:text-stone-300'"
            >
              {{ stage.step }}
            </span>
            <span class="text-xs sm:text-sm font-bold text-slate-900 dark:text-stone-100">
              {{ stage.title }}
            </span>
          </div>
          <div class="mt-1 text-[11px] text-slate-500 dark:text-stone-400 pl-8">
            {{ stage.titleEn }}
          </div>
        </button>
      </div>

      <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-white dark:bg-stone-900 p-4 space-y-2">
        <div class="flex flex-wrap items-center gap-2">
          <UBadge color="error" variant="solid" size="sm">
            階段 {{ currentCrisisStage.step }} / 6
          </UBadge>
          <span class="text-sm font-bold text-slate-900 dark:text-stone-100">
            {{ currentCrisisStage.title }}（{{ currentCrisisStage.titleEn }}）
          </span>
        </div>
        <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
          {{ currentCrisisStage.description }}
        </p>
        <div class="rounded-lg bg-rose-50/70 dark:bg-rose-950/35 border border-rose-100 dark:border-rose-900/60 p-2.5 text-xs text-rose-900 dark:text-rose-200 leading-relaxed">
          <strong>2008–2009 金融海嘯實例：</strong>{{ currentCrisisStage.example2008 }}
        </div>
      </div>
    </div>
  </section>
</template>
