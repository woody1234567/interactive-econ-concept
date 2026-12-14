<script setup lang="ts">
import { findTypicalEfficientScale, typicalFirmCosts } from '~/utils/ch13Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const hasInteracted = ref(false)
function markDone() {
  if (!hasInteracted.value) {
    hasInteracted.value = true
    emit('complete')
  }
}

const probeQ = ref(6)
const lumpSumTax = ref(0)
const perUnitTax = ref(0)

function resetDefault() {
  probeQ.value = 6
  lumpSumTax.value = 0
  perUnitTax.value = 0
  markDone()
}

function applyPreset(kind: 'none' | 'lump' | 'unit') {
  if (kind === 'none') {
    lumpSumTax.value = 0
    perUnitTax.value = 0
  } else if (kind === 'lump') {
    lumpSumTax.value = 3.0
    perUnitTax.value = 0
  } else {
    lumpSumTax.value = 0
    perUnitTax.value = 0.5
  }
  markDone()
}

// SVG geometry (viewBox 0 0 430 270)
const padL = 48
const padR = 32
const padT = 20
const padB = 38
const plotW = 430 - padL - padR
const plotH = 270 - padT - padB

const maxQ = 13
const maxY = 3.5

function px(q: number): number {
  return padL + (q / maxQ) * plotW
}
function py(val: number): number {
  const clamped = Math.min(Math.max(val, 0), maxY)
  return padT + plotH - (clamped / maxY) * plotH
}

function samplePath(
  key: 'atc' | 'avc' | 'afc' | 'mc',
  lump: number,
  unit: number,
  qStart: number,
  qEnd: number
): string {
  const pts: string[] = []
  const steps = 60
  for (let i = 0; i <= steps; i++) {
    const q = qStart + ((qEnd - qStart) * i) / steps
    const val = typicalFirmCosts(q, lump, unit)[key]
    if (val <= maxY + 0.05) {
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${px(q).toFixed(1)} ${py(val).toFixed(1)}`)
    }
  }
  return pts.join(' ')
}

const hasTaxShift = computed(() => lumpSumTax.value > 0 || perUnitTax.value > 0)

// Base curves (shown as dashed reference when tax > 0)
const baseAtcPath = computed(() => samplePath('atc', 0, 0, 1.1, 13))
const baseAvcPath = computed(() => samplePath('avc', 0, 0, 0.5, 13))
const baseAfcPath = computed(() => samplePath('afc', 0, 0, 0.9, 13))
const baseMcPath = computed(() => samplePath('mc', 0, 0, 0.5, 12.2))

// Shifted (current) curves
const curAtcPath = computed(() => samplePath('atc', lumpSumTax.value, perUnitTax.value, 1.1, 13))
const curAvcPath = computed(() => samplePath('avc', lumpSumTax.value, perUnitTax.value, 0.5, 13))
const curAfcPath = computed(() => samplePath('afc', lumpSumTax.value, perUnitTax.value, 0.9, 13))
const curMcPath = computed(() => samplePath('mc', lumpSumTax.value, perUnitTax.value, 0.5, 12.2))

const probeBase = computed(() => typicalFirmCosts(probeQ.value, 0, 0))
const probeCur = computed(() => typicalFirmCosts(probeQ.value, lumpSumTax.value, perUnitTax.value))
const effScale = computed(() => findTypicalEfficientScale(lumpSumTax.value, perUnitTax.value))

const phaseInfo = computed(() => {
  if (probeQ.value < 4) {
    return {
      title: '分工紅利區（邊際產量遞增）',
      desc: '團隊剛開始分工合作，每多生產 1 單位所需的額外時間反而更短，因此 MC 曲線向下走低。',
      color: 'success' as const
    }
  }
  if (probeQ.value <= effScale.value.q) {
    return {
      title: '邊際成本上升，但仍低於平均成本',
      desc: '邊際產量開始遞減使 MC 往上攀升，但因為 MC 仍低於 ATC，整體平均總成本還在往下拉。',
      color: 'primary' as const
    }
  }
  return {
    title: '擁擠遞減區（MC 高於 ATC）',
    desc: '產線過度擁擠導致 MC 超越 ATC，從此每多做 1 單位都會把平均總成本往上推高。',
    color: 'error' as const
  }
})

const yTicks = [0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5]
</script>

<template>
  <section
    id="sec-typical-curves"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <UBadge color="primary" variant="subtle">典型廠商成本曲線</UBadge>
          <UBadge color="error" variant="soft">定額稅 vs. 從量稅移位</UBadge>
        </div>
        <h2 class="mt-2 text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          先分工後擁擠的典型曲線與稅負移位實驗室
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        color="neutral"
        variant="soft"
        size="xs"
        @click="resetDefault"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 漢堡店的團隊分工與市府新稅提案
      </div>
      真實世界的工廠或餐廳通常不會在雇第 2 個人就立刻擠爆——前幾位員工可以分工（一人煎肉排、一人烤麵包、一人結帳），使效率先上升、<strong>邊際成本（MC）先降後升</strong>。除此之外，如果市政府正考慮向漢堡店開徵「<strong>每年固定執照費（定額稅）</strong>」或「<strong>每顆漢堡從量稅</strong>」，到底哪幾條成本曲線會往上移動？拖動下方滑桿立刻觀察！
    </div>

    <!-- Policy Presets -->
    <div class="mt-4 flex flex-wrap gap-2">
      <UButton
        size="xs"
        :color="!hasTaxShift ? 'primary' : 'neutral'"
        :variant="!hasTaxShift ? 'solid' : 'outline'"
        @click="applyPreset('none')"
      >
        無額外稅負（基準）
      </UButton>
      <UButton
        size="xs"
        :color="lumpSumTax > 0 && perUnitTax === 0 ? 'secondary' : 'neutral'"
        :variant="lumpSumTax > 0 && perUnitTax === 0 ? 'solid' : 'outline'"
        @click="applyPreset('lump')"
      >
        開徵定額執照稅（固定成本 +$3.0）
      </UButton>
      <UButton
        size="xs"
        :color="perUnitTax > 0 && lumpSumTax === 0 ? 'error' : 'neutral'"
        :variant="perUnitTax > 0 && lumpSumTax === 0 ? 'solid' : 'outline'"
        @click="applyPreset('unit')"
      >
        開徵每單位從量稅（每單位 +$0.50）
      </UButton>
    </div>

    <!-- Main Split Lab -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Left: SVG -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs text-slate-600 dark:text-stone-400">
          <span class="font-semibold text-slate-800 dark:text-stone-200">典型廠商四條成本曲線（虛線為未課稅基準）</span>
          <span class="font-mono text-indigo-700 dark:text-indigo-300 font-semibold">
            有效規模 Q* ≈ {{ effScale.q }}（最低 ATC = ${{ effScale.atc.toFixed(2) }}）
          </span>
        </div>

        <svg viewBox="0 0 430 270" class="w-full h-auto max-w-full select-none" role="img" aria-label="典型廠商成本曲線與稅負移位圖">
          <!-- Specialization shading (Q = 0..4) -->
          <rect :x="px(0)" :y="padT" :width="px(4) - px(0)" :height="plotH" fill="#10b981" opacity="0.07" />
          <text :x="px(2)" :y="padT + 14" text-anchor="middle" fill="var(--econ-svg-emerald-text)" font-size="11" font-weight="600">
            分工紅利
          </text>

          <!-- Grid lines -->
          <g v-for="t in yTicks" :key="`ty-${t}`">
            <line :x1="padL" :y1="py(t)" :x2="padL + plotW" :y2="py(t)" stroke="var(--econ-svg-grid)" stroke-width="1" />
            <text :x="padL - 6" :y="py(t) + 4" text-anchor="end" fill="var(--econ-svg-muted-slate)" font-size="11">
              ${{ t.toFixed(1) }}
            </text>
          </g>

          <!-- Axes -->
          <line :x1="padL" :y1="padT" :x2="padL" :y2="padT + plotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
          <line :x1="padL" :y1="padT + plotH" :x2="padL + plotW" :y2="padT + plotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />

          <!-- Dashed baseline curves when shifted -->
          <g v-if="hasTaxShift" opacity="0.45">
            <path :d="baseAfcPath" fill="none" stroke="#10b981" stroke-width="1.6" stroke-dasharray="4 3" />
            <path :d="baseAvcPath" fill="none" stroke="#d97706" stroke-width="1.6" stroke-dasharray="4 3" />
            <path :d="baseAtcPath" fill="none" stroke="#4f46e5" stroke-width="1.8" stroke-dasharray="4 3" />
            <path :d="baseMcPath" fill="none" stroke="#e11d48" stroke-width="1.8" stroke-dasharray="4 3" />
          </g>

          <!-- Active solid curves -->
          <path :d="curAfcPath" fill="none" stroke="#10b981" stroke-width="2.2" />
          <path :d="curAvcPath" fill="none" stroke="#d97706" stroke-width="2.2" />
          <path :d="curAtcPath" fill="none" stroke="#4f46e5" stroke-width="2.8" />
          <path :d="curMcPath" fill="none" stroke="#e11d48" stroke-width="2.8" />

          <!-- Probe cursor -->
          <line
            :x1="px(probeQ)"
            :y1="padT"
            :x2="px(probeQ)"
            :y2="padT + plotH"
            stroke="var(--econ-svg-axis)"
            stroke-dasharray="4 3"
            stroke-width="1.2"
          />

          <!-- Efficient Scale dot -->
          <circle
            :cx="px(effScale.q)"
            :cy="py(effScale.atc)"
            r="5"
            fill="var(--econ-svg-surface)"
            stroke="#4f46e5"
            stroke-width="2.5"
          />

          <!-- Probe markers -->
          <circle :cx="px(probeQ)" :cy="py(probeCur.atc)" r="4.5" fill="#4f46e5" />
          <circle :cx="px(probeQ)" :cy="py(probeCur.mc)" r="4.5" fill="#e11d48" />
          <circle :cx="px(probeQ)" :cy="py(probeCur.avc)" r="4" fill="#d97706" />
          <circle :cx="px(probeQ)" :cy="py(probeCur.afc)" r="4" fill="#10b981" />

          <!-- Curve labels at right -->
          <text :x="px(12.2) + 4" :y="py(Math.min(typicalFirmCosts(12.2, lumpSumTax, perUnitTax).mc, 3.35))" fill="#e11d48" font-size="11" font-weight="700">MC</text>
          <text :x="px(13) + 3" :y="py(typicalFirmCosts(13, lumpSumTax, perUnitTax).atc) + 4" fill="#4f46e5" font-size="11" font-weight="700">ATC</text>
          <text :x="px(13) + 3" :y="py(typicalFirmCosts(13, lumpSumTax, perUnitTax).avc) + 4" fill="#d97706" font-size="11" font-weight="700">AVC</text>
          <text :x="px(13) + 3" :y="py(typicalFirmCosts(13, lumpSumTax, perUnitTax).afc) + 4" fill="#059669" font-size="11" font-weight="700">AFC</text>

          <!-- X ticks -->
          <text
            v-for="q in [0, 2, 4, 6, 8, 10, 12]"
            :key="`tx-${q}`"
            :x="px(q)"
            :y="padT + plotH + 15"
            text-anchor="middle"
            fill="var(--econ-svg-text)"
            font-size="11"
          >
            {{ q }}
          </text>
          <text :x="padL + plotW / 2" y="263" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="600">
            產量 Q（單位）
          </text>
        </svg>
      </div>

      <!-- Right: Controls & Shift Diagnosis -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1">
              <span class="font-semibold text-slate-800 dark:text-stone-200">產量探針 Q</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ probeQ }} 單位</span>
            </div>
            <USlider v-model="probeQ" :min="2" :max="12" :step="0.5" color="primary" @update:model-value="markDone" />
          </div>

          <div class="pt-2 border-t border-stone-200 dark:border-stone-800">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1">
              <span class="font-medium text-slate-700 dark:text-stone-300">定額執照稅（加在固定成本 FC）</span>
              <span class="font-mono font-bold text-amber-700 dark:text-amber-300">+${{ lumpSumTax.toFixed(1) }}</span>
            </div>
            <USlider v-model="lumpSumTax" :min="0" :max="5" :step="0.5" color="secondary" @update:model-value="markDone" />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1">
              <span class="font-medium text-slate-700 dark:text-stone-300">每單位從量稅（加在變動成本 VC）</span>
              <span class="font-mono font-bold text-rose-700 dark:text-rose-300">+${{ perUnitTax.toFixed(2) }}/單位</span>
            </div>
            <USlider v-model="perUnitTax" :min="0" :max="1" :step="0.1" color="error" @update:model-value="markDone" />
          </div>

          <!-- Delta badges -->
          <div class="grid grid-cols-2 gap-2 text-xs">
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
              <div class="text-slate-500 dark:text-stone-400">AFC 變化</div>
              <div class="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                ${{ probeCur.afc.toFixed(2) }}
                <span v-if="probeCur.afc - probeBase.afc > 0.001" class="text-amber-700 dark:text-amber-300">
                  (+{{ (probeCur.afc - probeBase.afc).toFixed(2) }})
                </span>
              </div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
              <div class="text-slate-500 dark:text-stone-400">AVC 變化</div>
              <div class="font-mono font-bold text-amber-700 dark:text-amber-300">
                ${{ probeCur.avc.toFixed(2) }}
                <span v-if="probeCur.avc - probeBase.avc > 0.001" class="text-rose-700 dark:text-rose-300">
                  (+{{ (probeCur.avc - probeBase.avc).toFixed(2) }})
                </span>
              </div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
              <div class="text-slate-500 dark:text-stone-400">ATC 變化</div>
              <div class="font-mono font-bold text-indigo-700 dark:text-indigo-300">
                ${{ probeCur.atc.toFixed(2) }}
                <span v-if="probeCur.atc - probeBase.atc > 0.001" class="text-indigo-900 dark:text-indigo-200">
                  (+{{ (probeCur.atc - probeBase.atc).toFixed(2) }})
                </span>
              </div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
              <div class="text-slate-500 dark:text-stone-400">MC 變化</div>
              <div class="font-mono font-bold text-rose-700 dark:text-rose-300">
                ${{ probeCur.mc.toFixed(2) }}
                <span v-if="probeCur.mc - probeBase.mc > 0.001" class="text-rose-900 dark:text-rose-200">
                  (+{{ (probeCur.mc - probeBase.mc).toFixed(2) }})
                </span>
              </div>
            </div>
          </div>
        </div>

        <UAlert
          :color="phaseInfo.color"
          variant="subtle"
          icon="i-lucide-activity"
          :title="phaseInfo.title"
          :description="phaseInfo.desc"
        />

        <!-- Three Universal Rules Box -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 text-xs space-y-1.5 text-slate-700 dark:text-stone-300">
          <div class="font-bold text-slate-900 dark:text-stone-100">所有典型廠商都遵守的三大成本鐵律：</div>
          <p>1. <strong>MC 最終必然上升</strong>（因為擁擠造成的邊際產量遞減終究會發生）。</p>
          <p>2. <strong>ATC 呈 U 型</strong>（AFC 攤提下拉 vs. AVC 遞減上拉）。</p>
          <p>3. <strong>MC 曲線必在 ATC 與 AVC 的最低點由下往上穿過</strong>。</p>
        </div>
      </div>
    </div>
  </section>
</template>
