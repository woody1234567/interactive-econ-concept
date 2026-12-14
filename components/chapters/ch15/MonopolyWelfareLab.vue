<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatCh15Currency, solveLinearMonopoly } from '~/utils/ch15Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const hasInteracted = ref(false)
const markDone = () => {
  if (!hasInteracted.value) {
    hasInteracted.value = true
    emit('complete')
  }
}

const demandIntercept = ref(100)
const mc = ref(20)
const probeQ = ref(55)
const rentSeekingMode = ref(false)

const res = computed(() => solveLinearMonopoly(demandIntercept.value, 1, mc.value, 0))
const probeWtp = computed(() => Math.max(0, demandIntercept.value - probeQ.value))

// SVG coordinates (viewBox 0 0 420 260, Q: 0..110, P: 0..110)
const sBox = { left: 48, right: 396, top: 18, bottom: 222 }
const mapX = (q: number) => sBox.left + (Math.min(110, Math.max(0, q)) / 110) * (sBox.right - sBox.left)
const mapY = (p: number) => sBox.bottom - (Math.min(110, Math.max(0, p)) / 110) * (sBox.bottom - sBox.top)

const csPolygon = computed(() => {
  const r = res.value
  return `${mapX(0)},${mapY(r.a)} ${mapX(0)},${mapY(r.monopolyP)} ${mapX(r.monopolyQ)},${mapY(r.monopolyP)}`
})

const psRect = computed(() => {
  const r = res.value
  return {
    x: mapX(0),
    y: mapY(r.monopolyP),
    width: Math.max(0, mapX(r.monopolyQ) - mapX(0)),
    height: Math.max(0, mapY(r.mc) - mapY(r.monopolyP))
  }
})

const dwlPolygon = computed(() => {
  const r = res.value
  return `${mapX(r.monopolyQ)},${mapY(r.monopolyP)} ${mapX(r.monopolyQ)},${mapY(r.mc)} ${mapX(r.competitiveQ)},${mapY(r.mc)}`
})

const resetDefaults = () => {
  demandIntercept.value = 100
  mc.value = 20
  probeQ.value = 55
  rentSeekingMode.value = false
}
</script>

<template>
  <section
    id="sec-welfare-cost"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 mb-1">
          福利經濟學 · 社會最適產量與無謂損失
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          3. 獨佔的社會福利代價：無謂損失（Deadweight Loss）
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

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 獨佔就像一位「私人的徵稅官」
      </div>
      獨佔者把售價訂得高於邊際成本，讓消費者多付錢、廠商大賺一筆。但如果把消費者與廠商的福利加總起來看，獨佔利潤其實只是「錢從買家口袋移到賣家口袋」，並沒有讓社會大餅縮水！真正的問題在於：因為定價太高，有一群明明願意出高於邊際成本的顧客乾脆不買了——這些「本該成交卻被嚇跑的互利交易」，就是讓社會大餅縮水的<strong>無謂損失（Deadweight Loss）</strong>。
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Controls & Metrics -->
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5 space-y-3">
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs sm:text-sm">
              <span class="font-semibold text-slate-700 dark:text-stone-300">需求截距（最高願付價）</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ formatCh15Currency(demandIntercept) }}</span>
            </div>
            <USlider v-model="demandIntercept" :min="70" :max="110" :step="5" color="primary" @update:model-value="markDone" />
          </div>

          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs sm:text-sm">
              <span class="font-semibold text-slate-700 dark:text-stone-300">邊際成本 MC</span>
              <span class="font-bold text-amber-700 dark:text-amber-300">{{ formatCh15Currency(mc) }}</span>
            </div>
            <USlider v-model="mc" :min="10" :max="50" :step="5" color="warning" @update:model-value="markDone" />
          </div>

          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs sm:text-sm">
              <span class="font-semibold text-slate-700 dark:text-stone-300">檢視第 Q 單位的價值 vs. 成本</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">Q = {{ probeQ }}</span>
            </div>
            <USlider v-model="probeQ" :min="10" :max="95" :step="5" color="success" @update:model-value="markDone" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-2.5">
            <div class="text-xs text-indigo-700 dark:text-indigo-300">消費者剩餘 CS</div>
            <div class="text-base font-bold text-indigo-800 dark:text-indigo-300 mt-0.5">{{ formatCh15Currency(res.monopolyCS) }}</div>
          </div>
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-2.5">
            <div class="text-xs text-emerald-700 dark:text-emerald-300">獨佔利潤 PS</div>
            <div class="text-base font-bold text-emerald-800 dark:text-emerald-300 mt-0.5">{{ formatCh15Currency(res.monopolyPSGross) }}</div>
          </div>
          <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30 p-2.5">
            <div class="text-xs text-rose-700 dark:text-rose-300">無謂損失 DWL</div>
            <div class="text-base font-bold text-rose-700 dark:text-rose-300 mt-0.5">{{ formatCh15Currency(res.deadweightLoss) }}</div>
          </div>
        </div>

        <UAlert
          :color="probeWtp > mc ? 'warning' : 'neutral'"
          variant="subtle"
          icon="i-lucide-search"
          :title="`第 ${probeQ} 單位：買家願付 ${formatCh15Currency(probeWtp)} vs. 邊際成本 ${formatCh15Currency(mc)}`"
          :description="
            probeQ <= res.monopolyQ
              ? '此單位已被獨佔者生產並成交，對社會總剩餘有正向貢獻。'
              : probeQ <= res.competitiveQ
                ? `落在無謂損失區間！買家願意出 ${formatCh15Currency(probeWtp)}（高於成本 ${formatCh15Currency(mc)}），但因獨佔價高達 ${formatCh15Currency(res.monopolyP)} 而破局。`
                : '超過社會最適產量（買家願付低於成本），不生產才是有效率的。'
          "
        />
      </div>

      <!-- SVG Welfare Diagram -->
      <div class="lg:col-span-7 space-y-3 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-stone-400 mb-2">
            <span>獨佔產量 Q_M = {{ res.monopolyQ }} ｜ 社會最適 Q_eff = {{ res.competitiveQ }}</span>
            <span>競爭總剩餘 = {{ formatCh15Currency(res.competitiveCS) }}</span>
          </div>
          <svg viewBox="0 0 420 260" class="w-full h-auto max-w-full select-none" role="img" aria-label="獨佔無謂損失與福利面積圖">
            <!-- Areas -->
            <polygon :points="csPolygon" fill="#6366f1" fill-opacity="0.22" />
            <rect
              :x="psRect.x"
              :y="psRect.y"
              :width="psRect.width"
              :height="psRect.height"
              fill="#10b981"
              fill-opacity="0.22"
            />
            <polygon :points="dwlPolygon" fill="#f43f5e" fill-opacity="0.32" />

            <!-- Axes -->
            <line :x1="sBox.left" :y1="sBox.top" :x2="sBox.left" :y2="sBox.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <line :x1="sBox.left" :y1="sBox.bottom" :x2="sBox.right" :y2="sBox.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
            <text :x="(sBox.left + sBox.right) / 2" y="252" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">產量 Q</text>

            <!-- Curves -->
            <line :x1="mapX(0)" :y1="mapY(res.a)" :x2="mapX(res.a)" :y2="mapY(0)" stroke="#2563eb" stroke-width="2.5" />
            <line :x1="mapX(0)" :y1="mapY(res.a)" :x2="mapX(res.a / 2)" :y2="mapY(0)" stroke="#dc2626" stroke-width="2" />
            <line :x1="sBox.left" :x2="sBox.right" :y1="mapY(res.mc)" :y2="mapY(res.mc)" stroke="#d97706" stroke-width="2.2" />

            <!-- Key Vertical Guides -->
            <line :x1="mapX(res.monopolyQ)" :y1="mapY(res.monopolyP)" :x2="mapX(res.monopolyQ)" :y2="sBox.bottom" stroke="#4f46e5" stroke-dasharray="4 3" />
            <line :x1="mapX(res.competitiveQ)" :y1="mapY(res.mc)" :x2="mapX(res.competitiveQ)" :y2="sBox.bottom" stroke="#059669" stroke-dasharray="4 3" />

            <!-- Probe Q line -->
            <line :x1="mapX(probeQ)" :y1="mapY(Math.max(probeWtp, res.mc))" :x2="mapX(probeQ)" :y2="sBox.bottom" stroke="var(--econ-svg-axis)" stroke-width="1.5" stroke-dasharray="2 2" />
            <circle :cx="mapX(probeQ)" :cy="mapY(probeWtp)" r="4.5" fill="var(--econ-svg-text)" />

            <!-- Area Labels -->
            <text :x="mapX(res.monopolyQ * 0.35)" :y="mapY((res.a + res.monopolyP) / 2 + 2)" class="fill-indigo-800 dark:fill-indigo-300 text-[11px] font-bold">CS</text>
            <text :x="mapX(res.monopolyQ * 0.42)" :y="mapY((res.monopolyP + res.mc) / 2 - 2)" class="fill-emerald-800 dark:fill-emerald-300 text-[11px] font-bold">獨佔利潤</text>
            <text :x="mapX(res.monopolyQ + (res.competitiveQ - res.monopolyQ) * 0.25)" :y="mapY(res.mc + (res.monopolyP - res.mc) * 0.35)" class="fill-rose-800 dark:fill-rose-300 text-[11px] font-bold">DWL</text>

            <!-- Axis markers -->
            <text :x="mapX(res.monopolyQ)" :y="sBox.bottom + 14" text-anchor="middle" class="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-bold">Q_M={{ res.monopolyQ }}</text>
            <text :x="mapX(res.competitiveQ)" :y="sBox.bottom + 14" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-bold">Q_eff={{ res.competitiveQ }}</text>
            <text :x="sBox.left - 6" :y="mapY(res.monopolyP) + 4" text-anchor="end" class="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-bold">${{ res.monopolyP }}</text>
            <text :x="sBox.left - 6" :y="mapY(res.mc) + 4" text-anchor="end" class="fill-amber-700 dark:fill-amber-300 text-[10px] font-bold">${{ res.mc }}</text>
          </svg>
        </div>

        <!-- Rent-seeking toggle card -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-3.5 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs sm:text-sm font-bold text-slate-800 dark:text-stone-200">迷思檢驗：獨佔利潤本身算不算社會損失？</span>
            <UButton
              size="xs"
              :color="rentSeekingMode ? 'error' : 'primary'"
              variant="soft"
              @click="rentSeekingMode = !rentSeekingMode; markDone()"
            >
              {{ rentSeekingMode ? '切回一般移轉情況' : '加入「遊說護航成本」例外' }}
            </UButton>
          </div>
          <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
            <template v-if="!rentSeekingMode">
              <strong>原則上不算</strong>：在經濟效率分析中，獨佔利潤只是把原本屬於消費者的剩餘移轉給廠商股東，並未減少總剩餘；真正縮小經濟大餅的是產量不足造成的<strong>無謂損失（DWL）</strong>。
            </template>
            <template v-else>
              <strong>重要例外（競租成本）</strong>：如果獨佔者為了維持政府特許權，把大批利潤花在聘請遊說團體、公關與法律訴訟上，這些被消耗掉的真實人力與資源就會疊加在無謂損失之上，成為額外的社會成本！
            </template>
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
