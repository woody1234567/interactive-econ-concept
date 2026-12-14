<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  BASE_INTEREST_RATE,
  BASE_MONEY_SUPPLY,
  calculateMoneyMarket
} from '~/utils/ch34Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const testRate = ref<number>(7)
const theoryTab = ref<string>('short-run')

const theoryTabs = [
  { label: '短期：流動性偏好理論', value: 'short-run', icon: 'i-lucide-zap' },
  { label: '長期：可貸資金理論', value: 'long-run', icon: 'i-lucide-landmark' }
]

const mm = computed(() =>
  calculateMoneyMarket({
    moneySupply: BASE_MONEY_SUPPLY,
    testRate: testRate.value
  })
)

function onInteract() {
  emit('complete')
}

function setPresetRate(val: number) {
  testRate.value = val
  emit('complete')
}

function resetDefaults() {
  testRate.value = 7
  theoryTab.value = 'short-run'
}

// SVG coordinate mapping for Money Market (viewBox 0 0 420 280)
const plot = { left: 62, right: 392, top: 24, bottom: 232 }
const maxM = 1600
const maxR = 12

function mapX(m: number): number {
  const clamped = Math.max(0, Math.min(maxM, m))
  return plot.left + (clamped / maxM) * (plot.right - plot.left)
}

function mapY(r: number): number {
  const clamped = Math.max(0, Math.min(maxR, r))
  return plot.bottom - (clamped / maxR) * (plot.bottom - plot.top)
}

// MD line endpoints: M_d = 1500 - 100 * r -> at r = 11, M = 400; at r = 0.5, M = 1450
const mdLine = computed(() => ({
  x1: mapX(400),
  y1: mapY(11),
  x2: mapX(1450),
  y2: mapY(0.5)
}))
</script>

<template>
  <section
    id="sec-liquidity-preference"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">核心概念 · 短期利率決定</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Theory of Liquidity Preference</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          流動性偏好與貨幣市場均衡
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

    <!-- Self-contained Background Story -->
    <div class="mt-4 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 央行決策委員的開場難題
      </div>
      想像你是中央銀行利率決策委員會的新成員，剛在新聞上得知國會與政府達成共識，準備提高全國稅率。
      加稅可能讓家庭縮減消費，這時央行該「增加貨幣供給降息」、「縮減貨幣供給升息」，還是「按兵不動」？
      要看懂貨幣政策如何左右整體經濟，第一步就是理解凱因斯（John Maynard Keynes）提出的<strong>流動性偏好理論（Theory of Liquidity Preference）</strong>：短期內，市場利率是由「貨幣供給」與「貨幣需求」共同決定的。
    </div>

    <!-- Interactive Money Market Lab -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Controls & Diagnostics -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label class="text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-200">
                測試市場利率（Interest Rate, r）
              </label>
              <UBadge color="primary" variant="solid" size="sm">
                {{ testRate.toFixed(1) }}%
              </UBadge>
            </div>
            <USlider
              v-model="testRate"
              :min="1"
              :max="10"
              :step="0.5"
              color="primary"
              @update:model-value="onInteract"
            />
            <div class="mt-3 flex flex-wrap gap-2">
              <UButton size="xs" variant="soft" color="warning" @click="setPresetRate(7)">
                高於均衡 (7%)
              </UButton>
              <UButton size="xs" variant="soft" color="success" @click="setPresetRate(5)">
                均衡利率 (5%)
              </UButton>
              <UButton size="xs" variant="soft" color="error" @click="setPresetRate(3)">
                低於均衡 (3%)
              </UButton>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3 pt-2 border-t border-stone-200 dark:border-stone-800">
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
              <div class="text-xs text-stone-500 dark:text-stone-400">央行固定貨幣供給 (MS)</div>
              <div class="text-base font-bold text-amber-700 dark:text-amber-300 mt-0.5">
                ${{ mm.moneySupply }}B
              </div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
              <div class="text-xs text-stone-500 dark:text-stone-400">民眾想持有的貨幣量 (MD)</div>
              <div class="text-base font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">
                ${{ mm.moneyDemandedAtTestRate }}B
              </div>
            </div>
          </div>
        </div>

        <UAlert
          v-if="mm.status === 'surplus'"
          color="warning"
          variant="soft"
          icon="i-lucide-trending-down"
          title="貨幣過剩（Surplus of Money）→ 利率向下調整"
          :description="`在 ${testRate.toFixed(1)}% 的高利率下，持有現金的機會成本太高，民眾只想持有 $${mm.moneyDemandedAtTestRate}B，比央行供給少了 $${Math.abs(mm.excessMoney)}B。大家把多餘現金拿去買生息債券或定存，債券發行人與銀行趁機壓低利率，推動利率往 ${BASE_INTEREST_RATE}% 回落。`"
        />
        <UAlert
          v-else-if="mm.status === 'shortage'"
          color="error"
          variant="soft"
          icon="i-lucide-trending-up"
          title="貨幣短缺（Shortage of Money）→ 利率向上調整"
          :description="`在 ${testRate.toFixed(1)}% 的低利率下，持有現金很划算，民眾想持有 $${mm.moneyDemandedAtTestRate}B，超出央行供給 $${Math.abs(mm.excessMoney)}B。大家拋售債券換現金，發行人必須提高利率才能吸引買家，推動利率往 ${BASE_INTEREST_RATE}% 上升。`"
        />
        <UAlert
          v-else
          color="success"
          variant="soft"
          icon="i-lucide-check-circle-2"
          title="貨幣市場達成均衡（Equilibrium Interest Rate）"
          :description="`利率正好落在 ${mm.equilibriumRate}%，民眾願意持有的貨幣量（$${mm.moneyDemandedAtTestRate}B）與央行決定的貨幣供給完全相等，市場不再有調整壓力。`"
        />

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
          <strong class="text-stone-800 dark:text-stone-200">為什麼不用區分名目與實質利率？</strong>
          名目利率 = 實質利率 + 預期通膨率。短期內人們的預期通膨通常相當穩定，因此當名目利率上升或下降時，實質利率也會朝<strong>相同方向</strong>同步變動。
        </div>
      </div>

      <!-- Money Market SVG -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="text-xs font-semibold text-stone-700 dark:text-stone-300">貨幣市場均衡圖（Money Market）</span>
          <span class="text-xs text-stone-500 dark:text-stone-400">MS 垂直固定 · MD 負斜率</span>
        </div>
        <svg
          viewBox="0 0 420 280"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="貨幣市場供需與利率調整圖"
        >
          <!-- Grid lines -->
          <line
            v-for="rTick in [2, 4, 6, 8, 10]"
            :key="`grid-r-${rTick}`"
            :x1="plot.left"
            :y1="mapY(rTick)"
            :x2="plot.right"
            :y2="mapY(rTick)"
            stroke="var(--econ-svg-grid)"
            stroke-dasharray="3 3"
          />

          <!-- Axes -->
          <line :x1="plot.left" :y1="plot.top" :x2="plot.left" :y2="plot.bottom" stroke="var(--econ-svg-axis)" stroke-width="2" />
          <line :x1="plot.left" :y1="plot.bottom" :x2="plot.right" :y2="plot.bottom" stroke="var(--econ-svg-axis)" stroke-width="2" />

          <!-- Axis Labels -->
          <text :x="plot.left - 8" :y="plot.top - 6" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-text)">
            利率 r (%)
          </text>
          <text :x="plot.right" :y="plot.bottom + 36" text-anchor="end" font-size="11" font-weight="700" fill="var(--econ-svg-text)">
            貨幣數量 ($B)
          </text>

          <!-- Y Ticks -->
          <g v-for="rTick in [0, 3, 5, 7, 10]" :key="`yt-${rTick}`">
            <text
              :x="plot.left - 10"
              :y="mapY(rTick) + 4"
              text-anchor="end"
              font-size="11"
              fill="var(--econ-svg-muted)"
            >
              {{ rTick }}%
            </text>
          </g>

          <!-- X Ticks -->
          <g v-for="mTick in [400, 800, 1000, 1200, 1500]" :key="`xt-${mTick}`">
            <text
              :x="mapX(mTick)"
              :y="plot.bottom + 18"
              text-anchor="middle"
              font-size="11"
              :font-weight="mTick === 1000 ? '700' : '400'"
              :fill="mTick === 1000 ? '#b45309' : '#57534e'"
            >
              {{ mTick }}
            </text>
          </g>

          <!-- Vertical Money Supply (MS) -->
          <line
            :x1="mapX(mm.moneySupply)"
            :y1="plot.top + 8"
            :x2="mapX(mm.moneySupply)"
            :y2="plot.bottom"
            stroke="#d97706"
            stroke-width="3"
          />
          <text
            :x="mapX(mm.moneySupply) + 6"
            :y="plot.top + 20"
            font-size="11"
            font-weight="700"
            fill="var(--econ-svg-amber-text)"
          >
            貨幣供給 MS
          </text>

          <!-- Downward Money Demand (MD) -->
          <line
            :x1="mdLine.x1"
            :y1="mdLine.y1"
            :x2="mdLine.x2"
            :y2="mdLine.y2"
            stroke="#4f46e5"
            stroke-width="3"
          />
          <text
            :x="mdLine.x2 - 4"
            :y="mdLine.y2 - 10"
            text-anchor="end"
            font-size="11"
            font-weight="700"
            fill="var(--econ-svg-indigo-text)"
          >
            貨幣需求 MD
          </text>

          <!-- Equilibrium Reference Line & Point -->
          <line
            :x1="plot.left"
            :y1="mapY(mm.equilibriumRate)"
            :x2="mapX(mm.moneySupply)"
            :y2="mapY(mm.equilibriumRate)"
            stroke="#10b981"
            stroke-width="1.5"
            stroke-dasharray="4 4"
          />
          <circle
            :cx="mapX(mm.moneySupply)"
            :cy="mapY(mm.equilibriumRate)"
            r="5.5"
            fill="#10b981"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="2"
          />
          <text
            :x="mapX(mm.moneySupply) + 10"
            :y="mapY(mm.equilibriumRate) - 6"
            font-size="11"
            font-weight="700"
            fill="var(--econ-svg-emerald-text)"
          >
            均衡 E (5%)
          </text>

          <!-- Current Test Rate Line & Excess Highlight -->
          <g v-if="mm.status !== 'equilibrium'">
            <line
              :x1="plot.left"
              :y1="mapY(testRate)"
              :x2="Math.max(mapX(mm.moneySupply), mapX(mm.moneyDemandedAtTestRate))"
              :y2="mapY(testRate)"
              :stroke="mm.status === 'surplus' ? '#d97706' : '#e11d48'"
              stroke-width="1.8"
              stroke-dasharray="4 3"
            />
            <!-- Excess segment -->
            <line
              :x1="mapX(mm.moneySupply)"
              :y1="mapY(testRate)"
              :x2="mapX(mm.moneyDemandedAtTestRate)"
              :y2="mapY(testRate)"
              :stroke="mm.status === 'surplus' ? '#f59e0b' : '#f43f5e'"
              stroke-width="5"
              stroke-linecap="round"
            />
            <!-- Vertical guide from MD point to x-axis -->
            <line
              :x1="mapX(mm.moneyDemandedAtTestRate)"
              :y1="mapY(testRate)"
              :x2="mapX(mm.moneyDemandedAtTestRate)"
              :y2="plot.bottom"
              stroke="#6366f1"
              stroke-width="1.5"
              stroke-dasharray="3 3"
            />
            <circle
              :cx="mapX(mm.moneyDemandedAtTestRate)"
              :cy="mapY(testRate)"
              r="5"
              fill="#4f46e5"
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="1.8"
            />
            <text
              :x="(mapX(mm.moneySupply) + mapX(mm.moneyDemandedAtTestRate)) / 2"
              :y="mapY(testRate) - 10"
              text-anchor="middle"
              font-size="11"
              font-weight="700"
              :fill="mm.status === 'surplus' ? '#b45309' : '#be123c'"
            >
              {{ mm.status === 'surplus' ? `過剩 $${mm.excessMoney}B` : `短缺 $${Math.abs(mm.excessMoney)}B` }}
            </text>
          </g>
        </svg>
      </div>
    </div>

    <!-- Reconciling Short-Run vs Long-Run Interest Rate Theories -->
    <div class="mt-6 pt-5 border-t border-stone-200 dark:border-stone-800">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
        <div>
          <h3 class="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
            觀念對照：短期利率 vs. 長期利率是如何決定的？
          </h3>
          <p class="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
            兩套利率理論並不衝突，而是分別回答「短期波動」與「長期趨勢」，因果順序正好相反。
          </p>
        </div>
      </div>

      <UTabs
        v-model="theoryTab"
        :items="theoryTabs"
        color="primary"
        variant="pill"
        @update:model-value="onInteract"
      />

      <div v-if="theoryTab === 'short-run'" class="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3.5">
          <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300 mb-1">步驟 1 · 物價水準先固定</div>
          <p class="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
            短期內（數週到數季），許多商品標價與薪資具有僵固性，物價水準無法立刻自動調整。
          </p>
        </div>
        <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3.5">
          <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300 mb-1">步驟 2 · 利率平衡貨幣市場</div>
          <p class="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
            在固定物價下，必須靠「利率」快速升降來平衡央行貨幣供給與民眾貨幣需求。
          </p>
        </div>
        <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3.5">
          <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300 mb-1">步驟 3 · 利率決定總需求與產出</div>
          <p class="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
            這個利率會影響投資與借貸意願，進而改變總合需求，使短期產出偏離長期自然水準。
          </p>
        </div>
      </div>

      <div v-else class="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-3.5">
          <div class="text-xs font-bold text-amber-800 dark:text-amber-300 mb-1">步驟 1 · 產出由生產力決定</div>
          <p class="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
            長期來看，一國產出取決於勞動、資本存量與技術水準（自然產出水準），不受貨幣數量影響。
          </p>
        </div>
        <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-3.5">
          <div class="text-xs font-bold text-amber-800 dark:text-amber-300 mb-1">步驟 2 · 利率平衡儲蓄與投資</div>
          <p class="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
            在自然產出下，實質利率由「可貸資金市場」決定，負責平衡國民儲蓄與企業投資意願。
          </p>
        </div>
        <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-3.5">
          <div class="text-xs font-bold text-amber-800 dark:text-amber-300 mb-1">步驟 3 · 物價平衡貨幣市場</div>
          <p class="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
            當產出與利率已定，長期由「物價水準」調整來平衡貨幣供需，貨幣供給增加只會等比例推升物價。
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
