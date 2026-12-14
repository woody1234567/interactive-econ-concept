<script setup lang="ts">
import { Eye, EyeOff, MessageSquareWarning, Users } from 'lucide-vue-next'
import {
  TABLE1_CONSENSUS_PROPOSITIONS,
  computeWellTaxComparison,
  formatNumber
} from '~/utils/ch02Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// 1. Scientific Judgment Difference: Income Tax vs Consumption Tax (p. 30-31)
const savingElasticity = ref(50) // 0 = inelastic (no response), 100 = highly responsive
const taxRecommendation = computed(() => {
  if (savingElasticity.value >= 60) {
    return {
      stance: '支持改採「消費稅（Consumption Tax）」',
      tone: 'indigo',
      explanation:
        '你認為家戶儲蓄對稅收誘因非常敏感。改課消費稅（對儲蓄免稅）將大幅提高儲蓄與資本累積，帶動長期生產力與生活水準更快成長。'
    }
  }
  if (savingElasticity.value <= 40) {
    return {
      stance: '支持維持「所得稅（Income Tax）」',
      tone: 'amber',
      explanation:
        '你認為家戶儲蓄對稅制變動的反應微弱。改採消費稅對促進成長的效果有限，因此沒有足夠理由放棄現行所得稅制。'
    }
  }
  return {
    stance: '審慎觀望（實證參數尚存不確定性）',
    tone: 'slate',
    explanation:
      '這正是兩派經濟學家分歧的核心：他們對同一個「實證參數（儲蓄對稅收誘因的敏感度）」有不同估計，進而導出不同的政策主張。'
  }
})

// 2. Differences in Values: Peter vs Paula Town Well Tax (p. 31)
const peterTax = ref(10000)
const paulaTax = ref(4000)

const taxComparison = computed(() => computeWellTaxComparison(peterTax.value, paulaTax.value))

function applyTaxPreset(preset: 'textbook' | 'equal-dollar' | 'equal-rate') {
  if (preset === 'textbook') {
    peterTax.value = 10000
    paulaTax.value = 4000
  } else if (preset === 'equal-dollar') {
    peterTax.value = 7000
    paulaTax.value = 7000
  } else {
    // 14,000 total across 120,000 combined income -> 11.67% each
    peterTax.value = 11667
    paulaTax.value = 2333
  }
  emit('complete')
}

// 3. Table 1: 20 Propositions Explorer (p. 32)
type CategoryFilter = '全部' | '市場與貿易' | '總體與財政' | '政府與社會'
const selectedCategory = ref<CategoryFilter>('全部')
const revealedIds = ref<Record<number, boolean>>({ 1: true, 2: true })
const revealAll = ref(false)

const filteredPropositions = computed(() =>
  selectedCategory.value === '全部'
    ? TABLE1_CONSENSUS_PROPOSITIONS
    : TABLE1_CONSENSUS_PROPOSITIONS.filter((p) => p.category === selectedCategory.value)
)

function toggleReveal(id: number) {
  revealedIds.value = { ...revealedIds.value, [id]: !revealedIds.value[id] }
  emit('complete')
}

function toggleRevealAll() {
  revealAll.value = !revealAll.value
  const next: Record<number, boolean> = {}
  for (const p of TABLE1_CONSENSUS_PROPOSITIONS) {
    next[p.id] = revealAll.value
  }
  revealedIds.value = next
  emit('complete')
}
</script>

<template>
  <section id="sec-disagree" class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
    <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
      <MessageSquareWarning class="h-4 w-4" />
      <span>意見分歧與專業共識 · Why Economists Disagree</span>
    </div>
    <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
      經濟學家為何意見分歧？以及他們驚人的高度共識
    </h2>
    <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
      蕭伯納曾調侃：「把所有經濟學家頭尾相接排成一排，他們也得不出一個結論。」
      經濟學家的分歧主要來自兩大原因：<strong>科學判斷差異（實證參數）</strong>與<strong>價值觀差異（規範公平）</strong>。然而，在許多核心政策上，經濟學家的共識遠比外界想像高得多！
    </p>

    <!-- Two Sources of Disagreement -->
    <div class="mt-6 grid gap-6 lg:grid-cols-2">
      <!-- 2-3a Scientific Judgments -->
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-5">
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          原因一 · 科學判斷差異
        </div>
        <h3 class="mt-1 text-base font-bold text-slate-900 dark:text-stone-100">
          所得稅 vs. 消費稅：儲蓄對稅制有多敏感？
        </h3>
        <p class="mt-1.5 text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          <strong>背景故事：</strong>許多經濟學家爭論政府該課「所得稅（賺多少錢就課稅）」還是改課「消費稅（只對花掉的錢課稅、存起來的錢免稅）」。這場辯論的核心不在於誰比較聰明，而在於對「免稅到底能讓民眾多存多少錢」的實證估計不同。拖曳滑桿設定你的實證判斷，看看政策建議如何改變：
        </p>

        <div class="mt-4">
          <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
            <span>反應微弱（0）</span>
            <span class="font-mono text-indigo-700 dark:text-indigo-300">敏感度：{{ savingElasticity }}%</span>
            <span>高度敏感（100）</span>
          </div>
          <input
            v-model.number="savingElasticity"
            type="range"
            min="0"
            max="100"
            step="5"
            class="econ-slider mt-2"
            @input="emit('complete')"
          />
        </div>

        <div
          class="mt-4 rounded-xl border p-3.5 text-xs leading-relaxed"
          :class="
            taxRecommendation.tone === 'indigo'
              ? 'border-indigo-200 dark:border-indigo-800/70 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100'
              : taxRecommendation.tone === 'amber'
                ? 'border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/35 text-amber-950 dark:text-amber-100'
                : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300'
          "
        >
          <div class="font-bold mb-1">{{ taxRecommendation.stance }}</div>
          <p>{{ taxRecommendation.explanation }}</p>
        </div>
      </div>

      <!-- 2-3b Differences in Values -->
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-5">
        <div class="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
          原因二 · 價值觀差異
        </div>
        <h3 class="mt-1 text-base font-bold text-slate-900 dark:text-stone-100">
          Peter 與 Paula 的水井稅：怎樣才算「公平」？
        </h3>
        <p class="mt-1.5 text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          <strong>背景故事：</strong>想像一個小鎮全靠一口公用水井供水，每年需要 <strong>$14,000</strong> 維護費。鎮上只有兩位居民——年薪 $100,000 的 <strong>Peter</strong> 與年薪 $20,000 的 <strong>Paula</strong>，兩人每天取用的<strong>水量完全相同</strong>。鎮長目前向 Peter 收 $10,000（佔所得 10%）、向 Paula 收 $4,000（佔所得 20%）。切換不同公平原則，觀察兩人的稅額與稅率：
        </p>

        <div class="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-stone-300 hover:border-indigo-400"
            @click="applyTaxPreset('textbook')"
          >
            現行方案 (10% vs 20%)
          </button>
          <button
            type="button"
            class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-stone-300 hover:border-indigo-400"
            @click="applyTaxPreset('equal-dollar')"
          >
            使用者付費（各繳 $7,000）
          </button>
          <button
            type="button"
            class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-stone-300 hover:border-indigo-400"
            @click="applyTaxPreset('equal-rate')"
          >
            比例稅率（皆為 11.7%）
          </button>
        </div>

        <div class="mt-4 grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs font-bold text-slate-900 dark:text-stone-100">Peter（年收 $100,000）</div>
            <div class="mt-1 font-mono text-lg font-extrabold text-indigo-700 dark:text-indigo-300">
              ${{ formatNumber(taxComparison.peterTax) }}
            </div>
            <div class="text-[11px] text-slate-500 dark:text-stone-400">
              佔所得比例：<strong>{{ taxComparison.peterRate.toFixed(1) }}%</strong>
            </div>
          </div>

          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs font-bold text-slate-900 dark:text-stone-100">Paula（年收 $20,000）</div>
            <div class="mt-1 font-mono text-lg font-extrabold text-amber-700 dark:text-amber-300">
              ${{ formatNumber(taxComparison.paulaTax) }}
            </div>
            <div class="text-[11px] text-slate-500 dark:text-stone-400">
              佔所得比例：<strong>{{ taxComparison.paulaRate.toFixed(1) }}%</strong>
            </div>
          </div>
        </div>

        <p class="mt-3 text-[11px] leading-relaxed text-slate-600 dark:text-stone-400">
          即使把經濟學科學化到極致，也無法單靠公式告訴我們 Peter 還是 Paula 繳得太多——這取決於社會對公平的價值判斷。
        </p>
      </div>
    </div>

    <!-- Table 1: 20 Propositions Explorer -->
    <div class="mt-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            <Users class="h-4 w-4" />
            <span>20 項多數經濟學家達成共識的命題</span>
          </div>
          <p class="mt-1 text-xs text-slate-600 dark:text-stone-400">
            先猜猜看專業經濟學家有多同意以下政策命題，再點擊各項目揭曉調查同意比例（78%–93%）！
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            v-for="cat in (['全部', '市場與貿易', '總體與財政', '政府與社會'] as CategoryFilter[])"
            :key="cat"
            type="button"
            class="rounded-lg px-2.5 py-1 text-xs font-semibold transition-all"
            :class="
              selectedCategory === cat
                ? 'bg-indigo-600 text-white'
                : 'bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-slate-600 dark:text-stone-400 hover:border-indigo-300 dark:hover:border-indigo-700'
            "
            @click="selectedCategory = cat"
          >
            {{ cat }}
          </button>

          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/35 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/60"
            @click="toggleRevealAll"
          >
            <EyeOff v-if="revealAll" class="h-3.5 w-3.5" />
            <Eye v-else class="h-3.5 w-3.5" />
            {{ revealAll ? '全部隱藏' : '全部揭曉' }}
          </button>
        </div>
      </div>

      <div class="mt-4 grid gap-2.5 sm:grid-cols-2">
        <button
          v-for="prop in filteredPropositions"
          :key="prop.id"
          type="button"
          class="flex flex-col justify-between rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 text-left transition-all hover:border-indigo-300 dark:hover:border-indigo-700"
          @click="toggleReveal(prop.id)"
        >
          <div class="flex items-start justify-between gap-2">
            <span class="text-xs font-bold text-slate-800 dark:text-stone-200 leading-snug">
              {{ prop.id }}. {{ prop.zh }}
            </span>
            <span
              class="shrink-0 rounded-full px-2 py-0.5 font-mono text-[11px] font-bold"
              :class="
                revealedIds[prop.id]
                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                  : 'bg-stone-100 dark:bg-stone-800 text-slate-500 dark:text-stone-400'
              "
            >
              {{ revealedIds[prop.id] ? `${prop.agreePercent}% 同意` : '點擊揭曉' }}
            </span>
          </div>

          <div class="mt-2 h-1.5 w-full rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
            <div
              class="h-full rounded-full bg-emerald-500 transition-all duration-300"
              :style="{ width: revealedIds[prop.id] ? `${prop.agreePercent}%` : '0%' }"
            />
          </div>
          <div class="mt-1.5 text-[10px] text-slate-400 dark:text-stone-500 truncate">{{ prop.en }}</div>
        </button>
      </div>
    </div>
  </section>
</template>
