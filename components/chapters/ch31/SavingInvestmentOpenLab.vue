<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  computeOpenEconomyIdentity,
  SAVING_INVESTMENT_HISTORY,
  TRADE_DEFICIT_EPISODES
} from '~/utils/ch31Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref<string>('identity-lab')
const tabs = [
  { label: 'S = I + NCO 互動天平', value: 'identity-lab', icon: 'i-lucide-sliders-horizontal' },
  { label: '貿易逆差三大歷史診斷', value: 'deficit-cases', icon: 'i-lucide-activity' }
]

const nationalSaving = ref<number>(14)
const domesticInvestment = ref<number>(17)
const selectedEpisodeId = ref<string>(TRADE_DEFICIT_EPISODES[0]!.id)

const identity = computed(() =>
  computeOpenEconomyIdentity(nationalSaving.value, domesticInvestment.value)
)

const activeEpisode = computed(
  () => TRADE_DEFICIT_EPISODES.find(e => e.id === selectedEpisodeId.value) ?? TRADE_DEFICIT_EPISODES[0]!
)

function applyPreset(s: number, i: number) {
  nationalSaving.value = s
  domesticInvestment.value = i
  emit('complete')
}

function resetDefaults() {
  nationalSaving.value = 14
  domesticInvestment.value = 17
  selectedEpisodeId.value = TRADE_DEFICIT_EPISODES[0]!.id
}

// Dual-panel SVG chart helpers (1960 - 2012)
const w = 460
const hTop = 155
const hBot = 135
const padL = 42
const padR = 16
const padT = 16
const padB = 26

function xYear(year: number): number {
  return padL + ((year - 1960) / (2012 - 1960)) * (w - padL - padR)
}

function yTop(pct: number): number {
  return hTop - padB - ((pct - 8) / (20 - 8)) * (hTop - padT - padB)
}

function yBot(pct: number): number {
  return hBot - padB - ((pct - (-6)) / (2 - (-6))) * (hBot - padT - padB)
}

const savingLine = computed(() =>
  SAVING_INVESTMENT_HISTORY.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xYear(p.year).toFixed(1)} ${yTop(p.savingPctGdp).toFixed(1)}`).join(' ')
)
const investmentLine = computed(() =>
  SAVING_INVESTMENT_HISTORY.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xYear(p.year).toFixed(1)} ${yTop(p.investmentPctGdp).toFixed(1)}`).join(' ')
)
const ncoLine = computed(() =>
  SAVING_INVESTMENT_HISTORY.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xYear(p.year).toFixed(1)} ${yBot(p.ncoPctGdp).toFixed(1)}`).join(' ')
)
</script>

<template>
  <section
    id="sec-saving-investment"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">總體連結 · 儲蓄與投資</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Saving, Investment &amp; Trade Deficits</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          儲蓄、投資與貿易逆差診斷室（S = I + NCO）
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

    <div class="mt-3 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 加西亞家庭的退休儲蓄去向，與「世界最大債務國」之謎
      </div>
      假設加西亞一家把退休儲蓄存進共同基金，基金一部分買了國內車廠的股票（支應<strong>國內投資 I</strong>），另一部分買了海外車廠的股票（形成<strong>淨資本流出 NCO</strong>）。在開放經濟體裡，國民儲蓄不必等於國內投資，而是 <strong>S = I + NCO</strong>。如果一國長期出現龐大貿易逆差，真的是經濟危機嗎？這取決於逆差是「儲蓄掉太多」還是「投資太旺盛」造成的！
    </div>

    <div class="mt-5">
      <UTabs
        v-model="activeTab"
        :items="tabs"
        color="primary"
        variant="pill"
        @update:model-value="emit('complete')"
      />
    </div>

    <!-- Tab 1: S = I + NCO Sandbox -->
    <div v-if="activeTab === 'identity-lab'" class="mt-5 space-y-5">
      <div class="flex flex-wrap gap-2">
        <UButton size="xs" color="error" variant="soft" @click="applyPreset(13, 17)">
          貿易逆差範例（S = 13%, I = 17%）
        </UButton>
        <UButton size="xs" color="neutral" variant="soft" @click="applyPreset(15, 15)">
          貿易平衡範例（S = 15%, I = 15%）
        </UButton>
        <UButton size="xs" color="success" variant="soft" @click="applyPreset(19, 15)">
          貿易順差範例（S = 19%, I = 15%）
        </UButton>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <div class="lg:col-span-5 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-sm mb-1.5">
                <span class="font-semibold text-indigo-700 dark:text-indigo-300">國民儲蓄 S（佔 GDP %）</span>
                <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ nationalSaving }}%</span>
              </div>
              <USlider
                v-model="nationalSaving"
                :min="8"
                :max="24"
                :step="0.5"
                color="primary"
                @update:model-value="emit('complete')"
              />
            </div>

            <div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-sm mb-1.5">
                <span class="font-semibold text-amber-700 dark:text-amber-300">國內投資 I（佔 GDP %）</span>
                <span class="font-mono font-bold text-amber-700 dark:text-amber-300">{{ domesticInvestment }}%</span>
              </div>
              <USlider
                v-model="domesticInvestment"
                :min="8"
                :max="24"
                :step="0.5"
                color="warning"
                @update:model-value="emit('complete')"
              />
            </div>

            <div class="pt-2 border-t border-stone-200 dark:border-stone-800 space-y-1.5 text-xs text-stone-600 dark:text-stone-400">
              <div class="font-mono">Y = C + I + G + NX</div>
              <div class="font-mono">⇒ S = Y − C − G = I + NX = I + NCO</div>
              <div class="font-mono font-bold text-stone-900 dark:text-stone-100">
                ⇒ NCO = NX = S − I = {{ identity.nco >= 0 ? '+' : '' }}{{ identity.nco }}% of GDP
              </div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-7 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span class="text-xs font-bold text-stone-700 dark:text-stone-300">開放經濟體資金流向視覺化</span>
              <UBadge
                :color="identity.status === 'surplus' ? 'success' : identity.status === 'deficit' ? 'error' : 'neutral'"
                variant="soft"
                size="sm"
              >
                {{ identity.statusLabelZh }}
              </UBadge>
            </div>

            <svg viewBox="0 0 420 140" class="w-full h-auto max-w-full select-none">
              <!-- S bar -->
              <text x="10" y="34" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">國民儲蓄 S</text>
              <rect x="92" y="20" :width="(nationalSaving / 24) * 260" height="22" rx="5" fill="#6366f1" />
              <text :x="98 + (nationalSaving / 24) * 260" y="35" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">
                {{ nationalSaving }}%
              </text>

              <!-- I bar -->
              <text x="10" y="74" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">國內投資 I</text>
              <rect x="92" y="60" :width="(domesticInvestment / 24) * 260" height="22" rx="5" fill="#f59e0b" />
              <text :x="98 + (domesticInvestment / 24) * 260" y="75" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">
                {{ domesticInvestment }}%
              </text>

              <!-- NCO = S - I bar -->
              <text x="10" y="114" font-size="11" font-weight="700" fill="var(--econ-svg-text)">NCO (= NX)</text>
              <rect
                x="92"
                y="100"
                :width="Math.max(6, (Math.abs(identity.nco) / 24) * 260)"
                height="22"
                rx="5"
                :fill="identity.nco > 0 ? '#10b981' : identity.nco < 0 ? '#f43f5e' : '#a8a29e'"
              />
              <text
                :x="98 + Math.max(6, (Math.abs(identity.nco) / 24) * 260)"
                y="115"
                font-size="11"
                font-weight="700"
                :fill="identity.nco > 0 ? '#065f46' : identity.nco < 0 ? '#9f1239' : '#57534e'"
              >
                {{ identity.nco >= 0 ? '+' : '' }}{{ identity.nco }}%
                {{ identity.nco > 0 ? '（過剩儲蓄流向海外）' : identity.nco < 0 ? '（仰賴外資流入融通）' : '（完全自給自足）' }}
              </text>
            </svg>
          </div>

          <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
            <table class="w-full text-left text-xs">
              <thead class="bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                <tr>
                  <th class="px-3 py-2 font-semibold">指標</th>
                  <th class="px-3 py-2 font-semibold" :class="identity.status === 'deficit' ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200' : ''">
                    貿易逆差
                  </th>
                  <th class="px-3 py-2 font-semibold" :class="identity.status === 'balanced' ? 'bg-stone-200 dark:bg-stone-700 text-stone-900 dark:text-stone-100' : ''">
                    貿易平衡
                  </th>
                  <th class="px-3 py-2 font-semibold" :class="identity.status === 'surplus' ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200' : ''">
                    貿易順差
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-200 dark:divide-stone-800 font-mono">
                <tr>
                  <td class="px-3 py-2 font-sans text-stone-600 dark:text-stone-400">進出口比較</td>
                  <td class="px-3 py-2" :class="identity.status === 'deficit' ? 'bg-rose-50 dark:bg-rose-950/35 font-bold text-rose-800 dark:text-rose-300' : ''">EX &lt; IM</td>
                  <td class="px-3 py-2" :class="identity.status === 'balanced' ? 'bg-stone-100 dark:bg-stone-800 font-bold' : ''">EX = IM</td>
                  <td class="px-3 py-2" :class="identity.status === 'surplus' ? 'bg-emerald-50 dark:bg-emerald-950/35 font-bold text-emerald-800 dark:text-emerald-300' : ''">EX &gt; IM</td>
                </tr>
                <tr>
                  <td class="px-3 py-2 font-sans text-stone-600 dark:text-stone-400">淨出口 NX</td>
                  <td class="px-3 py-2" :class="identity.status === 'deficit' ? 'bg-rose-50 dark:bg-rose-950/35 font-bold text-rose-800 dark:text-rose-300' : ''">NX &lt; 0</td>
                  <td class="px-3 py-2" :class="identity.status === 'balanced' ? 'bg-stone-100 dark:bg-stone-800 font-bold' : ''">NX = 0</td>
                  <td class="px-3 py-2" :class="identity.status === 'surplus' ? 'bg-emerald-50 dark:bg-emerald-950/35 font-bold text-emerald-800 dark:text-emerald-300' : ''">NX &gt; 0</td>
                </tr>
                <tr>
                  <td class="px-3 py-2 font-sans text-stone-600 dark:text-stone-400">所得 vs. 國內支出</td>
                  <td class="px-3 py-2" :class="identity.status === 'deficit' ? 'bg-rose-50 dark:bg-rose-950/35 font-bold text-rose-800 dark:text-rose-300' : ''">Y &lt; C+I+G</td>
                  <td class="px-3 py-2" :class="identity.status === 'balanced' ? 'bg-stone-100 dark:bg-stone-800 font-bold' : ''">Y = C+I+G</td>
                  <td class="px-3 py-2" :class="identity.status === 'surplus' ? 'bg-emerald-50 dark:bg-emerald-950/35 font-bold text-emerald-800 dark:text-emerald-300' : ''">Y &gt; C+I+G</td>
                </tr>
                <tr>
                  <td class="px-3 py-2 font-sans text-stone-600 dark:text-stone-400">儲蓄 vs. 投資</td>
                  <td class="px-3 py-2" :class="identity.status === 'deficit' ? 'bg-rose-50 dark:bg-rose-950/35 font-bold text-rose-800 dark:text-rose-300' : ''">S &lt; I</td>
                  <td class="px-3 py-2" :class="identity.status === 'balanced' ? 'bg-stone-100 dark:bg-stone-800 font-bold' : ''">S = I</td>
                  <td class="px-3 py-2" :class="identity.status === 'surplus' ? 'bg-emerald-50 dark:bg-emerald-950/35 font-bold text-emerald-800 dark:text-emerald-300' : ''">S &gt; I</td>
                </tr>
                <tr>
                  <td class="px-3 py-2 font-sans text-stone-600 dark:text-stone-400">淨資本流出 NCO</td>
                  <td class="px-3 py-2" :class="identity.status === 'deficit' ? 'bg-rose-50 dark:bg-rose-950/35 font-bold text-rose-800 dark:text-rose-300' : ''">NCO &lt; 0</td>
                  <td class="px-3 py-2" :class="identity.status === 'balanced' ? 'bg-stone-100 dark:bg-stone-800 font-bold' : ''">NCO = 0</td>
                  <td class="px-3 py-2" :class="identity.status === 'surplus' ? 'bg-emerald-50 dark:bg-emerald-950/35 font-bold text-emerald-800 dark:text-emerald-300' : ''">NCO &gt; 0</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 2: Historical Trade Deficit Diagnosis -->
    <div v-else class="mt-5 space-y-4">
      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="ep in TRADE_DEFICIT_EPISODES"
          :key="ep.id"
          size="xs"
          :color="selectedEpisodeId === ep.id ? ep.tone : 'neutral'"
          :variant="selectedEpisodeId === ep.id ? 'solid' : 'soft'"
          @click="selectedEpisodeId = ep.id; emit('complete')"
        >
          {{ ep.period }} · {{ ep.title }}
        </UButton>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <div class="lg:col-span-7 space-y-3 min-w-0">
          <!-- Top Panel: Saving & Investment -->
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
              <span class="font-bold text-stone-700 dark:text-stone-300">上方：國民儲蓄與國內投資（佔 GDP %）</span>
              <div class="flex items-center gap-3">
                <span class="text-indigo-700 dark:text-indigo-300 font-semibold">— 儲蓄 S</span>
                <span class="text-amber-700 dark:text-amber-300 font-semibold">— 投資 I</span>
              </div>
            </div>
            <svg :viewBox="`0 0 ${w} ${hTop}`" class="w-full h-auto max-w-full select-none">
              <rect
                :x="xYear(activeEpisode.startYear)"
                :y="padT"
                :width="xYear(activeEpisode.endYear) - xYear(activeEpisode.startYear)"
                :height="hTop - padT - padB"
                fill="var(--econ-svg-area-amber)"
                opacity="0.65"
              />
              <g v-for="t in [8, 12, 16, 20]" :key="t">
                <line :x1="padL" :x2="w - padR" :y1="yTop(t)" :y2="yTop(t)" stroke="var(--econ-svg-grid)" stroke-dasharray="3 3" />
                <text :x="padL - 6" :y="yTop(t) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">{{ t }}%</text>
              </g>
              <g v-for="yr in [1960, 1970, 1980, 1990, 2000, 2010]" :key="yr">
                <text :x="xYear(yr)" :y="hTop - 6" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)">{{ yr }}</text>
              </g>
              <path :d="investmentLine" fill="none" stroke="#f59e0b" stroke-width="2.4" />
              <path :d="savingLine" fill="none" stroke="#4f46e5" stroke-width="2.4" />
            </svg>
          </div>

          <!-- Bottom Panel: NCO = S - I -->
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3">
            <div class="text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
              下方：淨資本流出 NCO = S − I（佔 GDP %）
            </div>
            <svg :viewBox="`0 0 ${w} ${hBot}`" class="w-full h-auto max-w-full select-none">
              <rect
                :x="xYear(activeEpisode.startYear)"
                :y="padT"
                :width="xYear(activeEpisode.endYear) - xYear(activeEpisode.startYear)"
                :height="hBot - padT - padB"
                fill="var(--econ-svg-area-amber)"
                opacity="0.65"
              />
              <g v-for="t in [-6, -4, -2, 0, 2]" :key="t">
                <line
                  :x1="padL"
                  :x2="w - padR"
                  :y1="yBot(t)"
                  :y2="yBot(t)"
                  :stroke="t === 0 ? '#78716c' : '#e7e5e4'"
                  :stroke-dasharray="t === 0 ? '' : '3 3'"
                />
                <text :x="padL - 6" :y="yBot(t) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">{{ t }}%</text>
              </g>
              <g v-for="yr in [1960, 1970, 1980, 1990, 2000, 2010]" :key="yr">
                <text :x="xYear(yr)" :y="hBot - 6" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)">{{ yr }}</text>
              </g>
              <path :d="ncoLine" fill="none" stroke="#e11d48" stroke-width="2.4" />
            </svg>
          </div>
        </div>

        <div class="lg:col-span-5 space-y-3 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
            <div class="flex flex-wrap items-center gap-2">
              <UBadge :color="activeEpisode.tone" variant="soft" size="sm">{{ activeEpisode.period }}</UBadge>
              <span class="text-xs font-bold text-stone-600 dark:text-stone-400">{{ activeEpisode.driver }}</span>
            </div>
            <h3 class="text-base font-bold text-stone-900 dark:text-stone-100">{{ activeEpisode.title }}</h3>
            <p class="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
              {{ activeEpisode.summary }}
            </p>
            <UAlert
              :color="activeEpisode.tone"
              variant="subtle"
              icon="i-lucide-stethoscope"
              title="經濟學家診斷"
              :description="activeEpisode.assessment"
            />
          </div>

          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
            <strong>核心啟示：</strong>就像個人舉債可能是為了揮霍消費，也可能是為了投資學歷或創業一樣，<strong>貿易逆差本身不是問題，但它有時是潛在問題（例如儲蓄過低）的症狀。</strong>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
