<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  DEFAULT_OPEN_ECONOMY_PARAMS,
  evaluateCapitalFlightPair,
  formatSigned,
  type OpenEconomyParams
} from '~/utils/ch32Economy'
import OpenEconomyThreePanelSvg from '~/components/chapters/ch32/OpenEconomyThreePanelSvg.vue'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref<string>('flight')
const tabs = [
  { label: '資本外逃與避風港外溢', value: 'flight', icon: 'i-lucide-flame' },
  { label: '政策性資本流出與「強勢貨幣」思辨', value: 'china-dollar', icon: 'i-lucide-globe' }
]

const flightMagnitude = ref(200)
const pair = computed(() => evaluateCapitalFlightPair(flightMagnitude.value, 0.35))

const homeParams = computed<OpenEconomyParams>(() => ({
  ...DEFAULT_OPEN_ECONOMY_PARAMS,
  deltaNCO: flightMagnitude.value
}))

const historicalCrises = [
  {
    year: '1994 墨西哥',
    trigger: '重要政治領袖遇刺，政局陷入動盪',
    result: '短期政府公債利率由 14% 飆升至 70%，披索匯率由 29 美分重貶至 15 美分。'
  },
  {
    year: '1997 亞洲金融風暴',
    trigger: '泰國、南韓、印尼等國銀行體系瀕臨破產',
    result: '國際熱錢集體撤離，引發各國利率暴漲、貨幣重貶與投資萎縮。'
  },
  {
    year: '1998 俄羅斯',
    trigger: '政府宣布主權債務違約',
    result: '外資恐慌拋售盧布資產，利率急升、盧布崩跌。'
  },
  {
    year: '2002 阿根廷',
    trigger: '債務危機與經濟動盪',
    result: '資金大規模外逃，實質利率飆高並迫使貨幣大幅貶值。'
  }
]

// Tab 2: Strong Currency Diagnostic scenarios
type StrongDollarCase = 'innovation-90s' | 'deficit-80s' | 'full-employment' | 'recession'
const activeCase = ref<StrongDollarCase>('innovation-90s')

const dollarCases: Record<
  StrongDollarCase,
  {
    label: string
    verdict: string
    badgeColor: 'success' | 'error' | 'warning'
    cause: string
    detail: string
  }
> = {
  'innovation-90s': {
    label: '1990 年代末：科技創新帶動強勢美元',
    verdict: '好消息（反映經濟實力）',
    badgeColor: 'success',
    cause: '外國人搶買美國創新商品與新創股權（美元需求↑、供給↓）',
    detail: '當本國企業創造出全球渴望的商品與投資機會時，美元走強是生產力與競爭力躍升的副產品，對經濟明顯有利。'
  },
  'deficit-80s': {
    label: '1980 年代初：財政赤字帶動強勢美元',
    verdict: '壞消息（源自低儲蓄與赤字）',
    badgeColor: 'error',
    cause: '龐大預算赤字與緊縮貨幣推升美國利率（吸引外資、壓低 NCO）',
    detail: '同樣是「強勢美元」，但這次背後是政府舉債排擠投資所拉高的利率，反映財政失衡而非創新繁榮。'
  },
  'full-employment': {
    label: '經濟處於充分就業時',
    verdict: '強勢貨幣有利生活水準',
    badgeColor: 'success',
    cause: '產能已滿載，購買力成為主要考量',
    detail: '當國內幾乎人人有工作時，強勢貨幣讓國民手中的薪水能買到更多外國商品與旅遊體驗，直接提升實質生活水準。'
  },
  recession: {
    label: '經濟處於嚴重衰退與高失業時',
    verdict: '適度弱勢貨幣反而有幫助',
    badgeColor: 'warning',
    cause: '亟需外部需求提振就業與產出',
    detail: '在景氣低迷時，適度貶值能讓本國商品更便宜、刺激出口與減少進口，提升國內生產與就業機會；這也是擴張性貨幣政策協助衰退經濟的重要管道之一。'
  }
}

function onInteract() {
  emit('complete')
}

function resetDefaults() {
  flightMagnitude.value = 200
  activeCase.value = 'innovation-90s'
}
</script>

<template>
  <section
    id="sec-capital-flight"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="error" variant="subtle" size="sm">政策衝擊三 · 國際資金流動</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Capital Flight, Official Reserves & Exchange Rate Rhetoric</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          資本外逃、外匯干預與「強勢貨幣」思辨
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

    <div class="mt-4 rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 1994 墨西哥披索危機與 3 兆美元外匯存底
      </div>
      1994 年墨西哥遭遇政治暗殺與動盪，全球投資人一夕間恐慌撤資，將資金湧向美國等「避風港」。短短數月內，墨西哥公債利率從 <strong>14% 飆到 70%</strong>，披索價值腰斬（從 <strong>29 美分跌到 15 美分</strong>）。有趣的是，除了危機引發的<strong>資本外逃（Capital Flight）</strong>，也有國家政府主動累積巨額外國公債（如中國累積約 3 兆美元外匯存底）來引導資本流出。兩種截然不同的動機，在三圖模型下會產生怎樣的跨國效應？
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

    <!-- TAB 1: Capital Flight -->
    <div v-if="activeTab === 'flight'" class="mt-5 space-y-5">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <div class="lg:col-span-5 space-y-4 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">危機國資本外逃強度（ΔNCO 右移）</span>
              <UBadge color="error" variant="solid" size="sm" class="font-mono">
                +${{ flightMagnitude }}B
              </UBadge>
            </div>
            <USlider
              v-model="flightMagnitude"
              :min="50"
              :max="300"
              :step="25"
              color="error"
              class="w-full"
              @update:model-value="onInteract"
            />
            <p class="text-xs leading-relaxed text-slate-600 dark:text-stone-400">
              投資人急於變賣本國資產換成外幣，導致 <strong>NCO 曲線右移</strong>，同時因為 NCO 屬於可貸資金需求的一部分，<strong>D_LF 也同步右移</strong>！
            </p>
          </div>

          <!-- Two-country spillover table -->
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
            <div class="text-xs font-bold text-slate-800 dark:text-stone-200 mb-2.5">雙國鏡像連動比較（危機國 vs. 避風港國）</div>
            <div class="w-full overflow-x-auto">
              <table class="w-full text-xs text-left border-collapse">
                <thead>
                  <tr class="border-b border-stone-200 dark:border-stone-800 text-stone-500 dark:text-stone-400">
                    <th class="py-1.5 pr-2 font-semibold">總體變數</th>
                    <th class="py-1.5 px-2 font-semibold text-rose-700 dark:text-rose-300">資本外逃國（如墨西哥）</th>
                    <th class="py-1.5 pl-2 font-semibold text-indigo-700 dark:text-indigo-300">避風港國（如美國）</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-stone-100 dark:divide-stone-800 font-mono">
                  <tr>
                    <td class="py-2 pr-2 font-sans font-medium text-slate-700 dark:text-stone-300">實質利率 r</td>
                    <td class="py-2 px-2 text-rose-700 dark:text-rose-300 font-bold">{{ formatSigned(pair.homeDelta.r, 2, '%') }} (↑)</td>
                    <td class="py-2 pl-2 text-emerald-700 dark:text-emerald-300 font-bold">{{ formatSigned(pair.havenDelta.r, 2, '%') }} (↓)</td>
                  </tr>
                  <tr>
                    <td class="py-2 pr-2 font-sans font-medium text-slate-700 dark:text-stone-300">國內投資 I</td>
                    <td class="py-2 px-2 text-rose-700 dark:text-rose-300">{{ formatSigned(pair.homeDelta.investment, 0, 'B') }} (成長減緩)</td>
                    <td class="py-2 pl-2 text-emerald-700 dark:text-emerald-300">{{ formatSigned(pair.havenDelta.investment, 0, 'B') }} (投資受惠)</td>
                  </tr>
                  <tr>
                    <td class="py-2 pr-2 font-sans font-medium text-slate-700 dark:text-stone-300">淨資本流出 NCO</td>
                    <td class="py-2 px-2 text-amber-700 dark:text-amber-300">{{ formatSigned(pair.homeDelta.nco, 0, 'B') }} (↑)</td>
                    <td class="py-2 pl-2 text-sky-700 dark:text-sky-300">{{ formatSigned(pair.havenDelta.nco, 0, 'B') }} (↓)</td>
                  </tr>
                  <tr>
                    <td class="py-2 pr-2 font-sans font-medium text-slate-700 dark:text-stone-300">實質匯率 E</td>
                    <td class="py-2 px-2 text-rose-700 dark:text-rose-300 font-bold">{{ formatSigned(pair.homeDelta.e, 2) }} (重貶)</td>
                    <td class="py-2 pl-2 text-indigo-700 dark:text-indigo-300 font-bold">{{ formatSigned(pair.havenDelta.e, 2) }} (升值)</td>
                  </tr>
                  <tr>
                    <td class="py-2 pr-2 font-sans font-medium text-slate-700 dark:text-stone-300">貿易餘額 NX</td>
                    <td class="py-2 px-2 text-emerald-700 dark:text-emerald-300">{{ formatSigned(pair.homeDelta.nx, 0, 'B') }} (推向順差)</td>
                    <td class="py-2 pl-2 text-rose-700 dark:text-rose-300">{{ formatSigned(pair.havenDelta.nx, 0, 'B') }} (推向逆差)</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p class="mt-2 text-[11px] text-stone-500 dark:text-stone-400">
              註：因美國經濟體量遠大於墨西哥，外溢對美國的實際影響幅度通常相對溫和。
            </p>
          </div>
        </div>

        <div class="lg:col-span-7 min-w-0">
          <OpenEconomyThreePanelSvg
            :params="homeParams"
            currency-label="披索"
          />
        </div>
      </div>

      <!-- Historical Crisis Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <div
          v-for="crisis in historicalCrises"
          :key="crisis.year"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-3.5"
        >
          <div class="text-xs font-bold text-rose-800 dark:text-rose-300">{{ crisis.year }}</div>
          <div class="mt-1 text-xs font-semibold text-slate-800 dark:text-stone-200">{{ crisis.trigger }}</div>
          <p class="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-stone-400">{{ crisis.result }}</p>
        </div>
      </div>
    </div>

    <!-- TAB 2: Policy Capital Flows & Strong Currency Debate -->
    <div v-else class="mt-5 space-y-5">
      <!-- China Capital Flows Case -->
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
        <div class="flex flex-wrap items-center gap-2">
          <UBadge color="secondary" variant="soft" size="sm">真實案例剖析</UBadge>
          <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
            政府主導的資本流出：中國累積外匯存底對美國是純粹的壞事嗎？
          </h3>
        </div>
        <p class="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
          當一國政府（如中國）透過買進大量美國公債等外國資產（2012 年底外匯存底約達 <strong>3 兆美元</strong>）來主動製造資本流出時，其總體效應與資本外逃相同：<strong>人民幣被壓低、中國維持貿易順差；美元走強、美國貿易逆差擴大</strong>。但對資金流入國（美國）而言，這項政策同時創造了輸家與贏家：
        </p>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="rounded-lg border border-rose-200 dark:border-rose-800/70 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs font-bold text-rose-700 dark:text-rose-300">美國輸家：進口競爭製造業</div>
            <p class="mt-1 text-xs text-slate-600 dark:text-stone-400">
              人民幣偏低讓中國商品更便宜，擠壓美國本土製造商的市占率，引發國會關稅報復呼聲。
            </p>
          </div>
          <div class="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs font-bold text-emerald-700 dark:text-emerald-300">美國贏家 1：一般消費者</div>
            <p class="mt-1 text-xs text-slate-600 dark:text-stone-400">
              強勢美元與低價進口商品直接降低美國家庭的日常消費成本。
            </p>
          </div>
          <div class="rounded-lg border border-indigo-200 dark:border-indigo-800/70 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300">美國贏家 2：國內企業與借款人</div>
            <p class="mt-1 text-xs text-slate-600 dark:text-stone-400">
              龐大外資流入壓低美國實質利率（r↓），促進美國國內投資（I↑），某種程度上等於由外國儲蓄協助融通美國成長。
            </p>
          </div>
        </div>
      </div>

      <!-- Strong Currency Diagnostic -->
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-4">
        <div>
          <div class="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 mb-1">
            互動診斷 · 政客口中的「強勢美元」迷思
          </div>
          <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
            強勢貨幣永遠符合國家利益嗎？點選不同情境檢驗！
          </h3>
          <p class="mt-1 text-xs text-slate-600 dark:text-stone-400">
            在浮動匯率制度下，匯率是市場供需決定的價格，而非財政部喊話就能控制。匯率升貶是好是壞，取決於<strong>背後原因</strong>與<strong>當下景氣狀態</strong>：
          </p>
        </div>

        <div class="flex flex-wrap gap-2">
          <UButton
            v-for="(item, key) in dollarCases"
            :key="key"
            size="xs"
            :color="activeCase === key ? 'primary' : 'neutral'"
            :variant="activeCase === key ? 'solid' : 'outline'"
            @click="activeCase = key as StrongDollarCase; onInteract()"
          >
            {{ item.label }}
          </UButton>
        </div>

        <UAlert
          :color="dollarCases[activeCase].badgeColor"
          variant="soft"
          icon="i-lucide-compass"
          :title="`診斷結果：${dollarCases[activeCase].verdict}`"
          :description="`${dollarCases[activeCase].cause}。${dollarCases[activeCase].detail}`"
        />

        <div class="rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-3.5 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
          <strong class="text-emerald-900 dark:text-emerald-200">全章核心省思：別急著怪外國人！</strong>
          政治人物常把國內經濟困境歸咎於外國競爭（因為責怪外國人最不會得罪國內選民），但經濟學家指出，許多總體問題其實是「<strong>本土因素</strong>」造成的——例如<strong>偏低的國民儲蓄率</strong>。無論經濟是封閉還是開放，儲蓄不足都會阻礙資本累積、生產力與長期生活水準的提升。
        </div>
      </div>
    </div>
  </section>
</template>
