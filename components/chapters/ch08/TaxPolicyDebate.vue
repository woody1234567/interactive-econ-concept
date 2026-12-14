<script setup lang="ts">
const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeSide = ref('diamond-saez')

const debateTabs = [
  { label: '高稅率不會拖累成長（Diamond & Saez）', value: 'diamond-saez', icon: 'i-lucide-trending-up' },
  { label: '實際稅負比你想的更重（Prescott & Ohanian）', value: 'prescott-ohanian', icon: 'i-lucide-alert-octagon' }
]

watch(activeSide, () => emit('complete'))

const growthData = [
  { label: '美國 1950–1980（最高邊際稅率 ≥ 70%）', value: 2.23, widthPct: 89, color: 'bg-indigo-500' },
  { label: '美國 1980–2010（最高邊際稅率較低）', value: 1.68, widthPct: 67, color: 'bg-indigo-300' },
  { label: '德國 1970–2010（維持高邊際稅率）', value: 1.89, widthPct: 76, color: 'bg-emerald-500' },
  { label: '美國 1970–2010（大幅調降最高稅率）', value: 1.80, widthPct: 72, color: 'bg-slate-400 dark:bg-stone-600' }
]

const workHoursData = [
  { label: '1950 年代西歐（低稅時期）', hours: 1400, widthPct: 100, color: 'bg-amber-500' },
  { label: '現代西歐多國（高稅負，下降近 30%）', hours: 1000, widthPct: 71, color: 'bg-rose-500' },
  { label: '日本（與美國稅率相近，2007）', hours: 1363, widthPct: 97, color: 'bg-indigo-400' },
  { label: '美國（有效邊際稅率約 40%，2007）', hours: 1336, widthPct: 95, color: 'bg-indigo-600' }
]
</script>

<template>
  <section
    id="sec-tax-policy-debate"
    class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-5"
  >
    <!-- Header -->
    <div>
      <div class="flex items-center gap-2 mb-1">
        <UBadge color="primary" variant="subtle" size="sm">真實政策大論戰 · 稅率、工時與成長</UBadge>
      </div>
      <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
        高稅率會拖累經濟成長嗎？兩組頂尖經濟學家的交鋒
      </h2>
      <p class="mt-1 text-sm text-slate-600 dark:text-stone-400">
        當政府面對財政赤字與貧富差距，該調高高所得族群的稅率，還是減稅來保護工作誘因與創業動能？
      </p>
    </div>

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 面對財政赤字的十字路口
      </div>
      現實世界的租稅辯論從來不是單純的數學題。2012 年美國就「是否該對高所得者加稅」展開全國激辯，兩組包含諾貝爾經濟學獎得主在內的頂尖學者公開交鋒：一方認為美國最高稅率仍遠低於拉弗曲線峰值、加稅不會拖垮成長；另一方則警告把所得稅、薪資稅與消費稅加總後，實際邊際稅率早已高到足以壓抑工時與創業精神。切換下方頁籤，看看雙方各自端出什麼實證數據。
    </div>

    <UTabs v-model="activeSide" :items="debateTabs" color="primary" variant="pill" size="sm" />

    <!-- Side 1: Diamond & Saez -->
    <div v-if="activeSide === 'diamond-saez'" class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-6 min-w-0 space-y-3 text-xs sm:text-sm text-slate-700 dark:text-stone-300">
        <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 space-y-2.5">
          <div class="font-bold text-indigo-900 dark:text-indigo-200 text-sm sm:text-base">
            Peter Diamond（MIT 諾貝爾獎得主）&amp; Emmanuel Saez（UC Berkeley）
          </div>
          <ul class="space-y-2 list-disc list-inside leading-relaxed">
            <li>
              <strong>尚未觸及拉弗曲線峰值：</strong>估計聯邦最高邊際所得稅率的稅收極大化區間約在 <strong>50%–70%</strong>。調高前 1% 高所得者稅率（其所得占比自 1970 年代不到 10% 升至約 20%）仍能顯著增加稅收。
            </li>
            <li>
              <strong>實際工作量變化有限：</strong>高所得者雖然會透過調整資本利得實現時間或捐贈時點來避稅，但實證研究顯示實際投入工作的變化並不大；若同步堵住避稅漏洞並調高資本利得稅，效果更佳。
            </li>
            <li>
              <strong>關鍵在於稅收用途：</strong>若將新增稅收用於削減國債（釋放資金投入資本投資），或投資於高報酬的<strong>教育、基礎建設與科研</strong>，反而有助長期經濟成長。
            </li>
          </ul>
        </div>
      </div>

      <div class="lg:col-span-6 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3">
        <div class="text-xs font-bold text-slate-800 dark:text-stone-200">
          實證數據對比：戰後與 OECD 人均實質 GDP 年均成長率（%）
        </div>
        <div class="space-y-3">
          <div v-for="item in growthData" :key="item.label" class="space-y-1">
            <div class="flex items-center justify-between text-xs">
              <span class="text-slate-700 dark:text-stone-300 font-medium">{{ item.label }}</span>
              <span class="font-mono font-bold text-slate-900 dark:text-stone-100">{{ item.value.toFixed(2) }}%</span>
            </div>
            <div class="h-2.5 w-full rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden">
              <div class="h-full rounded-full transition-all duration-300" :class="item.color" :style="{ width: `${item.widthPct}%` }" />
            </div>
          </div>
        </div>
        <p class="text-[11px] text-slate-500 dark:text-stone-400 leading-relaxed">
          兩人指出：總體數據並未顯示「最高邊際稅率越高，人均 GDP 成長率就越低」的明確關聯。
        </p>
      </div>
    </div>

    <!-- Side 2: Prescott & Ohanian -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <div class="lg:col-span-6 min-w-0 space-y-3 text-xs sm:text-sm text-slate-700 dark:text-stone-300">
        <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-4 space-y-2.5">
          <div class="font-bold text-rose-900 dark:text-rose-200 text-sm sm:text-base">
            Edward Prescott（諾貝爾獎得主）&amp; Lee Ohanian（UCLA）
          </div>
          <ul class="space-y-2 list-disc list-inside leading-relaxed">
            <li>
              <strong>綜合有效邊際稅率已高達 ~40%：</strong>把聯邦與州所得稅、社保與醫保薪資稅、消費稅與銷售稅全部加總，美國一般勞工多創造 $100 產出，實際能多消費的只剩約 <strong>$60</strong>；加州高所得者的綜合邊際稅率更逼近 <strong>60%</strong>。
            </li>
            <li>
              <strong>高稅率大幅壓抑工時：</strong>當勞動所得稅與消費稅同時墊高，休閒相對於消費變得更便宜，促使人們減少工作時數——西歐數十年來成年人年均工時大幅下滑近 30%。
            </li>
            <li>
              <strong>打擊創業與冒險精神：</strong>經濟成長仰賴年輕人才承擔高風險創立新企業；高稅負壓低成功後的稅後報酬，使歐洲大型科技新創遠少於美國。
            </li>
          </ul>
        </div>
      </div>

      <div class="lg:col-span-6 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3">
        <div class="text-xs font-bold text-slate-800 dark:text-stone-200">
          跨國工時對比：成年人年平均工作時數（小時／年）
        </div>
        <div class="space-y-3">
          <div v-for="item in workHoursData" :key="item.label" class="space-y-1">
            <div class="flex items-center justify-between text-xs">
              <span class="text-slate-700 dark:text-stone-300 font-medium">{{ item.label }}</span>
              <span class="font-mono font-bold text-slate-900 dark:text-stone-100">{{ item.hours.toLocaleString() }} 小時</span>
            </div>
            <div class="h-2.5 w-full rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden">
              <div class="h-full rounded-full transition-all duration-300" :class="item.color" :style="{ width: `${item.widthPct}%` }" />
            </div>
          </div>
        </div>
        <p class="text-[11px] text-slate-500 dark:text-stone-400 leading-relaxed">
          兩人強調：1950 年代低稅時期，法國與德國人均工時曾高於美國；隨著稅率攀升，西歐年工時才從約 1,400 小時降至約 1,000 小時。
        </p>
      </div>
    </div>

    <UAlert
      color="warning"
      variant="soft"
      icon="i-lucide-lightbulb"
      title="如何用本章工具解讀這場辯論？"
      description="兩派學者其實使用同一套經濟學邏輯，分歧點在於對關鍵參數的判斷：（1）勞動供給與創業意願的彈性究竟有多大？（2）政府徵收的稅金究竟是投入高報酬的公共投資，還是形成低效率的替代性移轉？理解這兩點，就能看懂幾乎所有現實世界的租稅政策攻防。"
    />
  </section>
</template>
