<script setup lang="ts">
const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activePolicyTab = ref<'housing' | 'income'>('housing')

const policyTabs = [
  { label: '居住政策：租金管制 vs. 租金補貼', value: 'housing', icon: 'i-lucide-home' },
  { label: '低薪援助：最低工資 vs. 薪資補貼', value: 'income', icon: 'i-lucide-wallet' }
]

const crisisSteps = [
  {
    step: '01',
    title: '壓低法定零售價',
    detail: '政府為對抗高通膨、照顧弱勢，對牛奶、雞肉、食用油、咖啡與衛生紙等數十種民生商品強制訂定極低的價格上限。'
  },
  {
    step: '02',
    title: '生產者無利可圖而減產',
    detail: '法定售價逼近甚至低於農民與工廠的生產成本，業者停止投資肥料與設備、縮減產量，連百年咖啡出口國都反過來被迫進口咖啡豆。'
  },
  {
    step: '03',
    title: '貨架空蕩與排隊潮',
    detail: '超過四成門市買不到奶粉與基本食材，民眾清晨六點半就在補貼商店外大排長龍，浪費大量時間卻只能「有什麼買什麼」。'
  },
  {
    step: '04',
    title: '黑市高價與效率雙輸',
    detail: '店內消失的商品轉而以更高價格出現在黑市。本意想保護弱勢的管制，最後反而讓一般家庭付出更高的時間與金錢代價。'
  }
]

function markInteracted() {
  emit('complete')
}
</script>

<template>
  <section
    id="sec-policy-evaluation"
    class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 mb-1">
          <UBadge color="error" variant="subtle" size="sm">
            政策評估 · 市場訊號與替代方案
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          評估價格管制：失真的訊號與補貼替代方案
        </h2>
      </div>
    </div>

    <!-- Self-contained Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 為什麼產油大國的超市卻買不到牛奶與衛生紙？
      </div>
      價格不是隨機決定的數字，而是匯集數百萬買賣雙方決策、用來引導資源配置的訊號。當一個資源豐富的國家為了讓窮人買得起食物，用法律全面壓低民生用品售價時，卻出現了令人震驚的畫面：清晨天還沒亮，民眾就排隊兩小時只為了買一隻冷凍雞或一瓶食用油。經濟學家因此主張——<strong>幫助弱勢可以透過「補貼」，而不必破壞價格訊號</strong>。
    </div>

    <!-- Real-world Crisis Chain -->
    <div class="mt-5">
      <div class="text-sm font-bold text-slate-800 dark:text-stone-200 mb-3 flex items-center gap-2">
        <UIcon name="i-lucide-trending-down" class="text-rose-600 dark:text-rose-400" />
        全面價格管制的四階段連鎖反應（以委內瑞拉民生管制危機為例）
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div
          v-for="item in crisisSteps"
          :key="item.step"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-3.5 hover:border-rose-300 dark:hover:border-rose-700 transition-colors"
          @click="markInteracted"
        >
          <div class="text-xs font-extrabold text-rose-600 dark:text-rose-400 mb-1">STAGE {{ item.step }}</div>
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100 mb-1.5">{{ item.title }}</div>
          <p class="text-xs leading-relaxed text-slate-600 dark:text-stone-400">{{ item.detail }}</p>
        </div>
      </div>
    </div>

    <!-- Policy Comparison Toolbox -->
    <div class="mt-6">
      <div class="text-sm font-bold text-slate-800 dark:text-stone-200 mb-2">
        政策工具箱比較：價格管制 vs. 政府補貼
      </div>
      <UTabs
        v-model="activePolicyTab"
        :items="policyTabs"
        color="primary"
        @update:model-value="markInteracted"
      />

      <div v-if="activePolicyTab === 'housing'" class="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-4 space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-bold text-rose-900 dark:text-rose-200">租金管制（價格上限）</span>
            <UBadge color="error" variant="soft" size="xs">扭曲市場訊號</UBadge>
          </div>
          <ul class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-1.5 list-disc pl-4">
            <li>壓低房東實收租金，削弱新建與修繕誘因。</li>
            <li>長期造成嚴重房源短缺、漫長等待名單與屋況惡化。</li>
            <li>政府帳面看似不用花錢，卻讓社會承擔缺房與配給無效率的隱性代價。</li>
          </ul>
        </div>
        <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-bold text-emerald-900 dark:text-emerald-200">租金補貼（Rent Subsidies）</span>
            <UBadge color="success" variant="soft" size="xs">維持市場出清</UBadge>
          </div>
          <ul class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-1.5 list-disc pl-4">
            <li>由政府替低收入家庭分擔部分租金，房東仍收到市場均衡租金。</li>
            <li><strong>不會減少租屋供給量</strong>，因此不會造成房源短缺或房東擺爛不維修。</li>
            <li>代價：需要動用政府預算，意味著必須透過課稅籌措財源。</li>
          </ul>
        </div>
      </div>

      <div v-else class="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-4 space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-bold text-amber-900 dark:text-amber-200">最低工資法（價格下限）</span>
            <UBadge color="warning" variant="soft" size="xs">可能導致失業</UBadge>
          </div>
          <ul class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-1.5 list-disc pl-4">
            <li>強迫企業支付高於均衡水準的薪資，直接提高僱用成本。</li>
            <li>企業縮減低技術職缺，使部分青少年與初階勞工失業。</li>
            <li>受益者包含非貧困家庭的打工族，政策目標不夠精準。</li>
          </ul>
        </div>
        <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-bold text-emerald-900 dark:text-emerald-200">薪資補貼／勞動所得稅抵減（EITC）</span>
            <UBadge color="success" variant="soft" size="xs">兼顧就業與所得</UBadge>
          </div>
          <ul class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-1.5 list-disc pl-4">
            <li>政府直接補足低薪工作者的所得，而不強制拉高企業的僱用門檻。</li>
            <li><strong>不會打擊企業僱用意願</strong>，反而鼓勵低收入者投入勞動市場。</li>
            <li>代價：同樣需要政府財政支出，而下一節我們就要檢視「課稅」本身的成本！</li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>
