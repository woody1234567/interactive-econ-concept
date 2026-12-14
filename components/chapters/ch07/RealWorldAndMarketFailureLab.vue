<script setup lang="ts">
import {
  evaluateOrganMarket,
  evaluateParkingPricing,
  formatCurrency
} from '~/utils/ch07Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref<string>('parking')
const tabItems = [
  { label: '智慧停車計費器', value: 'parking', icon: 'i-lucide-car' },
  { label: '器官市場的兩難', value: 'organs', icon: 'i-lucide-heart-pulse' },
  { label: '市場失靈兩大前提', value: 'failure', icon: 'i-lucide-shield-alert' }
]

// Tab 1: Smart Parking Meter
const parkingRate = ref<number>(3.5)
const parkingResult = computed(() => evaluateParkingPricing(parkingRate.value))

// Tab 2: Organ Market
const organFreeMarket = ref<boolean>(false)
const organResult = computed(() => evaluateOrganMarket(0, !organFreeMarket.value))

// Tab 3: Market Failure
const selectedFailure = ref<'power' | 'externality'>('power')

function onInteract() {
  emit('complete')
}
</script>

<template>
  <section
    id="sec-real-world"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="space-y-1">
      <div class="flex flex-wrap items-center gap-2">
        <UBadge color="secondary" variant="subtle" size="sm">真實世界應用與邊界</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">價格機制 vs. 公平與市場失靈</UBadge>
      </div>
      <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
        看不見的手在現實中：路邊停車、器官移植與市場失靈
      </h2>
    </div>

    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 價格機制是萬靈丹嗎？三個真實世界的考驗
      </div>
      在市中心繞圈半小時找不到停車位、全球數以萬計等待腎臟移植的病患、以及會污染水源的農藥工廠——這三個看似無關的社會難題，背後其實都在考驗同一個問題：<strong>「什麼時候應該讓價格自由運作？什麼時候市場本身會失靈？」</strong>
    </div>

    <UTabs
      v-model="activeTab"
      :items="tabItems"
      color="primary"
      @update:model-value="onInteract"
    />

    <!-- TAB 1: Smart Parking Meter -->
    <div v-if="activeTab === 'parking'" class="space-y-4">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <div class="lg:col-span-5 min-w-0 space-y-4">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
            <div class="flex items-center justify-between">
              <label class="text-sm font-semibold text-slate-800 dark:text-stone-200">每小時路邊停車費率</label>
              <span class="text-base font-bold text-indigo-700 dark:text-indigo-300">{{ formatCurrency(parkingRate, 2) }} / 小時</span>
            </div>
            <USlider
              v-model="parkingRate"
              :min="2"
              :max="6"
              :step="0.25"
              color="primary"
              @update:model-value="onInteract"
            />
            <div class="flex flex-wrap gap-2">
              <UButton size="xs" variant="soft" color="error" @click="() => { parkingRate = 3.5; onInteract() }">
                調整前：$3.50（一位難求）
              </UButton>
              <UButton size="xs" variant="soft" color="success" @click="() => { parkingRate = 4.5; onInteract() }">
                動態調價：$4.50（理想空位）
              </UButton>
              <UButton size="xs" variant="soft" color="neutral" @click="() => { parkingRate = 6.0; onInteract() }">
                過高定價：$6.00（車位閒置）
              </UButton>
            </div>
          </div>

          <UAlert
            v-if="parkingResult.status === 'congested'"
            icon="i-lucide-alert-triangle"
            color="error"
            variant="subtle"
            title="定價偏低：嚴重擁擠與繞圈塞車"
            description="佔用率超過 90%，駕駛人平均要繞圈許久找車位，反而造成市中心多達三分之一的無謂車流、廢氣污染與併排違停。"
          />
          <UAlert
            v-else-if="parkingResult.status === 'target-zone'"
            icon="i-lucide-check-circle-2"
            color="success"
            variant="subtle"
            title="達成理想目標區間（每個街區保留 1–2 個空位）"
            description="舊金山透過感測器將熱門街區費率從 $3.50 調升至 $4.50 後，中午佔用率從 98% 降至 86%，駕駛能迅速停車、減少繞圈塞車。"
          />
          <UAlert
            v-else
            icon="i-lucide-info"
            color="warning"
            variant="subtle"
            title="定價過高：街區車位過度閒置"
            description="空位過多代表街道資源沒有被充分利用，城市可依感測器數據自動調降費率以吸引人潮。"
          />
        </div>

        <div class="lg:col-span-7 min-w-0 space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
              <div class="text-xs text-slate-500 dark:text-stone-400">街區車位佔用率</div>
              <div class="text-2xl font-bold mt-1" :class="parkingResult.status === 'congested' ? 'text-rose-600 dark:text-rose-400' : parkingResult.status === 'target-zone' ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'">
                {{ parkingResult.occupancyPct }}%
              </div>
              <div class="text-[11px] text-slate-500 dark:text-stone-400">空位數：{{ parkingResult.vacantSpots }} / 100 格</div>
            </div>
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
              <div class="text-xs text-slate-500 dark:text-stone-400">平均繞圈找車位時間</div>
              <div class="text-2xl font-bold text-slate-900 dark:text-stone-100 mt-1">
                {{ parkingResult.avgSearchMinutes }} 分鐘
              </div>
              <div class="text-[11px] text-slate-500 dark:text-stone-400">時間與油耗隱性成本</div>
            </div>
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
              <div class="text-xs text-slate-500 dark:text-stone-400">每百格每小時收入</div>
              <div class="text-2xl font-bold text-indigo-700 dark:text-indigo-300 mt-1">
                {{ formatCurrency(parkingResult.hourlyRevenuePer100Spots, 0) }}
              </div>
              <div class="text-[11px] text-slate-500 dark:text-stone-400">可全數挹注大眾運輸</div>
            </div>
          </div>

          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-2">
            <div class="font-bold text-slate-900 dark:text-stone-100">效率 vs. 公平的真實辯論</div>
            <p>
              <strong>反對漲價的聲音</strong>：有理髮師抱怨停四小時花近 $17「像搶錢」，也有市民擔心高價讓熱門街區對低收入者變得遙不可及。
            </p>
            <p>
              <strong>支持動態定價的觀點</strong>：都市規劃學者 Donald Shoup 指出，許多低收入市民其實沒有開車，停車費收入全部用來補助公車與大眾運輸，且減少繞圈車流後公車跑得更快，反而讓沒有車的弱勢族群受惠！
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: Organ Market Dilemma -->
    <div v-else-if="activeTab === 'organs'" class="space-y-4">
      <div class="flex flex-wrap items-center gap-2">
        <UButton
          size="sm"
          :variant="!organFreeMarket ? 'solid' : 'soft'"
          color="error"
          @click="() => { organFreeMarket = false; onInteract() }"
        >
          現行制度：禁止買賣（價格上限 = $0）
        </UButton>
        <UButton
          size="sm"
          :variant="organFreeMarket ? 'solid' : 'soft'"
          color="success"
          @click="() => { organFreeMarket = true; onInteract() }"
        >
          假設開放：允許合法器官市場定價
        </UButton>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <div class="lg:col-span-6 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
            <svg
              viewBox="0 0 400 250"
              class="w-full h-auto max-w-full select-none"
              role="img"
              aria-label="器官市場零元價格上限造成短缺示意圖"
            >
              <!-- Axes -->
              <line x1="50" y1="20" x2="50" y2="210" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
              <line x1="50" y1="210" x2="375" y2="210" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

              <!-- Demand: Q = 120 - 2P => (Q=0, P=60 -> y=30), (Q=120, P=0 -> x=350, y=210) -->
              <line x1="50" y1="30" x2="350" y2="210" stroke="#4f46e5" stroke-width="2.5" />
              <text x="275" y="155" class="fill-indigo-700 dark:fill-indigo-300 text-[12px] font-bold">腎臟需求 D</text>

              <!-- Supply: Q = 20 + 2P => (Q=20, P=0 -> x=100, y=210), (Q=120, P=50 -> x=350, y=60) -->
              <line x1="100" y1="210" x2="350" y2="60" stroke="#d97706" stroke-width="2.5" />
              <text x="270" y="70" class="fill-amber-800 dark:fill-amber-300 text-[12px] font-bold">腎臟供給 S</text>

              <!-- Equilibrium P=25 (y=135), Q=70 (x=225) -->
              <line x1="50" y1="135" x2="225" y2="135" stroke="#059669" stroke-dasharray="4 3" stroke-width="1.4" />
              <line x1="225" y1="135" x2="225" y2="210" stroke="#059669" stroke-dasharray="4 3" stroke-width="1.4" />
              <circle cx="225" cy="135" r="5" fill="#059669" />
              <text x="44" y="139" text-anchor="end" class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold">P*</text>
              <text x="225" y="226" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold">Q*</text>

              <!-- Shortage highlight at P=0 -->
              <g v-if="!organFreeMarket">
                <line x1="100" y1="205" x2="350" y2="205" stroke="#e11d48" stroke-width="5" stroke-linecap="round" />
                <text x="225" y="196" text-anchor="middle" class="fill-rose-700 dark:fill-rose-300 text-[12px] font-bold">
                  價格上限 $0 → 嚴重器官短缺（漫長等待名單）
                </text>
                <circle cx="100" cy="210" r="4.5" fill="#d97706" />
                <circle cx="350" cy="210" r="4.5" fill="#4f46e5" />
                <text x="100" y="226" text-anchor="middle" class="fill-amber-800 dark:fill-amber-300 text-[11px] font-semibold">自願捐贈量</text>
                <text x="342" y="226" text-anchor="middle" class="fill-indigo-800 dark:fill-indigo-300 text-[11px] font-semibold">總需求量</text>
              </g>

              <text x="44" y="214" text-anchor="end" class="fill-slate-600 dark:fill-stone-300 text-[11px]">$0</text>
              <text x="210" y="244" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 text-[12px] font-semibold">腎臟數量（Quantity）</text>
              <text x="16" y="115" text-anchor="middle" transform="rotate(-90 16 115)" class="fill-slate-700 dark:fill-stone-200 text-[12px] font-semibold">價格（Price）</text>
            </svg>
          </div>
        </div>

        <div class="lg:col-span-6 min-w-0 space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
              <div class="text-[11px] text-slate-500 dark:text-stone-400">市場需求量</div>
              <div class="text-lg font-bold text-indigo-800 dark:text-indigo-300">{{ organResult.quantityDemanded }} 單位</div>
            </div>
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
              <div class="text-[11px] text-slate-500 dark:text-stone-400">實際供給量</div>
              <div class="text-lg font-bold text-amber-800 dark:text-amber-300">{{ organResult.quantitySupplied }} 單位</div>
            </div>
            <div class="rounded-xl border p-3" :class="organResult.shortage > 0 ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50/60 dark:bg-rose-950/35' : 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35'">
              <div class="text-[11px]" :class="organResult.shortage > 0 ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'">等待短缺</div>
              <div class="text-lg font-bold" :class="organResult.shortage > 0 ? 'text-rose-900 dark:text-rose-200' : 'text-emerald-900 dark:text-emerald-200'">
                {{ organResult.shortage }} 單位
              </div>
            </div>
          </div>

          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-2 leading-relaxed">
            <div class="font-bold text-slate-900 dark:text-stone-100">一位母親的換腎故事與道德困境</div>
            <p>
              一位母親的腎臟與生病兒子不合，醫院提出「交叉換腎」：她捐一顆腎給陌生人，兒子就排到移植名單最前方，成功救回兩條命。這沒有涉及金錢，因此合法——但若允許人們公開買賣腎臟呢？
            </p>
            <p>
              <strong>經濟效率觀點</strong>：多數人天生有兩顆腎卻只需要一顆。禁止買賣相當於把價格上限設在 <strong>$0</strong>，導致嚴重短缺，每年有數千名病患在等待中過世。
            </p>
            <p>
              <strong>倫理與公平質疑</strong>：反對者擔心開放器官市場會讓富人買走窮人的器官；但支持者也反問：「讓多數人帶著用不到的第二顆腎，眼睜睜看著病患等不到腎而死，這樣就公平嗎？」
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 3: Market Failure -->
    <div v-else class="space-y-4">
      <div class="flex flex-wrap gap-2">
        <UButton
          size="sm"
          :variant="selectedFailure === 'power' ? 'solid' : 'soft'"
          color="error"
          icon="i-lucide-crown"
          @click="() => { selectedFailure = 'power'; onInteract() }"
        >
          破口一：市場力量（Market Power）
        </UButton>
        <UButton
          size="sm"
          :variant="selectedFailure === 'externality' ? 'solid' : 'soft'"
          color="error"
          icon="i-lucide-cloud-rain"
          @click="() => { selectedFailure = 'externality'; onInteract() }"
        >
          破口二：外部性（Externalities）
        </UButton>
      </div>

      <div v-if="selectedFailure === 'power'" class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-4 sm:p-5 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
        <h3 class="text-base font-bold text-rose-900 dark:text-rose-200">當競爭不再完全：市場力量（Market Power）</h3>
        <p>
          本章推論「市場均衡最有效率」有一個核心前提：市場是<strong>完全競爭（Perfectly Competitive）</strong>的，沒有任何單一買家或賣家能左右價格。
        </p>
        <p>
          當少數廠商壟斷市場、擁有控制價格的<strong>市場力量</strong>時，它們可能刻意壓低產量、拉高價格，使實際交易量偏離供需均衡點，導致社會總剩餘無法極大化。
        </p>
      </div>

      <div v-else class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-4 sm:p-5 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
        <h3 class="text-base font-bold text-rose-900 dark:text-rose-200">當交易波及無辜旁觀者：外部性（Externalities）</h3>
        <p>
          第二個核心前提是：市場交易的結果只影響參與買賣的雙方。但在現實中，買賣行為常對<strong>未參與交易的第三者</strong>產生副作用，稱為<strong>外部性</strong>。
        </p>
        <p>
          例如農業殺蟲劑的買賣，除了農夫與農藥廠之外，還會污染附近居民呼吸的空氣與飲用水。當買賣雙方忽略這些外部成本時，自由市場的均衡產量從整個社會的角度來看就會過多且無效率。
        </p>
      </div>

      <UAlert
        icon="i-lucide-compass"
        color="primary"
        variant="subtle"
        title="市場失靈（Market Failure）與公共政策的角色"
        description="「市場力量」與「外部性」都屬於市場失靈——未受管制的市場無法有效率地配置資源。當市場失靈發生時，妥善設計的公共政策便有機會介入修正並提升社會效率。"
      />
    </div>
  </section>
</template>
