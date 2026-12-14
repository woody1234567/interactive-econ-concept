<script setup lang="ts">
import {
  Handshake,
  Store,
  Landmark,
  CheckCircle2,
  XCircle,
  Sparkles,
  RotateCcw
} from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Principle 6: Free Market vs Price Control SVG toggle
const marketRegime = ref<'free' | 'controlled'>('free')

function setRegime(mode: 'free' | 'controlled') {
  marketRegime.value = mode
  emit('complete')
}

// Principle 7: Interactive Policy Classification Game (based on Problem #8, p. 18)
type PolicyCategory = 'externality' | 'market_power' | 'equality'

interface PolicyScenario {
  id: string
  label: string
  correct: PolicyCategory
  explanation: string
}

const scenarios: PolicyScenario[] = [
  {
    id: 'cable',
    label: '管制有線電視收費價格',
    correct: 'market_power',
    explanation: '效率（市場力量 Market Power）：有線電視常具地區獨占性，業者可能透過限縮供給來收取過高價格。'
  },
  {
    id: 'food',
    label: '提供低收入戶食物券（Food Vouchers）',
    correct: 'equality',
    explanation: '公平（Equality）：即使市場有效率，也不保證人人溫飽；食物券旨在改善所得與基本生活的分配。'
  },
  {
    id: 'smoking',
    label: '禁止在公共場所吸菸',
    correct: 'externality',
    explanation: '效率（外部性 Externality）：二手菸會對旁人造成健康危害（負外部性），市場本身無法將此外部成本計入價格。'
  },
  {
    id: 'oil',
    label: '將曾掌控 90% 煉油廠的標準石油公司（Standard Oil）拆分為數家公司',
    correct: 'market_power',
    explanation: '效率（市場力量 Market Power）：反托拉斯法拆分獨占巨頭，恢復市場競爭，讓看不見的手重新發揮約束力。'
  },
  {
    id: 'tax',
    label: '對高所得者課徵較高的個人所得稅率',
    correct: 'equality',
    explanation: '公平（Equality）：累進所得稅要求經濟較成功者多負擔稅賦，以縮小貧富差距並支應社會安全網。'
  },
  {
    id: 'dui',
    label: '立法嚴懲酒後駕車',
    correct: 'externality',
    explanation: '效率（外部性 Externality）：酒駕大幅提高無辜用路人傷亡風險，對旁觀者造成極嚴重的負外部性。'
  }
]

const categoryLabels: Record<PolicyCategory, string> = {
  externality: '效率：外部性',
  market_power: '效率：市場力量',
  equality: '公平：所得分配'
}

const answers = ref<Record<string, PolicyCategory>>({})

const score = computed(() =>
  scenarios.reduce((acc, s) => acc + (answers.value[s.id] === s.correct ? 1 : 0), 0)
)

const answeredCount = computed(() => Object.keys(answers.value).length)

function pickCategory(id: string, cat: PolicyCategory) {
  answers.value = { ...answers.value, [id]: cat }
  emit('complete')
}

function resetGame() {
  answers.value = {}
}
</script>

<template>
  <section id="sec-markets" class="scroll-mt-24 space-y-6">
    <!-- Principles 5 & 6 -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
        <Store class="h-4 w-4" />
        <span>原理 5–6 · Trade &amp; The Invisible Hand</span>
      </div>
      <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
        貿易、市場經濟與亞當斯密的「看不見的手」
      </h2>

      <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/50 dark:bg-amber-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
        <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
          歷史對照 · 沒有「總指揮官」，為什麼超市裡依然應有盡有？
        </div>
        20 世紀後半葉，蘇聯與東歐各國長期實行「中央計畫經濟」：由政府官員坐在辦公室裡，統一決定全國工廠要生產多少雙鞋子、多少條麵包，以及分配給誰。然而在 1980 年代末期，這套體制因為官員不可能掌握數百萬人的即時偏好與成本而全面瓦解。反觀市場經濟，沒有任何中央官員下令，每個人只管顧好自己的利益，卻反而能透過價格訊號奇蹟般地協調出豐富的物資。
      </div>

      <!-- Principle 5 compact callout -->
      <div class="mt-4 rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-4">
        <div class="flex items-center gap-2 text-xs font-bold text-emerald-900 dark:text-emerald-200">
          <Handshake class="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span>原理 5：貿易能使每個人變得更好（Trade Can Make Everyone Better Off）</span>
        </div>
        <p class="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
          國與國的貿易不是「你贏我輸」的體育競賽。就像家庭不會孤立自己去種田、縫衣又蓋房，貿易讓個人與國家專精於自己最擅長的領域，彼此既是競爭者，更是讓大家以更低成本享受多元商品的<strong>合作夥伴</strong>（我們將在第 3 章深入量化比較利益！）。
        </p>
      </div>

      <!-- Principle 6: Price Signal SVG Diagram -->
      <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 sm:p-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="text-xs font-bold text-slate-800 dark:text-stone-200">原理 6：價格如何作為「看不見的手（Invisible Hand）」的工具？</div>
            <p class="text-[11px] text-slate-500 dark:text-stone-400">切換比較「自由市場（Market Economy）」與「價格管制／中央計畫」的協調結果</p>
          </div>
          <div class="flex gap-1.5">
            <button
              type="button"
              class="rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
              :class="marketRegime === 'free' ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-slate-600 dark:text-stone-400'"
              @click="setRegime('free')"
            >
              自由市場價格調節
            </button>
            <button
              type="button"
              class="rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
              :class="marketRegime === 'controlled' ? 'bg-rose-600 text-white' : 'bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-slate-600 dark:text-stone-400'"
              @click="setRegime('controlled')"
            >
              政府干預價格（如租金管制）
            </button>
          </div>
        </div>

        <div class="mt-4 grid gap-4 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <svg viewBox="0 0 420 170" class="w-full h-auto select-none rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2">
            <!-- Households box -->
            <rect x="16" y="45" width="110" height="72" rx="12" fill="var(--econ-svg-area-indigo)" stroke="#6366f1" stroke-width="1.5" />
            <text x="71" y="75" text-anchor="middle" class="fill-indigo-950 dark:fill-indigo-100 text-[12px] font-bold">數百萬家庭</text>
            <text x="71" y="94" text-anchor="middle" class="fill-indigo-700 dark:fill-indigo-300 text-[10px]">決定買什麼、在哪工作</text>

            <!-- Price signal hub -->
            <rect
              x="158"
              y="35"
              width="104"
              height="92"
              rx="14"
              :fill="marketRegime === 'free' ? '#ecfdf5' : '#fff1f2'"
              :stroke="marketRegime === 'free' ? '#10b981' : '#e11d48'"
              stroke-width="2"
            />
            <text
              x="210"
              y="66"
              text-anchor="middle"
              class="text-[12px] font-bold"
              :class="marketRegime === 'free' ? 'fill-emerald-900 dark:fill-emerald-200' : 'fill-rose-900 dark:fill-rose-200'"
            >
              {{ marketRegime === 'free' ? '市場價格訊號' : '價格遭到扭曲' }}
            </text>
            <text
              x="210"
              y="86"
              text-anchor="middle"
              class="text-[10px]"
              :class="marketRegime === 'free' ? 'fill-emerald-700 dark:fill-emerald-300' : 'fill-rose-700 dark:fill-rose-300'"
            >
              {{ marketRegime === 'free' ? '反映社會價值與成本' : '無法隨供需自由調整' }}
            </text>
            <text
              x="210"
              y="108"
              text-anchor="middle"
              class="text-[10px] font-semibold"
              :class="marketRegime === 'free' ? 'fill-emerald-800 dark:fill-emerald-300' : 'fill-rose-800 dark:fill-rose-300'"
            >
              {{ marketRegime === 'free' ? '✓ 看不見的手運作' : '✕ 看不見的手受阻' }}
            </text>

            <!-- Firms box -->
            <rect x="294" y="45" width="110" height="72" rx="12" fill="var(--econ-svg-area-amber)" stroke="#f59e0b" stroke-width="1.5" />
            <text x="349" y="75" text-anchor="middle" class="fill-amber-950 dark:fill-amber-100 text-[12px] font-bold">數百萬企業</text>
            <text x="349" y="94" text-anchor="middle" class="fill-amber-700 dark:fill-amber-300 text-[10px]">決定生產什麼、僱用誰</text>

            <!-- Connecting arrows -->
            <line
              x1="126"
              y1="72"
              x2="156"
              y2="72"
              :stroke="marketRegime === 'free' ? '#10b981' : '#e11d48'"
              stroke-width="2"
              :stroke-dasharray="marketRegime === 'free' ? 'none' : '4 3'"
            />
            <line
              x1="156"
              y1="92"
              x2="126"
              y2="92"
              :stroke="marketRegime === 'free' ? '#10b981' : '#e11d48'"
              stroke-width="2"
              :stroke-dasharray="marketRegime === 'free' ? 'none' : '4 3'"
            />
            <line
              x1="262"
              y1="72"
              x2="292"
              y2="72"
              :stroke="marketRegime === 'free' ? '#10b981' : '#e11d48'"
              stroke-width="2"
              :stroke-dasharray="marketRegime === 'free' ? 'none' : '4 3'"
            />
            <line
              x1="292"
              y1="92"
              x2="262"
              y2="92"
              :stroke="marketRegime === 'free' ? '#10b981' : '#e11d48'"
              stroke-width="2"
              :stroke-dasharray="marketRegime === 'free' ? 'none' : '4 3'"
            />

            <text x="210" y="152" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[10px]">
              {{
                marketRegime === 'free'
                  ? '分散決策 + 追求自利 → 自動協調出高效率的資源配置'
                  : '租稅扭曲、租金管制或中央計畫缺乏價格資訊 → 資源錯置與短缺'
              }}
            </text>
          </svg>

          <!-- FYI Adam Smith box -->
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-4">
            <div class="flex items-center gap-1.5 text-xs font-bold text-indigo-800 dark:text-indigo-300">
              <Sparkles class="h-3.5 w-3.5" />
              <span>延伸閱讀：亞當斯密與《國富論》(1776)</span>
            </div>
            <blockquote class="mt-2 border-l-2 border-indigo-400 pl-3 text-xs italic leading-relaxed text-slate-700 dark:text-stone-300">
              「我們期望得到晚餐，並非出自屠夫、釀酒商或麵包師的仁慈，而是出自他們對自身利益的關切。」
            </blockquote>
            <p class="mt-2 text-xs leading-relaxed text-slate-600 dark:text-stone-400">
              在<strong class="text-slate-900 dark:text-stone-100">市場經濟（Market Economy）</strong>中，沒有人刻意替全社會規劃，但透過價格調整，個人追求自利的行為往往比刻意行善更能有效促進社會福祉。
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Principle 7: Government Role & Classification Game -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          <Landmark class="h-4 w-4" />
          <span>原理 7 · Governments Can Sometimes Improve Market Outcomes</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="rounded-lg bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-300">
            分類得分：{{ score }} / {{ scenarios.length }}
          </span>
          <button
            v-if="answeredCount > 0"
            type="button"
            class="inline-flex items-center gap-1 rounded-lg border border-stone-200 dark:border-stone-800 px-2 py-1 text-xs text-slate-600 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-800/60"
            @click="resetGame"
          >
            <RotateCcw class="h-3 w-3" />
            重來
          </button>
        </div>
      </div>

      <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
        政府何時該出手？財產權、市場失靈與政策分類挑戰
      </h2>

      <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
          情境思考 · 如果沒有警察與法院，市場還能運作嗎？
        </div>
        想像一個沒有法律保障的世界：農夫辛苦種的稻米隨時可能被搶走、餐廳煮好餐點卻有客人吃霸王餐、唱片公司花錢錄製的專輯被隨意盜版。在這種環境下，根本不會有人願意投入生產！因此，「看不見的手」運作的第一個前提，就是政府必須保護<strong>財產權（Property Rights）</strong>。
      </div>

      <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
        除了保護財產權，政府干預市場主要有兩大理由：① 修補<strong class="text-indigo-700 dark:text-indigo-300">市場失靈（Market Failure）</strong>以提升效率（成因包括<strong class="text-slate-900 dark:text-stone-100">外部性 Externality</strong>——例如工廠排污影響旁人健康，以及<strong class="text-slate-900 dark:text-stone-100">市場力量 Market Power</strong>——例如全鎮只有一口水井的獨占者亂漲價）；② 促進更平均的<strong class="text-emerald-700 dark:text-emerald-300">公平（Equality）</strong>。請試著將以下 6 項真實政策分類：
      </p>

      <div class="mt-5 grid gap-3 sm:grid-cols-2">
        <div
          v-for="item in scenarios"
          :key="item.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 flex flex-col justify-between gap-3"
        >
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100 leading-snug">
            {{ item.label }}
          </div>

          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="(catLabel, catKey) in categoryLabels"
              :key="catKey"
              type="button"
              class="rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-all"
              :class="
                answers[item.id] === catKey
                  ? catKey === item.correct
                    ? 'border-emerald-500 bg-emerald-600 text-white'
                    : 'border-rose-500 bg-rose-600 text-white'
                  : answers[item.id] && catKey === item.correct
                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-300'
                    : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/35'
              "
              @click="pickCategory(item.id, catKey as PolicyCategory)"
            >
              {{ catLabel }}
            </button>
          </div>

          <div
            v-if="answers[item.id]"
            class="rounded-lg border bg-white dark:bg-stone-900 p-2.5 text-xs leading-relaxed"
            :class="answers[item.id] === item.correct ? 'border-emerald-200 dark:border-emerald-800/70 text-slate-700 dark:text-stone-300' : 'border-rose-200 dark:border-rose-800/70 text-slate-700 dark:text-stone-300'"
          >
            <span class="inline-flex items-center gap-1 font-bold mr-1" :class="answers[item.id] === item.correct ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'">
              <CheckCircle2 v-if="answers[item.id] === item.correct" class="h-3.5 w-3.5" />
              <XCircle v-else class="h-3.5 w-3.5" />
              {{ answers[item.id] === item.correct ? '正確！' : '提示：' }}
            </span>
            {{ item.explanation }}
          </div>
        </div>
      </div>

      <p class="mt-4 text-xs text-slate-500 dark:text-stone-400">
        ※ 重要提醒：政府「有時能夠」改善市場結果，不代表政府「總是會」改善結果。公共政策不是由天使制定的，而是透過不完美的政治過程產生。
      </p>
    </div>
  </section>
</template>
