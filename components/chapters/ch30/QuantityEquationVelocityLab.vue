<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  calcVelocity,
  calcQuantityGrowthPolicy,
  US_QUANTITY_HISTORY
} from '~/utils/ch30Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeMode = ref<string>('pizza')
const modeTabs = [
  { label: '披薩小鎮：流通速度計算', value: 'pizza', icon: 'i-lucide-pizza' },
  { label: '成長率形式：央行政策沙盒', value: 'growth', icon: 'i-lucide-trending-up' }
]

// Pizza economy state
const pizzaPrice = ref(10)
const pizzaOutput = ref(100)
const moneyStock = ref(50)

const velocityRes = computed(() =>
  calcVelocity(pizzaPrice.value, pizzaOutput.value, moneyStock.value)
)

// Growth-rate policy state
const moneyGrowthPct = ref(5)
const velocityGrowthPct = ref(0)
const realOutputGrowthPct = ref(5)

const growthRes = computed(() =>
  calcQuantityGrowthPolicy(moneyGrowthPct.value, velocityGrowthPct.value, realOutputGrowthPct.value)
)

// Historical US M2, Nominal GDP, Velocity SVG (1960–2012)
const padL = 48
const padR = 20
const padT = 18
const padB = 34
const w = 420 - padL - padR
const h = 220 - padT - padB

function xYear(yr: number): number {
  return padL + ((yr - 1960) / (2012 - 1960)) * w
}
function yIndex(val: number): number {
  return padT + h - (Math.min(val, 3400) / 3400) * h
}

const nominalGdpPath = computed(() =>
  US_QUANTITY_HISTORY.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xYear(p.year).toFixed(1)} ${yIndex(p.nominalGdpIndex).toFixed(1)}`).join(' ')
)
const m2Path = computed(() =>
  US_QUANTITY_HISTORY.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xYear(p.year).toFixed(1)} ${yIndex(p.m2Index).toFixed(1)}`).join(' ')
)
const velocityPath = computed(() =>
  US_QUANTITY_HISTORY.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xYear(p.year).toFixed(1)} ${yIndex(p.velocityIndex).toFixed(1)}`).join(' ')
)

function reset() {
  pizzaPrice.value = 10
  pizzaOutput.value = 100
  moneyStock.value = 50
  moneyGrowthPct.value = 5
  velocityGrowthPct.value = 0
  realOutputGrowthPct.value = 5
}
</script>

<template>
  <section
    id="sec-quantity-equation"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">數量方程式 · M × V = P × Y</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Velocity & Quantity Equation</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          貨幣流通速度與數量方程式
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="reset"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 只有 $50 現金的披薩小鎮
      </div>
      想像一個只生產披薩的小鎮：今年共烤出 100 個披薩、每個賣 $10，全鎮一整年的總消費額高達 $1,000，但流通中的鈔票總共只有 $50！這怎麼可能？答案是每張鈔票一年內在不同錢包之間平均轉手了 20 次。這個轉手頻率稱為<strong>貨幣流通速度（Velocity of Money, V）</strong>，移項後即得出著名的<strong>數量方程式（Quantity Equation）：M × V = P × Y</strong>。
    </div>

    <div class="mt-5">
      <UTabs
        v-model="activeMode"
        :items="modeTabs"
        color="primary"
        variant="pill"
        @update:model-value="emit('complete')"
      />
    </div>

    <!-- Mode 1: Pizza Economy -->
    <div v-if="activeMode === 'pizza'" class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-6 space-y-4 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-medium text-stone-700 dark:text-stone-300">披薩單價（物價水準 P）</span>
            <span class="font-bold text-amber-700 dark:text-amber-300">${{ pizzaPrice }}</span>
          </div>
          <USlider v-model="pizzaPrice" :min="2" :max="30" :step="1" color="secondary" @update:model-value="emit('complete')" />
        </div>

        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-medium text-stone-700 dark:text-stone-300">年產量（實質產出 Y）</span>
            <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ pizzaOutput }} 個披薩</span>
          </div>
          <USlider v-model="pizzaOutput" :min="20" :max="250" :step="10" color="success" @update:model-value="emit('complete')" />
        </div>

        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-medium text-stone-700 dark:text-stone-300">流通貨幣量（M）</span>
            <span class="font-bold text-indigo-700 dark:text-indigo-300">${{ moneyStock }}</span>
          </div>
          <USlider v-model="moneyStock" :min="20" :max="200" :step="10" color="primary" @update:model-value="emit('complete')" />
        </div>
      </div>

      <div class="lg:col-span-6 space-y-3 min-w-0">
        <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-center">
          <div class="text-xs font-semibold text-indigo-700 dark:text-indigo-300">數量方程式恆等檢驗</div>
          <div class="text-base sm:text-lg font-extrabold text-stone-900 dark:text-stone-100 mt-1">
            M (${{ moneyStock }}) × V ({{ velocityRes.velocity.toFixed(1) }}) = P (${{ pizzaPrice }}) × Y ({{ pizzaOutput }})
          </div>
          <div class="text-xs text-stone-600 dark:text-stone-400 mt-1">
            兩邊皆等於名目 GDP = <span class="font-bold text-indigo-800 dark:text-indigo-300">${{ velocityRes.nominalGdp.toLocaleString() }}</span>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
            <div class="text-xs text-stone-500 dark:text-stone-400">名目總產值 (P × Y)</div>
            <div class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100 mt-0.5">
              ${{ velocityRes.nominalGdp.toLocaleString() }}
            </div>
          </div>
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35 p-3.5">
            <div class="text-xs text-emerald-800 dark:text-emerald-300">貨幣流通速度 (V)</div>
            <div class="text-lg sm:text-xl font-bold text-emerald-950 dark:text-emerald-100 mt-0.5">
              {{ velocityRes.velocity.toFixed(1) }} 次/年
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Mode 2: Growth-Rate Policy Sandbox -->
    <div v-else class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-6 space-y-4 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-medium text-stone-700 dark:text-stone-300">貨幣供給年成長率 (%ΔM)</span>
            <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ moneyGrowthPct }}%</span>
          </div>
          <USlider v-model="moneyGrowthPct" :min="0" :max="25" :step="1" color="primary" @update:model-value="emit('complete')" />
        </div>

        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-medium text-stone-700 dark:text-stone-300">實質產出年成長率 (%ΔY)</span>
            <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ realOutputGrowthPct }}%</span>
          </div>
          <USlider v-model="realOutputGrowthPct" :min="0" :max="10" :step="1" color="success" @update:model-value="emit('complete')" />
        </div>

        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-medium text-stone-700 dark:text-stone-300">流通速度年變動率 (%ΔV)</span>
            <span class="font-bold text-stone-700 dark:text-stone-300">{{ velocityGrowthPct }}%</span>
          </div>
          <USlider v-model="velocityGrowthPct" :min="-4" :max="4" :step="1" color="neutral" @update:model-value="emit('complete')" />
        </div>
      </div>

      <div class="lg:col-span-6 space-y-3 min-w-0">
        <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-4">
          <div class="text-xs font-semibold text-amber-800 dark:text-amber-300">成長率近似公式：%ΔP ≈ %ΔM + %ΔV − %ΔY</div>
          <div class="text-xl sm:text-2xl font-extrabold text-amber-950 dark:text-amber-100 mt-1">
            推估通膨率：{{ growthRes.approxInflationPct >= 0 ? '+' : '' }}{{ growthRes.approxInflationPct.toFixed(1) }}%
          </div>
          <div class="text-xs text-stone-600 dark:text-stone-400 mt-1">
            精確複利值：{{ growthRes.exactInflationPct >= 0 ? '+' : '' }}{{ growthRes.exactInflationPct.toFixed(2) }}%
          </div>
        </div>

        <UAlert
          color="success"
          variant="subtle"
          icon="i-lucide-target"
          title="零通膨（物價穩定）需要零貨幣成長嗎？"
          :description="`不需要！在目前實質產出成長 ${realOutputGrowthPct}%、流通速度變動 ${velocityGrowthPct}% 下，央行必須讓貨幣供給每年成長約 ${growthRes.requiredMoneyGrowthForZeroInflationPct.toFixed(1)}%，才能讓整體物價保持穩定（0% 通膨）。`"
        />
      </div>
    </div>

    <!-- Historical US Data Chart (1960–2012) -->
    <div class="mt-6 pt-5 border-t border-stone-200 dark:border-stone-800">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div class="lg:col-span-5 space-y-2 min-w-0">
          <h3 class="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
            長期實證：為何假設流通速度「相對穩定」？
          </h3>
          <p class="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
            將 1960 年的美國名目 GDP、廣義貨幣供給（M2）與貨幣流通速度全數標準化為 100。超過半世紀以來，名目 GDP 與 M2 雙雙成長了約 30 倍，幾乎並肩狂奔；反觀貨幣流通速度始終在 100 上下小幅擺盪。這正是數量理論五步驟的核心依據：
          </p>
          <ol class="text-xs text-stone-700 dark:text-stone-300 space-y-1 list-decimal list-inside bg-stone-50 dark:bg-stone-800/60 rounded-xl p-3 border border-stone-200 dark:border-stone-800">
            <li>貨幣流通速度（V）在長期相對穩定。</li>
            <li>央行增加貨幣（M）會使名目產出（P×Y）等比例上升。</li>
            <li>實質產出（Y）由要素與技術決定，不受貨幣影響。</li>
            <li>因此，名目產出的增加全數反映在物價水準（P）上升。</li>
            <li>結論：快速印鈔必然導致高通貨膨脹！</li>
          </ol>
        </div>

        <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs">
            <span class="font-semibold text-stone-700 dark:text-stone-300">1960–2012 名目 GDP、M2 與流通速度（1960 = 100）</span>
            <div class="flex flex-wrap gap-3 text-[11px]">
              <span class="flex items-center gap-1 text-rose-700 dark:text-rose-300 font-semibold">
                <span class="inline-block w-2.5 h-2.5 rounded-full bg-rose-600" />名目 GDP
              </span>
              <span class="flex items-center gap-1 text-indigo-700 dark:text-indigo-300 font-semibold">
                <span class="inline-block w-2.5 h-2.5 rounded-full bg-indigo-600" />M2 貨幣
              </span>
              <span class="flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-semibold">
                <span class="inline-block w-2.5 h-2.5 rounded-full bg-emerald-600" />流通速度 V
              </span>
            </div>
          </div>

          <svg viewBox="0 0 420 220" class="w-full h-auto max-w-full select-none">
            <line :x1="padL" :y1="padT" :x2="padL" :y2="padT + h" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
            <line :x1="padL" :y1="padT + h" :x2="padL + w" :y2="padT + h" stroke="var(--econ-svg-muted)" stroke-width="1.5" />

            <g v-for="tick in [0, 1000, 2000, 3000]" :key="tick">
              <line :x1="padL" :y1="yIndex(tick)" :x2="padL + w" :y2="yIndex(tick)" stroke="var(--econ-svg-grid)" stroke-dasharray="3 3" />
              <text :x="padL - 6" :y="yIndex(tick) + 4" text-anchor="end" class="fill-stone-500 dark:fill-stone-400 text-[10px]">
                {{ tick.toLocaleString() }}
              </text>
            </g>

            <g v-for="yr in [1960, 1970, 1980, 1990, 2000, 2010]" :key="yr">
              <text :x="xYear(yr)" :y="padT + h + 16" text-anchor="middle" class="fill-stone-500 dark:fill-stone-400 text-[10px]">
                {{ yr }}
              </text>
            </g>

            <path :d="nominalGdpPath" fill="none" stroke="#e11d48" stroke-width="2.4" />
            <path :d="m2Path" fill="none" stroke="#4f46e5" stroke-width="2.4" />
            <path :d="velocityPath" fill="none" stroke="#059669" stroke-width="2.4" />
          </svg>
        </div>
      </div>
    </div>
  </section>
</template>
