<script setup lang="ts">
import { ref, computed } from 'vue'
import { computeMoneyVeilComparison } from '~/utils/ch33Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const moneyGrowth = ref<number>(20)
const horizon = ref<'short-run' | 'long-run'>('short-run')

const result = computed(() => computeMoneyVeilComparison(moneyGrowth.value, horizon.value))

function resetLab() {
  moneyGrowth.value = 20
  horizon.value = 'short-run'
}
</script>

<template>
  <section
    id="sec-classical-vs-shortrun"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="secondary" variant="subtle" size="sm">觀念轉折 · 短期與長期</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Classical Dichotomy vs. AD-AS Model</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          古典二分法 vs. 短期現實：為什麼需要 AD-AS 模型？
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="resetLab"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 18 世紀淘金潮與「貨幣面紗」
      </div>
      古典經濟學將世界分為<strong>實質變數</strong>（產出、就業、實質薪資）與<strong>名目變數</strong>（貨幣供給、物價水準），認為長期而言「貨幣只是一層面紗」，印鈔翻倍只會讓物價與薪資同步翻倍，不改變實質生活。但早在 18 世紀，哲學家大衛・休謨（David Hume）就觀察到：當淘金潮讓貨幣增加時，物價不會立刻漲到位，在這段過渡期間，工廠訂單暴增、就業明顯活絡！要分析年復一年的短期波動，我們必須放下古典二分法，觀察名目與實質變數如何互動。
    </div>

    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <!-- Left: Money Veil Experiment -->
      <div class="lg:col-span-7 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200">實驗：貨幣供給變動對經濟的衝擊</span>
            <div class="flex flex-wrap gap-2">
              <UButton
                size="xs"
                :color="horizon === 'short-run' ? 'primary' : 'neutral'"
                :variant="horizon === 'short-run' ? 'solid' : 'soft'"
                @click="horizon = 'short-run'; emit('complete')"
              >
                短期（1–2 年）
              </UButton>
              <UButton
                size="xs"
                :color="horizon === 'long-run' ? 'secondary' : 'neutral'"
                :variant="horizon === 'long-run' ? 'solid' : 'soft'"
                @click="horizon = 'long-run'; emit('complete')"
              >
                長期（多年後）
              </UButton>
            </div>
          </div>

          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-medium text-stone-700 dark:text-stone-300">貨幣供給變動幅度（ΔM）</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">
                {{ moneyGrowth >= 0 ? '+' : '' }}{{ moneyGrowth }}%
              </span>
            </div>
            <USlider
              v-model="moneyGrowth"
              :min="-30"
              :max="40"
              :step="5"
              color="primary"
              @update:model-value="emit('complete')"
            />
          </div>

          <!-- Comparison Grid -->
          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
              <div class="text-xs text-stone-500 dark:text-stone-400">名目變數 · 物價水準（基準 100）</div>
              <div class="text-lg font-bold text-amber-700 dark:text-amber-300 mt-0.5">{{ result.priceLevelIndex }}</div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
              <div class="text-xs text-stone-500 dark:text-stone-400">名目變數 · 名目工資（基準 100）</div>
              <div class="text-lg font-bold text-amber-700 dark:text-amber-300 mt-0.5">{{ result.nominalWageIndex }}</div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-indigo-200 dark:border-indigo-800/70 p-3">
              <div class="text-xs text-indigo-700 dark:text-indigo-300">實質變數 · 實質 GDP（基準 100）</div>
              <div class="text-lg font-bold text-indigo-900 dark:text-indigo-200 mt-0.5">{{ result.realGdpIndex }}</div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-rose-200 dark:border-rose-800/70 p-3">
              <div class="text-xs text-rose-700 dark:text-rose-300">實質變數 · 失業率（自然 5.5%）</div>
              <div class="text-lg font-bold text-rose-900 dark:text-rose-200 mt-0.5">{{ result.unemploymentRate }}%</div>
            </div>
          </div>

          <UAlert
            :color="horizon === 'long-run' ? 'secondary' : 'primary'"
            variant="soft"
            :icon="horizon === 'long-run' ? 'i-lucide-scale' : 'i-lucide-activity'"
            :title="horizon === 'long-run' ? '長期：古典二分法與貨幣中立性成立' : '短期：名目與實質變數高度交織'"
            :description="horizon === 'long-run'
              ? '多年後物價與名目工資已同比例調整，實質工資、實質 GDP（100）與失業率（5.5%）全數維持不變。'
              : '短期內價格與合約工資調整緩慢，貨幣變動會暫時改變實質工資，進而將實質 GDP 與失業率推離長期趨勢。'"
          />
        </div>
      </div>

      <!-- Right: AD-AS Basic Diagram + Micro vs Macro Myth -->
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="text-xs font-bold text-stone-800 dark:text-stone-200 mb-2">
            總合需求與總合供給模型（AD-AS Model）基礎座標
          </div>
          <svg viewBox="0 0 320 220" class="w-full h-auto max-w-full select-none">
            <!-- Axes -->
            <line x1="50" y1="22" x2="50" y2="184" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
            <line x1="50" y1="184" x2="296" y2="184" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
            <!-- Labels -->
            <text x="12" y="20" font-size="11.5" font-weight="700" fill="var(--econ-svg-text)">整體物價</text>
            <text x="12" y="34" font-size="11" fill="var(--econ-svg-muted)">水準 (P)</text>
            <text x="294" y="206" text-anchor="end" font-size="11.5" font-weight="700" fill="var(--econ-svg-text)">實質產出量 (Y)</text>
            <text x="42" y="198" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">0</text>
            <!-- AD curve -->
            <line x1="88" y1="42" x2="256" y2="162" stroke="#4f46e5" stroke-width="3" stroke-linecap="round" />
            <text x="256" y="152" font-size="11.5" font-weight="700" fill="#4f46e5">總合需求 (AD)</text>
            <!-- AS curve -->
            <line x1="88" y1="162" x2="256" y2="42" stroke="#d97706" stroke-width="3" stroke-linecap="round" />
            <text x="210" y="38" font-size="11.5" font-weight="700" fill="var(--econ-svg-amber-text)">總合供給 (AS)</text>
            <!-- Equilibrium guides -->
            <line x1="50" y1="102" x2="172" y2="102" stroke="#059669" stroke-width="1.3" stroke-dasharray="4 3" />
            <line x1="172" y1="102" x2="172" y2="184" stroke="#059669" stroke-width="1.3" stroke-dasharray="4 3" />
            <circle cx="172" cy="102" r="5" fill="#059669" stroke="var(--econ-svg-point-stroke)" stroke-width="1.5" />
            <text x="45" y="106" text-anchor="end" font-size="11" font-weight="600" fill="var(--econ-svg-emerald-text)">均衡 P</text>
            <text x="172" y="199" text-anchor="middle" font-size="11" font-weight="600" fill="var(--econ-svg-emerald-text)">均衡產出 Y</text>
          </svg>
        </div>

        <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30 p-3.5 space-y-1.5">
          <div class="text-xs font-bold text-rose-900 dark:text-rose-200">
            常見迷思：AD-AS 只是「放大版的個體供需圖」嗎？
          </div>
          <p class="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
            <strong>不是！</strong>在單一市場（例如冰淇淋），漲價時買家可改買蛋糕、廠商可從別處挖角工人；但 AD-AS 的橫軸是<strong>全體經濟的實質 GDP</strong>，沒有「別的市場」可以跨界替代。因此 AD 負斜率與 AS 正斜率背後，需要全新的總體經濟機制來解釋。
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
