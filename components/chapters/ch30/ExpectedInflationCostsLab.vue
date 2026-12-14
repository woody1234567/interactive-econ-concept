<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  calcRealRaise,
  calcShoeleatherWithdrawal,
  calcRelativePricePath
} from '~/utils/ch30Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref<string>('fallacy')
const tabs = [
  { label: '通膨謬誤對照', value: 'fallacy', icon: 'i-lucide-scale' },
  { label: '鞋底成本', value: 'shoeleather', icon: 'i-lucide-footprints' },
  { label: '菜單與相對價格', value: 'menu', icon: 'i-lucide-utensils' },
  { label: '混淆與不便', value: 'confusion', icon: 'i-lucide-ruler' }
]

// 1. Inflation Fallacy
const inflationA = ref(6)
const productivityRaise = ref(4)
const highInflationRaise = computed(() => calcRealRaise(productivityRaise.value + inflationA.value, inflationA.value))
const zeroInflationRaise = computed(() => calcRealRaise(productivityRaise.value, 0))

// 2. Shoeleather Cost
const tripsPerMonth = ref(4)
const shoeInflation = ref(12)
const shoeOnce = computed(() => calcShoeleatherWithdrawal(200, 1, shoeInflation.value))
const shoeCustom = computed(() => calcShoeleatherWithdrawal(200, tripsPerMonth.value, shoeInflation.value))

// 3. Menu Cost & Relative Price Sawtooth SVG
const menuInflation = ref(12)
const reprintsPerYear = ref(1)
const relPath = computed(() => calcRelativePricePath(menuInflation.value, reprintsPerYear.value))

const padL = 44
const padR = 16
const padT = 18
const padB = 30
const w = 380 - padL - padR
const h = 190 - padT - padB

function xMonth(m: number): number {
  return padL + ((m - 1) / 11) * w
}
function yRel(val: number): number {
  // Range 85 to 115
  const clamped = Math.max(85, Math.min(115, val))
  return padT + h - ((clamped - 85) / 30) * h
}
const sawtoothPath = computed(() =>
  relPath.value.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xMonth(p.month).toFixed(1)} ${yRel(p.relativePriceIndex).toFixed(1)}`).join(' ')
)

function reset() {
  inflationA.value = 6
  productivityRaise.value = 4
  tripsPerMonth.value = 4
  shoeInflation.value = 12
  menuInflation.value = 12
  reprintsPerYear.value = 1
}
</script>

<template>
  <section
    id="sec-expected-costs"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="secondary" variant="subtle" size="sm">通膨代價（上） · 預期通膨</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Inflation Fallacy, Shoeleather & Menu Costs</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          破除通膨謬誤，看懂預期通膨的真實代價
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

    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 為什麼「物價漲讓我變窮」其實是一種錯覺？
      </div>
      街訪路人「為什麼討厭通膨？」，十之八九會回答：「因為東西變貴，我的薪水變薄了！」但別忘了，物價上漲時，買方多付的錢正是賣方（包含出賣勞動的上班族）多收的所得。根據貨幣中立性，通膨本身並不會壓低整體實質購買力，這稱為<strong>通膨謬誤（Inflation Fallacy）</strong>。那麼，經濟學家為何依然警惕通膨？因為即使在<strong>完全可預期</strong>的通膨下，社會仍必須付出實質資源代價！
    </div>

    <div class="mt-5">
      <UTabs
        v-model="activeTab"
        :items="tabs"
        color="secondary"
        variant="pill"
        @update:model-value="emit('complete')"
      />
    </div>

    <!-- Tab 1: Inflation Fallacy -->
    <div v-if="activeTab === 'fallacy'" class="mt-4 space-y-4">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div class="lg:col-span-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4 min-w-0">
          <div class="space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-medium text-stone-700 dark:text-stone-300">實質生產力加薪幅度</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">+{{ productivityRaise }}%</span>
            </div>
            <USlider v-model="productivityRaise" :min="1" :max="8" :step="1" color="success" @update:model-value="emit('complete')" />
          </div>
          <div class="space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-medium text-stone-700 dark:text-stone-300">情境 A 的通貨膨脹率</span>
              <span class="font-bold text-rose-700 dark:text-rose-300">{{ inflationA }}%</span>
            </div>
            <USlider v-model="inflationA" :min="0" :max="12" :step="1" color="error" @update:model-value="emit('complete')" />
          </div>
        </div>

        <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 min-w-0">
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-4">
            <div class="text-xs font-bold text-rose-800 dark:text-rose-300 mb-2">情境 A：高通膨環境（通膨 {{ inflationA }}%）</div>
            <div class="space-y-1.5 text-xs sm:text-sm">
              <div class="flex justify-between"><span>名目加薪：</span><strong>+{{ highInflationRaise.nominalRaisePct }}%</strong></div>
              <div class="flex justify-between"><span>物價上漲：</span><strong class="text-rose-700 dark:text-rose-300">-{{ highInflationRaise.inflationPct }}%</strong></div>
              <div class="flex justify-between pt-2 border-t border-rose-200 dark:border-rose-800/70 text-base">
                <span class="font-bold">實質加薪：</span>
                <strong class="text-emerald-700 dark:text-emerald-300">+{{ highInflationRaise.realRaisePct }}%</strong>
              </div>
            </div>
            <p class="text-xs text-stone-600 dark:text-stone-400 mt-2">上班族常把名目加薪歸功於自己努力，覺得通膨「偷走」了原本的加薪。</p>
          </div>

          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-4">
            <div class="text-xs font-bold text-emerald-800 dark:text-emerald-300 mb-2">情境 B：物價穩定環境（通膨 0%）</div>
            <div class="space-y-1.5 text-xs sm:text-sm">
              <div class="flex justify-between"><span>名目加薪：</span><strong>+{{ zeroInflationRaise.nominalRaisePct }}%</strong></div>
              <div class="flex justify-between"><span>物價上漲：</span><strong class="text-stone-600 dark:text-stone-400">0%</strong></div>
              <div class="flex justify-between pt-2 border-t border-emerald-200 dark:border-emerald-800/70 text-base">
                <span class="font-bold">實質加薪：</span>
                <strong class="text-emerald-700 dark:text-emerald-300">+{{ zeroInflationRaise.realRaisePct }}%</strong>
              </div>
            </div>
            <p class="text-xs text-stone-600 dark:text-stone-400 mt-2">消除通膨後，公司開出的名目調薪也會同步縮小，實質購買力成長完全一樣！</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 2: Shoeleather Costs -->
    <div v-else-if="activeTab === 'shoeleather'" class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div class="lg:col-span-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4 min-w-0">
        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-medium text-stone-700 dark:text-stone-300">每月跑銀行領錢次數（月花費 $200）</span>
            <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ tripsPerMonth }} 次 / 月</span>
          </div>
          <USlider v-model="tripsPerMonth" :min="1" :max="12" :step="1" color="primary" @update:model-value="emit('complete')" />
        </div>
        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-medium text-stone-700 dark:text-stone-300">年通貨膨脹率</span>
            <span class="font-bold text-rose-700 dark:text-rose-300">{{ shoeInflation }}%</span>
          </div>
          <USlider v-model="shoeInflation" :min="2" :max="50" :step="2" color="error" @update:model-value="emit('complete')" />
        </div>

        <div class="grid grid-cols-2 gap-3 pt-1">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
            <div class="text-xs text-stone-500 dark:text-stone-400">每次領取金額</div>
            <div class="text-base font-bold text-stone-900 dark:text-stone-100 mt-0.5">${{ shoeCustom.withdrawalPerTrip.toFixed(0) }}</div>
            <div class="text-xs text-stone-500 dark:text-stone-400">平均口袋現金 ${{ shoeCustom.averageCashHeld.toFixed(0) }}</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-emerald-200 dark:border-emerald-800/70 p-3">
            <div class="text-xs text-emerald-700 dark:text-emerald-300">省下的現金通膨損耗</div>
            <div class="text-base font-bold text-emerald-900 dark:text-emerald-200 mt-0.5">
              ${{ Math.max(0, shoeOnce.annualInflationLossOnCash - shoeCustom.annualInflationLossOnCash).toFixed(2) }} / 年
            </div>
            <div class="text-xs text-stone-500 dark:text-stone-400">代價：每月多跑 {{ tripsPerMonth - 1 }} 趟</div>
          </div>
        </div>
      </div>

      <div class="lg:col-span-6 rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 p-4 space-y-2.5 min-w-0">
        <div class="text-xs font-bold text-amber-900 dark:text-amber-200">真實故事：1985 年玻利維亞教師的生存法則</div>
        <p class="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
          鞋底成本指的不是真的把鞋底磨破，而是為了躲避通膨稅、減少持有現金所浪費的<strong>時間、精力與便利性</strong>。在溫和通膨下這項成本不大，但在惡性通膨時期卻極為驚人：
        </p>
        <div class="rounded-lg bg-white dark:bg-stone-900 border border-amber-200 dark:border-amber-800/70 p-3 text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
          1985 年玻利維亞教師米蘭達（Edgar Miranda）領到月薪 2,500 萬披索時，一秒都不敢耽擱——太太立刻衝去市場囤一個月的米與麵，他自己則狂奔黑市換美元。發薪當天這筆錢能換到 <strong>$50 美元</strong>；短短幾天後匯率暴跌，同樣的薪水就只剩 <strong>$27 美元</strong>！原本能用來教學與生產的時間，全浪費在追趕貶值的鈔票上。
        </div>
      </div>
    </div>

    <!-- Tab 3: Menu Costs & Relative-Price Variability -->
    <div v-else-if="activeTab === 'menu'" class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div class="lg:col-span-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4 min-w-0">
        <p class="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
          餐廳每次調價都要付出重印菜單、通知顧客等<strong>菜單成本（Menu Costs）</strong>，因此通常不會天天改價。如果一家餐廳固定在年初印好菜單，當其他商品價格隨通膨逐月攀升時，它的「相對價格」就會自動一路滑落，扭曲消費者的選擇與資源配置！
        </p>
        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-medium text-stone-700 dark:text-stone-300">年通貨膨脹率</span>
            <span class="font-bold text-rose-700 dark:text-rose-300">{{ menuInflation }}%</span>
          </div>
          <USlider v-model="menuInflation" :min="0" :max="24" :step="2" color="error" @update:model-value="emit('complete')" />
        </div>
        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-medium text-stone-700 dark:text-stone-300">餐廳每年重印菜單次數</span>
            <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ reprintsPerYear }} 次 / 年</span>
          </div>
          <USlider v-model="reprintsPerYear" :min="1" :max="4" :step="1" color="primary" @update:model-value="emit('complete')" />
        </div>
      </div>

      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="text-xs font-semibold text-stone-700 dark:text-stone-300 mb-2">
          餐廳餐點「相對價格指數」12 個月鋸齒波動（100 = 市場平均）
        </div>
        <svg viewBox="0 0 380 190" class="w-full h-auto max-w-full select-none">
          <line :x1="padL" :y1="padT" :x2="padL" :y2="padT + h" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <line :x1="padL" :y1="padT + h" :x2="padL + w" :y2="padT + h" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <line :x1="padL" :y1="yRel(100)" :x2="padL + w" :y2="yRel(100)" stroke="#10b981" stroke-dasharray="4 3" stroke-width="1.5" />

          <g v-for="t in [90, 100, 110]" :key="t">
            <text :x="padL - 6" :y="yRel(t) + 4" text-anchor="end" class="fill-stone-500 dark:fill-stone-400 text-[10px]">{{ t }}</text>
          </g>
          <g v-for="m in [1, 3, 6, 9, 12]" :key="m">
            <text :x="xMonth(m)" :y="padT + h + 16" text-anchor="middle" class="fill-stone-500 dark:fill-stone-400 text-[10px]">{{ m }}月</text>
          </g>

          <path :d="sawtoothPath" fill="none" stroke="#e11d48" stroke-width="2.4" />
          <circle
            v-for="pt in relPath"
            :key="pt.month"
            :cx="xMonth(pt.month)"
            :cy="yRel(pt.relativePriceIndex)"
            r="3"
            fill="#e11d48"
          />
        </svg>
        <p class="text-xs text-stone-600 dark:text-stone-400 mt-1">
          通膨越高，相對價格年初偏貴、年底偏便宜的鋸齒震盪就越劇烈；若想縮小波動，餐廳又得承受更高的重印菜單成本。
        </p>
      </div>
    </div>

    <!-- Tab 4: Confusion & Inconvenience -->
    <div v-else class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-2">
        <div class="flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-stone-100">
          <UIcon name="i-lucide-ruler" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          不斷縮水的經濟尺規
        </div>
        <p class="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
          貨幣是經濟體的<strong>記帳單位（Unit of Account）</strong>。就像標準局負責確保「1 碼永遠等於 36 英吋」一樣，央行的職責之一就是維持貨幣尺規的可靠度。當通膨讓不同年份的 1 美元代表不同購買力，比較跨年度的價格與債務就變得格外混亂。
        </p>
      </div>
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-2">
        <div class="flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-stone-100">
          <UIcon name="i-lucide-file-spreadsheet" class="w-4 h-4 text-amber-600 dark:text-amber-400" />
          干擾會計利潤與資本配置
        </div>
        <p class="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
          企業在不同時點購入原料、銷售產品並計算折舊。通膨會扭曲會計報表上的企業盈餘，讓投資人更難分辨哪些企業真正具競爭力、哪些只是帳面灌水，進而削弱金融市場將儲蓄導向最有效率投資的能力。
        </p>
      </div>
    </div>
  </section>
</template>
