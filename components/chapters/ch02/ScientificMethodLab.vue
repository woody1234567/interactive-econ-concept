<script setup lang="ts">
import { Beaker, Compass, Gamepad2, Lightbulb, Sparkles } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// 1. Assumption Simulator: Physics (Marble vs Beach Ball) & Economics (Short-run vs Long-run)
type PhysicsObject = 'marble' | 'beachball'
const selectedObject = ref<PhysicsObject>('marble')
const assumeVacuum = ref(true)

type TimeHorizon = 'short-run' | 'long-run'
const selectedHorizon = ref<TimeHorizon>('short-run')

const interactedCount = ref(0)
function recordInteraction() {
  interactedCount.value += 1
  if (interactedCount.value >= 2) {
    emit('complete')
  }
}

function selectPhysicsObject(obj: PhysicsObject) {
  selectedObject.value = obj
  recordInteraction()
}

function toggleVacuum() {
  assumeVacuum.value = !assumeVacuum.value
  recordInteraction()
}

function selectHorizon(h: TimeHorizon) {
  selectedHorizon.value = h
  recordInteraction()
}

const physicsFeedback = computed(() => {
  if (selectedObject.value === 'marble') {
    return assumeVacuum.value
      ? {
          badge: '絕佳假設（簡化且精準）',
          tone: 'emerald',
          text: '彈珠體積小、密度高，空氣阻力微乎其微。假設「在真空中墜落」雖非完全真實，卻能大幅簡化計算且幾乎不影響答案！'
        }
      : {
          badge: '過度複雜（細節干擾）',
          tone: 'amber',
          text: '加入空氣阻力方程式後計算複雜度大增，但對彈珠的落地時間僅差不到 1%，反而模糊了重力本質。'
        }
  }
  return assumeVacuum.value
    ? {
        badge: '失真假設（忽略關鍵阻力）',
        tone: 'rose',
        text: '海灘球體積大、表面積廣，空氣阻力遠比彈珠明顯！此時若仍假設無空氣阻力，預測的落地時間會嚴重失準。'
      }
    : {
        badge: '適當假設（切合問題）',
        tone: 'emerald',
        text: '對海灘球而言，空氣阻力是核心影響因素，必須納入模型。科學思考的藝術，就在於「決定該做哪些假設」。'
      }
})

// 2. Natural Experiments & Virtual Worlds (p. 21 & In the News p. 33)
const activeCase = ref<'oil' | 'eve' | 'steam'>('oil')
const cases = [
  {
    id: 'oil' as const,
    tag: '歷史自然實驗',
    title: '中東戰爭與原油供給中斷',
    summary:
      '經濟學家無法像物理學家一樣在實驗室隨意操縱一國的貨幣政策，因此必須密切觀察「歷史提供的自然實驗（Natural Experiments）」。當中東戰爭中斷原油供給、油價飆升時，雖然衝擊消費者生活水準，卻讓經濟學家得以研究關鍵自然資源對全球經濟的衝擊。',
    takeaway: '方法論啟示：經濟學如同天文學與演化生物學，多數時候必須善用真實世界自然發生的數據來檢驗理論。'
  },
  {
    id: 'eve' as const,
    tag: '虛擬經濟案例',
    title: '《EVE Online》的虛擬中央銀行總裁',
    summary:
      '冰島遊戲公司 CCP Games 聘請經濟學家 Eyjólfur Guðmundsson 管理超過 40 萬名玩家的星際虛擬經濟。遊戲中有原物料市場、貿易聯盟、通貨膨脹與景氣衰退，甚至出現現實罕見的「全額準備金銀行（Full-reserve banking）」可供學者研究。',
    takeaway: '方法論啟示：大規模多人線上遊戲提供豐富數據與全經濟實驗場域，補足現實無法實驗的限制。'
  },
  {
    id: 'steam' as const,
    tag: '虛擬經濟案例',
    title: 'Valve / Steam 與歐元區危機專家',
    summary:
      'Valve 執行長 Gabe Newell 為了串聯《Team Fortress 2》等不同 Steam 遊戲的虛擬道具經濟（相當於建立共同貨幣並處理國際收支問題），特地延攬曾深入研究希臘債務與歐元區危機的經濟學家 Yanis Varoufakis 擔任駐社經濟學家。',
    takeaway: '方法論啟示：跨遊戲虛擬經濟體面對的匯率、通膨與收支平衡問題，與德國、希臘加入歐元區遵循相同的經濟原理。'
  }
]

const currentCase = computed(() => cases.find((c) => c.id === activeCase.value) ?? cases[0]!)
</script>

<template>
  <section id="sec-scientific" class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
    <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
      <Beaker class="h-4 w-4" />
      <span>經濟學的科學方法 · The Economist as Scientist</span>
    </div>
    <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
      經濟學家作為科學家：科學方法、假設藝術與經濟模型
    </h2>

    <!-- Self-contained Chapter Opening Story -->
    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 為什麼每個領域都有自己的「思考方式」？
      </div>
      數學家談論公理與積分，心理學家談論自我與認知失調，而經濟學家則會用供給、需求、彈性與機會成本來看世界。乍聽之下這套語言很陌生，但它的核心其實和牛頓看到蘋果落地並提出萬有引力一樣——<strong>先觀察現象、建立理論，再蒐集真實數據檢驗</strong>。差別只在於：物理學家可以在實驗室重複丟球，經濟學家卻不能為了做實驗而隨便把一個國家的貨幣印多一倍！
    </div>

    <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
      因此，經濟學家仰賴兩大工具來理解龐大複雜的真實世界：一是<strong>假設（Assumptions）</strong>，刻意省略次要細節、聚焦核心機制（就像生物課的塑膠人體模型省略了微血管，卻能讓人一眼看清主要器官）；二是<strong>經濟模型（Models）</strong>，透過簡化圖表推演因果關係。先試試下面兩個「做假設」的小實驗：
    </p>

    <!-- Interactive Lab 1: The Art of Assumptions -->
    <div class="mt-6 grid gap-6 lg:grid-cols-2">
      <!-- Physics Analogy -->
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-5">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-stone-100">
            <Lightbulb class="h-4 w-4 text-amber-500" />
            <span>假設實驗 1：十層樓墜落物（物理類比）</span>
          </div>
        </div>

        <p class="mt-2 text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          想像你站在十層樓高的屋頂，要預測物體掉落到地面的時間。物理學家常假設「在真空中墜落（忽略空氣阻力）」，但這個假設對所有物體都適用嗎？切換物體與假設試試看：
        </p>

        <div class="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            class="rounded-lg border px-3 py-2 text-xs font-semibold transition-all"
            :class="
              selectedObject === 'marble'
                ? 'border-indigo-500 bg-indigo-600 text-white'
                : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
            "
            @click="selectPhysicsObject('marble')"
          >
            ⚪ 彈珠（Marble）
          </button>
          <button
            type="button"
            class="rounded-lg border px-3 py-2 text-xs font-semibold transition-all"
            :class="
              selectedObject === 'beachball'
                ? 'border-indigo-500 bg-indigo-600 text-white'
                : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
            "
            @click="selectPhysicsObject('beachball')"
          >
            🏖️ 同重海灘球（Beach Ball）
          </button>
          <button
            type="button"
            class="ml-auto rounded-lg border px-3 py-2 text-xs font-semibold transition-all"
            :class="
              assumeVacuum
                ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/35 text-amber-800 dark:text-amber-300'
                : 'border-slate-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300'
            "
            @click="toggleVacuum"
          >
            假設條件：{{ assumeVacuum ? '真空無阻力' : '納入空氣阻力' }}
          </button>
        </div>

        <div
          class="mt-4 rounded-xl border p-4 text-xs leading-relaxed"
          :class="
            physicsFeedback.tone === 'emerald'
              ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200'
              : physicsFeedback.tone === 'rose'
                ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200'
                : 'border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/35 text-amber-900 dark:text-amber-200'
          "
        >
          <div class="font-bold mb-1">{{ physicsFeedback.badge }}</div>
          <p>{{ physicsFeedback.text }}</p>
        </div>
      </div>

      <!-- Economics Analogy: Short-run vs Long-run Prices -->
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-5">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-stone-100">
            <Compass class="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span>假設實驗 2：貨幣供給變動的價格假設</span>
          </div>
        </div>

        <p class="mt-2 text-xs text-slate-600 dark:text-stone-400">
          當政府改變流通貨幣數量時，不同時間尺度需要不同的假設（如雜誌報攤售價往往數年才調整一次）：
        </p>

        <div class="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            class="rounded-lg border px-3 py-2 text-xs font-semibold transition-all"
            :class="
              selectedHorizon === 'short-run'
                ? 'border-indigo-500 bg-indigo-600 text-white'
                : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
            "
            @click="selectHorizon('short-run')"
          >
            短期分析（Short Run）
          </button>
          <button
            type="button"
            class="rounded-lg border px-3 py-2 text-xs font-semibold transition-all"
            :class="
              selectedHorizon === 'long-run'
                ? 'border-indigo-500 bg-indigo-600 text-white'
                : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-slate-700 dark:text-stone-300 hover:border-indigo-300 dark:hover:border-indigo-700'
            "
            @click="selectHorizon('long-run')"
          >
            長期分析（Long Run）
          </button>
        </div>

        <div class="mt-4 rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-white dark:bg-stone-900 p-4 text-xs leading-relaxed text-slate-700 dark:text-stone-300">
          <template v-if="selectedHorizon === 'short-run'">
            <div class="font-bold text-indigo-700 dark:text-indigo-300 mb-1">
              合理假設：所有物價完全固定（Prices are Fixed）
            </div>
            <p>
              短期內許多商品售價具僵固性（調整緩慢），因此假設物價固定能協助我們聚焦於貨幣政策對<strong>實質產出與就業</strong>的立即影響。
            </p>
          </template>
          <template v-else>
            <div class="font-bold text-amber-700 dark:text-amber-300 mb-1">
              合理假設：所有物價完全具彈性（Prices are Flexible）
            </div>
            <p>
              經過數年時間，所有廠商都有足夠機會重新定價，因此假設物價完全彈性更能看清貨幣數量增加最終如何推升<strong>整體物價水準（通貨膨脹）</strong>。
            </p>
          </template>
        </div>
      </div>
    </div>

    <!-- Natural Experiments & In the News -->
    <div class="mt-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-gradient-to-br from-slate-50 dark:from-stone-900 to-indigo-50/40 dark:to-indigo-950/30 p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-stone-100">
          <Gamepad2 class="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <span>沒有實驗室怎麼辦？自然實驗與虛擬遊戲經濟</span>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="c in cases"
            :key="c.id"
            type="button"
            class="rounded-lg px-3 py-1.5 text-xs font-semibold transition-all"
            :class="
              activeCase === c.id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white dark:bg-stone-900 text-slate-600 dark:text-stone-400 border border-stone-200 dark:border-stone-800 hover:border-indigo-300 dark:hover:border-indigo-700'
            "
            @click="activeCase = c.id; recordInteraction()"
          >
            {{ c.title }}
          </button>
        </div>
      </div>

      <div class="mt-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
        <div class="inline-flex items-center gap-1.5 rounded-full bg-amber-50 dark:bg-amber-950/35 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
          <Sparkles class="h-3 w-3" />
          {{ currentCase.tag }}
        </div>
        <h3 class="mt-2 text-base font-bold text-slate-900 dark:text-stone-100">{{ currentCase.title }}</h3>
        <p class="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
          {{ currentCase.summary }}
        </p>
        <div class="mt-3 rounded-lg bg-indigo-50/70 dark:bg-indigo-950/40 px-3 py-2 text-xs font-medium text-indigo-900 dark:text-indigo-200">
          {{ currentCase.takeaway }}
        </div>
      </div>
    </div>
  </section>
</template>
