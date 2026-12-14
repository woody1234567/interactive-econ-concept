<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  computeNegativeIncomeTax,
  formatUSD,
  simulateMinimumWage
} from '~/utils/ch20Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Negative Income Tax controls
const nitIncome = ref(15000)
const nitRatePct = ref(33.33)
const nitBaseSubsidy = ref(10000)

// Policy tabs
const activePolicyTab = ref('min-wage')
const minWageValue = ref(12)
const demandElasticity = ref<'inelastic' | 'elastic'>('inelastic')

const onInteract = () => {
  emit('complete')
}

const resetDefaults = () => {
  nitIncome.value = 15000
  nitRatePct.value = 33.33
  nitBaseSubsidy.value = 10000
  minWageValue.value = 12
  demandElasticity.value = 'inelastic'
  emit('complete')
}

const nit = computed(() =>
  computeNegativeIncomeTax(nitIncome.value, nitRatePct.value / 100, nitBaseSubsidy.value)
)

// NIT SVG: X = earned income 0..100k -> 48..420; Y = after-tax income 0..100k -> 180..25
const nitSvgCoords = computed(() => {
  const mapX = (inc: number) => 48 + (inc / 100000) * 372
  const mapY = (inc: number) => 180 - (inc / 100000) * 155

  const startRes = computeNegativeIncomeTax(0, nitRatePct.value / 100, nitBaseSubsidy.value)
  const endRes = computeNegativeIncomeTax(100000, nitRatePct.value / 100, nitBaseSubsidy.value)
  const breakX = mapX(Math.min(100000, nit.value.breakevenIncome))
  const breakY = mapY(Math.min(100000, nit.value.breakevenIncome))

  return {
    x0: mapX(0),
    y0: mapY(startRes.afterTaxIncome),
    x1: mapX(100000),
    y1: mapY(endRes.afterTaxIncome),
    curX: mapX(nit.value.earnedIncome),
    curY: mapY(nit.value.afterTaxIncome),
    curBaseY: mapY(nit.value.earnedIncome),
    breakX,
    breakY
  }
})

const minWageSim = computed(() => simulateMinimumWage(minWageValue.value, demandElasticity.value))

// Minimum wage SVG: Q = 0..180 -> 46..410; W = 0..16 -> 180..25
const mwCoords = computed(() => {
  const mapX = (q: number) => 46 + (q / 180) * 364
  const mapY = (w: number) => 180 - (w / 16) * 155
  const slopeD = demandElasticity.value === 'inelastic' ? 4 : 14
  // Demand: Q = 100 - slopeD*(W - 8)
  const qD_at_15 = Math.max(0, 100 - slopeD * (15 - 8))
  const qD_at_2 = Math.min(180, 100 - slopeD * (2 - 8))
  // Supply: Q = 100 + 10*(W - 8)
  const qS_at_15 = Math.min(180, 100 + 10 * (15 - 8))
  const qS_at_2 = Math.max(0, 100 + 10 * (2 - 8))

  return {
    dX1: mapX(qD_at_15),
    dY1: mapY(15),
    dX2: mapX(qD_at_2),
    dY2: mapY(2),
    sX1: mapX(qS_at_2),
    sY1: mapY(2),
    sX2: mapX(qS_at_15),
    sY2: mapY(15),
    eqX: mapX(100),
    eqY: mapY(8),
    mwY: mapY(minWageValue.value),
    ldX: mapX(minWageSim.value.laborDemanded),
    lsX: mapX(minWageSim.value.laborSupplied)
  }
})

const policyTabs = [
  { label: '最低工資與彈性', value: 'min-wage', icon: 'i-lucide-briefcase' },
  { label: '傳統福利制度', value: 'welfare', icon: 'i-lucide-heart-handshake' },
  { label: '實物移轉 vs. 現金', value: 'in-kind', icon: 'i-lucide-shopping-basket' }
]
</script>

<template>
  <section id="sec-policies" class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <UBadge color="success" variant="subtle" size="sm" class="mb-1.5">
          政策實戰 · 反貧窮工具箱
        </UBadge>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          四、反貧窮政策工具箱：負所得稅、最低工資、福利與實物移轉
        </h2>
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

    <div class="rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 社會政策部長的安全網難題
      </div>
      儘管各界對「該重分配多少」爭論不休，但多數人同意政府至少應提供一張「社會安全網（Safety Net）」，避免任何公民跌落過深。假設你擔任社會政策部長，手上有四種工具：<strong>負所得稅、最低工資、傳統福利補助與實物移轉</strong>。每種工具都能幫到某些弱勢家庭，卻也都伴隨意想不到的副作用。
    </div>

    <!-- Part A: Negative Income Tax Interactive Calculator & SVG -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-5 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
        <div>
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
            負所得稅（Negative Income Tax）計算機
          </h3>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
            公式：<code class="bg-stone-200/70 dark:bg-stone-700/70 px-1.5 py-0.5 rounded font-mono text-[11px]">應繳稅額 = 邊際稅率 × 所得 − 基本補貼</code>。高所得家庭繳稅，低所得家庭「繳負稅」（領取政府支票）。
          </p>
        </div>

        <div class="space-y-3">
          <div class="space-y-1.5">
            <div class="flex justify-between text-xs sm:text-sm">
              <span class="font-medium text-slate-700 dark:text-stone-300">家庭稅前所得</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ formatUSD(nitIncome) }}</span>
            </div>
            <USlider v-model="nitIncome" :min="0" :max="100000" :step="5000" color="primary" @update:model-value="onInteract" />
            <div class="flex flex-wrap gap-1.5 pt-1">
              <UButton size="xs" variant="soft" color="success" @click="nitIncome = 15000; onInteract()">$15k（領補貼）</UButton>
              <UButton size="xs" variant="soft" color="neutral" @click="nitIncome = 30000; onInteract()">$30k（兩平）</UButton>
              <UButton size="xs" variant="soft" color="primary" @click="nitIncome = 60000; onInteract()">$60k（繳稅）</UButton>
              <UButton size="xs" variant="soft" color="primary" @click="nitIncome = 90000; onInteract()">$90k（繳稅）</UButton>
            </div>
          </div>

          <div class="space-y-1.5">
            <div class="flex justify-between text-xs">
              <span class="font-medium text-slate-700 dark:text-stone-300">邊際稅率（預設 1/3 ≈ 33.3%）</span>
              <span class="font-mono font-bold text-slate-800 dark:text-stone-200">{{ nitRatePct.toFixed(1) }}%</span>
            </div>
            <USlider v-model="nitRatePct" :min="20" :max="50" :step="1" color="secondary" @update:model-value="onInteract" />
          </div>

          <div class="space-y-1.5">
            <div class="flex justify-between text-xs">
              <span class="font-medium text-slate-700 dark:text-stone-300">無所得基本補貼</span>
              <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">{{ formatUSD(nitBaseSubsidy) }}</span>
            </div>
            <USlider v-model="nitBaseSubsidy" :min="5000" :max="20000" :step="1000" color="success" @update:model-value="onInteract" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5 text-xs">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">應繳稅額（負值為補貼）</div>
            <div class="font-mono font-bold text-base" :class="nit.taxesOwed <= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'">
              {{ formatUSD(nit.taxesOwed) }}
            </div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">稅後實得所得</div>
            <div class="font-mono font-bold text-base text-indigo-700 dark:text-indigo-300">
              {{ formatUSD(nit.afterTaxIncome) }}
            </div>
          </div>
        </div>

        <div class="rounded-lg bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/70 p-3 text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
          <strong>實務變體：勞動所得稅收抵免（EITC）</strong><br>
          類似負所得稅，讓低薪工作家庭可領取高於所繳稅額的退稅。優點是「只補貼有工作者」，不會降低工作意願；缺點是無法幫助失業、生病或無力工作的人。
        </div>
      </div>

      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-sm font-bold text-slate-800 dark:text-stone-200">
            負所得稅：稅前所得 vs. 稅後實得所得
          </div>
          <UBadge color="neutral" variant="soft">
            免稅損益兩平點：{{ formatUSD(nit.breakevenIncome) }}
          </UBadge>
        </div>

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 sm:p-4">
          <svg viewBox="0 0 445 205" class="w-full h-auto max-w-full select-none" role="img" aria-label="負所得稅稅前與稅後所得對照圖">
            <line x1="48" y1="180" x2="420" y2="180" stroke="var(--econ-svg-muted)" />
            <line x1="48" y1="25" x2="48" y2="180" stroke="var(--econ-svg-muted)" />

            <!-- 45-degree no-tax reference line -->
            <line x1="48" y1="180" x2="420" y2="25" stroke="var(--econ-svg-muted)" stroke-dasharray="5,4" stroke-width="1.5" />
            <text x="395" y="42" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px]">45° 無稅基準線</text>

            <!-- NIT after-tax line -->
            <line :x1="nitSvgCoords.x0" :y1="nitSvgCoords.y0" :x2="nitSvgCoords.x1" :y2="nitSvgCoords.y1" stroke="#4f46e5" stroke-width="3" />
            <text x="415" y="88" text-anchor="end" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">負所得稅後所得</text>

            <!-- Breakeven marker -->
            <circle :cx="nitSvgCoords.breakX" :cy="nitSvgCoords.breakY" r="4.5" fill="#f59e0b" />
            <text :x="nitSvgCoords.breakX + 6" :y="nitSvgCoords.breakY + 14" class="fill-amber-800 dark:fill-amber-300 text-[11px] font-bold">
              兩平點 {{ formatUSD(nit.breakevenIncome) }}
            </text>

            <!-- Vertical subsidy/tax bar at current income -->
            <line
              :x1="nitSvgCoords.curX"
              :y1="nitSvgCoords.curBaseY"
              :x2="nitSvgCoords.curX"
              :y2="nitSvgCoords.curY"
              :stroke="nit.taxesOwed <= 0 ? '#10b981' : '#f43f5e'"
              stroke-width="4"
            />
            <circle :cx="nitSvgCoords.curX" :cy="nitSvgCoords.curY" r="5.5" fill="#4f46e5" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />

            <!-- Axis labels -->
            <text x="48" y="197" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">$0</text>
            <text x="160" y="197" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">$30k</text>
            <text x="271" y="197" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">$60k</text>
            <text x="383" y="197" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">$90k</text>
            <text x="42" y="184" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">$0</text>
            <text x="42" y="106" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">$50k</text>
            <text x="42" y="32" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">$100k</text>
          </svg>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div class="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 p-3 text-emerald-900 dark:text-emerald-200">
            <strong>優點：</strong>只需申報低所得即可領取，不需要像傳統福利那樣證明「單親」或「特殊需求」，不會間接鼓勵家庭解體。
          </div>
          <div class="rounded-lg bg-rose-50/70 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/70 p-3 text-rose-900 dark:text-rose-200">
            <strong>爭議：</strong>因為只看所得、不審核原因，除了幫助遭遇不幸的人，也會補貼到單純不想工作的人。
          </div>
        </div>
      </div>
    </div>

    <!-- Part B: Other Three Policy Tools Tabs -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-4">
      <UTabs v-model="activePolicyTab" :items="policyTabs" @update:model-value="onInteract">
        <template #content="{ item }">
          <!-- Tab 1: Minimum Wage -->
          <div v-if="item.value === 'min-wage'" class="pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div class="lg:col-span-5 min-w-0 space-y-3">
              <div class="space-y-1.5">
                <div class="flex justify-between text-xs sm:text-sm">
                  <span class="font-medium text-slate-700 dark:text-stone-300">法定最低工資（均衡為 $8）</span>
                  <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">${{ minWageValue }} / 時</span>
                </div>
                <USlider v-model="minWageValue" :min="8" :max="14" :step="1" color="primary" @update:model-value="onInteract" />
              </div>

              <div class="space-y-1.5">
                <div class="text-xs font-medium text-slate-700 dark:text-stone-300">非技術勞動需求彈性假設</div>
                <div class="flex flex-wrap gap-2">
                  <UButton size="xs" :variant="demandElasticity === 'inelastic' ? 'solid' : 'soft'" color="success" @click="demandElasticity = 'inelastic'; onInteract()">
                    較無彈性（支持者觀點）
                  </UButton>
                  <UButton size="xs" :variant="demandElasticity === 'elastic' ? 'solid' : 'soft'" color="error" @click="demandElasticity = 'elastic'; onInteract()">
                    較有彈性（反對者／長期觀點）
                  </UButton>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2.5 text-xs">
                <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
                  <div class="text-slate-500 dark:text-stone-400">實際僱用人數</div>
                  <div class="font-mono font-bold text-indigo-700 dark:text-indigo-300 text-sm">{{ minWageSim.laborDemanded }} 千人</div>
                </div>
                <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
                  <div class="text-slate-500 dark:text-stone-400">失業過剩人數</div>
                  <div class="font-mono font-bold text-rose-700 dark:text-rose-300 text-sm">{{ minWageSim.unemployment }} 千人</div>
                </div>
              </div>

              <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
                支持者認為非技術勞動需求較無彈性（失業增加有限）且不花政府預算；反對者認為長期需求較有彈性會造成較大失業，且許多最低工資打工族來自中產家庭的青少年，對貧窮家庭的目標精準度有限。
              </p>
            </div>

            <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
              <svg viewBox="0 0 430 200" class="w-full h-auto max-w-full select-none" role="img" aria-label="最低工資與勞動需求彈性供需圖">
                <line x1="46" y1="180" x2="410" y2="180" stroke="var(--econ-svg-muted)" />
                <line x1="46" y1="20" x2="46" y2="180" stroke="var(--econ-svg-muted)" />
                <!-- Supply -->
                <line :x1="mwCoords.sX1" :y1="mwCoords.sY1" :x2="mwCoords.sX2" :y2="mwCoords.sY2" stroke="#f59e0b" stroke-width="2.5" />
                <text :x="mwCoords.sX2 - 8" :y="mwCoords.sY2 + 12" text-anchor="end" class="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">勞動供給 S</text>
                <!-- Demand -->
                <line :x1="mwCoords.dX1" :y1="mwCoords.dY1" :x2="mwCoords.dX2" :y2="mwCoords.dY2" stroke="#4f46e5" stroke-width="2.5" />
                <text :x="mwCoords.dX2 - 4" :y="mwCoords.dY2 - 6" text-anchor="end" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">勞動需求 D</text>
                <!-- Equilibrium -->
                <circle :cx="mwCoords.eqX" :cy="mwCoords.eqY" r="4" fill="#10b981" />
                <!-- Minimum Wage line -->
                <line x1="46" :y1="mwCoords.mwY" x2="410" :y2="mwCoords.mwY" stroke="#f43f5e" stroke-width="2" stroke-dasharray="5,3" />
                <text x="52" :y="mwCoords.mwY - 6" class="fill-rose-700 dark:fill-rose-300 text-[11px] font-bold">最低工資 ${{ minWageValue }}</text>
                <!-- Unemployment bracket -->
                <line
                  v-if="minWageSim.isBinding"
                  :x1="mwCoords.ldX"
                  :y1="mwCoords.mwY"
                  :x2="mwCoords.lsX"
                  :y2="mwCoords.mwY"
                  stroke="#e11d48"
                  stroke-width="5"
                />
                <text x="228" y="196" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">勞動數量（千人）</text>
              </svg>
            </div>
          </div>

          <!-- Tab 2: Welfare -->
          <div v-else-if="item.value === 'welfare'" class="pt-4 space-y-3 text-xs sm:text-sm text-slate-700 dark:text-stone-300">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-4 space-y-1.5">
                <div class="font-bold text-slate-900 dark:text-stone-100">常見方案：TANF 與 SSI</div>
                <p class="text-xs leading-relaxed">
                  <strong>貧困家庭臨時援助（TANF）</strong>協助有年幼子女卻缺乏成人養家的家庭；<strong>補充保障收入（SSI）</strong>協助生病或身心障礙的貧困者。兩者都要求除了低所得外，還須具備特定「需求資格」。
                </p>
              </div>
              <div class="rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-4 space-y-1.5">
                <div class="font-bold text-slate-900 dark:text-stone-100">誘因爭議 vs. 實證反駁</div>
                <p class="text-xs leading-relaxed">
                  批評者擔憂「單親或有子女才符合資格」會變相鼓勵家庭解體或未婚生子（促成 1996 年改革加上領取年限）；但支持者反駁：1970 年代起實質福利金額其實一直在下降，單親兒童比例卻持續上升，顯示家庭結構變遷不能單純歸咎於福利制度。
                </p>
              </div>
            </div>
          </div>

          <!-- Tab 3: In-Kind vs Cash -->
          <div v-else class="pt-4 space-y-3 text-xs sm:text-sm text-slate-700 dark:text-stone-300">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="rounded-xl bg-white dark:bg-stone-900 border border-emerald-200 dark:border-emerald-800/70 p-4 space-y-1.5">
                <div class="font-bold text-emerald-900 dark:text-emerald-200">支持「實物移轉」（食物券、醫療補助）</div>
                <p class="text-xs leading-relaxed">
                  確保補助真正用在基本生存需求（食物、醫療與住所），避免資金流向酒精或藥物成癮問題；因此在政治上往往比直接發放現金更容易獲得納稅人支持。
                </p>
              </div>
              <div class="rounded-xl bg-white dark:bg-stone-900 border border-indigo-200 dark:border-indigo-800/70 p-4 space-y-1.5">
                <div class="font-bold text-indigo-900 dark:text-indigo-200">支持「直接發放現金」</div>
                <p class="text-xs leading-relaxed">
                  政府不可能比當事人更清楚他最缺什麼（例如：需要修車去上班或買冬衣）。多數貧窮者只是運氣不佳的普通人，給現金不僅更尊重其自主選擇，也能讓每一塊錢產生更高的邊際效用。
                </p>
              </div>
            </div>
          </div>
        </template>
      </UTabs>
    </div>
  </section>
</template>
