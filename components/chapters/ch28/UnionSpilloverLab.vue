<script setup lang="ts">
import { computed, ref } from 'vue'
import { calcUnionSpillover } from '~/utils/ch28Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const unionPremiumPct = ref(15)
const spilloverRatioPct = ref(80)
const debateTab = ref('critics')

const debateTabs = [
  { label: '批評者：宛如卡特爾', value: 'critics' },
  { label: '支持者：平衡買方勢力', value: 'advocates' }
]

const res = computed(() =>
  calcUnionSpillover({
    unionPremiumPct: unionPremiumPct.value,
    spilloverRatio: spilloverRatioPct.value / 100
  })
)

// Shared SVG scaling for side-by-side panels
const w = 260
const h = 210
const padL = 36
const padR = 16
const padT = 18
const padB = 32
const pW = w - padL - padR
const pH = h - padT - padB
const xQ = (q: number) => padL + (q / 150) * pW
const yW = (wage: number) => padT + ((34 - wage) / 34) * pH

const resetDefaults = () => {
  unionPremiumPct.value = 15
  spilloverRatioPct.value = 80
}
</script>

<template>
  <section
    id="sec-unions"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="secondary" variant="subtle" size="sm">
            成因三 · 工會與集體協商
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          工會、集體協商與雙部門外溢效應
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="resetDefaults"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 局內人加薪，局外人去哪裡了？
      </div>
      <strong>工會（Union）</strong>是代表勞工與雇主進行<strong>集體協商（Collective Bargaining）</strong>的組織，必要時能發動<strong>罷工（Strike）</strong>爭取較高薪資與福利。實證顯示工會會員平均比相似的非工會勞工多賺 <strong>10%～20%</strong>。但當工會部門把薪資推高、減少雇用名額後，沒搶到位置的「局外人」不是排隊等待，就是湧向其他產業，反而拉低了非工會部門的薪資。
    </div>

    <!-- Sliders -->
    <div class="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
      <div>
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-stone-300 mb-1.5">
          <span>工會協商加薪幅度（Union Wage Premium）</span>
          <span class="font-bold text-indigo-700 dark:text-indigo-300">+{{ unionPremiumPct }}%（${{ res.unionWage }}/時）</span>
        </div>
        <USlider
          v-model="unionPremiumPct"
          :min="0"
          :max="30"
          :step="1"
          color="primary"
          @update:model-value="emit('complete')"
        />
      </div>
      <div>
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-stone-300 mb-1.5">
          <span>局外人流向非工會部門比例</span>
          <span class="font-bold text-amber-700 dark:text-amber-300">{{ spilloverRatioPct }}%</span>
        </div>
        <USlider
          v-model="spilloverRatioPct"
          :min="0"
          :max="100"
          :step="10"
          color="warning"
          @update:model-value="emit('complete')"
        />
      </div>
    </div>

    <!-- Dual-Panel Linked SVG -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
      <!-- Unionized sector -->
      <div class="min-w-0 rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/20 dark:bg-indigo-950/25 p-3 sm:p-4">
        <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300 mb-1">部門 A：工會部門（如汽車製造業）</div>
        <svg :viewBox="`0 0 ${w} ${h}`" class="w-full h-auto max-w-full select-none">
          <line :x1="padL" :y1="padT" :x2="padL" :y2="h - padB" stroke="var(--econ-svg-axis)" stroke-width="1.2" />
          <line :x1="padL" :y1="h - padB" :x2="w - padR" :y2="h - padB" stroke="var(--econ-svg-axis)" stroke-width="1.2" />
          <text :x="padL - 4" :y="padT - 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10">W</text>
          <text :x="w - padR" :y="h - 8" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10">L</text>

          <!-- D: Q = 180 - 4W => at W=34 Q=44, at W=10 Q=140 -->
          <line :x1="xQ(44)" :y1="yW(34)" :x2="xQ(140)" :y2="yW(10)" stroke="#4f46e5" stroke-width="2.2" />
          <!-- S: Q = 20 + 4W => at W=5 Q=40, at W=32.5 Q=150 -->
          <line :x1="xQ(40)" :y1="yW(5)" :x2="xQ(150)" :y2="yW(32.5)" stroke="#d97706" stroke-width="2.2" />

          <!-- Eq marker -->
          <circle :cx="xQ(100)" :cy="yW(20)" r="3.5" fill="#10b981" />
          <line :x1="padL" :y1="yW(20)" :x2="xQ(100)" :y2="yW(20)" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="3 3" />
          <text :x="padL - 4" :y="yW(20) + 3" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10">20</text>

          <!-- Union wage line -->
          <line :x1="padL" :y1="yW(res.unionWage)" :x2="w - padR" :y2="yW(res.unionWage)" stroke="#e11d48" stroke-width="2" />
          <circle :cx="xQ(res.unionEmployment)" :cy="yW(res.unionWage)" r="4" fill="#e11d48" stroke="white" stroke-width="1" />
          <text :x="padL + 4" :y="yW(res.unionWage) - 5" class="fill-rose-700 dark:fill-rose-300 font-bold" font-size="10">
            工會薪資 ${{ res.unionWage }}
          </text>
          <text :x="xQ(res.unionEmployment)" :y="h - padB + 14" text-anchor="middle" class="fill-rose-700 dark:fill-rose-300 font-semibold" font-size="10">
            L={{ res.unionEmployment }}
          </text>
        </svg>
        <div class="mt-2 grid grid-cols-2 gap-2 text-xs">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2">
            <div class="text-slate-500 dark:text-stone-400">雇用人數減少</div>
            <div class="font-bold text-rose-700 dark:text-rose-300">-{{ res.displacedInsiders }} 人</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2">
            <div class="text-slate-500 dark:text-stone-400">等待職缺失業者</div>
            <div class="font-bold text-amber-700 dark:text-amber-300">{{ res.waitingUnemployed }} 人</div>
          </div>
        </div>
      </div>

      <!-- Nonunionized sector -->
      <div class="min-w-0 rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/20 dark:bg-amber-950/20 p-3 sm:p-4">
        <div class="text-xs font-bold text-amber-800 dark:text-amber-300 mb-1">部門 B：非工會部門（如服務業）</div>
        <svg :viewBox="`0 0 ${w} ${h}`" class="w-full h-auto max-w-full select-none">
          <line :x1="padL" :y1="padT" :x2="padL" :y2="h - padB" stroke="var(--econ-svg-axis)" stroke-width="1.2" />
          <line :x1="padL" :y1="h - padB" :x2="w - padR" :y2="h - padB" stroke="var(--econ-svg-axis)" stroke-width="1.2" />
          <text :x="padL - 4" :y="padT - 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10">W</text>
          <text :x="w - padR" :y="h - 8" text-anchor="end" class="fill-slate-500 dark:fill-stone-400" font-size="10">L</text>

          <!-- D -->
          <line :x1="xQ(44)" :y1="yW(34)" :x2="xQ(140)" :y2="yW(10)" stroke="#4f46e5" stroke-width="2.2" />
          <!-- Original S1 -->
          <line :x1="xQ(40)" :y1="yW(5)" :x2="xQ(150)" :y2="yW(32.5)" stroke="#d97706" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.55" />
          <!-- Shifted S2: Q = 20 + migrated + 4W -->
          <line
            :x1="xQ(40 + res.migratedWorkers)"
            :y1="yW(5)"
            :x2="xQ(Math.min(150, 140 + res.migratedWorkers))"
            :y2="yW(Math.min(34, (Math.min(150, 140 + res.migratedWorkers) - 20 - res.migratedWorkers) / 4))"
            stroke="#d97706"
            stroke-width="2.4"
          />

          <circle :cx="xQ(100)" :cy="yW(20)" r="3.5" fill="var(--econ-svg-muted-slate)" />
          <circle :cx="xQ(res.nonUnionNewEmployment)" :cy="yW(res.nonUnionNewWage)" r="4.5" fill="#d97706" stroke="white" stroke-width="1.2" />
          <text :x="padL + 4" :y="yW(res.nonUnionNewWage) + 14" class="fill-amber-800 dark:fill-amber-300 font-bold" font-size="10">
            新薪資 ${{ res.nonUnionNewWage }}
          </text>
          <text :x="xQ(res.nonUnionNewEmployment)" :y="h - padB + 14" text-anchor="middle" class="fill-amber-800 dark:fill-amber-300 font-semibold" font-size="10">
            L={{ res.nonUnionNewEmployment }}
          </text>
        </svg>
        <div class="mt-2 grid grid-cols-2 gap-2 text-xs">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2">
            <div class="text-slate-500 dark:text-stone-400">湧入非工會部門</div>
            <div class="font-bold text-indigo-700 dark:text-indigo-300">+{{ res.migratedWorkers }} 人</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2">
            <div class="text-slate-500 dark:text-stone-400">非工會薪資變化</div>
            <div class="font-bold" :class="res.nonUnionWageChangePct < 0 ? 'text-rose-700 dark:text-rose-300' : 'text-slate-700 dark:text-stone-300'">
              {{ res.nonUnionWageChangePct.toFixed(1) }}%
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Policy & Debate -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200">經濟學家辯論：工會對整體經濟是好是壞？</h3>
        <UTabs v-model="debateTab" :items="debateTabs" size="xs" @update:model-value="emit('complete')" />
      </div>
      <div v-if="debateTab === 'critics'" class="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300 space-y-2">
        <p><strong>效率損失：</strong>工會就像勞動市場的卡特爾（Cartel），把薪資拉高到均衡之上，使工會部門雇用人數低於有效率的競爭水準。</p>
        <p><strong>公平性疑慮：</strong>留任的「局內人（Insiders）」享受高薪，代價卻由失業或被迫轉往低薪產業的「局外人（Outsiders）」承擔。</p>
      </div>
      <div v-else class="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300 space-y-2">
        <p><strong>制衡單一雇主勢力：</strong>若某城鎮幾乎只有一家大企業雇用當地居民，資方擁有強大壓價能力，工會能成為保護勞工的必要抗衡力量。</p>
        <p><strong>高效傳達非薪資需求：</strong>工作環境不只是薪水，還包含工時、休假、職安與晉升制度；工會能彙整勞工意見，幫助企業提供更合適的工作條件組合。</p>
      </div>
    </div>
  </section>
</template>
