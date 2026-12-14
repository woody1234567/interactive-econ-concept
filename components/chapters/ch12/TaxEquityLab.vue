<script setup lang="ts">
import {
  FEDERAL_TAX_QUINTILES,
  computeHorizontalEquity,
  computeThreeTaxSystems
} from '~/utils/ch12Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// 1. Principles quiz cards
interface PrincipleCase {
  id: string
  title: string
  desc: string
  correct: 'benefits' | 'ability'
  explanation: string
}

const principleCases: PrincipleCase[] = [
  {
    id: 'gas',
    title: '汽油稅專款用於修築公路',
    desc: '開車越多的人買越多汽油，也使用越多道路資源。',
    correct: 'benefits',
    explanation: '屬於「受益原則（Benefits Principle）」：用路人依道路使用程度負擔建路與養護成本。'
  },
  {
    id: 'police',
    title: '富人為警政與消防繳較多稅',
    desc: '擁有更多財產與豪宅的人，從防盜與消防保護中獲得的價值更大。',
    correct: 'benefits',
    explanation: '這也能用「受益原則」解釋：財產越多、從公共安全保護中受益越高，因此應多付費。'
  },
  {
    id: 'progressive-income',
    title: '年薪百萬者適用較高所得稅率',
    desc: '同樣繳納 $1,000，對低收入家庭的犧牲遠大於高所得家庭。',
    correct: 'ability',
    explanation: '屬於「量能課稅原則（Ability-to-Pay Principle）」：依納稅能力達成「平等犧牲（Equal Sacrifice）」。'
  }
]

const userPrincipleChoices = ref<Record<string, 'benefits' | 'ability'>>({})
function pickPrinciple(id: string, choice: 'benefits' | 'ability') {
  userPrincipleChoices.value[id] = choice
  emit('complete')
}

// 2. Three tax systems comparison
const compareIncome = ref(100000)
const threeSystems = computed(() => computeThreeTaxSystems(compareIncome.value))

// SVG for Three Tax Systems (viewBox 0 0 380 200)
const tW = 380
const tH = 200
function xThree(inc: number) {
  return 44 + ((inc - 50000) / (200000 - 50000)) * (tW - 60)
}
function yThree(rate: number) {
  return 18 + (1 - (rate - 0.1) / 0.25) * (tH - 52)
}

const threePoints = [50000, 75000, 100000, 150000, 200000].map((inc) =>
  computeThreeTaxSystems(inc)
)

const propPath = threePoints
  .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xThree(p.income).toFixed(1)},${yThree(p.proportionalRate).toFixed(1)}`)
  .join(' ')
const regPath = threePoints
  .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xThree(p.income).toFixed(1)},${yThree(p.regressiveRate).toFixed(1)}`)
  .join(' ')
const progPath = threePoints
  .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xThree(p.income).toFixed(1)},${yThree(p.progressiveRate).toFixed(1)}`)
  .join(' ')

// 3. Quintile distribution + Transfers toggle
const includeTransfers = ref(false)

// 4. Horizontal Equity Judge: Smith vs Jones
const medicalDeductionPct = ref(100)
const tuitionDeductionPct = ref(0)
const horizontalResult = computed(() =>
  computeHorizontalEquity(100000, 40000, 60000, medicalDeductionPct.value, tuitionDeductionPct.value, 0.25)
)

function resetDefaults() {
  userPrincipleChoices.value = {}
  compareIncome.value = 100000
  includeTransfers.value = false
  medicalDeductionPct.value = 100
  tuitionDeductionPct.value = 0
}
</script>

<template>
  <section
    id="sec-tax-equity"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="soft" size="sm">單元 4 · 稅制與公平</UBadge>
          <UBadge color="warning" variant="subtle" size="sm">垂直公平與水平公平</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          稅制公平的兩難：受益原則、量能課稅與水平／垂直公平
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

    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 「別課你、別課我，去課樹後那傢伙」
      </div>
      美國參議員 Russell Long 曾用這首打油詩諷刺大眾對稅改的爭吵。幾乎所有人都同意稅制應該「公平」，但公平像審美一樣因人而異：
      應該讓「享受公共服務多的人多繳稅（<strong>受益原則</strong>）」，還是讓「負擔能力強的人多繳稅（<strong>量能課稅原則</strong>）」？往下透過四個小實驗，親自體會稅制公平的每個面向。
    </div>

    <!-- Part 1: Principles Classification -->
    <div class="mt-5">
      <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100 mb-2">
        1. 快速辨識：受益原則（Benefits Principle）vs. 量能課稅（Ability-to-Pay）
      </h3>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div
          v-for="item in principleCases"
          :key="item.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5 flex flex-col justify-between gap-3"
        >
          <div>
            <div class="text-xs font-bold text-slate-900 dark:text-stone-100">{{ item.title }}</div>
            <p class="text-xs text-slate-600 dark:text-stone-400 mt-1">{{ item.desc }}</p>
          </div>
          <div>
            <div class="flex flex-wrap gap-1.5">
              <UButton
                size="xs"
                :color="userPrincipleChoices[item.id] === 'benefits' ? (item.correct === 'benefits' ? 'success' : 'error') : 'neutral'"
                :variant="userPrincipleChoices[item.id] === 'benefits' ? 'solid' : 'soft'"
                @click="pickPrinciple(item.id, 'benefits')"
              >
                受益原則
              </UButton>
              <UButton
                size="xs"
                :color="userPrincipleChoices[item.id] === 'ability' ? (item.correct === 'ability' ? 'success' : 'error') : 'neutral'"
                :variant="userPrincipleChoices[item.id] === 'ability' ? 'solid' : 'soft'"
                @click="pickPrinciple(item.id, 'ability')"
              >
                量能課稅
              </UButton>
            </div>
            <p
              v-if="userPrincipleChoices[item.id]"
              class="mt-2 text-xs leading-relaxed"
              :class="userPrincipleChoices[item.id] === item.correct ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'"
            >
              {{ userPrincipleChoices[item.id] === item.correct ? '答對了！' : '再想一下：' }}{{ item.explanation }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Part 2: Vertical Equity - Three Tax Systems -->
    <div class="mt-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <div>
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
            2. 垂直公平（Vertical Equity）：比例稅、累退稅與累進稅比較
          </h3>
          <p class="text-xs text-slate-600 dark:text-stone-400">
            這三種制度下高所得者繳的<strong>金額</strong>都較多，差別在於「稅額佔所得的<strong>比例</strong>」如何隨所得變化！
          </p>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <UButton size="xs" variant="outline" color="neutral" @click="compareIncome = 50000; emit('complete')">$50,000</UButton>
          <UButton size="xs" variant="outline" color="neutral" @click="compareIncome = 100000; emit('complete')">$100,000</UButton>
          <UButton size="xs" variant="outline" color="neutral" @click="compareIncome = 200000; emit('complete')">$200,000</UButton>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div class="lg:col-span-6 min-w-0">
          <svg :viewBox="`0 0 ${tW} ${tH}`" class="w-full h-auto max-w-full select-none">
            <g v-for="r in [0.15, 0.2, 0.25, 0.3]" :key="r">
              <line :x1="44" :y1="yThree(r)" :x2="tW - 16" :y2="yThree(r)" stroke="var(--econ-svg-grid)" />
              <text x="38" :y="yThree(r) + 4" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px]">
                {{ Math.round(r * 100) }}%
              </text>
            </g>
            <line
              :x1="xThree(compareIncome)"
              :y1="18"
              :x2="xThree(compareIncome)"
              :y2="tH - 34"
              stroke="var(--econ-svg-muted-slate)"
              stroke-dasharray="4 3"
            />
            <path :d="progPath" fill="none" stroke="#4f46e5" stroke-width="2.5" />
            <path :d="propPath" fill="none" stroke="#059669" stroke-width="2.5" />
            <path :d="regPath" fill="none" stroke="#e11d48" stroke-width="2.5" />

            <circle :cx="xThree(compareIncome)" :cy="yThree(threeSystems.progressiveRate)" r="4" fill="#4f46e5" />
            <circle :cx="xThree(compareIncome)" :cy="yThree(threeSystems.proportionalRate)" r="4" fill="#059669" />
            <circle :cx="xThree(compareIncome)" :cy="yThree(threeSystems.regressiveRate)" r="4" fill="#e11d48" />

            <g v-for="inc in [50000, 100000, 150000, 200000]" :key="inc">
              <text :x="xThree(inc)" :y="tH - 10" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[10px]">
                ${{ inc / 1000 }}k
              </text>
            </g>
          </svg>
        </div>

        <div class="lg:col-span-6 min-w-0 space-y-3">
          <div>
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="font-medium text-slate-700 dark:text-stone-300">調整家庭年所得</span>
              <span class="font-bold text-slate-900 dark:text-stone-100">${{ compareIncome.toLocaleString() }}</span>
            </div>
            <USlider
              v-model="compareIncome"
              :min="50000"
              :max="200000"
              :step="10000"
              color="primary"
              @update:model-value="emit('complete')"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div class="rounded-lg border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/60 dark:bg-indigo-950/40 p-2.5">
              <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300">累進稅（Progressive）</div>
              <div class="text-base font-extrabold text-indigo-900 dark:text-indigo-200 mt-0.5">
                {{ (threeSystems.progressiveRate * 100).toFixed(1) }}%
              </div>
              <div class="text-xs text-slate-600 dark:text-stone-400">稅額 ${{ Math.round(threeSystems.progressiveTax).toLocaleString() }}</div>
            </div>
            <div class="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35 p-2.5">
              <div class="text-xs font-bold text-emerald-800 dark:text-emerald-300">比例稅（Proportional）</div>
              <div class="text-base font-extrabold text-emerald-900 dark:text-emerald-200 mt-0.5">
                {{ (threeSystems.proportionalRate * 100).toFixed(1) }}%
              </div>
              <div class="text-xs text-slate-600 dark:text-stone-400">稅額 ${{ Math.round(threeSystems.proportionalTax).toLocaleString() }}</div>
            </div>
            <div class="rounded-lg border border-rose-200 dark:border-rose-800/70 bg-rose-50/60 dark:bg-rose-950/35 p-2.5">
              <div class="text-xs font-bold text-rose-800 dark:text-rose-300">累退稅（Regressive）</div>
              <div class="text-base font-extrabold text-rose-900 dark:text-rose-200 mt-0.5">
                {{ (threeSystems.regressiveRate * 100).toFixed(1) }}%
              </div>
              <div class="text-xs text-slate-600 dark:text-stone-400">稅額 ${{ Math.round(threeSystems.regressiveTax).toLocaleString() }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Part 3: Quintile Distribution + Transfers -->
    <div class="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
            3. 實證數據：各所得族群的稅負分布
          </h3>
          <UButton
            size="xs"
            :color="includeTransfers ? 'success' : 'neutral'"
            :variant="includeTransfers ? 'solid' : 'soft'"
            icon="i-lucide-arrow-left-right"
            @click="includeTransfers = !includeTransfers; emit('complete')"
          >
            {{ includeTransfers ? '已納入政府移轉支付（負所得稅）' : '切換：納入移轉支付看淨稅率' }}
          </UButton>
        </div>

        <div class="w-full overflow-x-auto">
          <table class="w-full text-xs text-left border-collapse">
            <thead>
              <tr class="border-b border-stone-200 dark:border-stone-800 text-slate-500 dark:text-stone-400">
                <th class="py-1.5 pr-2">所得分組</th>
                <th class="py-1.5 px-2 text-right">平均所得</th>
                <th class="py-1.5 px-2 text-right">
                  {{ includeTransfers ? '扣除補助後淨稅率' : '聯邦稅佔所得比' }}
                </th>
                <th class="py-1.5 px-2 text-right">總所得佔比</th>
                <th class="py-1.5 pl-2 text-right">總稅收佔比</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in FEDERAL_TAX_QUINTILES"
                :key="row.id"
                class="border-b border-stone-100 dark:border-stone-800/80"
                :class="row.isSubset ? 'bg-amber-50/60 dark:bg-amber-950/35 font-semibold' : ''"
              >
                <td class="py-1.5 pr-2 whitespace-nowrap text-slate-800 dark:text-stone-200">{{ row.labelZh }}</td>
                <td class="py-1.5 px-2 text-right whitespace-nowrap">${{ row.averageIncome.toLocaleString() }}</td>
                <td
                  class="py-1.5 px-2 text-right font-bold whitespace-nowrap"
                  :class="
                    includeTransfers && row.netTaxPctWithTransfers < 0
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-indigo-700 dark:text-indigo-300'
                  "
                >
                  {{ includeTransfers ? `${row.netTaxPctWithTransfers.toFixed(1)}%` : `${row.taxPctOfIncome.toFixed(1)}%` }}
                </td>
                <td class="py-1.5 px-2 text-right whitespace-nowrap">{{ row.shareOfAllIncome.toFixed(1) }}%</td>
                <td class="py-1.5 pl-2 text-right font-semibold text-rose-700 dark:text-rose-300 whitespace-nowrap">
                  {{ row.shareOfAllTaxes.toFixed(1) }}%
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p class="mt-2.5 text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          最高 20% 家庭賺取 50.8% 總所得、繳納 67.9% 聯邦稅；前 1% 富豪賺取 13.4% 所得、繳納 22.3% 稅收。若將社會救助等<strong>移轉支付視為「負稅負」</strong>，最底層 20% 家庭收到的補助遠大於所繳稅款，實質淨稅率呈現明顯負值！
        </p>
      </div>

      <!-- Part 4: Horizontal Equity Judge -->
      <div class="lg:col-span-5 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
        <div>
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
            4. 水平公平裁決室（Horizontal Equity）
          </h3>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-1">
            Smith 與 Jones 兩戶年所得同為 <strong>$100,000</strong>（假設稅率 25%）：Smith 無子女但生病花掉 <strong>$40,000 醫療費</strong>；Jones 身體健康但養四個孩子、付了 <strong>$60,000 大學學費</strong>。你覺得哪些支出應該能抵稅？
          </p>
        </div>

        <div class="space-y-2.5">
          <div>
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="text-slate-700 dark:text-stone-300">醫療費可抵稅比例</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ medicalDeductionPct }}%</span>
            </div>
            <USlider v-model="medicalDeductionPct" :min="0" :max="100" :step="25" color="primary" @update:model-value="emit('complete')" />
          </div>
          <div>
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="text-slate-700 dark:text-stone-300">大學學費可抵稅比例</span>
              <span class="font-bold text-amber-700 dark:text-amber-300">{{ tuitionDeductionPct }}%</span>
            </div>
            <USlider v-model="tuitionDeductionPct" :min="0" :max="100" :step="25" color="warning" @update:model-value="emit('complete')" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-2.5">
            <div class="text-xs font-bold text-slate-800 dark:text-stone-200">Smith 家庭（重病）</div>
            <div class="text-base font-extrabold text-indigo-700 dark:text-indigo-300 mt-0.5">
              稅額 ${{ horizontalResult.smithTax.toLocaleString() }}
            </div>
            <div class="text-xs text-slate-500 dark:text-stone-400">
              實質稅率 {{ (horizontalResult.smithEffectiveRate * 100).toFixed(1) }}%
            </div>
          </div>
          <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-2.5">
            <div class="text-xs font-bold text-slate-800 dark:text-stone-200">Jones 家庭（4 子女）</div>
            <div class="text-base font-extrabold text-amber-700 dark:text-amber-300 mt-0.5">
              稅額 ${{ horizontalResult.jonesTax.toLocaleString() }}
            </div>
            <div class="text-xs text-slate-500 dark:text-stone-400">
              實質稅率 {{ (horizontalResult.jonesEffectiveRate * 100).toFixed(1) }}%
            </div>
          </div>
        </div>

        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          沒有客觀標準能決定哪種差異才算「影響納稅能力」，這正是為什麼各國稅法總是充滿針對特定家庭處境的扣除額條款。
        </p>
      </div>
    </div>
  </section>
</template>
