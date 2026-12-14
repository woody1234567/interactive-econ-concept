<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  calcActiveVsIndexGrowth,
  calcExpectedCoinFlipStreaks,
  generateRandomWalk
} from '~/utils/ch27Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// --- Part 1: Random Walk Simulator ---
const walkSeed = ref(17)
const walkSeries = computed(() => generateRandomWalk(100, 24, walkSeed.value, 0.065))

const rerollWalk = () => {
  walkSeed.value += 13
  emit('complete')
}

const walkChart = { w: 400, h: 205, padL: 46, padR: 18, padT: 18, padB: 34 }
const walkMin = computed(() => Math.min(...walkSeries.value.map((p) => p.price), 75) * 0.92)
const walkMax = computed(() => Math.max(...walkSeries.value.map((p) => p.price), 125) * 1.06)
const wx = (step: number) =>
  walkChart.padL + (step / 24) * (walkChart.w - walkChart.padL - walkChart.padR)
const wy = (price: number) =>
  walkChart.h -
  walkChart.padB -
  ((price - walkMin.value) / Math.max(1, walkMax.value - walkMin.value)) *
    (walkChart.h - walkChart.padT - walkChart.padB)

const walkPath = computed(() =>
  walkSeries.value
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${wx(p.step).toFixed(1)} ${wy(p.price).toFixed(1)}`)
    .join(' ')
)
const lastWalkPoint = computed(() => walkSeries.value[walkSeries.value.length - 1]!)

// --- Part 2: 5,000 Managers Coin-Flip & Index vs Active Fund ---
const numManagers = ref(5000)
const streakYears = ref(10)
const expectedLucky = computed(() => calcExpectedCoinFlipStreaks(numManagers.value, streakYears.value))

const investYears = ref(20)
const fundComp = computed(() => calcActiveVsIndexGrowth(10000, investYears.value, 0.08, 0.0121))

// --- Part 3: EMH vs Market Irrationality & 2008 Crisis Debate ---
const debateTabs = [
  { label: '效率市場假說 (EMH)', value: 'emh' },
  { label: '市場非理性與泡沫', value: 'irrational' },
  { label: '2008 金融危機思辨', value: 'crisis' }
]
const activeDebate = ref('emh')

const resetAll = () => {
  walkSeed.value = 17
  numManagers.value = 5000
  streakYears.value = 10
  investYears.value = 20
  activeDebate.value = 'emh'
}
</script>

<template>
  <section
    id="sec-emh"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">核心工具 5 · 市場效率</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">效率市場 / 隨機漫步 / 非理性</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          效率市場假說、隨機漫步與市場非理性
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetAll"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 蒙眼丟飛鏢選股，真的不會輸給華爾街頂尖基金經理人嗎？
      </div>
      把報紙股市版貼在佈告欄上、蒙眼丟 20 支飛鏢選股票——這聽起來很荒謬，但金融學的<strong>效率市場假說（Efficient Markets Hypothesis, EMH）</strong>卻指出：這種做法其實沒那麼瘋狂！
      因為每家上市公司都被成千上萬名專業經理人緊盯著，一旦有好消息，眾人立刻搶買推高股價；一旦有壞消息，眾人立刻拋售壓低股價。結果在任何瞬間，市場價格早已反映所有公開資訊，呈現<strong>資訊效率（Informational Efficiency）</strong>。
    </div>

    <!-- Lab 1: Random Walk & Active vs Index Funds -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Left: Random Walk SVG -->
      <div class="lg:col-span-6 space-y-3 min-w-0">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
            <UIcon name="i-lucide-activity" class="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            隨機漫步（Random Walk）模擬器
          </h3>
          <UButton
            size="xs"
            color="primary"
            variant="soft"
            icon="i-lucide-dices"
            @click="rerollWalk"
          >
            重新模擬新聞衝擊
          </UButton>
        </div>

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-stone-400 mb-2">
            <span>起點 $100 → 第 24 期 <strong class="font-mono text-indigo-700 dark:text-indigo-300">${{ lastWalkPoint.price.toFixed(2) }}</strong></span>
            <span>實證：今年與明年報酬相關係數 ≈ 0</span>
          </div>
          <svg
            :viewBox="`0 0 ${walkChart.w} ${walkChart.h}`"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="股價隨機漫步模擬曲線圖"
          >
            <!-- Baseline $100 -->
            <line
              :x1="walkChart.padL"
              :x2="walkChart.w - walkChart.padR"
              :y1="wy(100)"
              :y2="wy(100)"
              stroke="#d97706"
              stroke-width="1.2"
              stroke-dasharray="4 4"
            />
            <text :x="walkChart.padL - 6" :y="wy(100) + 4" text-anchor="end" class="fill-amber-700 dark:fill-amber-300 text-[11px] font-mono">
              $100
            </text>

            <!-- Axes -->
            <line
              :x1="walkChart.padL"
              :y1="walkChart.padT"
              :x2="walkChart.padL"
              :y2="walkChart.h - walkChart.padB"
              stroke="var(--econ-svg-muted-slate)"
              stroke-width="1.5"
            />
            <line
              :x1="walkChart.padL"
              :y1="walkChart.h - walkChart.padB"
              :x2="walkChart.w - walkChart.padR"
              :y2="walkChart.h - walkChart.padB"
              stroke="var(--econ-svg-muted-slate)"
              stroke-width="1.5"
            />

            <!-- X ticks -->
            <g v-for="t in [0, 6, 12, 18, 24]" :key="t">
              <text
                :x="wx(t)"
                :y="walkChart.h - walkChart.padB + 16"
                text-anchor="middle"
                class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono"
              >
                T{{ t }}
              </text>
            </g>

            <!-- Walk Line -->
            <path
              :d="walkPath"
              fill="none"
              stroke="#4f46e5"
              stroke-width="2.4"
              stroke-linejoin="round"
            />
            <circle
              :cx="wx(lastWalkPoint.step)"
              :cy="wy(lastWalkPoint.price)"
              r="4.5"
              fill="#4f46e5"
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="1.5"
            />
          </svg>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-2 leading-relaxed">
            為什麼股價像「隨機漫步」？因為能推升或壓低股價的只有<strong>尚未被預料到的新消息（News）</strong>；如果某件事能被公開資訊預測，市場今天早就反應完畢，不會等到明天才漲。
          </p>
        </div>
      </div>

      <!-- Right: Coin Flip Luck & Active vs Index Funds -->
      <div class="lg:col-span-6 space-y-4 min-w-0">
        <!-- Coin Flip Luck Box -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
            <UIcon name="i-lucide-coins" class="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            5,000 人擲硬幣實驗：連勝經理人是實力還是運氣？
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1">
              <div class="flex justify-between text-xs">
                <span class="text-slate-600 dark:text-stone-400">市場經理人總數</span>
                <span class="font-mono font-bold text-slate-900 dark:text-stone-100">{{ numManagers.toLocaleString('en-US') }} 人</span>
              </div>
              <USlider v-model="numManagers" :min="1000" :max="10000" :step="1000" color="secondary" @update:model-value="emit('complete')" />
            </div>
            <div class="space-y-1">
              <div class="flex justify-between text-xs">
                <span class="text-slate-600 dark:text-stone-400">連續年數（擲正面）</span>
                <span class="font-mono font-bold text-slate-900 dark:text-stone-100">{{ streakYears }} 年</span>
              </div>
              <USlider v-model="streakYears" :min="5" :max="12" :step="1" color="primary" @update:model-value="emit('complete')" />
            </div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
            即使所有人完全靠運氣（每年 50% 機率打敗大盤），預期仍會有約
            <strong class="font-mono text-indigo-700 dark:text-indigo-300 text-sm">{{ expectedLucky.toFixed(1) }} 位</strong>
            經理人連續 {{ streakYears }} 年勝出！這解釋了為何過去績效亮眼的明星基金，未來往往難以複製佳績。
          </div>
        </div>

        <!-- Active vs Index Fund Compounding Gap -->
        <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-sm font-bold text-emerald-950 dark:text-emerald-100">主動型基金 vs. 指數型基金（Index Fund）</div>
            <UBadge color="success" variant="soft" size="xs">實證：84% 主動基金輸給大盤</UBadge>
          </div>
          <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
            十年期實證顯示，高達 <strong>84%</strong> 的主動選股基金落後廣泛追蹤美國股市的指數型基金，平均年化報酬落後 <strong>1.21 個百分點</strong>（主因是頻繁交易成本與高額管理費）。
          </p>
          <div class="space-y-1">
            <div class="flex justify-between text-xs">
              <span class="font-semibold text-slate-700 dark:text-stone-300">假設投入 $10,000，長期持有年數</span>
              <span class="font-mono font-bold text-emerald-800 dark:text-emerald-300">{{ investYears }} 年</span>
            </div>
            <USlider v-model="investYears" :min="5" :max="40" :step="5" color="success" @update:model-value="emit('complete')" />
          </div>
          <div class="grid grid-cols-2 gap-3 text-xs">
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-emerald-200 dark:border-emerald-800/70 p-2.5">
              <div class="text-slate-500 dark:text-stone-400">指數型基金（假設年化 8.0%）</div>
              <div class="text-base font-bold font-mono text-emerald-700 dark:text-emerald-300 mt-0.5">
                ${{ Math.round(fundComp.indexFinal).toLocaleString('en-US') }}
              </div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
              <div class="text-slate-500 dark:text-stone-400">主動型基金（落後 1.21%）</div>
              <div class="text-base font-bold font-mono text-slate-700 dark:text-stone-300 mt-0.5">
                ${{ Math.round(fundComp.activeFinal).toLocaleString('en-US') }}
              </div>
            </div>
          </div>
          <div class="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
            費用與交易成本拖累造成的財富差距：<span class="font-mono text-rose-600 dark:text-rose-400">${{ Math.round(fundComp.wealthGap).toLocaleString('en-US') }}</span>
          </div>
        </div>
      </div>
    </div>

    <hr class="border-stone-200 dark:border-stone-800" />

    <!-- Part 3: EMH vs Market Irrationality & 2008 Crisis Debate -->
    <div class="space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
          <UIcon name="i-lucide-brain" class="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
          經濟學大論戰：市場真的總是理性嗎？
        </h3>
        <UTabs
          v-model="activeDebate"
          :items="debateTabs"
          size="xs"
          @update:model-value="emit('complete')"
        />
      </div>

      <div v-if="activeDebate === 'emh'" class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
        <div class="font-bold text-indigo-900 dark:text-indigo-200">效率市場派的核心論點</div>
        <p>
          • <strong>市場價格是最佳估計</strong>：在均衡市價下，認為股票「被高估」想賣出的人，與認為「被低估」想買進的人數量剛好相等。
        </p>
        <p>
          • <strong>「很難證明市場非理性」</strong>：沒有人知道企業真正的精確內在價值，因此不能事後諸葛地斷言某個高價就是非理性。而且如果市場真的充滿明顯的非理性定價，理性投資人應該能輕易大賺一筆——但實證顯示打敗市場極度困難。
        </p>
      </div>

      <div v-else-if="activeDebate === 'irrational'" class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-4 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
        <div class="font-bold text-rose-900 dark:text-rose-200">市場非理性派：動物本能與投機泡沫（Speculative Bubble）</div>
        <p>
          • <strong>心理波動驅動股價</strong>：凱因斯（Keynes）在 1930 年代提出投資人受「<strong>動物本能（Animal Spirits）</strong>」——非理性的樂觀與悲觀浪潮——牽動；1990 年代末期聯準會主席葛林斯潘亦曾警告股市可能陷入「<strong>非理性繁榮（Irrational Exuberance）</strong>」。
        </p>
        <p>
          • <strong>為何會出現投機泡沫？</strong>因為股票價值不只取決於未來股利，還取決於「期末能賣給下一個人的價格」。即使你知道目前價格高於基本面，只要你預期明天會有別人願意出更高價接手，你就可能願意買進，進而吹大泡沫。
        </p>
      </div>

      <div v-else class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 p-4 space-y-3 text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
        <div class="font-bold text-amber-900 dark:text-amber-200">2008–2009 金融危機：效率市場假說破產了嗎？</div>
        <p>
          2008 年次貸危機爆發後，許多評論者痛批效率市場假說導致資產泡沫與監管鬆懈。但財務學家 Jeremy Siegel 提出反駁：<strong>EMH 從未宣稱市場價格永遠正確</strong>，相反地，它意味著市場價格隨時都在根據有限資訊猜測、經常出錯，只是當下沒人能輕易判斷究竟太高還是太低。
        </p>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-amber-200 dark:border-amber-800/70 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">2000–2006 美國房價漲幅</div>
            <div class="text-base font-bold font-mono text-rose-600 dark:text-rose-400">+88.7%</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-amber-200 dark:border-amber-800/70 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">同期消費者物價（CPI）</div>
            <div class="text-base font-bold font-mono text-slate-700 dark:text-stone-300">+17.5%</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-amber-200 dark:border-amber-800/70 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">同期中位數家庭所得</div>
            <div class="text-base font-bold font-mono text-slate-700 dark:text-stone-300">+1.0%</div>
          </div>
        </div>
        <p class="text-xs text-slate-600 dark:text-stone-400">
          真正的禍首是過度槓桿與只看過去歷史（1945–2006 最大房價跌幅僅 2.84%）的失靈信用評等模型——就像「現代汽車更安全，不代表你可以用時速 120 英里狂飆」，一旦遇上小坑洞就會翻車。
        </p>
      </div>
    </div>
  </section>
</template>
