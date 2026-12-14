<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  simulateTargetRegime,
  calculateZlbRealRate
} from '~/utils/ch34Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref<string>('target')
const tabs = [
  { label: '利率目標 vs. 貨幣供給', value: 'target', icon: 'i-lucide-target' },
  { label: '零利率下限與流動性陷阱', value: 'zlb', icon: 'i-lucide-shield-alert' },
  { label: '央行與股市雙向互動', value: 'stock', icon: 'i-lucide-line-chart' }
]

// Tab 1: Money Demand Shock
const mdShock = ref<number>(200)
const regime = computed(() => simulateTargetRegime(mdShock.value))

// Tab 2: Zero Lower Bound
const nominalRate = ref<number>(0)
const expectedInflation = ref<number>(2)
const zlb = computed(() => calculateZlbRealRate(nominalRate.value, expectedInflation.value))

// Tab 3: Stock market scenario
const stockScenario = ref<'boom' | 'crash' | 'hike'>('crash')

function onInteract() {
  emit('complete')
}

function resetDefaults() {
  mdShock.value = 200
  nominalRate.value = 0
  expectedInflation.value = 2
  stockScenario.value = 'crash'
}
</script>

<template>
  <section
    id="sec-rate-target-zlb"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="secondary" variant="subtle" size="sm">進階實務 · 央行操作</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Rate Targets, Zero Lower Bound & Stock Market</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          利率目標、零利率下限與股市連動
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

    <div class="mt-4 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 當利率降到 0% 降無可降，或股市單日暴跌 22% 時
      </div>
      新聞裡很少聽到「央行今天決定印鈔 300 億」，而是常聽到「央行宣布降息 1 碼」。為什麼現代央行偏好釘住<strong>短期利率目標（聯邦資金利率）</strong>？
      而當嚴重危機爆發、利率已經降到接近 0% 的地板時，央行又該如何避免經濟掉進「流動性陷阱」？透過下方三個實務沙盒逐一拆解。
    </div>

    <div class="mt-5">
      <UTabs
        v-model="activeTab"
        :items="tabs"
        color="primary"
        variant="pill"
        @update:model-value="onInteract"
      />
    </div>

    <!-- Tab 1: Interest-Rate Target vs Fixed MS -->
    <div v-if="activeTab === 'target'" class="mt-5 space-y-4">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <label class="text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-200">
            突發貨幣需求衝擊（ΔMD）
          </label>
          <UBadge :color="mdShock > 0 ? 'error' : mdShock < 0 ? 'primary' : 'neutral'" variant="solid" size="sm">
            {{ mdShock > 0 ? `+$${mdShock}B（現金需求暴增）` : mdShock < 0 ? `-$${Math.abs(mdShock)}B（現金需求驟減）` : '無衝擊 ($0B)' }}
          </UBadge>
        </div>
        <USlider
          v-model="mdShock"
          :min="-250"
          :max="250"
          :step="50"
          color="primary"
          @update:model-value="onInteract"
        />
        <div class="flex flex-wrap gap-2">
          <UButton size="xs" variant="soft" color="error" @click="mdShock = 200; onInteract()">
            假期現金需求暴增 (+$200B)
          </UButton>
          <UButton size="xs" variant="soft" color="warning" @click="mdShock = 250; onInteract()">
            ATM 系統故障囤現 (+$250B)
          </UButton>
          <UButton size="xs" variant="soft" color="primary" @click="mdShock = -200; onInteract()">
            行動支付普及少帶現金 (-$200B)
          </UButton>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-4 space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm font-bold text-rose-900 dark:text-rose-200">策略 A：固定貨幣供給 ($1000B)</span>
            <UBadge color="error" variant="subtle" size="xs">波動外溢</UBadge>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div class="rounded-lg bg-white dark:bg-stone-900 p-2.5 border border-rose-100 dark:border-rose-900/60">
              <div class="text-xs text-stone-500 dark:text-stone-400">市場利率變為</div>
              <div class="text-base font-bold text-rose-700 dark:text-rose-300">{{ regime.fixedMsRate }}%</div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 p-2.5 border border-rose-100 dark:border-rose-900/60">
              <div class="text-xs text-stone-500 dark:text-stone-400">總合需求意外偏移</div>
              <div class="text-base font-bold text-rose-700 dark:text-rose-300">
                {{ regime.fixedMsOutputDelta > 0 ? '+' : '' }}${{ regime.fixedMsOutputDelta }}B
              </div>
            </div>
          </div>
          <p class="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
            貨幣供給僵硬不動，導致日常現金需求波動直接衝擊市場利率與企業投資，引發不必要的景氣震盪。
          </p>
        </div>

        <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm font-bold text-emerald-900 dark:text-emerald-200">策略 B：釘住利率目標 (5.0%)</span>
            <UBadge color="success" variant="subtle" size="xs">自動吸收波動</UBadge>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div class="rounded-lg bg-white dark:bg-stone-900 p-2.5 border border-emerald-100 dark:border-emerald-900/60">
              <div class="text-xs text-stone-500 dark:text-stone-400">央行自動調整 MS 至</div>
              <div class="text-base font-bold text-emerald-700 dark:text-emerald-300">${{ regime.rateTargetMs }}B</div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 p-2.5 border border-emerald-100 dark:border-emerald-900/60">
              <div class="text-xs text-stone-500 dark:text-stone-400">總合需求偏移</div>
              <div class="text-base font-bold text-emerald-700 dark:text-emerald-300">$0B（完全穩定）</div>
            </div>
          </div>
          <p class="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
            央行承諾透過公開市場買賣公債來維持 5% 利率目標，等於自動吸收每日貨幣需求波動，守住總合需求穩定。
          </p>
        </div>
      </div>
    </div>

    <!-- Tab 2: Zero Lower Bound & Liquidity Trap -->
    <div v-else-if="activeTab === 'zlb'" class="mt-5 space-y-4">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div class="lg:col-span-6 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label class="text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-200">
                央行名目利率目標（Nominal Rate, i）
              </label>
              <UBadge :color="zlb.atZeroLowerBound ? 'error' : 'primary'" variant="solid" size="sm">
                {{ zlb.nominalRate.toFixed(1) }}% {{ zlb.atZeroLowerBound ? '（觸及零下限！）' : '' }}
              </UBadge>
            </div>
            <USlider
              v-model="nominalRate"
              :min="0"
              :max="6"
              :step="0.5"
              color="primary"
              @update:model-value="onInteract"
            />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label class="text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-200">
                市場預期通膨率（Expected Inflation, πᵉ）
              </label>
              <UBadge color="secondary" variant="solid" size="sm">
                {{ zlb.expectedInflation.toFixed(1) }}%
              </UBadge>
            </div>
            <USlider
              v-model="expectedInflation"
              :min="0"
              :max="4"
              :step="0.5"
              color="secondary"
              @update:model-value="onInteract"
            />
          </div>

          <div class="flex flex-wrap gap-2 pt-2 border-t border-stone-200 dark:border-stone-800">
            <UButton size="xs" variant="soft" color="error" @click="nominalRate = 0; expectedInflation = 0; onInteract()">
              0% 通膨陷入陷阱
            </UButton>
            <UButton size="xs" variant="soft" color="success" @click="nominalRate = 0; expectedInflation = 4; onInteract()">
              4% 通膨創造 -4% 實質利率
            </UButton>
          </div>
        </div>

        <div class="lg:col-span-6 min-w-0 space-y-3">
          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
              <div class="text-xs text-stone-500 dark:text-stone-400">實質利率 r = i − πᵉ</div>
              <div
                class="text-xl font-bold mt-1"
                :class="zlb.realRate < 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-stone-900 dark:text-stone-100'"
              >
                {{ zlb.realRate > 0 ? '+' : '' }}{{ zlb.realRate.toFixed(1) }}%
              </div>
            </div>
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
              <div class="text-xs text-stone-500 dark:text-stone-400">最低可達實質利率</div>
              <div class="text-xl font-bold text-indigo-700 dark:text-indigo-300 mt-1">
                {{ zlb.minAchievableRealRate.toFixed(1) }}%
              </div>
            </div>
          </div>

          <UAlert
            :color="zlb.atZeroLowerBound && zlb.realRate >= 0 ? 'error' : 'success'"
            variant="soft"
            :icon="zlb.atZeroLowerBound && zlb.realRate >= 0 ? 'i-lucide-alert-triangle' : 'i-lucide-check-circle-2'"
            :title="zlb.atZeroLowerBound && zlb.realRate >= 0 ? '流動性陷阱風險（Liquidity Trap）' : '仍有空間壓低實質借貸成本'"
            :description="zlb.atZeroLowerBound && zlb.realRate >= 0
              ? '名目利率無法跌破 0%（否則大家寧可抱現金也不放款），在 0% 通膨下實質利率也卡在 0%，傳統降息工具失去威力。'
              : `即使名目利率貼近 0%，只要市場維持 ${zlb.expectedInflation.toFixed(1)}% 的溫和預期通膨，央行就能把實質利率壓到最低 ${zlb.minAchievableRealRate.toFixed(1)}%，重新點燃企業投資意願。`"
          />

          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5 text-xs text-stone-700 dark:text-stone-300 space-y-1.5">
            <div class="font-bold text-stone-900 dark:text-stone-100">突破零利率下限的兩大非傳統武器：</div>
            <p><strong>1. 前瞻指引提高通膨預期：</strong>承諾未來長期維持寬鬆，推升 πᵉ 以壓低實質利率。</p>
            <p><strong>2. 量化寬鬆（Quantitative Easing, QE）：</strong>央行跳過短期公債，直接大舉收購房貸抵押債券與企業債，壓低長期借貸利率並擴張銀行準備金。</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 3: Fed & Stock Market -->
    <div v-else class="mt-5 space-y-4">
      <div class="flex flex-wrap gap-2">
        <UButton
          size="sm"
          :variant="stockScenario === 'crash' ? 'solid' : 'soft'"
          color="error"
          @click="stockScenario = 'crash'; onInteract()"
        >
          情境 1：1987 黑色星期一崩盤 (-22.6%)
        </UButton>
        <UButton
          size="sm"
          :variant="stockScenario === 'boom' ? 'solid' : 'soft'"
          color="warning"
          @click="stockScenario = 'boom'; onInteract()"
        >
          情境 2：1990 年代末股市狂潮 (4 倍大漲)
        </UButton>
        <UButton
          size="sm"
          :variant="stockScenario === 'hike' ? 'solid' : 'soft'"
          color="primary"
          @click="stockScenario = 'hike'; onInteract()"
        >
          反向影響：為什麼央行升息常讓股市下跌？
        </UButton>
      </div>

      <div v-if="stockScenario === 'crash'" class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-4 space-y-2 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
        <div class="font-bold text-rose-900 dark:text-rose-200">股市重挫 → 央行緊急降息救火</div>
        <p>
          1987 年 10 月 19 日單日股價暴跌 <strong>22.6%</strong>。家庭財富縮水會抑制消費，企業發股籌資也變困難，總合需求面臨急凍風險。
          央行迅速買債注入流動性，將聯邦資金利率由 10 月初的 <strong>7.7%</strong> 壓低至月底的 <strong>6.6%</strong>，成功穩住信心並避開經濟衰退（反觀 2008–2009 年金融危機跌幅過深，光靠降息仍不足以避免嚴重衰退）。
        </p>
      </div>

      <div v-else-if="stockScenario === 'boom'" class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-4 space-y-2 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
        <div class="font-bold text-amber-900 dark:text-amber-200">股市狂飆 → 央行維持較高利率降溫</div>
        <p>
          1990 年代股市大漲約四倍，財富效應推升消費、高股價吸引企業發行新股大舉投資，總合需求面臨過熱與通膨風險。
          央行並非針對股價本身，而是為了穩定總合需求，因此刻意將實質利率維持在歷史偏高水準，適度抵銷股市榮景帶來的擴張衝擊。
        </p>
      </div>

      <div v-else class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 space-y-2 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
        <div class="font-bold text-indigo-900 dark:text-indigo-200">華爾街盯緊央行：升息透過兩條管道壓抑股價</div>
        <ul class="list-disc pl-5 space-y-1">
          <li><strong>替代資產變誘人：</strong>利率上升讓無風險債券的報酬率提高，資金從股票流向債券。</li>
          <li><strong>企業獲利預期下修：</strong>緊縮性貨幣政策會讓總合需求降溫、企業營收與利潤減少，股票內在價值隨之縮水。</li>
        </ul>
      </div>
    </div>
  </section>
</template>
