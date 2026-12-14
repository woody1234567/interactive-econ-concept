<script setup lang="ts">
import { computed, ref } from 'vue'
import { calculateEducationReturn, formatCurrencyUsd } from '~/utils/ch25Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeTab = ref('education')
const policyTabs = [
  { label: '教育與人才外流', value: 'education', icon: 'i-lucide-graduation-cap' },
  { label: '健康與營養循環', value: 'health', icon: 'i-lucide-heart-pulse' },
  { label: '產權、法治與穩定', value: 'institutions', icon: 'i-lucide-scale' },
  { label: '自由貿易與地理', value: 'trade', icon: 'i-lucide-ship' },
  { label: '研發與專利制度', value: 'rd', icon: 'i-lucide-flask-conical' }
]

// Education tab state
const extraYears = ref(4)
const annualReturnPct = ref(10)
const eduResult = computed(() => calculateEducationReturn(extraYears.value, annualReturnPct.value, 28000))

// Health tab state
const cycleMode = ref<'vicious' | 'virtuous'>('virtuous')

// Trade tab state
const tradeStrategy = ref<'outward' | 'inward'>('outward')

// R&D tab state
const patentProtected = ref(true)

const onInteract = () => {
  emit('complete')
}
</script>

<template>
  <section id="sec-institutions" class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">公共政策工具箱 · 人力、制度與開放</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">人力資本、產權制度、自由貿易與研發</h2>
      </div>
    </div>

    <!-- Background Story -->
    <div class="rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 一道圍籬隔出的兩個世界
      </div>
      美墨邊界上有座名為<strong>諾加萊斯（Nogales）</strong>的城市，被邊界圍籬一分為二。圍籬南北兩側的氣候、土壤、地理與居民文化幾乎一模一樣，然而北側美國亞利桑那州的家庭中位數所得高達 <strong>$30,000</strong>、多數青少年讀完高中並享有完善的道路與醫療；南側墨西哥索諾拉州卻僅有 <strong>$10,000</strong>，基礎設施與治安遠遠落後。除了機器設備，究竟還有哪些關鍵公共政策決定了一個國家的長期命運？
    </div>

    <!-- 5-Tab Policy Toolbox -->
    <UTabs v-model="activeTab" :items="policyTabs" size="sm" @update:model-value="onInteract" />

    <!-- Tab 1: Education -->
    <div v-if="activeTab === 'education'" class="space-y-4">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div class="lg:col-span-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3 min-w-0">
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100">教育報酬與機會成本試算</div>
          <p class="text-xs text-slate-600 dark:text-stone-400">
            在美國歷史資料中，每多受一年教育平均可提高約 10% 薪資；在人力資本稀缺的開發中國家，這項薪資溢酬甚至更高。
          </p>
          <div class="space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="text-slate-600 dark:text-stone-400">額外就學年數</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ extraYears }} 年</span>
            </div>
            <USlider v-model="extraYears" :min="1" :max="8" :step="1" color="primary" @update:model-value="onInteract" />
          </div>
          <div class="space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="text-slate-600 dark:text-stone-400">每年教育薪資報酬率</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ annualReturnPct }}% / 年</span>
            </div>
            <USlider v-model="annualReturnPct" :min="6" :max="16" :step="1" color="success" @update:model-value="onInteract" />
          </div>
        </div>

        <div class="lg:col-span-7 space-y-3 min-w-0">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3">
              <div class="text-xs text-indigo-700 dark:text-indigo-300 font-semibold">預估畢業後年薪</div>
              <div class="text-lg font-extrabold text-slate-900 dark:text-stone-100">{{ formatCurrencyUsd(eduResult.projectedWage) }}</div>
              <div class="text-xs text-slate-600 dark:text-stone-400">較基準 $28,000 增加 {{ formatCurrencyUsd(eduResult.annualWageGain) }}/年</div>
            </div>
            <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30 p-3">
              <div class="text-xs text-amber-700 dark:text-amber-300 font-semibold">求學期間放棄薪資</div>
              <div class="text-lg font-extrabold text-slate-900 dark:text-stone-100">{{ formatCurrencyUsd(eduResult.forgoneWages) }}</div>
              <div class="text-xs text-slate-600 dark:text-stone-400">最大的機會成本</div>
            </div>
            <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-3">
              <div class="text-xs text-emerald-700 dark:text-emerald-300 font-semibold">粗估回本年數</div>
              <div class="text-lg font-extrabold text-slate-900 dark:text-stone-100">{{ eduResult.paybackYears }} 年</div>
              <div class="text-xs text-slate-600 dark:text-stone-400">不含對社會的額外外溢效益</div>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/30 dark:bg-emerald-950/25 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-stone-300">
              <div class="font-bold text-emerald-900 dark:text-emerald-200 mb-1">正外部性（Positive Externality）</div>
              受過良好教育的人可能提出新的生產構想並進入社會知識庫，讓所有人都受益——社會總報酬高於個人報酬，這正是政府大力補助公立教育的經濟理由。
            </div>
            <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/30 dark:bg-rose-950/25 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-stone-300">
              <div class="font-bold text-rose-900 dark:text-rose-200 mb-1">人才外流兩難（Brain Drain）</div>
              窮國送優秀學生赴歐美深造，但畢業生常選擇留在高薪國家工作，反而讓母國流失最珍貴的人力資本與正外部性。
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 2: Health & Nutrition -->
    <div v-else-if="activeTab === 'health'" class="space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-1.5">
          <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300">英國百年實證（1775–1975）</div>
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100">熱量攝取 +26% · 男性平均身高 +3.6 吋（約 9.1 公分）</div>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
            諾貝爾經濟學獎得主佛格爾（Robert Fogel）估計，1780 年英國有高達五分之一的人因營養不良而無法從事體力勞動；改善營養貢獻了 1790–1980 年英國人均所得成長的約 <strong>30%</strong>。
          </p>
        </div>
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-1.5">
          <div class="text-xs font-bold text-emerald-700 dark:text-emerald-300">南韓高速起飛期（1962–1995）</div>
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100">熱量攝取 +44% · 男性平均身高 +2 吋（約 5.1 公分）</div>
          <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
            族群基因不會在短短幾十年內改變，身高躍升反映的是營養與醫療環境大幅改善；實證研究也顯示較健康、較高大的勞工往往擁有更高的生產力與薪資。
          </p>
        </div>
      </div>

      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100">健康與財富的雙向因果迴路</div>
          <div class="flex flex-wrap gap-2">
            <UButton size="xs" :variant="cycleMode === 'virtuous' ? 'solid' : 'outline'" color="success" @click="cycleMode = 'virtuous'; onInteract()">
              良性循環（Virtuous Circle）
            </UButton>
            <UButton size="xs" :variant="cycleMode === 'vicious' ? 'solid' : 'outline'" color="error" @click="cycleMode = 'vicious'; onInteract()">
              惡性循環（Vicious Circle）
            </UButton>
          </div>
        </div>

        <svg viewBox="0 0 460 118" class="w-full h-auto max-w-full select-none">
          <rect
            x="16"
            y="28"
            width="168"
            height="60"
            rx="12"
            :fill="cycleMode === 'virtuous' ? '#ecfdf5' : '#fff1f2'"
            :stroke="cycleMode === 'virtuous' ? '#10b981' : '#f43f5e'"
            stroke-width="2"
          />
          <text x="100" y="54" text-anchor="middle" class="fill-slate-900 dark:fill-stone-100 font-bold text-[12px]">
            {{ cycleMode === 'virtuous' ? '經濟成長・所得提高' : '經濟貧困・所得低落' }}
          </text>
          <text x="100" y="72" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px]">
            {{ cycleMode === 'virtuous' ? '有能力投資醫療與飲食' : '無力負擔營養與衛生' }}
          </text>

          <rect
            x="276"
            y="28"
            width="168"
            height="60"
            rx="12"
            :fill="cycleMode === 'virtuous' ? '#eef2ff' : '#fff7ed'"
            :stroke="cycleMode === 'virtuous' ? '#6366f1' : '#f59e0b'"
            stroke-width="2"
          />
          <text x="360" y="54" text-anchor="middle" class="fill-slate-900 dark:fill-stone-100 font-bold text-[12px]">
            {{ cycleMode === 'virtuous' ? '國民更健康・更有活力' : '營養不良・疾病頻仍' }}
          </text>
          <text x="360" y="72" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[11px]">
            {{ cycleMode === 'virtuous' ? '勞動生產力進一步躍升' : '工作體力受限・產出低' }}
          </text>

          <!-- Top arrow left -> right -->
          <path d="M 188 42 Q 230 16 272 42" fill="none" :stroke="cycleMode === 'virtuous' ? '#059669' : '#e11d48'" stroke-width="2.2" />
          <polygon points="272,42 262,36 265,46" :fill="cycleMode === 'virtuous' ? '#059669' : '#e11d48'" />
          <text x="230" y="20" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 font-semibold text-[11px]">
            {{ cycleMode === 'virtuous' ? '改善營養與醫療' : '缺乏食物與醫療' }}
          </text>

          <!-- Bottom arrow right -> left -->
          <path d="M 272 76 Q 230 102 188 76" fill="none" :stroke="cycleMode === 'virtuous' ? '#4f46e5' : '#d97706'" stroke-width="2.2" />
          <polygon points="188,76 198,82 195,72" :fill="cycleMode === 'virtuous' ? '#4f46e5' : '#d97706'" />
          <text x="230" y="109" text-anchor="middle" class="fill-slate-700 dark:fill-stone-200 font-semibold text-[11px]">
            {{ cycleMode === 'virtuous' ? '推升生產力與所得' : '壓抑生產力與成長' }}
          </text>
        </svg>
      </div>
    </div>

    <!-- Tab 3: Property Rights & Political Stability -->
    <div v-else-if="activeTab === 'institutions'" class="space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-bold text-emerald-900 dark:text-emerald-200">北諾加萊斯（美國亞利桑那州）</span>
            <UBadge color="success" variant="subtle" size="xs">中位數 $30,000</UBadge>
          </div>
          <ul class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-1 list-disc pl-4">
            <li>健全的法治與產權保護（Property Rights），企業安心投資不怕被沒收或勒索。</li>
            <li>契約受法院保障、官員清廉、政局穩定。</li>
            <li>完善的道路、電力、公共衛生與高中普及教育。</li>
          </ul>
        </div>
        <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 p-4 space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-bold text-rose-900 dark:text-rose-200">南諾加萊斯（墨西哥索諾拉州）</span>
            <UBadge color="error" variant="subtle" size="xs">中位數 $10,000</UBadge>
          </div>
          <ul class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 space-y-1 list-disc pl-4">
            <li>治安不佳、貪腐與契約執行困難，削弱投資與創業誘因。</li>
            <li>基礎設施不穩、嬰兒死亡率較高、高中與大學就學率偏低。</li>
            <li>同類案例：南韓 vs. 北韓、波札那 vs. 獅子山，證明「制度與誘因」比單純地理更能決定繁榮。</li>
          </ul>
        </div>
      </div>

      <UAlert
        color="warning"
        variant="subtle"
        icon="i-lucide-shield-alert"
        title="政策意外後果案例：糧食援助為何可能延長內戰？"
        description="經濟學家 Nunn 與 Qian 分析 1972–2006 年 134 個開發中國家資料發現：當美國因豐收將過剩小麥作為糧食援助運往道路稀少、缺乏有效治理的衝突區時，龐大且難以防衛的糧食車隊常成為武裝團體搶奪以養兵買武器的目標，反而提高內戰發生率與持續時間。這提醒我們：在缺乏穩定制度與產權保障下，善意政策也可能產生非預期副作用。"
      />
    </div>

    <!-- Tab 4: Free Trade & Geography -->
    <div v-else-if="activeTab === 'trade'" class="space-y-4">
      <div class="flex flex-wrap gap-2">
        <UButton size="xs" :variant="tradeStrategy === 'outward' ? 'solid' : 'outline'" color="success" @click="tradeStrategy = 'outward'; onInteract()">
          外向型開放政策（Outward-Oriented）
        </UButton>
        <UButton size="xs" :variant="tradeStrategy === 'inward' ? 'solid' : 'outline'" color="error" @click="tradeStrategy = 'inward'; onInteract()">
          內向型保護政策（Inward-Oriented）
        </UButton>
      </div>

      <div
        class="rounded-xl border p-4 text-xs sm:text-sm leading-relaxed space-y-2"
        :class="tradeStrategy === 'outward' ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30 text-slate-700 dark:text-stone-300' : 'border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30 text-slate-700 dark:text-stone-300'"
      >
        <template v-if="tradeStrategy === 'outward'">
          <div class="font-bold text-emerald-900 dark:text-emerald-200">貿易本身就是一種「技術」</div>
          <p>
            當一國出口小麥、進口紡織品，其效果等同於發明了一套「把小麥變成紡織品」的高效率技術。<strong>台灣、南韓與新加坡</strong>在戰後積極融入全球貿易體系，進口先進機器設備並專精於優勢產業，創造了驚人的高速成長。
          </p>
        </template>
        <template v-else>
          <div class="font-bold text-rose-900 dark:text-rose-200">封閉市場的代價：休士頓思想實驗</div>
          <p>
            部分國家以「保護幼稚產業」為由設立高關稅與貿易壁壘（如 20 世紀多數時期的阿根廷）。試想阿根廷全國 GDP 約與美國休士頓市相當——若休士頓禁止市民與城外交易、所有商品與精密機器都必須自己造，生活水準必將立刻崩跌。
          </p>
        </template>
      </div>

      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-2">
        <div class="text-xs font-bold text-slate-800 dark:text-stone-200">地理與海運的現實差距</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
            <div class="text-slate-500 dark:text-stone-400 text-xs">超過 80% 人口住在距海岸 100 公里內</div>
            <div class="text-lg font-extrabold text-indigo-700 dark:text-indigo-300 mt-0.5">人均 GDP 約 4 倍</div>
            <div class="text-xs text-slate-600 dark:text-stone-400">擁有天然良港與水運，貿易成本極低（如紐約、香港、舊金山）</div>
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3">
            <div class="text-slate-500 dark:text-stone-400 text-xs">少於 20% 人口靠近海岸（多數內陸國）</div>
            <div class="text-lg font-extrabold text-amber-700 dark:text-amber-300 mt-0.5">基準水準（1 倍）</div>
            <div class="text-xs text-slate-600 dark:text-stone-400">海運不便阻礙融入世界市場，也是非洲眾多內陸國較貧困的原因之一</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 5: Research & Development -->
    <div v-else class="space-y-4">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div class="text-sm font-bold text-slate-900 dark:text-stone-100">知識是「公共財」：專利制度如何改變創新誘因？</div>
          <div class="flex flex-wrap gap-2">
            <UButton size="xs" :variant="patentProtected ? 'solid' : 'outline'" color="primary" @click="patentProtected = true; onInteract()">
              有專利保護與研發補助
            </UButton>
            <UButton size="xs" :variant="!patentProtected ? 'solid' : 'outline'" color="neutral" @click="patentProtected = false; onInteract()">
              無專利保護（完全免費仿製）
            </UButton>
          </div>
        </div>

        <UAlert
          :color="patentProtected ? 'success' : 'error'"
          variant="subtle"
          :icon="patentProtected ? 'i-lucide-award' : 'i-lucide-ban'"
          :title="patentProtected ? '將新想法暫時由「公共財」轉為「私有財」' : '搭便車困境：企業缺乏投入高風險研發的動機'"
          :description="
            patentProtected
              ? '政府授予新藥或新技術一定年限的專屬製造權（專利），讓發明者能回收高額研發成本並獲利；同時透過國家科學基金會（NSF）、國家衛生院（NIH）、NASA 計畫與研發稅賦抵減，直接資助基礎科學突破。'
              : '一旦某家藥廠耗資十億美元研發出救命新藥，競爭對手隔天就能免費抄襲配方低價傾銷，導致原研發者血本無歸——長期將使整個社會的技術進步大幅放緩。'
          "
        />
      </div>
    </div>
  </section>
</template>
