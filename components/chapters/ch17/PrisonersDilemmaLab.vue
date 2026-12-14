<script setup lang="ts">
import { computed, ref } from 'vue'
import { analyzeGame2x2, type Matrix2x2 } from '~/utils/ch17Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

interface ScenarioConfig {
  id: string
  label: string
  storyTitle: string
  storyText: string
  rowPlayer: string
  colPlayer: string
  rowStrategies: [string, string]
  colStrategies: [string, string]
  matrix: Matrix2x2
  cellLabels: [[{ row: string; col: string }, { row: string; col: string }], [{ row: string; col: string }, { row: string; col: string }]]
  societyVerdict: 'good' | 'bad'
  societyTitle: string
  societyDesc: string
  realWorldNote?: string
}

const scenarios: ScenarioConfig[] = [
  {
    id: 'prisoners',
    label: '偵訊室囚徒',
    storyTitle: '邦妮與克萊德的隔離偵訊',
    storyText:
      '兩名搶匪邦妮（Bonnie）與克萊德（Clyde）被警方逮捕並分開偵訊。警方目前只掌握兩人非法持槍的證據（各關 1 年），但懷疑他們合夥搶銀行。警方各自開出條件：「如果你招供並指認同夥，你當場無罪釋放，對方關 20 年；但若兩人都招供，各判 8 年。」',
    rowPlayer: '克萊德（Clyde）',
    colPlayer: '邦妮（Bonnie）',
    rowStrategies: ['招供（背叛）', '保持沉默（合作）'],
    colStrategies: ['招供（背叛）', '保持沉默（合作）'],
    matrix: [
      [
        { row: -8, col: -8 },
        { row: 0, col: -20 }
      ],
      [
        { row: -20, col: 0 },
        { row: -1, col: -1 }
      ]
    ],
    cellLabels: [
      [
        { row: '克萊德：關 8 年', col: '邦妮：關 8 年' },
        { row: '克萊德：無罪釋放', col: '邦妮：關 20 年' }
      ],
      [
        { row: '克萊德：關 20 年', col: '邦妮：無罪釋放' },
        { row: '克萊德：關 1 年', col: '邦妮：關 1 年' }
      ]
    ],
    societyVerdict: 'good',
    societyTitle: '對社會整體而言：無法合作反而是好事！',
    societyDesc:
      '嫌犯陷入囚徒困境並互相指認，能讓警方順利定罪、維護治安。這也是檢警實務上慣用「隔離偵訊＋認罪協商」的經濟學原理。'
  },
  {
    id: 'oligopoly',
    label: '雙占水井／OPEC',
    storyTitle: '傑克與吉兒的限產協議（與石油輸出國組織 OPEC）',
    storyText:
      '傑克與吉兒好不容易約好各自只抽 30 加侖，共享獨占利潤（各賺 $1,800）。但到了週六各自行動時，每個人都面臨誘惑：只要偷偷增產到 40 加侖，對方若守信，自己就能爽賺 $2,000！現實中，OPEC 產油國也一再上演同樣的戲碼。',
    rowPlayer: '吉兒（Jill）',
    colPlayer: '傑克（Jack）',
    rowStrategies: ['高產量：40 加侖（背叛）', '低產量：30 加侖（合作）'],
    colStrategies: ['高產量：40 加侖（背叛）', '低產量：30 加侖（合作）'],
    matrix: [
      [
        { row: 1600, col: 1600 },
        { row: 2000, col: 1500 }
      ],
      [
        { row: 1500, col: 2000 },
        { row: 1800, col: 1800 }
      ]
    ],
    cellLabels: [
      [
        { row: '吉兒賺 $1,600', col: '傑克賺 $1,600' },
        { row: '吉兒賺 $2,000', col: '傑克賺 $1,500' }
      ],
      [
        { row: '吉兒賺 $1,500', col: '傑克賺 $2,000' },
        { row: '吉兒賺 $1,800', col: '傑克賺 $1,800' }
      ]
    ],
    societyVerdict: 'good',
    societyTitle: '對社會整體而言：卡特爾破局是消費者的福音！',
    societyDesc:
      '寡占廠商無法維持限產協議，會讓產量提高、價格下降，更接近完全競爭的社會最適水準，總剩餘因此上升。',
    realWorldNote:
      '真實案例：OPEC 在 1973–1985 年間曾成功限產，使原油價格從 1972 年每桶 $3 飆升至 1981 年的 $35；但 1980 年代中期成員國彼此爭執配額並偷偷超產，油價在 1986 年腰斬跌回每桶 $13。'
  },
  {
    id: 'arms',
    label: '冷戰軍備競賽',
    storyTitle: '冷戰時期美蘇核武擴張',
    storyText:
      '二戰後美國與蘇聯陷入長達數十年的軍事對峙。雙方都希望活在沒有核威脅的安全世界（雙邊裁軍），但也各自害怕「萬一我裁軍、對方卻擴軍，自己將陷入弱勢與危險」。',
    rowPlayer: '蘇聯（USSR）',
    colPlayer: '美國（U.S.）',
    rowStrategies: ['擴充軍備（背叛）', '裁減軍備（合作）'],
    colStrategies: ['擴充軍備（背叛）', '裁減軍備（合作）'],
    matrix: [
      [
        { row: 2, col: 2 },
        { row: 4, col: 1 }
      ],
      [
        { row: 1, col: 4 },
        { row: 3, col: 3 }
      ]
    ],
    cellLabels: [
      [
        { row: '蘇聯：身處風險', col: '美國：身處風險' },
        { row: '蘇聯：安全且強大', col: '美國：危險且弱勢' }
      ],
      [
        { row: '蘇聯：危險且弱勢', col: '美國：安全且強大' },
        { row: '蘇聯：和平安全', col: '美國：和平安全' }
      ]
    ],
    societyVerdict: 'bad',
    societyTitle: '對社會整體而言：無法合作導致雙輸與巨大風險',
    societyDesc:
      '兩國的優勢策略都是「擴充軍備」，最後耗費龐大國防資源卻讓雙方都處於核戰陰影中；因此冷戰期間雙方不斷透過限武談判試圖打破僵局。'
  },
  {
    id: 'oil',
    label: '共有油田開採',
    storyTitle: '兩家石油公司共享地下油藏',
    storyText:
      '埃克森（Exxon）與德士古（Texaco）相鄰的土地下方有一座總值 $1,200 萬的共有油田，每鑽一口油井的成本是 $100 萬。如果雙方各只鑽 1 口井，平分油藏各賺 $500 萬；但如果某一方偷鑽第 2 口井，就能搶走三分之二的石油（賺 $600 萬），對方只剩 $300 萬。',
    rowPlayer: '德士古（Texaco）',
    colPlayer: '埃克森（Exxon）',
    rowStrategies: ['鑽 2 口井（背叛）', '鑽 1 口井（合作）'],
    colStrategies: ['鑽 2 口井（背叛）', '鑽 1 口井（合作）'],
    matrix: [
      [
        { row: 4, col: 4 },
        { row: 6, col: 3 }
      ],
      [
        { row: 3, col: 6 },
        { row: 5, col: 5 }
      ]
    ],
    cellLabels: [
      [
        { row: '德士古賺 $400 萬', col: '埃克森賺 $400 萬' },
        { row: '德士古賺 $600 萬', col: '埃克森賺 $300 萬' }
      ],
      [
        { row: '德士古賺 $300 萬', col: '埃克森賺 $600 萬' },
        { row: '德士古賺 $500 萬', col: '埃克森賺 $500 萬' }
      ]
    ],
    societyVerdict: 'bad',
    societyTitle: '對社會整體而言：多鑽的油井是純粹的資源浪費',
    societyDesc:
      '共有資源的悲劇本質上就是一場囚徒困境：雙方都鑽 2 口井（共 4 口井），開採出的石油總量並未增加，卻白白浪費了 $200 萬的重複鑽井成本。'
  }
]

const activeTab = ref<string>('prisoners')
const assumeColStrategy = ref<0 | 1 | null>(null)
const showSolution = ref(false)

const currentScenario = computed(
  () => scenarios.find((s) => s.id === activeTab.value) ?? scenarios[0]
)

const analysis = computed(() => analyzeGame2x2(currentScenario.value.matrix))

const tabItems = scenarios.map((s) => ({
  label: s.label,
  value: s.id
}))

const handleTabChange = () => {
  assumeColStrategy.value = null
  showSolution.value = false
  emit('complete')
}

const toggleAssume = (colIdx: 0 | 1) => {
  assumeColStrategy.value = assumeColStrategy.value === colIdx ? null : colIdx
  emit('complete')
}

const toggleSolution = () => {
  showSolution.value = !showSolution.value
  emit('complete')
}

const isNashCell = (r: number, c: number) =>
  analysis.value.nashEquilibria.some(([nr, nc]) => nr === r && nc === c)

const isHighlightedRowBest = (r: number, c: number) => {
  if (assumeColStrategy.value === null) return false
  return c === assumeColStrategy.value && analysis.value.rowBestResponseForCol[c] === r
}
</script>

<template>
  <section
    id="sec-prisoners-dilemma"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="error" variant="subtle">合作的經濟學 · 囚徒困境</UBadge>
          <UBadge color="neutral" variant="soft">2×2 報酬矩陣分析器</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          囚徒困境與優勢策略：為何合作如此困難？
        </h2>
      </div>
    </div>

    <UTabs
      v-model="activeTab"
      :items="tabItems"
      color="primary"
      @update:model-value="handleTabChange"
    />

    <!-- Scenario narrative box -->
    <div
      class="rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300"
    >
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        情境故事 · {{ currentScenario.storyTitle }}
      </div>
      {{ currentScenario.storyText }}
    </div>

    <!-- Step-by-step best response controls -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-xs font-semibold text-slate-600 dark:text-stone-400">
          推演 {{ currentScenario.rowPlayer }} 的最佳策略：
        </span>
        <UButton
          size="xs"
          :color="assumeColStrategy === 0 ? 'primary' : 'neutral'"
          :variant="assumeColStrategy === 0 ? 'solid' : 'outline'"
          @click="toggleAssume(0)"
        >
          假設對方選「{{ currentScenario.colStrategies[0] }}」
        </UButton>
        <UButton
          size="xs"
          :color="assumeColStrategy === 1 ? 'primary' : 'neutral'"
          :variant="assumeColStrategy === 1 ? 'solid' : 'outline'"
          @click="toggleAssume(1)"
        >
          假設對方選「{{ currentScenario.colStrategies[1] }}」
        </UButton>
      </div>

      <UButton
        size="xs"
        :color="showSolution ? 'success' : 'secondary'"
        :variant="showSolution ? 'solid' : 'soft'"
        :icon="showSolution ? 'i-lucide-eye-off' : 'i-lucide-sparkles'"
        @click="toggleSolution"
      >
        {{ showSolution ? '隱藏均衡解答' : '顯示優勢策略與納許均衡' }}
      </UButton>
    </div>

    <!-- 2x2 Payoff Matrix -->
    <div class="w-full overflow-x-auto">
      <table class="w-full border-collapse text-xs sm:text-sm">
        <thead>
          <tr>
            <th class="p-2 w-36 bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 text-left text-slate-500 dark:text-stone-400 font-medium">
              {{ currentScenario.rowPlayer }} ＼ {{ currentScenario.colPlayer }}
            </th>
            <th
              v-for="(colStrat, cIdx) in currentScenario.colStrategies"
              :key="colStrat"
              class="p-3 border border-stone-200 dark:border-stone-800 text-center font-bold transition-colors"
              :class="
                assumeColStrategy === cIdx
                  ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200'
                  : 'bg-indigo-50/60 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-300'
              "
            >
              <div>{{ colStrat }}</div>
              <UBadge
                v-if="showSolution && analysis.colDominantStrategy === cIdx"
                color="primary"
                variant="solid"
                size="xs"
                class="mt-1"
              >
                優勢策略
              </UBadge>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(rowStrat, rIdx) in currentScenario.rowStrategies" :key="rowStrat">
            <th class="p-3 border border-stone-200 dark:border-stone-800 bg-amber-50/70 dark:bg-amber-950/35 text-amber-900 dark:text-amber-200 font-bold text-left align-middle">
              <div>{{ rowStrat }}</div>
              <UBadge
                v-if="showSolution && analysis.rowDominantStrategy === rIdx"
                color="secondary"
                variant="solid"
                size="xs"
                class="mt-1"
              >
                優勢策略
              </UBadge>
            </th>

            <td
              v-for="(_, cIdx) in currentScenario.colStrategies"
              :key="`${rIdx}-${cIdx}`"
              class="p-3 sm:p-4 border border-stone-200 dark:border-stone-800 align-top transition-all"
              :class="[
                showSolution && isNashCell(rIdx, cIdx)
                  ? 'bg-rose-50 dark:bg-rose-950/35 ring-2 ring-inset ring-rose-500'
                  : showSolution && rIdx === 1 && cIdx === 1
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/35 ring-1 ring-inset ring-emerald-400'
                    : isHighlightedRowBest(rIdx, cIdx)
                      ? 'bg-amber-50 dark:bg-amber-950/35 ring-2 ring-inset ring-amber-400'
                      : assumeColStrategy !== null && assumeColStrategy !== cIdx
                        ? 'opacity-45 bg-stone-50/50 dark:bg-stone-800/50'
                        : 'bg-white dark:bg-stone-900'
              ]"
            >
              <div class="space-y-2">
                <div class="flex items-start justify-between gap-2">
                  <span class="rounded-md bg-indigo-50 dark:bg-indigo-950/40 px-2 py-1 text-indigo-800 dark:text-indigo-300 font-semibold text-xs">
                    {{ currentScenario.cellLabels[rIdx][cIdx].col }}
                  </span>
                </div>
                <div class="flex items-start justify-between gap-2">
                  <span class="rounded-md bg-amber-50 dark:bg-amber-950/35 px-2 py-1 text-amber-900 dark:text-amber-200 font-semibold text-xs">
                    {{ currentScenario.cellLabels[rIdx][cIdx].row }}
                  </span>
                </div>

                <div v-if="isHighlightedRowBest(rIdx, cIdx)" class="pt-1">
                  <UBadge color="secondary" variant="subtle" size="xs">
                    ← 此欄最佳反應
                  </UBadge>
                </div>

                <div v-if="showSolution" class="pt-1 flex flex-wrap gap-1">
                  <UBadge v-if="isNashCell(rIdx, cIdx)" color="error" variant="solid" size="xs">
                    納許均衡（各自私利結果）
                  </UBadge>
                  <UBadge v-if="rIdx === 1 && cIdx === 1" color="success" variant="subtle" size="xs">
                    合作最佳解（雙方皆更佳）
                  </UBadge>
                </div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Explanation & Social Welfare Verdict -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-1.5 text-xs sm:text-sm">
        <div class="font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
          <UIcon name="i-lucide-target" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          什麼是優勢策略（Dominant Strategy）？
        </div>
        <p class="text-slate-700 dark:text-stone-300 leading-relaxed">
          無論對方怎麼選，對自己都最有利的那個策略，就是<strong>優勢策略</strong>。
          在這四個情境中，兩位玩家的優勢策略都是「背叛」（招供、高產量、擴軍、鑽兩口井）。
          即使事前立下口頭約定，只要各自追求私利，最終仍會落入對雙方都較差的左上角納許均衡。
        </p>
      </div>

      <UAlert
        :color="currentScenario.societyVerdict === 'good' ? 'success' : 'error'"
        variant="soft"
        :icon="currentScenario.societyVerdict === 'good' ? 'i-lucide-thumbs-up' : 'i-lucide-alert-triangle'"
        :title="currentScenario.societyTitle"
        :description="currentScenario.societyDesc"
      />
    </div>

    <div
      v-if="currentScenario.realWorldNote"
      class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-3.5 text-xs sm:text-sm text-amber-950 dark:text-amber-100 leading-relaxed"
    >
      <strong class="text-amber-900 dark:text-amber-200">真實市場見證：</strong>{{ currentScenario.realWorldNote }}
    </div>
  </section>
</template>
