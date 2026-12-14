<script setup lang="ts">
import { AlertTriangle, Compass, Newspaper } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

interface AllocationMechanism {
  id: string
  nameZh: string
  nameEn: string
  shelfStatus: string
  hoardingRisk: string
  econVerdict: string
  pros: string
  cons: string
  badgeClass: string
}

const mechanisms: AllocationMechanism[] = [
  {
    id: 'anti-gouging',
    nameZh: '禁止漲價法（先搶先贏）',
    nameEn: 'Anti-Gouging Law (First-Come, First-Served)',
    shelfStatus: '貨架瞬間被搶空',
    hoardingRisk: '極高：消費者會一口氣囤積 12 顆電池或數箱瓶裝水',
    econVerdict: '出發點是道德公平，但實際上鼓勵囤貨、製造嚴重短缺，讓慢一步的居民完全買不到。',
    pros: '帳面價格維持平日水準，符合直覺道德觀感。',
    cons: '「誰跑得快誰就拿到」並非真正公平，且無法吸引外地物資加速運入災區。',
    badgeClass: 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
  },
  {
    id: 'lottery',
    nameZh: '抽籤分配制',
    nameEn: 'Lottery System',
    shelfStatus: '僅中籤者能買到',
    hoardingRisk: '中：容易衍生黑市轉售',
    econVerdict: '沒中籤的家庭還是得向中籤者高價收購，漲價利益只是從商家轉移到中籤的消費者手中。',
    pros: '每個人在機率上平等。',
    cons: '無法保證最急需物資的人拿到貨，且會出現二手轉賣（黃牛）。',
    badgeClass: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
  },
  {
    id: 'rationing',
    nameZh: '政府計畫配給制',
    nameEn: 'Government Rationing',
    shelfStatus: '依配給券領取',
    hoardingRisk: '低，但行政延誤嚴重',
    econVerdict: '如同二戰時期配給制，需要龐大官僚規劃與不可能掌握的即時資訊；颶風來襲前根本來不及建置。',
    pros: '理論上可依家庭人數分配基本份額。',
    cons: '資訊成本極高、行政反應過慢，難以應付突發天災。',
    badgeClass: 'bg-slate-200 dark:bg-stone-700 text-slate-800 dark:text-stone-200'
  },
  {
    id: 'market-price',
    nameZh: '市場自由價格機制',
    nameEn: 'Market Prices (Allowing Prices to Rise)',
    shelfStatus: '貨架仍有存貨可供購買',
    hoardingRisk: '低：高價促使大家只買真正需要的份量',
    econVerdict: '價格上漲能抑制過度消費與囤貨（原本買 12 顆電池改買 6 顆），讓有限物資分散到更多家庭手中；對低收入戶的預算壓力，則更適合事後以「移轉支付（Transfer Payments）」補助解決。',
    pros: '自動節制囤貨、擴大物資涵蓋家庭數，並提供誘因讓商家連夜調貨。',
    cons: '短期加重低收入家庭的預算負擔，在政治與輿論上常引發強烈反彈。',
    badgeClass: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
  }
]

const selectedId = ref<string>('anti-gouging')
const activeMech = computed(
  () => mechanisms.find((m) => m.id === selectedId.value) ?? mechanisms[0]
)

function selectMechanism(id: string) {
  selectedId.value = id
  emit('complete')
}
</script>

<template>
  <section id="sec-allocation" class="scroll-mt-24 space-y-6">
    <!-- 4-5 Conclusion: How Prices Allocate Resources -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
        <Compass class="h-4 w-4" />
        <span>核心結論 · 價格如何配置稀少資源</span>
      </div>
      <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
        價格是「看不見的手」的指揮棒
      </h2>
      <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
        在市場經濟中，沒有中央計畫機構決定誰該住海景第一排、誰該去當農夫。<strong>價格（Prices）</strong>就是協調數百萬人分散決策的訊號系統：
      </p>

      <div class="mt-4 grid gap-4 sm:grid-cols-2">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4">
          <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300">配置稀少資源：誰能住在海邊？</div>
          <p class="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
            海景土地數量有限，不可能人人都擁有。海景地價會自動調整，直到願意且有能力支付該價格的買家數量恰好等於土地供給量。價格成為配給稀少資源的機制。
          </p>
        </div>
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4">
          <div class="text-xs font-bold text-amber-700 dark:text-amber-300">引導生產決策：誰來種田？</div>
          <p class="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
            糧食價格與農業工資（勞動力價格）的變動，會自動吸引足夠的人選擇務農，確保社會擁有充足的糧食，無需政府強制指派職業。
          </p>
        </div>
      </div>
    </div>

    <!-- In the News: Price Gouging after Disasters (pp. 84-85) -->
    <div class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
      <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
        <Newspaper class="h-4 w-4" />
        <span>時事思辨 · 災後漲價是「反向搶劫」嗎？</span>
      </div>
      <h3 class="mt-1 text-xl font-bold text-slate-900 dark:text-stone-100">
        颶風桑迪（Hurricane Sandy）後的物資配置模擬器
      </h3>
      <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
        2012 年颶風桑迪重創美國東岸，停電與搶購潮讓市區出現驚人標價：可樂一罐 $4、布魯克林飯店一晚 $500、一對 D 號電池 $6.99。許多州因此立法嚴懲「災後哄抬價格（Price Gouging）」，並稱之為「反向搶劫」。但經濟專欄作家 John Carney 提出一個尖銳的問題：<strong>當災後需求暴增、物資明顯不夠所有人分時，如果不靠價格分配，社會改用其他方式分配真的比較好嗎？</strong>點選以下四種配置機制，比較它們的真實後果：
      </p>

      <div class="mt-4 flex flex-wrap gap-2">
        <button
          v-for="m in mechanisms"
          :key="m.id"
          type="button"
          class="rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all"
          :class="
            selectedId === m.id
              ? 'border-indigo-500 bg-indigo-600 text-white shadow-sm'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-stone-900'
          "
          @click="selectMechanism(m.id)"
        >
          {{ m.nameZh }}
        </button>
      </div>

      <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 class="text-lg font-bold text-slate-900 dark:text-stone-100">{{ activeMech.nameZh }}</h4>
            <div class="text-xs font-medium text-slate-500 dark:text-stone-400">{{ activeMech.nameEn }}</div>
          </div>
          <span class="rounded-full px-3 py-1 text-xs font-bold" :class="activeMech.badgeClass">
            貨架狀況：{{ activeMech.shelfStatus }}
          </span>
        </div>

        <div class="grid gap-3 sm:grid-cols-2 text-xs sm:text-sm">
          <div class="rounded-lg bg-white dark:bg-stone-900 p-3.5 border border-stone-200 dark:border-stone-800">
            <div class="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">優點</div>
            <p class="mt-1 text-slate-700 dark:text-stone-300">{{ activeMech.pros }}</p>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 p-3.5 border border-stone-200 dark:border-stone-800">
            <div class="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">缺點與副作用</div>
            <p class="mt-1 text-slate-700 dark:text-stone-300">{{ activeMech.cons }}</p>
          </div>
        </div>

        <div class="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-3.5 text-xs sm:text-sm text-slate-800 dark:text-stone-200">
          <div class="flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-200 mb-1">
            <AlertTriangle class="h-4 w-4 text-amber-600 dark:text-amber-400" />
            囤貨風險：{{ activeMech.hoardingRisk }}
          </div>
          <p class="leading-relaxed">{{ activeMech.econVerdict }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
