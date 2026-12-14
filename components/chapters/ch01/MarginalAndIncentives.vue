<script setup lang="ts">
import {
  PhoneCall,
  Plane,
  Gem,
  Droplets,
  ShieldAlert,
  Fuel,
  RotateCcw,
  CheckCircle2,
  XCircle
} from 'lucide-vue-next'
import {
  computeWaterDiamondMB,
  evaluateCellPhoneCall,
  evaluateStandbyTicket,
  TEXTBOOK_AIRLINE_INPUT,
  TEXTBOOK_CELLPHONE_INPUT
} from '~/utils/ch01Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Principle 3: Marginal Thinking Tabs
const activeLab = ref<'phone' | 'airline'>('phone')

// Lab A: Cell Phone (p. 6)
const phoneMinutes = ref(TEXTBOOK_CELLPHONE_INPUT.extraCallMinutes)
const phoneMB = ref(TEXTBOOK_CELLPHONE_INPUT.marginalBenefit)
const phoneRate = ref(TEXTBOOK_CELLPHONE_INPUT.perMinuteRate)

const phoneResult = computed(() =>
  evaluateCellPhoneCall({
    ...TEXTBOOK_CELLPHONE_INPUT,
    perMinuteRate: phoneRate.value,
    extraCallMinutes: phoneMinutes.value,
    marginalBenefit: phoneMB.value
  })
)

function resetPhone() {
  phoneMinutes.value = TEXTBOOK_CELLPHONE_INPUT.extraCallMinutes
  phoneMB.value = TEXTBOOK_CELLPHONE_INPUT.marginalBenefit
  phoneRate.value = TEXTBOOK_CELLPHONE_INPUT.perMinuteRate
}

// Lab B: Airline Standby (pp. 6–7)
const emptySeats = ref(TEXTBOOK_AIRLINE_INPUT.emptySeats)
const standbyOffer = ref(TEXTBOOK_AIRLINE_INPUT.standbyOffer)
const passengerMC = ref(TEXTBOOK_AIRLINE_INPUT.marginalCostPerPassenger)

const airlineResult = computed(() =>
  evaluateStandbyTicket({
    ...TEXTBOOK_AIRLINE_INPUT,
    emptySeats: emptySeats.value,
    standbyOffer: standbyOffer.value,
    marginalCostPerPassenger: passengerMC.value
  })
)

function resetAirline() {
  emptySeats.value = TEXTBOOK_AIRLINE_INPUT.emptySeats
  standbyOffer.value = TEXTBOOK_AIRLINE_INPUT.standbyOffer
  passengerMC.value = TEXTBOOK_AIRLINE_INPUT.marginalCostPerPassenger
}

// Water-Diamond Paradox
const waterCups = ref(12)
const diamondsOwned = ref(0)
const wdResult = computed(() => computeWaterDiamondMB(waterCups.value, diamondsOwned.value))

// Principle 4: Peltzman Seat Belt Law
const seatBeltLawActive = ref(true)

// Case Study: 2005–2008 Gasoline Price Surge ($2 -> $4)
const gasStories = [
  {
    title: '小型車與電動機車熱賣',
    detail: '美國油價從每加侖 $2 飆升至 $4，消費者放棄耗油 SUV，搶購小型節能車與速克達。'
  },
  {
    title: '自行車與大眾運輸爆量',
    detail: '自行車銷售與維修業績翻升，各地捷運、公車與鐵路通勤人數大幅增加。'
  },
  {
    title: '印度農民改用駱駝耕作',
    detail: '拉賈斯坦邦（Rajasthan）農民因拖拉機柴油成本大漲，重新買進駱駝取代機械。'
  },
  {
    title: '航空業搶訂省油新客機',
    detail: '雖然航空業受高油價衝擊，但波音 737 與空巴 A320 省油機型（省油達 40%）訂單爆滿。'
  },
  {
    title: '大學生改選線上課程',
    detail: '原本每天開車 30 分鐘通勤的大學生，為省油錢決定改選線上課程（Online Courses）。'
  },
  {
    title: '饒舌巨星改搭民航頭等艙',
    detail: 'Sean "Diddy" Combs 因私人飛機來回油費高達 20 萬美元以上，決定改搭一般商業班機。'
  }
]
const selectedStoryIdx = ref(0)

function markInteracted() {
  emit('complete')
}
</script>

<template>
  <section id="sec-marginal" class="scroll-mt-24 space-y-6">
    <!-- Principle 3: Marginal Thinking -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          <PhoneCall class="h-4 w-4" />
          <span>原理 3 · Rational People Think at the Margin</span>
        </div>
        <div class="flex gap-1.5">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
            :class="activeLab === 'phone' ? 'bg-indigo-600 text-white' : 'bg-stone-100 dark:bg-stone-800 text-slate-600 dark:text-stone-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40'"
            @click="activeLab = 'phone'; markInteracted()"
          >
            <PhoneCall class="h-3.5 w-3.5" />
            手機通話案例
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
            :class="activeLab === 'airline' ? 'bg-indigo-600 text-white' : 'bg-stone-100 dark:bg-stone-800 text-slate-600 dark:text-stone-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40'"
            @click="activeLab = 'airline'; markInteracted()"
          >
            <Plane class="h-3.5 w-3.5" />
            航空候補機票
          </button>
        </div>
      </div>

      <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
        理性的人在邊際思考：避開「平均成本陷阱」
      </h2>
      <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
        <strong class="text-slate-900 dark:text-stone-100">邊際變動（Marginal Change）</strong>是指對現有計畫的小幅微調。理性決策者只在<strong class="text-emerald-700 dark:text-emerald-300">邊際效益（MB）&gt; 邊際成本（MC）</strong>時採取行動，而不會被已經發生的固定成本或平均成本誤導。
      </p>

      <!-- Lab A: Cell Phone -->
      <div v-if="activeLab === 'phone'" class="mt-5 space-y-4">
        <div class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-3.5 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
          <strong class="text-indigo-900 dark:text-indigo-200">情境故事（手機通話）：</strong>
          假設你的手機方案每月固定月租費 <strong>$40</strong>，每講 1 分鐘另收 <strong>$0.10</strong>。你平常一個月講 100 分鐘，總帳單 $50（平均每分鐘 $0.50）。今天你想再多打一通 10 分鐘的電話給朋友，你覺得這通電話對自己值 $3——有人說「平均每分鐘 $0.50，講 10 分鐘要 $5，不划算！」，這是對的嗎？
        </div>
        <div class="grid gap-5 lg:grid-cols-2">
          <div class="space-y-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-800 dark:text-stone-200">方案參數：月租固定費 $40，平常每月講 100 分鐘</span>
              <button
                type="button"
                class="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                @click="resetPhone"
              >
                <RotateCcw class="h-3 w-3" />
                重設預設值
              </button>
            </div>

          <div>
            <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
              <span>每分鐘通話費率（Marginal Rate）</span>
              <span class="font-mono text-indigo-700 dark:text-indigo-300">${{ phoneRate.toFixed(2) }} / 分</span>
            </div>
            <input v-model.number="phoneRate" type="range" min="0" max="1" step="0.05" class="econ-slider mt-1.5 w-full" @input="markInteracted" />
          </div>

          <div>
            <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
              <span>打算多打的通話長度</span>
              <span class="font-mono text-indigo-700 dark:text-indigo-300">{{ phoneMinutes }} 分鐘</span>
            </div>
            <input v-model.number="phoneMinutes" type="range" min="2" max="30" step="1" class="econ-slider mt-1.5 w-full" @input="markInteracted" />
          </div>

          <div>
            <div class="flex justify-between text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <span>這通電話帶給你的邊際效益（MB）</span>
              <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">${{ phoneMB.toFixed(2) }}</span>
            </div>
            <input v-model.number="phoneMB" type="range" min="1" max="20" step="0.5" class="econ-slider-emerald mt-1.5 w-full" @input="markInteracted" />
          </div>
        </div>

        <div class="flex flex-col justify-between gap-3">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 p-3 text-center">
              <div class="text-[11px] text-slate-500 dark:text-stone-400">平均成本（陷阱）</div>
              <div class="mt-1 font-mono text-lg font-extrabold text-slate-700 dark:text-stone-300">${{ phoneResult.averageCostForCall.toFixed(2) }}</div>
              <div class="text-[10px] text-slate-400 dark:text-stone-500">(${{ phoneResult.averageCostPerMinute.toFixed(2) }}/分)</div>
            </div>
            <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/35 p-3 text-center">
              <div class="text-[11px] font-semibold text-amber-800 dark:text-amber-300">邊際成本 MC</div>
              <div class="mt-1 font-mono text-lg font-extrabold text-amber-900 dark:text-amber-200">${{ phoneResult.marginalCostForCall.toFixed(2) }}</div>
              <div class="text-[10px] text-amber-700 dark:text-amber-300">帳單實際增加</div>
            </div>
            <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/35 p-3 text-center">
              <div class="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">邊際效益 MB</div>
              <div class="mt-1 font-mono text-lg font-extrabold text-emerald-900 dark:text-emerald-200">${{ phoneMB.toFixed(2) }}</div>
              <div class="text-[10px] text-emerald-700 dark:text-emerald-300">主觀願付價值</div>
            </div>
          </div>

          <div
            class="rounded-xl border p-4"
            :class="phoneResult.shouldMakeCall ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/35' : 'border-rose-300 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/35'"
          >
            <div class="flex items-center gap-2 text-sm font-bold" :class="phoneResult.shouldMakeCall ? 'text-emerald-900 dark:text-emerald-200' : 'text-rose-900 dark:text-rose-200'">
              <CheckCircle2 v-if="phoneResult.shouldMakeCall" class="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <XCircle v-else class="h-4 w-4 text-rose-600 dark:text-rose-400" />
              <span>
                {{ phoneResult.shouldMakeCall ? '理性決策：應該打這通電話！' : '理性決策：不應該打這通電話' }}
              </span>
            </div>
            <p class="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-stone-300">
              邊際淨收益 = MB (${{ phoneMB.toFixed(2) }}) − MC (${{ phoneResult.marginalCostForCall.toFixed(2) }}) =
              <strong class="font-mono">{{ phoneResult.netMarginalGain >= 0 ? '+' : '' }}${{ phoneResult.netMarginalGain.toFixed(2) }}</strong>。
              <span v-if="phoneResult.shouldMakeCall && !phoneResult.averageCostTrapWouldMakeCall" class="text-indigo-700 dark:text-indigo-300 font-semibold">
                注意！若誤用平均成本 ${{ phoneResult.averageCostForCall.toFixed(2) }} 比較，你會錯失這筆淨賺的通話！
              </span>
            </p>
          </div>
        </div>
        </div>
      </div>

      <!-- Lab B: Airline Standby -->
      <div v-else class="mt-5 space-y-4">
        <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/50 dark:bg-amber-950/30 p-3.5 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
          <strong class="text-amber-900 dark:text-amber-200">情境故事（航空候補機票）：</strong>
          一架 200 人座客機即將從東岸飛往西岸，整趟飛行的燃油、機組與折舊總成本高達 <strong>$100,000</strong>（平均每個座位成本 <strong>$500</strong>）。就在關艙門前，機上還剩 10 個空位，此時一位沒有預約的候補旅客衝到登機口，願意掏出 <strong>$300</strong> 買票上機——這個價格遠低於平均成本 $500，航空公司該不該賣給他？
        </div>
        <div class="grid gap-5 lg:grid-cols-2">
          <div class="space-y-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-xs font-bold text-slate-800 dark:text-stone-200">班機參數：200 座客機飛一趟成本 $100,000（平均 $500/座）</span>
              <button
                type="button"
                class="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                @click="resetAirline"
              >
                <RotateCcw class="h-3 w-3" />
                重設預設值
              </button>
            </div>

          <div>
            <div class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
              <span>起飛前剩餘空位數</span>
              <span class="font-mono text-indigo-700 dark:text-indigo-300">{{ emptySeats }} 個空位</span>
            </div>
            <input v-model.number="emptySeats" type="range" min="0" max="30" step="1" class="econ-slider mt-1.5 w-full" @input="markInteracted" />
          </div>

          <div>
            <div class="flex justify-between text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <span>候補旅客願意支付的票價（MB）</span>
              <span class="font-mono font-bold text-emerald-700 dark:text-emerald-300">${{ standbyOffer }}</span>
            </div>
            <input v-model.number="standbyOffer" type="range" min="0" max="600" step="10" class="econ-slider-emerald mt-1.5 w-full" @input="markInteracted" />
          </div>

          <div>
            <div class="flex justify-between text-xs font-semibold text-amber-800 dark:text-amber-300">
              <span>多載一位乘客的邊際成本（花生與汽水 MC）</span>
              <span class="font-mono font-bold text-amber-700 dark:text-amber-300">${{ passengerMC }}</span>
            </div>
            <input v-model.number="passengerMC" type="range" min="5" max="100" step="5" class="econ-slider-amber mt-1.5 w-full" @input="markInteracted" />
          </div>
        </div>

        <div class="flex flex-col justify-between gap-3">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 p-3 text-center">
              <div class="text-[11px] text-slate-500 dark:text-stone-400">每座平均成本</div>
              <div class="mt-1 font-mono text-lg font-extrabold text-slate-700 dark:text-stone-300">${{ airlineResult.averageCostPerSeat }}</div>
            </div>
            <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/35 p-3 text-center">
              <div class="text-[11px] font-semibold text-amber-800 dark:text-amber-300">邊際成本 MC</div>
              <div class="mt-1 font-mono text-lg font-extrabold text-amber-900 dark:text-amber-200">${{ passengerMC }}</div>
            </div>
            <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/35 p-3 text-center">
              <div class="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">候補出價 MB</div>
              <div class="mt-1 font-mono text-lg font-extrabold text-emerald-900 dark:text-emerald-200">${{ standbyOffer }}</div>
            </div>
          </div>

          <div
            class="rounded-xl border p-4"
            :class="airlineResult.shouldSellTicket ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/35' : 'border-rose-300 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/35'"
          >
            <div class="flex items-center gap-2 text-sm font-bold" :class="airlineResult.shouldSellTicket ? 'text-emerald-900 dark:text-emerald-200' : 'text-rose-900 dark:text-rose-200'">
              <CheckCircle2 v-if="airlineResult.shouldSellTicket" class="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <XCircle v-else class="h-4 w-4 text-rose-600 dark:text-rose-400" />
              <span>
                {{
                  emptySeats === 0
                    ? '班機已客滿，無法售出候補機票'
                    : airlineResult.shouldSellTicket
                      ? `應該賣票！航空公司利潤增加 +$${airlineResult.profitChange}`
                      : '不應賣票：候補出價低於邊際成本'
                }}
              </span>
            </div>
            <p class="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-stone-300">
              <span v-if="airlineResult.belowAverageButProfitable">
                雖然票價 ${{ standbyOffer }} 低於平均成本 ${{ airlineResult.averageCostPerSeat }}，但飛機本來就要起飛，只要票價高於點心飲料等邊際成本 ${{ passengerMC }}，賣票就能增加利潤！
              </span>
              <span v-else-if="emptySeats === 0">
                一旦沒有空位，多載一位乘客的邊際成本將暴增（必須加開班機或拉下已購票乘客）。
              </span>
              <span v-else>
                理性企業只會在邊際收益大於邊際成本時增加銷售。
              </span>
            </p>
          </div>
        </div>
        </div>
      </div>

      <!-- Water-Diamond Paradox Mini Widget -->
      <div class="mt-5 rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/30 p-4">
        <div class="text-xs font-bold text-indigo-900 dark:text-indigo-200">
          延伸思考：水與鑽石悖論（Why is water cheap while diamonds are expensive?）
        </div>
        <div class="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <div class="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
              <span class="flex items-center gap-1"><Droplets class="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" /> 已擁有的水量：{{ waterCups }} 杯</span>
              <span class="font-mono text-sky-700 dark:text-sky-300">下一杯 MB = {{ wdResult.waterMB }}</span>
            </div>
            <input v-model.number="waterCups" type="range" min="0" max="20" step="1" class="econ-slider mt-1.5 w-full" @input="markInteracted" />
          </div>
          <div>
            <div class="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-stone-300">
              <span class="flex items-center gap-1"><Gem class="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" /> 已擁有的鑽石：{{ diamondsOwned }} 顆</span>
              <span class="font-mono text-indigo-700 dark:text-indigo-300">下一顆 MB = {{ wdResult.diamondMB }}</span>
            </div>
            <input v-model.number="diamondsOwned" type="range" min="0" max="10" step="1" class="econ-slider-amber mt-1.5 w-full" @input="markInteracted" />
          </div>
        </div>
        <p class="mt-2 text-xs text-slate-600 dark:text-stone-400">
          願付價格取決於「多一單位」的邊際效益。水雖攸關生存，但因供給充沛，多一杯水的邊際效益極低（試著把水量拉到 0 杯模擬沙漠情境！）；鑽石稀少，故多一顆的邊際效益極高。
        </p>
      </div>
    </div>

    <!-- Principle 4: Incentives -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
        <ShieldAlert class="h-4 w-4" />
        <span>原理 4 · People Respond to Incentives</span>
      </div>
      <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
        人們對誘因做出反應：政策的直接效果與非預期後果
      </h2>

      <div class="mt-3 rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
        <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
          背景故事 · 強制繫安全帶，為什麼沒讓死亡人數大幅下降？
        </div>
        1960 年代，消費者倡議者 Ralph Nader 出版《任何速度都不安全》（<em>Unsafe at Any Speed</em>），引爆社會對汽車安全的高度關注。美國國會隨即立法強制所有新車加裝安全帶，幾乎所有人都深信這會大幅減少車禍死亡人數。然而 1975 年，芝加哥大學經濟學家 Sam Peltzman 檢視實證數據後，卻發現了一個顛覆直覺的現象——安全帶竟然改變了駕駛人的開車習慣！
      </div>

      <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
        <strong class="text-slate-900 dark:text-stone-100">誘因（Incentive）</strong>是促使人們採取行動的獎賞或懲罰。這個經典案例提醒我們：分析任何政策時，不能只看「直接效果」，更必須思考政策如何改變誘因並引發「間接行為改變」。切換下方按鈕比較立法前後的差異：
      </p>

      <!-- Peltzman Interactive Toggle -->
      <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="text-xs font-bold text-slate-800 dark:text-stone-200">Peltzman 安全帶效應拆解（1975）</div>
          <div class="flex gap-1.5">
            <button
              type="button"
              class="rounded-lg px-3 py-1 text-xs font-semibold transition-colors"
              :class="!seatBeltLawActive ? 'bg-slate-800 text-white' : 'bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-slate-600 dark:text-stone-400'"
              @click="seatBeltLawActive = false; markInteracted()"
            >
              立法前（無安全帶）
            </button>
            <button
              type="button"
              class="rounded-lg px-3 py-1 text-xs font-semibold transition-colors"
              :class="seatBeltLawActive ? 'bg-rose-600 text-white' : 'bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-slate-600 dark:text-stone-400'"
              @click="seatBeltLawActive = true; markInteracted()"
            >
              強制安全帶立法後
            </button>
          </div>
        </div>

        <div class="mt-4 grid gap-3 sm:grid-cols-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
            <div class="text-[11px] font-bold uppercase text-indigo-600 dark:text-indigo-400">1. 直接效果（Direct Effect）</div>
            <p class="mt-1 text-xs leading-relaxed text-slate-700 dark:text-stone-300">
              {{
                seatBeltLawActive
                  ? '發生車禍時，繫安全帶顯著提高駕駛存活率，單次事故致死風險下降。'
                  : '若發生車禍，駕駛缺乏保護，受傷或死亡的代價極高。'
              }}
            </p>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
            <div class="text-[11px] font-bold uppercase text-amber-600 dark:text-amber-400">2. 間接誘因（Indirect Effect）</div>
            <p class="mt-1 text-xs leading-relaxed text-slate-700 dark:text-stone-300">
              {{
                seatBeltLawActive
                  ? '車禍代價降低 →「慢慢開、小心開」的邊際效益下降 → 駕駛開得更快、較不謹慎，事故總數增加！'
                  : '因車禍代價極高，駕駛傾向開得較慢且更專注（如同在結冰路面行駛）。'
              }}
            </p>
          </div>
          <div class="rounded-xl border p-3.5" :class="seatBeltLawActive ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/35' : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900'">
            <div class="text-[11px] font-bold uppercase text-rose-700 dark:text-rose-300">3. 淨結果（Net Outcome）</div>
            <p class="mt-1 text-xs leading-relaxed text-slate-800 dark:text-stone-200">
              {{
                seatBeltLawActive
                  ? 'Peltzman 實證指出：駕駛總死亡數變化不大，但沒有安全帶保護的「行人死亡數」反而上升！'
                  : '事故總數較少，但每次事故對駕駛本身的致命率較高。'
              }}
            </p>
          </div>
        </div>
      </div>

      <!-- Case Study: Gasoline Prices -->
      <div class="mt-5 rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-4">
        <div class="flex items-center gap-2 text-xs font-bold text-amber-900 dark:text-amber-200">
          <Fuel class="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <span>真實案例：2005–2008 美國油價從 $2 漲到 $4 的誘因連鎖反應（點擊探索）</span>
        </div>
        <div class="mt-3 flex flex-wrap gap-2">
          <button
            v-for="(story, idx) in gasStories"
            :key="story.title"
            type="button"
            class="rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all"
            :class="
              selectedStoryIdx === idx
                ? 'border-amber-500 bg-amber-600 text-white'
                : 'border-amber-200 dark:border-amber-800/70 bg-white dark:bg-stone-900 text-amber-900 dark:text-amber-200 hover:bg-amber-100/70 dark:hover:bg-amber-950/50'
            "
            @click="selectedStoryIdx = idx; markInteracted()"
          >
            {{ story.title }}
          </button>
        </div>
        <div class="mt-3 rounded-lg border border-amber-200 dark:border-amber-800/70 bg-white dark:bg-stone-900 p-3 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
          <strong class="text-amber-900 dark:text-amber-200">{{ gasStories[selectedStoryIdx].title }}：</strong>
          {{ gasStories[selectedStoryIdx].detail }}
        </div>
      </div>
    </div>
  </section>
</template>
