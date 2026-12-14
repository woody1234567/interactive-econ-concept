<script setup lang="ts">
import { ref, computed } from 'vue'
import { calcShortRunUnemployment, sampleSrpcCurve } from '~/utils/ch35Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const naturalRate = ref<number>(5.0)
const expectedInflation = ref<number>(2.0)
const actualInflation = ref<number>(2.0)
const sensitivityA = ref<number>(0.75)
const activeStage = ref<'A' | 'B' | 'C' | 'custom'>('A')

const currentUnemployment = computed(() =>
  calcShortRunUnemployment(
    naturalRate.value,
    actualInflation.value,
    expectedInflation.value,
    sensitivityA.value
  )
)

const lowSrpcPath = computed(() => buildPath(sampleSrpcCurve(naturalRate.value, 2.0, sensitivityA.value)))
const currentSrpcPath = computed(() =>
  buildPath(sampleSrpcCurve(naturalRate.value, expectedInflation.value, sensitivityA.value))
)

// SVG coordinate mapping (viewBox 0 0 420 270)
const xU = (u: number) => 56 + (u / 10) * 336
const yPi = (pi: number) => 228 - (pi / 11) * 198

function buildPath(pts: { unemployment: number; inflation: number }[]): string {
  if (!pts.length) return ''
  return pts
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xU(p.unemployment).toFixed(1)} ${yPi(p.inflation).toFixed(1)}`)
    .join(' ')
}

function setStage(stage: 'A' | 'B' | 'C') {
  activeStage.value = stage
  naturalRate.value = 5.0
  sensitivityA.value = 0.75
  if (stage === 'A') {
    expectedInflation.value = 2.0
    actualInflation.value = 2.0
  } else if (stage === 'B') {
    expectedInflation.value = 2.0
    actualInflation.value = 6.0
  } else {
    expectedInflation.value = 6.0
    actualInflation.value = 6.0
  }
  emit('complete')
}

function onCustomChange() {
  activeStage.value = 'custom'
  emit('complete')
}

function resetLab() {
  setStage('A')
}

const surpriseInflation = computed(() =>
  Math.round((actualInflation.value - expectedInflation.value) * 10) / 10
)

const stageSummary = computed(() => {
  if (surpriseInflation.value > 0.05) {
    return {
      color: 'warning' as const,
      title: '短期擴張驚喜（實際通膨 > 預期通膨）',
      body: `實際通膨高出預期 ${surpriseInflation.value.toFixed(1)} 個百分點。由於名目工資是先前依較低預期簽訂的，企業利潤增加而擴大招募，失業率暫時降至 ${currentUnemployment.value.toFixed(1)}%（低於自然率 ${naturalRate.value.toFixed(1)}%）。`
    }
  }
  if (surpriseInflation.value < -0.05) {
    return {
      color: 'error' as const,
      title: '短期緊縮衝擊（實際通膨 < 預期通膨）',
      body: `實際通膨低於預期 ${Math.abs(surpriseInflation.value).toFixed(1)} 個百分點。企業面對高於預期的實質工資成本而縮減生產，失業率暫時攀升至 ${currentUnemployment.value.toFixed(1)}%（高於自然率 ${naturalRate.value.toFixed(1)}%）。`
    }
  }
  return {
    color: 'success' as const,
    title: '長期均衡（實際通膨 = 預期通膨）',
    body: `民眾預期與現實完全一致，短期菲利浦曲線正好在通膨率 ${expectedInflation.value.toFixed(1)}% 處與垂直長期曲線相交，失業率回歸自然失業率 ${naturalRate.value.toFixed(1)}%。`
  }
})
</script>

<template>
  <section
    id="sec-expectations-shift"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="warning" variant="subtle" size="sm">自然率假說 · 預期移動</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Expectations & Shifting SRPC</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          通膨預期與短期菲利浦曲線的移動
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

    <!-- Self-contained Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 為什麼「拉高通膨換低失業」只能騙到一次？
      </div>
      想像央行突然加大印鈔力度刺激景氣。第一年物價從 2% 跳升到 6%，但勞工的薪資合約仍是去年以「2% 通膨」談定的，企業覺得請人變便宜了，於是大舉徵才、失業率漂亮下滑。
      但好景不常——到了隔年，勞工與廠商看穿了高通膨會持續，開始全面要求加薪與漲價。當<strong>預期通膨（Expected Inflation）</strong>追上現實，短期菲利浦曲線就會整條向右上方移動！
    </div>

    <!-- Formula Ribbon -->
    <div class="mt-4 rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 px-4 py-3 text-center">
      <div class="text-xs font-semibold text-indigo-700 dark:text-indigo-300 mb-1">預期附加菲利浦曲線核心方程式</div>
      <div class="text-sm sm:text-base font-mono font-bold text-stone-900 dark:text-stone-100">
        失業率 ({{ currentUnemployment.toFixed(1) }}%) = 自然失業率 ({{ naturalRate.toFixed(1) }}%) − {{ sensitivityA.toFixed(2) }} × (實際通膨 {{ actualInflation.toFixed(1) }}% − 預期通膨 {{ expectedInflation.toFixed(1) }}%)
      </div>
    </div>

    <!-- Stage Walkthrough Buttons -->
    <div class="mt-4 flex flex-wrap gap-2">
      <UButton
        size="xs"
        :variant="activeStage === 'A' ? 'solid' : 'soft'"
        color="neutral"
        @click="setStage('A')"
      >
        階段 A：低通膨長期均衡 (π=2%, πᵉ=2%)
      </UButton>
      <UButton
        size="xs"
        :variant="activeStage === 'B' ? 'solid' : 'soft'"
        color="primary"
        @click="setStage('B')"
      >
        階段 B：擴張驚喜！短期沿線滑上 (π=6%, πᵉ=2%)
      </UButton>
      <UButton
        size="xs"
        :variant="activeStage === 'C' ? 'solid' : 'soft'"
        color="error"
        @click="setStage('C')"
      >
        階段 C：預期追上！曲線右移回自然率 (π=6%, πᵉ=6%)
      </UButton>
    </div>

    <!-- Controls + SVG -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-5 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-semibold text-stone-800 dark:text-stone-200">實際通膨率（π）</span>
            <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ actualInflation.toFixed(1) }}%</span>
          </div>
          <USlider
            v-model="actualInflation"
            :min="0"
            :max="9"
            :step="0.5"
            color="primary"
            @update:model-value="onCustomChange"
          />
        </div>

        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-semibold text-stone-800 dark:text-stone-200">預期通膨率（πᵉ）— 決定曲線位置</span>
            <span class="font-bold text-rose-700 dark:text-rose-300">{{ expectedInflation.toFixed(1) }}%</span>
          </div>
          <USlider
            v-model="expectedInflation"
            :min="0"
            :max="9"
            :step="0.5"
            color="error"
            @update:model-value="onCustomChange"
          />
        </div>

        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-semibold text-stone-800 dark:text-stone-200">自然失業率（uₙ）</span>
            <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ naturalRate.toFixed(1) }}%</span>
          </div>
          <USlider
            v-model="naturalRate"
            :min="3.5"
            :max="7.0"
            :step="0.5"
            color="success"
            @update:model-value="onCustomChange"
          />
        </div>

        <UAlert
          :color="stageSummary.color"
          variant="soft"
          :title="stageSummary.title"
          :description="stageSummary.body"
        />
      </div>

      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200 mb-2">
          短期菲利浦曲線移動模擬（交點永遠在 π = πᵉ）
        </div>
        <svg viewBox="0 0 420 270" class="w-full h-auto max-w-full select-none">
          <!-- Axes -->
          <line x1="56" y1="228" x2="396" y2="228" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <line x1="56" y1="228" x2="56" y2="22" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <text x="226" y="260" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)" font-weight="600">
            失業率（Unemployment Rate, %）
          </text>
          <text x="16" y="125" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)" font-weight="600" transform="rotate(-90 16 125)">
            通貨膨脹率（%）
          </text>

          <!-- Ticks -->
          <g v-for="uTick in [2, 4, 5, 6, 8]" :key="`eu-${uTick}`">
            <line :x1="xU(uTick)" y1="228" :x2="xU(uTick)" y2="233" stroke="var(--econ-svg-muted)" />
            <text :x="xU(uTick)" y="245" text-anchor="middle" font-size="10.5" fill="var(--econ-svg-muted)">{{ uTick }}%</text>
          </g>
          <g v-for="pTick in [2, 4, 6, 8, 10]" :key="`ep-${pTick}`">
            <line x1="51" :y1="yPi(pTick)" x2="56" :y2="yPi(pTick)" stroke="var(--econ-svg-muted)" />
            <text x="47" :y="yPi(pTick) + 4" text-anchor="end" font-size="10.5" fill="var(--econ-svg-muted)">{{ pTick }}%</text>
          </g>

          <!-- LRPC -->
          <line
            :x1="xU(naturalRate)"
            y1="28"
            :x2="xU(naturalRate)"
            y2="228"
            stroke="#059669"
            stroke-width="2.6"
          />
          <text :x="xU(naturalRate)" y="20" text-anchor="middle" font-size="11" fill="var(--econ-svg-emerald-text)" font-weight="700">
            LRPC ({{ naturalRate.toFixed(1) }}%)
          </text>

          <!-- Reference low-expected SRPC (pi^e = 2%) -->
          <path
            :d="lowSrpcPath"
            fill="none"
            stroke="#93c5fd"
            stroke-width="2"
            stroke-dasharray="5 4"
          />

          <!-- Current SRPC -->
          <path
            :d="currentSrpcPath"
            fill="none"
            stroke="#e11d48"
            stroke-width="2.8"
          />

          <!-- Intersection marker (u_n, pi^e) -->
          <circle
            :cx="xU(naturalRate)"
            :cy="yPi(expectedInflation)"
            r="4.5"
            fill="#059669"
          />
          <text
            :x="xU(naturalRate) + 8"
            :y="yPi(expectedInflation) + 4"
            font-size="10.5"
            fill="var(--econ-svg-emerald-text)"
            font-weight="700"
          >
            預期 πᵉ = {{ expectedInflation.toFixed(1) }}%
          </text>

          <!-- A -> B -> C reference arrow hints when in stage B or C -->
          <g v-if="activeStage === 'B' || activeStage === 'C'">
            <circle :cx="xU(5)" :cy="yPi(2)" r="4" fill="var(--econ-svg-muted)" />
            <text :x="xU(5) + 8" :y="yPi(2) + 12" font-size="11" fill="var(--econ-svg-muted)" font-weight="700">A</text>
            <circle :cx="xU(2)" :cy="yPi(6)" r="4" fill="#4f46e5" />
            <text :x="xU(2) - 12" :y="yPi(6) - 6" font-size="11" fill="var(--econ-svg-indigo-text)" font-weight="700">B</text>
            <line
              v-if="activeStage === 'C'"
              :x1="xU(2.3)"
              :y1="yPi(6)"
              :x2="xU(4.7)"
              :y2="yPi(6)"
              stroke="#e11d48"
              stroke-width="1.8"
              stroke-dasharray="4 3"
            />
          </g>

          <!-- Current point guides -->
          <line
            :x1="xU(currentUnemployment)"
            :y1="yPi(actualInflation)"
            :x2="xU(currentUnemployment)"
            y2="228"
            stroke="#4f46e5"
            stroke-width="1.2"
            stroke-dasharray="3 3"
          />
          <line
            x1="56"
            :y1="yPi(actualInflation)"
            :x2="xU(currentUnemployment)"
            :y2="yPi(actualInflation)"
            stroke="#4f46e5"
            stroke-width="1.2"
            stroke-dasharray="3 3"
          />

          <!-- Active point -->
          <circle
            :cx="xU(currentUnemployment)"
            :cy="yPi(actualInflation)"
            r="6.5"
            fill="#4f46e5"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="2"
          />
        </svg>
        <p class="mt-2 text-xs text-stone-600 dark:text-stone-400">
          關鍵洞察：「<strong>上升中的通膨</strong>」能在短期壓低失業率，但「<strong>維持在高檔的通膨</strong>」一旦被大家習慣並納入預期，就無法降低失業率。
        </p>
      </div>
    </div>
  </section>
</template>
