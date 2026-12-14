<script setup lang="ts">
import { CheckCircle2, HelpCircle, Scale, TrendingUp, XCircle } from 'lucide-vue-next'
import {
  DEFAULT_FRANK,
  DEFAULT_ROSE,
  compareAdvantages,
  evaluateTradePrice,
  formatFraction,
  getOpportunityCosts
} from '~/utils/ch03Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const priceMeatInPotatoes = ref(3.0)
const showQuiz2 = ref(false)

const ocFrank = getOpportunityCosts(DEFAULT_FRANK)
const ocRose = getOpportunityCosts(DEFAULT_ROSE)
const advantages = compareAdvantages(DEFAULT_FRANK, DEFAULT_ROSE)

const priceEval = computed(() =>
  evaluateTradePrice(DEFAULT_FRANK, DEFAULT_ROSE, priceMeatInPotatoes.value)
)

const pricePositionPercent = computed(() => {
  const min = 0.5
  const max = 5.5
  return Math.max(0, Math.min(100, ((priceMeatInPotatoes.value - min) / (max - min)) * 100))
})

function nameOf(id: string | 'tie') {
  if (id === 'frank') return 'Frank（農夫）'
  if (id === 'rose') return 'Rose（牧場主人）'
  return '平手'
}
</script>

<template>
  <section id="sec-comparative" class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
    <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
      比較利益與貿易價格 · Comparative Advantage &amp; Trade Price
    </div>
    <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
      比較利益：專業化分工的真正驅動力
    </h2>

    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/50 dark:bg-amber-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        解開謎團 · 為什麼「樣樣都比較慢」的 Frank 依然有價值？
      </div>
      看到上面的雙贏結果後，Frank 還是忍不住納悶：「Rose 無論養牛還是種馬鈴薯都比我快，為什麼她竟然願意找我合作？」關鍵就在於<strong>機會成本（Opportunity Cost）</strong>——也就是「為了多生產 1 單位某樣商品，必須放棄多少另一樣商品」。比速度看的是<strong>絕對利益</strong>，但決定誰該專攻什麼的，其實是「誰放棄的代價比較小」，也就是<strong>比較利益</strong>！
    </div>

    <!-- Two Definitions Side-by-Side -->
    <div class="mt-5 grid gap-4 md:grid-cols-2">
      <div class="rounded-xl border border-slate-200 dark:border-stone-800 bg-slate-50/70 dark:bg-stone-800/60 p-4">
        <div class="text-xs font-bold uppercase text-slate-500 dark:text-stone-400">絕對利益 · Absolute Advantage</div>
        <h3 class="mt-1 text-base font-bold text-slate-900 dark:text-stone-100">絕對利益（比投入數量）</h3>
        <p class="mt-1.5 text-sm text-slate-600 dark:text-stone-400 leading-relaxed">
          生產某項商品時，所需<strong>投入（例如時間）較少</strong>的生產者擁有絕對利益。
        </p>
        <div class="mt-3 space-y-1.5 text-xs">
          <div class="flex justify-between rounded-lg bg-white dark:bg-stone-900 px-3 py-2 border border-slate-200/80 dark:border-stone-800/80">
            <span>肉類絕對利益（20分 vs 60分）：</span>
            <strong class="text-amber-700 dark:text-amber-300">{{ nameOf(advantages.absoluteMeat) }}</strong>
          </div>
          <div class="flex justify-between rounded-lg bg-white dark:bg-stone-900 px-3 py-2 border border-slate-200/80 dark:border-stone-800/80">
            <span>馬鈴薯絕對利益（10分 vs 15分）：</span>
            <strong class="text-amber-700 dark:text-amber-300">{{ nameOf(advantages.absolutePotatoes) }}</strong>
          </div>
        </div>
      </div>

      <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-4">
        <div class="text-xs font-bold uppercase text-indigo-600 dark:text-indigo-400">比較利益 · Comparative Advantage</div>
        <h3 class="mt-1 text-base font-bold text-indigo-950 dark:text-indigo-100">比較利益（比機會成本）</h3>
        <p class="mt-1.5 text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
          生產某項商品時，<strong>機會成本（Opportunity Cost）較低</strong>的生產者擁有比較利益。
        </p>
        <div class="mt-3 space-y-1.5 text-xs">
          <div class="flex justify-between rounded-lg bg-white dark:bg-stone-900 px-3 py-2 border border-indigo-100 dark:border-indigo-900/60">
            <span>肉類比較利益（2 oz 薯 vs 4 oz 薯）：</span>
            <strong class="text-amber-700 dark:text-amber-300">{{ nameOf(advantages.comparativeMeat) }}</strong>
          </div>
          <div class="flex justify-between rounded-lg bg-white dark:bg-stone-900 px-3 py-2 border border-indigo-100 dark:border-indigo-900/60">
            <span>馬鈴薯比較利益（1/4 oz 肉 vs 1/2 oz 肉）：</span>
            <strong class="text-indigo-700 dark:text-indigo-300">{{ nameOf(advantages.comparativePotatoes) }}</strong>
          </div>
        </div>
      </div>
    </div>

    <!-- Table 1: Opportunity Cost -->
    <div class="mt-6 overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
      <div class="bg-stone-50 dark:bg-stone-800/60 px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-stone-300 border-b border-stone-200 dark:border-stone-800 flex items-center gap-1.5">
        <Scale class="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
        機會成本比較表：肉類與馬鈴薯（互為倒數關係）
      </div>
      <table class="w-full text-left text-sm">
        <thead class="bg-stone-50/60 dark:bg-stone-800/60 text-xs text-slate-500 dark:text-stone-400 border-b border-stone-200 dark:border-stone-800">
          <tr>
            <th class="px-4 py-3">生產者</th>
            <th class="px-4 py-3">生產 1 oz 肉的機會成本</th>
            <th class="px-4 py-3">生產 1 oz 馬鈴薯的機會成本</th>
            <th class="px-4 py-3">誰有比較利益？</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-stone-100 dark:divide-stone-800">
          <tr>
            <td class="px-4 py-3 font-bold text-indigo-700 dark:text-indigo-300">Frank（農夫）</td>
            <td class="px-4 py-3 font-mono">
              {{ formatFraction(ocFrank.meatInPotatoes) }} oz 馬鈴薯
            </td>
            <td class="px-4 py-3 font-mono font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/30">
              {{ formatFraction(ocFrank.potatoInMeat) }} oz 肉 ✓ 較低
            </td>
            <td class="px-4 py-3 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              專業種馬鈴薯
            </td>
          </tr>
          <tr>
            <td class="px-4 py-3 font-bold text-amber-700 dark:text-amber-300">Rose（牧場主人）</td>
            <td class="px-4 py-3 font-mono font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/30">
              {{ formatFraction(ocRose.meatInPotatoes) }} oz 馬鈴薯 ✓ 較低
            </td>
            <td class="px-4 py-3 font-mono">
              {{ formatFraction(ocRose.potatoInMeat) }} oz 肉
            </td>
            <td class="px-4 py-3 text-xs font-semibold text-amber-700 dark:text-amber-300">
              專業養牛產肉
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mt-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 p-3.5 text-xs sm:text-sm text-amber-950 dark:text-amber-100">
      <strong>關鍵法則：</strong>一個人可以同時在兩樣商品上都擁有「絕對利益」（如 Rose），但<strong>不可能同時在兩樣商品上都擁有「比較利益」</strong>！因為一種商品的機會成本必定是另一種商品機會成本的<strong>倒數</strong>（例如 4 與 1/4、2 與 1/2）。只要兩人機會成本不同，就必定各有擅長。
    </div>

    <!-- Section 3-2d: Interactive Price of the Trade Slider -->
    <div class="mt-8 rounded-2xl border-2 border-indigo-100 dark:border-indigo-900/60 bg-gradient-to-b from-indigo-50/40 dark:from-indigo-950/30 to-white dark:to-stone-900 p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
            <TrendingUp class="h-4 w-4" />
            貿易價格 · The Price of the Trade（互動議價區間）
          </div>
          <h3 class="mt-1 text-lg font-bold text-slate-900 dark:text-stone-100">
            貿易價格要定在哪裡，雙方才會同時獲利？
          </h3>
        </div>
        <div class="rounded-xl bg-indigo-600 px-3.5 py-1.5 font-mono text-sm font-bold text-white shadow-sm">
          1 oz 肉 = {{ priceMeatInPotatoes.toFixed(1) }} oz 馬鈴薯
        </div>
      </div>

      <p class="mt-2 text-xs sm:text-sm text-slate-600 dark:text-stone-400">
        規則：<strong>要讓雙方都從貿易中獲利，交易價格必須落在兩人的機會成本之間（Rose 的 2 oz 與 Frank 的 4 oz 之間）</strong>。拖曳下方價格拉桿測試看看：
      </p>

      <!-- Visual Number Line -->
      <div class="mt-6">
        <div class="relative h-8 w-full rounded-full overflow-hidden flex text-[11px] font-bold">
          <!-- 0.5 to 2.0 (30% width) -->
          <div class="w-[30%] bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 flex items-center justify-center border-r border-white dark:border-stone-900">
            &lt; 2（太便宜）
          </div>
          <!-- 2.0 to 4.0 (40% width) -->
          <div class="w-[40%] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 flex items-center justify-center border-r border-white dark:border-stone-900">
            2 ~ 4 互利貿易區間
          </div>
          <!-- 4.0 to 5.5 (30% width) -->
          <div class="w-[30%] bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 flex items-center justify-center">
            &gt; 4（太貴）
          </div>

          <!-- Current Price Marker -->
          <div
            class="absolute top-0 bottom-0 w-1 bg-indigo-700 transition-all duration-100"
            :style="{ left: `${pricePositionPercent}%` }"
          />
        </div>

        <input
          v-model.number="priceMeatInPotatoes"
          type="range"
          min="0.5"
          max="5.5"
          step="0.1"
          class="econ-slider mt-3"
          @input="emit('complete')"
        />

        <div class="flex justify-between text-[11px] font-mono text-slate-500 dark:text-stone-400 mt-1">
          <span>0.5</span>
          <span class="font-bold text-amber-700 dark:text-amber-300">Rose 成本: 2.0</span>
          <span class="font-bold text-emerald-700 dark:text-emerald-300">Rose 提案價: 3.0</span>
          <span class="font-bold text-indigo-700 dark:text-indigo-300">Frank 成本: 4.0</span>
          <span>5.5</span>
        </div>
      </div>

      <!-- Dynamic Evaluation Box -->
      <div
        class="mt-4 rounded-xl border p-4 text-sm transition-colors"
        :class="
          priceEval.status === 'mutual_gain'
            ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100'
            : priceEval.status === 'boundary'
              ? 'border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/35 text-amber-950 dark:text-amber-100'
              : 'border-rose-200 dark:border-rose-800/70 bg-rose-50 dark:bg-rose-950/35 text-rose-950 dark:text-rose-100'
        "
      >
        <div class="flex items-start gap-2.5">
          <CheckCircle2 v-if="priceEval.status === 'mutual_gain'" class="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
          <XCircle v-else class="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
          <div class="space-y-1">
            <template v-if="priceEval.status === 'mutual_gain'">
              <div class="font-bold">互利成交！雙方都買到比自己生產更划算的商品：</div>
              <ul class="list-disc pl-5 text-xs sm:text-sm space-y-0.5">
                <li>
                  <strong>Frank（買肉）</strong>：用 {{ priceMeatInPotatoes.toFixed(1) }} oz 馬鈴薯買到 1 oz 肉，比自己產肉成本（4 oz）省下
                  <strong class="text-emerald-700 dark:text-emerald-300">+{{ priceEval.frankSurplusPerMeat }} oz 馬鈴薯</strong>！
                </li>
                <li>
                  <strong>Rose（賣肉）</strong>：賣出 1 oz 肉換得 {{ priceMeatInPotatoes.toFixed(1) }} oz 馬鈴薯，比自己產肉的機會成本（2 oz）多賺
                  <strong class="text-emerald-700 dark:text-emerald-300">+{{ priceEval.roseSurplusPerMeat }} oz 馬鈴薯</strong>！
                </li>
              </ul>
            </template>
            <template v-else-if="priceEval.status === 'both_buy_meat'">
              <div class="font-bold">交易破局：雙方都想「買肉」，沒有人願意賣肉！</div>
              <p class="text-xs sm:text-sm">
                當肉價低於 2 oz 馬鈴薯時，肉價低於 Frank 與 Rose 兩人的機會成本，因此兩個人都只想買肉、不願賣肉。
              </p>
            </template>
            <template v-else-if="priceEval.status === 'both_sell_meat'">
              <div class="font-bold">交易破局：雙方都想「賣肉」，沒有人願意買肉！</div>
              <p class="text-xs sm:text-sm">
                當肉價高於 4 oz 馬鈴薯時，肉價高於兩人的機會成本，因此 Frank 寧願自己養牛也不會用這麼貴的價格買肉。
              </p>
            </template>
            <template v-else>
              <div class="font-bold">臨界價格（Boundary Price）：</div>
              <p class="text-xs sm:text-sm">
                價格剛好等於其中一方的機會成本，該方從貿易中獲得的淨利得為 0，所有貿易利得都歸另一方所有。
              </p>
            </template>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Quiz 2 -->
    <div class="mt-6 rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4">
      <div class="flex items-start gap-2.5">
        <HelpCircle class="mt-0.5 h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
        <div class="flex-1">
          <div class="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">隨堂思考 · 絕對利益與比較利益</div>
          <p class="mt-1 text-sm text-slate-800 dark:text-stone-200">
            魯賓遜每小時可採 <strong>10 顆椰子</strong>或捕 <strong>1 條魚</strong>；他的朋友星期五（Friday）每小時可採 <strong>30 顆椰子</strong>或捕 <strong>2 條魚</strong>。兩人捕 1 條魚的機會成本分別是多少？誰在捕魚上有絕對利益？誰有比較利益？
          </p>
          <button
            type="button"
            class="mt-2.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 underline hover:text-indigo-900 dark:hover:text-indigo-200"
            @click="showQuiz2 = !showQuiz2"
          >
            {{ showQuiz2 ? '隱藏解答' : '查看詳細計算' }}
          </button>
          <div v-if="showQuiz2" class="mt-2 rounded-lg bg-white dark:bg-stone-900 p-3 text-xs leading-relaxed text-slate-700 dark:text-stone-300 border border-indigo-100 dark:border-indigo-900/60 space-y-1">
            <p>• <strong>魯賓遜捕 1 條魚的機會成本</strong> = 10 / 1 = <strong>10 顆椰子</strong>。</p>
            <p>• <strong>星期五捕 1 條魚的機會成本</strong> = 30 / 2 = <strong>15 顆椰子</strong>。</p>
            <p>• <strong>捕魚絕對利益</strong>：<strong>星期五</strong>（每小時捕 2 條 &gt; 1 條）。</p>
            <p>• <strong>捕魚比較利益</strong>：<strong>魯賓遜</strong>（機會成本 10 顆椰子 &lt; 15 顆椰子）。</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
