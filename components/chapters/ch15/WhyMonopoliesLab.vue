<script setup lang="ts">
import { computed, ref } from 'vue'
import { computeNaturalMonopolySplit, formatCh15Currency } from '~/utils/ch15Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const hasInteracted = ref(false)
const markDone = () => {
  if (!hasInteracted.value) {
    hasInteracted.value = true
    emit('complete')
  }
}

// Part 1: Three Barriers to Entry
type BarrierKey = 'resource' | 'government' | 'natural'
const activeBarrier = ref<BarrierKey>('natural')

const barriers: Record<
  BarrierKey,
  {
    key: BarrierKey
    icon: string
    title: string
    subtitle: string
    example: string
    mechanism: string
    tradeoff: string
  }
> = {
  resource: {
    key: 'resource',
    icon: 'i-lucide-gem',
    title: '獨佔性資源（Monopoly Resources）',
    subtitle: '單一廠商掌控關鍵投入要素',
    example: '西部荒野小鎮唯一一口水井；南非 DeBeers 公司在歷史上曾掌控全球高達 80% 鑽石礦產。',
    mechanism: '其他潛在競爭者根本買不到或挖不到關鍵原料，因此無法進入市場競爭。',
    tradeoff: '現實中相當罕見，因為全球貿易發達，絕大多數資源分散在許多國家與所有者手中。'
  },
  government: {
    key: 'government',
    icon: 'i-lucide-file-badge',
    title: '政府賦予獨佔權（Government-Created）',
    subtitle: '專利法（Patent）與著作權（Copyright）',
    example: '藥廠研發出全新原創藥品可獲 20 年專利；作家完成小說可獲著作權保護；作業系統軟體受版權保護。',
    mechanism: '法律禁止他人在保護期內複製販售，讓發明人或創作者暫時成為市場唯一賣家。',
    tradeoff: '核心權衡：高售價確實讓消費者多付錢，但若沒有利潤保障，藥廠就不願投入數十億美元研發新藥。'
  },
  natural: {
    key: 'natural',
    icon: 'i-lucide-network',
    title: '自然獨佔（Natural Monopoly）',
    subtitle: '單一廠商供應全市場成本最低',
    example: '城市自來水管網、輸配電網，以及車流尚未壅塞的跨河收費大橋。',
    mechanism: '前期建設固定成本極高、多服務一位用戶的邊際成本極低，規模經濟使平均總成本（ATC）一路下降。',
    tradeoff: '若硬要拆分或放任多家競爭，每家都得重複鋪管線，反而讓總成本與水費飆升！'
  }
}

const currentBarrier = computed(() => barriers[activeBarrier.value])

// Part 2: Natural Monopoly Economies of Scale Simulator
const firmCount = ref(1)
const marketDemand = ref(12000)

const splitResult = computed(() =>
  computeNaturalMonopolySplit(firmCount.value, marketDemand.value, 120000, 10)
)

// SVG ATC curve: ATC(q) = 120000 / q + 10 for q in [2000..24000]
const svgBox = { left: 48, right: 396, top: 20, bottom: 214 }
const maxQ = 24000
const maxP = 80
const mapX = (q: number) => svgBox.left + (Math.min(maxQ, q) / maxQ) * (svgBox.right - svgBox.left)
const mapY = (p: number) => svgBox.bottom - (Math.min(maxP, Math.max(0, p)) / maxP) * (svgBox.bottom - svgBox.top)

const atcCurvePath = computed(() => {
  const pts: string[] = []
  for (let q = 2000; q <= maxQ; q += 500) {
    const atc = 120000 / q + 10
    if (atc <= maxP) {
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${mapX(q).toFixed(1)} ${mapY(atc).toFixed(1)}`)
    }
  }
  return pts.join(' ')
})

const selectBarrier = (key: BarrierKey) => {
  activeBarrier.value = key
  markDone()
}

const resetDefaults = () => {
  activeBarrier.value = 'natural'
  firmCount.value = 1
  marketDemand.value = 12000
}
</script>

<template>
  <section
    id="sec-why-monopolies"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
          核心概念 · 進入障礙與規模經濟
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          1. 為什麼會出現獨佔？進入障礙與自然獨佔
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetDefaults"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 邊際成本只有幾美元，為何作業系統能賣 $100？
      </div>
      買新電腦時，絕大多數人都得花約 $100 購買 Windows 作業系統，但微軟多複製一份軟體的邊際成本其實微乎其微。因為受著作權保護且缺乏相近替代品，微軟在這個市場中扮演「<strong>獨佔者（Monopoly）</strong>」與「<strong>價格制定者（Price Maker）</strong>」。不過，既然是獨佔者，微軟為何不乾脆定價 $10,000？因為價格定太高，大家就會少買電腦、改用其他系統或轉向盜版——市場需求曲線依然限制著獨佔者的利潤！
    </div>

    <!-- Interactive 1: Three Sources of Barriers to Entry -->
    <div class="space-y-3">
      <div class="text-sm font-bold text-slate-800 dark:text-stone-200">
        獨佔的根本原因：進入障礙（Barriers to Entry）三大來源
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          v-for="b in Object.values(barriers)"
          :key="b.key"
          type="button"
          class="text-left rounded-xl border p-3.5 transition-all cursor-pointer"
          :class="
            activeBarrier === b.key
              ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 shadow-sm'
              : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-stone-300 dark:hover:border-stone-700'
          "
          @click="selectBarrier(b.key)"
        >
          <div class="flex items-center gap-2 mb-1">
            <UIcon :name="b.icon" class="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ b.title }}</span>
          </div>
          <div class="text-xs text-slate-600 dark:text-stone-400">{{ b.subtitle }}</div>
        </button>
      </div>

      <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs sm:text-sm">
        <div class="min-w-0">
          <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300 mb-1">代表案例</div>
          <p class="text-slate-700 dark:text-stone-300 leading-relaxed">{{ currentBarrier.example }}</p>
        </div>
        <div class="min-w-0">
          <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300 mb-1">形成機制</div>
          <p class="text-slate-700 dark:text-stone-300 leading-relaxed">{{ currentBarrier.mechanism }}</p>
        </div>
        <div class="min-w-0">
          <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300 mb-1">經濟權衡與現況</div>
          <p class="text-slate-700 dark:text-stone-300 leading-relaxed">{{ currentBarrier.tradeoff }}</p>
        </div>
      </div>
    </div>

    <!-- Interactive 2: Natural Monopoly Economies of Scale Simulator -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-4">
      <div>
        <div class="text-sm font-bold text-slate-900 dark:text-stone-100">
          互動實驗：自來水管網為何是「自然獨佔」？
        </div>
        <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 mt-1">
          假設每家自來水公司都必須先花 <strong>$120,000</strong> 鋪設全鎮管網（固定成本），每供水 1 單位的變動成本僅 <strong>$10</strong>。試著增加服務廠商數，觀察平均總成本（ATC）如何變化。
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <div class="lg:col-span-5 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 space-y-3">
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span class="font-semibold text-slate-700 dark:text-stone-300">市場上的自來水公司數量</span>
                <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ firmCount }} 家</span>
              </div>
              <USlider v-model="firmCount" :min="1" :max="4" :step="1" color="primary" @update:model-value="markDone" />
            </div>

            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span class="font-semibold text-slate-700 dark:text-stone-300">全鎮總用水需求量</span>
                <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ marketDemand.toLocaleString() }} 單位</span>
              </div>
              <USlider v-model="marketDemand" :min="6000" :max="24000" :step="2000" color="success" @update:model-value="markDone" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
              <div class="text-xs text-slate-500 dark:text-stone-400">每家分攤產量</div>
              <div class="text-base font-bold text-slate-900 dark:text-stone-100 mt-0.5">
                {{ splitResult.firmQuantity.toLocaleString() }} 單位
              </div>
            </div>
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
              <div class="text-xs text-slate-500 dark:text-stone-400">每單位平均總成本 ATC</div>
              <div
                class="text-base font-bold mt-0.5"
                :class="firmCount === 1 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'"
              >
                {{ formatCh15Currency(splitResult.atcPerFirm, 2) }}
              </div>
            </div>
          </div>

          <UAlert
            :color="firmCount === 1 ? 'success' : 'warning'"
            variant="subtle"
            icon="i-lucide-layers"
            :title="
              firmCount === 1
                ? '單一廠商供應：平均成本最低（規模經濟發揮到極致）'
                : `${firmCount} 家平分市場：重複建管線浪費了 ${formatCh15Currency(splitResult.extraDuplicateFixedCost)}！`
            "
            :description="
              firmCount === 1
                ? '全鎮只需要鋪設一套管網，平均成本降到最低。潛在競爭者也知道一旦進場平分市場，自己的成本會比現有獨佔者高得多，因此不願進入。'
                : '當產量被多家公司瓜分，每家能分攤固定成本的用戶數變少，導致單位成本沿著 ATC 曲線往左上攀升。不過，若城市人口不斷成長（如跨河大橋開始塞車），原本的自然獨佔也可能隨市場擴大而轉向競爭。'
            "
          />
        </div>

        <div class="lg:col-span-7 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 sm:p-4 min-w-0">
          <div class="text-xs font-semibold text-slate-600 dark:text-stone-400 mb-2">
            自然獨佔的平均總成本曲線（持續下降的 ATC）
          </div>
          <svg
            viewBox="0 0 420 245"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="自然獨佔持續下降的平均總成本曲線"
          >
            <!-- Grid -->
            <g v-for="p in [20, 40, 60, 80]" :key="p">
              <line :x1="svgBox.left" :x2="svgBox.right" :y1="mapY(p)" :y2="mapY(p)" stroke="var(--econ-svg-grid)" stroke-dasharray="3 3" />
              <text :x="svgBox.left - 6" :y="mapY(p) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">${{ p }}</text>
            </g>

            <!-- Axes -->
            <line :x1="svgBox.left" :y1="svgBox.top" :x2="svgBox.left" :y2="svgBox.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line :x1="svgBox.left" :y1="svgBox.bottom" :x2="svgBox.right" :y2="svgBox.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

            <!-- X ticks -->
            <g v-for="q in [6000, 12000, 18000, 24000]" :key="q">
              <text :x="mapX(q)" :y="svgBox.bottom + 15" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">
                {{ q / 1000 }}k
              </text>
            </g>
            <text :x="(svgBox.left + svgBox.right) / 2" y="238" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">
              單一廠商產量 q（單位）
            </text>
            <text x="12" y="14" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">成本 ($)</text>

            <!-- MC horizontal line ($10) -->
            <line :x1="svgBox.left" :x2="svgBox.right" :y1="mapY(10)" :y2="mapY(10)" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="4 3" />
            <text :x="svgBox.right - 6" :y="mapY(10) - 5" text-anchor="end" class="fill-red-600 dark:fill-red-400 text-[10px] font-bold">MC = $10</text>

            <!-- ATC Curve -->
            <path :d="atcCurvePath" fill="none" stroke="#2563eb" stroke-width="2.8" />
            <text :x="mapX(22000)" :y="mapY(19)" class="fill-blue-700 dark:fill-blue-300 text-[11px] font-bold">ATC</text>

            <!-- Single-firm reference dot -->
            <circle
              :cx="mapX(marketDemand)"
              :cy="mapY(120000 / marketDemand + 10)"
              r="5"
              fill="#059669"
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="1.5"
            />

            <!-- Current per-firm dot -->
            <line
              :x1="svgBox.left"
              :y1="mapY(splitResult.atcPerFirm)"
              :x2="mapX(splitResult.firmQuantity)"
              :y2="mapY(splitResult.atcPerFirm)"
              :stroke="firmCount === 1 ? '#059669' : '#e11d48'"
              stroke-dasharray="4 3"
              stroke-width="1.4"
            />
            <line
              :x1="mapX(splitResult.firmQuantity)"
              :y1="mapY(splitResult.atcPerFirm)"
              :x2="mapX(splitResult.firmQuantity)"
              :y2="svgBox.bottom"
              :stroke="firmCount === 1 ? '#059669' : '#e11d48'"
              stroke-dasharray="4 3"
              stroke-width="1.4"
            />
            <circle
              :cx="mapX(splitResult.firmQuantity)"
              :cy="mapY(splitResult.atcPerFirm)"
              r="6"
              :fill="firmCount === 1 ? '#059669' : '#e11d48'"
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="2"
            />
            <text
              :x="Math.min(svgBox.right - 88, mapX(splitResult.firmQuantity) + 8)"
              :y="Math.max(svgBox.top + 14, mapY(splitResult.atcPerFirm) - 8)"
              :class="firmCount === 1 ? 'fill-emerald-700 dark:fill-emerald-300' : 'fill-rose-600 dark:fill-rose-400'"
              class="text-[11px] font-bold"
            >
              {{ firmCount }}家：ATC=${{ splitResult.atcPerFirm.toFixed(1) }}
            </text>
          </svg>
        </div>
      </div>
    </div>
  </section>
</template>
