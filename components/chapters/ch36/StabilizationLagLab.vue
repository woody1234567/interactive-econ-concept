<script setup lang="ts">
import { ref, computed } from 'vue'
import { simulateStabilizationWave } from '~/utils/ch36Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const lagMonths = ref<number>(6)
const strength = ref<number>(0.7)
const activeGuidanceTab = ref<string>('date')

const guidanceTabs = [
  { label: '日期導向指引', value: 'date', icon: 'i-lucide-calendar' },
  { label: '指標門檻指引', value: 'threshold', icon: 'i-lucide-gauge' }
]

const result = computed(() =>
  simulateStabilizationWave({
    lagMonths: lagMonths.value,
    strength: strength.value
  })
)

function applyPreset(preset: 'passive' | 'ideal' | 'monetary' | 'fiscal') {
  if (preset === 'passive') {
    lagMonths.value = 0
    strength.value = 0
  } else if (preset === 'ideal') {
    lagMonths.value = 1
    strength.value = 0.75
  } else if (preset === 'monetary') {
    lagMonths.value = 6
    strength.value = 0.65
  } else {
    lagMonths.value = 16
    strength.value = 0.75
  }
  emit('complete')
}

function resetDefaults() {
  lagMonths.value = 6
  strength.value = 0.7
}

// SVG Coordinate mapping (viewBox 0 0 460 240)
const W = 460
const H = 240
const padL = 44
const padR = 20
const padT = 20
const padB = 34
const plotW = W - padL - padR
const plotH = H - padT - padB
const yRange = 8 // -8% to +8%

function xOf(month: number): number {
  return padL + (month / 36) * plotW
}

function yOf(gapPct: number): number {
  const clamped = Math.max(-yRange, Math.min(yRange, gapPct))
  return padT + ((yRange - clamped) / (2 * yRange)) * plotH
}

const naturalPath = computed(() =>
  result.value.points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xOf(pt.month).toFixed(1)} ${yOf(pt.naturalGap).toFixed(1)}`)
    .join(' ')
)

const netPath = computed(() =>
  result.value.points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xOf(pt.month).toFixed(1)} ${yOf(pt.netGap).toFixed(1)}`)
    .join(' ')
)

const verdictBadge = computed(() => {
  if (result.value.verdict === 'stabilized') {
    return { color: 'success' as const, label: '成功撫平波動（穩定）' }
  }
  if (result.value.verdict === 'destabilized') {
    return { color: 'error' as const, label: '時滯過長反而放大波動（不穩定）' }
  }
  return { color: 'neutral' as const, label: '波動幅度接近自然循環' }
})
</script>

<template>
  <section
    id="sec-stabilization"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">辯論一 · 景氣穩定政策</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Active vs. Passive Stabilization</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          貨幣與財政決策者應該積極穩定經濟嗎？
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="resetDefaults"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 經濟感冒時該開藥，還是讓身體自癒？
      </div>
      想像整個社會突然陷入悲觀：家庭縮減消費、企業暫緩蓋新廠，工廠機器停擺、失業率節節攀升。支持積極干預的經濟學家認為，這種資源閒置純屬浪費，政府與央行應立刻「逆風而行（Leaning against the wind）」降息或擴大支出來拉抬總合需求；但反對者卻引用醫師誓言「切勿傷害（Do no harm）」警告：政策從拍板到見效存在漫長的<strong>政策時滯（Policy Lag）</strong>，當刺激效果終於發酵時，景氣可能早已自行復甦，反而造成過熱與更劇烈的震盪。
    </div>

    <!-- Preset Buttons -->
    <div class="mt-4 flex flex-wrap gap-2">
      <UButton size="xs" variant="soft" color="neutral" @click="applyPreset('passive')">
        順其自然（不干預）
      </UButton>
      <UButton size="xs" variant="soft" color="success" @click="applyPreset('ideal')">
        理想情境（幾乎無時滯）
      </UButton>
      <UButton size="xs" variant="soft" color="primary" @click="applyPreset('monetary')">
        貨幣政策（約 6 個月時滯）
      </UButton>
      <UButton size="xs" variant="soft" color="error" @click="applyPreset('fiscal')">
        財政立法延宕（16 個月時滯）
      </UButton>
    </div>

    <!-- Main Interactive Lab -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Controls -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
              <span class="font-semibold text-stone-800 dark:text-stone-200">政策生效時滯（Policy Lag）</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ lagMonths }} 個月</span>
            </div>
            <USlider
              v-model="lagMonths"
              :min="0"
              :max="20"
              :step="1"
              color="primary"
              @update:model-value="emit('complete')"
            />
            <p class="mt-1 text-xs text-stone-500 dark:text-stone-400">
              貨幣政策約需 6 個月影響投資與消費；財政政策因國會審議與發包可能長達 12–20 個月。
            </p>
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1.5">
              <span class="font-semibold text-stone-800 dark:text-stone-200">逆風政策介入強度</span>
              <span class="font-bold text-amber-700 dark:text-amber-300">{{ Math.round(strength * 100) }}%</span>
            </div>
            <USlider
              v-model="strength"
              :min="0"
              :max="1.0"
              :step="0.05"
              color="secondary"
              @update:model-value="emit('complete')"
            />
            <p class="mt-1 text-xs text-stone-500 dark:text-stone-400">
              0% 代表被動不干預；越高代表衰退時刺激越猛烈、過熱時緊縮越強。
            </p>
          </div>
        </div>

        <!-- KPI Metrics -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-stone-500 dark:text-stone-400">自然景氣波動幅度</div>
            <div class="text-lg font-bold text-stone-800 dark:text-stone-200 mt-0.5">{{ result.naturalRms }}%</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-stone-500 dark:text-stone-400">干預後波動變化</div>
            <div
              class="text-lg font-bold mt-0.5"
              :class="
                result.verdict === 'stabilized'
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : result.verdict === 'destabilized'
                    ? 'text-rose-700 dark:text-rose-300'
                    : 'text-stone-700 dark:text-stone-300'
              "
            >
              {{ result.volatilityChangePct > 0 ? '+' : '' }}{{ result.volatilityChangePct }}%
            </div>
          </div>
        </div>

        <UAlert
          :color="verdictBadge.color"
          variant="soft"
          :title="verdictBadge.label"
          :description="
            result.verdict === 'destabilized'
              ? '當政策效果在衰退結束、景氣自然反彈後才抵達，原本用來救市的刺激反而會把經濟推向過度膨脹，加劇大起大落！'
              : result.verdict === 'stabilized'
                ? '在時滯夠短且預測準確的情況下，逆風操作能有效墊高衰退谷底、削平過熱峰頂。'
                : '目前的介入強度或時滯使干預前後的整體波動幅度相差不大。'
          "
        />
      </div>

      <!-- SVG Chart -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="text-xs font-semibold text-stone-700 dark:text-stone-300">產出缺口軌跡模擬（36 個月）</span>
          <div class="flex flex-wrap items-center gap-3 text-xs">
            <span class="inline-flex items-center gap-1.5 text-stone-600 dark:text-stone-400">
              <span class="w-4 h-0.5 border-t-2 border-dashed border-stone-400 dark:border-stone-600" />
              無干預自然波動
            </span>
            <span class="inline-flex items-center gap-1.5 text-indigo-700 dark:text-indigo-300 font-medium">
              <span class="w-4 h-0.5 bg-indigo-600" />
              政策干預後軌跡
            </span>
          </div>
        </div>

        <svg
          :viewBox="`0 0 ${W} ${H}`"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="政策時滯與景氣循環波動模擬圖"
        >
          <!-- Shaded recession zone (below 0) -->
          <rect
            :x="padL"
            :y="yOf(0)"
            :width="plotW"
            :height="yOf(-yRange) - yOf(0)"
            fill="var(--econ-svg-area-rose)"
            opacity="0.45"
          />

          <!-- Horizontal gridlines -->
          <g v-for="val in [-6, -3, 0, 3, 6]" :key="val">
            <line
              :x1="padL"
              :y1="yOf(val)"
              :x2="W - padR"
              :y2="yOf(val)"
              :stroke="val === 0 ? '#78716c' : '#e7e5e4'"
              :stroke-width="val === 0 ? 1.5 : 1"
            />
            <text
              :x="padL - 6"
              :y="yOf(val) + 4"
              text-anchor="end"
              font-size="11"
              fill="var(--econ-svg-muted)"
            >
              {{ val > 0 ? `+${val}%` : `${val}%` }}
            </text>
          </g>

          <!-- Vertical time markers -->
          <g v-for="m in [0, 6, 12, 18, 24, 30, 36]" :key="m">
            <line
              :x1="xOf(m)"
              :y1="padT"
              :x2="xOf(m)"
              :y2="H - padB"
              stroke="var(--econ-svg-grid)"
              stroke-width="1"
            />
            <text
              :x="xOf(m)"
              :y="H - 12"
              text-anchor="middle"
              font-size="11"
              fill="var(--econ-svg-muted)"
            >
              {{ m }}月
            </text>
          </g>

          <!-- Zone Labels -->
          <text :x="W - padR - 4" :y="padT + 14" text-anchor="end" font-size="11" fill="var(--econ-svg-amber-text)">
            景氣過熱區（通膨壓力）
          </text>
          <text :x="W - padR - 4" :y="H - padB - 8" text-anchor="end" font-size="11" fill="var(--econ-svg-rose-text)">
            景氣衰退區（失業上升）
          </text>

          <!-- Lag indicator bracket -->
          <g v-if="lagMonths > 0 && strength > 0">
            <line
              :x1="xOf(0)"
              :y1="padT + 6"
              :x2="xOf(lagMonths)"
              :y2="padT + 6"
              stroke="#d97706"
              stroke-width="2"
            />
            <text
              :x="(xOf(0) + xOf(lagMonths)) / 2"
              :y="padT + 20"
              text-anchor="middle"
              font-size="11"
              font-weight="600"
              fill="var(--econ-svg-amber-text)"
            >
              時滯 {{ lagMonths }}m
            </text>
          </g>

          <!-- Natural Wave -->
          <path
            :d="naturalPath"
            fill="none"
            stroke="var(--econ-svg-muted)"
            stroke-width="2"
            stroke-dasharray="5 4"
          />

          <!-- Net Wave -->
          <path
            :d="netPath"
            fill="none"
            :stroke="result.verdict === 'destabilized' ? '#e11d48' : '#4f46e5'"
            stroke-width="2.8"
          />
        </svg>
      </div>
    </div>

    <!-- Pro vs Con Comparison -->
    <div class="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-4">
        <div class="flex items-center gap-2 font-bold text-emerald-900 dark:text-emerald-200 text-sm mb-2">
          <UIcon name="i-lucide-thumbs-up" class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          正方：應該積極穩定經濟
        </div>
        <ul class="space-y-1.5 text-xs sm:text-sm text-stone-700 dark:text-stone-300 list-disc pl-4">
          <li>民間悲觀情緒容易自我實現，造成工廠閒置與非自願失業，純屬社會資源浪費。</li>
          <li>衰退時擴大政府支出、減稅與增加貨幣供給，過熱時反向緊縮，能減少景氣震盪帶來的痛苦。</li>
        </ul>
      </div>

      <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-4">
        <div class="flex items-center gap-2 font-bold text-rose-900 dark:text-rose-200 text-sm mb-2">
          <UIcon name="i-lucide-thumbs-down" class="w-4 h-4 text-rose-600 dark:text-rose-400" />
          反方：不該頻繁介入
        </div>
        <ul class="space-y-1.5 text-xs sm:text-sm text-stone-700 dark:text-stone-300 list-disc pl-4">
          <li>貨幣政策（約 6 個月）與財政政策（漫長國會立法）都有嚴重時滯，而總體經濟預測極不精準。</li>
          <li>歷史上許多劇烈波動（包含 1930 年代大蕭條）都與失當的政策介入有關，過度干預反而弊大於利。</li>
        </ul>
      </div>
    </div>

    <!-- Zero Lower Bound Forward Guidance Extension -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div class="text-sm font-bold text-stone-900 dark:text-stone-100">
          延伸情境：當利率已經降到接近 0% 時，央行如何與市場溝通？
        </div>
        <UBadge color="secondary" variant="subtle" size="xs">前瞻指引 Forward Guidance</UBadge>
      </div>
      <UTabs
        v-model="activeGuidanceTab"
        :items="guidanceTabs"
        color="primary"
        variant="pill"
        size="sm"
      />
      <div v-if="activeGuidanceTab === 'date'" class="mt-3 text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
        <strong>日期導向（例如承諾「低利率至少維持到兩年後」）：</strong>雖然傳達了寬鬆意願，但存在一大風險——市場可能誤以為「央行掌握了我們不知道的悲觀內幕，未來兩年經濟一定很慘」，反而讓企業與家庭緊抱現金、不敢消費與投資。
      </div>
      <div v-else class="mt-3 text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
        <strong>指標門檻導向（例如承諾「只要失業率高於 6.5% 且預期通膨不超過 2.5%，就維持近零利率」）：</strong>讓升息時機明確取決於經濟復甦進度，比單純綁定日曆日期更具彈性與透明度；但央行仍須澄清 2.5% 只是暫時門檻，而非放棄長期 2% 通膨承諾，以免動搖市場對長期物價穩定的信心。
      </div>
    </div>
  </section>
</template>
