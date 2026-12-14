<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  computeRetirementProjection,
  evaluateTimeInconsistency,
  evaluateUltimatumOffer
} from '~/utils/ch22Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Part A: Ultimatum Game
const offerToB = ref(35)
const ultimatum = computed(() => evaluateUltimatumOffer(offerToB.value))

// Precompute curves for Ultimatum SVG
const acceptPath = computed(() => {
  const pts: string[] = []
  for (let x = 0; x <= 60; x += 2) {
    const px = 48 + (x / 60) * 340
    const prob = evaluateUltimatumOffer(x).acceptanceProb
    const py = 175 - prob * 140
    pts.push(`${px.toFixed(1)},${py.toFixed(1)}`)
  }
  return pts.join(' ')
})

const payoffAPath = computed(() => {
  const pts: string[] = []
  for (let x = 0; x <= 60; x += 2) {
    const px = 48 + (x / 60) * 340
    const payoff = evaluateUltimatumOffer(x).expectedPayoffA
    const py = 175 - (payoff / 100) * 140
    pts.push(`${px.toFixed(1)},${py.toFixed(1)}`)
  }
  return pts.join(' ')
})

const markerX = computed(() => 48 + (Math.min(60, offerToB.value) / 60) * 340)
const markerPayoffY = computed(() => 175 - (ultimatum.value.expectedPayoffA / 100) * 140)

// Part B: Time Inconsistency & Commitment
const presentBiasBeta = ref(75) // 0.75 (percent)
const timeResult = computed(() => evaluateTimeInconsistency(presentBiasBeta.value / 100))

// 401(k) commitment savings comparison
const monthlyTarget = ref(500)
const voluntarySaving = computed(() => Math.round(monthlyTarget.value * 0.45)) // procrastination shrinks actual saving
const wealthVoluntary = computed(() => computeRetirementProjection(voluntarySaving.value, 0.06, 30))
const wealthCommitted = computed(() => computeRetirementProjection(monthlyTarget.value, 0.06, 30))

watch([offerToB, presentBiasBeta, monthlyTarget], () => {
  emit('complete')
})

const resetDefaults = () => {
  offerToB.value = 35
  presentBiasBeta.value = 75
  monthlyTarget.value = 500
}
</script>

<template>
  <section
    id="sec-fairness-time"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 lg:p-8 space-y-6"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">行為經濟學 · 公平與時間</UBadge>
          <UBadge color="success" variant="soft" size="sm">實驗賽局與承諾機制</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          6. 公平直覺、跨期不一致與神經經濟學前沿
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-stone-400 mt-0.5">
          Fairness (Ultimatum Game), Time Inconsistency &amp; Neuroeconomics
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
        背景故事 · 寧可兩敗俱傷也不吞下這口氣？
      </div>
      兩位陌生人受邀參加一場<strong>最後通牒賽局（Ultimatum Game）</strong>：主辦單位拿出 $100 獎金，由「提議者 A」決定怎麼分這 $100，再由「回應者 B」決定接受或拒絕。如果 B 接受，兩人就照提案分錢；<strong>如果 B 拒絕，兩人一毛錢都拿不到</strong>。如果 A 只分給你 $1、自己拿 $99，理性的財富極大化者會覺得「有 $1 總比 $0 好」而接受——但你真的會點頭嗎？
    </div>

    <!-- Part A: Ultimatum Game Simulator -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-sm font-semibold text-slate-800 dark:text-stone-200">你扮演提議者 A：要分多少給對方 B？</span>
            <div class="flex flex-wrap gap-1.5">
              <UButton size="xs" variant="soft" color="error" @click="offerToB = 1">
                納許均衡 ($1)
              </UButton>
              <UButton size="xs" variant="soft" color="primary" @click="offerToB = 35">
                常見出價 ($35)
              </UButton>
              <UButton size="xs" variant="soft" color="success" @click="offerToB = 50">
                公平平分 ($50)
              </UButton>
            </div>
          </div>

          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-medium text-slate-700 dark:text-stone-300">分配提案（A 自留 / 給 B）</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">
                ${{ ultimatum.keepForA }} / ${{ ultimatum.offerToB }}
              </span>
            </div>
            <USlider v-model="offerToB" :min="0" :max="60" :step="1" color="primary" />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
              <div class="text-xs text-slate-500 dark:text-stone-400">實驗室 B 接受機率</div>
              <div class="text-xl font-bold font-mono text-emerald-700 dark:text-emerald-300 mt-0.5">
                {{ Math.round(ultimatum.acceptanceProb * 100) }}%
              </div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
              <div class="text-xs text-slate-500 dark:text-stone-400">你的期望報酬 (A)</div>
              <div class="text-xl font-bold font-mono text-indigo-700 dark:text-indigo-300 mt-0.5">
                ${{ ultimatum.expectedPayoffA }}
              </div>
            </div>
          </div>

          <UBadge
            :color="offerToB >= 30 ? 'success' : offerToB >= 18 ? 'warning' : 'error'"
            variant="subtle"
            size="sm"
          >
            評估：{{ ultimatum.fairnessLabel }}
          </UBadge>
        </div>

        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          <strong>對勞動市場的啟示：</strong>人類天生的<strong>公平感（Fairness）</strong>會驅使人們寧可犧牲利益也要懲罰「太不公平的提案」。因此當企業大賺錢時，往往會願意主動加薪或發紅利給員工，避免員工因覺得不公而怠工、罷工或破壞。
        </p>
      </div>

      <div class="lg:col-span-7 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">
              接受機率（綠線）vs. 提議者 A 期望報酬（藍線）
            </span>
            <span class="text-xs text-slate-500 dark:text-stone-400">理性預測 $1 vs. 實證最佳 $35</span>
          </div>

          <svg
            viewBox="0 0 420 205"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="最後通牒賽局接受機率與提議者期望報酬曲線圖"
          >
            <!-- Axes -->
            <line x1="48" y1="175" x2="395" y2="175" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
            <line x1="48" y1="25" x2="48" y2="175" stroke="var(--econ-svg-muted)" stroke-width="1.5" />

            <!-- Grid -->
            <line x1="48" y1="105" x2="395" y2="105" stroke="var(--econ-svg-grid)" stroke-dasharray="4 4" />
            <line x1="48" y1="35" x2="395" y2="35" stroke="var(--econ-svg-grid)" stroke-dasharray="4 4" />

            <!-- Y labels -->
            <text x="42" y="39" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px]">100% / $100</text>
            <text x="42" y="109" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px]">50% / $50</text>
            <text x="42" y="178" text-anchor="end" class="fill-slate-500 dark:fill-stone-400 text-[10px]">0</text>

            <!-- X labels -->
            <text x="48" y="193" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[10px]">$0</text>
            <text x="161" y="193" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[10px]">$20</text>
            <text x="274" y="193" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[10px]">$40</text>
            <text x="388" y="193" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[10px]">$60</text>

            <!-- Curves -->
            <polyline :points="acceptPath" fill="none" stroke="#10b981" stroke-width="2.5" />
            <polyline :points="payoffAPath" fill="none" stroke="#4f46e5" stroke-width="2.5" />

            <!-- Current vertical guide -->
            <line :x1="markerX" y1="28" :x2="markerX" y2="175" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="3 3" />
            <circle :cx="markerX" :cy="markerPayoffY" r="6" fill="#4f46e5" />

            <!-- Legend -->
            <rect x="260" y="30" width="128" height="40" rx="6" fill="var(--econ-svg-surface)" stroke="var(--econ-svg-grid)" />
            <line x1="268" y1="44" x2="286" y2="44" stroke="#10b981" stroke-width="2.5" />
            <text x="292" y="48" class="fill-slate-700 dark:fill-stone-200 text-[10px]">B 接受機率</text>
            <line x1="268" y1="60" x2="286" y2="60" stroke="#4f46e5" stroke-width="2.5" />
            <text x="292" y="64" class="fill-slate-700 dark:fill-stone-200 text-[10px]">A 期望報酬 ($)</text>
          </svg>
        </div>
      </div>
    </div>

    <!-- Part B: Time Inconsistency & Commitment Devices -->
    <div class="pt-4 border-t border-stone-200 dark:border-stone-800 space-y-4">
      <div>
        <h3 class="text-base sm:text-lg font-bold text-slate-900 dark:text-stone-100">
          為什麼我們總是「明天再開始」？——跨期不一致與承諾機制
        </h3>
        <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 mt-0.5">
          想像一件很煩人的事（例如洗衣服、報稅或整理房間）。比較這兩個選擇：<strong>① 今天做 50 分鐘 vs. 明天做 60 分鐘</strong>；<strong>② 90 天後做 50 分鐘 vs. 91 天後做 60 分鐘</strong>。
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <div class="lg:col-span-6 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span class="font-medium text-slate-700 dark:text-stone-300">當下偏誤係數 β（越小代表越渴望即時享樂／拖延）</span>
                <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">β = {{ (presentBiasBeta / 100).toFixed(2) }}</span>
              </div>
              <USlider v-model="presentBiasBeta" :min="50" :max="100" :step="5" color="primary" />
              <div class="flex justify-between text-[11px] text-slate-500 dark:text-stone-400">
                <span>嚴重拖延 (β = 0.50)</span>
                <span>完全理性一致 (β = 1.00)</span>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 space-y-1">
                <div class="font-bold text-slate-800 dark:text-stone-200">問題一：今天 vs. 明天</div>
                <div class="text-slate-600 dark:text-stone-400">今天 50 分鐘痛苦值：<strong>{{ timeResult.todayCostA }}</strong></div>
                <div class="text-slate-600 dark:text-stone-400">明天 60 分鐘折現值：<strong>{{ timeResult.todayCostB }}</strong></div>
                <UBadge
                  :color="timeResult.todayChoice === 'tomorrow' ? 'warning' : 'success'"
                  variant="subtle"
                  size="xs"
                >
                  選擇：{{ timeResult.todayChoice === 'tomorrow' ? '拖延到明天 (60分)' : '立刻做完 (50分)' }}
                </UBadge>
              </div>
              <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 space-y-1">
                <div class="font-bold text-slate-800 dark:text-stone-200">問題二：90 天後 vs. 91 天後</div>
                <div class="text-slate-600 dark:text-stone-400">第 90 天折現值：<strong>{{ timeResult.futureCostA }}</strong></div>
                <div class="text-slate-600 dark:text-stone-400">第 91 天折現值：<strong>{{ timeResult.futureCostB }}</strong></div>
                <UBadge color="success" variant="subtle" size="xs">
                  選擇：第 90 天就做 (50分)
                </UBadge>
              </div>
            </div>

            <UAlert
              :color="timeResult.isTimeInconsistent ? 'warning' : 'success'"
              variant="soft"
              :icon="timeResult.isTimeInconsistent ? 'i-lucide-clock-alert' : 'i-lucide-check-circle-2'"
              :title="
                timeResult.isTimeInconsistent
                  ? '出現跨期不一致（Time Inconsistency）！'
                  : '時間一致（理性模型）：計畫與執行完全一致'
              "
              :description="
                timeResult.isTimeInconsistent
                  ? '你現在雄心勃勃地計畫「第 90 天就做完」，但真的等到第 90 天來臨時，它變成了「今天 vs 明天」，於是你又反悔拖延到第 91 天！這就是減肥破功、戒菸失敗與存不到退休金的共同根源。'
                  : '當 β = 1.00 時，時間推移不會改變你的偏好，今天與 90 天後都會果斷選擇較短的 50 分鐘。'
              "
            />
          </div>
        </div>

        <!-- Commitment Device: 401(k) Savings -->
        <div class="lg:col-span-6 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
            <div class="text-sm font-semibold text-slate-800 dark:text-stone-200">
              如何保護未來的自己？——承諾機制（Commitment Device）
            </div>
            <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
              調查顯示高達 <strong>76%</strong> 的人自認退休金存不夠。既然知道未來的自己會抵擋不住消費誘惑，聰明的方法就是「先綁住自己的手」：例如<strong>薪資自動扣款存入退休帳戶（提前領取須付罰金）</strong>，就像想減肥的人不買零食回家一樣！
            </p>

            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span class="font-medium text-slate-700 dark:text-stone-300">每月目標儲蓄金額（年化報酬 6%，存 30 年）</span>
                <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">${{ monthlyTarget }}/月</span>
              </div>
              <USlider v-model="monthlyTarget" :min="200" :max="1500" :step="100" color="success" />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="rounded-xl bg-white dark:bg-stone-900 border border-amber-200 dark:border-amber-800/70 p-3.5">
                <div class="text-xs text-amber-800 dark:text-amber-300 font-semibold">靠意志力自主存錢（常拖延只存 45%）</div>
                <div class="text-xl font-bold font-mono text-amber-700 dark:text-amber-300 mt-1">
                  ${{ wealthVoluntary.toLocaleString() }}
                </div>
                <div class="text-[11px] text-slate-500 dark:text-stone-400 mt-0.5">實存 ${{ voluntarySaving }}/月</div>
              </div>
              <div class="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-300 dark:border-emerald-700 p-3.5">
                <div class="text-xs text-emerald-800 dark:text-emerald-300 font-semibold">自動薪資扣款＋提前領取罰金</div>
                <div class="text-xl font-bold font-mono text-emerald-700 dark:text-emerald-300 mt-1">
                  ${{ wealthCommitted.toLocaleString() }}
                </div>
                <div class="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold mt-0.5">
                  多累積 +${{ (wealthCommitted - wealthVoluntary).toLocaleString() }}！
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Frontier Spotlight: Neuroeconomics & Chapter Unifying Theme -->
    <div class="pt-4 border-t border-stone-200 dark:border-stone-800 grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-2">
        <div class="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-stone-100">
          <UIcon name="i-lucide-brain" class="text-indigo-600 dark:text-indigo-400 shrink-0" />
          前沿視角：神經經濟學（Neuroeconomics）
        </div>
        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          過去經濟學多透過「顯示偏好（觀察外在選擇）」推論效用，不打開大腦這個黑盒子。近年新興的<strong>神經經濟學</strong>運用腦科學工具，探索大腦如何處理主觀價值、風險機率，以及在機率未知的模糊危機中（如凱因斯所說的「<strong>動物精神 Animal Spirits</strong>」）如何啟動不同腦區。正如大腦協調神經元、電腦協調電晶體，經濟體則是協調數十億人的資訊網絡。
        </p>
      </div>

      <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 space-y-2">
        <div class="flex items-center gap-2 text-sm font-bold text-indigo-950 dark:text-indigo-100">
          <UIcon name="i-lucide-compass" class="text-indigo-600 dark:text-indigo-400 shrink-0" />
          全章核心收束：真實世界的三種不完美
        </div>
        <ul class="text-xs text-slate-700 dark:text-stone-300 space-y-1.5 list-disc pl-4 leading-relaxed">
          <li><strong>不對稱資訊</strong>提醒我們：<em>資訊不完美</em>，要對純粹的市場結果保持警覺。</li>
          <li><strong>政治經濟學</strong>提醒我們：<em>政府不完美</em>，要對政府干預方案保持警覺。</li>
          <li><strong>行為經濟學</strong>提醒我們：<em>人類不完美</em>，任何依賴人類決策的制度（無論市場或政府）都存在系統性限制。</li>
        </ul>
      </div>
    </div>
  </section>
</template>
