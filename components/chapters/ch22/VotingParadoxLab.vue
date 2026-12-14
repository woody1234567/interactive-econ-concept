<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  DEFAULT_CONDORCET_GROUPS,
  type VoterGroup,
  type VotingOption,
  analyzeCondorcet,
  computeBordaCount,
  simulateAgendaVoting
} from '~/utils/ch22Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const share1 = ref(DEFAULT_CONDORCET_GROUPS[0].share)
const share2 = ref(DEFAULT_CONDORCET_GROUPS[1].share)
const share3 = computed(() => Math.max(0, 100 - share1.value - share2.value))

// Keep sum <= 100 when adjusting sliders
watch(share1, (val) => {
  if (val + share2.value > 100) {
    share2.value = 100 - val
  }
  emit('complete')
})
watch(share2, (val) => {
  if (share1.value + val > 100) {
    share1.value = 100 - val
  }
  emit('complete')
})

const groups = computed<VoterGroup[]>(() => [
  { id: 'type1', label: '第一類選民（偏好河濱）', share: share1.value, ranking: ['A', 'B', 'C'] },
  { id: 'type2', label: '第二類選民（偏好市中心）', share: share2.value, ranking: ['B', 'C', 'A'] },
  { id: 'type3', label: '第三類選民（偏好山丘）', share: share3.value, ranking: ['C', 'A', 'B'] }
])

const condorcet = computed(() => analyzeCondorcet(groups.value))

// Agenda setting simulator
type AgendaKey = 'ab-c' | 'bc-a' | 'ac-b'
const selectedAgenda = ref<AgendaKey>('ab-c')

const agendaResult = computed(() => {
  if (selectedAgenda.value === 'ab-c') {
    return simulateAgendaVoting(groups.value, ['A', 'B'], 'C')
  }
  if (selectedAgenda.value === 'bc-a') {
    return simulateAgendaVoting(groups.value, ['B', 'C'], 'A')
  }
  return simulateAgendaVoting(groups.value, ['A', 'C'], 'B')
})

const selectAgenda = (key: AgendaKey) => {
  selectedAgenda.value = key
  emit('complete')
}

// Borda Count & IIA tester
const includeOptionC = ref(true)
const bordaFull = computed(() => computeBordaCount(groups.value, ['A', 'B', 'C']))
const bordaActive = computed(() =>
  computeBordaCount(groups.value, includeOptionC.value ? ['A', 'B', 'C'] : ['A', 'B'])
)
const bordaWithoutC = computed(() => computeBordaCount(groups.value, ['A', 'B']))

const iiaViolated = computed(() => {
  // Check if relative order of A and B flips when C is removed
  const fullA = bordaFull.value.scores.A
  const fullB = bordaFull.value.scores.B
  const noCA = bordaWithoutC.value.scores.A
  const noCB = bordaWithoutC.value.scores.B
  return (fullB > fullA && noCA > noCB) || (fullA > fullB && noCB > noCA)
})

const toggleOptionC = () => {
  includeOptionC.value = !includeOptionC.value
  emit('complete')
}

const resetDefaults = () => {
  share1.value = DEFAULT_CONDORCET_GROUPS[0].share
  share2.value = DEFAULT_CONDORCET_GROUPS[1].share
  selectedAgenda.value = 'ab-c'
  includeOptionC.value = true
}

const optionLabel: Record<VotingOption, string> = {
  A: 'A 河濱公園',
  B: 'B 市中心公園',
  C: 'C 山丘公園'
}
</script>

<template>
  <section
    id="sec-voting-paradox"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 lg:p-8 space-y-6"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">政治經濟學 · 社會選擇</UBadge>
          <UBadge color="error" variant="soft" size="sm">投票制度限制</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          3. 孔多塞投票悖論與阿羅不可能定理
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-stone-400 mt-0.5">
          The Condorcet Voting Paradox &amp; Arrow's Impossibility Theorem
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
      class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300"
    >
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 蓋在哪裡才算「多數民意」？
      </div>
      市場失靈時，我們常期待政府介入；但<strong>政治經濟學（Political Economy，又稱公共選擇理論）</strong>提醒我們：政府本身也是不完美的制度。假設小鎮要興建一座新公園，有 <strong>A（河濱）、B（市中心）、C（山丘）</strong>三個候選地點，鎮民剛好分成三派。如果鎮長用「兩兩多數決」投票，會發生什麼令人震驚的現象？
    </div>

    <!-- Voter Distribution Table & Sliders -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
          <div class="text-sm font-semibold text-slate-800 dark:text-stone-200">調整三大選民陣營的人數比例</div>

          <div class="space-y-3">
            <div class="space-y-1">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span class="font-medium text-slate-700 dark:text-stone-300">第一類（偏好：A &gt; B &gt; C）</span>
                <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ share1 }}%</span>
              </div>
              <USlider v-model="share1" :min="5" :max="70" :step="5" color="primary" />
            </div>

            <div class="space-y-1">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span class="font-medium text-slate-700 dark:text-stone-300">第二類（偏好：B &gt; C &gt; A）</span>
                <span class="font-mono font-bold text-amber-700 dark:text-amber-300">{{ share2 }}%</span>
              </div>
              <USlider v-model="share2" :min="5" :max="70" :step="5" color="secondary" />
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 text-xs pt-1 border-t border-stone-200 dark:border-stone-800">
              <span class="font-medium text-slate-700 dark:text-stone-300">第三類（偏好：C &gt; A &gt; B）</span>
              <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">{{ share3 }}%（自動補滿 100%）</span>
            </div>
          </div>

          <div class="w-full overflow-x-auto">
            <table class="w-full text-xs text-center border-collapse">
              <thead>
                <tr class="border-b border-stone-200 dark:border-stone-800 text-slate-500 dark:text-stone-400">
                  <th class="py-1.5 text-left">偏好順位</th>
                  <th class="py-1.5">第一類 ({{ share1 }}%)</th>
                  <th class="py-1.5">第二類 ({{ share2 }}%)</th>
                  <th class="py-1.5">第三類 ({{ share3 }}%)</th>
                </tr>
              </thead>
              <tbody>
                <tr class="border-b border-stone-100 dark:border-stone-800/80">
                  <td class="py-1.5 text-left font-medium text-slate-700 dark:text-stone-300">第一選擇</td>
                  <td class="py-1.5 font-bold text-indigo-700 dark:text-indigo-300">A</td>
                  <td class="py-1.5 font-bold text-amber-700 dark:text-amber-300">B</td>
                  <td class="py-1.5 font-bold text-emerald-700 dark:text-emerald-300">C</td>
                </tr>
                <tr class="border-b border-stone-100 dark:border-stone-800/80">
                  <td class="py-1.5 text-left font-medium text-slate-700 dark:text-stone-300">第二選擇</td>
                  <td class="py-1.5 text-slate-700 dark:text-stone-300">B</td>
                  <td class="py-1.5 text-slate-700 dark:text-stone-300">C</td>
                  <td class="py-1.5 text-slate-700 dark:text-stone-300">A</td>
                </tr>
                <tr>
                  <td class="py-1.5 text-left font-medium text-slate-700 dark:text-stone-300">第三選擇</td>
                  <td class="py-1.5 text-slate-500 dark:text-stone-400">C</td>
                  <td class="py-1.5 text-slate-500 dark:text-stone-400">A</td>
                  <td class="py-1.5 text-slate-500 dark:text-stone-400">B</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Condorcet Triangle SVG + Agenda Manipulation -->
      <div class="lg:col-span-7 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">
              兩兩對決結果（Pairwise Majority Voting）
            </span>
            <UBadge :color="condorcet.hasCycle ? 'error' : 'success'" variant="subtle" size="sm">
              {{
                condorcet.hasCycle
                  ? '出現孔多塞循環（違反遞移性）'
                  : condorcet.condorcetWinner
                    ? `一致勝者：選項 ${condorcet.condorcetWinner}`
                    : '平手狀態'
              }}
            </UBadge>
          </div>

          <svg
            viewBox="0 0 420 205"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="孔多塞投票悖論三選項循環勝負圖"
          >
            <!-- Edges -->
            <!-- A <-> B (Top to Bottom-Left) -->
            <line x1="210" y1="42" x2="96" y2="162" stroke="#6366f1" stroke-width="2.5" />
            <!-- B <-> C (Bottom-Left to Bottom-Right) -->
            <line x1="96" y1="162" x2="324" y2="162" stroke="#f59e0b" stroke-width="2.5" />
            <!-- C <-> A (Bottom-Right to Top) -->
            <line x1="324" y1="162" x2="210" y2="42" stroke="#10b981" stroke-width="2.5" />

            <!-- Edge Labels -->
            <rect x="64" y="84" width="102" height="26" rx="6" fill="var(--econ-svg-surface)" stroke="#c7d2fe" />
            <text x="115" y="101" text-anchor="middle" class="fill-indigo-800 dark:fill-indigo-300 text-[11px] font-bold">
              {{ condorcet.ab.winner === 'A' ? 'A 勝 B' : condorcet.ab.winner === 'B' ? 'B 勝 A' : 'A B 平手' }}
              ({{ condorcet.ab.votes1 }}:{{ condorcet.ab.votes2 }})
            </text>

            <rect x="159" y="168" width="102" height="26" rx="6" fill="var(--econ-svg-surface)" stroke="#fde68a" />
            <text x="210" y="185" text-anchor="middle" class="fill-amber-800 dark:fill-amber-300 text-[11px] font-bold">
              {{ condorcet.bc.winner === 'B' ? 'B 勝 C' : condorcet.bc.winner === 'C' ? 'C 勝 B' : 'B C 平手' }}
              ({{ condorcet.bc.votes1 }}:{{ condorcet.bc.votes2 }})
            </text>

            <rect x="254" y="84" width="102" height="26" rx="6" fill="var(--econ-svg-surface)" stroke="#a7f3d0" />
            <text x="305" y="101" text-anchor="middle" class="fill-emerald-800 dark:fill-emerald-300 text-[11px] font-bold">
              {{ condorcet.ca.winner === 'C' ? 'C 勝 A' : condorcet.ca.winner === 'A' ? 'A 勝 C' : 'C A 平手' }}
              ({{ condorcet.ca.votes1 }}:{{ condorcet.ca.votes2 }})
            </text>

            <!-- Nodes -->
            <circle cx="210" cy="36" r="24" fill="var(--econ-svg-area-indigo)" stroke="#4f46e5" stroke-width="2.5" />
            <text x="210" y="41" text-anchor="middle" class="fill-indigo-900 dark:fill-indigo-200 text-[14px] font-bold">A</text>

            <circle cx="96" cy="162" r="24" fill="var(--econ-svg-area-amber)" stroke="#d97706" stroke-width="2.5" />
            <text x="96" y="167" text-anchor="middle" class="fill-amber-900 dark:fill-amber-200 text-[14px] font-bold">B</text>

            <circle cx="324" cy="162" r="24" fill="var(--econ-svg-area-emerald)" stroke="#059669" stroke-width="2.5" />
            <text x="324" y="167" text-anchor="middle" class="fill-emerald-900 dark:fill-emerald-200 text-[14px] font-bold">C</text>

            <!-- Center badge -->
            <text x="210" y="124" text-anchor="middle" class="fill-rose-700 dark:fill-rose-300 text-[12px] font-bold">
              {{ condorcet.hasCycle ? 'A ≻ B ≻ C ≻ A' : '無循環' }}
            </text>
          </svg>
        </div>

        <!-- Agenda Setter Panel -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3">
          <div class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">
            議程操縱實驗：試著改變投票順序，看誰能當最終贏家！
          </div>
          <div class="flex flex-wrap gap-2">
            <UButton
              size="xs"
              :color="selectedAgenda === 'ab-c' ? 'primary' : 'neutral'"
              :variant="selectedAgenda === 'ab-c' ? 'solid' : 'soft'"
              @click="selectAgenda('ab-c')"
            >
              議程 1：先比 A vs B，勝者戰 C
            </UButton>
            <UButton
              size="xs"
              :color="selectedAgenda === 'bc-a' ? 'primary' : 'neutral'"
              :variant="selectedAgenda === 'bc-a' ? 'solid' : 'soft'"
              @click="selectAgenda('bc-a')"
            >
              議程 2：先比 B vs C，勝者戰 A
            </UButton>
            <UButton
              size="xs"
              :color="selectedAgenda === 'ac-b' ? 'primary' : 'neutral'"
              :variant="selectedAgenda === 'ac-b' ? 'solid' : 'soft'"
              @click="selectAgenda('ac-b')"
            >
              議程 3：先比 A vs C，勝者戰 B
            </UButton>
          </div>

          <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 p-3 text-xs sm:text-sm text-slate-700 dark:text-stone-300 flex flex-wrap items-center justify-between gap-2">
            <div>
              第一輪（{{ agendaResult.round1Pair[0] }} vs {{ agendaResult.round1Pair[1] }}）：
              <strong>{{ agendaResult.round1Winner }} 勝出</strong>
              → 第二輪（{{ agendaResult.round1Winner }} vs {{ agendaResult.round2Challenger }}）
            </div>
            <UBadge color="success" variant="solid" size="sm">
              最終勝出：{{
                agendaResult.finalWinner === 'tie'
                  ? '平手'
                  : optionLabel[agendaResult.finalWinner]
              }}
            </UBadge>
          </div>
          <p class="text-xs text-slate-500 dark:text-stone-400">
            <strong>核心啟示：</strong>在預設比例（35% / 45% / 20%）下，<strong>只要掌握「決定投票順序（議程設定）」的權力，就能操縱出 A、B、C 任意一個贏家！</strong>單靠多數決本身，無法保證社會偏好具備遞移性（Transitivity）。
          </p>
        </div>
      </div>
    </div>

    <!-- Part B: Borda Count & Arrow's Impossibility Theorem -->
    <div class="pt-4 border-t border-stone-200 dark:border-stone-800 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 class="text-base sm:text-lg font-bold text-slate-900 dark:text-stone-100">
            換成積分制（波達計數法）就完美了嗎？——阿羅不可能定理
          </h3>
          <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 mt-0.5">
            改用<strong>波達計數法（Borda Count）</strong>：最後一名得 1 分、倒數第二得 2 分、第一名得 3 分，總分最高者勝出。
          </p>
        </div>
        <UButton
          :color="includeOptionC ? 'error' : 'success'"
          variant="soft"
          size="sm"
          :icon="includeOptionC ? 'i-lucide-trash-2' : 'i-lucide-undo-2'"
          @click="toggleOptionC"
        >
          {{ includeOptionC ? '突然取消選項 C（測驗 IIA）' : '恢復選項 C（三選一）' }}
        </UButton>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div
          v-for="item in bordaActive.ranking"
          :key="item.option"
          class="rounded-xl border p-3.5 transition-colors"
          :class="
            item.option === bordaActive.winner
              ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/35'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40'
          "
        >
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ optionLabel[item.option] }}</span>
            <UBadge v-if="item.option === bordaActive.winner" color="success" variant="solid" size="xs">
              波達冠軍
            </UBadge>
          </div>
          <div class="text-2xl font-bold font-mono text-indigo-700 dark:text-indigo-300 mt-1">
            {{ item.score }} <span class="text-xs font-normal text-slate-500 dark:text-stone-400">分</span>
          </div>
        </div>
      </div>

      <UAlert
        :color="iiaViolated && !includeOptionC ? 'error' : 'warning'"
        variant="soft"
        icon="i-lucide-alert-circle"
        :title="
          !includeOptionC && iiaViolated
            ? '排名大逆轉！移除落後的選項 C 後，冠軍竟然從 B 變成 A！'
            : '試著點擊右上角「突然取消選項 C」，見證波達計數法的致命漏洞！'
        "
        description="經濟學家肯尼斯・阿羅（Kenneth Arrow）以數學嚴格證明了「阿羅不可能定理（Arrow's Impossibility Theorem）」：沒有任何投票制度能同時滿足四大合理條件——① 一致同意（Unanimity）、② 遞移性（Transitivity）、③ 無關選項獨立性（IIA：A 與 B 的排名不應受第三選項 C 是否存在影響）、④ 無獨裁者（No Dictators）。這不代表要放棄民主，而是提醒我們任何集體決策機制都必然有其缺陷。"
      />
    </div>
  </section>
</template>
