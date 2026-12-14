<script setup lang="ts">
const emit = defineEmits<{
  (e: 'complete'): void
}>()

const agreementMode = ref<'unilateral' | 'multilateral'>('multilateral')
const debateView = ref<'market' | 'safety-net'>('market')
const parableStep = ref<number>(0)

const agreementTabs = [
  { label: '單邊開放（Unilateral）', value: 'unilateral' },
  { label: '多邊協定（Multilateral / WTO）', value: 'multilateral' }
]

const debateTabs = [
  { label: '觀點 A：不應特別補償（市場自由）', value: 'market' },
  { label: '觀點 B：強化社會安全網（分配關懷）', value: 'safety-net' }
]

interface ParableStage {
  badge: string
  title: string
  body: string
  highlight: string
}

const parableStages: ParableStage[] = [
  {
    badge: '第 1 幕 · 民調壓力',
    title: '總統決定繼續封閉市場',
    body: '孤島國總統看了最新民調，發現多數民眾對「開放國際貿易」感到不安，於是決定無視經濟顧問團的建議，繼續禁止紡織品進出口，國內維持高價的封閉均衡。',
    highlight: '現實寫照：經濟學家普遍支持自由貿易，但民調往往顯示大眾對自由貿易抱持懷疑。'
  },
  {
    badge: '第 2 幕 · 神祕發明',
    title: '一位天才發明了「小麥變布料」工廠',
    body: '某天，一位神祕的孤島國發明家宣稱開發出超低成本的新製程——不需棉花、不需羊毛、幾乎不需人力，只要把「小麥」送進工廠，就能變出大量物美價廉的紡織品！',
    highlight: '紡織價格大跌，全國生活水準提升；原本的紡織工人雖歷經陣痛，但也陸續轉去種小麥或進入新興產業。大家讚嘆這是科技進步的奇蹟。'
  },
  {
    badge: '第 3 幕 · 記者臥底',
    title: '驚人真相曝光：根本沒有新機器！',
    body: '幾年後，一名報社記者潛入工廠調查，赫然發現裡面根本沒有什麼黑科技——發明家只是偷偷把小麥走私到國外，再從外國換回便宜的紡織品！',
    highlight: '他唯一「發明」的東西，其實就是國際貿易的比較利益與貿易利得。'
  },
  {
    badge: '第 4 幕 · 荒謬結局',
    title: '工廠遭查封，生活水準倒退回原點',
    body: '真相曝光後，政府震怒並立刻關閉工廠，紡織品價格重新飆漲、勞工退回舊紡織廠，全國生活水準跌回從前。這位「騙子」被送進監獄並遭到全民嘲笑——畢竟，他不是發明家，只是一位經濟學家。',
    highlight: '核心洞見：在經濟學家眼中，國際貿易就像一種「提升生產效率的新技術」，能用更少的資源換取更多商品、提高整體生活水準。'
  }
]

function setParableStep(idx: number) {
  parableStep.value = idx
  emit('complete')
}
</script>

<template>
  <section id="sec-policy-debates" class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm">
    <div>
      <div class="flex flex-wrap items-center gap-2 mb-1">
        <UBadge color="primary" variant="subtle" size="sm">現實政治與制度 · 貿易協定與思辨</UBadge>
      </div>
      <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
        貿易政治、多邊協定（WTO）與神祕發明家寓言
      </h2>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 為什麼保護主義難以消除，又該如何推動開放？
      </div>
      歷史經驗顯示，1930 年代經濟大蕭條期間各國競相祭出高關稅與「以鄰為壑（Beggar-thy-neighbor）」政策，反而讓全球貿易崩盤；而且關稅一旦上路，既得利益者就會拼命阻止取消。既然自由貿易對整體有利，現實世界各國如何克服政治阻力？又該如何回應全球化對所得分配的擔憂？
    </div>

    <!-- Part 1: Unilateral vs Multilateral & WTO -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
          <UIcon name="i-lucide-globe" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          通往自由貿易的兩條路：單邊開放 vs. 多邊協定
        </h3>
        <UBadge color="success" variant="soft" size="xs" class="self-start sm:self-auto">
          GATT / WTO 讓平均關稅從 ~40% 降至 ~5%
        </UBadge>
      </div>

      <UTabs
        v-model="agreementMode"
        :items="agreementTabs"
        size="xs"
        color="primary"
        variant="pill"
        @update:model-value="emit('complete')"
      />

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3.5 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-stone-300">
          <div class="font-bold text-slate-900 dark:text-stone-100">
            {{ agreementMode === 'unilateral' ? '單邊做法：獨自拆除貿易壁壘' : '多邊做法：與貿易夥伴同步降稅' }}
          </div>
          <p v-if="agreementMode === 'unilateral'" class="leading-relaxed">
            一國不等待他國承諾，主動取消自己的關稅與配額。歷史案例包括 <strong>19 世紀的英國</strong>，以及近代的<strong>智利與南韓</strong>。優點是行動迅速、不必擔心國際談判破局；缺點是無法換取外國同步降低對我方出口品的關稅。
          </p>
          <p v-else class="leading-relaxed">
            透過國際談判，各國互相承諾降低關稅。代表案例包括 <strong>北美自由貿易協定（NAFTA）</strong>，以及二戰後成立的 <strong>關稅暨貿易總協定（GATT）</strong> 與 1995 年設立於日內瓦的 <strong>世界貿易組織（WTO）</strong>——負責執行協定、提供談判平台並仲裁貿易爭端。
          </p>
        </div>

        <div class="rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3.5 space-y-2 text-xs sm:text-sm">
          <div class="font-bold text-slate-900 dark:text-stone-100 flex items-center gap-1.5">
            <UIcon name="i-lucide-scale" class="w-4 h-4 text-amber-600 dark:text-amber-400" />
            國內政治力天平比較
          </div>
          <div v-if="agreementMode === 'unilateral'" class="space-y-2">
            <div class="flex items-center justify-between text-xs">
              <span class="text-rose-700 dark:text-rose-300 font-semibold">反對降稅：孤島國紡織業（集中、強力遊說）</span>
              <span class="font-bold text-rose-700 dark:text-rose-300">政治影響力高</span>
            </div>
            <div class="w-full h-2.5 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
              <div class="h-full bg-rose-500 w-4/5 rounded-full" />
            </div>
            <div class="flex items-center justify-between text-xs">
              <span class="text-emerald-700 dark:text-emerald-300 font-semibold">支持降稅：一般消費者（人數眾多但分散）</span>
              <span class="font-bold text-slate-500 dark:text-stone-400">難組織動員</span>
            </div>
            <div class="w-full h-2.5 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
              <div class="h-full bg-emerald-500 w-1/4 rounded-full" />
            </div>
            <p class="text-xs text-slate-600 dark:text-stone-400 pt-1">
              結果：單獨調降紡織品關稅，政治上往往阻力重重。
            </p>
          </div>
          <div v-else class="space-y-2">
            <div class="flex items-center justify-between text-xs">
              <span class="text-rose-700 dark:text-rose-300 font-semibold">反對陣營：孤島國紡織業（擔心進口競爭）</span>
              <span class="font-bold text-rose-600 dark:text-rose-400">集中反對</span>
            </div>
            <div class="w-full h-2.5 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
              <div class="h-full bg-rose-400 w-3/5 rounded-full" />
            </div>
            <div class="flex items-center justify-between text-xs">
              <span class="text-emerald-700 dark:text-emerald-300 font-semibold">支持陣營：消費者 ＋ 孤島國小麥農（換得鄰國降稅）</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">出口商強力挺進！</span>
            </div>
            <div class="w-full h-2.5 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
              <div class="h-full bg-emerald-500 w-11/12 rounded-full" />
            </div>
            <p class="text-xs text-emerald-800 dark:text-emerald-300 pt-1">
              結果：多邊協定把「出口生產者（如小麥農）」拉進支持陣營，成功克服保護主義阻力！
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Part 2: Should Winners Compensate Losers? -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3">
      <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100 flex items-center gap-2">
        <UIcon name="i-lucide-messages-square" class="w-4 h-4 text-amber-600 dark:text-amber-400" />
        經濟學家內部思辨：贏家應該補償輸家嗎？
      </h3>
      <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400">
        雖然經濟學家大多同意自由貿易會讓國家整體變富（提升效率），但面對「受衝擊的勞工是否需要政府補償或協助」以及「所得分配不均」問題，學者間存在不同見解：
      </p>

      <UTabs
        v-model="debateView"
        :items="debateTabs"
        size="xs"
        color="secondary"
        variant="pill"
        @update:model-value="emit('complete')"
      />

      <div v-if="debateView === 'market'" class="rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/30 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-2 leading-relaxed">
        <div class="font-bold text-indigo-900 dark:text-indigo-200">自由市場派觀點：日常交易本無補償義務</div>
        <p>
          幾乎每個人從出生起都持續享受著與他人自由貿易的好處。若你在網路上找到更便宜的洗髮精、或搬進更划算的公寓，你並不會覺得道德上必須補償原本的藥局老闆或舊房東。
        </p>
        <p>
          同樣地，過去的保護關稅本質上是強迫消費者多付錢補貼特定產業；當自由貿易讓消費者重獲選擇權時，納稅人並沒有道德義務去補償失去特權保護的產業。
        </p>
      </div>

      <div v-else class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-2 leading-relaxed">
        <div class="font-bold text-amber-900 dark:text-amber-200">分配關懷派觀點：低薪國家貿易衝擊工資，但解方是安全網而非關稅</div>
        <p>
          當已開發國家與開發中低薪國家的製造業貿易大幅增加時，高學歷勞工受益於研發與出口機會，但學歷較低的勞工可能面臨實質工資下行壓力，低價進口商品未必足以完全彌補其損失——也就是<strong>自由貿易雖提高效率，卻可能擴大所得不均</strong>。
        </p>
        <p>
          即便如此，多數這派經濟學家依然<strong>反對退回保護主義</strong>，而是主張維持開放貿易、同時透過<strong>強化社會安全網與職訓補助</strong>來協助受衝擊的勞工。
        </p>
      </div>
    </div>

    <!-- Part 3: Interactive Parable of the Inventor -->
    <div class="mt-5 rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 space-y-3">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h3 class="text-sm sm:text-base font-bold text-emerald-950 dark:text-emerald-100 flex items-center gap-2">
          <UIcon name="i-lucide-book-open" class="w-4 h-4 text-emerald-700 dark:text-emerald-300" />
          互動寓言：《神祕的紡織發明家》
        </h3>
        <span class="text-xs text-emerald-800 dark:text-emerald-300 font-medium">
          點擊進度條逐步揭曉真相（{{ parableStep + 1 }} / {{ parableStages.length }}）
        </span>
      </div>

      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="(stage, idx) in parableStages"
          :key="stage.badge"
          size="xs"
          :color="parableStep === idx ? 'success' : 'neutral'"
          :variant="parableStep === idx ? 'solid' : 'soft'"
          @click="setParableStep(idx)"
        >
          {{ stage.badge }}
        </UButton>
      </div>

      <div class="rounded-xl bg-white dark:bg-stone-900 border border-emerald-200 dark:border-emerald-800/70 p-4 space-y-2">
        <div class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
          {{ parableStages[parableStep].title }}
        </div>
        <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
          {{ parableStages[parableStep].body }}
        </p>
        <div class="rounded-lg bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/60 px-3 py-2 text-xs sm:text-sm font-medium text-emerald-900 dark:text-emerald-200">
          {{ parableStages[parableStep].highlight }}
        </div>
        <div class="pt-1 flex justify-between">
          <UButton
            size="xs"
            variant="ghost"
            color="neutral"
            icon="i-lucide-chevron-left"
            :disabled="parableStep === 0"
            @click="setParableStep(Math.max(0, parableStep - 1))"
          >
            上一幕
          </UButton>
          <UButton
            size="xs"
            variant="soft"
            color="success"
            trailing-icon="i-lucide-chevron-right"
            :disabled="parableStep === parableStages.length - 1"
            @click="setParableStep(Math.min(parableStages.length - 1, parableStep + 1))"
          >
            下一幕
          </UButton>
        </div>
      </div>
    </div>
  </section>
</template>
