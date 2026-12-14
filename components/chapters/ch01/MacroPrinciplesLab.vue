<script setup lang="ts">
import {
  TrendingUp,
  Banknote,
  Activity,
  Newspaper,
  RotateCcw
} from 'lucide-vue-next'
import {
  computeInflationDoubling,
  computeProductivityGrowth,
  computeShortRunTradeoff,
  COUNTRY_INCOMES_2011,
  formatUsd,
  generateShortRunTradeoffCurve,
  getWeimarInflationRatio,
  WEIMAR_NEWSPAPER_DATA
} from '~/utils/ch01Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Principle 8: Productivity & Compounding
const growthRate = ref(2.0)
const growthProj = computed(() => computeProductivityGrowth(growthRate.value, 100))

// SVG path for 100-year compounding curve (viewBox 0 0 360 170)
const maxCurveIndex = computed(() => {
  const last = growthProj.value.series[growthProj.value.series.length - 1]?.indexValue ?? 100
  return Math.max(800, last)
})

const growthPathD = computed(() => {
  const pts = growthProj.value.series.map((pt) => {
    const x = 42 + (pt.year / 100) * 298
    const y = 140 - ((pt.indexValue - 100) / (maxCurveIndex.value - 100)) * 115
    return `${x.toFixed(1)},${Math.max(20, y).toFixed(1)}`
  })
  return `M ${pts.join(' L ')}`
})

function resetGrowth() {
  growthRate.value = 2.0
}

// Principle 9: Inflation & Weimar Germany + Broken Window Fallacy
const inflationRate = ref(2.5)
const inflationProj = computed(() => computeInflationDoubling(inflationRate.value, 100))
const showWeimar = ref(false)
const showBrokenWindowTruth = ref(false)
const weimarRatio = getWeimarInflationRatio()

function resetInflation() {
  inflationRate.value = 2.5
  showWeimar.value = false
}

// Principle 10: Short-Run Trade-off (Phillips-style curve)
const stimulusLevel = ref(0)
const tradeoffCurve = generateShortRunTradeoffCurve()
const currentTradeoff = computed(() => computeShortRunTradeoff(stimulusLevel.value))

// Map unemployment [2.5, 9.5] -> x [46, 336], inflation [0, 8] -> y [144, 22]
function mapUtoX(u: number): number {
  return 46 + ((u - 2.5) / 7.0) * 290
}
function mapItoY(inf: number): number {
  return 144 - (Math.min(8, Math.max(0, inf)) / 8.0) * 122
}

const phillipsPathD = computed(() => {
  const pts = tradeoffCurve.map((pt) => `${mapUtoX(pt.unemploymentRate).toFixed(1)},${mapItoY(pt.inflationRate).toFixed(1)}`)
  return `M ${pts.join(' L ')}`
})

const activeDot = computed(() => ({
  x: mapUtoX(currentTradeoff.value.unemploymentRate),
  y: mapItoY(currentTradeoff.value.inflationRate)
}))

function resetStimulus() {
  stimulusLevel.value = 0
}

function markInteracted() {
  emit('complete')
}
</script>

<template>
  <section id="sec-macro" class="scroll-mt-24 space-y-6">
    <!-- Principle 8: Productivity -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
          <TrendingUp class="h-4 w-4" />
          <span>原理 8 · Productivity &amp; Living Standards</span>
        </div>
        <button
          type="button"
          class="inline-flex items-center gap-1 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
          @click="resetGrowth"
        >
          <RotateCcw class="h-3 w-3" />
          重設美國歷史均值 (2%)
        </button>
      </div>
      <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
        生產力（Productivity）決定國家生活水準與百年複利奇蹟
      </h2>

      <div class="mt-3 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
        <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
          背景故事 · 為什麼各國的生活水準會相差數十倍？
        </div>
        環顧全球，高所得國家的一般家庭擁有汽車、空調、智慧型手機與完善醫療，但低所得國家的居民卻常連基本溫飽都難以維持；同樣地，現代人的物質生活也遠勝一百年前的曾祖父母。造成這一切巨大差距的核心答案出奇地單純——不是誰比較幸運，而是每小時勞動能創造多少產出的<strong>「生產力」</strong>差異。
      </div>

      <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
        各國生活水準的巨大差距，幾乎全由<strong class="text-slate-900 dark:text-stone-100">生產力（每單位勞動投入生產的財貨與勞務量）</strong>決定。提升教育、工具設備與科技水準，才能長期拉高生活水準。
      </p>

      <div class="mt-5 grid gap-6 lg:grid-cols-2">
        <!-- 2011 Four-country comparison -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
          <div class="text-xs font-bold text-slate-800 dark:text-stone-200 mb-3">2011 年各國平均年所得對照</div>
          <div class="space-y-3">
            <div v-for="c in COUNTRY_INCOMES_2011" :key="c.id">
              <div class="flex justify-between text-xs font-semibold">
                <span class="text-slate-800 dark:text-stone-200">{{ c.nameZh }} ({{ c.nameEn }})</span>
                <span class="font-mono text-slate-900 dark:text-stone-100">{{ formatUsd(c.incomeUsd) }}</span>
              </div>
              <div class="mt-1 h-2.5 w-full rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden">
                <div
                  class="h-full rounded-full bg-emerald-600"
                  :style="{ width: `${Math.max(3, (c.incomeUsd / 48000) * 100)}%` }"
                />
              </div>
            </div>
          </div>
          <p class="mt-3 text-[11px] text-slate-500 dark:text-stone-400">
            美國平均所得是奈及利亞的 40 倍；高所得國家也同步享有更好的醫療、營養與更長壽命。
          </p>
        </div>

        <!-- Compounding SVG Simulator -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
          <div class="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-stone-200">
            <span>年均生產力成長率</span>
            <span class="font-mono text-emerald-700 dark:text-emerald-300">{{ growthRate.toFixed(1) }}% / 年</span>
          </div>
          <input
            v-model.number="growthRate"
            type="range"
            min="0.5"
            max="5"
            step="0.5"
            class="econ-slider-emerald mt-2 w-full"
            @input="markInteracted"
          />

          <svg viewBox="0 0 360 170" class="mt-3 w-full h-auto select-none rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
            <!-- Axes -->
            <line x1="42" y1="20" x2="42" y2="140" stroke="var(--econ-svg-muted-slate)" stroke-width="1.2" />
            <line x1="42" y1="140" x2="345" y2="140" stroke="var(--econ-svg-muted-slate)" stroke-width="1.2" />
            <!-- Reference horizontal lines -->
            <line x1="42" y1="140" x2="345" y2="140" stroke="var(--econ-svg-grid-slate)" stroke-dasharray="3 3" />
            <text x="36" y="143" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px]">1x</text>
            <text x="36" y="26" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px]">{{ (maxCurveIndex / 100).toFixed(0) }}x</text>
            <text x="42" y="156" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[10px]">第 0 年</text>
            <text x="191" y="156" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[10px]">第 50 年</text>
            <text x="336" y="156" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[10px]">第 100 年</text>

            <path :d="growthPathD" fill="none" stroke="#059669" stroke-width="2.5" stroke-linecap="round" />
          </svg>

          <div class="mt-3 grid grid-cols-2 gap-2 text-center">
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2">
              <div class="text-[10px] text-slate-500 dark:text-stone-400">所得翻倍所需年數（70 法則）</div>
              <div class="font-mono text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                約 {{ growthProj.ruleOf70DoublingYears }} 年
              </div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2">
              <div class="text-[10px] text-slate-500 dark:text-stone-400">100 年後所得倍率</div>
              <div class="font-mono text-sm font-extrabold text-indigo-700 dark:text-indigo-300">
                {{ growthProj.centuryMultiplier }} 倍
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Principle 9: Inflation + In the News Broken Window -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
          <Banknote class="h-4 w-4" />
          <span>原理 9 · Inflation 通貨膨脹</span>
        </div>
        <div class="flex gap-2">
          <button
            type="button"
            class="rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors"
            :class="showWeimar ? 'border-rose-400 bg-rose-600 text-white' : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-700 dark:text-stone-300 hover:bg-rose-50 dark:hover:bg-rose-950/35'"
            @click="showWeimar = !showWeimar; markInteracted()"
          >
            {{ showWeimar ? '返回一般通膨模擬' : '檢視 1921 德國惡性通膨' }}
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
            @click="resetInflation"
          >
            <RotateCcw class="h-3 w-3" />
            重設 2.5%
          </button>
        </div>
      </div>

      <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
        當政府印製過多貨幣時，物價上漲（Inflation）
      </h2>
      <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
        <strong class="text-slate-900 dark:text-stone-100">通貨膨脹（Inflation）</strong>是經濟體整體物價水準的持續上升。1920 年代初期，剛經歷一次大戰戰敗的德國政府為了支付龐大賠款與財政赤字，開始日以繼夜地大量印製紙鈔，結果短短不到兩年，買一份報紙竟然需要推著一整車鈔票！幾乎所有嚴重且持久的通膨，元兇都是貨幣供給量成長過快——印鈔越多，每一單位貨幣的購買力就越低。
      </p>

      <div v-if="!showWeimar" class="mt-5 grid gap-4 sm:grid-cols-2">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
          <div class="flex justify-between text-xs font-bold text-slate-800 dark:text-stone-200">
            <span>年通貨膨脹率（2000 年代美國約 2.5%）</span>
            <span class="font-mono text-rose-700 dark:text-rose-300">{{ inflationRate.toFixed(1) }}% / 年</span>
          </div>
          <input
            v-model.number="inflationRate"
            type="range"
            min="0.5"
            max="12"
            step="0.5"
            class="econ-slider-amber mt-3 w-full"
            @input="markInteracted"
          />
          <div class="mt-2 flex flex-wrap justify-between gap-1 text-[11px] text-slate-500 dark:text-stone-400">
            <span>低通膨 (1–2%)</span>
            <span>2000s 美國 (2.5%)</span>
            <span>1970s 高通膨 (7–10%)</span>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/60 dark:bg-rose-950/35 p-4 flex flex-col justify-center">
            <div class="text-xs font-semibold text-rose-800 dark:text-rose-300">物價翻倍時間</div>
            <div class="mt-1 font-mono text-2xl font-extrabold text-rose-950 dark:text-rose-100">
              約 {{ inflationProj.doublingYears }} 年
            </div>
            <div class="text-[11px] text-rose-700 dark:text-rose-300">2.5% 時約需近 30 年翻倍</div>
          </div>
          <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-4 flex flex-col justify-center">
            <div class="text-xs font-semibold text-amber-800 dark:text-amber-300">30 年後 $100 商品變</div>
            <div class="mt-1 font-mono text-2xl font-extrabold text-amber-950 dark:text-amber-100">
              ${{ inflationProj.priceAfter30Years.toFixed(0) }}
            </div>
            <div class="text-[11px] text-amber-700 dark:text-amber-300">現金購買力隨通膨縮水</div>
          </div>
        </div>
      </div>

      <!-- Weimar Germany Hyperinflation Box -->
      <div v-else class="mt-5 rounded-xl border border-rose-300 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/35 p-5">
        <div class="text-sm font-bold text-rose-950 dark:text-rose-100">
          歷史極端案例：1921–1922 德國威瑪共和惡性通膨（Hyperinflation）
        </div>
        <div class="mt-3 grid gap-3 sm:grid-cols-3 text-center">
          <div class="rounded-lg bg-white dark:bg-stone-900 p-3 border border-rose-200 dark:border-rose-800/70">
            <div class="text-xs text-slate-500 dark:text-stone-400">{{ WEIMAR_NEWSPAPER_DATA.startDate }}</div>
            <div class="mt-1 font-mono text-xl font-extrabold text-slate-900 dark:text-stone-100">0.30 馬克</div>
            <div class="text-[11px] text-slate-500 dark:text-stone-400">一份日報售價</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 p-3 border border-rose-200 dark:border-rose-800/70">
            <div class="text-xs text-slate-500 dark:text-stone-400">{{ WEIMAR_NEWSPAPER_DATA.endDate }}（僅 22 個月後）</div>
            <div class="mt-1 font-mono text-xl font-extrabold text-rose-700 dark:text-rose-300">70,000,000 馬克</div>
            <div class="text-[11px] text-rose-600 dark:text-rose-400">同一份日報售價</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 p-3 border border-rose-200 dark:border-rose-800/70">
            <div class="text-xs text-slate-500 dark:text-stone-400">物價飆升倍數</div>
            <div class="mt-1 font-mono text-xl font-extrabold text-rose-900 dark:text-rose-200">{{ weimarRatio.toLocaleString('en-US') }} 倍</div>
            <div class="text-[11px] text-slate-500 dark:text-stone-400">當時貨幣供給平均每月翻 3 倍</div>
          </div>
        </div>
      </div>

      <!-- In the News: Broken Window Fallacy -->
      <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-stone-200">
            <Newspaper class="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span>經典思考：破窗謬誤（Broken Window Fallacy）</span>
          </div>
          <button
            type="button"
            class="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
            @click="showBrokenWindowTruth = !showBrokenWindowTruth; markInteracted()"
          >
            {{ showBrokenWindowTruth ? '收合經濟學家拆解' : '點擊看經濟學家的反駁' }}
          </button>
        </div>
        <p class="mt-2 text-xs leading-relaxed text-slate-600 dark:text-stone-400">
          頑皮少年砸破麵包店櫥窗，旁人安慰說：「這反而能刺激經濟！麵包師傅得花錢修玻璃，玻璃工有了收入再去消費，連鎖效應能創造更多工作！」——這種說法對嗎？
        </p>
        <div
          v-if="showBrokenWindowTruth"
          class="mt-3 rounded-lg border border-indigo-200 dark:border-indigo-800/70 bg-white dark:bg-stone-900 p-3 text-xs leading-relaxed text-slate-700 dark:text-stone-300"
        >
          <strong class="text-indigo-800 dark:text-indigo-300">錯！這是經典的「破窗謬誤」：</strong>如果窗戶沒破，麵包師傅原本會拿這筆錢去訂做一套新西裝，裁縫師同樣會獲得收入。砸破窗戶並沒有創造「淨新增」的經濟活動，只是把資源從「新西裝」轉移去「修補被毀壞的窗戶」——社會少了一套西裝！人們只看見<em>發生的活動</em>，卻忽略了<em>原本會發生的機會成本</em>。
        </div>
      </div>
    </div>

    <!-- Principle 10: Short-Run Trade-off -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          <Activity class="h-4 w-4" />
          <span>原理 10 · Short-Run Trade-off &amp; Business Cycle</span>
        </div>
        <button
          type="button"
          class="inline-flex items-center gap-1 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
          @click="resetStimulus"
        >
          <RotateCcw class="h-3 w-3" />
          重設中性政策
        </button>
      </div>

      <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
        短期權衡：通貨膨脹與失業率的翹翹板（景氣循環 Business Cycle）
      </h2>

      <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
          歷史情境 · 2008–2009 金融海嘯下的兩難抉擇
        </div>
        當房地產泡沫破裂、金融海嘯席捲全球時，工廠訂單驟減、失業率節節攀升。當時各國政府與中央銀行面臨一個棘手難題：如果大舉降息印鈔並擴大政府支出來救失業，短期內確實能讓景氣回溫、工作機會增加，但同時也可能埋下物價上漲（通膨）的火種；反之若為了壓抑通膨而緊縮資金，失業率又可能短期飆升。
      </div>

      <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
        雖然長期而言印鈔主要只會推升物價，但在 1–2 年的短期內，由於許多商品售價調整緩慢，政府調整支出、稅賦或貨幣供給會將通膨與失業推向相反方向，這也是理解<strong>景氣循環（Business Cycle）</strong>波動的關鍵。
      </p>

      <div class="mt-5 grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-center">
        <!-- SVG Short-Run Trade-off Curve -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
          <svg viewBox="0 0 360 175" class="w-full h-auto select-none rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
            <!-- Axes -->
            <line x1="46" y1="18" x2="46" y2="144" stroke="var(--econ-svg-muted-slate)" stroke-width="1.2" />
            <line x1="46" y1="144" x2="342" y2="144" stroke="var(--econ-svg-muted-slate)" stroke-width="1.2" />

            <!-- Axis Titles -->
            <text x="52" y="14" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-bold">通貨膨脹率 (%)</text>
            <text x="340" y="164" text-anchor="end" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-bold">失業率 (%)</text>

            <!-- Ticks -->
            <text x="40" y="144" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[9px]">0%</text>
            <text x="40" y="83" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[9px]">4%</text>
            <text x="40" y="25" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[9px]">8%</text>
            <text x="66" y="156" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[9px]">3%</text>
            <text x="191" y="156" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[9px]">6%</text>
            <text x="315" y="156" text-anchor="middle" class="fill-slate-400 dark:fill-stone-500 text-[9px]">9%</text>

            <!-- Curve -->
            <path :d="phillipsPathD" fill="none" stroke="#4f46e5" stroke-width="2.5" stroke-linecap="round" />

            <!-- Guide dashed lines -->
            <line
              :x1="activeDot.x"
              :y1="activeDot.y"
              :x2="activeDot.x"
              y2="144"
              stroke="#f59e0b"
              stroke-width="1.2"
              stroke-dasharray="3 3"
            />
            <line
              x1="46"
              :y1="activeDot.y"
              :x2="activeDot.x"
              :y2="activeDot.y"
              stroke="#f59e0b"
              stroke-width="1.2"
              stroke-dasharray="3 3"
            />

            <!-- Active Marker -->
            <circle :cx="activeDot.x" :cy="activeDot.y" r="6" fill="#f59e0b" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />
          </svg>
        </div>

        <!-- Controls + 3-step transmission chain -->
        <div class="space-y-4">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
            <div class="flex justify-between text-xs font-bold text-slate-800 dark:text-stone-200">
              <span>短期總需求政策（財政支出／貨幣供給）</span>
              <span class="font-mono text-indigo-700 dark:text-indigo-300">
                {{ stimulusLevel > 0 ? `+${stimulusLevel} (擴張)` : stimulusLevel < 0 ? `${stimulusLevel} (緊縮)` : '0 (中性)' }}
              </span>
            </div>
            <input
              v-model.number="stimulusLevel"
              type="range"
              min="-50"
              max="50"
              step="5"
              class="econ-slider mt-2.5 w-full"
              @input="markInteracted"
            />
            <div class="mt-1 flex justify-between text-[11px] text-slate-500 dark:text-stone-400">
              <span>緊縮抗通膨</span>
              <span>基準狀態</span>
              <span>擴張救失業</span>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3 text-center">
            <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/60 dark:bg-indigo-950/40 p-3">
              <div class="text-[11px] font-semibold text-indigo-800 dark:text-indigo-300">短期失業率</div>
              <div class="mt-1 font-mono text-xl font-extrabold text-indigo-950 dark:text-indigo-100">
                {{ currentTradeoff.unemploymentRate.toFixed(1) }}%
              </div>
            </div>
            <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-3">
              <div class="text-[11px] font-semibold text-amber-800 dark:text-amber-300">短期通膨率</div>
              <div class="mt-1 font-mono text-xl font-extrabold text-amber-950 dark:text-amber-100">
                {{ currentTradeoff.inflationRate.toFixed(1) }}%
              </div>
            </div>
          </div>

          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 text-xs leading-relaxed text-slate-700 dark:text-stone-300">
            <div class="font-bold text-slate-900 dark:text-stone-100 mb-1">短期貨幣／財政傳導三步驟：</div>
            <p v-if="currentTradeoff.regime === 'expansion'">
              ① 擴大貨幣供給或減稅增支 → 刺激整體消費與總需求 → ② 企業為滿足需求而<strong>增聘員工、擴大產量（失業下降）</strong> → ③ 隨時間推移，需求過熱促使企業<strong>調漲售價（通膨上升）</strong>。
            </p>
            <p v-else-if="currentTradeoff.regime === 'contraction'">
              ① 緊縮貨幣或縮減政府支出 → 整體支出與總需求降溫 → ② 企業定價壓力減輕<strong>（通膨下降）</strong> → ③ 但短期產量縮減，企業減少僱用<strong>（失業率上升）</strong>。
            </p>
            <p v-else>
              目前處於基準均衡狀態。試著向右拖曳模擬 2008–2009 振興方案，或向左拖曳模擬緊縮抗通膨！
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
