<script setup lang="ts">
import { computed, ref } from 'vue'
import { simulateFactorLinkage, formatCh18Currency } from '~/utils/ch18Economy'

const emit = defineEmits<{ (e: 'complete'): void }>()

type LinkageScenarioId = 'hurricane-ladders' | 'black-death' | 'capital-inflow'

interface LinkageScenario {
  id: LinkageScenarioId
  label: string
  shift: number
  primaryTitle: string
  primaryYLabel: string
  primaryXLabel: string
  secondaryTitle: string
  secondaryYLabel: string
  secondaryXLabel: string
  story: string
  takeaway: string
}

const scenarios: LinkageScenario[] = [
  {
    id: 'hurricane-ladders',
    label: '劇本一：颶風吹毀採果梯',
    shift: -45,
    primaryTitle: '主衝擊市場：採果梯（資本）',
    primaryYLabel: '梯子租金',
    primaryXLabel: '梯子數量 K',
    secondaryTitle: '連鎖受影響：採果工人（勞動）',
    secondaryYLabel: '工人週薪',
    secondaryXLabel: '工人數量 L',
    story: '一場猛烈颶風摧毀了鎮上大批採果梯，梯子供給驟降（S₁ → S₂），沒受災的梯子出租商因此能收取更高租金。但對工人而言，沒梯子可用讓每位採果工的邊際產量（MPL）大幅下滑，果園對工人的需求隨之左移（D₁ → D₂），壓低了採果工的工資。',
    takeaway: '資本供給減少 → 資本租金上升，但互補的勞動邊際產量下降 → 勞動需求左移、工資下跌。'
  },
  {
    id: 'black-death',
    label: '劇本二：14 世紀黑死病自然實驗',
    shift: -50,
    primaryTitle: '主衝擊市場：歐洲農工（勞動）',
    primaryYLabel: '農工工資',
    primaryXLabel: '勞動人數 L',
    secondaryTitle: '連鎖受影響：農地（土地）',
    secondaryYLabel: '土地租金',
    secondaryXLabel: '土地面積 T',
    story: '14 世紀中葉黑死病奪走了歐洲約三分之一的人口。倖存的農民因人手稀缺，邊際產量大幅躍升（邊際產量遞減反向運作），歷史證據顯示工資幾乎翻倍；但對地主來說，農地缺乏人手耕種，每單位土地的邊際產量暴跌，地租隨之腰斬 50% 以上！',
    takeaway: '勞動供給銳減 → 倖存勞工工資暴漲，但互補的土地邊際產量驟降 → 地主租金收入慘跌。'
  },
  {
    id: 'capital-inflow',
    label: '劇本三：外資來設汽車廠（資本流入）',
    shift: 45,
    primaryTitle: '主衝擊市場：廠房與設備（資本）',
    primaryYLabel: '資本租金',
    primaryXLabel: '資本存量 K',
    secondaryTitle: '連鎖受影響：本國勞工（勞動）',
    secondaryYLabel: '平均工資',
    secondaryXLabel: '勞動人數 L',
    story: '當海外車廠大舉前來興建現代化汽車組裝廠，國內資本供給增加（S₁ → S₂），既有資本的邊際報酬（資本租金）會下降；但本國勞工因此能搭配更先進的機械設備工作，勞動邊際產量（MPL）提高，勞動需求右移（D₁ → D₂），帶動平均工資上漲。',
    takeaway: '資本供給增加 → 資本租金下降，但互補的勞動生產力提升 → 勞工平均工資上升。'
  }
]

const activeScenarioId = ref<LinkageScenarioId>('hurricane-ladders')
const activeScenario = computed(
  () => scenarios.find(s => s.id === activeScenarioId.value) ?? scenarios[0]!
)

const sim = computed(() => simulateFactorLinkage(activeScenario.value.shift))

const sx = (q: number) => 46 + (Math.max(0, Math.min(200, q)) / 200) * 246
const sy = (p: number) => 204 - (Math.max(0, Math.min(1200, p)) / 1200) * 172

const dLine = (intercept: number) => {
  const q0 = Math.max(0, (intercept - 1160) / 5)
  const q1 = Math.min(200, intercept / 5)
  return {
    x1: sx(q0),
    y1: sy(intercept - 5 * q0),
    x2: sx(q1),
    y2: sy(Math.max(0, intercept - 5 * q1))
  }
}

const sLine = (intercept: number) => {
  const q0 = Math.max(0, (0 - intercept) / 4)
  const q1 = Math.min(200, (1160 - intercept) / 4)
  return {
    x1: sx(q0),
    y1: sy(Math.max(0, intercept + 4 * q0)),
    x2: sx(q1),
    y2: sy(Math.min(1160, intercept + 4 * q1))
  }
}

const baseD = computed(() => dLine(1000))
const baseS = computed(() => sLine(100))
const primaryCurS = computed(() => sLine(sim.value.primarySupplyIntercept))
const secondaryCurD = computed(() => dLine(sim.value.secondaryDemandIntercept))

function selectScenario(id: LinkageScenarioId) {
  activeScenarioId.value = id
  emit('complete')
}

function resetLab() {
  activeScenarioId.value = 'hurricane-ladders'
}
</script>

<template>
  <section id="sec-land-capital" class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">互動實驗 · 土地、資本與要素連動</UBadge>
          <UBadge color="warning" variant="soft" size="sm">新古典分配理論</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          土地與資本市場：租賃價、購買價與跨要素連鎖效應
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto shrink-0"
        @click="resetLab"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 牽一髮動全身的生產要素
      </div>
      果園不只需要採果工人，還需要農地、果樹、貨車與採果梯。經濟學所稱的<strong>資本（Capital）</strong>，是指過去生產出來、用於當下製造新商品的設備與建築存量。由於勞動、土地與資本總是並肩作戰，<strong>任何單一要素的供給發生變化，都不會只改變它自己的價格，還會透過邊際產量連鎖改寫所有要素的報酬</strong>。
    </div>

    <!-- Purchase vs Rental Price & Capital Income Cards -->
    <div class="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 min-w-0">
        <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100 mb-2">區分兩種價格：租賃價格 vs. 購買價格</h3>
        <ul class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-2 leading-relaxed">
          <li>
            <strong class="text-indigo-700 dark:text-indigo-300">租賃價格（Rental Price）</strong>：取得某要素「一段有限時間使用權」的價格（例如工資就是勞動的租賃價格）。在競爭均衡中，每項要素的租賃價格皆等於其<strong>當期邊際產量價值（VMP）</strong>。
          </li>
          <li>
            <strong class="text-amber-700 dark:text-amber-300">購買價格（Purchase Price）</strong>：永久擁有該土地或資本的價格，取決於它<strong>當期以及未來預期能創造的所有租金（VMP）收益流</strong>。
          </li>
        </ul>
      </div>

      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 min-w-0">
        <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100 mb-2">資本所得如何流進家戶口袋？</h3>
        <p class="text-xs text-slate-600 dark:text-stone-400 mb-2">現實中多數資本由企業持有，但其報酬最終仍透過三種管道歸屬於家戶：</p>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300">1. 利息（Interest）</div>
            <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">支付給債券持有人與銀行存款人的借貸報酬。</p>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-xs font-bold text-emerald-700 dark:text-emerald-300">2. 股利（Dividends）</div>
            <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">企業直接發放給股東的現金盈餘分配。</p>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-xs font-bold text-amber-700 dark:text-amber-300">3. 保留盈餘</div>
            <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">留在企業內添購新設備，推升未來獲利與股價。</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Dual-Factor Linkage Simulator -->
    <div class="mt-5">
      <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 mb-2">
        互動實驗 · 跨要素雙市場連鎖模擬器
      </h3>
      <div class="flex flex-wrap gap-2 mb-4">
        <UButton
          v-for="sc in scenarios"
          :key="sc.id"
          size="xs"
          :color="activeScenarioId === sc.id ? 'primary' : 'neutral'"
          :variant="activeScenarioId === sc.id ? 'solid' : 'soft'"
          @click="selectScenario(sc.id)"
        >
          {{ sc.label }}
        </UButton>
      </div>

      <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed mb-4 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 p-3.5">
        {{ activeScenario.story }}
      </p>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- Left SVG: Primary Shock Market -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 min-w-0">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="text-xs sm:text-sm font-bold text-slate-800 dark:text-stone-200">{{ activeScenario.primaryTitle }}</span>
            <UBadge :color="sim.primaryPriceDir === 'up' ? 'success' : 'error'" variant="subtle" size="xs">
              報酬 {{ formatCh18Currency(sim.primaryBase.price) }} → {{ formatCh18Currency(sim.primaryShifted.price) }}
            </UBadge>
          </div>
          <svg viewBox="0 0 320 235" class="w-full h-auto max-w-full select-none" role="img" :aria-label="activeScenario.primaryTitle">
            <line x1="46" y1="22" x2="46" y2="204" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line x1="46" y1="204" x2="300" y2="204" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <text x="8" y="18" font-size="11" font-weight="600" fill="var(--econ-svg-text)">{{ activeScenario.primaryYLabel }}</text>
            <text x="210" y="225" font-size="11" font-weight="600" fill="var(--econ-svg-text)">{{ activeScenario.primaryXLabel }}</text>

            <!-- Demand D -->
            <line :x1="baseD.x1" :y1="baseD.y1" :x2="baseD.x2" :y2="baseD.y2" stroke="#6366f1" stroke-width="2.5" />
            <text :x="sx(160)" :y="sy(240)" font-size="11" font-weight="700" fill="#4f46e5">D</text>

            <!-- Base Supply S1 -->
            <line :x1="baseS.x1" :y1="baseS.y1" :x2="baseS.x2" :y2="baseS.y2" stroke="var(--econ-svg-muted-slate)" stroke-width="1.8" stroke-dasharray="4 4" />
            <text :x="sx(166)" :y="sy(810)" font-size="11" font-weight="700" fill="var(--econ-svg-muted-slate)">S₁</text>

            <!-- Shifted Supply S2 -->
            <line :x1="primaryCurS.x1" :y1="primaryCurS.y1" :x2="primaryCurS.x2" :y2="primaryCurS.y2" stroke="#d97706" stroke-width="2.8" />
            <text
              :x="Math.min(278, sx(sim.primaryShifted.quantity + 30))"
              :y="Math.max(36, sy(Math.min(1080, sim.primaryShifted.price + 170)))"
              font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)"
            >S₂</text>

            <!-- Base & Shifted Eq -->
            <circle :cx="sx(sim.primaryBase.quantity)" :cy="sy(sim.primaryBase.price)" r="4" fill="var(--econ-svg-muted-slate)" />
            <line x1="46" :y1="sy(sim.primaryShifted.price)" :x2="sx(sim.primaryShifted.quantity)" :y2="sy(sim.primaryShifted.price)" stroke="#059669" stroke-width="1.4" stroke-dasharray="4 3" />
            <circle :cx="sx(sim.primaryShifted.quantity)" :cy="sy(sim.primaryShifted.price)" r="5.5" fill="#059669" />
            <text x="4" :y="sy(sim.primaryShifted.price) + 4" font-size="11" font-weight="700" fill="var(--econ-svg-emerald-text)">
              ${{ Math.round(sim.primaryShifted.price) }}
            </text>
          </svg>
        </div>

        <!-- Right SVG: Secondary Linked Market -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 min-w-0">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="text-xs sm:text-sm font-bold text-slate-800 dark:text-stone-200">{{ activeScenario.secondaryTitle }}</span>
            <UBadge :color="sim.secondaryPriceDir === 'up' ? 'success' : 'error'" variant="subtle" size="xs">
              報酬 {{ formatCh18Currency(sim.secondaryBase.price) }} → {{ formatCh18Currency(sim.secondaryShifted.price) }}
            </UBadge>
          </div>
          <svg viewBox="0 0 320 235" class="w-full h-auto max-w-full select-none" role="img" :aria-label="activeScenario.secondaryTitle">
            <line x1="46" y1="22" x2="46" y2="204" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line x1="46" y1="204" x2="300" y2="204" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <text x="8" y="18" font-size="11" font-weight="600" fill="var(--econ-svg-text)">{{ activeScenario.secondaryYLabel }}</text>
            <text x="210" y="225" font-size="11" font-weight="600" fill="var(--econ-svg-text)">{{ activeScenario.secondaryXLabel }}</text>

            <!-- Supply S -->
            <line :x1="baseS.x1" :y1="baseS.y1" :x2="baseS.x2" :y2="baseS.y2" stroke="#d97706" stroke-width="2.5" />
            <text :x="sx(166)" :y="sy(810)" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">S</text>

            <!-- Base Demand D1 -->
            <line :x1="baseD.x1" :y1="baseD.y1" :x2="baseD.x2" :y2="baseD.y2" stroke="var(--econ-svg-muted-slate)" stroke-width="1.8" stroke-dasharray="4 4" />
            <text :x="sx(160)" :y="sy(240)" font-size="11" font-weight="700" fill="var(--econ-svg-muted-slate)">D₁</text>

            <!-- Shifted Demand D2 -->
            <line :x1="secondaryCurD.x1" :y1="secondaryCurD.y1" :x2="secondaryCurD.x2" :y2="secondaryCurD.y2" stroke="#4f46e5" stroke-width="2.8" />
            <text
              :x="Math.min(278, sx(sim.secondaryShifted.quantity + 32))"
              :y="Math.max(38, sy(Math.max(90, sim.secondaryShifted.price - 150)))"
              font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)"
            >D₂</text>

            <!-- Base & Shifted Eq -->
            <circle :cx="sx(sim.secondaryBase.quantity)" :cy="sy(sim.secondaryBase.price)" r="4" fill="var(--econ-svg-muted-slate)" />
            <line x1="46" :y1="sy(sim.secondaryShifted.price)" :x2="sx(sim.secondaryShifted.quantity)" :y2="sy(sim.secondaryShifted.price)" stroke="#059669" stroke-width="1.4" stroke-dasharray="4 3" />
            <circle :cx="sx(sim.secondaryShifted.quantity)" :cy="sy(sim.secondaryShifted.price)" r="5.5" fill="#059669" />
            <text x="4" :y="sy(sim.secondaryShifted.price) + 4" font-size="11" font-weight="700" fill="var(--econ-svg-emerald-text)">
              ${{ Math.round(sim.secondaryShifted.price) }}
            </text>
          </svg>
        </div>
      </div>

      <UAlert
        class="mt-4"
        color="success"
        variant="soft"
        icon="i-lucide-sparkles"
        title="新古典分配理論（Neoclassical Theory of Distribution）總結"
        :description="`${activeScenario.takeaway} 歸納全章：在競爭市場均衡下，每一種生產要素（勞動、土地、資本）所獲得的報酬，都正好等於它對商品與服務生產的「邊際貢獻價值（VMP）」。`"
      />
    </div>
  </section>
</template>
