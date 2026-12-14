<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  calculateProductionFunction,
  verifyConstantReturnsToScale
} from '~/utils/ch25Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const technologyA = ref(2.0)
const laborL = ref(100)
const physicalCapitalK = ref(200)
const humanCapitalH = ref(150)
const naturalResourcesN = ref(100)
const crsActive = ref(false)

const inputs = computed(() => ({
  technologyA: technologyA.value,
  laborL: laborL.value,
  physicalCapitalK: physicalCapitalK.value,
  humanCapitalH: humanCapitalH.value,
  naturalResourcesN: naturalResourcesN.value
}))

const result = computed(() => calculateProductionFunction(inputs.value))
const crsCheck = computed(() => verifyConstantReturnsToScale(inputs.value, 2))

const doubleAllInputs = () => {
  laborL.value = Math.min(400, laborL.value * 2)
  physicalCapitalK.value = Math.min(800, physicalCapitalK.value * 2)
  humanCapitalH.value = Math.min(600, humanCapitalH.value * 2)
  naturalResourcesN.value = Math.min(400, naturalResourcesN.value * 2)
  crsActive.value = true
  emit('complete')
}

const resetInputs = () => {
  technologyA.value = 2.0
  laborL.value = 100
  physicalCapitalK.value = 200
  humanCapitalH.value = 150
  naturalResourcesN.value = 100
  crsActive.value = false
}

const onSliderChange = () => {
  crsActive.value = false
  emit('complete')
}

// Natural resource debate tabs
const resourceTab = ref('optimist')
const resourceTabs = [
  { label: '資源極限擔憂', value: 'pessimist', icon: 'i-lucide-alert-triangle' },
  { label: '科技替代與價格檢驗', value: 'optimist', icon: 'i-lucide-line-chart' }
]

const fourDeterminants = [
  {
    code: 'K/L',
    titleZh: '人均實物資本',
    titleEn: 'Physical Capital per Worker',
    desc: '用來生產商品與服務的機器設備與廠房存量（如木匠的鋸子、車床與工廠）。屬於「被生產出來的生產要素」。',
    islandExample: '魯賓遜擁有的釣竿與漁網數量。',
    tone: 'border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30'
  },
  {
    code: 'H/L',
    titleZh: '人均人力資本',
    titleEn: 'Human Capital per Worker',
    desc: '勞動者透過教育、訓練與工作經驗累積的知識與技能，需要教師、圖書館與學生時間共同「生產」。',
    islandExample: '魯賓遜受過的釣魚技巧與野外求生訓練。',
    tone: 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/30'
  },
  {
    code: 'N/L',
    titleZh: '人均自然資源',
    titleEn: 'Natural Resources per Worker',
    desc: '大自然提供的投入，分為可再生（森林）與不可再生（石油、礦產）。有助致富但非必要條件（如日本靠國際貿易克服資源匱乏）。',
    islandExample: '孤島周圍海域原本蘊藏的魚群豐富度。',
    tone: 'border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/30'
  },
  {
    code: 'A',
    titleZh: '技術知識',
    titleEn: 'Technological Knowledge',
    desc: '社會對「如何以最佳方式生產」的理解。可分為公共知識（組裝線）、專有技術（可口可樂配方）與短期專利（新藥）。',
    islandExample: '魯賓遜發明的新型魚餌或更聰明的捕魚法。',
    tone: 'border-rose-200 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/30'
  }
]

// Bar heights for SVG summary
const maxBarVal = computed(() => Math.max(result.value.totalOutput, 500))
const totalBarPct = computed(() => Math.min(100, (result.value.totalOutput / maxBarVal.value) * 100))
const prodBarPct = computed(() => Math.min(100, (result.value.outputPerWorker / 10) * 100))
</script>

<template>
  <section id="sec-productivity" class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="success" variant="subtle" size="sm">核心引擎 · 生產力與生產函數</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">生產力引擎與四大決定因素</h2>
      </div>
      <UButton icon="i-lucide-rotate-ccw" variant="soft" color="neutral" size="xs" @click="resetInputs">
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 魯賓遜的孤島經濟
      </div>
      想像水手魯賓遜（Robinson Crusoe）獨自流落荒島，沒有政府、貨幣或商店。他每天能吃多少魚、穿多保暖的衣服，完全取決於自己<strong>每小時勞動能產出多少東西</strong>——這就是<strong>生產力（Productivity）</strong>。把孤島放大到整個國家也是一樣：GDP 同時衡量一國的總產出與總所得，唯有生產力高，國民才能享有高生活水準。
    </div>

    <!-- 4 Determinants Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
      <div v-for="item in fourDeterminants" :key="item.code" class="rounded-xl border p-4 space-y-1.5" :class="item.tone">
        <div class="flex items-center justify-between gap-2">
          <div class="font-bold text-slate-900 dark:text-stone-100 text-sm">{{ item.titleZh }}</div>
          <UBadge color="neutral" variant="soft" size="xs">{{ item.code }}</UBadge>
        </div>
        <div class="text-xs text-slate-500 dark:text-stone-400">{{ item.titleEn }}</div>
        <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">{{ item.desc }}</p>
        <div class="text-xs text-slate-600 dark:text-stone-400 pt-1 border-t border-stone-200/70 dark:border-stone-800/70">
          <span class="font-semibold">孤島類比：</span>{{ item.islandExample }}
        </div>
      </div>
    </div>

    <!-- Crucial Distinction Callout -->
    <UAlert
      color="primary"
      variant="subtle"
      icon="i-lucide-book-open"
      title="關鍵辨析：技術知識（A）vs. 人力資本（H）"
      description="兩者密切相關但意義不同：技術知識是「社會教科書的品質」（人類對世界運作與最佳生產方法的理解）；人力資本則是「人民花在閱讀與吸收這些教科書上的時間與資源」。唯有兩者兼備，工人才能發揮高生產力。"
    />

    <!-- Interactive Production Function Lab -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">互動實驗：生產函數與規模報酬不變（CRS）</h3>
          <p class="text-xs text-slate-600 dark:text-stone-400">
            公式：Y = A · F(L, K, H, N) 轉為人均形式 Y/L = A · F(1, K/L, H/L, N/L)。點擊「全要素加倍」驗證規模報酬不變！
          </p>
        </div>
        <UButton size="xs" color="success" variant="solid" icon="i-lucide-copy-plus" @click="doubleAllInputs">
          一鍵全要素加倍 (x = 2)
        </UButton>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <!-- Sliders -->
        <div class="lg:col-span-6 space-y-3 min-w-0 bg-white dark:bg-stone-900 rounded-xl border border-stone-200 dark:border-stone-800 p-4">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-semibold text-rose-700 dark:text-rose-300">技術水準 (A)</span>
              <span class="font-mono font-bold text-slate-900 dark:text-stone-100">{{ technologyA.toFixed(1) }}</span>
            </div>
            <USlider v-model="technologyA" :min="0.5" :max="4.0" :step="0.1" color="error" @update:model-value="onSliderChange" />
          </div>

          <div class="space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-semibold text-slate-700 dark:text-stone-300">勞動人數 (L)</span>
              <span class="font-mono font-bold text-slate-900 dark:text-stone-100">{{ laborL }} 人</span>
            </div>
            <USlider v-model="laborL" :min="20" :max="400" :step="10" color="neutral" @update:model-value="onSliderChange" />
          </div>

          <div class="space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-semibold text-indigo-700 dark:text-indigo-300">實物資本總量 (K)</span>
              <span class="font-mono font-bold text-slate-900 dark:text-stone-100">{{ physicalCapitalK }}</span>
            </div>
            <USlider v-model="physicalCapitalK" :min="40" :max="800" :step="20" color="primary" @update:model-value="onSliderChange" />
          </div>

          <div class="space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-semibold text-emerald-700 dark:text-emerald-300">人力資本總量 (H)</span>
              <span class="font-mono font-bold text-slate-900 dark:text-stone-100">{{ humanCapitalH }}</span>
            </div>
            <USlider v-model="humanCapitalH" :min="30" :max="600" :step="15" color="success" @update:model-value="onSliderChange" />
          </div>

          <div class="space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-semibold text-amber-700 dark:text-amber-300">自然資源總量 (N)</span>
              <span class="font-mono font-bold text-slate-900 dark:text-stone-100">{{ naturalResourcesN }}</span>
            </div>
            <USlider v-model="naturalResourcesN" :min="20" :max="400" :step="10" color="warning" @update:model-value="onSliderChange" />
          </div>
        </div>

        <!-- SVG & Output Panel -->
        <div class="lg:col-span-6 space-y-3 min-w-0">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3">
            <div class="text-xs font-bold text-slate-700 dark:text-stone-300">即時產出與人均投入分解</div>
            <svg viewBox="0 0 380 155" class="w-full h-auto max-w-full select-none">
              <!-- Total Output Bar -->
              <text x="8" y="22" class="fill-slate-700 dark:fill-stone-200 font-semibold text-[12px]">總產出 Y</text>
              <rect x="96" y="10" width="220" height="18" rx="4" fill="var(--econ-svg-surface-alt)" />
              <rect x="96" y="10" :width="Math.max(8, (220 * totalBarPct) / 100)" height="18" rx="4" fill="#4f46e5" />
              <text x="324" y="23" class="fill-indigo-700 dark:fill-indigo-300 font-bold text-[12px]">{{ result.totalOutput.toFixed(0) }}</text>

              <!-- Output per Worker Bar -->
              <text x="8" y="60" class="fill-slate-700 dark:fill-stone-200 font-semibold text-[12px]">生產力 Y/L</text>
              <rect x="96" y="48" width="220" height="18" rx="4" fill="var(--econ-svg-surface-alt)" />
              <rect x="96" y="48" :width="Math.max(8, (220 * prodBarPct) / 100)" height="18" rx="4" fill="#059669" />
              <text x="324" y="61" class="fill-emerald-700 dark:fill-emerald-300 font-bold text-[12px]">{{ result.outputPerWorker.toFixed(2) }}</text>

              <!-- Per-worker input summary chips inside SVG -->
              <rect x="8" y="88" width="112" height="54" rx="8" fill="var(--econ-svg-area-indigo)" stroke="#c7d2fe" />
              <text x="64" y="108" text-anchor="middle" class="fill-indigo-700 dark:fill-indigo-300 text-[11px]">人均資本 K/L</text>
              <text x="64" y="129" text-anchor="middle" class="fill-slate-900 dark:fill-stone-100 font-bold text-[14px]">{{ result.capitalPerWorker.toFixed(2) }}</text>

              <rect x="134" y="88" width="112" height="54" rx="8" fill="var(--econ-svg-area-emerald)" stroke="#a7f3d0" />
              <text x="190" y="108" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 text-[11px]">人均人力 H/L</text>
              <text x="190" y="129" text-anchor="middle" class="fill-slate-900 dark:fill-stone-100 font-bold text-[14px]">{{ result.humanCapitalPerWorker.toFixed(2) }}</text>

              <rect x="260" y="88" width="112" height="54" rx="8" fill="var(--econ-svg-area-amber)" stroke="#fde68a" />
              <text x="316" y="108" text-anchor="middle" class="fill-amber-700 dark:fill-amber-300 text-[11px]">人均資源 N/L</text>
              <text x="316" y="129" text-anchor="middle" class="fill-slate-900 dark:fill-stone-100 font-bold text-[14px]">{{ result.naturalResourcesPerWorker.toFixed(2) }}</text>
            </svg>
          </div>

          <UAlert
            :color="crsActive ? 'success' : 'neutral'"
            variant="subtle"
            icon="i-lucide-scale"
            :title="crsActive ? '驗證成功：規模報酬不變（Constant Returns to Scale）！' : '規模報酬不變預覽（x = 2）'"
            :description="
              crsActive
                ? `將 L、K、H、N 同步加倍後，總產出 Y 精準變為 2 倍，但因為 K/L、H/L、N/L 比例不變，每位工人的生產力 Y/L 保持完全不變（${result.outputPerWorker.toFixed(2)}）！`
                : `若將目前所有投入 (L, K, H, N) 加倍，總產出 Y 會從 ${crsCheck.base.totalOutput.toFixed(0)} 變成 ${crsCheck.scaled.totalOutput.toFixed(0)}（倍率 ${crsCheck.outputRatio.toFixed(2)}x），而人均生產力 Y/L 維持 ${crsCheck.base.outputPerWorker.toFixed(2)} 不變。`
            "
          />
        </div>
      </div>
    </div>

    <!-- Natural Resources Limit to Growth -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3">
      <div class="text-sm font-bold text-slate-900 dark:text-stone-100">專題檢驗：自然資源有限，會讓經濟成長撞牆嗎？</div>
      <UTabs v-model="resourceTab" :items="resourceTabs" size="sm" @update:model-value="emit('complete')" />
      <div v-if="resourceTab === 'pessimist'" class="rounded-xl bg-amber-50/60 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 p-4 text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed space-y-2">
        <p>
          全球人口已較一個世紀前成長逾四倍，且生活水準大幅提高。許多評論者擔憂：石油與礦產等不可再生資源存量固定，遲早會耗盡並迫使經濟成長停滯，甚至讓生活水準倒退。
        </p>
        <p class="text-xs text-amber-900 dark:text-amber-200 font-semibold">
          歷史插曲：七十年前，許多保育人士曾擔心「錫（罐頭）」與「銅（電話線）」即將用完，主張強制配給與回收。
        </p>
      </div>
      <div v-else class="rounded-xl bg-emerald-50/60 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 p-4 text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed space-y-2">
        <p>
          多數經濟學家並不認為自然資源會成為成長的硬上限，因為<strong>技術進步</strong>不斷找到節約與替代方案：現代汽車更省油、建築隔熱更佳、回收技術普及；而當年的錫罐多已被塑膠取代，銅電話線則被<strong>由沙子製成的光纖電纜</strong>取代！
        </p>
        <p class="font-semibold text-emerald-900 dark:text-emerald-200">
          市場價格檢驗：在市場經濟中，若資源真的日益稀缺，其經通膨調整後的「實質價格」理應長期攀升；然而歷史資料顯示，多數自然資源的實質價格在長期其實保持穩定甚至下跌，證明人類節約與創新的速度勝過消耗速度。
        </p>
      </div>
    </div>
  </section>
</template>
