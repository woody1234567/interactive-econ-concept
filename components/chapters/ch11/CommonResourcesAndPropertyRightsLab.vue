<script setup lang="ts">
import { computeCongestionPricing, formatCh11Currency } from '~/utils/ch11Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref('congestion')
const tabs = [
  { label: '擁擠定價與時間價值', value: 'congestion', icon: 'i-lucide-car' },
  { label: '牛與大象之謎', value: 'wildlife', icon: 'i-lucide-trees' },
  { label: '產權總結與政府工具箱', value: 'property', icon: 'i-lucide-scale' }
]

// Tab 1: Congestion Pricing (Washington SR 167 default: $5.75 saves 27 min)
const tollDollars = ref(5.75)
const timeSavedMinutes = ref(27)
const hourlyValueOfTime = ref(20)
const rushHourDemandIndex = ref(85)

const cp = computed(() =>
  computeCongestionPricing({
    tollDollars: tollDollars.value,
    timeSavedMinutes: timeSavedMinutes.value,
    hourlyValueOfTime: hourlyValueOfTime.value,
    rushHourDemandIndex: rushHourDemandIndex.value
  })
)

function setDriverPreset(preset: 'daycare' | 'leisure' | 'sr167') {
  if (preset === 'daycare') {
    tollDollars.value = 5.75
    timeSavedMinutes.value = 27
    hourlyValueOfTime.value = 40
    rushHourDemandIndex.value = 90
  } else if (preset === 'leisure') {
    tollDollars.value = 5.75
    timeSavedMinutes.value = 27
    hourlyValueOfTime.value = 8
    rushHourDemandIndex.value = 85
  } else {
    tollDollars.value = 5.75
    timeSavedMinutes.value = 27
    hourlyValueOfTime.value = 20
    rushHourDemandIndex.value = 85
  }
  emit('complete')
}

function onInteract() {
  emit('complete')
}

function resetLab() {
  setDriverPreset('sr167')
}

const wildlifeCases = [
  {
    id: 'buffalo',
    title: '北美野牛（19 世紀）',
    status: '曾瀕臨滅絕（6,000 萬 → 400 隻）',
    statusColor: 'error' as const,
    propertyType: '共有資源（無人擁有）',
    desc: '歐洲移民剛抵達北美時有逾 6,000 萬頭野牛，但因誰都能免費獵捕，1900 年時銳減到只剩約 400 頭，直到政府強制介入保護才免於滅絕。'
  },
  {
    id: 'elephant-ban',
    title: '非洲大象 · 全面禁獵國（肯亞、坦尚尼亞、烏干達）',
    status: '執法困難 · 族群持續下滑',
    statusColor: 'warning' as const,
    propertyType: '共有資源 + 禁令管制',
    desc: '這些國家明令禁止獵象與象牙貿易，但盜獵者眾多且巡邏執法成本極高，盜獵衝突日益暴力，大象數量仍不斷減少。'
  },
  {
    id: 'elephant-private',
    title: '非洲大象 · 私有產權國（波札那、納米比亞、辛巴威等）',
    status: '族群開始回升',
    statusColor: 'success' as const,
    propertyType: '轉化為私有財',
    desc: '允許地主合法獵捕「自己土地上」的大象。當象牙收益歸屬地主本人，地主反而有強烈誘因保護自家土地上的大象永續繁衍，大象數量隨之止跌回升。'
  },
  {
    id: 'cow',
    title: '牧場肉牛與乳牛',
    status: '商業需求高 · 族群繁盛',
    statusColor: 'primary' as const,
    propertyType: '典型私有財',
    desc: '雖然人類每天消耗大量牛肉，但沒人擔心牛會絕種——因為牛生活在私人牧場裡，牧場主人為了未來收益，會用心照料並繁殖牛群。'
  }
]

const propertyToolkits = [
  {
    title: '1. 協助界定產權（釋放市場力量）',
    icon: 'i-lucide-key-round',
    color: 'border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30',
    examples: '可交易污染許可證、專利權（特定技術）、圈地私有化、賦予地主野生動物產權。',
    logic: '把沒有主人的共有資源變成有明確所有權的財貨，讓利潤動機站到保護資源的這一邊。'
  },
  {
    title: '2. 管制行為或課徵矯正稅',
    icon: 'i-lucide-gavel',
    color: 'border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30',
    examples: '尖峰動態過路費（倫敦、斯德哥爾摩）、漁獵執照與季節限制、限捕小魚回放、碳稅。',
    logic: '當劃分私有產權不可行（如公海、城市道路、空氣），透過收費或法規讓使用者承擔負向外部性。'
  },
  {
    title: '3. 以稅收直接提供公共財',
    icon: 'i-lucide-building-2',
    color: 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30',
    examples: '國防、基礎科學研究補助（NSF／NIH）、小鎮煙火、防災警報與公共基礎建設。',
    logic: '當搭便車問題使私人市場無利可圖，且成本效益分析顯示社會總效益大於成本時，由政府以稅收供給。'
  }
]
</script>

<template>
  <section
    id="sec-common-resources-property"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="secondary" variant="subtle" size="sm">真實應用 · 產權的力量</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">Congestion Pricing & Property Rights</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          為什麼收過路費能救塞車？為什麼牛不會絕種，大象卻瀕危？
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetLab"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained narrative hook -->
    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 兩千年解不開的塞車，與「市場保護得了牛卻救不了象」
      </div>
      早在兩千年前，凱撒大帝就曾下令白天禁止馬車進入羅馬城，結果只是把塞車移到黃昏。今天城市通勤族每年浪費數十小時在車陣裡，卻往往強烈反對「尖峰收過路費」；另一方面，牛肉需求龐大卻從沒人擔心牛會絕種，野生大象與公海魚群卻瀕臨枯竭。這兩個看似無關的現象，背後其實都指向同一個經濟學核心：<strong>產權（Property Rights）與外部性定價</strong>。
    </div>

    <UTabs v-model="activeTab" :items="tabs" class="w-full" @update:model-value="onInteract">
      <template #content="{ item }">
        <!-- TAB 1: Congestion Pricing -->
        <div v-if="item.value === 'congestion'" class="pt-4 space-y-4">
          <div class="flex flex-wrap gap-2">
            <UButton size="xs" variant="soft" color="primary" @click="setDriverPreset('sr167')">
              華盛頓州 SR 167 尖峰情境（$5.75 省 27 分鐘）
            </UButton>
            <UButton size="xs" variant="soft" color="success" @click="setDriverPreset('daycare')">
              趕著去托兒所接小孩（時間價值 $40/時）
            </UButton>
            <UButton size="xs" variant="soft" color="neutral" @click="setDriverPreset('leisure')">
              下班不趕時間（時間價值 $8/時）
            </UButton>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
            <div class="lg:col-span-5 space-y-4 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
              <div class="space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-stone-300">
                  <span>尖峰動態過路費</span>
                  <span class="font-bold text-amber-700 dark:text-amber-300">{{ formatCh11Currency(tollDollars, 2) }}</span>
                </div>
                <USlider v-model="tollDollars" :min="0.5" :max="12" :step="0.25" color="secondary" @update:model-value="onInteract" />
              </div>

              <div class="space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-stone-300">
                  <span>改走收費快車道可省下時間</span>
                  <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ timeSavedMinutes }} 分鐘</span>
                </div>
                <USlider v-model="timeSavedMinutes" :min="5" :max="45" :step="1" color="primary" @update:model-value="onInteract" />
              </div>

              <div class="space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-stone-300">
                  <span>你此刻的「每小時時間價值」</span>
                  <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ formatCh11Currency(hourlyValueOfTime) }} / 小時</span>
                </div>
                <USlider v-model="hourlyValueOfTime" :min="5" :max="60" :step="1" color="success" @update:model-value="onInteract" />
              </div>

              <div class="space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-stone-300">
                  <span>尖峰車流擁擠程度</span>
                  <span class="font-bold text-rose-700 dark:text-rose-300">{{ rushHourDemandIndex }}%</span>
                </div>
                <USlider v-model="rushHourDemandIndex" :min="30" :max="100" :step="5" color="error" @update:model-value="onInteract" />
              </div>
            </div>

            <div class="lg:col-span-7 space-y-4 min-w-0">
              <!-- SVG Road Speed & Throughput Comparison -->
              <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
                <svg
                  viewBox="0 0 420 185"
                  class="w-full h-auto max-w-full select-none"
                  role="img"
                  aria-label="免費塞車道與動態收費車道速度與吞吐量比較"
                >
                  <!-- Free congested lane -->
                  <text x="16" y="26" class="fill-rose-700 dark:fill-rose-300 font-bold" font-size="12">
                    免費普通車道（用塞車排隊付費）
                  </text>
                  <rect x="16" y="36" width="388" height="38" rx="8" fill="var(--econ-svg-area-rose)" stroke="#fda4af" />
                  <rect
                    x="16"
                    y="36"
                    :width="Math.max(40, (cp.freeLaneSpeedMph / 65) * 388)"
                    height="38"
                    rx="8"
                    fill="#e11d48"
                  />
                  <text x="26" y="60" class="fill-white font-bold" font-size="12">
                    平均時速 {{ cp.freeLaneSpeedMph }} mph
                  </text>
                  <text x="394" y="60" text-anchor="end" class="fill-rose-900 dark:fill-rose-200 font-semibold" font-size="11">
                    吞吐量指數 {{ cp.freeLaneThroughputIdx }}
                  </text>

                  <!-- Dynamic tolled lane -->
                  <text x="16" y="108" class="fill-emerald-700 dark:fill-emerald-300 font-bold" font-size="12">
                    動態擁擠定價車道（維持 45+ mph 高吞吐量）
                  </text>
                  <rect x="16" y="118" width="388" height="38" rx="8" fill="var(--econ-svg-area-emerald)" stroke="#6ee7b7" />
                  <rect
                    x="16"
                    y="118"
                    :width="Math.max(40, (cp.tolledLaneSpeedMph / 65) * 388)"
                    height="38"
                    rx="8"
                    fill="#059669"
                  />
                  <text x="26" y="142" class="fill-white font-bold" font-size="12">
                    平均時速 {{ cp.tolledLaneSpeedMph }} mph
                  </text>
                  <text x="394" y="142" text-anchor="end" class="fill-emerald-900 dark:fill-emerald-200 font-semibold" font-size="11">
                    吞吐量指數 {{ cp.tolledLaneThroughputIdx }}
                  </text>

                  <text x="210" y="176" text-anchor="middle" class="fill-slate-500 dark:fill-stone-400" font-size="10">
                    過路費讓車流維持在順暢高速，避免道路進入「車多反而不進反退」的過度擁擠狀態
                  </text>
                </svg>
              </div>

              <!-- Decision Cards -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
                  <div class="text-xs text-slate-500 dark:text-stone-400">你的省時折合價值 vs. 過路費</div>
                  <div class="text-base font-bold text-slate-900 dark:text-stone-100 mt-1">
                    省時價值 {{ formatCh11Currency(cp.timeSavingsValue, 2) }} vs. 過路費 {{ formatCh11Currency(tollDollars, 2) }}
                  </div>
                  <div class="text-xs text-slate-500 dark:text-stone-400 mt-1">
                    換算每省一小時成本：{{ formatCh11Currency(cp.impliedHourlyCost, 2) }} / 時
                  </div>
                </div>

                <div
                  class="rounded-xl border p-3.5"
                  :class="cp.worthPaying ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30' : 'border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30'"
                >
                  <div class="text-xs text-slate-600 dark:text-stone-400">個人最佳選擇</div>
                  <div
                    class="text-base font-bold mt-1"
                    :class="cp.worthPaying ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-800 dark:text-amber-300'"
                  >
                    {{
                      cp.worthPaying
                        ? `付費上快車道（淨賺 ${formatCh11Currency(cp.netDriverBenefit, 2)}）`
                        : `走免費車道較划算（省下 ${formatCh11Currency(-cp.netDriverBenefit, 2)}）`
                    }}
                  </div>
                  <div class="text-xs text-slate-600 dark:text-stone-400 mt-1">
                    動態收費賦予駕駛人「花錢買時間」或「花時間省錢」的彈性選擇權。
                  </div>
                </div>
              </div>

              <UAlert
                color="primary"
                variant="subtle"
                icon="i-lucide-fuel"
                title="為什麼「汽油稅」不如「尖峰擁擠定價」精準？"
                description="汽油與開車是互補品，課汽油稅確實能減少開車並減輕塞車；但它的缺點是不分時段與路段，連帶懲罰了在「完全不塞車的離峰時段或鄉間道路」開車的人（那些路段沒有擁擠外部性）。相較之下，倫敦、斯德哥爾摩與美國高乘載動態收費道只對真正擁擠的時段與路段收費，效率更高。"
              />
            </div>
          </div>
        </div>

        <!-- TAB 2: Wildlife & Ocean -->
        <div v-else-if="item.value === 'wildlife'" class="pt-4 space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div
              v-for="c in wildlifeCases"
              :key="c.id"
              class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-2"
            >
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ c.title }}</span>
                <UBadge :color="c.statusColor" variant="subtle" size="xs">{{ c.status }}</UBadge>
              </div>
              <div class="text-xs font-semibold text-indigo-700 dark:text-indigo-300">{{ c.propertyType }}</div>
              <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">{{ c.desc }}</p>
            </div>
          </div>

          <UAlert
            color="error"
            variant="subtle"
            icon="i-lucide-waves"
            title="海洋魚類與鯨魚：為什麼公海是最難管制的共有資源？"
            description="大海面臨兩大難題：第一，許多國家都能進入公海捕魚，需要價值觀各異的國家達成跨國協議；第二，海洋太遼闊，巡邏與執法成本極高。因此國內河川與林地可以透過核發漁獵執照、限制捕獵季節與規定小魚放生來保護物種，但公海漁權至今仍是國際摩擦的常見導火線。"
          />
        </div>

        <!-- TAB 3: Property Rights Summary -->
        <div v-else class="pt-4 space-y-4">
          <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
            無論是排放廢氣的工廠、無人願意投資的國防與基礎研究，還是過度捕撈的海洋與塞爆的公路，這些市場失靈都有一個共同根源：<strong>產權（Property Rights）沒有妥善界定</strong>——沒有人擁有法律權力去控制這項珍貴資源並向受益者收費。當產權缺失時，政府可依情境動用三大政策工具：
          </p>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
            <div
              v-for="tool in propertyToolkits"
              :key="tool.title"
              class="rounded-xl border p-4 space-y-2"
              :class="tool.color"
            >
              <div class="flex items-center gap-2 font-bold text-slate-900 dark:text-stone-100 text-sm">
                <UIcon :name="tool.icon" class="size-4 shrink-0" />
                <span>{{ tool.title }}</span>
              </div>
              <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">{{ tool.logic }}</p>
              <div class="text-xs text-slate-600 dark:text-stone-400 bg-white/80 dark:bg-stone-900/80 rounded-lg p-2.5 border border-stone-200/70 dark:border-stone-800/70">
                <strong>代表做法：</strong>{{ tool.examples }}
              </div>
            </div>
          </div>
        </div>
      </template>
    </UTabs>
  </section>
</template>
