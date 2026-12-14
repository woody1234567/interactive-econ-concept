<script setup lang="ts">
import {
  INTERNATIONAL_QOL_DATA,
  UNDERGROUND_ECONOMY_DATA,
  WELLBEING_INDEX_DATA,
  computeWellbeingStressTest,
  formatCh23Usd,
  type CountryQualityOfLife
} from '~/utils/ch23Economy'

const emit = defineEmits<{ (e: 'complete'): void }>()

// Part 1: 4 Blind Spots Stress Test
const noWeekends = ref(false)
const cookAtHome = ref(false)
const noPollutionRules = ref(false)
const extremeInequality = ref(false)

const stressResult = computed(() =>
  computeWellbeingStressTest({
    noWeekends: noWeekends.value,
    cookAtHome: cookAtHome.value,
    noPollutionRules: noPollutionRules.value,
    extremeInequality: extremeInequality.value
  })
)

function toggleFlag(flag: 'noWeekends' | 'cookAtHome' | 'noPollutionRules' | 'extremeInequality') {
  if (flag === 'noWeekends') noWeekends.value = !noWeekends.value
  if (flag === 'cookAtHome') cookAtHome.value = !cookAtHome.value
  if (flag === 'noPollutionRules') noPollutionRules.value = !noPollutionRules.value
  if (flag === 'extremeInequality') extremeInequality.value = !extremeInequality.value
  emit('complete')
}

// Part 2: International Scatter Plot
type QolMetric = 'lifeExpectancy' | 'schoolingYears' | 'waterSatisfactionPct'
const activeMetric = ref<QolMetric>('lifeExpectancy')
const selectedCountry = ref<CountryQualityOfLife>(INTERNATIONAL_QOL_DATA[0])

const metricConfig: Record<QolMetric, { label: string; unit: string; min: number; max: number }> = {
  lifeExpectancy: { label: '預期壽命（歲）', unit: '歲', min: 45, max: 88 },
  schoolingYears: { label: '成人平均受教育年數', unit: '年', min: 2, max: 14 },
  waterSatisfactionPct: { label: '飲用水品質滿意度（%）', unit: '%', min: 40, max: 100 }
}

const scatterPoints = computed(() => {
  const cfg = metricConfig[activeMetric.value]
  return INTERNATIONAL_QOL_DATA.map((c) => {
    const x = 52 + (c.realGdpPerPerson / 46000) * 395
    const val = c[activeMetric.value]
    const y = 185 - ((val - cfg.min) / (cfg.max - cfg.min)) * 150
    return { ...c, x, y, val }
  })
})

// Part 3: Tabs for Underground Economy vs Beyond GDP
const beyondTab = ref('beyond')
const beyondTabItems = [
  { label: '超越 GDP：福祉指數對照', value: 'beyond', icon: 'i-lucide-heart-handshake' },
  { label: '看不見的地下經濟', value: 'underground', icon: 'i-lucide-eye-off' }
]

function resetDefaults() {
  noWeekends.value = false
  cookAtHome.value = false
  noPollutionRules.value = false
  extremeInequality.value = false
  activeMetric.value = 'lifeExpectancy'
  selectedCountry.value = INTERNATIONAL_QOL_DATA[0]
}
</script>

<template>
  <section
    id="sec-gdp-wellbeing"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">批判思考 · GDP 的價值與侷限</UBadge>
          <UBadge color="success" variant="soft" size="sm">跨國實證與超越 GDP</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          GDP 是衡量經濟福祉的好指標嗎？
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
    <div class="mt-3 rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 甘迺迪的經典叩問：GDP 漏掉了什麼？
      </div>
      1968 年，美國參議員羅伯特・甘迺迪（Robert Kennedy）發表了一段震撼人心的演說，批評 GDP「沒有計入孩子的健康、教育的品質、詩歌的美麗與婚姻的穩固——簡言之，它衡量了一切，除了讓生命有價值的事物。」然而經濟學家回應：<strong>高 GDP 雖不直接等於幸福，但它讓國家有能力負擔更好的醫療、學校與基礎設施</strong>。究竟 GDP 在哪些地方會失靈、又在哪些地方確實有效？透過以下三個互動實驗親自檢驗！
    </div>

    <!-- Part 1: 4 Blind Spots Stress Test -->
    <div class="mt-5 space-y-3">
      <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
        實驗一：GDP 四大盲點壓力測試（點選情境開關，觀察 GDP 與真實福祉的背離）
      </h3>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div class="lg:col-span-6 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            class="text-left rounded-xl border p-3.5 transition-all cursor-pointer"
            :class="noWeekends ? 'border-amber-400 bg-amber-50/70 dark:bg-amber-950/35 ring-1 ring-amber-300' : 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 hover:border-stone-300 dark:hover:border-stone-700'"
            @click="toggleFlag('noWeekends')"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-amber-800 dark:text-amber-300">盲點 1 · 忽略休閒時間</span>
              <UBadge :color="noWeekends ? 'warning' : 'neutral'" variant="soft" size="xs">
                {{ noWeekends ? '已開啟' : '關閉' }}
              </UBadge>
            </div>
            <p class="mt-1 text-xs text-slate-600 dark:text-stone-400">取消週休二日，全民每週工作 7 天衝產量。</p>
          </button>

          <button
            type="button"
            class="text-left rounded-xl border p-3.5 transition-all cursor-pointer"
            :class="cookAtHome ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/35 ring-1 ring-emerald-300' : 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 hover:border-stone-300 dark:hover:border-stone-700'"
            @click="toggleFlag('cookAtHome')"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-emerald-800 dark:text-emerald-300">盲點 2 · 忽略非市場活動</span>
              <UBadge :color="cookAtHome ? 'success' : 'neutral'" variant="soft" size="xs">
                {{ cookAtHome ? '已開啟' : '關閉' }}
              </UBadge>
            </div>
            <p class="mt-1 text-xs text-slate-600 dark:text-stone-400">大家減少外食，改由家人在家料理三餐與育兒。</p>
          </button>

          <button
            type="button"
            class="text-left rounded-xl border p-3.5 transition-all cursor-pointer"
            :class="noPollutionRules ? 'border-rose-400 bg-rose-50/70 dark:bg-rose-950/35 ring-1 ring-rose-300' : 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 hover:border-stone-300 dark:hover:border-stone-700'"
            @click="toggleFlag('noPollutionRules')"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-rose-800 dark:text-rose-300">盲點 3 · 忽略環境品質</span>
              <UBadge :color="noPollutionRules ? 'error' : 'neutral'" variant="soft" size="xs">
                {{ noPollutionRules ? '已開啟' : '關閉' }}
              </UBadge>
            </div>
            <p class="mt-1 text-xs text-slate-600 dark:text-stone-400">廢除所有環保法規，工廠無顧忌排放廢氣以增產。</p>
          </button>

          <button
            type="button"
            class="text-left rounded-xl border p-3.5 transition-all cursor-pointer"
            :class="extremeInequality ? 'border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/40 ring-1 ring-indigo-300' : 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 hover:border-stone-300 dark:hover:border-stone-700'"
            @click="toggleFlag('extremeInequality')"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-indigo-800 dark:text-indigo-300">盲點 4 · 忽略所得分配</span>
              <UBadge :color="extremeInequality ? 'primary' : 'neutral'" variant="soft" size="xs">
                {{ extremeInequality ? '已開啟' : '關閉' }}
              </UBadge>
            </div>
            <p class="mt-1 text-xs text-slate-600 dark:text-stone-400">10 人年收 $500,000、90 人年收 $0（平均仍為 $50,000）。</p>
          </button>
        </div>

        <div class="lg:col-span-6 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
              <div class="text-xs text-slate-500 dark:text-stone-400">帳面人均 GDP</div>
              <div class="mt-1 text-lg sm:text-xl font-extrabold text-indigo-900 dark:text-indigo-200">
                {{ formatCh23Usd(stressResult.gdpPerPerson) }}
              </div>
              <div
                class="text-xs font-semibold"
                :class="stressResult.gdpDeltaPct > 0 ? 'text-emerald-700 dark:text-emerald-300' : stressResult.gdpDeltaPct < 0 ? 'text-rose-700 dark:text-rose-300' : 'text-slate-500 dark:text-stone-400'"
              >
                較基準 {{ stressResult.gdpDeltaPct >= 0 ? '+' : '' }}{{ stressResult.gdpDeltaPct.toFixed(0) }}% · 中位數 {{ formatCh23Usd(stressResult.medianIncome) }}
              </div>
            </div>
            <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
              <div class="text-xs text-slate-500 dark:text-stone-400">估計真實生活福祉</div>
              <div class="mt-1 text-lg sm:text-xl font-extrabold text-slate-900 dark:text-stone-100">
                {{ stressResult.wellbeingScore }} / 100
              </div>
              <div
                class="text-xs font-semibold"
                :class="stressResult.wellbeingDelta > 0 ? 'text-emerald-700 dark:text-emerald-300' : stressResult.wellbeingDelta < 0 ? 'text-rose-700 dark:text-rose-300' : 'text-slate-500 dark:text-stone-400'"
              >
                較基準 {{ stressResult.wellbeingDelta >= 0 ? '+' : '' }}{{ stressResult.wellbeingDelta }} 分
              </div>
            </div>
          </div>

          <ul class="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-stone-300 list-disc pl-4">
            <li v-for="(line, i) in stressResult.insights" :key="i">{{ line }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Part 2: International GDP & Quality of Life Scatter Plot -->
    <div class="mt-6 border-t border-stone-200 dark:border-stone-800 pt-5 space-y-3">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
            實驗二：跨國數據驗證——人均 GDP 與生活品質高度正相關
          </h3>
          <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400">
            切換縱軸生活指標，並點擊圖上任一國家圓點，觀察 12 個人口大國的真實表現：
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <UButton
            size="xs"
            :color="activeMetric === 'lifeExpectancy' ? 'primary' : 'neutral'"
            :variant="activeMetric === 'lifeExpectancy' ? 'solid' : 'outline'"
            @click="activeMetric = 'lifeExpectancy'; emit('complete')"
          >
            預期壽命
          </UButton>
          <UButton
            size="xs"
            :color="activeMetric === 'schoolingYears' ? 'primary' : 'neutral'"
            :variant="activeMetric === 'schoolingYears' ? 'solid' : 'outline'"
            @click="activeMetric = 'schoolingYears'; emit('complete')"
          >
            平均教育年數
          </UButton>
          <UButton
            size="xs"
            :color="activeMetric === 'waterSatisfactionPct' ? 'primary' : 'neutral'"
            :variant="activeMetric === 'waterSatisfactionPct' ? 'solid' : 'outline'"
            @click="activeMetric = 'waterSatisfactionPct'; emit('complete')"
          >
            飲水品質滿意度
          </UButton>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div class="lg:col-span-8 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg viewBox="0 0 470 220" class="w-full h-auto max-w-full select-none" role="img" aria-label="跨國人均GDP與生活品質散佈圖">
            <!-- Axes -->
            <line x1="52" y1="25" x2="52" y2="185" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line x1="52" y1="185" x2="452" y2="185" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />

            <!-- Y label -->
            <text x="58" y="20" class="fill-slate-700 dark:fill-stone-200 font-bold" style="font-size: 11px;">
              {{ metricConfig[activeMetric].label }}
            </text>

            <!-- X ticks -->
            <g v-for="xTick in [0, 10000, 20000, 30000, 40000]" :key="xTick">
              <line
                :x1="52 + (xTick / 46000) * 395"
                y1="185"
                :x2="52 + (xTick / 46000) * 395"
                y2="190"
                stroke="var(--econ-svg-muted-slate)"
              />
              <text
                :x="52 + (xTick / 46000) * 395"
                y="204"
                text-anchor="middle"
                class="fill-slate-500 dark:fill-stone-400"
                style="font-size: 11px;"
              >
                ${{ xTick / 1000 }}k
              </text>
            </g>
            <text x="252" y="218" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 font-semibold" style="font-size: 11px;">
              實質人均 GDP（美元）
            </text>

            <!-- Country dots -->
            <g
              v-for="pt in scatterPoints"
              :key="pt.countryEn"
              class="cursor-pointer"
              @click="selectedCountry = pt; emit('complete')"
            >
              <circle
                :cx="pt.x"
                :cy="pt.y"
                :r="selectedCountry.countryEn === pt.countryEn ? 8 : 5.5"
                :fill="selectedCountry.countryEn === pt.countryEn ? '#4f46e5' : '#10b981'"
                stroke="var(--econ-svg-point-stroke)"
                stroke-width="2"
              />
              <text
                v-if="['United States', 'Japan', 'Germany', 'China', 'Brazil', 'India', 'Nigeria'].includes(pt.countryEn) || selectedCountry.countryEn === pt.countryEn"
                :x="pt.x"
                :y="pt.y - 10"
                text-anchor="middle"
                class="fill-slate-800 dark:fill-stone-200 font-bold"
                style="font-size: 11px;"
              >
                {{ pt.countryZh }}
              </text>
            </g>
          </svg>
        </div>

        <div class="lg:col-span-4 min-w-0 rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="text-base font-extrabold text-slate-900 dark:text-stone-100">{{ selectedCountry.countryZh }}</span>
            <UBadge color="primary" variant="subtle" size="xs">{{ selectedCountry.countryEn }}</UBadge>
          </div>
          <div class="space-y-2 text-xs sm:text-sm">
            <div class="flex justify-between border-b border-indigo-100 dark:border-indigo-900/60 pb-1.5">
              <span class="text-slate-600 dark:text-stone-400">實質人均 GDP</span>
              <span class="font-bold text-indigo-800 dark:text-indigo-300">{{ formatCh23Usd(selectedCountry.realGdpPerPerson) }}</span>
            </div>
            <div class="flex justify-between border-b border-indigo-100 dark:border-indigo-900/60 pb-1.5">
              <span class="text-slate-600 dark:text-stone-400">預期壽命</span>
              <span class="font-bold text-slate-900 dark:text-stone-100">{{ selectedCountry.lifeExpectancy }} 歲</span>
            </div>
            <div class="flex justify-between border-b border-indigo-100 dark:border-indigo-900/60 pb-1.5">
              <span class="text-slate-600 dark:text-stone-400">成人平均教育年數</span>
              <span class="font-bold text-slate-900 dark:text-stone-100">{{ selectedCountry.schoolingYears }} 年</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-600 dark:text-stone-400">飲用水品質滿意度</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ selectedCountry.waterSatisfactionPct }}%</span>
            </div>
          </div>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed pt-1">
            富裕國（美、德、日）平均壽命約 80 歲、受教 12 年、約九成滿意水質；低所得國平均少活 10–20 年且受教年數不到一半。
          </p>
        </div>
      </div>
    </div>

    <!-- Part 3: Beyond GDP & Underground Economy Tabs -->
    <div class="mt-6 border-t border-stone-200 dark:border-stone-800 pt-5">
      <UTabs v-model="beyondTab" :items="beyondTabItems" color="primary" @update:model-value="emit('complete')">
        <template #content="{ item }">
          <!-- Beyond GDP -->
          <div v-if="item.value === 'beyond'" class="pt-4 space-y-3">
            <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 leading-relaxed">
              史丹佛經濟學家 Klenow 與 Jones 將<strong>預期壽命、休閒時間與所得不均</strong>納入估算，建立綜合福祉指數（以美國 = 100 為基準）。觀察各國在「人均 GDP 指數（綠）」與「綜合福祉指數（藍）」的落差：
            </p>
            <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
              <table class="w-full text-left text-xs sm:text-sm border-collapse">
                <thead class="bg-stone-50 dark:bg-stone-800/60 text-slate-600 dark:text-stone-400">
                  <tr class="border-b border-stone-200 dark:border-stone-800">
                    <th class="py-2 px-3 font-semibold">國家／地區</th>
                    <th class="py-2 px-3 font-semibold">綜合福祉指數 (美=100)</th>
                    <th class="py-2 px-3 font-semibold">人均 GDP 指數 (美=100)</th>
                    <th class="py-2 px-3 font-semibold">關鍵觀察</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in WELLBEING_INDEX_DATA" :key="row.countryEn" class="border-b border-stone-100 dark:border-stone-800/80 last:border-b-0">
                    <td class="py-2 px-3 font-bold text-slate-800 dark:text-stone-200 whitespace-nowrap">{{ row.countryZh }}</td>
                    <td class="py-2 px-3">
                      <div class="flex items-center gap-2">
                        <div class="w-24 h-2.5 rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden shrink-0">
                          <div class="h-full bg-indigo-600 rounded-full" :style="{ width: `${row.wellbeingIndex}%` }" />
                        </div>
                        <span class="font-bold text-indigo-800 dark:text-indigo-300">{{ row.wellbeingIndex.toFixed(1) }}</span>
                      </div>
                    </td>
                    <td class="py-2 px-3">
                      <div class="flex items-center gap-2">
                        <div class="w-24 h-2.5 rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden shrink-0">
                          <div class="h-full bg-emerald-500 rounded-full" :style="{ width: `${row.perCapitaGdpIndex}%` }" />
                        </div>
                        <span class="font-semibold text-emerald-800 dark:text-emerald-300">{{ row.perCapitaGdpIndex.toFixed(1) }}</span>
                      </div>
                    </td>
                    <td class="py-2 px-3 text-xs text-slate-600 dark:text-stone-400">{{ row.highlightNote ?? '—' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Underground Economy -->
          <div v-else class="pt-4 space-y-3">
            <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 leading-relaxed">
              冬天花 $5 現金請路人鏟雪、鄰居互相修繕換工、未申報的保母費與兼職收入——這些未向政府申報的合法交易構成<strong>地下／影子經濟（Underground / Shadow Economy）</strong>。發展中國家因繁文縟節與監管因素，地下經濟佔 GDP 比例往往高達五至七成：
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              <div
                v-for="u in UNDERGROUND_ECONOMY_DATA"
                :key="u.countryEn"
                class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3 space-y-1.5"
              >
                <div class="flex items-center justify-between text-xs sm:text-sm">
                  <span class="font-bold text-slate-800 dark:text-stone-200">{{ u.countryZh }}</span>
                  <span class="font-extrabold text-amber-800 dark:text-amber-300">{{ u.shadowPctOfGdp }}%</span>
                </div>
                <div class="h-2.5 w-full rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden">
                  <div
                    class="h-full rounded-full bg-amber-500"
                    :style="{ width: `${(u.shadowPctOfGdp / 70) * 100}%` }"
                  />
                </div>
              </div>
            </div>
          </div>
        </template>
      </UTabs>
    </div>
  </section>
</template>
