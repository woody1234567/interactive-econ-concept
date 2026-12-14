<script setup lang="ts">
import {
  formatCh05Dollar,
  formatPercent,
  simulateDrugPolicy,
  simulateOpecMarket,
  simulateWheatMarket
} from '~/utils/ch05Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref<'wheat' | 'opec' | 'drugs'>('wheat')

// Case 1: Wheat Market (Figure 7)
const wheatDemandMode = ref<'inelastic' | 'elastic'>('inelastic')
const wheatShift = ref(1.0) // 1.0 = K-State +20% hybrid discovery
const wheatRes = computed(() => simulateWheatMarket(wheatDemandMode.value, wheatShift.value))

function wX(q: number) {
  return 54 + ((q - 60) / 90) * 280
}
function wY(p: number) {
  return 188 - (p / 4.5) * 158
}

// Case 2: OPEC Oil Market (Figure 8)
const opecHorizon = ref<'short-run' | 'long-run'>('short-run')
const opecCut = ref(20)
const opecRes = computed(() => simulateOpecMarket(opecHorizon.value, opecCut.value))

function oX(q: number) {
  return 54 + ((q - 40) / 100) * 280
}
function oY(p: number) {
  return 188 - (p / 100) * 158
}

// Case 3: Illegal Drugs Market (Figure 9)
const drugPolicy = ref<'interdiction' | 'education'>('interdiction')
const drugHorizon = ref<'short-run' | 'long-run'>('short-run')
const drugRes = computed(() => simulateDrugPolicy(drugPolicy.value, drugHorizon.value))

function drX(q: number) {
  return 54 + ((q - 40) / 100) * 280
}
function drY(p: number) {
  return 188 - (p / 100) * 158
}

function resetApplications() {
  wheatDemandMode.value = 'inelastic'
  wheatShift.value = 1.0
  opecHorizon.value = 'short-run'
  opecCut.value = 20
  drugPolicy.value = 'interdiction'
  drugHorizon.value = 'short-run'
  emit('complete')
}
</script>

<template>
  <section id="sec-applications" class="scroll-mt-24">
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <UIcon name="i-lucide-globe" class="h-4 w-4" />
            <span>彈性實戰應用 · 三大真實市場謎題</span>
          </div>
          <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
            三大經典謎題：農業悖論、OPEC 石油危機與反毒政策
          </h2>
        </div>

        <UButton
          icon="i-lucide-rotate-ccw"
          variant="soft"
          color="neutral"
          size="xs"
          @click="resetApplications"
        >
          重設預設值
        </UButton>
      </div>

      <!-- Self-contained Background Story -->
      <div class="mt-3 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
        <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
          背景故事 · 三個看似無關的社會難題，竟有同一把鑰匙
        </div>
        為什麼大學研發出「增產 20% 的超級小麥」反而讓農民總收入暴跌？為什麼 1970 年代稱霸全球的石油輸出國組織（OPEC）減產後油價翻倍，十幾年後卻撐不住而崩盤？為什麼加強查緝毒品走私，短期內竟可能讓「毒品相關搶劫犯罪」不減反增？這三個問題都只需要把第 4 章的<strong>供需三步驟</strong>加上第 5 章的<strong>彈性</strong>，就能看透背後的反直覺真相！
      </div>

      <!-- Case Switcher -->
      <div class="mt-5 flex flex-wrap gap-2">
        <UButton
          size="sm"
          icon="i-lucide-wheat"
          :color="activeTab === 'wheat' ? 'primary' : 'neutral'"
          :variant="activeTab === 'wheat' ? 'solid' : 'outline'"
          @click="activeTab = 'wheat'; emit('complete')"
        >
          案例一：農業好消息成壞消息？
        </UButton>
        <UButton
          size="sm"
          icon="i-lucide-flame"
          :color="activeTab === 'opec' ? 'warning' : 'neutral'"
          :variant="activeTab === 'opec' ? 'solid' : 'outline'"
          @click="activeTab = 'opec'; emit('complete')"
        >
          案例二：OPEC 為何無法長期保高油價？
        </UButton>
        <UButton
          size="sm"
          icon="i-lucide-shield-alert"
          :color="activeTab === 'drugs' ? 'error' : 'neutral'"
          :variant="activeTab === 'drugs' ? 'solid' : 'outline'"
          @click="activeTab = 'drugs'; emit('complete')"
        >
          案例三：毒品查緝 vs. 反毒教育
        </UButton>
      </div>

      <!-- TAB 1: WHEAT MARKET (Figure 7) -->
      <div v-if="activeTab === 'wheat'" class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
              堪薩斯小麥市場：增產 20% 新品種帶來的「豐收悖論」
            </h3>
            <p class="text-xs text-slate-500 dark:text-stone-400 mt-0.5">
              堪薩斯州立大學農藝系研發出每英畝增產 20% 的雜交小麥，使小麥供給曲線右移（S₁ → S₂）。
            </p>
          </div>
          <div class="flex gap-1.5">
            <UButton
              size="xs"
              :color="wheatDemandMode === 'inelastic' ? 'error' : 'neutral'"
              :variant="wheatDemandMode === 'inelastic' ? 'solid' : 'outline'"
              @click="wheatDemandMode = 'inelastic'; emit('complete')"
            >
              真實小麥：缺乏彈性
            </UButton>
            <UButton
              size="xs"
              :color="wheatDemandMode === 'elastic' ? 'success' : 'neutral'"
              :variant="wheatDemandMode === 'elastic' ? 'solid' : 'outline'"
              @click="wheatDemandMode = 'elastic'; emit('complete')"
            >
              假設對照：富有彈性
            </UButton>
          </div>
        </div>

        <div class="mt-4 grid gap-4 lg:grid-cols-[1.2fr_1fr] items-center">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
            <svg viewBox="0 0 360 220" class="w-full h-auto select-none">
              <line x1="54" y1="18" x2="54" y2="188" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
              <line x1="54" y1="188" x2="342" y2="188" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
              <text x="12" y="24" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-bold">小麥價格 P</text>
              <text x="278" y="210" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-bold">小麥數量 Q</text>

              <!-- Demand Curve -->
              <line
                v-if="wheatDemandMode === 'inelastic'"
                :x1="wX(88)"
                :y1="wY(4.2)"
                :x2="wX(120)"
                :y2="wY(1.0)"
                stroke="#4f46e5"
                stroke-width="2.8"
              />
              <line
                v-else
                :x1="wX(65)"
                :y1="wY(3.35)"
                :x2="wX(145)"
                :y2="wY(2.55)"
                stroke="#4f46e5"
                stroke-width="2.8"
              />

              <!-- S1 (original) -->
              <line :x1="wX(70)" :y1="wY(1.5)" :x2="wX(125)" :y2="wY(4.25)" stroke="var(--econ-svg-muted-slate)" stroke-width="2" stroke-dasharray="5 3" />
              <text :x="wX(118)" :y="wY(4.15)" class="fill-slate-500 dark:fill-stone-400 text-[10px] font-bold">S₁</text>

              <!-- S2 (shifted right) -->
              <line
                :x1="wX(70 + 30 * wheatShift)"
                :y1="wY(1.5)"
                :x2="wX(125 + 30 * wheatShift)"
                :y2="wY(4.25)"
                stroke="#d97706"
                stroke-width="2.8"
              />
              <text :x="wX(118 + 30 * wheatShift)" :y="wY(4.15)" class="fill-amber-700 dark:fill-amber-300 text-[10px] font-bold">S₂</text>

              <!-- Guides & Points -->
              <line x1="54" :y1="wY(wheatRes.p1)" :x2="wX(wheatRes.q1)" :y2="wY(wheatRes.p1)" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="3 3" />
              <line :x1="wX(wheatRes.q1)" :y1="wY(wheatRes.p1)" :x2="wX(wheatRes.q1)" y2="188" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="3 3" />

              <line x1="54" :y1="wY(wheatRes.p2)" :x2="wX(wheatRes.q2)" :y2="wY(wheatRes.p2)" stroke="#e11d48" stroke-dasharray="3 3" />
              <line :x1="wX(wheatRes.q2)" :y1="wY(wheatRes.p2)" :x2="wX(wheatRes.q2)" y2="188" stroke="#e11d48" stroke-dasharray="3 3" />

              <circle :cx="wX(wheatRes.q1)" :cy="wY(wheatRes.p1)" r="4.5" fill="var(--econ-svg-text)" />
              <circle :cx="wX(wheatRes.q2)" :cy="wY(wheatRes.p2)" r="5.5" fill="#e11d48" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />

              <text x="24" :y="wY(wheatRes.p1) + 4" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-mono font-bold">${{ wheatRes.p1 }}</text>
              <text x="20" :y="wY(wheatRes.p2) + 4" class="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">${{ wheatRes.p2.toFixed(2) }}</text>
              <text :x="wX(wheatRes.q1) - 10" y="203" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-mono">{{ wheatRes.q1 }}</text>
              <text :x="wX(wheatRes.q2) - 8" y="203" class="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">{{ wheatRes.q2.toFixed(0) }}</text>
            </svg>
          </div>

          <div class="space-y-3">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
              <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
                <span>技術進步幅度（供給右移）</span>
                <span class="font-mono text-amber-700 dark:text-amber-300">{{ Math.round(wheatShift * 20) }}% 增產</span>
              </div>
              <input
                v-model.number="wheatShift"
                type="range"
                min="0"
                max="1.4"
                step="0.1"
                class="econ-slider-amber mt-2"
                @input="emit('complete')"
              >
            </div>

            <div class="grid grid-cols-2 gap-2.5">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                <div class="text-[11px] text-slate-500 dark:text-stone-400">原總收益 ($3 × 100)</div>
                <div class="font-mono text-lg font-bold text-slate-800 dark:text-stone-200">${{ wheatRes.tr1 }}</div>
              </div>
              <div
                class="rounded-xl border p-3"
                :class="wheatRes.farmersBetterOff ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35' : 'border-rose-200 dark:border-rose-800/70 bg-rose-50/60 dark:bg-rose-950/35'"
              >
                <div class="text-[11px] text-slate-600 dark:text-stone-400">新總收益</div>
                <div
                  class="font-mono text-lg font-extrabold"
                  :class="wheatRes.farmersBetterOff ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'"
                >
                  ${{ wheatRes.tr2.toFixed(0) }}
                  <span class="text-xs">({{ wheatRes.deltaTR >= 0 ? '+' : '' }}${{ wheatRes.deltaTR.toFixed(0) }})</span>
                </div>
              </div>
            </div>

            <UAlert
              :color="wheatRes.farmersBetterOff ? 'success' : 'error'"
              variant="soft"
              icon="i-lucide-info"
              :title="wheatRes.farmersBetterOff ? '若需求富有彈性：農民總收益上升' : '穀賤傷農！農民為何還是會採用新品種？'"
              :description="
                wheatRes.farmersBetterOff
                  ? '價格微降但銷量大增，總收益增加。'
                  : '單一農民無法影響市價，為了多賣糧食只能採用新品種；但當所有農民一起增產，缺乏彈性的糧食需求讓價格暴跌（$3→$2）、總收益反降（$300→$220）。這也解釋了為何美國農業就業人口從 1950 年的 17% 降至今日不到 2%，以及政府「休耕補貼」的邏輯！'
              "
            />
          </div>
        </div>
      </div>

      <!-- TAB 2: OPEC OIL MARKET (Figure 8) -->
      <div v-else-if="activeTab === 'opec'" class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
              1970–1986 石油危機：OPEC 聯合減產在「短期 vs. 長期」的命運
            </h3>
            <p class="text-xs text-slate-500 dark:text-stone-400 mt-0.5">
              1973–74 油價飆漲逾 50%、1979–81 翻倍，但 1986 年卻暴跌 45%。切換時間軸，觀察「相同幅度的減產」在短期與長期的差異：
            </p>
          </div>
          <div class="flex gap-1.5">
            <UButton
              size="xs"
              :color="opecHorizon === 'short-run' ? 'warning' : 'neutral'"
              :variant="opecHorizon === 'short-run' ? 'solid' : 'outline'"
              @click="opecHorizon = 'short-run'; emit('complete')"
            >
              短期（供需皆缺乏彈性）
            </UButton>
            <UButton
              size="xs"
              :color="opecHorizon === 'long-run' ? 'primary' : 'neutral'"
              :variant="opecHorizon === 'long-run' ? 'solid' : 'outline'"
              @click="opecHorizon = 'long-run'; emit('complete')"
            >
              長期（供需皆富有彈性）
            </UButton>
          </div>
        </div>

        <div class="mt-4 grid gap-4 lg:grid-cols-[1.2fr_1fr] items-center">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
            <svg viewBox="0 0 360 220" class="w-full h-auto select-none">
              <line x1="54" y1="18" x2="54" y2="188" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
              <line x1="54" y1="188" x2="342" y2="188" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
              <text x="12" y="24" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-bold">油價 P</text>
              <text x="278" y="210" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-bold">石油數量 Q</text>

              <!-- Demand -->
              <line
                v-if="opecHorizon === 'short-run'"
                :x1="oX(72)"
                :y1="oY(84)"
                :x2="oX(124)"
                :y2="oY(21)"
                stroke="#4f46e5"
                stroke-width="2.8"
              />
              <line
                v-else
                :x1="oX(50)"
                :y1="oY(62.5)"
                :x2="oX(135)"
                :y2="oY(41.25)"
                stroke="#4f46e5"
                stroke-width="2.8"
              />

              <!-- S1 -->
              <line
                v-if="opecHorizon === 'short-run'"
                :x1="oX(76)"
                :y1="oY(21)"
                :x2="oX(124)"
                :y2="oY(79)"
                stroke="var(--econ-svg-muted-slate)"
                stroke-width="2"
                stroke-dasharray="5 3"
              />
              <line
                v-else
                :x1="oX(55)"
                :y1="oY(38.75)"
                :x2="oX(135)"
                :y2="oY(58.75)"
                stroke="var(--econ-svg-muted-slate)"
                stroke-width="2"
                stroke-dasharray="5 3"
              />

              <!-- S2 (shifted left by opecCut) -->
              <line
                v-if="opecHorizon === 'short-run'"
                :x1="oX(76 - opecCut)"
                :y1="oY(21)"
                :x2="oX(124 - opecCut)"
                :y2="oY(79)"
                stroke="#d97706"
                stroke-width="2.8"
              />
              <line
                v-else
                :x1="oX(55 - opecCut)"
                :y1="oY(38.75)"
                :x2="oX(135 - opecCut)"
                :y2="oY(58.75)"
                stroke="#d97706"
                stroke-width="2.8"
              />

              <!-- Guides -->
              <line x1="54" :y1="oY(opecRes.p1)" :x2="oX(opecRes.q1)" :y2="oY(opecRes.p1)" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="3 3" />
              <line x1="54" :y1="oY(opecRes.p2)" :x2="oX(opecRes.q2)" :y2="oY(opecRes.p2)" stroke="#d97706" stroke-dasharray="3 3" />

              <circle :cx="oX(opecRes.q1)" :cy="oY(opecRes.p1)" r="4.5" fill="var(--econ-svg-text)" />
              <circle :cx="oX(opecRes.q2)" :cy="oY(opecRes.p2)" r="5.5" fill="#d97706" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />

              <text x="18" :y="oY(opecRes.p1) + 4" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-mono">P₁=${{ opecRes.p1 }}</text>
              <text x="14" :y="oY(opecRes.p2) + 4" class="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono font-bold">P₂=${{ opecRes.p2.toFixed(0) }}</text>
            </svg>
          </div>

          <div class="space-y-3">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
              <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
                <span>OPEC 聯合減產幅度（供給左移）</span>
                <span class="font-mono text-amber-700 dark:text-amber-300">−{{ opecCut }} 單位</span>
              </div>
              <input
                v-model.number="opecCut"
                type="range"
                min="0"
                max="35"
                step="5"
                class="econ-slider-amber mt-2"
                @input="emit('complete')"
              >
            </div>

            <div class="grid grid-cols-2 gap-2.5">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                <div class="text-[11px] text-slate-500 dark:text-stone-400">油價漲幅</div>
                <div class="font-mono text-lg font-extrabold text-amber-700 dark:text-amber-300">
                  {{ formatPercent(opecRes.priceChangePct) }}
                </div>
              </div>
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                <div class="text-[11px] text-slate-500 dark:text-stone-400">OPEC 總收益變動</div>
                <div
                  class="font-mono text-lg font-extrabold"
                  :class="opecRes.revenueChangePct >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'"
                >
                  {{ formatPercent(opecRes.revenueChangePct) }}
                </div>
              </div>
            </div>

            <UAlert
              :color="opecHorizon === 'short-run' ? 'warning' : 'primary'"
              variant="soft"
              icon="i-lucide-clock"
              :title="opecHorizon === 'short-run' ? '短期：卡特爾大賺，油價暴漲' : '長期：高油價反噬，聯合減產失靈'"
              :description="
                opecHorizon === 'short-run'
                  ? '短期內已知油田產能難快速增加、駕駛人也無法立刻換車，供需曲線都很陡峭，減產讓油價大幅飆升、產油國收入大增。'
                  : '長期下，非 OPEC 國家積極探勘開採，消費者也紛紛換購省油車並節能，供需曲線變平緩，同樣減產只能換來微幅漲價，成員國因此內鬨瓦解。'
              "
            />
          </div>
        </div>
      </div>

      <!-- TAB 3: ILLEGAL DRUGS (Figure 9) -->
      <div v-else class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
              反毒政策兩難：加強查緝（供給面）vs. 反毒教育（需求面）
            </h3>
            <p class="text-xs text-slate-500 dark:text-stone-400 mt-0.5">
              吸毒者為籌措毒資常犯下搶劫等罪行，因此「毒品市場總支出 P × Q」直接牽動毒品相關犯罪壓力！
            </p>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <UButton
              size="xs"
              :color="drugPolicy === 'interdiction' ? 'error' : 'neutral'"
              :variant="drugPolicy === 'interdiction' ? 'solid' : 'outline'"
              @click="drugPolicy = 'interdiction'; emit('complete')"
            >
              政策 A：毒品查緝
            </UButton>
            <UButton
              size="xs"
              :color="drugPolicy === 'education' ? 'success' : 'neutral'"
              :variant="drugPolicy === 'education' ? 'solid' : 'outline'"
              @click="drugPolicy = 'education'; emit('complete')"
            >
              政策 B：反毒教育
            </UButton>
            <UButton
              size="xs"
              :color="drugHorizon === 'long-run' ? 'primary' : 'neutral'"
              variant="soft"
              @click="drugHorizon = drugHorizon === 'short-run' ? 'long-run' : 'short-run'; emit('complete')"
            >
              時間軸：{{ drugHorizon === 'short-run' ? '短期 (切換長期)' : '長期 (切換短期)' }}
            </UButton>
          </div>
        </div>

        <div class="mt-4 grid gap-4 lg:grid-cols-[1.2fr_1fr] items-center">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
            <svg viewBox="0 0 360 220" class="w-full h-auto select-none">
              <line x1="54" y1="18" x2="54" y2="188" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
              <line x1="54" y1="188" x2="342" y2="188" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
              <text x="12" y="24" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-bold">毒品價格 P</text>
              <text x="278" y="210" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-bold">毒品數量 Q</text>

              <!-- Base Supply S1 -->
              <line :x1="drX(48)" :y1="drY(24)" :x2="drX(132)" :y2="drY(66)" stroke="var(--econ-svg-muted-slate)" stroke-width="2" :stroke-dasharray="drugPolicy === 'interdiction' ? '5 3' : undefined" />

              <!-- Shifted Supply S2 if interdiction -->
              <line
                v-if="drugPolicy === 'interdiction'"
                :x1="drX(48)"
                :y1="drY(36.5)"
                :x2="drX(125)"
                :y2="drY(75)"
                stroke="#e11d48"
                stroke-width="2.8"
              />

              <!-- Base Demand D1 -->
              <line
                v-if="drugHorizon === 'short-run'"
                :x1="drX(80)"
                :y1="drY(90)"
                :x2="drX(118)"
                :y2="drY(14)"
                stroke="#4f46e5"
                stroke-width="2.4"
                :stroke-dasharray="drugPolicy === 'education' ? '5 3' : undefined"
              />
              <line
                v-else
                :x1="drX(48)"
                :y1="drY(65.6)"
                :x2="drX(135)"
                :y2="drY(39.5)"
                stroke="#4f46e5"
                stroke-width="2.4"
                :stroke-dasharray="drugPolicy === 'education' ? '5 3' : undefined"
              />

              <!-- Shifted Demand D2 if education -->
              <line
                v-if="drugPolicy === 'education' && drugHorizon === 'short-run'"
                :x1="drX(55)"
                :y1="drY(90)"
                :x2="drX(93)"
                :y2="drY(14)"
                stroke="#10b981"
                stroke-width="2.8"
              />
              <line
                v-else-if="drugPolicy === 'education' && drugHorizon === 'long-run'"
                :x1="drX(45)"
                :y1="drY(59)"
                :x2="drX(125)"
                :y2="drY(35)"
                stroke="#10b981"
                stroke-width="2.8"
              />

              <!-- Points -->
              <circle :cx="drX(drugRes.q1)" :cy="drY(drugRes.p1)" r="4.5" fill="var(--econ-svg-text)" />
              <circle
                :cx="drX(drugRes.q2)"
                :cy="drY(drugRes.p2)"
                r="5.5"
                :fill="drugRes.crimePressure === 'increase' ? '#e11d48' : '#10b981'"
                stroke="var(--econ-svg-point-stroke)"
                stroke-width="1.5"
              />

              <text x="16" :y="drY(drugRes.p1) + 4" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-mono">P₁=${{ drugRes.p1 }}</text>
              <text x="14" :y="drY(drugRes.p2) + 4" class="fill-slate-900 dark:fill-stone-100 text-[10px] font-mono font-bold">P₂=${{ drugRes.p2.toFixed(0) }}</text>
            </svg>
          </div>

          <div class="space-y-3">
            <div class="grid grid-cols-2 gap-2.5">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
                <div class="text-[11px] text-slate-500 dark:text-stone-400">毒品成交量</div>
                <div class="font-mono text-lg font-bold text-emerald-700 dark:text-emerald-300">
                  {{ drugRes.q1 }} → {{ drugRes.q2.toFixed(1) }}（下降）
                </div>
              </div>
              <div
                class="rounded-xl border p-3"
                :class="drugRes.crimePressure === 'increase' ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50/60 dark:bg-rose-950/35' : 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35'"
              >
                <div class="text-[11px] text-slate-600 dark:text-stone-400">吸毒總支出 (P × Q)</div>
                <div
                  class="font-mono text-lg font-extrabold"
                  :class="drugRes.crimePressure === 'increase' ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'"
                >
                  {{ formatCh05Dollar(drugRes.spending2, 0) }}
                  <span class="text-xs">({{ drugRes.spendingDelta >= 0 ? '+' : '' }}${{ drugRes.spendingDelta.toFixed(0) }})</span>
                </div>
              </div>
            </div>

            <UAlert
              :color="drugRes.crimePressure === 'increase' ? 'error' : 'success'"
              variant="soft"
              :icon="drugRes.crimePressure === 'increase' ? 'i-lucide-alert-triangle' : 'i-lucide-check-circle-2'"
              :title="
                drugRes.crimePressure === 'increase'
                  ? '短期副作用：毒品用量微降，但總支出大增 → 推升搶劫犯罪'
                  : drugPolicy === 'education'
                    ? '反毒教育：價格與用量雙降 → 同時減少吸毒與犯罪！'
                    : '長期查緝效果：高價勸退青少年嘗試，長期需求變有彈性'
              "
              :description="
                drugRes.crimePressure === 'increase'
                  ? '加強查緝使供給左移（S₁→S₂），但成癮者短期需求極度缺乏彈性，黑市價格暴漲幅度遠大於吸毒量減幅，迫使癮君子籌措更多現金。'
                  : drugPolicy === 'education'
                    ? '成功降低民眾對毒品的需求（D₁→D₂），價格與成交量同步下降，黑市總金額縮水，從源頭緩解犯罪壓力。'
                    : '查緝支持者指出：長期而言高昂毒價會勸退尚未上癮的年輕人，使長期需求更有彈性，進而壓低總支出與犯罪率。'
              "
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
