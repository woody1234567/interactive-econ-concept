<script setup lang="ts">
import { computed, ref } from 'vue'
import { computeWorkLeisureTradeoff, formatCh18Currency } from '~/utils/ch18Economy'

const emit = defineEmits<{ (e: 'complete'): void }>()

const hourlyWage = ref(15)
const workHours = ref(8)
const activeShifter = ref<'tastes' | 'alternative' | 'immigration'>('tastes')

const tradeoff = computed(() => computeWorkLeisureTradeoff(hourlyWage.value, workHours.value, 16))

const occupationPresets = [
  { label: '打工時薪（$15）', wage: 15, hours: 8 },
  { label: '加薪之後（$20）', wage: 20, hours: 9 },
  { label: '清潔人員（$18）', wage: 18, hours: 8 },
  { label: '腦外科醫師（$250）', wage: 250, hours: 11 }
]

const shifterCards = {
  tastes: {
    title: '偏好與社會規範轉變（Changes in Tastes）',
    direction: 'right' as const,
    badge: '勞動供給右移（S₁ → S₂）',
    story: '1950 年代美國僅約 34% 的女性投入有薪職場，多數人選擇在家照顧家庭；到了 2012 年，女性勞動參與率已升至 58%。家庭規模縮小與職涯觀念改變，使相同工資下願意工作的人數大幅增加。',
    impact: '在任意工資水準下，市場勞動供給量增加，供給曲線向右移動。'
  },
  alternative: {
    title: '其他市場的替代機會（Changes in Alternative Opportunities）',
    direction: 'left' as const,
    badge: '勞動供給左移（S₁ → S₂）',
    story: '假設隔壁梨子園突然把採梨工的薪水大幅調高，原本在蘋果園工作的採果工會發現「轉去採梨子更划算」，紛紛跳槽離開蘋果產業。',
    impact: '蘋果採果市場在同樣工資下願意留下來的人變少，勞動供給曲線向左移動。'
  },
  immigration: {
    title: '人口遷移與移民（Immigration）',
    direction: 'right' as const,
    badge: '移入國右移 · 移出國左移',
    story: '當大量勞動人口從其他地區或國家移入本地尋找工作，移入國的勞動供給曲線會向右移動；相對地，原本母國的勞動供給曲線則會向左移動。',
    impact: '移民政策之所以引發熱烈討論，核心正是它對勞動供給與均衡工資的影響。'
  }
}

const currentShifter = computed(() => shifterCards[activeShifter.value])

function applyOccupation(w: number, h: number) {
  hourlyWage.value = w
  workHours.value = h
  emit('complete')
}

function selectShifter(key: 'tastes' | 'alternative' | 'immigration') {
  activeShifter.value = key
  emit('complete')
}

function resetLab() {
  hourlyWage.value = 15
  workHours.value = 8
  activeShifter.value = 'tastes'
}
</script>

<template>
  <section id="sec-labor-supply" class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="warning" variant="subtle" size="sm">互動實驗 · 勞動供給</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">工作與休閒權衡</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          勞動供給：休閒的機會成本與三大移線因素
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto shrink-0"
        @click="resetLab"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 休假一小時到底有多貴？
      </div>
      人生中最日常卻也最關鍵的取捨，就是「工作」與「休閒」的權衡。扣除每天 8 小時睡眠，你剩下 16 小時可自由支配：多上一小時班，就少一小時追劇、聚餐或培養興趣。反過來說，<strong>享受一小時休閒的機會成本，正是你放棄的一小時工資</strong>。這也解釋了為什麼時薪極高的腦外科醫師，往往比一般職業更捨不得休長假、工時特別長。
    </div>

    <!-- Opportunity Cost Calculator -->
    <div class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div class="lg:col-span-7 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 min-w-0">
        <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200 mb-2">休閒機會成本計算器（每日 16 小時可支配時間）</h3>
        <div class="flex flex-wrap gap-2 mb-4">
          <UButton
            v-for="occ in occupationPresets"
            :key="occ.label"
            size="xs"
            :color="hourlyWage === occ.wage ? 'primary' : 'neutral'"
            :variant="hourlyWage === occ.wage ? 'solid' : 'soft'"
            @click="applyOccupation(occ.wage, occ.hours)"
          >
            {{ occ.label }}
          </UButton>
        </div>

        <div class="space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">每小時工資（W）</span>
              <UBadge color="primary" variant="subtle" size="sm">{{ formatCh18Currency(hourlyWage) }} / 小時</UBadge>
            </div>
            <USlider
              :model-value="hourlyWage"
              :min="10"
              :max="250"
              :step="5"
              color="primary"
              @update:model-value="(v) => { if (typeof v === 'number') { hourlyWage = v; emit('complete') } }"
            />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">每日工作時數 vs. 休閒時數</span>
              <UBadge color="warning" variant="subtle" size="sm">
                工作 {{ tradeoff.workHoursPerDay }} hr · 休閒 {{ tradeoff.leisureHoursPerDay }} hr
              </UBadge>
            </div>
            <USlider
              :model-value="workHours"
              :min="2"
              :max="14"
              :step="1"
              color="warning"
              @update:model-value="(v) => { if (typeof v === 'number') { workHours = v; emit('complete') } }"
            />
          </div>
        </div>

        <!-- Visual 16-hour allocation bar -->
        <div class="mt-4">
          <div class="flex h-7 w-full overflow-hidden rounded-lg border border-stone-200 dark:border-stone-800 text-xs font-bold">
            <div
              class="bg-indigo-500 text-white flex items-center justify-center transition-all"
              :style="{ width: `${(tradeoff.workHoursPerDay / 16) * 100}%` }"
            >
              工作 {{ tradeoff.workHoursPerDay }}h
            </div>
            <div
              class="bg-amber-300 text-amber-950 dark:text-amber-100 flex items-center justify-center transition-all"
              :style="{ width: `${(tradeoff.leisureHoursPerDay / 16) * 100}%` }"
            >
              休閒 {{ tradeoff.leisureHoursPerDay }}h
            </div>
          </div>
        </div>

        <div class="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-xs text-slate-500 dark:text-stone-400">1 小時休閒代價</div>
            <div class="text-base font-extrabold text-rose-600 dark:text-rose-400">{{ formatCh18Currency(tradeoff.hourlyOpportunityCost) }}</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-xs text-slate-500 dark:text-stone-400">今日休閒總機會成本</div>
            <div class="text-base font-extrabold text-amber-700 dark:text-amber-300">{{ formatCh18Currency(tradeoff.dailyLeisureCost) }}</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5 col-span-2 sm:col-span-1">
            <div class="text-xs text-slate-500 dark:text-stone-400">每週工作收入（5日）</div>
            <div class="text-base font-extrabold text-emerald-700 dark:text-emerald-300">{{ formatCh18Currency(tradeoff.weeklyEarnings) }}</div>
          </div>
        </div>
      </div>

      <!-- Upward vs Backward-bending explanation -->
      <div class="lg:col-span-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 min-w-0 flex flex-col justify-between">
        <div>
          <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200 mb-2">工資變高一定會多工作嗎？</h3>
          <svg viewBox="0 0 280 185" class="w-full h-auto max-w-[260px] mx-auto lg:max-w-none select-none" role="img" aria-label="正斜率與後彎勞動供給曲線示意圖">
            <line x1="40" y1="18" x2="40" y2="158" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line x1="40" y1="158" x2="260" y2="158" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <text x="10" y="15" font-size="11" font-weight="600" fill="var(--econ-svg-text)">工資 W</text>
            <text x="186" y="176" font-size="11" font-weight="600" fill="var(--econ-svg-text)">勞動供給量 L</text>

            <!-- Standard upward-sloping supply -->
            <line x1="65" y1="145" x2="225" y2="38" stroke="#d97706" stroke-width="2.6" />
            <text x="168" y="34" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">一般假設：正斜率 S</text>

            <!-- Backward-bending dotted curve -->
            <path d="M 65 145 Q 195 100 135 28" fill="none" stroke="#6366f1" stroke-width="2" stroke-dasharray="5 4" />
            <text x="58" y="34" font-size="10" font-weight="600" fill="var(--econ-svg-indigo-text)">極高薪可能後彎</text>
          </svg>
        </div>

        <p class="mt-2 text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          加薪會產生兩股拉扯：一方面休閒變貴了，促使你<strong>少休息、多工作</strong>（替代效果，正斜率）；另一方面你變有錢了，可能想花錢買更多休假（所得效果，可能使曲線後彎）。本章先假設多數市場呈現<strong>正斜率勞動供給曲線</strong>。
        </p>
      </div>
    </div>

    <!-- Three Shifters of Labor Supply -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
      <h3 class="text-sm font-bold text-slate-800 dark:text-stone-200 mb-3">什麼會讓整條勞動供給曲線移動？</h3>
      <div class="flex flex-wrap gap-2 mb-4">
        <UButton
          size="xs"
          :color="activeShifter === 'tastes' ? 'primary' : 'neutral'"
          :variant="activeShifter === 'tastes' ? 'solid' : 'soft'"
          @click="selectShifter('tastes')"
        >
          1. 偏好與社會風氣轉變
        </UButton>
        <UButton
          size="xs"
          :color="activeShifter === 'alternative' ? 'primary' : 'neutral'"
          :variant="activeShifter === 'alternative' ? 'solid' : 'soft'"
          @click="selectShifter('alternative')"
        >
          2. 替代工作機會變動
        </UButton>
        <UButton
          size="xs"
          :color="activeShifter === 'immigration' ? 'primary' : 'neutral'"
          :variant="activeShifter === 'immigration' ? 'solid' : 'soft'"
          @click="selectShifter('immigration')"
        >
          3. 跨區遷移與移民
        </UButton>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div class="md:col-span-7 min-w-0 space-y-2">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ currentShifter.title }}</span>
            <UBadge :color="currentShifter.direction === 'right' ? 'success' : 'error'" variant="subtle" size="xs">
              {{ currentShifter.badge }}
            </UBadge>
          </div>
          <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">{{ currentShifter.story }}</p>
          <p class="text-xs text-slate-600 dark:text-stone-400 font-medium">→ {{ currentShifter.impact }}</p>
        </div>

        <div class="md:col-span-5 min-w-0">
          <svg viewBox="0 0 260 160" class="w-full h-auto max-w-[240px] mx-auto md:max-w-none select-none" role="img" aria-label="勞動供給曲線移動示意圖">
            <line x1="36" y1="16" x2="36" y2="136" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line x1="36" y1="136" x2="244" y2="136" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <text x="12" y="14" font-size="11" font-weight="600" fill="var(--econ-svg-text)">W</text>
            <text x="218" y="152" font-size="11" font-weight="600" fill="var(--econ-svg-text)">L</text>

            <!-- Base S1 -->
            <line x1="90" y1="126" x2="180" y2="30" stroke="var(--econ-svg-muted-slate)" stroke-width="2" stroke-dasharray="4 4" />
            <text x="182" y="28" font-size="11" font-weight="700" fill="var(--econ-svg-muted-slate)">S₁</text>

            <!-- Shifted S2 -->
            <line
              :x1="currentShifter.direction === 'right' ? 132 : 52"
              y1="126"
              :x2="currentShifter.direction === 'right' ? 222 : 142"
              y2="30"
              :stroke="currentShifter.direction === 'right' ? '#059669' : '#e11d48'"
              stroke-width="2.8"
            />
            <text
              :x="currentShifter.direction === 'right' ? 224 : 144"
              y="28"
              font-size="11"
              font-weight="700"
              :fill="currentShifter.direction === 'right' ? '#047857' : '#be123c'"
            >
              S₂
            </text>

            <!-- Arrow -->
            <line
              :x1="currentShifter.direction === 'right' ? 132 : 132"
              y1="82"
              :x2="currentShifter.direction === 'right' ? 168 : 96"
              y2="82"
              :stroke="currentShifter.direction === 'right' ? '#059669' : '#e11d48'"
              stroke-width="2.2"
            />
            <polygon
              v-if="currentShifter.direction === 'right'"
              points="168,77 176,82 168,87"
              fill="#059669"
            />
            <polygon
              v-else
              points="96,77 88,82 96,87"
              fill="#e11d48"
            />
          </svg>
        </div>
      </div>
    </div>
  </section>
</template>
