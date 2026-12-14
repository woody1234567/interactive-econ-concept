<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  computeAsShockPath,
  OIL_SHOCK_EPISODES
} from '~/utils/ch33Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const scenario = ref<'stagflation' | 'spiral' | 'self-correct' | 'accommodate'>('stagflation')
const activeOilTab = ref<string>('opec-1973')

const path = computed(() => computeAsShockPath(20, 100, 0.8, 0.8))

const currentPoint = computed(() => {
  if (scenario.value === 'stagflation') return path.value.pointB
  if (scenario.value === 'spiral') return path.value.pointSpiral
  if (scenario.value === 'self-correct') return path.value.pointA
  return path.value.pointAccommodate
})

// SVG mapping (viewBox 0 0 380 260)
function yToX(yVal: number): number {
  const clamped = Math.max(55, Math.min(145, yVal))
  return 54 + ((clamped - 55) / 90) * (344 - 54)
}
function pToY(pVal: number): number {
  const clamped = Math.max(55, Math.min(145, pVal))
  return 216 - ((clamped - 55) / 90) * (216 - 24)
}

function adSegment(shift: number) {
  const p1 = 135
  const p2 = 65
  return {
    x1: yToX(100 + shift - 0.8 * (p1 - 100)),
    y1: pToY(p1),
    x2: yToX(100 + shift - 0.8 * (p2 - 100)),
    y2: pToY(p2)
  }
}

function srasSegment(costShift: number, pe = 100) {
  const p1 = 65
  const p2 = 135
  return {
    x1: yToX(100 - costShift + 0.8 * (p1 - pe)),
    y1: pToY(p1),
    x2: yToX(100 - costShift + 0.8 * (p2 - pe)),
    y2: pToY(p2)
  }
}

const ad1 = adSegment(0)
const ad2 = computed(() => adSegment(path.value.requiredAdShift))
const sras1 = srasSegment(0, 100)
const sras2 = srasSegment(20, 100)
const srasSpiral = computed(() => srasSegment(20, 100 + (path.value.pointB.p - 100) * 0.6))

const oilTabs = OIL_SHOCK_EPISODES.map(ep => ({
  label: ep.period,
  value: ep.id
}))

const activeOil = computed(
  () => OIL_SHOCK_EPISODES.find(ep => ep.id === activeOilTab.value) ?? OIL_SHOCK_EPISODES[0]!
)

function selectScenario(next: typeof scenario.value) {
  scenario.value = next
  emit('complete')
}

function resetLab() {
  scenario.value = 'stagflation'
  activeOilTab.value = 'opec-1973'
}
</script>

<template>
  <section
    id="sec-as-shocks"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="error" variant="subtle" size="sm">供給衝擊 · 政策兩難</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Shifts in Aggregate Supply & Stagflation</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          總合供給衝擊：停滯性通膨、石油危機與政策兩難
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="resetLab"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 中東戰火與翻倍的國際油價
      </div>
      如果中東情勢惡化導致原油供應中斷，或是極端氣候摧毀大量農作物，企業生產汽油、輪胎與食品的成本會瞬間飆升。這類「不利的總合供給衝擊」讓經濟同時陷入<strong>產出下跌（停滯）</strong>與<strong>物價上漲（通膨）</strong>的雙重夾擊——也就是經濟學家最頭痛的<strong>停滯性通膨（Stagflation）</strong>。此時央行與政府面臨兩難：要放任失業攀升，還是印鈔救就業但容忍更高的通膨？
    </div>

    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <!-- Left controls -->
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="text-xs font-bold text-stone-800 dark:text-stone-200">選擇停滯性通膨後的演變劇本</div>
          <div class="flex flex-wrap gap-2">
            <UButton size="xs" :color="scenario === 'stagflation' ? 'error' : 'neutral'" :variant="scenario === 'stagflation' ? 'solid' : 'soft'" @click="selectScenario('stagflation')">
              1. 短期衝擊 B（停滯性通膨）
            </UButton>
            <UButton size="xs" :color="scenario === 'spiral' ? 'error' : 'neutral'" :variant="scenario === 'spiral' ? 'solid' : 'soft'" @click="selectScenario('spiral')">
              風險：工資-物價螺旋
            </UButton>
            <UButton size="xs" :color="scenario === 'self-correct' ? 'success' : 'neutral'" :variant="scenario === 'self-correct' ? 'solid' : 'soft'" @click="selectScenario('self-correct')">
              2A. 不干預：長期自癒回 A
            </UButton>
            <UButton size="xs" :color="scenario === 'accommodate' ? 'secondary' : 'neutral'" :variant="scenario === 'accommodate' ? 'solid' : 'soft'" @click="selectScenario('accommodate')">
              2B. 融通政策：AD 右移至 C
            </UButton>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-3">
            <div class="text-xs text-indigo-700 dark:text-indigo-300">均衡產出 Y（自然 100）</div>
            <div class="text-lg font-bold text-indigo-950 dark:text-indigo-100">{{ currentPoint.y }}</div>
          </div>
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30 p-3">
            <div class="text-xs text-rose-700 dark:text-rose-300">均衡物價 P（初始 100）</div>
            <div class="text-lg font-bold text-rose-950 dark:text-rose-100">{{ currentPoint.p }}</div>
          </div>
        </div>

        <UAlert
          v-if="scenario === 'stagflation'"
          color="error"
          variant="soft"
          icon="i-lucide-flame"
          title="停滯性通膨（A → B）"
          :description="`成本暴漲使 SRAS 左移至 AS₂，產出由 100 跌至 ${path.pointB.y}（衰退），物價卻由 100 漲至 ${path.pointB.p}（通膨）。`"
        />
        <UAlert
          v-else-if="scenario === 'spiral'"
          color="error"
          variant="soft"
          icon="i-lucide-alert-triangle"
          title="工資-物價螺旋（Wage-Price Spiral）"
          :description="`若勞工因物價上漲而調高通膨預期並要求加薪，SRAS 會進一步左移，使產出更低（${path.pointSpiral.y}）、物價更高（${path.pointSpiral.p}）。`"
        />
        <UAlert
          v-else-if="scenario === 'self-correct'"
          color="success"
          variant="soft"
          icon="i-lucide-clock"
          title="放任市場長期自癒（B → A）"
          description="高失業率削弱勞工議價能力，名目工資最終被迫下調，使生產恢復利潤、SRAS 緩慢右移回 AS₁，產出與物價皆重返點 A，但過渡期失業痛苦漫長。"
        />
        <UAlert
          v-else
          color="secondary"
          variant="soft"
          icon="i-lucide-scale"
          title="融通政策（Accommodative Policy：A → C）"
          :description="`決策者擴張 AD 至 AD₂，成功把產出穩在自然水準 100（避免失業），但代價是物價水準永久飆升至 ${path.pointAccommodate.p}。`"
        />
      </div>

      <!-- Right SVG -->
      <div class="lg:col-span-7 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg viewBox="0 0 380 260" class="w-full h-auto max-w-full select-none">
            <line x1="54" y1="20" x2="54" y2="216" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
            <line x1="54" y1="216" x2="356" y2="216" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
            <text x="12" y="18" font-size="11.5" font-weight="700" fill="var(--econ-svg-text)">物價 (P)</text>
            <text x="354" y="244" text-anchor="end" font-size="11.5" font-weight="700" fill="var(--econ-svg-text)">實質產出量 (Y)</text>

            <!-- LRAS -->
            <line :x1="yToX(100)" y1="26" :x2="yToX(100)" y2="216" stroke="#059669" stroke-width="2.6" />
            <text :x="yToX(100)" y="20" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-emerald-text)">LRAS</text>

            <!-- AD1 -->
            <line
              :x1="ad1.x1" :y1="ad1.y1" :x2="ad1.x2" :y2="ad1.y2"
              :stroke="scenario === 'accommodate' ? '#94a3b8' : '#4f46e5'"
              :stroke-width="scenario === 'accommodate' ? 2 : 3"
              :stroke-dasharray="scenario === 'accommodate' ? '5 4' : undefined"
            />
            <text :x="ad1.x2 + 4" :y="ad1.y2 + 4" font-size="11" font-weight="700" fill="#4f46e5">AD₁</text>

            <!-- AD2 when accommodating -->
            <template v-if="scenario === 'accommodate'">
              <line :x1="ad2.x1" :y1="ad2.y1" :x2="ad2.x2" :y2="ad2.y2" stroke="#4f46e5" stroke-width="3" />
              <text :x="Math.min(342, ad2.x2 + 4)" :y="ad2.y2 + 4" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">AD₂</text>
            </template>

            <!-- SRAS1 -->
            <line
              :x1="sras1.x1" :y1="sras1.y1" :x2="sras1.x2" :y2="sras1.y2"
              :stroke="scenario === 'self-correct' ? '#d97706' : '#cbd5e1'"
              :stroke-width="scenario === 'self-correct' ? 3 : 2"
              :stroke-dasharray="scenario === 'self-correct' ? undefined : '5 4'"
            />
            <text :x="sras1.x2 + 2" :y="sras1.y2 - 4" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">AS₁</text>

            <!-- SRAS2 -->
            <line
              :x1="sras2.x1" :y1="sras2.y1" :x2="sras2.x2" :y2="sras2.y2"
              :stroke="scenario === 'self-correct' ? '#fca5a5' : '#e11d48'"
              :stroke-width="scenario === 'self-correct' ? 2 : 3"
              :stroke-dasharray="scenario === 'self-correct' ? '4 4' : undefined"
            />
            <text :x="sras2.x2 + 2" :y="sras2.y2 - 4" font-size="11" font-weight="700" fill="var(--econ-svg-rose-text)">AS₂</text>

            <!-- Spiral AS3 -->
            <template v-if="scenario === 'spiral'">
              <line :x1="srasSpiral.x1" :y1="srasSpiral.y1" :x2="srasSpiral.x2" :y2="srasSpiral.y2" stroke="#9f1239" stroke-width="3" />
              <text :x="srasSpiral.x2 - 2" :y="srasSpiral.y2 - 6" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-rose-text)">AS₃</text>
            </template>

            <!-- Points -->
            <circle :cx="yToX(path.pointA.y)" :cy="pToY(path.pointA.p)" :r="scenario === 'self-correct' ? 6 : 4" fill="#059669" stroke="var(--econ-svg-point-stroke)" stroke-width="1.6" />
            <text :x="yToX(path.pointA.y) + 9" :y="pToY(path.pointA.p) + 4" font-size="11.5" font-weight="700" fill="var(--econ-svg-emerald-text)">A</text>

            <circle :cx="yToX(path.pointB.y)" :cy="pToY(path.pointB.p)" :r="scenario === 'stagflation' ? 6 : 4" fill="#e11d48" stroke="var(--econ-svg-point-stroke)" stroke-width="1.6" />
            <text :x="yToX(path.pointB.y) - 14" :y="pToY(path.pointB.p) + 4" font-size="11.5" font-weight="700" fill="var(--econ-svg-rose-text)">B</text>

            <template v-if="scenario === 'accommodate'">
              <circle :cx="yToX(path.pointAccommodate.y)" :cy="pToY(path.pointAccommodate.p)" r="6" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="1.6" />
              <text :x="yToX(path.pointAccommodate.y) + 9" :y="pToY(path.pointAccommodate.p) + 4" font-size="11.5" font-weight="700" fill="var(--econ-svg-indigo-text)">C</text>
            </template>

            <template v-if="scenario === 'spiral'">
              <circle :cx="yToX(path.pointSpiral.y)" :cy="pToY(path.pointSpiral.p)" r="6" fill="var(--econ-svg-rose-text)" stroke="var(--econ-svg-point-stroke)" stroke-width="1.6" />
              <text :x="yToX(path.pointSpiral.y) - 18" :y="pToY(path.pointSpiral.p) - 4" font-size="11" font-weight="700" fill="var(--econ-svg-rose-text)">B'</text>
            </template>

            <!-- Active guides -->
            <line x1="54" :y1="pToY(currentPoint.p)" :x2="yToX(currentPoint.y)" :y2="pToY(currentPoint.p)" stroke="var(--econ-svg-axis)" stroke-width="1.2" stroke-dasharray="3 3" />
            <line :x1="yToX(currentPoint.y)" :y1="pToY(currentPoint.p)" :x2="yToX(currentPoint.y)" y2="216" stroke="var(--econ-svg-axis)" stroke-width="1.2" stroke-dasharray="3 3" />
            <text x="48" :y="pToY(currentPoint.p) + 4" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-text)">{{ currentPoint.p }}</text>
            <text :x="yToX(currentPoint.y)" y="230" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-text)">{{ currentPoint.y }}</text>
          </svg>
        </div>
      </div>
    </div>

    <!-- Oil & Economy + Keynes Legacy -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div class="lg:col-span-7 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3 min-w-0">
        <div class="text-xs font-bold text-stone-800 dark:text-stone-200">歷史實證：石油市場與總合供給衝擊</div>
        <UTabs
          v-model="activeOilTab"
          :items="oilTabs"
          color="error"
          variant="pill"
          @update:model-value="emit('complete')"
        />
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3.5 space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-sm font-bold text-stone-900 dark:text-stone-100">{{ activeOil.title }}</span>
            <UBadge :color="activeOil.srasDirection === 'left' ? 'error' : 'success'" variant="soft" size="sm">
              {{ activeOil.srasDirection === 'left' ? 'SRAS 左移' : 'SRAS 右移／衝擊減弱' }}
            </UBadge>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div class="rounded-md bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 p-2">
              <div class="text-stone-500 dark:text-stone-400">油價變動</div>
              <div class="font-bold text-stone-900 dark:text-stone-100 mt-0.5">{{ activeOil.oilPriceChange }}</div>
            </div>
            <div class="rounded-md bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 p-2">
              <div class="text-stone-500 dark:text-stone-400">通膨表現</div>
              <div class="font-bold text-stone-900 dark:text-stone-100 mt-0.5">{{ activeOil.inflation }}</div>
            </div>
            <div class="rounded-md bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 p-2">
              <div class="text-stone-500 dark:text-stone-400">就業與失業</div>
              <div class="font-bold text-stone-900 dark:text-stone-100 mt-0.5">{{ activeOil.unemployment }}</div>
            </div>
          </div>
          <p class="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">{{ activeOil.summary }}</p>
        </div>
      </div>

      <div class="lg:col-span-5 rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 flex flex-col justify-between space-y-3 min-w-0">
        <div class="space-y-2">
          <UBadge color="primary" variant="subtle" size="sm">思想起源 · 凱因斯</UBadge>
          <div class="text-sm sm:text-base font-bold text-indigo-950 dark:text-indigo-100">
            AD-AS 模型的誕生：「長期而言，我們都死了」
          </div>
          <p class="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
            1930 年代大蕭條重創全球時，古典經濟學只會告訴人們「長期經濟終究會復原」。英國經濟學家<strong>約翰・梅納德・凱因斯（John Maynard Keynes）</strong>在 1936 年出版《就業、利息與貨幣的一般理論》，指出衰退源於總合需求不足，並留下名言：
          </p>
          <blockquote class="rounded-lg border-l-4 border-indigo-500 bg-white/80 dark:bg-stone-900/80 p-3 text-xs italic text-indigo-950 dark:text-indigo-100 leading-relaxed">
            「長期對眼前的事務是個具誤導性的指南。就長期而言，我們都死了。如果在暴風雨季節裡，經濟學家只會告訴我們『等風暴過去，海面就會平靜』，那這份工作未免太輕鬆也太無用了。」
          </blockquote>
        </div>
        <p class="text-xs text-stone-600 dark:text-stone-400">
          凱因斯主張政府應積極運用公共工程與貨幣、財政政策提振總合需求，奠定了現代總體穩定政策的基礎。
        </p>
      </div>
    </div>
  </section>
</template>
