<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  computePredatoryPricing,
  computeTyingComparison,
  formatCh17Currency
} from '~/utils/ch17Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref<string>('rpm')

const tabItems = [
  { label: '1. 維持轉售價格', value: 'rpm' },
  { label: '2. 掠奪性定價', value: 'predatory' },
  { label: '3. 搭售與微軟案', value: 'tying' }
]

// Tab 1: Resale Price Maintenance
const rpmEnabled = ref<boolean>(false)

// Tab 2: Predatory Pricing simulator
const lossPerTicket = ref<number>(50)
const demandBoostPct = ref<number>(25)
const entrantCutbackPct = ref<number>(50)

const predatory = computed(() =>
  computePredatoryPricing(80, lossPerTicket.value, demandBoostPct.value, entrantCutbackPct.value, 1000)
)

const resetPredatory = () => {
  lossPerTicket.value = 50
  demandBoostPct.value = 25
  entrantCutbackPct.value = 50
}

// Tab 3: Tying / Bundling calculator
const cityAvengers = ref<number>(15000)
const cityHamlet = ref<number>(5000)
const countryAvengers = ref<number>(5000)
const countryHamlet = ref<number>(15000)

const tying = computed(() =>
  computeTyingComparison({
    cityAvengers: cityAvengers.value,
    cityHamlet: cityHamlet.value,
    countryAvengers: countryAvengers.value,
    countryHamlet: countryHamlet.value
  })
)

const applyTyingPreset = (mode: 'discriminate' | 'worthless') => {
  if (mode === 'discriminate') {
    cityAvengers.value = 15000
    cityHamlet.value = 5000
    countryAvengers.value = 5000
    countryHamlet.value = 15000
  } else {
    cityAvengers.value = 20000
    cityHamlet.value = 0
    countryAvengers.value = 20000
    countryHamlet.value = 0
  }
  emit('complete')
}
</script>

<template>
  <section
    id="sec-antitrust"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle">公共政策 · 反托拉斯法</UBadge>
          <UBadge color="neutral" variant="soft">三大商業爭議實驗室</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          反托拉斯法與三大商業爭議實驗室
        </h2>
      </div>
    </div>

    <!-- Story Box: Illegal Phone Call -->
    <div
      class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300 space-y-2"
    >
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
        背景故事 · 一通違法的電話與反托拉斯法的誕生
      </div>
      <p>
        1980 年代初，美國航空總裁在電話裡對競爭對手布蘭尼夫航空總裁提議：「我們這樣互相削價競爭太蠢了！你明天把票價調漲 20%，我隔天早上立刻跟進，大家一起賺大錢。」
        對手總裁立刻制止：「我們不能討論價格！」並將錄音交給美國司法部，最終引發反托拉斯訴訟。
        早在 18 世紀，經濟學家亞當・史密斯就警告：「同行的人很少聚在一起，卻不以密謀對付公眾或設法漲價作結。」
      </p>
    </div>

    <!-- Antitrust Laws Overview Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-3.5 space-y-1">
        <div class="text-xs font-bold text-slate-900 dark:text-stone-100">普通法原則（Common Law）</div>
        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          法院認定競爭者之間「限產漲價」的協議違反公共利益，因此拒絕強制執行這類合約。
        </p>
      </div>
      <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-3.5 space-y-1">
        <div class="text-xs font-bold text-indigo-900 dark:text-indigo-200">1890 年《修曼反托拉斯法》</div>
        <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
          將企業間限制貿易的勾結從「無效合約」提升為<strong>刑事犯罪</strong>，連私下討論定價都違法。
        </p>
      </div>
      <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-3.5 space-y-1">
        <div class="text-xs font-bold text-emerald-900 dark:text-emerald-200">1914 年《克雷頓法》</div>
        <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
          創設<strong>三倍損害賠償（Triple Damages）</strong>制度，鼓勵受害消費者與企業主動提告舉發勾結。
        </p>
      </div>
    </div>

    <!-- Controversies Tabs -->
    <div class="space-y-4">
      <div class="text-xs sm:text-sm text-slate-600 dark:text-stone-400">
        多數人同意「直接勾結漲價」應該違法；但以下<strong>三種看似限制競爭的商業行為</strong>，卻在經濟學界與法庭上引發激烈論戰：
      </div>

      <UTabs
        v-model="activeTab"
        :items="tabItems"
        color="primary"
        @update:model-value="emit('complete')"
      />

      <!-- Tab 1: Resale Price Maintenance -->
      <div v-if="activeTab === 'rpm'" class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
              維持轉售價格（Resale Price Maintenance）
            </h3>
            <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
              假設超讚電子（Superduper）以 $100 批發藍光播放器給零售商，並規定零售商售價不得低於 $150。
            </p>
          </div>
          <div class="flex flex-wrap gap-2">
            <UButton
              size="xs"
              :color="!rpmEnabled ? 'error' : 'neutral'"
              :variant="!rpmEnabled ? 'solid' : 'outline'"
              @click="rpmEnabled = false; emit('complete')"
            >
              禁止最低售價（自由削價）
            </UButton>
            <UButton
              size="xs"
              :color="rpmEnabled ? 'success' : 'neutral'"
              :variant="rpmEnabled ? 'solid' : 'outline'"
              @click="rpmEnabled = true; emit('complete')"
            >
              允許維持轉售價格（$150 底價）
            </UButton>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            class="rounded-xl border p-4 space-y-2 transition-colors"
            :class="rpmEnabled ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/30' : 'border-rose-300 dark:border-rose-700 bg-rose-50/50 dark:bg-rose-950/30'"
          >
            <div class="text-xs font-bold uppercase tracking-wider" :class="rpmEnabled ? 'text-emerald-800 dark:text-emerald-300' : 'text-rose-800 dark:text-rose-300'">
              實體專業展示店（提供試用與專業解說）
            </div>
            <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
              <template v-if="!rpmEnabled">
                花大錢裝潢展間、聘請懂技術的店員幫顧客介紹功能，但顧客體驗完卻轉頭去折扣店買 $115 的便宜貨！展示店因<strong>搭便車問題（Free-Rider Problem）</strong>虧錢，最後乾脆撤掉專業服務。
              </template>
              <template v-else>
                所有零售商售價一致為 $150，消費者不再只是來「白嫖體驗」，展示店能安心投資舒適展間與專業人員，用更棒的服務贏得顧客！
              </template>
            </p>
          </div>

          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-2">
            <div class="text-xs font-bold text-slate-900 dark:text-stone-100">為何許多經濟學家替「維持轉售價格」辯護？</div>
            <ul class="text-xs text-slate-700 dark:text-stone-300 space-y-1.5 list-disc pl-4 leading-relaxed">
              <li>
                <strong>製造商沒有動機幫零售商組卡特爾</strong>：若製造商真有市場力，直接提高批發價就能賺錢；零售商若變成卡特爾反而會減少總銷量，害製造商少賺。
              </li>
              <li>
                <strong>解決服務搭便車問題</strong>：優質的展售解說對同品牌零售商而言就像公共財，固定最低售價能促使零售商改以「服務品質」競爭。
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Tab 2: Predatory Pricing -->
      <div v-if="activeTab === 'predatory'" class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
              掠奪性定價（Predatory Pricing）：野狼航空 vs. 走鵑快線
            </h3>
            <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
              原本獨占航線的野狼航空（80% 市占）為了把新進的走鵑快線（20% 市占）逼出市場，決定賠本大砍票價——誰會先撐不住？
            </p>
          </div>
          <UButton size="xs" variant="soft" color="neutral" icon="i-lucide-rotate-ccw" @click="resetPredatory">
            重設參數
          </UButton>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div class="lg:col-span-5 min-w-0 space-y-3 bg-white dark:bg-stone-900 rounded-xl border border-stone-200 dark:border-stone-800 p-4">
            <div class="space-y-1.5">
              <div class="flex justify-between text-xs">
                <span class="font-medium text-slate-700 dark:text-stone-300">每張機票賠本金額（低於成本）</span>
                <span class="font-mono font-bold text-rose-700 dark:text-rose-300">${{ lossPerTicket }}</span>
              </div>
              <USlider v-model="lossPerTicket" :min="10" :max="100" :step="5" color="error" class="w-full" @update:model-value="emit('complete')" />
            </div>

            <div class="space-y-1.5">
              <div class="flex justify-between text-xs">
                <span class="font-medium text-slate-700 dark:text-stone-300">低價吸引的新增旅客幅度</span>
                <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">+{{ demandBoostPct }}%</span>
              </div>
              <USlider v-model="demandBoostPct" :min="0" :max="50" :step="5" color="primary" class="w-full" @update:model-value="emit('complete')" />
            </div>

            <div class="space-y-1.5">
              <div class="flex justify-between text-xs">
                <span class="font-medium text-slate-700 dark:text-stone-300">走鵑快線（獵物）暫時減班比例</span>
                <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">−{{ entrantCutbackPct }}%</span>
              </div>
              <USlider v-model="entrantCutbackPct" :min="0" :max="80" :step="10" color="success" class="w-full" @update:model-value="emit('complete')" />
            </div>
          </div>

          <div class="lg:col-span-7 min-w-0 space-y-3">
            <div class="grid grid-cols-2 gap-3">
              <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/35 p-3.5">
                <div class="text-xs text-rose-800 dark:text-rose-300 font-semibold">野狼航空（掠奪者）虧損</div>
                <div class="text-xl font-bold font-mono text-rose-900 dark:text-rose-200 mt-0.5">
                  −{{ formatCh17Currency(predatory.incumbentLoss) }}
                </div>
                <div class="text-[11px] text-rose-700 dark:text-rose-300 mt-1">
                  被迫載運 {{ predatory.incumbentPassengers }} 位賠本旅客
                </div>
              </div>
              <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/35 p-3.5">
                <div class="text-xs text-emerald-800 dark:text-emerald-300 font-semibold">走鵑快線（新進者）虧損</div>
                <div class="text-xl font-bold font-mono text-emerald-900 dark:text-emerald-200 mt-0.5">
                  −{{ formatCh17Currency(predatory.entrantLoss) }}
                </div>
                <div class="text-[11px] text-emerald-700 dark:text-emerald-300 mt-1">
                  減班後僅載運 {{ predatory.entrantPassengers }} 位旅客
                </div>
              </div>
            </div>

            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 space-y-2">
              <div class="flex flex-wrap justify-between text-xs font-semibold">
                <span class="text-rose-700 dark:text-rose-300">野狼承擔總虧損比例：{{ predatory.incumbentLossSharePct.toFixed(1) }}%</span>
                <span class="text-emerald-700 dark:text-emerald-300">走鵑承擔：{{ (100 - predatory.incumbentLossSharePct).toFixed(1) }}%</span>
              </div>
              <div class="h-3.5 w-full rounded-full bg-emerald-100 dark:bg-emerald-950/60 overflow-hidden flex">
                <div
                  class="bg-rose-500 h-full transition-all duration-200"
                  :style="{ width: `${predatory.incumbentLossSharePct}%` }"
                />
                <div
                  class="bg-emerald-500 h-full transition-all duration-200"
                  :style="{ width: `${100 - predatory.incumbentLossSharePct}%` }"
                />
              </div>
              <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
                就像卡通裡的野狼與走鵑一樣，<strong>掠奪者往往比獵物傷得更重</strong>！降價吸引更多客人，逼得大公司必須加開更多賠錢航班，而小公司卻可以暫時縮減班次度過寒冬。這也是為何許多經濟學家懷疑掠奪性定價在現實中很難真正獲利，且法院極難分辨「惡意掠奪」與「良性降價競爭」。
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Tab 3: Tying & Microsoft Case -->
      <div v-if="activeTab === 'tying'" class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
              搭售（Tying）：擴張獨占力，還是聰明的價格歧視？
            </h3>
            <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
              電影公司發行《復仇者聯盟》與《哈姆雷特》，比較「分開授權」與「綑綁搭售」的總收益。
            </p>
          </div>
          <div class="flex flex-wrap gap-2">
            <UButton size="xs" color="primary" variant="soft" @click="applyTyingPreset('discriminate')">
              預設一：互補偏好（價格歧視）
            </UButton>
            <UButton size="xs" color="neutral" variant="outline" @click="applyTyingPreset('worthless')">
              預設二：強片搭零價值冷門片
            </UButton>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div class="lg:col-span-6 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-white dark:bg-stone-900 p-3.5 space-y-3">
              <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300">城市戲院願付價格</div>
              <div class="space-y-1">
                <div class="flex justify-between text-xs">
                  <span>復仇者聯盟</span>
                  <span class="font-mono font-bold">{{ formatCh17Currency(cityAvengers) }}</span>
                </div>
                <USlider v-model="cityAvengers" :min="0" :max="25000" :step="1000" color="primary" class="w-full" @update:model-value="emit('complete')" />
              </div>
              <div class="space-y-1">
                <div class="flex justify-between text-xs">
                  <span>哈姆雷特</span>
                  <span class="font-mono font-bold">{{ formatCh17Currency(cityHamlet) }}</span>
                </div>
                <USlider v-model="cityHamlet" :min="0" :max="25000" :step="1000" color="secondary" class="w-full" @update:model-value="emit('complete')" />
              </div>
              <div class="text-xs text-slate-500 dark:text-stone-400 pt-1 border-t border-stone-100 dark:border-stone-800/80">
                兩片合計願付：<strong class="font-mono text-slate-800 dark:text-stone-200">{{ formatCh17Currency(cityAvengers + cityHamlet) }}</strong>
              </div>
            </div>

            <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-white dark:bg-stone-900 p-3.5 space-y-3">
              <div class="text-xs font-bold text-amber-800 dark:text-amber-300">鄉村戲院願付價格</div>
              <div class="space-y-1">
                <div class="flex justify-between text-xs">
                  <span>復仇者聯盟</span>
                  <span class="font-mono font-bold">{{ formatCh17Currency(countryAvengers) }}</span>
                </div>
                <USlider v-model="countryAvengers" :min="0" :max="25000" :step="1000" color="primary" class="w-full" @update:model-value="emit('complete')" />
              </div>
              <div class="space-y-1">
                <div class="flex justify-between text-xs">
                  <span>哈姆雷特</span>
                  <span class="font-mono font-bold">{{ formatCh17Currency(countryHamlet) }}</span>
                </div>
                <USlider v-model="countryHamlet" :min="0" :max="25000" :step="1000" color="secondary" class="w-full" @update:model-value="emit('complete')" />
              </div>
              <div class="text-xs text-slate-500 dark:text-stone-400 pt-1 border-t border-stone-100 dark:border-stone-800/80">
                兩片合計願付：<strong class="font-mono text-slate-800 dark:text-stone-200">{{ formatCh17Currency(countryAvengers + countryHamlet) }}</strong>
              </div>
            </div>
          </div>

          <div class="lg:col-span-6 min-w-0 space-y-3">
            <div class="grid grid-cols-2 gap-3">
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 space-y-1">
                <div class="text-xs text-slate-500 dark:text-stone-400">最佳「分開定價」總收益</div>
                <div class="text-xl font-bold font-mono text-slate-900 dark:text-stone-100">
                  {{ formatCh17Currency(tying.separateTotalRevenue) }}
                </div>
                <div class="text-[11px] text-slate-600 dark:text-stone-400">
                  復仇者定價 {{ formatCh17Currency(tying.separatePriceAvengers) }}｜哈姆雷特定價 {{ formatCh17Currency(tying.separatePriceHamlet) }}
                </div>
              </div>
              <div
                class="rounded-xl border p-3.5 space-y-1"
                :class="tying.isBundlingBetter ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/35' : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900'"
              >
                <div class="text-xs text-emerald-800 dark:text-emerald-300 font-medium">最佳「綑綁搭售」總收益</div>
                <div class="text-xl font-bold font-mono text-emerald-900 dark:text-emerald-200">
                  {{ formatCh17Currency(tying.bundleRevenue) }}
                </div>
                <div class="text-[11px] text-emerald-700 dark:text-emerald-300">
                  套票定價 {{ formatCh17Currency(tying.bundlePrice) }}（賣出 {{ tying.bundleSalesCount }} 套）
                </div>
              </div>
            </div>

            <UAlert
              :color="tying.isBundlingBetter ? 'success' : 'warning'"
              variant="soft"
              :icon="tying.isBundlingBetter ? 'i-lucide-layers' : 'i-lucide-info'"
              :title="
                tying.isBundlingBetter
                  ? `搭售多賺 ${formatCh17Currency(tying.revenueGain)}！這是「價格歧視」而非憑空變出市場力`
                  : '搭售並未增加收益（+$0）：強塞零價值商品無法提高顧客總願付價格'
              "
              description="若兩家戲院對兩部片偏好相反，搭售能讓定價更貼近各自總願付價格；但若冷門片價值為 $0，強迫搭售根本無法讓戲院多掏半毛錢。"
            />
          </div>
        </div>

        <!-- Microsoft case summary -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-2 text-xs sm:text-sm">
          <div class="font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
            <UIcon name="i-lucide-monitor" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            世紀案例：微軟（Microsoft）Windows 內建瀏覽器反托拉斯案
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
            <div class="rounded-lg bg-rose-50/60 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/70 p-3">
              <div class="font-bold text-rose-900 dark:text-rose-200 mb-1">政府檢方主張</div>
              Windows 掌握超過 80% 個人電腦市占，把 IE 瀏覽器綁進作業系統屬於不當搭售，會將作業系統獨占力擴張至瀏覽器市場、阻礙對手創新。
            </div>
            <div class="rounded-lg bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/70 p-3">
              <div class="font-bold text-indigo-900 dark:text-indigo-200 mb-1">微軟辯護與結局</div>
              把新功能整合進產品是科技演進的自然趨勢（就像汽車內建冷氣與音響），且 Windows 售價僅約 $50，面對 Mac 與 Linux 競爭。初審曾判拆分微軟，但上訴推翻後於 2002 年和解，允許保留內建瀏覽器但須遵守行為規範。
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- NCAA Buyer-side Cartel Note -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-1.5">
      <div class="font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
        <UIcon name="i-lucide-trophy" class="w-4 h-4 text-amber-600 dark:text-amber-400" />
        延伸思辨：買方也能組成卡特爾？大學體育聯盟（NCAA）的爭議
      </div>
      <p class="leading-relaxed">
        卡特爾不只發生在賣家之間！評論界長期質疑美國大學體育協會（NCAA）以「維護業餘精神」為名，集體限制各校能給予學生運動員的津貼與多年期獎學金，本質上如同買方勾結壓低球員報酬。
        雖然體育聯盟需要一定程度的協調（例如排定賽程），但當規則從「協調賽事」延伸到「壓抑運動員待遇」時，便會踩到反托拉斯法的紅線。
      </p>
    </div>
  </section>
</template>
