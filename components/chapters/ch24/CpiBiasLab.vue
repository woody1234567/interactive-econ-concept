<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  computeBiasCompounding,
  computeSubstitutionBias,
  formatCh24Currency
} from '~/utils/ch24Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Substitution bias lab (Base: 8 apples @ $1, 2 pears @ $2 = $12)
const applePriceY2 = ref(3.0)
const pearPriceY2 = ref(1.5)
const substitutionSharePct = ref(50)

// Long-run fiscal compounding of upward bias
const biasPctPoints = ref(0.5)
const compoundingYears = ref(20)

const markInteracted = () => {
  emit('complete')
}

const resetDefaults = () => {
  applePriceY2.value = 3.0
  pearPriceY2.value = 1.5
  substitutionSharePct.value = 50
  biasPctPoints.value = 0.5
  compoundingYears.value = 20
  markInteracted()
}

const subResult = computed(() =>
  computeSubstitutionBias(applePriceY2.value, pearPriceY2.value, substitutionSharePct.value)
)

const maxBarInflation = computed(() =>
  Math.max(100, Math.abs(subResult.value.cpiInflationPct) * 1.15, Math.abs(subResult.value.actualInflationPct) * 1.15)
)

const fiscalImpact = computed(() =>
  computeBiasCompounding(20000, 2, biasPctPoints.value, compoundingYears.value)
)

const biasTabs = [
  { label: '1. 替代偏誤', value: 'substitution', icon: 'i-lucide-arrow-left-right' },
  { label: '2. 新產品問世', value: 'new-goods', icon: 'i-lucide-sparkles' },
  { label: '3. 品質變動', value: 'quality', icon: 'i-lucide-gauge' }
]
const activeBiasTab = ref('substitution')

// 5-item classification mini-challenge
interface BiasScenario {
  id: string
  text: string
  correct: 'substitution' | 'new-goods' | 'quality'
  explanation: string
}

const scenarios: BiasScenario[] = [
  {
    id: 'cell-phone',
    text: '智慧型手機問世，大幅擴展消費者的溝通與娛樂選擇',
    correct: 'new-goods',
    explanation: '新產品增加了每一美元的選擇價值，但固定購物籃無法在產品剛推出時反映生活成本下降。'
  },
  {
    id: 'airbags',
    text: '新出廠的汽車標配安全氣囊與更高燃油效率，售價僅微幅上升',
    correct: 'quality',
    explanation: '車輛品質與安全性提升使同樣金額買到更高價值，若未完全扣除品質提升，CPI 會高估漲幅。'
  },
  {
    id: 'pc-drop',
    text: '個人電腦大幅降價後，家庭紛紛多買電腦、減少其他支出',
    correct: 'substitution',
    explanation: '消費者主動轉向相對變便宜的商品，固定權重無法及時調高電腦佔比，形成替代偏誤。'
  },
  {
    id: 'raisins',
    text: '每盒葡萄乾麥片的葡萄乾份量加量，但售價維持不變',
    correct: 'quality',
    explanation: '相同價格買到更豐富美味的內容物，屬於未衡量的品質提升。'
  },
  {
    id: 'fuel-efficient',
    text: '汽油大漲價後，通勤族改開省油車或搭大眾運輸工具',
    correct: 'substitution',
    explanation: '當汽油相對變貴，消費者會透過替代行為避開高價支出，固定購物籃則假設用量不變。'
  }
]

const selectedAnswers = ref<Record<string, string>>({})
const chooseScenario = (id: string, choice: string) => {
  selectedAnswers.value[id] = choice
  markInteracted()
}
</script>

<template>
  <section id="sec-cpi-bias" class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="warning" variant="subtle" size="sm">衡量限制 · 高估偏誤</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">三大偏誤 &amp; 網路物價追蹤</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          二、為什麼 CPI 往往會「高估」真實生活成本？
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

    <!-- Self-Contained Narrative Story -->
    <div class="mt-4 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 拿著剪貼板的物價偵探與聰明的消費者
      </div>
      每個月，政府統計人員都會走訪全美 90 座城市、超過 23,000 家商店，鉅細靡遺記錄從飯店海景房到一包運動襪的價格，每年耗資逾 2 億美元。然而經濟學家卻指出：因為 CPI 採用「固定購物籃」，它往往會把生活成本的漲幅<strong class="text-slate-900 dark:text-stone-100">高估約 0.5 到 1 個百分點</strong>。理由很簡單——現實中的消費者比固定購物籃聰明得多！
    </div>

    <!-- Interactive Substitution Bias Sandbox -->
    <div class="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-4 min-w-0">
        <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
          <UIcon name="i-lucide-apple" class="w-4 h-4 text-rose-600 dark:text-rose-400" />
          互動實驗：蘋果漲價、改買水梨（替代偏誤）
        </h3>
        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          基期（第 1 年）：蘋果 $1、水梨 $2，因為蘋果便宜，家庭買 <strong>8 顆蘋果 + 2 顆水梨 = $12</strong>（共 10 顆水果）。第 2 年價格反轉，觀察固定購物籃與真實消費的差距：
        </p>

        <div class="space-y-3">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 dark:text-stone-300 mb-1">
              <span>第 2 年蘋果價格（原 $1.00）</span>
              <span class="font-bold text-rose-600 dark:text-rose-400">${{ applePriceY2.toFixed(2) }}</span>
            </div>
            <USlider
              v-model="applePriceY2"
              :min="1"
              :max="4"
              :step="0.25"
              color="error"
              @update:model-value="markInteracted"
            />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 dark:text-stone-300 mb-1">
              <span>第 2 年水梨價格（原 $2.00）</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">${{ pearPriceY2.toFixed(2) }}</span>
            </div>
            <USlider
              v-model="pearPriceY2"
              :min="1"
              :max="3"
              :step="0.25"
              color="success"
              @update:model-value="markInteracted"
            />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 dark:text-stone-300 mb-1">
              <span>消費者轉買便宜水果的替代比例</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ substitutionSharePct }}%</span>
            </div>
            <USlider
              v-model="substitutionSharePct"
              :min="0"
              :max="100"
              :step="10"
              color="primary"
              @update:model-value="markInteracted"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2 pt-2 border-t border-stone-200 dark:border-stone-800 text-xs">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">CPI 假設購買</div>
            <div class="font-bold text-slate-900 dark:text-stone-100 mt-0.5">8 蘋果 + 2 水梨</div>
            <div class="text-rose-600 dark:text-rose-400 font-semibold">${{ subResult.fixedBasketCost.toFixed(2) }}</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">消費者實際購買</div>
            <div class="font-bold text-slate-900 dark:text-stone-100 mt-0.5">
              {{ subResult.actualAppleQty.toFixed(1) }} 蘋果 + {{ subResult.actualPearQty.toFixed(1) }} 水梨
            </div>
            <div class="text-emerald-700 dark:text-emerald-300 font-semibold">${{ subResult.actualBasketCost.toFixed(2) }}</div>
          </div>
        </div>
      </div>

      <!-- SVG Comparison Chart -->
      <div class="lg:col-span-7 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
              固定購物籃 CPI 漲幅 vs. 真實生活成本漲幅
            </h3>
            <UBadge :color="subResult.overstatementPctPoints > 0.1 ? 'error' : 'success'" variant="subtle" size="sm">
              CPI 高估 {{ subResult.overstatementPctPoints.toFixed(1) }} 個百分點
            </UBadge>
          </div>

          <svg
            viewBox="0 0 460 190"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="固定購物籃 CPI 與實際生活成本漲幅比較圖"
          >
            <!-- Baseline -->
            <line x1="130" y1="24" x2="130" y2="160" stroke="var(--econ-svg-muted)" stroke-width="1.5" />

            <!-- CPI Bar -->
            <text x="122" y="64" text-anchor="end" class="fill-slate-800 dark:fill-stone-200 text-[12px] font-bold">固定籃子 CPI</text>
            <rect
              x="130"
              y="44"
              :width="Math.max(6, (Math.max(0, subResult.cpiInflationPct) / maxBarInflation) * 260)"
              height="30"
              rx="6"
              fill="#e11d48"
            />
            <text
              :x="138 + Math.max(6, (Math.max(0, subResult.cpiInflationPct) / maxBarInflation) * 260)"
              y="64"
              class="fill-rose-700 dark:fill-rose-300 text-[12px] font-extrabold"
            >
              {{ subResult.cpiInflationPct >= 0 ? '+' : '' }}{{ subResult.cpiInflationPct.toFixed(1) }}%
            </text>

            <!-- Actual Cost Bar -->
            <text x="122" y="124" text-anchor="end" class="fill-slate-800 dark:fill-stone-200 text-[12px] font-bold">實際替代後成本</text>
            <rect
              x="130"
              y="104"
              :width="Math.max(6, (Math.max(0, subResult.actualInflationPct) / maxBarInflation) * 260)"
              height="30"
              rx="6"
              fill="#10b981"
            />
            <text
              :x="138 + Math.max(6, (Math.max(0, subResult.actualInflationPct) / maxBarInflation) * 260)"
              y="124"
              class="fill-emerald-700 dark:fill-emerald-300 text-[12px] font-extrabold"
            >
              {{ subResult.actualInflationPct >= 0 ? '+' : '' }}{{ subResult.actualInflationPct.toFixed(1) }}%
            </text>

            <!-- Footer caption -->
            <text x="230" y="178" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400 text-[11px]">
              當消費者把部分支出從變貴的商品移往相對便宜的替代品時，實際成本增幅低於 CPI
            </text>
          </svg>
        </div>

        <!-- Three Biases Tabs -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 p-4">
          <UTabs v-model="activeBiasTab" :items="biasTabs" size="sm" @update:model-value="markInteracted" />
          <div class="mt-3 text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
            <template v-if="activeBiasTab === 'substitution'">
              <p>
                <strong>替代偏誤（Substitution Bias）</strong>：不同商品的漲幅不會完全一致。消費者自然會少買大漲的商品、改買漲幅較小或降價的商品。但固定購物籃假設消費者的購買比例完全僵化，因而<strong class="text-rose-600 dark:text-rose-400">高估生活成本增幅</strong>。
              </p>
            </template>
            <template v-else-if="activeBiasTab === 'new-goods'">
              <p>
                <strong>新產品問世（Introduction of New Goods）</strong>：想像你有兩張 $100 禮券，一張只能在商品稀少的小店用，一張能在品項齊全的大賣場用，你一定選大賣場——選擇變多讓每一美元更有價值。就像 2001 年 iPod 問世讓隨身聽音樂更便利，達成相同滿足感所需的金錢變少了，但固定購物籃一開始並未納入新產品，錯失這波生活成本下降。
              </p>
            </template>
            <template v-else>
              <p>
                <strong>未衡量的品質變動（Unmeasured Quality Change）</strong>：如果一款汽車今年售價不變，但馬力更強、更省油且多了安全配備，代表同樣一美元買到更好的品質，實質價格其實下降了。雖然統計機關會盡力進行品質調整，但品質很難精確量化，依然容易造成高估。
              </p>
            </template>
          </div>
        </div>
      </div>
    </div>

    <!-- Classification Mini-Game -->
    <div class="mt-6 pt-6 border-t border-stone-200 dark:border-stone-800">
      <h3 class="text-base font-bold text-slate-900 dark:text-stone-100 mb-1">
        即時分類挑戰：這五種生活現象屬於哪一種 CPI 衡量偏誤？
      </h3>
      <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 mb-3">
        點擊每個情境下方的分類按鈕，檢查你的經濟直覺：
      </p>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div
          v-for="item in scenarios"
          :key="item.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-3.5 space-y-2.5"
        >
          <div class="text-xs sm:text-sm font-semibold text-slate-900 dark:text-stone-100">
            {{ item.text }}
          </div>
          <div class="flex flex-wrap gap-1.5">
            <UButton
              v-for="opt in [
                { id: 'substitution', label: '替代偏誤' },
                { id: 'new-goods', label: '新產品問世' },
                { id: 'quality', label: '品質變動' }
              ]"
              :key="opt.id"
              size="xs"
              :color="
                selectedAnswers[item.id] === opt.id
                  ? opt.id === item.correct
                    ? 'success'
                    : 'error'
                  : 'neutral'
              "
              :variant="selectedAnswers[item.id] === opt.id ? 'solid' : 'outline'"
              @click="chooseScenario(item.id, opt.id)"
            >
              {{ opt.label }}
            </UButton>
          </div>
          <div
            v-if="selectedAnswers[item.id]"
            class="text-xs rounded-lg p-2.5 leading-relaxed"
            :class="selectedAnswers[item.id] === item.correct ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/70' : 'bg-rose-50 dark:bg-rose-950/35 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800/70'"
          >
            <strong>{{ selectedAnswers[item.id] === item.correct ? '答對了！' : '再想一下：' }}</strong>
            {{ item.explanation }}
          </div>
        </div>
      </div>
    </div>

    <!-- Policy Impact + Internet Age Inflation Tracking -->
    <div class="mt-6 pt-6 border-t border-stone-200 dark:border-stone-800 grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3 min-w-0">
        <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
          <UIcon name="i-lucide-landmark" class="w-4 h-4 text-amber-600 dark:text-amber-400" />
          為什麼 0.5%～1% 的偏誤事關重大？
        </h3>
        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          許多政府福利（如社會安全退休金）每年依 CPI 自動調漲。假設起始年給付 $20,000、真實通膨 2%，觀察 CPI 每年高估所造成的複利預算差異：
        </p>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <div class="flex justify-between text-xs text-slate-700 dark:text-stone-300 mb-1">
              <span>CPI 年高估幅度</span>
              <span class="font-bold text-rose-600 dark:text-rose-400">+{{ biasPctPoints.toFixed(1) }}%</span>
            </div>
            <USlider
              v-model="biasPctPoints"
              :min="0"
              :max="1.5"
              :step="0.1"
              color="error"
              @update:model-value="markInteracted"
            />
          </div>
          <div>
            <div class="flex justify-between text-xs text-slate-700 dark:text-stone-300 mb-1">
              <span>累積年數</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ compoundingYears }} 年</span>
            </div>
            <USlider
              v-model="compoundingYears"
              :min="5"
              :max="30"
              :step="5"
              color="primary"
              @update:model-value="markInteracted"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2 text-xs">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">按真實通膨（2%）</div>
            <div class="text-sm font-bold text-slate-900 dark:text-stone-100 mt-0.5">
              {{ formatCh24Currency(fiscalImpact.trueBenefitAfterYears) }} / 年
            </div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2.5">
            <div class="text-slate-500 dark:text-stone-400">按偏誤 CPI 調漲</div>
            <div class="text-sm font-bold text-rose-600 dark:text-rose-400 mt-0.5">
              {{ formatCh24Currency(fiscalImpact.cpiBenefitAfterYears) }} / 年
            </div>
            <div class="text-[11px] text-rose-500">
              多出 {{ formatCh24Currency(fiscalImpact.extraAnnualSpend) }}（+{{ fiscalImpact.extraPct.toFixed(1) }}%）
            </div>
          </div>
        </div>
      </div>

      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3 min-w-0">
        <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
          <UIcon name="i-lucide-globe" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          網路時代的物價監測：大數據能取代官方 CPI 嗎？
        </h3>
        <ul class="space-y-2 text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
          <li>
            <strong>MIT 十億價格計畫（Billion Prices Project, BPP）</strong>：每日自動爬取全球 300 家電商、500 萬件商品售價，即時性極高，但僅涵蓋網購商品且未依家戶支出加權。
          </li>
          <li>
            <strong>Google 物價指數</strong>：利用龐大搜尋與電商價格資料庫即時追蹤通膨與通縮訊號。
          </li>
          <li>
            <strong>核心通膨（Core Inflation）</strong>：官方另外公布剔除波動劇烈的食物與能源價格後的通膨指標，協助央行看清長期物價趨勢。
          </li>
        </ul>
        <UAlert
          color="success"
          variant="soft"
          icon="i-lucide-check-circle-2"
          title="驚人發現：新舊方法互相印證"
          description="網路大數據指數的走勢與傳統官方 CPI 高度一致，不僅驗證了傳統抽樣方法的穩健性，更提供高頻率的補充視角。"
        />
      </div>
    </div>
  </section>
</template>
