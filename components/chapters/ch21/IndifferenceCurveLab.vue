<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  computeCesMrs,
  computePerfectComplementsUtility,
  computePerfectSubstitutesUtility,
  generateCesIndifferenceCurve,
  roundCh21
} from '~/utils/ch21Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// 1. Bowed IC & MRS Explorer
// Utility U = sqrt(x * y) => x * y = 24 (matches MRS high at low pizza, low at high pizza)
// At x = 2, y = 12 (MRS = 6); at x = 6, y = 4 (MRS = 0.67)
const pizzaPos = ref(2.5)
const baseUtility = Math.sqrt(24) // U^2 = 24

const currentPoint = computed(() => {
  const x = pizzaPos.value
  const y = 24 / x
  const mrs = computeCesMrs(x, y, 0.5, 1)
  return { x, y, mrs }
})

// SVG mapping for MRS explorer (viewBox 0 0 400 260)
const mPadL = 48
const mPadR = 24
const mPadT = 20
const mPadB = 42
const mPlotW = 400 - mPadL - mPadR
const mPlotH = 260 - mPadT - mPadB
const mMaxX = 10
const mMaxY = 18

const mToX = (x: number) => mPadL + (x / mMaxX) * mPlotW
const mToY = (y: number) => mPadT + mPlotH - (y / mMaxY) * mPlotH

const buildPolyline = (pts: { x: number; y: number }[], mapX: (v: number) => number, mapY: (v: number) => number) =>
  pts.map((p) => `${roundCh21(mapX(p.x), 1)},${roundCh21(mapY(p.y), 1)}`).join(' ')

const ic1Path = computed(() =>
  buildPolyline(generateCesIndifferenceCurve(Math.sqrt(12), 0.5, 1, 0.6, 9.6, mMaxY, 60), mToX, mToY)
)
const ic2Path = computed(() =>
  buildPolyline(generateCesIndifferenceCurve(baseUtility, 0.5, 1, 1.3, 9.6, mMaxY, 60), mToX, mToY)
)
const ic3Path = computed(() =>
  buildPolyline(generateCesIndifferenceCurve(Math.sqrt(42), 0.5, 1, 2.3, 9.6, mMaxY, 60), mToX, mToY)
)

// Tangent line segment at currentPoint
const tangentLine = computed(() => {
  const { x, y, mrs } = currentPoint.value
  const dx = 1.2
  const x1 = Math.max(0.5, x - dx)
  const y1 = y + mrs * (x - x1)
  const x2 = Math.min(9.5, x + dx)
  const y2 = y - mrs * (x2 - x)
  return {
    x1: mToX(x1),
    y1: mToY(Math.min(mMaxY, Math.max(0, y1))),
    x2: mToX(x2),
    y2: mToY(Math.min(mMaxY, Math.max(0, y2)))
  }
})

// 2. Non-crossing proof stepper
const proofStep = ref(0)
const proofSteps = [
  {
    title: '假設兩條無異曲線相交於點 B',
    desc: '如果兩條曲線相交於 B，代表點 A 與點 B 在同一條曲線上，點 B 與點 C 則在另一條曲線上。'
  },
  {
    title: '推理：A 與 B 一樣好，B 與 C 也一樣好',
    desc: '根據無異曲線的定義，消費者在 A 與 B 的滿足感相同，在 B 與 C 的滿足感也相同，因此 A 與 C 的滿足感必須完全相等。'
  },
  {
    title: '矛盾！點 C 的兩種商品都比點 A 更多',
    desc: '在圖上點 C 位於點 A 的右上方，披薩與可樂都比點 A 更多！既然消費者「越多越好」，C 必定嚴格優於 A，絕不可能一樣滿意。故無異曲線絕不相交！'
  }
]

const selectProofStep = (idx: number) => {
  proofStep.value = idx
  emit('complete')
}

// 3. Preference Spectrum Tabs
const spectrumTab = ref('substitutes')
const spectrumTabs = [
  { label: '完全替代品（硬幣）', value: 'substitutes' },
  { label: '一般偏好（披薩與可樂）', value: 'normal' },
  { label: '完全互補品（左右腳鞋）', value: 'complements' }
]

const dimesQty = ref(2)
const nickelsQty = ref(2)
const subUtility = computed(() =>
  computePerfectSubstitutesUtility(dimesQty.value, nickelsQty.value, 2)
)

const rightShoes = ref(5)
const leftShoes = ref(7)
const compUtility = computed(() =>
  computePerfectComplementsUtility(rightShoes.value, leftShoes.value)
)

const handleSpectrumChange = () => {
  emit('complete')
}
</script>

<template>
  <section
    id="sec-indifference"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 space-y-6"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="secondary" variant="subtle" size="sm">核心概念 · 消費者偏好</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">無異曲線與 MRS</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          無異曲線（Indifference Curves）、邊際替代率與偏好光譜
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="pizzaPos = 2.5; proofStep = 0; emit('complete')"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 荷包之外，你有多愛披薩與可樂？
      </div>
      知道自己買得起什麼之後，接下來要問的是「你最想要什麼」。把所有會讓你<strong>一樣開心</strong>的披薩與可樂組合連成一條線，就叫做<strong>無異曲線（Indifference Curve）</strong>。想像你此刻<strong>肚子超餓、卻不太渴</strong>（手上一堆可樂、只有一點披薩），你一定願意拿好幾公升可樂去換 1 份披薩；反之，當你吃飽喝少、口乾舌燥時，你對披薩就沒那麼執著了。這種「願意用多少可樂換 1 份披薩」的心理交換率，就是<strong>邊際替代率（Marginal Rate of Substitution, MRS）</strong>。
    </div>

    <!-- Part A: Interactive MRS Explorer -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-semibold text-slate-800 dark:text-stone-200">沿無異曲線 I₂ 移動（調整披薩數量）</span>
            <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ roundCh21(currentPoint.x, 1) }} 份披薩</span>
          </div>
          <USlider
            v-model="pizzaPos"
            :min="1.5"
            :max="8"
            :step="0.5"
            color="primary"
            @update:model-value="emit('complete')"
          />
          <div class="flex flex-wrap gap-2 pt-1">
            <UButton size="xs" variant="soft" color="secondary" @click="pizzaPos = 2; emit('complete')">
              極餓狀態（2 份披薩）
            </UButton>
            <UButton size="xs" variant="soft" color="primary" @click="pizzaPos = 6; emit('complete')">
              極渴狀態（6 份披薩）
            </UButton>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">目前組合（同一條 I₂）</div>
            <div class="text-sm font-bold text-slate-900 dark:text-stone-100 mt-1">
              披薩 {{ roundCh21(currentPoint.x, 1) }} 份
            </div>
            <div class="text-sm font-bold text-slate-900 dark:text-stone-100">
              可樂 {{ roundCh21(currentPoint.y, 1) }} 公升
            </div>
          </div>
          <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-3">
            <div class="text-xs text-amber-800 dark:text-amber-300 font-semibold">邊際替代率（MRS）</div>
            <div class="text-xl font-bold text-amber-700 dark:text-amber-300 mt-0.5">
              {{ roundCh21(currentPoint.mrs, 2) }}
            </div>
            <div class="text-xs text-amber-800/80 dark:text-amber-300/80">公升可樂 / 份披薩</div>
          </div>
        </div>

        <UAlert
          color="primary"
          variant="soft"
          icon="i-lucide-sparkles"
          :title="currentPoint.mrs >= 3 ? '手邊披薩稀缺：MRS 很高！' : currentPoint.mrs <= 1.2 ? '手邊可樂稀缺：MRS 很低！' : '均衡過渡區：MRS 隨數量遞減'"
          :description="
            currentPoint.mrs >= 3
              ? `此時你有很多可樂但披薩很少，必須給你約 ${roundCh21(currentPoint.mrs, 1)} 公升可樂，你才願意放棄 1 份披薩。`
              : currentPoint.mrs <= 1.2
                ? `此時你已經有很多披薩、可樂不多，只要給約 ${roundCh21(currentPoint.mrs, 1)} 公升可樂，你就願意換出 1 份披薩。`
                : '這就是無異曲線「向原點內凸（bowed inward）」的原因：人們更願意拿手中充裕的商品去交換稀缺的商品。'
          "
        />
      </div>

      <div class="lg:col-span-7 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg
            viewBox="0 0 400 260"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="無異曲線與邊際替代率互動圖"
          >
            <!-- Grid -->
            <g stroke="var(--econ-svg-grid)" stroke-width="1">
              <line v-for="y in [4, 8, 12, 16]" :key="'iy-' + y" :x1="mPadL" :y1="mToY(y)" :x2="400 - mPadR" :y2="mToY(y)" />
              <line v-for="x in [2, 4, 6, 8, 10]" :key="'ix-' + x" :x1="mToX(x)" :y1="mPadT" :x2="mToX(x)" :y2="260 - mPadB" />
            </g>

            <!-- Indifference Curves I1, I2, I3 -->
            <polyline :points="ic1Path" fill="none" stroke="var(--econ-svg-muted-slate)" stroke-width="2" />
            <polyline :points="ic2Path" fill="none" stroke="#4f46e5" stroke-width="3" />
            <polyline :points="ic3Path" fill="none" stroke="#10b981" stroke-width="2.2" />

            <!-- Curve Labels -->
            <text :x="mToX(9.2)" :y="mToY(12 / 9.2) - 5" fill="var(--econ-svg-muted-slate)" font-size="11" font-weight="700">I₁ (較低)</text>
            <text :x="mToX(9.2)" :y="mToY(24 / 9.2) - 6" fill="var(--econ-svg-indigo-text)" font-size="11" font-weight="700">I₂</text>
            <text :x="mToX(9.2)" :y="mToY(42 / 9.2) - 6" fill="var(--econ-svg-emerald-text)" font-size="11" font-weight="700">I₃ (較高)</text>

            <!-- Tangent line showing MRS slope -->
            <line
              :x1="tangentLine.x1"
              :y1="tangentLine.y1"
              :x2="tangentLine.x2"
              :y2="tangentLine.y2"
              stroke="#d97706"
              stroke-width="2.2"
              stroke-dasharray="4,3"
            />

            <!-- Axes -->
            <line :x1="mPadL" :y1="mPadT" :x2="mPadL" :y2="260 - mPadB" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
            <line :x1="mPadL" :y1="260 - mPadB" :x2="400 - mPadR" :y2="260 - mPadB" stroke="var(--econ-svg-axis)" stroke-width="1.8" />

            <!-- Ticks -->
            <g fill="var(--econ-svg-text)" font-size="11">
              <text v-for="y in [0, 4, 8, 12, 16]" :key="'ty-' + y" :x="mPadL - 7" :y="mToY(y) + 4" text-anchor="end">{{ y }}</text>
              <text v-for="x in [0, 2, 4, 6, 8, 10]" :key="'tx-' + x" :x="mToX(x)" :y="260 - mPadB + 15" text-anchor="middle">{{ x }}</text>
            </g>

            <!-- Axis titles -->
            <text :x="mPadL + mPlotW / 2" y="252" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700">披薩數量（份）</text>
            <text x="14" :y="mPadT + mPlotH / 2" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700" :transform="`rotate(-90 14 ${mPadT + mPlotH / 2})`">可樂數量（公升）</text>

            <!-- Active Point -->
            <circle
              :cx="mToX(currentPoint.x)"
              :cy="mToY(currentPoint.y)"
              r="6"
              fill="#d97706"
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="2"
            />
            <text
              :x="Math.min(mToX(currentPoint.x) + 10, 310)"
              :y="Math.max(mToY(currentPoint.y) - 10, 32)"
              fill="var(--econ-svg-amber-text)"
              font-size="11"
              font-weight="700"
            >
              MRS = {{ roundCh21(currentPoint.mrs, 2) }}
            </text>
          </svg>
        </div>
      </div>
    </div>

    <!-- Part B: Four Properties + Interactive Non-Crossing Contradiction -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">無異曲線的四大性質與「不相交」反證法</h3>
        <UBadge color="error" variant="subtle" size="xs">必考邏輯</UBadge>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 space-y-1">
          <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300">性質 1 · 越高越好</div>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">人們通常偏好「越多越好」，因此越往右上方的無異曲線代表越高的滿足感（I₃ &gt; I₂ &gt; I₁）。</p>
        </div>
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 space-y-1">
          <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300">性質 2 · 向右下傾斜</div>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">若兩種商品消費者都喜歡，減少其中一種時，必須增加另一種才能維持同等滿足。</p>
        </div>
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 space-y-1">
          <div class="text-xs font-bold text-rose-700 dark:text-rose-300">性質 3 · 絕不相交</div>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">若相交，將推導出「兩樣都比較多的組合，竟然跟兩樣都比較少的組合一樣好」的荒謬矛盾。</p>
        </div>
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 space-y-1">
          <div class="text-xs font-bold text-amber-700 dark:text-amber-300">性質 4 · 向原點內凸</div>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">人們較願意放棄手中充裕的商品、珍惜稀缺商品，導致邊際替代率（MRS）沿線遞減。</p>
        </div>
      </div>

      <!-- Interactive Contradiction Proof -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center bg-white dark:bg-stone-900 rounded-xl border border-rose-200/80 dark:border-rose-800/60 p-3 sm:p-4">
        <div class="lg:col-span-5 min-w-0">
          <svg viewBox="0 0 300 200" class="w-full h-auto max-w-[260px] mx-auto lg:max-w-none select-none" role="img" aria-label="無異曲線不可相交反證圖">
            <line x1="36" y1="16" x2="36" y2="170" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
            <line x1="36" y1="170" x2="280" y2="170" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
            <!-- Two illegally crossing curves -->
            <path d="M 60 40 Q 130 120 250 152" fill="none" stroke="#4f46e5" stroke-width="2.5" />
            <path d="M 95 25 Q 145 128 255 135" fill="none" stroke="#e11d48" stroke-width="2.5" />
            <!-- Points A, B, C -->
            <circle cx="88" cy="76" r="5" :fill="proofStep >= 1 ? '#4f46e5' : '#94a3b8'" />
            <text x="72" y="74" fill="var(--econ-svg-text)" font-size="12" font-weight="700">A</text>

            <circle cx="174" cy="128" r="5.5" fill="var(--econ-svg-text)" />
            <text x="174" y="148" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700">B（交點）</text>

            <circle cx="112" cy="54" r="5" :fill="proofStep >= 2 ? '#e11d48' : '#94a3b8'" />
            <text x="122" y="54" fill="var(--econ-svg-rose-text)" font-size="12" font-weight="700">C</text>

            <!-- Highlight C dominates A -->
            <line
              v-if="proofStep === 2"
              x1="88"
              y1="76"
              x2="112"
              y2="54"
              stroke="#e11d48"
              stroke-width="2"
              stroke-dasharray="3,2"
            />
            <text x="158" y="190" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11">披薩</text>
            <text x="14" y="95" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" transform="rotate(-90 14 95)">可樂</text>
          </svg>
        </div>
        <div class="lg:col-span-7 space-y-3 min-w-0">
          <div class="flex flex-wrap gap-2">
            <UButton
              v-for="(s, idx) in proofSteps"
              :key="idx"
              size="xs"
              :color="proofStep === idx ? 'error' : 'neutral'"
              :variant="proofStep === idx ? 'solid' : 'soft'"
              @click="selectProofStep(idx)"
            >
              步驟 {{ idx + 1 }}
            </UButton>
          </div>
          <div class="rounded-lg bg-rose-50/70 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/70 p-3">
            <div class="text-xs sm:text-sm font-bold text-rose-900 dark:text-rose-200">{{ proofSteps[proofStep].title }}</div>
            <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 mt-1 leading-relaxed">
              {{ proofSteps[proofStep].desc }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Part C: Preference Spectrum (Substitutes vs Normal vs Complements) -->
    <div class="space-y-4">
      <div>
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">極端偏好光譜：商品越容易替代，曲線越平直</h3>
        <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">切換下方分頁，觀察兩種極端商品的無異曲線形狀與滿足感計算方式。</p>
      </div>

      <UTabs v-model="spectrumTab" :items="spectrumTabs" @update:model-value="handleSpectrumChange">
        <template #content="{ item }">
          <!-- Perfect Substitutes -->
          <div v-if="item.value === 'substitutes'" class="pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div class="lg:col-span-5 space-y-3 min-w-0">
              <div class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
                <strong>完全替代品（Perfect Substitutes）</strong>：假設有人送你 5 分與 10 分硬幣，你只在乎總金額，永遠願意用 <strong>2 枚 5 分硬幣換 1 枚 10 分硬幣</strong>（固定 MRS = 2），因此無異曲線是一條筆直的斜線！
              </div>
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-3 space-y-3">
                <div class="space-y-1">
                  <div class="flex justify-between text-xs">
                    <span>10 分硬幣（Dimes）</span>
                    <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ dimesQty }} 枚</span>
                  </div>
                  <USlider v-model="dimesQty" :min="0" :max="4" :step="1" color="primary" @update:model-value="emit('complete')" />
                </div>
                <div class="space-y-1">
                  <div class="flex justify-between text-xs">
                    <span>5 分硬幣（Nickels）</span>
                    <span class="font-bold text-amber-700 dark:text-amber-300">{{ nickelsQty }} 枚</span>
                  </div>
                  <USlider v-model="nickelsQty" :min="0" :max="6" :step="1" color="secondary" @update:model-value="emit('complete')" />
                </div>
                <div class="text-xs font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 rounded-lg p-2.5">
                  總價值 = {{ subUtility * 5 }} 分（等同 {{ subUtility }} 枚 5 分硬幣），MRS 恆為 2
                </div>
              </div>
            </div>
            <div class="lg:col-span-7 min-w-0">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3">
                <svg viewBox="0 0 360 220" class="w-full h-auto max-w-full select-none" role="img" aria-label="完全替代品直線無異曲線">
                  <line x1="48" y1="20" x2="48" y2="180" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
                  <line x1="48" y1="180" x2="330" y2="180" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
                  <!-- Straight lines I1 (U=2), I2 (U=4), I3 (U=6) -->
                  <line x1="48" y1="140" x2="108" y2="180" stroke="var(--econ-svg-muted-slate)" stroke-width="2" />
                  <line x1="48" y1="100" x2="168" y2="180" stroke="#6366f1" stroke-width="2.2" />
                  <line x1="48" y1="60" x2="228" y2="180" stroke="#4338ca" stroke-width="2.6" />
                  <text x="114" y="174" fill="var(--econ-svg-muted-slate)" font-size="11">I₁</text>
                  <text x="174" y="174" fill="#6366f1" font-size="11">I₂</text>
                  <text x="234" y="174" fill="var(--econ-svg-indigo-text)" font-size="11">I₃</text>
                  <!-- Active point -->
                  <circle :cx="48 + dimesQty * 60" :cy="180 - nickelsQty * 20" r="6" fill="#d97706" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />
                  <text x="190" y="208" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700">10 分硬幣（枚）</text>
                  <text x="16" y="100" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700" transform="rotate(-90 16 100)">5 分硬幣（枚）</text>
                </svg>
              </div>
            </div>
          </div>

          <!-- Normal Bowed -->
          <div v-else-if="item.value === 'normal'" class="pt-4">
            <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
              <strong>現實世界的大多數商品（如披薩與可樂）</strong>介於兩者之間：它們不是完全替代品（直線），也不是完全互補品（直角），而是溫和地<strong>向原點內凸</strong>。當商品越容易互相取代（例如可口可樂與百事可樂），曲線會越接近直線；當商品越需要搭配使用（例如滑雪板與固定器），曲線則會彎得越劇烈。
            </div>
          </div>

          <!-- Perfect Complements -->
          <div v-else class="pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div class="lg:col-span-5 space-y-3 min-w-0">
              <div class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
                <strong>完全互補品（Perfect Complements）</strong>：就像左腳鞋與右腳鞋，你只在乎能湊成幾雙！5 隻左腳配 7 隻右腳，和 5 隻左腳配 5 隻右腳一樣都只能穿 5 雙，多出來的單隻鞋完全沒用，無異曲線呈現<strong>90 度直角（L 型）</strong>。
              </div>
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-3 space-y-3">
                <div class="space-y-1">
                  <div class="flex justify-between text-xs">
                    <span>右腳鞋數量</span>
                    <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ rightShoes }} 隻</span>
                  </div>
                  <USlider v-model="rightShoes" :min="1" :max="9" :step="1" color="primary" @update:model-value="emit('complete')" />
                </div>
                <div class="space-y-1">
                  <div class="flex justify-between text-xs">
                    <span>左腳鞋數量</span>
                    <span class="font-bold text-amber-700 dark:text-amber-300">{{ leftShoes }} 隻</span>
                  </div>
                  <USlider v-model="leftShoes" :min="1" :max="9" :step="1" color="secondary" @update:model-value="emit('complete')" />
                </div>
                <div class="text-xs font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 rounded-lg p-2.5">
                  可湊成完整鞋數 = min({{ rightShoes }}, {{ leftShoes }}) = {{ compUtility }} 雙
                  <span v-if="rightShoes !== leftShoes" class="font-normal text-slate-600 dark:text-stone-400">
                    （多出 {{ Math.abs(rightShoes - leftShoes) }} 隻無效單鞋）
                  </span>
                </div>
              </div>
            </div>
            <div class="lg:col-span-7 min-w-0">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3">
                <svg viewBox="0 0 360 220" class="w-full h-auto max-w-full select-none" role="img" aria-label="完全互補品直角無異曲線">
                  <line x1="48" y1="20" x2="48" y2="180" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
                  <line x1="48" y1="180" x2="330" y2="180" stroke="var(--econ-svg-axis)" stroke-width="1.6" />
                  <!-- Right angle curves for 3, 5, 7 pairs -->
                  <polyline points="123,28 123,135 320,135" fill="none" stroke="var(--econ-svg-muted-slate)" stroke-width="2" />
                  <polyline points="173,28 173,105 320,105" fill="none" stroke="#6366f1" stroke-width="2.4" />
                  <polyline points="223,28 223,75 320,75" fill="none" stroke="#10b981" stroke-width="2.4" />
                  <text x="300" y="130" fill="var(--econ-svg-muted-slate)" font-size="11">3 雙</text>
                  <text x="300" y="100" fill="var(--econ-svg-indigo-text)" font-size="11">5 雙</text>
                  <text x="300" y="70" fill="var(--econ-svg-emerald-text)" font-size="11">7 雙</text>
                  <!-- Active shoe bundle -->
                  <circle :cx="48 + rightShoes * 25" :cy="180 - leftShoes * 15" r="6" fill="#d97706" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />
                  <text x="190" y="208" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700">右腳鞋（隻）</text>
                  <text x="16" y="100" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700" transform="rotate(-90 16 100)">左腳鞋（隻）</text>
                </svg>
              </div>
            </div>
          </div>
        </template>
      </UTabs>
    </div>
  </section>
</template>
