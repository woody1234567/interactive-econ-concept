<script setup lang="ts">
import { computeTrafficLightCBA, formatCh11Currency } from '~/utils/ch11Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const projectCost = ref(10_000)
const baselineRiskPct = ref(1.6)
const postRiskPct = ref(1.1)
const vslMillions = ref(10)

watch(baselineRiskPct, (newBase) => {
  if (postRiskPct.value > newBase) {
    postRiskPct.value = newBase
  }
})

const cba = computed(() =>
  computeTrafficLightCBA({
    projectCost: projectCost.value,
    baselineRiskPct: baselineRiskPct.value,
    postRiskPct: postRiskPct.value,
    vslMillions: vslMillions.value
  })
)

// SVG coordinate mapping: X = Risk Reduction (0% to 1.5%), Y = Dollars ($0 to $120,000)
const maxRiskX = 1.5
const maxDollarsY = 120_000

function xToSvg(riskPct: number): number {
  const clamped = Math.min(maxRiskX, Math.max(0, riskPct))
  return 56 + (clamped / maxRiskX) * 320
}

function yToSvg(dollars: number): number {
  const clamped = Math.min(maxDollarsY, Math.max(0, dollars))
  return 184 - (clamped / maxDollarsY) * 148
}

// Benefit line: y = (x / 100) * vslDollars
const benefitLineEnd = computed(() => {
  const yAtMaxX = (maxRiskX / 100) * cba.value.vslDollars
  if (yAtMaxX <= maxDollarsY) {
    return { x: xToSvg(maxRiskX), y: yToSvg(yAtMaxX) }
  }
  const xAtMaxY = (maxDollarsY / cba.value.vslDollars) * 100
  return { x: xToSvg(xAtMaxY), y: yToSvg(maxDollarsY) }
})

function resetLab() {
  projectCost.value = 10_000
  baselineRiskPct.value = 1.6
  postRiskPct.value = 1.1
  vslMillions.value = 10
}

function onInteract() {
  emit('complete')
}

const valuationMethods = [
  {
    id: 'infinite',
    title: '方法一：生命是「無價（無限大）」的',
    badge: '直覺但不可行',
    badgeColor: 'error' as const,
    summary:
      '如果生命價值真的是無限大，社會就應該在每一個轉角都裝紅綠燈、強制所有人都開滿載頂級安全氣囊的重型防彈車——但現實中無論政府或個人，都會為了省錢或便利而承擔微小的生命風險。'
  },
  {
    id: 'earnings',
    title: '方法二：計算「一生原本能賺到的總所得」',
    badge: '法院偶用 · 有盲點',
    badgeColor: 'warning' as const,
    summary:
      '部分侵權賠償官司會採用此法，但經濟學家批評它忽略了生命的其他機會成本——照這個公式，退休長輩或身心障礙者的生命價值豈不是趨近於零？這顯然荒謬。'
  },
  {
    id: 'vsl',
    title: '方法三：觀察人們願意承擔的風險與薪資補償（統計生命價值 VSL）',
    badge: '經濟學主流估算 · 約 $1,000 萬',
    badgeColor: 'success' as const,
    summary:
      '比較高風險職業（如高空建築工人）與低風險辦公室工作在相同學經歷下的薪資差異，可推算出人們為了降低微小死亡機率願意支付多少代價。實證研究估算出的統計生命價值約為 $1,000 萬美元。'
  }
]
</script>

<template>
  <section
    id="sec-cost-benefit"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">公共決策 · 成本效益分析</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">Cost–Benefit Analysis</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          一條人命值多少錢？沒有市場價格時，政府怎麼算帳？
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
    <div class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 鎮議員的紅綠燈預算審查
      </div>
      想像你剛當選小鎮鎮議員，鎮上的交通工程師帶著一份提案來找你：某個目前只有停車標誌的路口，只要花 <strong>$10,000</strong> 裝設並維護一座紅綠燈，就能把號誌使用壽命內發生致命車禍的風險從 <strong>1.6%</strong> 降到 <strong>1.1%</strong>（降低 0.5 個百分點）。工程成本是用「美元」衡量，但效益卻是「拯救生命的可能性」——要做出理性決策，我們必須進行<strong>成本效益分析（Cost–Benefit Analysis）</strong>，將兩者換算成同一種單位。
    </div>

    <!-- Interactive Calculator + SVG -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Sliders -->
      <div class="lg:col-span-5 space-y-4 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-stone-300">
            <span>紅綠燈建設與維護總成本</span>
            <span class="font-bold text-amber-700 dark:text-amber-300">{{ formatCh11Currency(projectCost) }}</span>
          </div>
          <USlider v-model="projectCost" :min="5000" :max="100000" :step="5000" color="secondary" @update:model-value="onInteract" />
        </div>

        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-stone-300">
            <span>安裝前致命車禍風險</span>
            <span class="font-bold text-rose-700 dark:text-rose-300">{{ baselineRiskPct.toFixed(1) }}%</span>
          </div>
          <USlider v-model="baselineRiskPct" :min="0.5" :max="2.5" :step="0.1" color="error" @update:model-value="onInteract" />
        </div>

        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-stone-300">
            <span>安裝後致命車禍風險</span>
            <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ postRiskPct.toFixed(1) }}%</span>
          </div>
          <USlider
            v-model="postRiskPct"
            :min="0"
            :max="baselineRiskPct"
            :step="0.1"
            color="success"
            @update:model-value="onInteract"
          />
        </div>

        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-stone-300">
            <span>統計生命價值（VSL）</span>
            <span class="font-bold text-indigo-700 dark:text-indigo-300">${{ vslMillions }} 百萬美元</span>
          </div>
          <USlider v-model="vslMillions" :min="2" :max="15" :step="1" color="primary" @update:model-value="onInteract" />
        </div>

        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 text-xs text-slate-600 dark:text-stone-400 space-y-1">
          <div>
            預期效益 = 風險降幅 <strong class="text-slate-900 dark:text-stone-100">{{ cba.riskReductionPct.toFixed(1) }}%</strong> ×
            <strong class="text-indigo-700 dark:text-indigo-300">${{ vslMillions }}M</strong>
          </div>
          <div>
            損益兩平所需最低風險降幅：<strong class="text-slate-900 dark:text-stone-100">{{ cba.breakEvenRiskReductionPct.toFixed(2) }}%</strong>
          </div>
        </div>
      </div>

      <!-- SVG Chart + Verdict -->
      <div class="lg:col-span-7 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg
            viewBox="0 0 410 220"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="紅綠燈成本效益分析與損益兩平邊界圖"
          >
            <!-- Grid lines -->
            <line x1="56" y1="36" x2="56" y2="184" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line x1="56" y1="184" x2="386" y2="184" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />

            <!-- Y axis ticks -->
            <text x="50" y="188" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10">$0</text>
            <text x="50" y="139" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10">$40k</text>
            <text x="50" y="90" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10">$80k</text>
            <text x="50" y="42" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10">$120k</text>

            <!-- X axis ticks -->
            <text x="56" y="200" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400" font-size="10">0%</text>
            <text x="163" y="200" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400" font-size="10">0.5%</text>
            <text x="269" y="200" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400" font-size="10">1.0%</text>
            <text x="376" y="200" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400" font-size="10">1.5%</text>
            <text x="220" y="216" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 font-semibold" font-size="11">
              致命事故風險降幅（百分點）
            </text>

            <!-- Cost horizontal line -->
            <line
              x1="56"
              :y1="yToSvg(projectCost)"
              x2="380"
              :y2="yToSvg(projectCost)"
              stroke="#d97706"
              stroke-width="2"
              stroke-dasharray="5 4"
            />
            <text
              x="378"
              :y="Math.max(46, yToSvg(projectCost) - 6)"
              text-anchor="end"
              class="fill-amber-700 dark:fill-amber-300 font-bold"
              font-size="11"
            >
              成本 {{ formatCh11Currency(projectCost) }}
            </text>

            <!-- Expected Benefit line -->
            <line
              x1="56"
              y1="184"
              :x2="benefitLineEnd.x"
              :y2="benefitLineEnd.y"
              stroke="#4f46e5"
              stroke-width="2.5"
            />
            <text
              :x="Math.min(370, benefitLineEnd.x - 4)"
              :y="Math.max(48, benefitLineEnd.y + 14)"
              text-anchor="end"
              class="fill-indigo-700 dark:fill-indigo-300 font-bold"
              font-size="11"
            >
              預期效益線
            </text>

            <!-- Current point guide lines -->
            <line
              :x1="xToSvg(cba.riskReductionPct)"
              y1="184"
              :x2="xToSvg(cba.riskReductionPct)"
              :y2="yToSvg(cba.expectedBenefit)"
              stroke="var(--econ-svg-muted-slate)"
              stroke-width="1.2"
              stroke-dasharray="3 3"
            />
            <circle
              :cx="xToSvg(cba.riskReductionPct)"
              :cy="yToSvg(cba.expectedBenefit)"
              r="6"
              :fill="cba.approved ? '#10b981' : '#e11d48'"
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="2"
            />
          </svg>
        </div>

        <!-- KPI Summary -->
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">預期社會效益</div>
            <div class="text-base sm:text-lg font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">
              {{ formatCh11Currency(cba.expectedBenefit) }}
            </div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">社會淨效益（效益 − 成本）</div>
            <div
              class="text-base sm:text-lg font-bold mt-0.5"
              :class="cba.netBenefit >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'"
            >
              {{ formatCh11Currency(cba.netBenefit) }}
            </div>
          </div>
          <div class="col-span-2 sm:col-span-1 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">建議決策</div>
            <div class="mt-1">
              <UBadge :color="cba.approved ? 'success' : 'error'" variant="solid" size="sm">
                {{ cba.approved ? '核准興建（效益 ≥ 成本）' : '暫緩／駁回（成本過高）' }}
              </UBadge>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Three Valuation Methods Comparison -->
    <div class="space-y-3">
      <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
        經濟學家如何估算「生命的隱含價值」？
      </h3>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div
          v-for="m in valuationMethods"
          :key="m.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-2"
        >
          <UBadge :color="m.badgeColor" variant="subtle" size="xs">{{ m.badge }}</UBadge>
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ m.title }}</div>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">{{ m.summary }}</p>
        </div>
      </div>
    </div>

    <UAlert
      color="warning"
      variant="subtle"
      icon="i-lucide-clipboard-x"
      title="為什麼公共建設的問卷調查往往不可靠？"
      description="購買私有財時，消費者會用「願不願意掏錢」誠實揭露價值；但免費公共建設（如新高速公路）沒有市場價格訊號。若只靠問卷詢問民眾，會使用公路的人有誘因「誇大好處」好讓工程通過，而受噪音影響的居民則有誘因「誇大損失」以阻止興建，因此成本效益分析充其量只能得到粗略近似值。"
    />
  </section>
</template>
