<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  UNEMPLOYMENT_HISTORY,
  ALTERNATIVE_MEASURES_2013,
  formatPct
} from '~/utils/ch28Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const selectedYearIdx = ref(UNEMPLOYMENT_HISTORY.length - 1)
const activeMeasureCode = ref('U-3')

const selectedPoint = computed(() => UNEMPLOYMENT_HISTORY[selectedYearIdx.value])
const cyclicalGap = computed(() => Number((selectedPoint.value.actual - selectedPoint.value.natural).toFixed(1)))

// History chart SVG geometry
const chartW = 480
const chartH = 230
const padL = 42
const padR = 18
const padT = 20
const padB = 34
const plotW = chartW - padL - padR
const plotH = chartH - padT - padB

const xYear = (yr: number) => padL + ((yr - 1960) / (2012 - 1960)) * plotW
const yRate = (rate: number) => padT + ((11 - rate) / 11) * plotH

const actualPath = computed(() =>
  UNEMPLOYMENT_HISTORY.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xYear(p.year).toFixed(1)} ${yRate(p.actual).toFixed(1)}`).join(' ')
)
const naturalPath = computed(() =>
  UNEMPLOYMENT_HISTORY.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xYear(p.year).toFixed(1)} ${yRate(p.natural).toFixed(1)}`).join(' ')
)

// Quick classification game: does it overstate or understate true joblessness?
interface BiasItem {
  id: string
  scenario: string
  correct: 'overstate' | 'understate'
  explanation: string
}

const biasItems: BiasItem[] = [
  {
    id: 'discouraged',
    scenario: '資深技工投了 50 份履歷都石沉大海，灰心放棄找工作。',
    correct: 'understate',
    explanation: '放棄求職者屬於「沮喪勞工（Discouraged Workers）」，會被移出勞動力與失業統計之外，導致官方失業率低估真正的缺工痛苦。'
  },
  {
    id: 'undertable',
    scenario: '有人其實在幫親戚打黑工領現金，卻在調查中填寫「正在找工作」。',
    correct: 'overstate',
    explanation: '他實際上已有就業收入，只是為了避稅而自報失業，因此會使官方失業率高估真實失業情況。'
  },
  {
    id: 'benefits',
    scenario: '部分領取失業補助的人其實沒有積極面試，只在問卷上說「有在找」。',
    correct: 'overstate',
    explanation: '這些人可能並不急於工作，嚴格來說更接近非勞動力，列入失業會讓失業率看起來偏高。'
  },
  {
    id: 'parttime',
    scenario: '想找全職正職的上班族，暫時找不到而只好每週打工 15 小時維生。',
    correct: 'understate',
    explanation: '官方定義中只要兼職就被算作「就業者」，但他的勞動時間未被充分利用，因此官方失業率無法反映這種「低度就業」。'
  }
]

const answers = ref<Record<string, 'overstate' | 'understate' | null>>({})

const chooseBias = (id: string, choice: 'overstate' | 'understate') => {
  answers.value[id] = choice
  emit('complete')
}

const resetAll = () => {
  selectedYearIdx.value = UNEMPLOYMENT_HISTORY.length - 1
  activeMeasureCode.value = 'U-3'
  answers.value = {}
}

const activeMeasure = computed(
  () => ALTERNATIVE_MEASURES_2013.find(m => m.code === activeMeasureCode.value) ?? ALTERNATIVE_MEASURES_2013[2]
)
</script>

<template>
  <section
    id="sec-measurement-gaps"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="warning" variant="subtle" size="sm">
            指標解讀 · 景氣波動與統計盲點
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          自然與循環失業，及失業率的盲點
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="resetAll"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 失業率下降了，就代表大家都有好工作嗎？
      </div>
      某個經濟復甦的早晨，新聞頭條寫著「失業率降至 5%」。但在社區咖啡廳裡，小陳抱怨他其實只想打全職工，卻只找到每週排班兩天的兼職；鄰居王伯伯更已經連續半年放棄投履歷。官方失業率是個非常有用的溫度計，但它既包含長期結構的「正常體溫」，也有量測不到的盲點。
    </div>

    <!-- Actual vs Natural Unemployment Chart -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200">長期失業率走勢 vs. 自然失業率</h3>
          <div class="flex items-center gap-3 text-[11px] text-slate-600 dark:text-stone-400">
            <span class="flex items-center gap-1"><span class="inline-block w-3 h-0.5 bg-rose-500" />實際失業率</span>
            <span class="flex items-center gap-1"><span class="inline-block w-3 h-0.5 bg-indigo-500" />自然失業率</span>
          </div>
        </div>
        <svg :viewBox="`0 0 ${chartW} ${chartH}`" class="w-full h-auto max-w-full select-none">
          <g v-for="t in [0, 2, 4, 6, 8, 10]" :key="t">
            <line :x1="padL" :y1="yRate(t)" :x2="chartW - padR" :y2="yRate(t)" stroke="var(--econ-svg-grid)" stroke-width="1" />
            <text :x="padL - 8" :y="yRate(t) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10.5">{{ t }}%</text>
          </g>
          <line :x1="padL" :y1="padT" :x2="padL" :y2="chartH - padB" stroke="var(--econ-svg-muted)" stroke-width="1.2" />
          <line :x1="padL" :y1="chartH - padB" :x2="chartW - padR" :y2="chartH - padB" stroke="var(--econ-svg-muted)" stroke-width="1.2" />

          <g v-for="yr in [1960, 1970, 1980, 1990, 2000, 2012]" :key="yr">
            <text :x="xYear(yr)" :y="chartH - padB + 16" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400" font-size="10.5">{{ yr }}</text>
          </g>

          <path :d="naturalPath" fill="none" stroke="#4f46e5" stroke-width="2" stroke-dasharray="5 3" />
          <path :d="actualPath" fill="none" stroke="#e11d48" stroke-width="2.4" stroke-linejoin="round" />

          <!-- Selected year highlight -->
          <line
            :x1="xYear(selectedPoint.year)"
            :y1="padT"
            :x2="xYear(selectedPoint.year)"
            :y2="chartH - padB"
            stroke="var(--econ-svg-muted-slate)"
            stroke-width="1"
            stroke-dasharray="3 3"
          />
          <circle :cx="xYear(selectedPoint.year)" :cy="yRate(selectedPoint.actual)" r="4.5" fill="#e11d48" stroke="white" stroke-width="1.5" />
          <circle :cx="xYear(selectedPoint.year)" :cy="yRate(selectedPoint.natural)" r="4.5" fill="#4f46e5" stroke="white" stroke-width="1.5" />
        </svg>

        <div class="mt-3">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-stone-300 mb-1">
            <span>檢視年份：<strong>{{ selectedPoint.year }} 年</strong></span>
            <span v-if="selectedPoint.note" class="text-slate-500 dark:text-stone-400">{{ selectedPoint.note }}</span>
          </div>
          <USlider
            v-model="selectedYearIdx"
            :min="0"
            :max="UNEMPLOYMENT_HISTORY.length - 1"
            :step="1"
            color="primary"
            @update:model-value="emit('complete')"
          />
        </div>
      </div>

      <div class="lg:col-span-5 min-w-0 space-y-3">
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-3">
            <div class="text-xs text-rose-700 dark:text-rose-300">實際失業率</div>
            <div class="text-xl font-bold text-rose-800 dark:text-rose-300 mt-0.5">{{ formatPct(selectedPoint.actual) }}</div>
          </div>
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3">
            <div class="text-xs text-indigo-700 dark:text-indigo-300">自然失業率</div>
            <div class="text-xl font-bold text-indigo-800 dark:text-indigo-300 mt-0.5">{{ formatPct(selectedPoint.natural) }}</div>
          </div>
        </div>
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
          <div class="text-xs text-slate-500 dark:text-stone-400">循環性失業（Cyclical Unemployment）＝ 實際 − 自然</div>
          <div
            class="text-lg font-bold mt-1"
            :class="cyclicalGap > 0 ? 'text-rose-700 dark:text-rose-300' : cyclicalGap < 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-700 dark:text-stone-300'"
          >
            {{ cyclicalGap > 0 ? '+' : '' }}{{ cyclicalGap.toFixed(1) }} 個百分點
          </div>
          <p class="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-stone-400">
            {{
              cyclicalGap > 0
                ? '目前高於自然失業率，代表景氣偏冷，存在額外的短期循環性失業。'
                : cyclicalGap < 0
                  ? '目前低於自然失業率，代表景氣熱絡、勞動市場相對緊俏。'
                  : '實際失業率恰好貼近長期正常的自然失業率。'
            }}
          </p>
        </div>
        <UAlert
          color="neutral"
          variant="soft"
          icon="i-lucide-info"
          title="「自然」不等於「理想」"
          description="自然失業率只是經濟長期正常運轉下不會自行消失的失業水準，它會隨制度、科技與人口結構而改變，並非固定不變。"
        />
      </div>
    </div>

    <!-- U-1 to U-6 Ladder -->
    <div class="mt-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
      <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200 mb-1">六種勞動低度利用指標（U-1 至 U-6）</h3>
      <p class="text-xs text-slate-500 dark:text-stone-400 mb-3">點擊任一指標，查看官方統計以外還有哪些沒被算進去的缺工與兼職族群。</p>
      <div class="space-y-2">
        <button
          v-for="m in ALTERNATIVE_MEASURES_2013"
          :key="m.code"
          type="button"
          class="w-full text-left rounded-lg border px-3 py-2 transition-colors"
          :class="
            activeMeasureCode === m.code
              ? 'border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/40'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 hover:bg-stone-100/70 dark:hover:bg-stone-800/70'
          "
          @click="activeMeasureCode = m.code; emit('complete')"
        >
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1">
            <span class="font-semibold text-slate-800 dark:text-stone-200">
              {{ m.code }} · {{ m.label }}
              <UBadge v-if="m.isOfficial" color="primary" variant="solid" size="xs" class="ml-1.5">官方標準</UBadge>
            </span>
            <span class="font-bold text-slate-900 dark:text-stone-100">{{ formatPct(m.rate) }}</span>
          </div>
          <div class="h-2.5 w-full rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden">
            <div
              class="h-full rounded-full transition-all duration-300"
              :class="m.isOfficial ? 'bg-indigo-600' : m.code === 'U-6' ? 'bg-rose-500' : 'bg-amber-500'"
              :style="{ width: `${(m.rate / 16) * 100}%` }"
            />
          </div>
        </button>
      </div>
      <div class="mt-3 rounded-lg bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 p-3 text-xs sm:text-sm text-slate-700 dark:text-stone-300">
        <strong class="text-indigo-900 dark:text-indigo-200">{{ activeMeasure.code }}（{{ activeMeasure.rate.toFixed(1) }}%）：</strong>
        {{ activeMeasure.description }}
      </div>
    </div>

    <!-- Overstate / Understate classification + Household vs Establishment survey -->
    <div class="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div class="min-w-0 space-y-2.5">
        <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200">快速判讀：這會「高估」還是「低估」真實失業？</h3>
        <div
          v-for="item in biasItems"
          :key="item.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3 space-y-2"
        >
          <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">{{ item.scenario }}</p>
          <div class="flex flex-wrap gap-2">
            <UButton
              size="xs"
              :color="answers[item.id] === 'overstate' ? (item.correct === 'overstate' ? 'success' : 'error') : 'neutral'"
              :variant="answers[item.id] === 'overstate' ? 'solid' : 'soft'"
              @click="chooseBias(item.id, 'overstate')"
            >
              高估真實失業
            </UButton>
            <UButton
              size="xs"
              :color="answers[item.id] === 'understate' ? (item.correct === 'understate' ? 'success' : 'error') : 'neutral'"
              :variant="answers[item.id] === 'understate' ? 'solid' : 'soft'"
              @click="chooseBias(item.id, 'understate')"
            >
              低估真實失業
            </UButton>
          </div>
          <p v-if="answers[item.id]" class="text-xs leading-relaxed" :class="answers[item.id] === item.correct ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'">
            <strong>{{ answers[item.id] === item.correct ? '答對了！' : '再想一下：' }}</strong>{{ item.explanation }}
          </p>
        </div>
      </div>

      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3">
        <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200">為什麼「失業率」和「新增職缺數」有時會對不上？</h3>
        <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 leading-relaxed">
          新聞同時公布的兩個數據，其實來自兩份不同的調查：
        </p>
        <div class="space-y-2.5 text-xs sm:text-sm">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
            <div class="font-bold text-indigo-800 dark:text-indigo-300">家戶調查（60,000 戶）</div>
            <p class="text-slate-600 dark:text-stone-400 mt-1">用來計算<strong>失業率</strong>與就業人數。身兼兩份兼職的人只算 <strong>1 位就業者</strong>；自己開小店的老闆也算就業者。</p>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
            <div class="font-bold text-amber-800 dark:text-amber-300">企業薪資調查（160,000 家事業單位）</div>
            <p class="text-slate-600 dark:text-stone-400 mt-1">用來計算<strong>非農就業人數（工作崗位數）</strong>。樣本大、較穩定，身兼兩職會被算成 <strong>2 個職缺</strong>；自營商則不列入。</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
