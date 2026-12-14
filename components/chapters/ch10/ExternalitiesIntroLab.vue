<script setup lang="ts">
const emit = defineEmits<{
  (e: 'complete'): void
}>()

interface ExternalityCase {
  id: string
  title: string
  icon: string
  actor: string
  bystander: string
  story: string
  correctType: 'negative' | 'positive'
  marketOutcome: string
  policyResponse: string
  explanation: string
}

const cases: ExternalityCase[] = [
  {
    id: 'paper-dioxin',
    title: '造紙廠排放戴奧辛',
    icon: 'i-lucide-factory',
    actor: '造紙廠與買紙的消費者',
    bystander: '周邊呼吸空氣與飲用河水的居民',
    story: '造紙廠生產白紙供應市場，但製程副產品戴奧辛（Dioxin）排入環境，提高附近居民罹癌與健康風險。',
    correctType: 'negative',
    marketOutcome: '市場過度生產（排污過多）',
    policyResponse: '環保排放管制、矯正稅（污染稅）或可交易污染許可證',
    explanation: '造紙廠與消費者在交易紙張時並未將居民的健康損害計入價格，對旁觀者造成未受補償的傷害，屬於負向外部性。'
  },
  {
    id: 'car-exhaust',
    title: '汽車廢氣與霧霾',
    icon: 'i-lucide-car',
    actor: '開車通勤的駕駛人',
    bystander: '路人與都市裡所有呼吸空氣的市民',
    story: '每輛燃油汽車行駛時會排放廢氣形成霧霾與溫室氣體，影響非駕駛人的呼吸健康。',
    correctType: 'negative',
    marketOutcome: '開車里程過多、空污過量',
    policyResponse: '制定車輛排氣標準，並對汽油課徵重稅以減少行駛量',
    explanation: '駕駛人只付了油錢與保養費，並未補償路人吸入廢氣的健康損失，因此容易過度開車。'
  },
  {
    id: 'historic-building',
    title: '歷史老建築修復',
    icon: 'i-lucide-landmark',
    actor: '自費整修古蹟外觀的屋主',
    bystander: '經過街道欣賞建築美感與歷史氛圍的市民與遊客',
    story: '屋主花大錢修復百年老屋，讓整條街區變得優雅迷人、吸引人潮，但路人欣賞建築完全免費。',
    correctType: 'positive',
    marketOutcome: '老建築被過早拆除、修復數量不足',
    policyResponse: '限制任意拆除古蹟，並提供修繕補助或稅負減免',
    explanation: '屋主無法向每位駐足欣賞的路人收費，無法獨享修復帶來的全部社會效益，屬於正向外部性。'
  },
  {
    id: 'barking-dog',
    title: '半夜吠叫的鄰居小狗',
    icon: 'i-lucide-dog',
    actor: '享受養狗樂趣的飼主',
    bystander: '被噪音吵得睡不著覺的鄰居',
    story: '飼主喜歡養狗作伴，但狗狗半夜頻繁吠叫，讓隔壁鄰居長期睡眠不足、精神耗弱。',
    correctType: 'negative',
    marketOutcome: '飼主採取的防噪音措施不足',
    policyResponse: '地方安寧法規（禁止擾鄰），或透過鄰里私人協商解決',
    explanation: '飼主並未承擔鄰居失眠的痛苦成本，因此不會主動投入足夠心力訓練狗狗或做隔音。'
  },
  {
    id: 'tech-research',
    title: '前沿科技與基礎研發',
    icon: 'i-lucide-cpu',
    actor: '投入資金進行研發的科技公司或科學家',
    bystander: '後來借鏡新知識開發更多產品的其他企業與全體社會',
    story: '一項突破性的演算法或新材料誕生後，知識會擴散到整個產業，帶動所有人的生產力與生活水準。',
    correctType: 'positive',
    marketOutcome: '私人市場投入的研發資源過少',
    policyResponse: '專利保護制度（賦予一定期間的專屬財產權）與研發租稅抵減',
    explanation: '發明人難以獨佔新知識帶來的全部外溢利益，若沒有專利或補貼，研發投入會低於社會最適水準。'
  },
  {
    id: 'lojack-vs-club',
    title: '汽車隱形 GPS 追蹤器（Lojack）',
    icon: 'i-lucide-radar',
    actor: '在車內安裝隱形追蹤器的車主',
    bystander: '街上其他所有未安裝追蹤器的車主',
    story: '不同於一眼看得到的方向盤鎖（會把小偷趕去偷別人的車），隱形 GPS 追蹤器能幫警方順藤摸瓜破獲整個竊車集團。',
    correctType: 'positive',
    marketOutcome: '安裝追蹤器的車主比社會最適人數還少',
    policyResponse: '保險費率折扣或政府補貼隱形防盜追蹤裝置',
    explanation: '方向盤鎖帶來負向外部性（轉嫁失竊風險給鄰車），而隱形 GPS 追蹤器提高偷車被抓的機率、降低全體失竊率，對其他車主是正向外部性！'
  }
]

const answers = ref<Record<string, 'negative' | 'positive'>>({})

const answeredCount = computed(() => Object.keys(answers.value).length)
const correctCount = computed(() =>
  cases.filter((c) => answers.value[c.id] === c.correctType).length
)

function chooseType(caseId: string, choice: 'negative' | 'positive') {
  answers.value[caseId] = choice
  emit('complete')
}

function resetQuiz() {
  answers.value = {}
}

// Urban vs. Suburban carbon gap data (Manhattan vs. Westchester County, tons CO2 / year)
const carbonBreakdown = [
  { label: '交通通勤（開車里程）', city: 1.8, suburb: 4.0, gap: 2.2, color: 'bg-indigo-500' },
  { label: '家庭用電（空調與照明）', city: 2.5, suburb: 4.5, gap: 2.0, color: 'bg-amber-500' },
  { label: '居家暖氣（空間大小與保溫）', city: 2.2, suburb: 5.0, gap: 2.8, color: 'bg-rose-500' }
]
const maxBarTons = 5.5
</script>

<template>
  <section
    id="sec-intro"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">核心概念 · 市場失靈</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">
            已完成 {{ answeredCount }} / {{ cases.length }} 題
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          什麼是外部性（Externality）？為什麼「看不見的手」會失靈？
        </h2>
      </div>
      <UButton
        v-if="answeredCount > 0"
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetQuiz"
      >
        重設挑戰
      </UButton>
    </div>

    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 河流上游的造紙廠
      </div>
      想像河邊有一家造紙廠，每天賣出大量白紙滿足辦公與印刷需求。表面上，買賣雙方你情我願，價格由市場供需決定；
      然而造紙過程中會產生有毒副產品「戴奧辛（Dioxin）」排入環境，悄悄提高下游居民罹癌與健康風險。
      造紙廠與買紙的顧客都不必為這筆健康代價付錢，於是「看不見的手」雖然擅長協調買賣雙方，卻忽略了無辜的旁觀者（Bystanders）——這就是<strong>外部性（Externality）</strong>造成的市場失靈。
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30 p-4">
        <div class="flex items-center gap-2 text-sm font-bold text-rose-800 dark:text-rose-300 mb-1">
          <UIcon name="i-lucide-trending-down" class="size-4 shrink-0" />
          負向外部性（Negative Externality）
        </div>
        <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
          一個人的行為對旁觀者造成<strong>不利影響</strong>卻未支付補償。由於決策者只看私人成本，市場往往會<strong>過度生產或過度消費</strong>。
        </p>
      </div>
      <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-4">
        <div class="flex items-center gap-2 text-sm font-bold text-emerald-800 dark:text-emerald-300 mb-1">
          <UIcon name="i-lucide-sparkles" class="size-4 shrink-0" />
          正向外部性（Positive Externality）
        </div>
        <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
          一個人的行為對旁觀者帶來<strong>額外好處</strong>卻未獲得報酬。由於決策者無法獨享全部效益，市場往往會<strong>生產不足或投入過少</strong>。
        </p>
      </div>
    </div>

    <!-- Interactive Classification Challenge -->
    <div class="space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200 flex items-center gap-2">
          <UIcon name="i-lucide-clipboard-check" class="size-4 text-indigo-600 dark:text-indigo-400" />
          互動挑戰：辨識 6 個真實生活中的外部性
        </h3>
        <span v-if="answeredCount > 0" class="text-xs font-medium text-slate-600 dark:text-stone-400">
          目前答對 <strong class="text-emerald-700 dark:text-emerald-300">{{ correctCount }}</strong> / {{ answeredCount }} 題
        </span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
        <div
          v-for="item in cases"
          :key="item.id"
          class="rounded-xl border p-4 transition-colors flex flex-col justify-between gap-3"
          :class="
            !answers[item.id]
              ? 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40'
              : answers[item.id] === item.correctType
                ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/30'
                : 'border-rose-300 dark:border-rose-700 bg-rose-50/40 dark:bg-rose-950/30'
          "
        >
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-stone-100">
                <UIcon :name="item.icon" class="size-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span>{{ item.title }}</span>
              </div>
              <UBadge
                v-if="answers[item.id]"
                :color="answers[item.id] === item.correctType ? 'success' : 'error'"
                variant="subtle"
                size="xs"
              >
                {{ answers[item.id] === item.correctType ? '判斷正確' : '再想一下' }}
              </UBadge>
            </div>
            <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 leading-relaxed">
              {{ item.story }}
            </p>
            <div class="text-xs text-slate-500 dark:text-stone-400 space-y-0.5">
              <div><span class="font-semibold text-slate-700 dark:text-stone-300">行為者：</span>{{ item.actor }}</div>
              <div><span class="font-semibold text-slate-700 dark:text-stone-300">旁觀者：</span>{{ item.bystander }}</div>
            </div>
          </div>

          <div class="space-y-2.5">
            <div class="flex flex-wrap gap-2">
              <UButton
                size="xs"
                :color="answers[item.id] === 'negative' ? 'error' : 'neutral'"
                :variant="answers[item.id] === 'negative' ? 'solid' : 'outline'"
                icon="i-lucide-minus-circle"
                @click="chooseType(item.id, 'negative')"
              >
                負向外部性
              </UButton>
              <UButton
                size="xs"
                :color="answers[item.id] === 'positive' ? 'success' : 'neutral'"
                :variant="answers[item.id] === 'positive' ? 'solid' : 'outline'"
                icon="i-lucide-plus-circle"
                @click="chooseType(item.id, 'positive')"
              >
                正向外部性
              </UButton>
            </div>

            <div
              v-if="answers[item.id]"
              class="rounded-lg bg-white/90 dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 p-3 text-xs space-y-1.5 text-slate-700 dark:text-stone-300"
            >
              <p class="leading-relaxed">{{ item.explanation }}</p>
              <div class="pt-1 border-t border-stone-100 dark:border-stone-800/80 flex flex-col gap-0.5">
                <div><strong class="text-slate-900 dark:text-stone-100">市場偏差：</strong>{{ item.marketOutcome }}</div>
                <div><strong class="text-indigo-700 dark:text-indigo-300">常見對策：</strong>{{ item.policyResponse }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Counterintuitive Insight: Skyscrapers Are Green -->
    <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 space-y-3">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div class="flex items-center gap-2">
          <UIcon name="i-lucide-building-2" class="size-4 text-indigo-700 dark:text-indigo-300 shrink-0" />
          <h3 class="text-sm font-bold text-indigo-950 dark:text-indigo-100">
            反直覺思考：住在高樓林立的市中心，反而比住在森林郊區更環保？
          </h3>
        </div>
        <UBadge color="primary" variant="soft" size="xs">每戶每年差距約 7 噸碳排</UBadge>
      </div>
      <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
        許多人直覺認為「森林小屋最環保、都市水泥叢林最污染」，但經濟學家比較美國大都會（如紐約曼哈頓 vs. 郊區威斯特徹斯特郡）相同所得與人數的家庭後發現：
        市中心因人口高密度、通勤距離短、公寓共享牆面保溫且空間較精簡，<strong>平均每戶每年比郊區家庭少排放約 7 噸二氧化碳</strong>。
      </p>

      <div class="space-y-2.5 bg-white dark:bg-stone-900 rounded-xl border border-indigo-100 dark:border-indigo-900/60 p-3 sm:p-4">
        <div
          v-for="row in carbonBreakdown"
          :key="row.label"
          class="space-y-1"
        >
          <div class="flex flex-wrap items-center justify-between gap-1 text-xs">
            <span class="font-semibold text-slate-800 dark:text-stone-200">{{ row.label }}</span>
            <span class="text-emerald-700 dark:text-emerald-300 font-semibold">市中心少排約 {{ row.gap }} 噸 / 年</span>
          </div>
          <div class="space-y-1">
            <div class="flex items-center gap-2 text-xs">
              <span class="w-16 shrink-0 text-slate-500 dark:text-stone-400">市中心</span>
              <div class="flex-1 h-2.5 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                <div
                  class="h-full rounded-full bg-emerald-500 transition-all"
                  :style="{ width: `${(row.city / maxBarTons) * 100}%` }"
                />
              </div>
              <span class="w-12 text-right font-mono text-slate-700 dark:text-stone-300">{{ row.city }}t</span>
            </div>
            <div class="flex items-center gap-2 text-xs">
              <span class="w-16 shrink-0 text-slate-500 dark:text-stone-400">郊區獨棟</span>
              <div class="flex-1 h-2.5 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                <div
                  class="h-full rounded-full transition-all"
                  :class="row.color"
                  :style="{ width: `${(row.suburb / maxBarTons) * 100}%` }"
                />
              </div>
              <span class="w-12 text-right font-mono text-slate-700 dark:text-stone-300">{{ row.suburb }}t</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
