<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  computeAdShockPath,
  AD_HISTORICAL_CASES,
  BLANCHARD_LESSONS
} from '~/utils/ch33Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const shockDirection = ref<'contraction' | 'expansion'>('contraction')
const stage = ref<'A' | 'B' | 'C' | 'policy'>('B')
const activeCaseTab = ref<string>('great-depression')

const adShift = computed(() => (shockDirection.value === 'contraction' ? -24 : 24))
const path = computed(() => computeAdShockPath(adShift.value, 100, 0.8, 0.8))

const currentPoint = computed(() => {
  if (stage.value === 'A' || stage.value === 'policy') return path.value.pointA
  if (stage.value === 'B') return path.value.pointB
  return path.value.pointC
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
  // Y = 100 + shift - 0.8*(P - 100)
  const p1 = 135
  const p2 = 65
  return {
    x1: yToX(100 + shift - 0.8 * (p1 - 100)),
    y1: pToY(p1),
    x2: yToX(100 + shift - 0.8 * (p2 - 100)),
    y2: pToY(p2)
  }
}

function srasSegment(pe: number) {
  // Y = 100 + 0.8*(P - pe)
  const p1 = 65
  const p2 = 135
  return {
    x1: yToX(100 + 0.8 * (p1 - pe)),
    y1: pToY(p1),
    x2: yToX(100 + 0.8 * (p2 - pe)),
    y2: pToY(p2)
  }
}

const ad1 = computed(() => adSegment(0))
const ad2 = computed(() => adSegment(adShift.value))
const sras1 = computed(() => srasSegment(100))
const sras2 = computed(() => srasSegment(path.value.newExpectedPrice))

const caseTabs = AD_HISTORICAL_CASES.map(c => ({
  label: `${c.period} ${c.id === 'great-depression' ? '大蕭條' : c.id === 'wwii-boom' ? '二戰榮景' : '金融海嘯'}`,
  value: c.id
}))

const activeCase = computed(
  () => AD_HISTORICAL_CASES.find(c => c.id === activeCaseTab.value) ?? AD_HISTORICAL_CASES[0]!
)

function setStage(next: 'A' | 'B' | 'C' | 'policy') {
  stage.value = next
  emit('complete')
}

function resetLab() {
  shockDirection.value = 'contraction'
  stage.value = 'B'
  activeCaseTab.value = 'great-depression'
}
</script>

<template>
  <section
    id="sec-ad-shocks"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">動態模擬 · 需求衝擊</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Shifts in Aggregate Demand</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          總合需求衝擊：短期衰退、長期自我修正與歷史大危機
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
        背景故事 · 席捲全國的悲觀浪潮
      </div>
      假設經濟原本平穩處於長期均衡（點 A），某天股市突然暴跌或爆發重大危機，悲觀情緒讓家庭縮手不敢買車買房、企業暫緩添購設備。這種悲觀在短期內具有「自我實現」的效果：總合需求驟減真的會把經濟推入衰退與失業。但時間拉長後，經濟會永遠困在谷底嗎？政府又該出手還是靜待市場自我修復？
    </div>

    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <!-- Left controls -->
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="text-xs font-bold text-stone-800 dark:text-stone-200">選擇衝擊方向</div>
          <div class="flex flex-wrap gap-2">
            <UButton
              size="xs"
              :color="shockDirection === 'contraction' ? 'error' : 'neutral'"
              :variant="shockDirection === 'contraction' ? 'solid' : 'soft'"
              @click="shockDirection = 'contraction'; stage = 'B'; emit('complete')"
            >
              悲觀／貨幣緊縮（AD 左移）
            </UButton>
            <UButton
              size="xs"
              :color="shockDirection === 'expansion' ? 'success' : 'neutral'"
              :variant="shockDirection === 'expansion' ? 'solid' : 'soft'"
              @click="shockDirection = 'expansion'; stage = 'B'; emit('complete')"
            >
              樂觀／貨幣擴張（AD 右移）
            </UButton>
          </div>

          <div class="text-xs font-bold text-stone-800 dark:text-stone-200 pt-2 border-t border-stone-200 dark:border-stone-800">
            四步驟動態追蹤（從短期到長期）
          </div>
          <div class="flex flex-wrap gap-2">
            <UButton size="xs" :color="stage === 'A' ? 'primary' : 'neutral'" :variant="stage === 'A' ? 'solid' : 'soft'" @click="setStage('A')">
              1. 初始均衡 A
            </UButton>
            <UButton size="xs" :color="stage === 'B' ? 'error' : 'neutral'" :variant="stage === 'B' ? 'solid' : 'soft'" @click="setStage('B')">
              2. 短期衝擊 B
            </UButton>
            <UButton size="xs" :color="stage === 'C' ? 'success' : 'neutral'" :variant="stage === 'C' ? 'solid' : 'soft'" @click="setStage('C')">
              3. 長期自癒 C
            </UButton>
            <UButton size="xs" :color="stage === 'policy' ? 'secondary' : 'neutral'" :variant="stage === 'policy' ? 'solid' : 'soft'" @click="setStage('policy')">
              替代：政策拉回 A
            </UButton>
          </div>
        </div>

        <!-- Readouts -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-3">
            <div class="text-xs text-indigo-700 dark:text-indigo-300">目前產出 Y（自然 100）</div>
            <div class="text-lg font-bold text-indigo-950 dark:text-indigo-100">{{ currentPoint.y }}</div>
          </div>
          <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 p-3">
            <div class="text-xs text-amber-700 dark:text-amber-300">目前物價水準 P</div>
            <div class="text-lg font-bold text-amber-950 dark:text-amber-100">{{ currentPoint.p }}</div>
          </div>
        </div>

        <UAlert
          v-if="stage === 'A'"
          color="primary"
          variant="soft"
          icon="i-lucide-target"
          title="步驟 1：初始長期均衡（點 A）"
          description="AD₁、SRAS₁ 與 LRAS 三線交於一點，產出等於自然水準 100，實際物價等於預期物價 100。"
        />
        <UAlert
          v-else-if="stage === 'B'"
          :color="shockDirection === 'contraction' ? 'error' : 'success'"
          variant="soft"
          icon="i-lucide-zap"
          :title="shockDirection === 'contraction' ? '步驟 2：短期衰退（A → B）' : '步驟 2：短期繁榮（A → B）'"
          :description="shockDirection === 'contraction'
            ? `AD 左移至 AD₂，短期產出跌至 ${path.pointB.y}、物價跌至 ${path.pointB.p}，企業裁員、失業率上升。`
            : `AD 右移至 AD₂，短期產出升至 ${path.pointB.y}、物價升至 ${path.pointB.p}，就業熱絡（高於自然產出）。`"
        />
        <UAlert
          v-else-if="stage === 'C'"
          color="success"
          variant="soft"
          icon="i-lucide-refresh-cw"
          title="步驟 3：長期自我修正（B → C）"
          :description="shockDirection === 'contraction'
            ? `物價低於預期使人們下修預期物價至 ${path.newExpectedPrice}，名目工資調降推動 SRAS 右移至 SRAS₂。最終產出回到 100，物價進一步降至 ${path.pointC.p}。`
            : `物價高於預期使勞工調高預期物價至 ${path.newExpectedPrice}，名目工資上漲推動 SRAS 左移至 SRAS₂。最終產出回到 100，衝擊全數反映在更高物價 ${path.pointC.p}。`"
        />
        <UAlert
          v-else
          color="secondary"
          variant="soft"
          icon="i-lucide-landmark"
          title="政策選項：抵銷 AD 衝擊（B → A）"
          description="決策者也可主動運用財政支出或貨幣政策反向推動 AD 回到 AD₁，若行動迅速精準，就能縮短衰退與失業的陣痛期，直接重返點 A。"
        />

        <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3.5 text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
          <strong>再訪貨幣中立性：</strong>如果這次 AD 移動源自央行增減貨幣供給，短期（A → B）貨幣確實改變了實質產出，長期（A → C）產出回到原點、只改變物價。正如古諺所云：「<em>貨幣是一層面紗，但當面紗飄動時，實質產出也會跟著顛簸。</em>」
        </div>
      </div>

      <!-- Right SVG -->
      <div class="lg:col-span-7 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg viewBox="0 0 380 260" class="w-full h-auto max-w-full select-none">
            <line x1="54" y1="20" x2="54" y2="216" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
            <line x1="54" y1="216" x2="356" y2="216" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
            <text x="12" y="18" font-size="11.5" font-weight="700" fill="var(--econ-svg-text)">物價 (P)</text>
            <text x="354" y="244" text-anchor="end" font-size="11.5" font-weight="700" fill="var(--econ-svg-text)">實質產出量 (Y)</text>

            <!-- Vertical LRAS -->
            <line :x1="yToX(100)" y1="26" :x2="yToX(100)" y2="216" stroke="#059669" stroke-width="2.6" />
            <text :x="yToX(100)" y="20" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-emerald-text)">LRAS</text>

            <!-- AD1 -->
            <line
              :x1="ad1.x1" :y1="ad1.y1" :x2="ad1.x2" :y2="ad1.y2"
              :stroke="stage === 'A' || stage === 'policy' ? '#4f46e5' : '#94a3b8'"
              :stroke-width="stage === 'A' || stage === 'policy' ? 3 : 2"
              :stroke-dasharray="stage === 'A' || stage === 'policy' ? undefined : '5 4'"
            />
            <text :x="ad1.x2 + 4" :y="ad1.y2 + 4" font-size="11" font-weight="700" fill="#4f46e5">AD₁</text>

            <!-- AD2 -->
            <template v-if="stage !== 'A'">
              <line
                :x1="ad2.x1" :y1="ad2.y1" :x2="ad2.x2" :y2="ad2.y2"
                :stroke="stage === 'policy' ? '#cbd5e1' : '#e11d48'"
                :stroke-width="stage === 'policy' ? 2 : 3"
                :stroke-dasharray="stage === 'policy' ? '4 4' : undefined"
              />
              <text :x="Math.min(340, ad2.x2 + 4)" :y="ad2.y2 + 4" font-size="11" font-weight="700" fill="var(--econ-svg-rose-text)">AD₂</text>
            </template>

            <!-- SRAS1 -->
            <line
              :x1="sras1.x1" :y1="sras1.y1" :x2="sras1.x2" :y2="sras1.y2"
              :stroke="stage === 'C' ? '#cbd5e1' : '#d97706'"
              :stroke-width="stage === 'C' ? 2 : 2.8"
              :stroke-dasharray="stage === 'C' ? '5 4' : undefined"
            />
            <text :x="sras1.x2 + 2" :y="sras1.y2 - 4" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">AS₁</text>

            <!-- SRAS2 (only in stage C) -->
            <template v-if="stage === 'C'">
              <line :x1="sras2.x1" :y1="sras2.y1" :x2="sras2.x2" :y2="sras2.y2" stroke="#d97706" stroke-width="3" />
              <text :x="Math.min(340, sras2.x2 + 2)" :y="sras2.y2 - 4" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">AS₂</text>
            </template>

            <!-- Points A, B, C -->
            <circle :cx="yToX(path.pointA.y)" :cy="pToY(path.pointA.p)" :r="stage === 'A' || stage === 'policy' ? 6 : 4" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="1.6" />
            <text :x="yToX(path.pointA.y) + 9" :y="pToY(path.pointA.p) + 4" font-size="11.5" font-weight="700" fill="var(--econ-svg-indigo-text)">A</text>

            <template v-if="stage !== 'A'">
              <circle :cx="yToX(path.pointB.y)" :cy="pToY(path.pointB.p)" :r="stage === 'B' ? 6 : 4" fill="#e11d48" stroke="var(--econ-svg-point-stroke)" stroke-width="1.6" />
              <text :x="yToX(path.pointB.y) + (shockDirection === 'contraction' ? -15 : 9)" :y="pToY(path.pointB.p) + 4" font-size="11.5" font-weight="700" fill="var(--econ-svg-rose-text)">B</text>
            </template>

            <template v-if="stage === 'C'">
              <circle :cx="yToX(path.pointC.y)" :cy="pToY(path.pointC.p)" r="6" fill="#059669" stroke="var(--econ-svg-point-stroke)" stroke-width="1.6" />
              <text :x="yToX(path.pointC.y) + 9" :y="pToY(path.pointC.p) + 4" font-size="11.5" font-weight="700" fill="var(--econ-svg-emerald-text)">C</text>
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

    <!-- Historical AD Case Studies -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3">
      <div class="text-xs font-bold text-stone-800 dark:text-stone-200">歷史上的三次超級總合需求衝擊</div>
      <UTabs
        v-model="activeCaseTab"
        :items="caseTabs"
        color="primary"
        variant="pill"
        @update:model-value="emit('complete')"
      />

      <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">{{ activeCase.title }}</div>
          <UBadge :color="activeCase.adDirection === 'left' ? 'error' : 'success'" variant="soft" size="sm">
            {{ activeCase.adDirection === 'left' ? 'AD 大幅左移' : 'AD 大幅右移' }}
          </UBadge>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div
            v-for="st in activeCase.stats"
            :key="st.label"
            class="rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-2.5 text-center"
          >
            <div class="text-xs text-stone-500 dark:text-stone-400">{{ st.label }}</div>
            <div class="text-sm font-bold text-stone-900 dark:text-stone-100 mt-0.5">{{ st.value }}</div>
          </div>
        </div>
        <p class="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">{{ activeCase.narrative }}</p>
        <p class="text-xs text-indigo-800 dark:text-indigo-300 bg-indigo-50/60 dark:bg-indigo-950/40 rounded-lg p-2.5 border border-indigo-100 dark:border-indigo-900/60">
          <strong>政策與啟示：</strong>{{ activeCase.policyNote }}
        </p>

        <!-- Blanchard 5 lessons inside 2008-09 tab -->
        <div v-if="activeCase.id === 'great-recession'" class="pt-2 border-t border-stone-200 dark:border-stone-800 space-y-2">
          <div class="text-xs font-bold text-stone-800 dark:text-stone-200">
            金融海嘯後的經濟學反思：前 IMF 首席經濟學家 Blanchard 的五大教訓
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            <div
              v-for="lesson in BLANCHARD_LESSONS"
              :key="lesson.num"
              class="rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-2.5 text-xs"
            >
              <div class="font-bold text-indigo-900 dark:text-indigo-200 mb-0.5">#{{ lesson.num }} {{ lesson.title }}</div>
              <p class="text-stone-600 dark:text-stone-400 leading-relaxed">{{ lesson.summary }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
