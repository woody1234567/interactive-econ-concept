<script setup lang="ts">
import {
  REAL_WORLD_ELASTICITIES,
  calcPriceElasticityDemand,
  formatCh05Dollar,
  formatPercent
} from '~/utils/ch05Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// 1. Midpoint Calculator (Textbook A: $4, 120 <-> B: $6, 80)
const p1 = ref(4)
const q1 = ref(120)
const p2 = ref(6)
const q2 = ref(80)
const direction = ref<'AtoB' | 'BtoA'>('AtoB')

const activeFrom = computed(() => (direction.value === 'AtoB' ? { p: p1.value, q: q1.value } : { p: p2.value, q: q2.value }))
const activeTo = computed(() => (direction.value === 'AtoB' ? { p: p2.value, q: q2.value } : { p: p1.value, q: q1.value }))

const calcResult = computed(() =>
  calcPriceElasticityDemand(activeFrom.value.p, activeFrom.value.q, activeTo.value.p, activeTo.value.q)
)

function resetMidpoint() {
  p1.value = 4
  q1.value = 120
  p2.value = 6
  q2.value = 80
  direction.value = 'AtoB'
  emit('complete')
}

function toggleDirection(dir: 'AtoB' | 'BtoA') {
  direction.value = dir
  emit('complete')
}

// 2. Figure 1: Five Varieties of Demand Curves
interface CurveCase {
  id: 'perfectly-inelastic' | 'inelastic' | 'unit-elastic' | 'elastic' | 'perfectly-elastic'
  label: string
  elasticityText: string
  qAt4: number
  qAt5: number | null
  summary: string
  memoryTip: string
}

const curveCases: CurveCase[] = [
  {
    id: 'perfectly-inelastic',
    label: '完全無彈性 (E = 0)',
    elasticityText: 'E = 0',
    qAt4: 100,
    qAt5: 100,
    summary: '需求曲線為垂直線：不論價格從 $4 漲到 $5，需求量固定維持 100，完全不變（例如救命胰島素）。',
    memoryTip: '記憶訣竅：Inelastic（無彈性）垂直線就像英文字母「I」！'
  },
  {
    id: 'inelastic',
    label: '缺乏彈性 (E < 1)',
    elasticityText: 'E ≈ 0.47 (< 1)',
    qAt4: 100,
    qAt5: 90,
    summary: '需求曲線較陡峭：價格上漲 22%（$4 → $5），需求量僅下降 11%（100 → 90），數量變動幅度小於價格變動。',
    memoryTip: '常見於必需品或缺乏替代品的商品（如雞蛋、醫療）。'
  },
  {
    id: 'unit-elastic',
    label: '單一彈性 (E = 1)',
    elasticityText: 'E = 1.00',
    qAt4: 100,
    qAt5: 80,
    summary: '價格上漲 22%（$4 → $5），需求量恰好下降 22%（100 → 80），兩者百分比變動完全相同。',
    memoryTip: '在單一彈性下，漲價與降價都不會改變總收益。'
  },
  {
    id: 'elastic',
    label: '富有彈性 (E > 1)',
    elasticityText: 'E = 3.00 (> 1)',
    qAt4: 100,
    qAt5: 50,
    summary: '需求曲線較平緩：價格上漲 22%（$4 → $5），需求量大幅銳減 67%（100 → 50），消費者反應非常劇烈。',
    memoryTip: '常見於奢侈品或替代品眾多的商品（如特定品牌飲料）。'
  },
  {
    id: 'perfectly-elastic',
    label: '完全有彈性 (E = ∞)',
    elasticityText: 'E = ∞',
    qAt4: 100,
    qAt5: null,
    summary: '需求曲線為水平線（P = $4）：價格高於 $4 需求量立刻歸零；恰好在 $4 消費者願買任意數量；低於 $4 需求量無限大。',
    memoryTip: '極端情況：代表消費者對價格極度敏感，絲毫不願多付一分錢。'
  }
]

const selectedCaseId = ref<CurveCase['id']>('inelastic')
const selectedCase = computed(() => curveCases.find((c) => c.id === selectedCaseId.value) ?? curveCases[1]!)

function selectCurveCase(id: CurveCase['id']) {
  selectedCaseId.value = id
  emit('complete')
}

// 3. Four Determinants Interactive Cards
interface DeterminantItem {
  id: string
  title: string
  subtitleEn: string
  inelasticEx: string
  elasticEx: string
  explanation: string
}

const determinants: DeterminantItem[] = [
  {
    id: 'substitutes',
    title: '1. 相近替代品的多寡',
    subtitleEn: 'Availability of Close Substitutes',
    inelasticEx: '雞蛋（缺乏相近替代品 → 缺乏彈性）',
    elasticEx: '奶油 vs. 人造奶油（輕鬆互換 → 富有彈性）',
    explanation: '商品越容易找到相近替代品，一旦漲價消費者就越容易「跳槽」，需求價格彈性就越大。'
  },
  {
    id: 'necessity',
    title: '2. 必需品 vs. 奢侈品',
    subtitleEn: 'Necessities versus Luxuries',
    inelasticEx: '看醫生（多數人視為必需品 → 缺乏彈性）',
    elasticEx: '帆船（多數人視為奢侈品 → 富有彈性）',
    explanation: '必需品即使漲價仍得購買；奢侈品漲價則容易放棄。注意：某物是必需或奢侈取決於「買家偏好」，而非商品本身屬性！'
  },
  {
    id: 'market-def',
    title: '3. 市場定義的寬窄',
    subtitleEn: 'Definition of the Market',
    inelasticEx: '食物（市場極寬、無替代品 → 缺乏彈性）',
    elasticEx: '冰淇淋 → 香草冰淇淋（市場極窄 → 極具彈性）',
    explanation: '市場範圍畫得越窄，越容易找到其他替代選項（例如不吃香草可以改吃巧克力），彈性就越高。'
  },
  {
    id: 'time-horizon',
    title: '4. 時間長短',
    subtitleEn: 'Time Horizon',
    inelasticEx: '油價上漲 10% 後 1 年內（用量僅降 2.5%）',
    elasticEx: '油價上漲 10% 後 5 年後（用量下降 6.0%）',
    explanation: '時間越長，消費者調整空間越大：除了少開車，還能換購省油車、改搭大眾運輸或搬到公司附近。'
  }
]

const activeDeterminantId = ref('substitutes')
const activeDeterminant = computed(
  () => determinants.find((d) => d.id === activeDeterminantId.value) ?? determinants[0]!
)

// SVG coordinate helpers for Figure 1 (viewBox 0 0 360 230)
function figX(q: number) {
  return 54 + (q / 130) * 276
}
function figY(p: number) {
  return 192 - (p / 7) * 158
}

const curvePath = computed(() => {
  switch (selectedCase.value.id) {
    case 'perfectly-inelastic':
      return `M ${figX(100)} ${figY(6.5)} L ${figX(100)} ${figY(0.5)}`
    case 'inelastic':
      return `M ${figX(78)} ${figY(6.5)} Q ${figX(92)} ${figY(4.6)} ${figX(114)} ${figY(2.3)}`
    case 'unit-elastic':
      return `M ${figX(62)} ${figY(6.4)} Q ${figX(86)} ${figY(4.6)} ${figX(122)} ${figY(2.8)}`
    case 'elastic':
      return `M ${figX(24)} ${figY(5.6)} Q ${figX(65)} ${figY(4.6)} ${figX(125)} ${figY(3.6)}`
    case 'perfectly-elastic':
      return `M ${figX(0)} ${figY(4)} L ${figX(125)} ${figY(4)}`
    default:
      return ''
  }
})
</script>

<template>
  <section id="sec-demand-elasticity" class="scroll-mt-24">
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            <UIcon name="i-lucide-activity" class="h-4 w-4" />
            <span>需求價格彈性 · 中點法與決定因素</span>
          </div>
          <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
            需求價格彈性、四大決定因素與中點法
          </h2>
        </div>

        <UButton
          icon="i-lucide-rotate-ccw"
          variant="soft"
          color="neutral"
          size="xs"
          @click="resetMidpoint"
        >
          重設預設值
        </UButton>
      </div>

      <!-- Self-contained Background Story -->
      <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
        <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
          背景故事 · 當汽油價格突然大漲 10%
        </div>
        想像中東爆發衝突導致原油供應中斷，或是經濟繁榮推升全球用油需求，讓加油站的汽油價格一口氣上漲 <strong>10%</strong>。根據需求法則，我們都知道「民眾會少買一點汽油」，但這只告訴了我們<strong>方向</strong>，沒有告訴我們<strong>幅度</strong>！經濟學實證發現：油價漲 10%，<strong>一年內</strong>汽油消費量只會減少約 <strong>2.5%</strong>，但<strong>五年後</strong>會減少約 <strong>6%</strong>（一半是因為少開車，另一半是因為換了更省油的車）。要精確量化買家與賣家對價格變動的反應程度，就是本章主角——<strong>彈性（Elasticity）</strong>。
      </div>

      <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
        <strong>需求價格彈性（Price Elasticity of Demand）</strong>定義為「需求量變動百分比 ÷ 價格變動百分比」（經濟學慣例取正值／絕對值）。以下三個互動面板帶你掌握中點法計算、五種曲線形狀與四大決定因素：
      </p>

      <!-- Sub-lab 1: Midpoint Method vs Standard Method -->
      <div class="mt-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
              實驗一：為什麼需要「中點法（Midpoint Method）」？
            </h3>
            <p class="text-xs text-slate-500 dark:text-stone-400 mt-0.5">
              試著切換「從 A 到 B」與「從 B 到 A」，觀察一般百分比法如何因基準點不同而矛盾，而中點法永遠給出相同答案。
            </p>
          </div>
          <div class="flex items-center gap-1.5">
            <UButton
              size="xs"
              :color="direction === 'AtoB' ? 'primary' : 'neutral'"
              :variant="direction === 'AtoB' ? 'solid' : 'outline'"
              @click="toggleDirection('AtoB')"
            >
              A → B（漲價）
            </UButton>
            <UButton
              size="xs"
              :color="direction === 'BtoA' ? 'primary' : 'neutral'"
              :variant="direction === 'BtoA' ? 'solid' : 'outline'"
              @click="toggleDirection('BtoA')"
            >
              B → A（降價）
            </UButton>
          </div>
        </div>

        <div class="mt-4 grid gap-4 lg:grid-cols-2">
          <!-- Sliders for A and B -->
          <div class="space-y-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
                  <span>A 點價格 P₁</span>
                  <span class="font-mono text-indigo-700 dark:text-indigo-300">{{ formatCh05Dollar(p1, 1) }}</span>
                </div>
                <input
                  v-model.number="p1"
                  type="range"
                  min="1"
                  max="10"
                  step="0.5"
                  class="econ-slider mt-1.5"
                  @input="emit('complete')"
                >
              </div>
              <div>
                <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
                  <span>A 點數量 Q₁</span>
                  <span class="font-mono text-indigo-700 dark:text-indigo-300">{{ q1 }}</span>
                </div>
                <input
                  v-model.number="q1"
                  type="range"
                  min="20"
                  max="200"
                  step="10"
                  class="econ-slider mt-1.5"
                  @input="emit('complete')"
                >
              </div>
            </div>

            <div class="border-t border-stone-100 dark:border-stone-800/80 pt-3 grid grid-cols-2 gap-3">
              <div>
                <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
                  <span>B 點價格 P₂</span>
                  <span class="font-mono text-amber-700 dark:text-amber-300">{{ formatCh05Dollar(p2, 1) }}</span>
                </div>
                <input
                  v-model.number="p2"
                  type="range"
                  min="1"
                  max="10"
                  step="0.5"
                  class="econ-slider-amber mt-1.5"
                  @input="emit('complete')"
                >
              </div>
              <div>
                <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
                  <span>B 點數量 Q₂</span>
                  <span class="font-mono text-amber-700 dark:text-amber-300">{{ q2 }}</span>
                </div>
                <input
                  v-model.number="q2"
                  type="range"
                  min="20"
                  max="200"
                  step="10"
                  class="econ-slider-amber mt-1.5"
                  @input="emit('complete')"
                >
              </div>
            </div>

            <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 px-3 py-2 text-xs text-slate-600 dark:text-stone-400 font-mono">
              中點（Midpoint）：P̄ = {{ formatCh05Dollar((p1 + p2) / 2, 2) }}，Q̄ = {{ ((q1 + q2) / 2).toFixed(1) }}
            </div>
          </div>

          <!-- Comparison Results -->
          <div class="grid gap-3 sm:grid-cols-2">
            <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30 p-4">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-rose-800 dark:text-rose-300">一般百分比法</span>
                <UBadge color="error" variant="subtle" size="xs">
                  方向會影響結果
                </UBadge>
              </div>
              <div class="mt-2 font-mono text-2xl font-extrabold text-rose-700 dark:text-rose-300">
                {{
                  direction === 'AtoB'
                    ? (calcResult.standardFrom1To2 !== null ? (Number.isFinite(calcResult.standardFrom1To2) ? calcResult.standardFrom1To2.toFixed(2) : '∞') : '—')
                    : (calcResult.standardFrom1To2 !== null ? (Number.isFinite(calcResult.standardFrom1To2) ? calcResult.standardFrom1To2.toFixed(2) : '∞') : '—')
                }}
              </div>
              <p class="mt-1.5 text-[11px] leading-relaxed text-rose-900/80 dark:text-rose-200/80">
                因為分母採用「起點數值」，從 A→B 算得
                <strong>{{ calcPriceElasticityDemand(p1, q1, p2, q2).standardFrom1To2?.toFixed(2) ?? '—' }}</strong>，
                反向 B→A 卻變成
                <strong>{{ calcPriceElasticityDemand(p1, q1, p2, q2).standardFrom2To1?.toFixed(2) ?? '—' }}</strong>！
              </p>
            </div>

            <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35 p-4">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-emerald-800 dark:text-emerald-300">中點法（標準作法）</span>
                <UBadge color="success" variant="subtle" size="xs">
                  雙向一致
                </UBadge>
              </div>
              <div class="mt-2 flex items-baseline gap-2">
                <span class="font-mono text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">
                  {{
                    calcResult.elasticity === null
                      ? '—'
                      : Number.isFinite(calcResult.elasticity)
                        ? calcResult.elasticity.toFixed(2)
                        : '∞'
                  }}
                </span>
                <span class="text-xs font-bold text-emerald-700 dark:text-emerald-300">{{ calcResult.categoryZh }}</span>
              </div>
              <div class="mt-1.5 space-y-0.5 text-[11px] font-mono text-emerald-900/80 dark:text-emerald-200/80">
                <div>%ΔP = {{ calcResult.pctChangeP !== null ? formatPercent(calcResult.pctChangeP) : '—' }}</div>
                <div>%ΔQ = {{ calcResult.pctChangeQ !== null ? formatPercent(calcResult.pctChangeQ) : '—' }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Sub-lab 2: Figure 1 Five Varieties of Demand Curves -->
      <div class="mt-6">
        <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
          實驗二：五種需求曲線光譜
        </h3>
        <p class="text-xs text-slate-500 dark:text-stone-400 mt-0.5">
          經驗法則：通過同一點的曲線<strong>越平緩，彈性越大；越陡峭，彈性越小</strong>。點選下方五種情境觀察價格從 $4 漲到 $5（+22%）時的變化：
        </p>

        <div class="mt-3 flex flex-wrap gap-2">
          <UButton
            v-for="item in curveCases"
            :key="item.id"
            size="xs"
            :color="selectedCaseId === item.id ? 'primary' : 'neutral'"
            :variant="selectedCaseId === item.id ? 'solid' : 'outline'"
            @click="selectCurveCase(item.id)"
          >
            {{ item.label }}
          </UButton>
        </div>

        <div class="mt-4 grid gap-4 lg:grid-cols-[1.15fr_1fr] items-center">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
            <svg viewBox="0 0 360 230" class="w-full h-auto select-none">
              <!-- Axes -->
              <line x1="54" y1="22" x2="54" y2="192" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
              <line x1="54" y1="192" x2="342" y2="192" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
              <text x="16" y="28" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-bold">價格 P</text>
              <text x="294" y="216" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-bold">數量 Q</text>

              <!-- Price guides $4 and $5 -->
              <line
                x1="54"
                :y1="figY(4)"
                :x2="figX(100)"
                :y2="figY(4)"
                stroke="var(--econ-svg-muted-slate)"
                stroke-width="1"
                stroke-dasharray="4 3"
              />
              <text x="28" :y="figY(4) + 4" class="fill-slate-700 dark:fill-stone-200 text-[11px] font-mono font-bold">$4</text>

              <template v-if="selectedCase.qAt5 !== null">
                <line
                  x1="54"
                  :y1="figY(5)"
                  :x2="figX(selectedCase.qAt5)"
                  :y2="figY(5)"
                  stroke="var(--econ-svg-muted-slate)"
                  stroke-width="1"
                  stroke-dasharray="4 3"
                />
                <text x="28" :y="figY(5) + 4" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-mono font-bold">$5</text>

                <!-- Vertical guides to Q -->
                <line
                  :x1="figX(100)"
                  :y1="figY(4)"
                  :x2="figX(100)"
                  y2="192"
                  stroke="var(--econ-svg-muted-slate)"
                  stroke-width="1"
                  stroke-dasharray="4 3"
                />
                <text :x="figX(100) - 10" y="207" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-mono font-bold">100</text>

                <template v-if="selectedCase.qAt5 !== 100">
                  <line
                    :x1="figX(selectedCase.qAt5)"
                    :y1="figY(5)"
                    :x2="figX(selectedCase.qAt5)"
                    y2="192"
                    stroke="#6366f1"
                    stroke-width="1.2"
                    stroke-dasharray="4 3"
                  />
                  <text :x="figX(selectedCase.qAt5) - 8" y="207" class="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-mono font-bold">
                    {{ selectedCase.qAt5 }}
                  </text>
                </template>
              </template>

              <!-- Demand Curve -->
              <path
                :d="curvePath"
                fill="none"
                stroke="#4f46e5"
                stroke-width="3"
                stroke-linecap="round"
              />

              <!-- Points -->
              <circle
                v-if="selectedCase.id !== 'perfectly-elastic'"
                :cx="figX(100)"
                :cy="figY(4)"
                r="4.5"
                fill="var(--econ-svg-text)"
              />
              <circle
                v-if="selectedCase.qAt5 !== null"
                :cx="figX(selectedCase.qAt5)"
                :cy="figY(5)"
                r="5"
                fill="#4f46e5"
                stroke="var(--econ-svg-point-stroke)"
                stroke-width="1.5"
              />

              <!-- Curve Label -->
              <text x="275" y="42" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">
                {{ selectedCase.elasticityText }}
              </text>
            </svg>
          </div>

          <div class="space-y-3">
            <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-4">
              <div class="flex items-center justify-between">
                <span class="text-sm font-bold text-indigo-900 dark:text-indigo-200">{{ selectedCase.label }}</span>
                <UBadge color="primary" variant="solid" size="xs">
                  {{ selectedCase.elasticityText }}
                </UBadge>
              </div>
              <p class="mt-2 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
                {{ selectedCase.summary }}
              </p>
            </div>

            <UAlert
              color="warning"
              variant="soft"
              icon="i-lucide-lightbulb"
              title="經濟直覺與記憶法"
              :description="selectedCase.memoryTip"
            />
          </div>
        </div>
      </div>

      <!-- Sub-lab 3: Four Determinants + FYI Real-World Elasticities -->
      <div class="mt-6 grid gap-5 lg:grid-cols-2">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
            影響需求彈性的四大決定因素
          </h3>
          <div class="mt-3 flex flex-wrap gap-1.5">
            <UButton
              v-for="det in determinants"
              :key="det.id"
              size="xs"
              :color="activeDeterminantId === det.id ? 'primary' : 'neutral'"
              :variant="activeDeterminantId === det.id ? 'solid' : 'soft'"
              @click="activeDeterminantId = det.id; emit('complete')"
            >
              {{ det.title }}
            </UButton>
          </div>
          <div class="mt-3 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 space-y-2">
            <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300">
              {{ activeDeterminant.title }}（{{ activeDeterminant.subtitleEn }}）
            </div>
            <p class="text-xs leading-relaxed text-slate-600 dark:text-stone-400">
              {{ activeDeterminant.explanation }}
            </p>
            <div class="grid gap-2 pt-1 text-[11px]">
              <div class="rounded-md bg-amber-50 dark:bg-amber-950/35 px-2.5 py-1.5 text-amber-900 dark:text-amber-200">
                <strong>較缺乏彈性：</strong>{{ activeDeterminant.inelasticEx }}
              </div>
              <div class="rounded-md bg-emerald-50 dark:bg-emerald-950/35 px-2.5 py-1.5 text-emerald-900 dark:text-emerald-200">
                <strong>較富有彈性：</strong>{{ activeDeterminant.elasticEx }}
              </div>
            </div>
          </div>
        </div>

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
              真實世界商品的需求彈性估計
            </h3>
            <UBadge color="neutral" variant="subtle" size="xs">
              實證估計值
            </UBadge>
          </div>
          <div class="mt-3 space-y-2">
            <div
              v-for="item in REAL_WORLD_ELASTICITIES"
              :key="item.id"
              class="rounded-lg bg-white dark:bg-stone-900 px-3 py-2 border border-stone-100 dark:border-stone-800/80"
            >
              <div class="flex items-center justify-between text-xs">
                <span class="font-semibold text-slate-800 dark:text-stone-200">
                  {{ item.goodZh }} <span class="text-slate-400 dark:text-stone-500 font-normal">({{ item.goodEn }})</span>
                </span>
                <span
                  class="font-mono font-bold"
                  :class="item.elasticity < 1 ? 'text-amber-700 dark:text-amber-300' : 'text-indigo-700 dark:text-indigo-300'"
                >
                  {{ item.elasticity.toFixed(1) }}
                </span>
              </div>
              <div class="mt-1 h-1.5 w-full rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
                <div
                  class="h-full rounded-full transition-all duration-300"
                  :class="item.elasticity < 1 ? 'bg-amber-400' : 'bg-indigo-500'"
                  :style="{ width: `${Math.min(100, (item.elasticity / 4.4) * 100)}%` }"
                />
              </div>
              <p class="mt-1 text-[11px] text-slate-500 dark:text-stone-400">
                {{ item.noteZh }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
