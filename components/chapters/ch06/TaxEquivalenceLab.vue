<script setup lang="ts">
import { evaluateIceCreamTax, type TaxSide } from '~/utils/ch06Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const taxAmount = ref(0.5)
const leviedOn = ref<TaxSide>('sellers')

const result = computed(() => evaluateIceCreamTax(taxAmount.value, leviedOn.value))

function markInteracted() {
  emit('complete')
}

function resetAll() {
  taxAmount.value = 0.5
  leviedOn.value = 'sellers'
  markInteracted()
}

// SVG Coordinate helpers: Q in [0, 140], P in [0, 6]
const xPos = (q: number) => 56 + (q / 140) * 300
const yPos = (p: number) => 226 - (p / 6) * 190

// Curves: Pd(Q) = 6 - 0.03Q ; Ps(Q) = 1 + 0.02Q
// Shifted supply when tax on sellers: Ps2(Q) = 1 + T + 0.02Q
// Shifted demand when tax on buyers: Pd2(Q) = 6 - T - 0.03Q
// Split: supply shifts up T/2, demand shifts down T/2
const supplyShift = computed(() => {
  if (leviedOn.value === 'sellers') return taxAmount.value
  if (leviedOn.value === 'split') return taxAmount.value / 2
  return 0
})

const demandShift = computed(() => {
  if (leviedOn.value === 'buyers') return taxAmount.value
  if (leviedOn.value === 'split') return taxAmount.value / 2
  return 0
})
</script>

<template>
  <section
    id="sec-tax-equivalence"
    class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">
            核心概念 · 租稅楔子與等價性
          </UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          向賣方課稅 vs. 向買方課稅：租稅等價性（Tax Equivalence）
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetAll"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 櫃檯上的「稅金小碗」秘密
      </div>
      市政府想辦一場年度冰淇淋嘉年華，決定對每支冰淇淋課徵 <strong>$0.50</strong> 的稅。消費者團體大喊「應該向店家課稅！」，業者公會反擊「應該向買家課稅！」，市長則想打圓場：「那就買賣雙方各繳一半吧！」但經濟學把<strong>稅負如何在市場參與者之間分攤</strong>稱為<strong>租稅歸宿（Tax Incidence）</strong>——請試著在下方切換三種課稅立法，看看誰的荷包真的變輕了！
    </div>

    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <!-- Controls -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="text-xs font-semibold text-slate-600 dark:text-stone-400">法定納稅義務人（誰把錢交給政府）：</div>
          <div class="flex flex-wrap gap-2">
            <UButton
              size="xs"
              :color="leviedOn === 'sellers' ? 'secondary' : 'neutral'"
              :variant="leviedOn === 'sellers' ? 'solid' : 'outline'"
              @click="leviedOn = 'sellers'; markInteracted()"
            >
              向賣方課稅（S 上移）
            </UButton>
            <UButton
              size="xs"
              :color="leviedOn === 'buyers' ? 'primary' : 'neutral'"
              :variant="leviedOn === 'buyers' ? 'solid' : 'outline'"
              @click="leviedOn = 'buyers'; markInteracted()"
            >
              向買方課稅（D 下移）
            </UButton>
            <UButton
              size="xs"
              :color="leviedOn === 'split' ? 'success' : 'neutral'"
              :variant="leviedOn === 'split' ? 'solid' : 'outline'"
              @click="leviedOn = 'split'; markInteracted()"
            >
              買賣各繳一半
            </UButton>
          </div>

          <div class="flex items-center justify-between pt-2">
            <span class="text-sm font-semibold text-slate-800 dark:text-stone-200">每支從量稅額（Per-Unit Tax）</span>
            <span class="text-base font-bold text-rose-600 dark:text-rose-400">${{ taxAmount.toFixed(2) }} / 支</span>
          </div>
          <USlider
            v-model="taxAmount"
            :min="0"
            :max="1.5"
            :step="0.1"
            color="error"
            @update:model-value="markInteracted"
          />
        </div>

        <!-- Key Economic Outcomes (Invariant across leviedOn!) -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/35 p-3">
            <div class="text-xs text-indigo-700 dark:text-indigo-300">買方實際支付（含稅）</div>
            <div class="mt-1 text-lg font-bold text-indigo-900 dark:text-indigo-200">
              ${{ result.priceBuyersPay.toFixed(2) }}
            </div>
            <div class="text-xs text-indigo-600 dark:text-indigo-400">負擔 +${{ result.buyerBurden.toFixed(2) }}（{{ result.buyerSharePct }}%）</div>
          </div>
          <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 p-3">
            <div class="text-xs text-amber-700 dark:text-amber-300">賣方實際淨收（稅後）</div>
            <div class="mt-1 text-lg font-bold text-amber-900 dark:text-amber-200">
              ${{ result.priceSellersReceive.toFixed(2) }}
            </div>
            <div class="text-xs text-amber-700 dark:text-amber-300">負擔 -${{ result.sellerBurden.toFixed(2) }}（{{ result.sellerSharePct }}%）</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">課稅後成交量（原 100）</div>
            <div class="mt-1 text-base font-bold text-slate-900 dark:text-stone-100">{{ result.quantityWithTax }} 支</div>
          </div>
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-3">
            <div class="text-xs text-emerald-700 dark:text-emerald-300">政府總稅收</div>
            <div class="mt-1 text-base font-bold text-emerald-900 dark:text-emerald-200">${{ result.taxRevenue.toFixed(2) }}</div>
          </div>
        </div>

        <UAlert
          color="primary"
          variant="soft"
          icon="i-lucide-scale"
          title="驚人結論：無論向誰課稅，實質結果完全相同！"
          :description="`目前結帳標價顯示 $${result.postedMarketPrice.toFixed(2)}，但算上稅金後，買方永遠實付 $${result.priceBuyersPay.toFixed(2)}、賣方永遠實收 $${result.priceSellersReceive.toFixed(2)}、成交量永遠縮水至 ${result.quantityWithTax} 支。就像櫃檯擺著一個收稅小碗，錢是由顧客直接投進去，還是交給老闆再投進去，絲毫不影響市場均衡！`"
        />
      </div>

      <!-- SVG Chart -->
      <div class="lg:col-span-7 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg viewBox="0 0 400 265" class="w-full h-auto max-w-full select-none">
            <line x1="56" y1="226" x2="372" y2="226" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line x1="56" y1="226" x2="56" y2="26" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <text x="56" y="18" text-anchor="middle" font-size="11" fill="var(--econ-svg-text)" font-weight="600">價格 ($)</text>
            <text x="368" y="248" text-anchor="end" font-size="11" fill="var(--econ-svg-text)" font-weight="600">數量 (支)</text>

            <g v-for="p in [1, 2, 3, 4, 5]" :key="'tp-' + p">
              <line x1="52" :y1="yPos(p)" x2="56" :y2="yPos(p)" stroke="var(--econ-svg-muted-slate)" />
              <text x="46" :y="yPos(p) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted-slate)">${{ p }}</text>
            </g>
            <g v-for="q in [50, 90, 100]" :key="'tq-' + q">
              <line :x1="xPos(q)" y1="226" :x2="xPos(q)" y2="230" stroke="var(--econ-svg-muted-slate)" />
              <text :x="xPos(q)" y="244" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted-slate)">{{ q }}</text>
            </g>

            <!-- Tax Revenue Shaded Box -->
            <rect
              v-if="taxAmount > 0"
              :x="56"
              :y="yPos(result.priceBuyersPay)"
              :width="xPos(result.quantityWithTax) - 56"
              :height="yPos(result.priceSellersReceive) - yPos(result.priceBuyersPay)"
              fill="var(--econ-svg-area-rose)"
              fill-opacity="0.45"
            />

            <!-- Original S1 & D1 -->
            <line :x1="xPos(0)" :y1="yPos(1)" :x2="xPos(135)" :y2="yPos(3.7)" stroke="#d97706" stroke-width="2.2" :stroke-opacity="supplyShift > 0 ? 0.4 : 1" />
            <text :x="xPos(132)" :y="yPos(3.75)" font-size="11" fill="var(--econ-svg-amber-text)">S₁</text>

            <line :x1="xPos(10)" :y1="yPos(5.7)" :x2="xPos(135)" :y2="yPos(1.95)" stroke="#4f46e5" stroke-width="2.2" :stroke-opacity="demandShift > 0 ? 0.4 : 1" />
            <text :x="xPos(132)" :y="yPos(1.85)" font-size="11" fill="var(--econ-svg-indigo-text)">D₁</text>

            <!-- Shifted S2 (if sellers or split) -->
            <g v-if="supplyShift > 0">
              <line
                :x1="xPos(0)"
                :y1="yPos(1 + supplyShift)"
                :x2="xPos(135)"
                :y2="yPos(3.7 + supplyShift)"
                stroke="#b45309"
                stroke-width="2.6"
              />
              <text :x="xPos(128)" :y="yPos(3.7 + supplyShift) - 6" font-size="11" fill="var(--econ-svg-amber-text)" font-weight="700">
                S₂ (+${{ supplyShift.toFixed(2) }})
              </text>
            </g>

            <!-- Shifted D2 (if buyers or split) -->
            <g v-if="demandShift > 0">
              <line
                :x1="xPos(10)"
                :y1="yPos(5.7 - demandShift)"
                :x2="xPos(135)"
                :y2="yPos(1.95 - demandShift)"
                stroke="#3730a3"
                stroke-width="2.6"
              />
              <text :x="xPos(126)" :y="yPos(1.95 - demandShift) + 14" font-size="11" fill="var(--econ-svg-indigo-text)" font-weight="700">
                D₂ (-${{ demandShift.toFixed(2) }})
              </text>
            </g>

            <!-- Baseline Equilibrium -->
            <circle :cx="xPos(100)" :cy="yPos(3)" r="4.5" fill="#10b981" />
            <line x1="56" :y1="yPos(3)" :x2="xPos(100)" :y2="yPos(3)" stroke="var(--econ-svg-muted-slate)" stroke-dasharray="3 3" />

            <!-- Tax Wedge -->
            <g v-if="taxAmount > 0">
              <line
                :x1="xPos(result.quantityWithTax)"
                :y1="yPos(result.priceBuyersPay)"
                :x2="xPos(result.quantityWithTax)"
                :y2="yPos(result.priceSellersReceive)"
                stroke="#e11d48"
                stroke-width="4.5"
              />
              <line
                :x1="xPos(result.quantityWithTax)"
                :y1="yPos(result.priceSellersReceive)"
                :x2="xPos(result.quantityWithTax)"
                y2="226"
                stroke="#e11d48"
                stroke-dasharray="3 3"
              />
              <circle :cx="xPos(result.quantityWithTax)" :cy="yPos(result.priceBuyersPay)" r="4.5" fill="#4f46e5" />
              <circle :cx="xPos(result.quantityWithTax)" :cy="yPos(result.priceSellersReceive)" r="4.5" fill="#d97706" />
              <text
                :x="xPos(result.quantityWithTax) - 8"
                :y="(yPos(result.priceBuyersPay) + yPos(result.priceSellersReceive)) / 2 + 4"
                text-anchor="end"
                font-size="11"
                fill="var(--econ-svg-rose-text)"
                font-weight="700"
              >
                租稅楔子 ${{ taxAmount.toFixed(2) }}
              </text>
            </g>
          </svg>
        </div>

        <!-- Payroll Tax Case Callout -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
          <div class="font-bold text-slate-900 dark:text-stone-100 mb-1 flex items-center gap-1.5">
            <UIcon name="i-lucide-landmark" class="text-indigo-600 dark:text-indigo-400" />
            真實世界應用：政府能立法規定「薪資稅由勞資各扛一半」嗎？
          </div>
          許多國家的社會保險與薪資稅（Payroll Tax）在法條上明定「雇主繳一半、勞工薪資扣一半」。但薪資稅本質上就是在「雇主付出的總薪資」與「勞工實拿的淨薪資」之間打入一個<strong>租稅楔子</strong>。立法者只能決定錢從誰的帳戶扣款，卻無法用法律規定誰真正承擔負擔——真正決定分攤比例的，是下一節要揭曉的「供需彈性」。
        </div>
      </div>
    </div>
  </section>
</template>
