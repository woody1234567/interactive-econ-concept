<script setup lang="ts">
import { BookMarked, CheckCircle2, Globe, HelpCircle, Newspaper, Scissors } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// 3-3a Tom Brady vs Forrest Gump simulator
const bradyPayment = ref(1000)
const bradyCommercialIncome = 20000 // in 2 hours
const gumpMcDonaldsIncome = 40      // in 4 hours

const bradyNetGain = computed(() => bradyCommercialIncome - bradyPayment.value)
const gumpNetGain = computed(() => bradyPayment.value - gumpMcDonaldsIncome)
const lawnWinWin = computed(() => bradyPayment.value > gumpMcDonaldsIncome && bradyPayment.value < bradyCommercialIncome)

// 3-3b US vs Japan trade terms (tons of food per car)
const carPriceInFood = ref(1.5)
const usJapanWinWin = computed(() => carPriceInFood.value > 1 && carPriceInFood.value < 2)

// Collapsible reading panels
const showHistory = ref(false)
const showMarriageNews = ref(false)
const showQuiz3 = ref(false)
</script>

<template>
  <section id="sec-applications" class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
    <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
      真實應用 · Applications of Comparative Advantage
    </div>
    <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
      比較利益的真實應用：從修剪草坪到國際貿易
    </h2>
    <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
      剛剛草原上的農夫與牧場主人只是一個寓言，但比較利益的原理在現實生活無所不在——無論是一位超級巨星要不要自己剪草坪，還是美國與日本該如何互通有無，背後的經濟邏輯完全相同（畢竟「國家」本質上就是由數百萬個像 Frank 與 Rose 一樣的公民所組成）。
    </p>

    <!-- 3-3a Tom Brady Lawn Mowing Interactive -->
    <div class="mt-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-5">
      <div class="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-stone-100">
        <Scissors class="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
        <span>應用一：美式足球巨星 Tom Brady 應該自己修剪草坪嗎？</span>
      </div>
      <p class="mt-2 text-sm text-slate-600 dark:text-stone-400 leading-relaxed">
        假設 <strong>Tom Brady</strong> 只要 <strong>2 小時</strong>就能剪完草坪（絕對利益），但在這同樣的 2 小時內，他去拍電視廣告可以賺 <strong>$20,000</strong>。鄰居男孩 <strong>Forrest Gump</strong> 需要 <strong>4 小時</strong>才能剪完草坪，而在這 4 小時內他在麥當勞打工只能賺 <strong>$40</strong>。
      </p>

      <div class="mt-4 grid gap-3 sm:grid-cols-2 text-xs">
        <div class="rounded-lg bg-white dark:bg-stone-900 p-3 border border-stone-200 dark:border-stone-800">
          <div class="font-bold text-indigo-700 dark:text-indigo-300">Tom Brady 剪草坪的機會成本</div>
          <div class="mt-1 font-mono text-lg font-extrabold text-slate-900 dark:text-stone-100">$20,000</div>
          <div class="text-slate-500 dark:text-stone-400">有絕對利益（2 小時較快），但無比較利益</div>
        </div>
        <div class="rounded-lg bg-white dark:bg-stone-900 p-3 border border-stone-200 dark:border-stone-800">
          <div class="font-bold text-emerald-700 dark:text-emerald-300">Forrest Gump 剪草坪的機會成本</div>
          <div class="mt-1 font-mono text-lg font-extrabold text-slate-900 dark:text-stone-100">$40</div>
          <div class="text-emerald-700 dark:text-emerald-300 font-semibold">擁有剪草坪的比較利益！</div>
        </div>
      </div>

      <div class="mt-4 rounded-xl bg-white dark:bg-stone-900 p-4 border border-stone-200 dark:border-stone-800">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
          <span>模擬 Brady 付給 Gump 的修草坪酬勞：</span>
          <span class="font-mono text-base font-bold text-indigo-700 dark:text-indigo-300">${{ bradyPayment.toLocaleString() }}</span>
        </div>
        <input
          v-model.number="bradyPayment"
          type="range"
          min="0"
          max="22000"
          step="10"
          class="econ-slider mt-2"
          @input="emit('complete')"
        />
        <div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span>
            Brady 淨獲利（相較自己剪）：
            <strong :class="bradyNetGain > 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'">
              {{ bradyNetGain >= 0 ? `+$${bradyNetGain.toLocaleString()}` : `-$${Math.abs(bradyNetGain).toLocaleString()}` }}
            </strong>
          </span>
          <span>
            Gump 淨獲利（相較去麥當勞）：
            <strong :class="gumpNetGain > 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'">
              {{ gumpNetGain >= 0 ? `+$${gumpNetGain.toLocaleString()}` : `-$${Math.abs(gumpNetGain).toLocaleString()}` }}
            </strong>
          </span>
        </div>
        <div
          class="mt-2.5 rounded-lg px-3 py-2 text-xs font-medium"
          :class="lawnWinWin ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-300' : 'bg-rose-50 dark:bg-rose-950/35 text-rose-800 dark:text-rose-300'"
        >
          {{
            lawnWinWin
              ? '雙贏成交！只要酬勞嚴格介於 $40 與 $20,000 之間，Brady 去拍廣告並雇用 Gump 剪草坪就能讓雙方都變更好！'
              : '無法達成雙贏！酬勞必須大於 $40（Gump 才願意接案）且小於 $20,000（Brady 才願意付錢）。'
          }}
        </div>
      </div>
    </div>

    <!-- 3-3b International Trade: US vs Japan -->
    <div class="mt-6 rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/30 dark:bg-indigo-950/30 p-5">
      <div class="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-stone-100">
        <Globe class="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
        <span>應用二：美國應該與其他國家貿易嗎？（進口 Imports vs 出口 Exports）</span>
      </div>

      <div class="mt-3 grid gap-3 sm:grid-cols-2 text-xs">
        <div class="rounded-lg bg-white dark:bg-stone-900 p-3 border border-indigo-100 dark:border-indigo-900/60">
          <span class="font-bold text-indigo-700 dark:text-indigo-300">進口（Imports）</span>
          <p class="mt-1 text-slate-600 dark:text-stone-400">在國外生產並在國內銷售的商品。</p>
        </div>
        <div class="rounded-lg bg-white dark:bg-stone-900 p-3 border border-indigo-100 dark:border-indigo-900/60">
          <span class="font-bold text-indigo-700 dark:text-indigo-300">出口（Exports）</span>
          <p class="mt-1 text-slate-600 dark:text-stone-400">在國內生產並在國外銷售的商品。</p>
        </div>
      </div>

      <div class="mt-4 overflow-x-auto rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900">
        <table class="w-full text-left text-xs sm:text-sm">
          <thead class="bg-stone-50 dark:bg-stone-800/60 text-slate-500 dark:text-stone-400">
            <tr>
              <th class="px-3 py-2.5">國家（每人每月產能）</th>
              <th class="px-3 py-2.5">汽車 (Cars)</th>
              <th class="px-3 py-2.5">糧食 (Food)</th>
              <th class="px-3 py-2.5">1 輛汽車的機會成本</th>
              <th class="px-3 py-2.5">1 噸糧食的機會成本</th>
              <th class="px-3 py-2.5">貿易流向</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-100 dark:divide-stone-800">
            <tr>
              <td class="px-3 py-2.5 font-bold text-indigo-700 dark:text-indigo-300">美國 (U.S.)</td>
              <td class="px-3 py-2.5 font-mono">1 輛</td>
              <td class="px-3 py-2.5 font-mono">2 噸</td>
              <td class="px-3 py-2.5 font-mono">2 噸糧食</td>
              <td class="px-3 py-2.5 font-mono font-bold text-emerald-700 dark:text-emerald-300">1/2 輛汽車 ✓</td>
              <td class="px-3 py-2.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">出口糧食、進口汽車</td>
            </tr>
            <tr>
              <td class="px-3 py-2.5 font-bold text-amber-700 dark:text-amber-300">日本 (Japan)</td>
              <td class="px-3 py-2.5 font-mono">1 輛</td>
              <td class="px-3 py-2.5 font-mono">1 噸</td>
              <td class="px-3 py-2.5 font-mono font-bold text-emerald-700 dark:text-emerald-300">1 噸糧食 ✓</td>
              <td class="px-3 py-2.5 font-mono">1 輛汽車</td>
              <td class="px-3 py-2.5 text-xs font-semibold text-amber-700 dark:text-amber-300">出口汽車、進口糧食</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="mt-4 rounded-xl bg-white dark:bg-stone-900 p-4 border border-indigo-100 dark:border-indigo-900/60">
        <div class="flex items-center justify-between text-xs font-semibold">
          <span>美日貿易價格模擬（1 輛汽車交換幾噸糧食）：</span>
          <span class="font-mono text-sm font-bold text-indigo-700 dark:text-indigo-300">{{ carPriceInFood.toFixed(1) }} 噸糧食 / 車</span>
        </div>
        <input
          v-model.number="carPriceInFood"
          type="range"
          min="0.5"
          max="2.5"
          step="0.1"
          class="econ-slider mt-2"
          @input="emit('complete')"
        />
        <p class="mt-2 text-xs" :class="usJapanWinWin ? 'text-emerald-700 dark:text-emerald-300 font-medium' : 'text-rose-600 dark:text-rose-400 font-medium'">
          {{
            usJapanWinWin
              ? '互利貿易區間（1 < 價格 < 2）：日本賣車換糧食比自己種糧食划算，美國賣糧食買車比自己造車划算！'
              : '超出互利區間：必須介於日本成本（1 噸）與美國成本（2 噸）之間，兩國才會同時獲利。'
          }}
        </p>
      </div>

      <p class="mt-3 text-xs leading-relaxed text-slate-600 dark:text-stone-400">
        <strong>現實世界的補充：</strong>國際貿易能讓「國家整體」變更好，但國內不同群體的利益並不相同（例如美國出口糧食、進口汽車時，美國農民受益，但美國汽車工人可能面臨競爭壓力）。然而，國際貿易絕不是零和戰爭——它能讓所有參與國共同邁向繁榮。
      </p>
    </div>

    <!-- Collapsible Textbook Boxes: FYI & In The News -->
    <div class="mt-6 grid gap-4 md:grid-cols-2">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
        <button
          type="button"
          class="flex w-full items-center justify-between text-left"
          @click="showHistory = !showHistory"
        >
          <span class="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-stone-100">
            <BookMarked class="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            經濟思想史：Adam Smith 與 David Ricardo 的傳承
          </span>
          <span class="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{{ showHistory ? '收合' : '展開閱讀' }}</span>
        </button>
        <div v-if="showHistory" class="mt-3 space-y-2 text-xs leading-relaxed text-slate-600 dark:text-stone-400 border-t border-stone-200 dark:border-stone-800 pt-3">
          <p>
            <strong>Adam Smith（1776《國富論》）</strong>指出：任何精明的一家之主都不會在家自己製作買起來更便宜的東西；裁縫師向鞋匠買鞋、鞋匠向裁縫師買衣，大家各自發揮所長。
          </p>
          <p>
            <strong>David Ricardo（1817《政治經濟學與賦稅原理》）</strong>受 Smith 啟發，以英國與葡萄牙的葡萄酒與布料為例，正式建立了現代<strong>比較利益原理</strong>，並在英國國會反對限制穀物進口的《穀物法》（Corn Laws）。
          </p>
        </div>
      </div>

      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4">
        <button
          type="button"
          class="flex w-full items-center justify-between text-left"
          @click="showMarriageNews = !showMarriageNews"
        >
          <span class="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-stone-100">
            <Newspaper class="h-4 w-4 text-amber-600 dark:text-amber-400" />
            生活觀察：婚姻中的家務分工（Emily Oster）
          </span>
          <span class="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{{ showMarriageNews ? '收合' : '展開閱讀' }}</span>
        </button>
        <div v-if="showMarriageNews" class="mt-3 space-y-2 text-xs leading-relaxed text-slate-600 dark:text-stone-400 border-t border-stone-200 dark:border-stone-800 pt-3">
          <p>
            芝加哥大學經濟學教授 Emily Oster 指出：就算伴侶其中一方「每件家事都做得比較好」，也不該由她包辦所有家事！
          </p>
          <p>
            兩個經濟學原則：1. <strong>邊際成本遞增（Increasing Marginal Cost）</strong>：人累了效率會大幅下降；2. <strong>比較利益 + 邊做邊學（Learning by Doing）</strong>：讓在「做菜」遠勝對方的人負責煮飯，另一半負責「洗碗」，久而久之雙方效率都會大幅提升。
          </p>
        </div>
      </div>
    </div>

    <!-- Quick Quiz 3 -->
    <div class="mt-6 rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4">
      <div class="flex items-start gap-2.5">
        <HelpCircle class="mt-0.5 h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
        <div class="flex-1">
          <div class="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">隨堂思考 · 比較利益應用</div>
          <p class="mt-1 text-sm text-slate-800 dark:text-stone-200">
            假設一位技術高超的腦神經外科醫師，剛好也是全世界打字最快的人。她應該自己打字，還是雇用一位秘書？請解釋。
          </p>
          <button
            type="button"
            class="mt-2.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 underline hover:text-indigo-900 dark:hover:text-indigo-200"
            @click="showQuiz3 = !showQuiz3"
          >
            {{ showQuiz3 ? '隱藏解答' : '查看解析' }}
          </button>
          <div v-if="showQuiz3" class="mt-2 rounded-lg bg-white dark:bg-stone-900 p-3 text-xs leading-relaxed text-slate-700 dark:text-stone-300 border border-indigo-100 dark:border-indigo-900/60">
            <div class="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300 mb-1">
              <CheckCircle2 class="h-4 w-4" /> 解析：
            </div>
            她應該<strong>雇用秘書</strong>。雖然她在打字上擁有<strong>絕對利益</strong>，但她自己打字的<strong>機會成本</strong>極高（每打一小時字就少做一台高價值的腦部手術）。相對地，秘書打字的機會成本低得多，因此秘書在打字上擁有<strong>比較利益</strong>，醫師應專注於動手術。
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
