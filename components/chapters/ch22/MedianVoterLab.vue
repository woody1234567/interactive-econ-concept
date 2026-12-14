<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  DEFAULT_MEDIAN_VOTER_BUCKETS,
  type BudgetBucket,
  computeMedianVoterStats,
  simulateTwoPartyRace
} from '~/utils/ch22Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const v0 = ref(DEFAULT_MEDIAN_VOTER_BUCKETS[0].voters)
const v5 = ref(DEFAULT_MEDIAN_VOTER_BUCKETS[1].voters)
const v10 = ref(DEFAULT_MEDIAN_VOTER_BUCKETS[2].voters)
const v15 = ref(DEFAULT_MEDIAN_VOTER_BUCKETS[3].voters)
const v20 = ref(DEFAULT_MEDIAN_VOTER_BUCKETS[4].voters)

const partyAPos = ref(15)
const partyBPos = ref(10)

const buckets = computed<BudgetBucket[]>(() => [
  { value: 0, label: '$0', voters: v0.value },
  { value: 5, label: '$50億', voters: v5.value },
  { value: 10, label: '$100億', voters: v10.value },
  { value: 15, label: '$150億', voters: v15.value },
  { value: 20, label: '$200億', voters: v20.value }
])

const stats = computed(() => computeMedianVoterStats(buckets.value))
const race = computed(() => simulateTwoPartyRace(buckets.value, partyAPos.value, partyBPos.value))

watch([v0, v5, v10, v15, v20, partyAPos, partyBPos], () => {
  emit('complete')
})

const applyPreset = (preset: 'default' | 'minority' | 'polarized') => {
  if (preset === 'default') {
    v0.value = 25
    v5.value = 15
    v10.value = 20
    v15.value = 35
    v20.value = 5
    partyAPos.value = 15
    partyBPos.value = 10
  } else if (preset === 'minority') {
    // 60% want $0, 40% strongly want $20B -> median is $0!
    v0.value = 60
    v5.value = 0
    v10.value = 0
    v15.value = 0
    v20.value = 40
    partyAPos.value = 20
    partyBPos.value = 0
  } else {
    v0.value = 35
    v5.value = 10
    v10.value = 10
    v15.value = 10
    v20.value = 35
    partyAPos.value = 20
    partyBPos.value = 10
  }
  emit('complete')
}

const resetDefaults = () => applyPreset('default')

// SVG chart helpers
const maxVoters = computed(() => Math.max(40, ...buckets.value.map((b) => b.voters)))
const barH = (voters: number) => Math.max(2, (voters / maxVoters.value) * 135)
const valToX = (val: number) => 60 + (val / 20) * 320
</script>

<template>
  <section
    id="sec-median-voter"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 lg:p-8 space-y-6"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">政治經濟學 · 民主運作</UBadge>
          <UBadge color="success" variant="soft" size="sm">互動競選模擬</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          4. 中位數選民定理與政治人物的現實
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-stone-400 mt-0.5">
          The Median Voter Is King &amp; Politicians Are People Too
        </p>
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
    <div
      class="rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300"
    >
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 為什麼兩黨政見最後總長得越來越像？
      </div>
      假設有 100 位選民要投票決定「國家公園年度預算」（從 $0 到 $200 億），每位選民都有自己最理想的金額，而且越接近理想值越開心。在這種「沿著一條直線選點」的單一議題上，孔多塞循環不會發生——取而代之的是<strong>中位數選民定理（Median Voter Theorem）</strong>：不管平均數或最多人支持的選項是什麼，<strong>排在最中間的第 50／51 位選民（中位數選民）偏好的政策，在兩兩對決中可以擊敗所有其他提案！</strong>
    </div>

    <!-- Presets -->
    <div class="flex flex-wrap items-center gap-2">
      <span class="text-xs font-semibold text-slate-600 dark:text-stone-400">快速切換選民分佈：</span>
      <UButton size="xs" variant="soft" color="primary" @click="applyPreset('default')">
        公園預算經典分佈（100 人）
      </UButton>
      <UButton size="xs" variant="soft" color="warning" @click="applyPreset('minority')">
        少數熱情 vs. 多數反對（40% vs 60%）
      </UButton>
      <UButton size="xs" variant="soft" color="neutral" @click="applyPreset('polarized')">
        兩極化選民分佈
      </UButton>
    </div>

    <!-- Interactive Chart + Two-Party Competition -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Left: Two-Party Sliders & Bucket Controls -->
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
          <div class="text-sm font-semibold text-slate-800 dark:text-stone-200">兩黨政見對決模擬器</div>

          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-medium text-indigo-700 dark:text-indigo-300">甲黨政見（藍）</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">${{ partyAPos * 10 }} 億</span>
            </div>
            <USlider v-model="partyAPos" :min="0" :max="20" :step="1" color="primary" />
          </div>

          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-medium text-amber-700 dark:text-amber-300">乙黨政見（橘）</span>
              <span class="font-mono font-bold text-amber-700 dark:text-amber-300">${{ partyBPos * 10 }} 億</span>
            </div>
            <USlider v-model="partyBPos" :min="0" :max="20" :step="1" color="secondary" />
          </div>

          <!-- Vote Tally Bar -->
          <div class="space-y-1.5 pt-2 border-t border-stone-200 dark:border-stone-800">
            <div class="flex items-center justify-between text-xs font-bold">
              <span class="text-indigo-700 dark:text-indigo-300">甲黨：{{ race.shareA }}%</span>
              <span class="text-amber-700 dark:text-amber-300">乙黨：{{ race.shareB }}%</span>
            </div>
            <div class="w-full h-3.5 rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden flex">
              <div
                class="bg-indigo-500 h-full transition-all duration-200"
                :style="{ width: `${race.shareA}%` }"
              />
              <div
                class="bg-amber-500 h-full transition-all duration-200"
                :style="{ width: `${race.shareB}%` }"
              />
            </div>
            <div class="text-xs text-slate-600 dark:text-stone-400">
              <strong v-if="race.winner === 'A'" class="text-indigo-700 dark:text-indigo-300">甲黨勝選！</strong>
              <strong v-else-if="race.winner === 'B'" class="text-amber-700 dark:text-amber-300">乙黨勝選！</strong>
              <strong v-else class="text-slate-700 dark:text-stone-300">兩黨平手！</strong>
              試著把落敗那一方的政見往「中位數 ${{ stats.median * 10 }} 億」移動，看看選票如何瞬間翻盤。
            </div>
          </div>
        </div>

        <!-- 3 Stats KPI -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div class="rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/35 p-3">
            <div class="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">中位數（贏家）</div>
            <div class="text-lg font-bold font-mono text-emerald-700 dark:text-emerald-300">${{ stats.median * 10 }}億</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-[11px] text-slate-500 dark:text-stone-400">平均偏好</div>
            <div class="text-lg font-bold font-mono text-slate-700 dark:text-stone-300">${{ (stats.mean * 10).toFixed(0) }}億</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-[11px] text-slate-500 dark:text-stone-400">眾數（最多人）</div>
            <div class="text-lg font-bold font-mono text-slate-700 dark:text-stone-300">${{ stats.mode * 10 }}億</div>
          </div>
        </div>
      </div>

      <!-- Right: SVG Histogram & Customizer -->
      <div class="lg:col-span-7 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">
              選民偏好分佈長條圖（總人數：{{ stats.totalVoters }} 人）
            </span>
            <UBadge color="success" variant="subtle" size="sm">
              中位數選民 = ${{ stats.median * 10 }} 億
            </UBadge>
          </div>

          <svg
            viewBox="0 0 420 225"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="中位數選民偏好預算分佈圖與兩黨政見位置"
          >
            <!-- Axes -->
            <line x1="40" y1="180" x2="395" y2="180" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
            <line x1="40" y1="25" x2="40" y2="180" stroke="var(--econ-svg-muted)" stroke-width="1.5" />

            <!-- Bars -->
            <g v-for="b in buckets" :key="b.value">
              <rect
                :x="valToX(b.value) - 22"
                :y="180 - barH(b.voters)"
                width="44"
                :height="barH(b.voters)"
                rx="4"
                :fill="b.value === stats.median ? '#10b981' : '#94a3b8'"
                :opacity="b.value === stats.median ? 0.9 : 0.65"
              />
              <text
                :x="valToX(b.value)"
                :y="174 - barH(b.voters)"
                text-anchor="middle"
                class="fill-slate-800 dark:fill-stone-200 text-[11px] font-bold"
              >
                {{ b.voters }}人
              </text>
              <text
                :x="valToX(b.value)"
                y="198"
                text-anchor="middle"
                class="fill-slate-700 dark:fill-stone-200 text-[11px] font-semibold"
              >
                {{ b.label }}
              </text>
            </g>

            <!-- Median dashed line -->
            <line
              :x1="valToX(stats.median)"
              y1="26"
              :x2="valToX(stats.median)"
              y2="180"
              stroke="#059669"
              stroke-width="2"
              stroke-dasharray="4 3"
            />

            <!-- Party A marker -->
            <circle :cx="valToX(partyAPos)" cy="34" r="9" fill="#4f46e5" />
            <text :x="valToX(partyAPos)" y="38" text-anchor="middle" class="fill-white text-[11px] font-bold">
              甲
            </text>

            <!-- Party B marker -->
            <circle :cx="valToX(partyBPos)" cy="56" r="9" fill="#d97706" />
            <text :x="valToX(partyBPos)" y="60" text-anchor="middle" class="fill-white text-[11px] font-bold">
              乙
            </text>

            <text x="218" y="218" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">
              選民偏好的公園年度預算規模（綠線為中位數選民）
            </text>
          </svg>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5 text-xs text-slate-700 dark:text-stone-300 space-y-1.5 leading-relaxed">
            <div class="font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
              <UIcon name="i-lucide-users" class="text-emerald-600 dark:text-emerald-400 shrink-0" />
              多數決的冷酷邏輯：少數人的強度不重要
            </div>
            <p>
              切換到「40% 極度支持 vs. 60% 反對」預設可見：即使 40% 選民非常熱愛國家公園，只要 60% 選民希望預算為 $0，中位數選民的偏好就是 $0，多數決不會折衷，而是只看最中間那位選民。
            </p>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5 text-xs text-slate-700 dark:text-stone-300 space-y-1.5 leading-relaxed">
            <div class="font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
              <UIcon name="i-lucide-user-check" class="text-amber-600 dark:text-amber-400 shrink-0" />
              政治人物也是人（Politicians Are People Too）
            </div>
            <p>
              經濟學假設消費者追求效用、企業追求利潤；同樣地，政治人物也受<strong>自利動機</strong>驅動——為了連任而討好基本盤、犧牲長期國家利益，甚至在制度脆弱的國家出現貪腐。公共政策是由「真實的人」制定，而非完美的仁慈國王。
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
