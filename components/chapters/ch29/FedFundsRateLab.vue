<script setup lang="ts">
import { ref, computed } from 'vue'
import { calcFedFundsRate, calcReservesForTargetRate } from '~/utils/ch29Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Reserves quantity in billions (initial equilibrium = 50 -> rate = 5.0%)
const reservesQ = ref(50)
const currentRate = computed(() => calcFedFundsRate(reservesQ.value))
const deltaReserves = computed(() => reservesQ.value - 50)

const policyAction = computed(() => {
  if (deltaReserves.value > 0) {
    return {
      label: '擴張性操作：公開市場買進公債',
      color: 'success' as const,
      desc: `央行向市場買債注入 +$${deltaReserves.value}B 準備金，供給線右移，銀行間拆借資金變寬鬆，隔夜利率下降。`
    }
  }
  if (deltaReserves.value < 0) {
    return {
      label: '緊縮性操作：公開市場賣出公債',
      color: 'error' as const,
      desc: `央行賣債收回 $${Math.abs(deltaReserves.value)}B 準備金，供給線左移，較多銀行急需借入準備金，推升隔夜利率。`
    }
  }
  return {
    label: '基準均衡狀態',
    color: 'neutral' as const,
    desc: '拖曳滑桿或點選下方「目標利率」按鈕，觀察設定利率目標與調整貨幣供給如何同步運作。'
  }
})

// SVG coordinates: Q from 0..110 -> x from 55..385; r from 0..9 -> y from 185..25
function xForQ(q: number): number {
  return 55 + (q / 110) * 330
}
function yForR(r: number): number {
  return 185 - (r / 9) * 160
}

function setTargetRate(targetR: number) {
  reservesQ.value = calcReservesForTargetRate(targetR)
  emit('complete')
}

function reset() {
  reservesQ.value = 50
}

const qaItems = [
  {
    label: '聯邦資金利率和貼現率有什麼不同？',
    content: '聯邦資金利率是「銀行彼此之間」隔夜借貸準備金的利率；貼現率則是銀行直接向「中央銀行」借款的利率。對缺錢的銀行來說兩者互為替代，實務上通常會同步連動。'
  },
  {
    label: '為什麼央行調整這個利率會影響一般人？',
    content: '雖然只有銀行直接參與聯邦資金市場，但整個金融體系高度連動。當隔夜利率上升或下降，房貸、車貸、企業貸款與債券殖利率往往也會朝同一方向變動。'
  },
  {
    label: '設定目標利率與改變貨幣供給是不是同一件事？',
    content: '是的，兩者是「一體兩面」！央行宣布降息（降低聯邦資金利率目標），其實就代表它承諾要透過買進公債注入更多準備金，也就是擴張貨幣供給；反之亦然。'
  }
]
</script>

<template>
  <section
    id="sec-fed-funds-rate"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="success" variant="subtle" size="sm">市場機制 · 政策利率</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">The Federal Funds Rate</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          聯邦資金利率互動模擬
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

    <div class="mt-4 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 銀行之間每天晚上也在「互相週轉」
      </div>
      每天營業結束時，有些銀行剛好缺準備金，另一些銀行則有剩餘的超額準備。於是後者會把錢短期（通常是隔夜）借給前者，這個市場的利率就稱為<strong>聯邦資金利率（Federal Funds Rate）</strong>。當新聞說「央行宣布升息或降息」時，背後真正發生的事，就是央行透過公開市場操作增減準備金供給！
    </div>

    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <!-- Interactive SVG supply/demand -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">
          銀行間準備金借貸市場（Reserves Market）
        </div>
        <svg
          viewBox="0 0 420 220"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="聯邦資金市場準備金供需圖"
        >
          <!-- Axes -->
          <line x1="55" y1="20" x2="55" y2="185" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <line x1="55" y1="185" x2="395" y2="185" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <text x="50" y="16" text-anchor="end" fill="var(--econ-svg-text)" font-size="11" font-weight="600">利率 r</text>
          <text x="395" y="205" text-anchor="end" fill="var(--econ-svg-text)" font-size="11" font-weight="600">準備金總量 (十億美元)</text>

          <!-- Baseline guide -->
          <line :x1="xForQ(50)" y1="25" :x2="xForQ(50)" y2="185" stroke="var(--econ-svg-grid)" stroke-dasharray="4 4" stroke-width="1.5" />
          <text :x="xForQ(50)" y="198" text-anchor="middle" fill="var(--econ-svg-muted)" font-size="10">初始 $50B</text>

          <!-- Demand curve: r = 9 - 0.08 Q -->
          <line
            :x1="xForQ(5)"
            :y1="yForR(8.6)"
            :x2="xForQ(105)"
            :y2="yForR(0.6)"
            stroke="#4f46e5"
            stroke-width="2.5"
          />
          <text :x="xForQ(102)" :y="yForR(1.1)" text-anchor="end" fill="var(--econ-svg-indigo-text)" font-size="11" font-weight="700">準備金需求 D</text>

          <!-- Current Supply curve (vertical) -->
          <line
            :x1="xForQ(reservesQ)"
            y1="25"
            :x2="xForQ(reservesQ)"
            y2="185"
            stroke="#d97706"
            stroke-width="2.5"
          />
          <text :x="xForQ(reservesQ)" y="18" text-anchor="middle" fill="var(--econ-svg-amber-text)" font-size="11" font-weight="700">供給 S</text>

          <!-- Dashed horizontal line to equilibrium rate -->
          <line
            x1="55"
            :y1="yForR(currentRate)"
            :x2="xForQ(reservesQ)"
            :y2="yForR(currentRate)"
            stroke="#059669"
            stroke-dasharray="4 3"
            stroke-width="1.5"
          />
          <circle
            :cx="xForQ(reservesQ)"
            :cy="yForR(currentRate)"
            r="6"
            fill="#059669"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="2"
          />
          <text
            x="48"
            :y="yForR(currentRate) + 4"
            text-anchor="end"
            fill="var(--econ-svg-emerald-text)"
            font-size="11"
            font-weight="700"
          >
            {{ currentRate.toFixed(2) }}%
          </text>
        </svg>
      </div>

      <!-- Controls & Q&A -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3.5">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200">調整準備金供給（公開市場操作）</label>
              <span class="text-sm font-extrabold text-amber-700 dark:text-amber-300">${{ reservesQ }}B</span>
            </div>
            <USlider
              v-model="reservesQ"
              :min="20"
              :max="90"
              :step="5"
              color="secondary"
              @update:model-value="emit('complete')"
            />
          </div>

          <div>
            <div class="text-xs font-bold text-stone-600 dark:text-stone-400 mb-2">模擬 FOMC 宣布目標利率：</div>
            <div class="flex flex-wrap gap-2">
              <UButton size="xs" color="success" variant="soft" @click="setTargetRate(3)">降息至 3.0%</UButton>
              <UButton size="xs" color="neutral" variant="soft" @click="setTargetRate(5)">維持 5.0%</UButton>
              <UButton size="xs" color="error" variant="soft" @click="setTargetRate(7)">升息至 7.0%</UButton>
            </div>
          </div>
        </div>

        <UAlert
          :color="policyAction.color"
          variant="subtle"
          :title="policyAction.label"
          :description="policyAction.desc"
        />

        <UAccordion :items="qaItems" />
      </div>
    </div>
  </section>
</template>
