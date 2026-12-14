<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  computeUtility,
  evaluatePhilosophyChoice,
  formatUSD,
  simulateLeakyBucket
} from '~/utils/ch20Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const transferAmount = ref(15000)
const leakRatePct = ref(20)
const activeScenarioId = ref<'communities' | 'ten-people' | 'grades'>('communities')

const onInteract = () => {
  emit('complete')
}

const resetDefaults = () => {
  transferAmount.value = 15000
  leakRatePct.value = 20
  activeScenarioId.value = 'communities'
  emit('complete')
}

const bucket = computed(() => simulateLeakyBucket(transferAmount.value, leakRatePct.value))

// Curve points for total utility across transfer T in [0, 35000]
const utilityCurvePoints = computed(() => {
  const pts: { t: number; u: number; x: number; y: number }[] = []
  let minU = Infinity
  let maxU = -Infinity
  const raw: { t: number; u: number }[] = []
  for (let t = 0; t <= 35000; t += 1000) {
    const res = simulateLeakyBucket(t, leakRatePct.value)
    raw.push({ t, u: res.totalUtility })
    if (res.totalUtility < minU) minU = res.totalUtility
    if (res.totalUtility > maxU) maxU = res.totalUtility
  }
  const pad = Math.max(15, (maxU - minU) * 0.2)
  const yMin = minU - pad
  const yMax = maxU + pad
  for (const item of raw) {
    const x = 48 + (item.t / 35000) * 372
    const y = 175 - ((item.u - yMin) / (yMax - yMin)) * 140
    pts.push({ ...item, x, y })
  }
  const currentX = 48 + (bucket.value.transferFromPeter / 35000) * 372
  const currentY = 175 - ((bucket.value.totalUtility - yMin) / (yMax - yMin)) * 140
  const optX = 48 + (bucket.value.optimalTransfer / 35000) * 372
  const optY = 175 - ((bucket.value.optimalTotalUtility - yMin) / (yMax - yMin)) * 140
  return {
    polyline: pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
    currentX,
    currentY,
    optX,
    optY
  }
})

const marginalUtilityDemo = computed(() => {
  const muPaul = Number((computeUtility(bucket.value.paulFinal + 1000) - computeUtility(bucket.value.paulFinal)).toFixed(2))
  const muPeter = Number((computeUtility(bucket.value.peterFinal + 1000) - computeUtility(bucket.value.peterFinal)).toFixed(2))
  return { muPaul, muPeter }
})

const philosophyScenarios = [
  {
    id: 'communities' as const,
    title: '情境 A：兩個城鎮的抉擇',
    subtitle: '高所得差距但底層較富裕 vs. 低所得差距但底層較貧窮',
    distALabel: '甲鎮：10 戶各 $100,000 ＋ 10 戶各 $20,000',
    distBLabel: '乙鎮：10 戶各 $200,000 ＋ 10 戶各 $22,000',
    incomesA: [...Array(10).fill(100000), ...Array(10).fill(20000)],
    incomesB: [...Array(10).fill(200000), ...Array(10).fill(22000)],
    utilitarianNote: '乙鎮不僅總所得較高，所有人的所得皆高於甲鎮，因此社會總效用顯著較高。',
    rawlsNote: '羅爾斯的「極大化最小值準則（Maximin）」只看處境最差的人：乙鎮底層有 $22,000（高於甲鎮的 $20,000），即便乙鎮貧富倍數高達 9.1 倍（甲鎮 5 倍），羅爾斯仍偏好乙鎮！',
    nozickNote: '諾齊克認為不該只看結果分配，必須檢視兩鎮居民的所得是否來自自願交易與合法契約；只要程序正義，兩者皆無須政府強制干預。'
  },
  {
    id: 'ten-people' as const,
    title: '情境 B：十人小島的兩種方案',
    subtitle: '總所得較高但不均（$280,000）vs. 完全均等但總所得略低（$250,000）',
    distALabel: '方案甲：9 人各 $30,000 ＋ 1 人 $10,000（總所得 $280k）',
    distBLabel: '方案乙：10 人全部各 $25,000（總所得 $250k）',
    incomesA: [...Array(9).fill(30000), 10000],
    incomesB: Array(10).fill(25000),
    utilitarianNote: '雖然方案甲總所得較高，但因邊際效用遞減，把貧窮者的 $10,000 提高到 $25,000 帶來的效用增幅，可能超過其餘 9 人微幅減少的效用損失，需精算總效用變化。',
    rawlsNote: '站在「無知之幕」背後，最擔心自己抽中那唯一一位 $10,000 的角色；方案乙把最差處境提高到 $25,000，羅爾斯會明確選擇方案乙。',
    nozickNote: '諾齊克反對把社會總所得當成「共有大餅」來重切。如果方案甲是自願交換的結果，強行重分配成方案乙反而侵犯個人財產權。'
  },
  {
    id: 'grades' as const,
    title: '情境 C：諾齊克的「課程成績」類比',
    subtitle: '為什麼自由至上主義強調「機會均等」而非「結果均等」？',
    distALabel: '公平考試：依努力與表現評分（有人 95 分、有人 55 分）',
    distBLabel: '強制拉平：扣高分學生分數補貼低分學生（全班皆 75 分）',
    incomesA: [95000, 88000, 72000, 60000, 55000],
    incomesB: [75000, 75000, 75000, 75000, 75000],
    utilitarianNote: '若強制拉平分數導致高分者失去讀書誘因、全班整體學習水準下降，功利主義者也會反對過度均等。',
    rawlsNote: '羅爾斯把重分配視為「社會保險（Social Insurance）」——防範天生運氣不佳的風險；但即使羅爾斯也承認完全平分會毀掉誘因，反而害了底層。',
    nozickNote: '面對課堂成績，大多數人直覺都會同意：重點是評分規則公平、沒有作弊（程序正義與機會均等），而不是事後強行把每個人的分數拉齊。'
  }
]

const currentScenario = computed(
  () => philosophyScenarios.find((s) => s.id === activeScenarioId.value) ?? philosophyScenarios[0]
)

const scenarioEval = computed(() =>
  evaluatePhilosophyChoice(currentScenario.value.incomesA, currentScenario.value.incomesB)
)
</script>

<template>
  <section id="sec-philosophy" class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <UBadge color="secondary" variant="subtle" size="sm" class="mb-1.5">
          規範分析 · 三大政治哲學
        </UBadge>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          三、政府該如何重分配？漏水桶實驗室與三大政治哲學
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

    <div class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 沙漠綠洲中的 Peter 與 Paul
      </div>
      經濟學數據只能告訴我們「世界現在是什麼樣子」（實證分析），無法單獨決定「政府應該怎麼做」（規範分析）。想像 Peter 與 Paul 是受困沙漠的旅人：Peter 的綠洲有很多水（年所得 $80,000），Paul 只有一點點水（年所得 $20,000）。如果政府想把水從 Peter 搬給 Paul，但手邊只有一個<strong>會漏水的水桶</strong>（象徵課稅與補助扭曲工作誘因造成的效率損失），到底該搬多少？或者根本不該搬？
    </div>

    <!-- Part A: Utilitarian Leaky Bucket Lab -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-5 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
        <div>
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
            功利主義（Utilitarianism）漏水桶模擬器
          </h3>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
            創始者邊沁與彌爾主張政府應極大化全體社會的<strong>總效用（Total Utility）</strong>。因為<strong>邊際效用遞減</strong>，多 1 美元帶給窮人的快樂大於富人；但重分配會扭曲誘因（水桶漏水）。
          </p>
        </div>

        <div class="space-y-3">
          <div class="space-y-1.5">
            <div class="flex justify-between text-xs sm:text-sm">
              <span class="font-medium text-slate-700 dark:text-stone-300">向 Peter 課稅移轉金額</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ formatUSD(transferAmount) }}</span>
            </div>
            <USlider v-model="transferAmount" :min="0" :max="35000" :step="1000" color="primary" @update:model-value="onInteract" />
          </div>

          <div class="space-y-1.5">
            <div class="flex justify-between text-xs sm:text-sm">
              <span class="font-medium text-slate-700 dark:text-stone-300">水桶漏水率（誘因扭曲損失）</span>
              <span class="font-mono font-bold text-rose-700 dark:text-rose-300">{{ leakRatePct }}%</span>
            </div>
            <USlider v-model="leakRatePct" :min="0" :max="55" :step="5" color="error" @update:model-value="onInteract" />
          </div>

          <div class="flex flex-wrap gap-2">
            <UButton size="xs" variant="soft" color="success" @click="leakRatePct = 0; transferAmount = 30000; onInteract()">
              無漏水（0%）→ 完全均等
            </UButton>
            <UButton size="xs" variant="soft" color="primary" @click="transferAmount = bucket.optimalTransfer; onInteract()">
              跳至最適移轉點（{{ formatUSD(bucket.optimalTransfer) }}）
            </UButton>
            <UButton size="xs" variant="soft" color="error" @click="leakRatePct = 50; transferAmount = 0; onInteract()">
              嚴重漏水（50%）
            </UButton>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5 text-xs">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">Peter 稅後所得</div>
            <div class="font-mono font-bold text-slate-900 dark:text-stone-100 text-sm">{{ formatUSD(bucket.peterFinal) }}</div>
            <div class="text-slate-500 dark:text-stone-400 mt-0.5">每 $1k 邊際效用：{{ marginalUtilityDemo.muPeter }}</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">Paul 補貼後所得</div>
            <div class="font-mono font-bold text-emerald-700 dark:text-emerald-300 text-sm">{{ formatUSD(bucket.paulFinal) }}</div>
            <div class="text-slate-500 dark:text-stone-400 mt-0.5">每 $1k 邊際效用：{{ marginalUtilityDemo.muPaul }}</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">途中漏掉的水（效率損失）</div>
            <div class="font-mono font-bold text-rose-700 dark:text-rose-300 text-sm">{{ formatUSD(bucket.waterLost) }}</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">社會總效用淨變化</div>
            <div class="font-mono font-bold text-sm" :class="bucket.netUtilityGain >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'">
              {{ bucket.netUtilityGain >= 0 ? '+' : '' }}{{ bucket.netUtilityGain }}
            </div>
          </div>
        </div>
      </div>

      <!-- Total Utility SVG -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-sm font-bold text-slate-800 dark:text-stone-200">
            移轉金額 vs. 社會總效用（Peter ＋ Paul）
          </div>
          <UBadge :color="bucket.netUtilityGain >= 0 ? 'success' : 'error'" variant="soft">
            功利主義最適移轉：{{ formatUSD(bucket.optimalTransfer) }}
          </UBadge>
        </div>

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 sm:p-4">
          <svg viewBox="0 0 440 205" class="w-full h-auto max-w-full select-none" role="img" aria-label="移轉金額與社會總效用曲線圖">
            <line x1="48" y1="175" x2="420" y2="175" stroke="var(--econ-svg-muted)" />
            <line x1="48" y1="25" x2="48" y2="175" stroke="var(--econ-svg-muted)" />
            <text x="16" y="100" transform="rotate(-90 16 100)" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-medium">
              社會總效用
            </text>

            <polyline :points="utilityCurvePoints.polyline" fill="none" stroke="#4f46e5" stroke-width="3" />

            <!-- Optimal point -->
            <line
              :x1="utilityCurvePoints.optX"
              :y1="utilityCurvePoints.optY"
              :x2="utilityCurvePoints.optX"
              y2="175"
              stroke="#10b981"
              stroke-dasharray="4,3"
            />
            <circle :cx="utilityCurvePoints.optX" :cy="utilityCurvePoints.optY" r="5" fill="#10b981" />
            <text
              :x="Math.min(370, Math.max(85, utilityCurvePoints.optX))"
              :y="Math.max(22, utilityCurvePoints.optY - 10)"
              text-anchor="middle"
              class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold"
            >
              最適點 {{ formatUSD(bucket.optimalTransfer) }}
            </text>

            <!-- Current point -->
            <circle :cx="utilityCurvePoints.currentX" :cy="utilityCurvePoints.currentY" r="6" fill="#f59e0b" stroke="var(--econ-svg-point-stroke)" stroke-width="2" />

            <!-- X axis ticks -->
            <text x="48" y="193" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">$0</text>
            <text x="154" y="193" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">$10k</text>
            <text x="261" y="193" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">$20k</text>
            <text x="367" y="193" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px] font-mono">$30k</text>
          </svg>
        </div>

        <UAlert
          color="primary"
          variant="subtle"
          icon="i-lucide-droplets"
          title="為什麼功利主義者不主張完全均等？"
          description="唯有水桶完全不漏水（漏水率 0%）時，移轉 $30,000 讓兩人同為 $50,000 才會極大化總效用。一旦重分配引發逃稅、減少工時等誘因損失，移轉過頭反而會讓總效用下降，因此功利主義會在「完全均等之前」停下來。"
        />
      </div>
    </div>

    <!-- Part B: Three Political Philosophies Decision Sandbox -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-4">
      <div class="space-y-2">
        <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
          三大政治哲學決策沙盒：功利主義 vs. 自由主義（羅爾斯）vs. 自由至上主義（諾齊克）
        </h3>
        <div class="flex flex-wrap gap-2">
          <UButton
            v-for="sc in philosophyScenarios"
            :key="sc.id"
            size="xs"
            :variant="activeScenarioId === sc.id ? 'solid' : 'soft'"
            color="primary"
            @click="activeScenarioId = sc.id; onInteract()"
          >
            {{ sc.title }}
          </UButton>
        </div>
      </div>

      <div class="rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3.5 space-y-2 text-xs sm:text-sm">
        <div class="font-bold text-slate-900 dark:text-stone-100">{{ currentScenario.subtitle }}</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="font-semibold text-indigo-800 dark:text-indigo-300">{{ currentScenario.distALabel }}</div>
            <div class="text-slate-600 dark:text-stone-400 mt-1 font-mono">
              最底層：{{ formatUSD(scenarioEval.minIncomeA) }} ｜ 總效用：{{ scenarioEval.totalUtilityA }}
            </div>
          </div>
          <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="font-semibold text-amber-800 dark:text-amber-300">{{ currentScenario.distBLabel }}</div>
            <div class="text-slate-600 dark:text-stone-400 mt-1 font-mono">
              最底層：{{ formatUSD(scenarioEval.minIncomeB) }} ｜ 總效用：{{ scenarioEval.totalUtilityB }}
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div class="rounded-xl bg-white dark:bg-stone-900 border border-indigo-200 dark:border-indigo-800/70 p-3.5 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm font-bold text-indigo-900 dark:text-indigo-200">功利主義</span>
            <UBadge color="primary" variant="subtle" size="xs">極大化總效用</UBadge>
          </div>
          <div class="text-xs text-slate-500 dark:text-stone-400">代表：邊沁、彌爾</div>
          <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">{{ currentScenario.utilitarianNote }}</p>
        </div>

        <div class="rounded-xl bg-white dark:bg-stone-900 border border-emerald-200 dark:border-emerald-800/70 p-3.5 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm font-bold text-emerald-900 dark:text-emerald-200">自由主義（無知之幕）</span>
            <UBadge color="success" variant="subtle" size="xs">Maximin 準則</UBadge>
          </div>
          <div class="text-xs text-slate-500 dark:text-stone-400">代表：約翰·羅爾斯</div>
          <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">{{ currentScenario.rawlsNote }}</p>
        </div>

        <div class="rounded-xl bg-white dark:bg-stone-900 border border-amber-200 dark:border-amber-800/70 p-3.5 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm font-bold text-amber-900 dark:text-amber-200">自由至上主義</span>
            <UBadge color="secondary" variant="subtle" size="xs">程序正義優先</UBadge>
          </div>
          <div class="text-xs text-slate-500 dark:text-stone-400">代表：羅伯特·諾齊克</div>
          <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">{{ currentScenario.nozickNote }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
