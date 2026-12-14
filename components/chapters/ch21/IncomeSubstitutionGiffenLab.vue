<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  computeBudgetConstraint,
  computeStapleLuxuryOptimum,
  decomposePriceChangeY,
  generateCesIndifferenceCurve,
  generateStapleLuxuryIndifferenceCurve,
  roundCh21
} from '~/utils/ch21Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// --- Part 1: Hicksian Decomposition (Pepsi price drops $2 -> $1) ---
const decompStep = ref<0 | 1 | 2>(2) // 0: A only, 1: A -> B (SE), 2: A -> B -> C (SE + IE)
const sigmaChoice = ref(1.6) // 1.6 (pizza falls), 1.0 (pizza unchanged), 0.55 (pizza rises)

const decomp = computed(() =>
  decomposePriceChangeY(1000, 10, 2, 1, 0.5, sigmaChoice.value)
)

const bcInit = computeBudgetConstraint(1000, 10, 2)
const bcNew = computeBudgetConstraint(1000, 10, 1)
const bcComp = computed(() =>
  computeBudgetConstraint(decomp.value.compensatedIncome, 10, 1)
)

// SVG 1 mapping (viewBox 0 0 400 260)
const dL = 48
const dR = 20
const dT = 18
const dB = 42
const dW = 400 - dL - dR
const dH = 260 - dT - dB
const dX = (x: number) => dL + (Math.min(x, 110) / 110) * dW
const dY = (y: number) => dT + dH - (Math.min(y, 1050) / 1050) * dH

const toPoly = (pts: { x: number; y: number }[], mx: (v: number) => number, my: (v: number) => number) =>
  pts.map((p) => `${roundCh21(mx(p.x), 1)},${roundCh21(my(p.y), 1)}`).join(' ')

const decompIc1 = computed(() =>
  toPoly(
    generateCesIndifferenceCurve(decomp.value.pointA.utility, 0.5, sigmaChoice.value, 10, 105, 1020, 60),
    dX,
    dY
  )
)
const decompIc2 = computed(() =>
  toPoly(
    generateCesIndifferenceCurve(decomp.value.pointC.utility, 0.5, sigmaChoice.value, 14, 105, 1020, 60),
    dX,
    dY
  )
)

const formatSigned = (val: number) => {
  const r = roundCh21(val, 1)
  return r > 0 ? `+${r}` : `${r}`
}

// --- Part 2: Giffen Good Lab (Meat X, Potatoes Y) ---
const goodMode = ref<'giffen' | 'inferior'>('giffen')
const potatoPrice = ref(3.0) // baseline is $2.0, slide up to $3.5

const betaVal = computed(() => (goodMode.value === 'giffen' ? 0.1 : 0.45))
const gBase = computed(() => computeStapleLuxuryOptimum(100, 10, 2.0, 24, betaVal.value))
const gCurr = computed(() => computeStapleLuxuryOptimum(100, 10, potatoPrice.value, 24, betaVal.value))

const gX = (x: number) => dL + (Math.min(x, 11) / 11) * dW
const gY = (y: number) => dT + dH - (Math.min(y, 55) / 55) * dH

const gIcBase = computed(() =>
  toPoly(
    generateStapleLuxuryIndifferenceCurve(gBase.value.utility, 24, betaVal.value, 2.0, 10.5, 54, 60),
    gX,
    gY
  )
)
const gIcCurr = computed(() =>
  toPoly(
    generateStapleLuxuryIndifferenceCurve(gCurr.value.utility, 24, betaVal.value, 1.0, 10.5, 54, 60),
    gX,
    gY
  )
)

const giffenDeltaPotatoes = computed(() => gCurr.value.potatoes - gBase.value.potatoes)
const giffenDeltaMeat = computed(() => gCurr.value.meat - gBase.value.meat)
</script>

<template>
  <section
    id="sec-effects-giffen"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 space-y-8"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">進階拆解 · 兩大效果與季芬財</UBadge>
          <UBadge color="error" variant="soft" size="sm">破解謎題一：漲價反而買更多？</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          所得效果、替代效果與季芬財（Giffen Good）之謎
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="decompStep = 2; sigmaChoice = 1.6; goodMode = 'giffen'; potatoPrice = 3.0; emit('complete')"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 降價時腦中閃過的兩個念頭，以及飢荒中的反常行為
      </div>
      當可樂從 $2 降價到 $1 時，小美腦中其實同時發生兩種力量：第一，「太棒了！同樣的薪水能買更多東西，我<strong>變有錢了</strong>，披薩和可樂都可以多買！」（<strong>所得效果 Income Effect</strong>）；第二，「可樂變好划算，披薩相對變貴了，我應該<strong>少買點披薩、多換成可樂</strong>！」（<strong>替代效果 Substitution Effect</strong>）。這兩股力量的拉扯，不只解釋日常購物，更能解開經濟學最驚奇的反例：為何極度貧窮家庭在主食漲價時，竟然會被迫買更多主食？
    </div>

    <!-- PART 1: Hicksian Decomposition -->
    <div class="space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">一、可樂降價（$2 → $1）兩步驟拆解：A → B → C</h3>
        <div class="flex flex-wrap gap-1.5">
          <UButton
            size="xs"
            :color="decompStep === 0 ? 'primary' : 'neutral'"
            :variant="decompStep === 0 ? 'solid' : 'soft'"
            @click="decompStep = 0; emit('complete')"
          >
            起點 A
          </UButton>
          <UButton
            size="xs"
            :color="decompStep === 1 ? 'secondary' : 'neutral'"
            :variant="decompStep === 1 ? 'solid' : 'soft'"
            @click="decompStep = 1; emit('complete')"
          >
            步驟 1：A → B（替代效果）
          </UButton>
          <UButton
            size="xs"
            :color="decompStep === 2 ? 'success' : 'neutral'"
            :variant="decompStep === 2 ? 'solid' : 'soft'"
            @click="decompStep = 2; emit('complete')"
          >
            步驟 2：B → C（所得效果）
          </UButton>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <div class="lg:col-span-5 space-y-4 min-w-0">
          <!-- Preference elasticity switch -->
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-3.5 space-y-2">
            <div class="text-xs font-bold text-slate-800 dark:text-stone-200">觀察披薩（另一商品）的「方向不確定性」：</div>
            <div class="flex flex-wrap gap-2">
              <UButton
                size="xs"
                :color="sigmaChoice === 1.6 ? 'primary' : 'neutral'"
                :variant="sigmaChoice === 1.6 ? 'solid' : 'soft'"
                @click="sigmaChoice = 1.6; emit('complete')"
              >
                容易替代（披薩減少）
              </UButton>
              <UButton
                size="xs"
                :color="sigmaChoice === 1.0 ? 'primary' : 'neutral'"
                :variant="sigmaChoice === 1.0 ? 'solid' : 'soft'"
                @click="sigmaChoice = 1.0; emit('complete')"
              >
                剛好抵銷（披薩不變）
              </UButton>
              <UButton
                size="xs"
                :color="sigmaChoice === 0.55 ? 'primary' : 'neutral'"
                :variant="sigmaChoice === 0.55 ? 'solid' : 'soft'"
                @click="sigmaChoice = 0.55; emit('complete')"
              >
                難以替代（披薩增加）
              </UButton>
            </div>
          </div>

          <!-- Effects Summary Table -->
          <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="bg-stone-100/80 dark:bg-stone-800/80 text-slate-700 dark:text-stone-300 border-b border-stone-200 dark:border-stone-800">
                  <th class="py-2 px-2.5 font-semibold">商品</th>
                  <th class="py-2 px-2.5 font-semibold">替代 (A→B)</th>
                  <th class="py-2 px-2.5 font-semibold">所得 (B→C)</th>
                  <th class="py-2 px-2.5 font-semibold">總效果 (A→C)</th>
                </tr>
              </thead>
              <tbody>
                <tr class="border-b border-stone-100 dark:border-stone-800/80">
                  <td class="py-2 px-2.5 font-bold text-indigo-800 dark:text-indigo-300">可樂（降價）</td>
                  <td class="py-2 px-2.5 text-emerald-700 dark:text-emerald-300 font-semibold">{{ formatSigned(decomp.substitutionEffectY) }} L</td>
                  <td class="py-2 px-2.5 text-emerald-700 dark:text-emerald-300 font-semibold">{{ formatSigned(decomp.incomeEffectY) }} L</td>
                  <td class="py-2 px-2.5 text-emerald-800 dark:text-emerald-300 font-bold">{{ formatSigned(decomp.totalEffectY) }} L（必增）</td>
                </tr>
                <tr>
                  <td class="py-2 px-2.5 font-bold text-amber-800 dark:text-amber-300">披薩（原價）</td>
                  <td class="py-2 px-2.5 text-rose-700 dark:text-rose-300 font-semibold">{{ formatSigned(decomp.substitutionEffectX) }} 份</td>
                  <td class="py-2 px-2.5 text-emerald-700 dark:text-emerald-300 font-semibold">{{ formatSigned(decomp.incomeEffectX) }} 份</td>
                  <td class="py-2 px-2.5 font-bold text-slate-900 dark:text-stone-100">
                    {{ formatSigned(decomp.totalEffectX) }} 份
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <UAlert
            color="primary"
            variant="soft"
            icon="i-lucide-git-commit-horizontal"
            :title="
              decompStep === 0
                ? '起點 A：降價前的原最適組合'
                : decompStep === 1
                  ? 'A → B：純替代效果（留在同一條 I₁）'
                  : 'B → C：純所得效果（跳上更高的 I₂）'
            "
            :description="
              decompStep === 0
                ? `可樂 $2 時，消費者選點 A（披薩 ${roundCh21(decomp.pointA.x, 1)} 份、可樂 ${roundCh21(decomp.pointA.y, 1)} 公升）。`
                : decompStep === 1
                  ? '畫一條平行於新預算線的虛線切在原無異曲線 I₁ 上得到假想點 B：滿足感不變，單純反映相對價格變化（多買可樂、少買披薩）。'
                  : '將虛線平行外推至新預算線得到最終點 C：相對價格不變，單純反映實質購買力提升（正常財兩者皆增）。'
            "
          />
        </div>

        <div class="lg:col-span-7 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
            <svg viewBox="0 0 400 260" class="w-full h-auto max-w-full select-none" role="img" aria-label="所得效果與替代效果分解圖">
              <!-- Initial Budget Line -->
              <line :x1="dX(0)" :y1="dY(bcInit.maxY)" :x2="dX(bcInit.maxX)" :y2="dY(0)" stroke="var(--econ-svg-muted-slate)" stroke-width="2" />
              <!-- New Budget Line -->
              <line :x1="dX(0)" :y1="dY(bcNew.maxY)" :x2="dX(bcNew.maxX)" :y2="dY(0)" stroke="#4f46e5" stroke-width="2.5" />

              <!-- Hypothetical Compensated Budget Line (dashed through B) -->
              <line
                v-if="decompStep >= 1"
                :x1="dX(0)"
                :y1="dY(bcComp.maxY)"
                :x2="dX(bcComp.maxX)"
                :y2="dY(0)"
                stroke="#d97706"
                stroke-width="2"
                stroke-dasharray="5,4"
              />

              <!-- ICs -->
              <polyline :points="decompIc1" fill="none" stroke="var(--econ-svg-axis)" stroke-width="2.2" />
              <polyline v-if="decompStep >= 2" :points="decompIc2" fill="none" stroke="#10b981" stroke-width="2.6" />

              <!-- Axes -->
              <line :x1="dL" :y1="dT" :x2="dL" :y2="260 - dB" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
              <line :x1="dL" :y1="260 - dB" :x2="400 - dR" :y2="260 - dB" stroke="var(--econ-svg-axis)" stroke-width="1.6" />

              <!-- Point A -->
              <circle :cx="dX(decomp.pointA.x)" :cy="dY(decomp.pointA.y)" r="5.5" fill="var(--econ-svg-text)" stroke="var(--econ-svg-point-stroke)" stroke-width="1.8" />
              <text :x="dX(decomp.pointA.x) + 8" :y="dY(decomp.pointA.y) + 4" fill="var(--econ-svg-text)" font-size="11" font-weight="700">A</text>

              <!-- Point B -->
              <template v-if="decompStep >= 1">
                <circle :cx="dX(decomp.pointB.x)" :cy="dY(decomp.pointB.y)" r="5.5" fill="#d97706" stroke="var(--econ-svg-point-stroke)" stroke-width="1.8" />
                <text :x="dX(decomp.pointB.x) - 16" :y="dY(decomp.pointB.y) + 4" fill="var(--econ-svg-amber-text)" font-size="11" font-weight="700">B</text>
              </template>

              <!-- Point C -->
              <template v-if="decompStep >= 2">
                <circle :cx="dX(decomp.pointC.x)" :cy="dY(decomp.pointC.y)" r="6" fill="#10b981" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />
                <text :x="dX(decomp.pointC.x) + 9" :y="dY(decomp.pointC.y) - 6" fill="var(--econ-svg-emerald-text)" font-size="11" font-weight="700">C（新最適）</text>
              </template>

              <text :x="dL + dW / 2" y="252" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700">披薩數量（份）</text>
              <text x="14" :y="dT + dH / 2" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700" :transform="`rotate(-90 14 ${dT + dH / 2})`">可樂數量（公升）</text>
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- PART 2: Giffen Good Lab -->
    <div class="pt-4 border-t border-stone-200 dark:border-stone-800 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">二、應用一：季芬財（Giffen Good）互動實驗室</h3>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
            肉類（$10）與馬鈴薯（基準 $2），預算 $100。拉高馬鈴薯價格，看看什麼時候會違反需求法則！
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <UButton
            size="xs"
            :color="goodMode === 'giffen' ? 'error' : 'neutral'"
            :variant="goodMode === 'giffen' ? 'solid' : 'soft'"
            @click="goodMode = 'giffen'; emit('complete')"
          >
            季芬財（所得效果壓過替代效果）
          </UButton>
          <UButton
            size="xs"
            :color="goodMode === 'inferior' ? 'primary' : 'neutral'"
            :variant="goodMode === 'inferior' ? 'solid' : 'soft'"
            @click="goodMode = 'inferior'; emit('complete')"
          >
            一般劣等財（替代效果仍較強）
          </UButton>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <div class="lg:col-span-5 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-2">
            <div class="flex justify-between text-xs sm:text-sm">
              <span class="font-semibold text-slate-800 dark:text-stone-200">馬鈴薯價格（基準 $2.0）</span>
              <span class="font-bold text-rose-700 dark:text-rose-300">${{ roundCh21(potatoPrice, 2) }} / 磅</span>
            </div>
            <USlider v-model="potatoPrice" :min="2.0" :max="3.5" :step="0.1" color="error" @update:model-value="emit('complete')" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
              <div class="text-xs text-slate-500 dark:text-stone-400">馬鈴薯購買量</div>
              <div
                class="text-base font-bold mt-1"
                :class="giffenDeltaPotatoes > 0.05 ? 'text-rose-700 dark:text-rose-300' : 'text-indigo-700 dark:text-indigo-300'"
              >
                {{ roundCh21(gBase.potatoes, 1) }} → {{ roundCh21(gCurr.potatoes, 1) }}
              </div>
              <div class="text-xs" :class="giffenDeltaPotatoes > 0.05 ? 'text-rose-600 dark:text-rose-400 font-semibold' : 'text-slate-500 dark:text-stone-400'">
                {{ giffenDeltaPotatoes > 0.05 ? '漲價反而買更多！' : giffenDeltaPotatoes < -0.05 ? '漲價買更少（符合常規）' : '與基準相同' }}
              </div>
            </div>
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
              <div class="text-xs text-slate-500 dark:text-stone-400">肉類購買量（奢侈品）</div>
              <div class="text-base font-bold text-slate-900 dark:text-stone-100 mt-1">
                {{ roundCh21(gBase.meat, 1) }} → {{ roundCh21(gCurr.meat, 1) }}
              </div>
              <div class="text-xs text-slate-500 dark:text-stone-400">
                變動 {{ formatSigned(giffenDeltaMeat) }} 磅
              </div>
            </div>
          </div>

          <UAlert
            :color="goodMode === 'giffen' && potatoPrice > 2 ? 'error' : 'primary'"
            variant="soft"
            icon="i-lucide-flame"
            :title="
              goodMode === 'giffen'
                ? '季芬財條件：強烈劣等財 + 所得效果 > 替代效果'
                : '一般劣等財：需求曲線依然向下傾斜'
            "
            :description="
              goodMode === 'giffen'
                ? '馬鈴薯佔極大生活費，漲價讓家庭瞬間變得很窮，只好狠心砍掉昂貴的肉類，改買更多能填飽肚子的馬鈴薯！所有季芬財必定是劣等財，但多數劣等財不是季芬財。'
                : '雖然馬鈴薯仍是劣等財，但當替代效果大於所得效果時，漲價依然會讓購買量下降。'
            "
          />
        </div>

        <div class="lg:col-span-7 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
            <svg viewBox="0 0 400 260" class="w-full h-auto max-w-full select-none" role="img" aria-label="季芬財肉類與馬鈴薯無異曲線圖">
              <!-- Initial Budget (10 meat, 50 potatoes) -->
              <line :x1="gX(0)" :y1="gY(50)" :x2="gX(10)" :y2="gY(0)" stroke="var(--econ-svg-muted-slate)" stroke-width="2" />
              <!-- New Budget -->
              <line :x1="gX(0)" :y1="gY(gCurr.maxPotatoes)" :x2="gX(10)" :y2="gY(0)" stroke="#e11d48" stroke-width="2.5" />

              <!-- Indifference curves -->
              <polyline :points="gIcBase" fill="none" stroke="var(--econ-svg-axis)" stroke-width="2" />
              <polyline :points="gIcCurr" fill="none" stroke="#e11d48" stroke-width="2.4" />

              <!-- Axes -->
              <line :x1="dL" :y1="dT" :x2="dL" :y2="260 - dB" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
              <line :x1="dL" :y1="260 - dB" :x2="400 - dR" :y2="260 - dB" stroke="var(--econ-svg-axis)" stroke-width="1.6" />

              <!-- Initial Optimum C -->
              <line :x1="dL" :y1="gY(gBase.potatoes)" :x2="gX(gBase.meat)" :y2="gY(gBase.potatoes)" stroke="var(--econ-svg-muted-slate)" stroke-width="1" stroke-dasharray="3,3" />
              <circle :cx="gX(gBase.meat)" :cy="gY(gBase.potatoes)" r="5" fill="var(--econ-svg-text)" stroke="var(--econ-svg-point-stroke)" stroke-width="1.8" />
              <text :x="gX(gBase.meat) + 8" :y="gY(gBase.potatoes) + 4" fill="var(--econ-svg-text)" font-size="11" font-weight="700">原最適 C</text>

              <!-- New Optimum E -->
              <line :x1="dL" :y1="gY(gCurr.potatoes)" :x2="gX(gCurr.meat)" :y2="gY(gCurr.potatoes)" stroke="#e11d48" stroke-width="1.2" stroke-dasharray="3,3" />
              <circle :cx="gX(gCurr.meat)" :cy="gY(gCurr.potatoes)" r="6" fill="#e11d48" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />
              <text :x="Math.max(gX(gCurr.meat) - 10, dL + 8)" :y="gY(gCurr.potatoes) - 10" fill="var(--econ-svg-rose-text)" font-size="11" font-weight="700">
                新最適 E ({{ roundCh21(gCurr.potatoes, 1) }})
              </text>

              <text :x="dL + dW / 2" y="252" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700">肉類數量（磅）</text>
              <text x="14" :y="dT + dH / 2" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700" :transform="`rotate(-90 14 ${dT + dH / 2})`">馬鈴薯數量（磅）</text>
            </svg>
          </div>
        </div>
      </div>

      <!-- Real-World Evidence Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-3.5 space-y-1">
          <div class="text-xs font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
            <UIcon name="i-lucide-book-open" class="size-4 text-amber-600 dark:text-amber-400" />
            歷史案例：19 世紀愛爾蘭馬鈴薯饑荒
          </div>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
            部分歷史學家指出，馬鈴薯佔當時愛爾蘭家庭飲食極大比重，價格飆漲引發龐大負所得效果，迫使家庭徹底放棄肉類、反而買進更多馬鈴薯來維持生存熱量。
          </p>
        </div>
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-3.5 space-y-1">
          <div class="text-xs font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
            <UIcon name="i-lucide-flask-conical" class="size-4 text-indigo-600 dark:text-indigo-400" />
            現代實證：湖南稻米補貼券田野實驗
          </div>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
            經濟學家 Jensen 與 Miller 在中國湖南進行五個月隨機田野實驗，發放稻米價格補貼券給貧困家庭。結果發現<strong>稻米降價反而讓貧困家庭減少吃米</strong>（改買更多肉與配菜），取消補貼後吃米量又回升，首度提供季芬行為的嚴謹實證！
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
