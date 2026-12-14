<script setup lang="ts">
import { computePizzaTaxDwl, computeSavingCompounding } from '~/utils/ch12Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

// Pizza DWL state
const pizzaTax = ref(2)
const joeWtp = ref(8)
const janeWtp = ref(6)
const pizzaBasePrice = 5

const pizzaResult = computed(() =>
  computePizzaTaxDwl(joeWtp.value, janeWtp.value, pizzaBasePrice, pizzaTax.value)
)

// Saving compounding state
const principal = ref(1000)
const nominalRate = ref(8)
const interestTaxRate = ref(25)
const years = ref(40)

const savingResult = computed(() =>
  computeSavingCompounding(principal.value, nominalRate.value, interestTaxRate.value, years.value)
)

// SVG helpers for Compounding Chart (viewBox 0 0 400 220)
const svgW = 400
const svgH = 220
const pL = 54
const pR = 16
const pT = 18
const pB = 32

const maxBalance = computed(() => Math.max(5000, savingResult.value.untaxedFinal * 1.12))

function xYear(y: number) {
  return pL + (y / Math.max(1, years.value)) * (svgW - pL - pR)
}
function yVal(v: number) {
  return pT + (1 - v / maxBalance.value) * (svgH - pT - pB)
}

const untaxedPath = computed(() =>
  savingResult.value.series
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xYear(pt.year).toFixed(1)},${yVal(pt.untaxedBalance).toFixed(1)}`)
    .join(' ')
)

const taxedPath = computed(() =>
  savingResult.value.series
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xYear(pt.year).toFixed(1)},${yVal(pt.taxedBalance).toFixed(1)}`)
    .join(' ')
)

const lossAreaPath = computed(() => {
  const top = savingResult.value.series.map(
    (pt) => `${xYear(pt.year).toFixed(1)},${yVal(pt.untaxedBalance).toFixed(1)}`
  )
  const bot = [...savingResult.value.series]
    .reverse()
    .map((pt) => `${xYear(pt.year).toFixed(1)},${yVal(pt.taxedBalance).toFixed(1)}`)
  return `M ${top.join(' L ')} L ${bot.join(' L ')} Z`
})

function resetDefaults() {
  pizzaTax.value = 2
  joeWtp.value = 8
  janeWtp.value = 6
  principal.value = 1000
  nominalRate.value = 8
  interestTaxRate.value = 25
  years.value = 40
}

function handleInteract() {
  emit('complete')
}
</script>

<template>
  <section
    id="sec-tax-efficiency"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="soft" size="sm">單元 2 · 稅制與效率</UBadge>
          <UBadge color="warning" variant="subtle" size="sm">無謂損失與行政負擔</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          課稅的效率代價：無謂損失、儲蓄扭曲與行政負擔
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="resetDefaults"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 為什麼「沒繳稅的人」反而製造了效率損失？
      </div>
      政府抽稅時，納稅人付給政府的錢只是資源移轉；但一個沒有效率的稅制還會額外造成兩種隱形成本：
      一是扭曲人們決策所產生的<strong>無謂損失（Deadweight Loss）</strong>，二是填寫報稅表、保存單據與聘請會計師所耗費的<strong>行政負擔（Administrative Burden）</strong>。
      下面兩個實驗將帶你看見：為什麼對披薩課稅的效率損失竟來自「放棄買披薩的人」，以及利息所得稅如何悄悄吃掉一半以上的退休複利！
    </div>

    <!-- Lab A: Joe & Jane Pizza DWL -->
    <div class="mt-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
      <h3 class="text-base font-bold text-slate-900 dark:text-stone-100 mb-1">
        實驗 A：Joe 與 Jane 的披薩課稅沙盒
      </h3>
      <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 mb-4">
        假設製作一份披薩的成本固定為 <strong>$5</strong>（完全彈性供給）。Joe 願付 ${{ joeWtp }}，Jane 願付 ${{ janeWtp }}。現在政府對每份披薩課稅 <strong>${{ pizzaTax }}</strong>，使售價漲到 <strong>${{ pizzaResult.withTaxPrice }}</strong>：
      </p>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div class="lg:col-span-5 min-w-0 space-y-3">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
              <span class="font-medium text-slate-700 dark:text-stone-300">政府每份披薩課稅額（Tax）</span>
              <span class="font-bold text-rose-700 dark:text-rose-300">${{ pizzaTax }}（售價 ${{ pizzaResult.withTaxPrice }}）</span>
            </div>
            <USlider
              v-model="pizzaTax"
              :min="0"
              :max="5"
              :step="0.5"
              color="error"
              @update:model-value="handleInteract"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <div class="flex items-center justify-between text-xs mb-1">
                <span class="text-slate-600 dark:text-stone-400">Joe 願付價</span>
                <span class="font-bold text-indigo-700 dark:text-indigo-300">${{ joeWtp }}</span>
              </div>
              <USlider
                v-model="joeWtp"
                :min="5"
                :max="10"
                :step="0.5"
                color="primary"
                @update:model-value="handleInteract"
              />
            </div>
            <div>
              <div class="flex items-center justify-between text-xs mb-1">
                <span class="text-slate-600 dark:text-stone-400">Jane 願付價</span>
                <span class="font-bold text-amber-700 dark:text-amber-300">${{ janeWtp }}</span>
              </div>
              <USlider
                v-model="janeWtp"
                :min="5"
                :max="10"
                :step="0.5"
                color="warning"
                @update:model-value="handleInteract"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-2.5">
              <div class="text-xs text-slate-500 dark:text-stone-400">政府稅收</div>
              <div class="text-lg font-bold text-indigo-700 dark:text-indigo-300">${{ pizzaResult.taxRevenue.toFixed(1) }}</div>
            </div>
            <div class="rounded-lg border border-rose-200 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/35 p-2.5">
              <div class="text-xs text-rose-700 dark:text-rose-300">無謂損失（DWL）</div>
              <div class="text-lg font-bold text-rose-700 dark:text-rose-300">${{ pizzaResult.deadweightLoss.toFixed(1) }}</div>
            </div>
          </div>
        </div>

        <!-- Visual Comparison Cards -->
        <div class="lg:col-span-7 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <!-- Joe Card -->
          <div
            class="rounded-xl border p-3.5 transition"
            :class="
              pizzaResult.joeBuysAfter
                ? 'border-indigo-200 dark:border-indigo-800/70 bg-white dark:bg-stone-900'
                : 'border-rose-300 dark:border-rose-700 bg-rose-50/50 dark:bg-rose-950/30'
            "
          >
            <div class="flex items-center justify-between mb-2">
              <span class="font-bold text-sm text-slate-900 dark:text-stone-100">買家 1：Joe</span>
              <UBadge :color="pizzaResult.joeBuysAfter ? 'success' : 'error'" variant="soft" size="xs">
                {{ pizzaResult.joeBuysAfter ? '照樣購買（有繳稅）' : '放棄購買（未繳稅）' }}
              </UBadge>
            </div>
            <div class="text-xs space-y-1 text-slate-600 dark:text-stone-400">
              <div>願付價格：<strong>${{ joeWtp }}</strong></div>
              <div>稅前剩餘：${{ pizzaResult.joeCsBefore.toFixed(1) }} → 稅後剩餘：<strong>${{ pizzaResult.joeCsAfter.toFixed(1) }}</strong></div>
              <div class="pt-1 text-indigo-700 dark:text-indigo-300 font-medium">
                <template v-if="pizzaResult.joeBuysAfter">
                  剩餘減少的 ${{ pizzaTax.toFixed(1) }} 完整變成政府稅收，沒有製造無謂損失。
                </template>
                <template v-else>
                  價格超過願付價而退出市場，損失的 ${{ pizzaResult.joeCsBefore.toFixed(1) }} 剩餘憑空蒸發！
                </template>
              </div>
            </div>
          </div>

          <!-- Jane Card -->
          <div
            class="rounded-xl border p-3.5 transition"
            :class="
              pizzaResult.janeBuysAfter
                ? 'border-amber-200 dark:border-amber-800/70 bg-white dark:bg-stone-900'
                : 'border-rose-300 dark:border-rose-700 bg-rose-50/50 dark:bg-rose-950/30'
            "
          >
            <div class="flex items-center justify-between mb-2">
              <span class="font-bold text-sm text-slate-900 dark:text-stone-100">買家 2：Jane</span>
              <UBadge :color="pizzaResult.janeBuysAfter ? 'success' : 'error'" variant="soft" size="xs">
                {{ pizzaResult.janeBuysAfter ? '照樣購買（有繳稅）' : '放棄購買（未繳稅）' }}
              </UBadge>
            </div>
            <div class="text-xs space-y-1 text-slate-600 dark:text-stone-400">
              <div>願付價格：<strong>${{ janeWtp }}</strong></div>
              <div>稅前剩餘：${{ pizzaResult.janeCsBefore.toFixed(1) }} → 稅後剩餘：<strong>${{ pizzaResult.janeCsAfter.toFixed(1) }}</strong></div>
              <div class="pt-1 text-rose-700 dark:text-rose-300 font-medium">
                <template v-if="!pizzaResult.janeBuysAfter">
                  Jane 一毛稅也沒繳，卻因改買其他食物而失去 ${{ pizzaResult.janeCsBefore.toFixed(1) }} 福利——這正是無謂損失的來源！
                </template>
                <template v-else>
                  目前售價仍低於 Jane 的願付價格，她的行為未被扭曲。
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Lab B: Income Tax vs Consumption Tax Compounding -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="text-sm font-bold text-slate-900 dark:text-stone-100">
            實驗 B：所得稅 vs. 消費稅（{{ years }} 年退休複利對照）
          </span>
          <div class="flex flex-wrap items-center gap-3 text-xs">
            <span class="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300 font-medium">
              <span class="h-2.5 w-2.5 rounded-full bg-emerald-600" />消費稅／免稅帳戶（{{ nominalRate }}%）
            </span>
            <span class="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-300 font-medium">
              <span class="h-2.5 w-2.5 rounded-full bg-rose-600" />課徵利息所得稅（實質 {{ savingResult.effectiveRatePct }}%）
            </span>
          </div>
        </div>

        <svg
          :viewBox="`0 0 ${svgW} ${svgH}`"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="所得稅與消費稅長期複利比較圖"
        >
          <g v-for="frac in [0, 0.25, 0.5, 0.75, 1]" :key="frac">
            <line
              :x1="pL"
              :y1="yVal(maxBalance * frac)"
              :x2="svgW - pR"
              :y2="yVal(maxBalance * frac)"
              stroke="var(--econ-svg-grid)"
            />
            <text
              :x="pL - 6"
              :y="yVal(maxBalance * frac) + 4"
              text-anchor="end"
              class="fill-slate-500 dark:fill-stone-400 text-[10px]"
            >
              ${{ Math.round(maxBalance * frac / 1000) }}k
            </text>
          </g>

          <path :d="lossAreaPath" fill="#fda4af" fill-opacity="0.35" />
          <path :d="untaxedPath" fill="none" stroke="#059669" stroke-width="2.6" />
          <path :d="taxedPath" fill="none" stroke="#e11d48" stroke-width="2.6" />

          <circle :cx="xYear(years)" :cy="yVal(savingResult.untaxedFinal)" r="4" fill="#059669" />
          <text
            :x="xYear(years) - 8"
            :y="yVal(savingResult.untaxedFinal) - 8"
            text-anchor="end"
            class="fill-emerald-800 dark:fill-emerald-300 text-[11px] font-bold"
          >
            ${{ Math.round(savingResult.untaxedFinal).toLocaleString() }}
          </text>

          <circle :cx="xYear(years)" :cy="yVal(savingResult.taxedFinal)" r="4" fill="#e11d48" />
          <text
            :x="xYear(years) - 8"
            :y="yVal(savingResult.taxedFinal) + 14"
            text-anchor="end"
            class="fill-rose-800 dark:fill-rose-300 text-[11px] font-bold"
          >
            ${{ Math.round(savingResult.taxedFinal).toLocaleString() }}
          </text>

          <g v-for="yMark in [0, Math.round(years / 2), years]" :key="yMark">
            <text :x="xYear(yMark)" :y="svgH - 8" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[10px]">
              第 {{ yMark }} 年
            </text>
          </g>
        </svg>
      </div>

      <div class="lg:col-span-5 min-w-0 space-y-3">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-3">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
              <span class="text-slate-700 dark:text-stone-300 font-medium">25 歲存入本金</span>
              <span class="font-bold text-slate-900 dark:text-stone-100">${{ principal.toLocaleString() }}</span>
            </div>
            <USlider v-model="principal" :min="500" :max="5000" :step="500" color="primary" @update:model-value="handleInteract" />
          </div>
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
              <span class="text-slate-700 dark:text-stone-300 font-medium">稅前年化報酬率</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">{{ nominalRate }}%</span>
            </div>
            <USlider v-model="nominalRate" :min="3" :max="12" :step="1" color="success" @update:model-value="handleInteract" />
          </div>
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
              <span class="text-slate-700 dark:text-stone-300 font-medium">利息所得稅率</span>
              <span class="font-bold text-rose-700 dark:text-rose-300">{{ interestTaxRate }}%（實質報酬 {{ savingResult.effectiveRatePct }}%）</span>
            </div>
            <USlider v-model="interestTaxRate" :min="0" :max="40" :step="5" color="error" @update:model-value="handleInteract" />
          </div>
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
              <span class="text-slate-700 dark:text-stone-300 font-medium">複利累積年數</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">{{ years }} 年</span>
            </div>
            <USlider v-model="years" :min="10" :max="45" :step="5" color="primary" @update:model-value="handleInteract" />
          </div>
        </div>

        <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/35 p-3.5 text-xs leading-relaxed text-slate-700 dark:text-stone-300">
          <div class="font-bold text-amber-900 dark:text-amber-200 mb-1">改採「消費稅（Consumption Tax）」的構想</div>
          只對「花掉的錢」課稅（如歐洲常見的<strong>加值型營業稅 VAT</strong>，在生產鏈各階段依附加價值課徵），而讓儲蓄透過退休專戶（如 IRA、401(k)）免稅複利，就能大幅降低對儲蓄的扭曲。
        </div>
      </div>
    </div>

    <!-- Administrative Burden Summary -->
    <div class="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-3.5">
        <div class="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-stone-100 mb-1">
          <UIcon name="i-lucide-file-spreadsheet" class="text-indigo-600 dark:text-indigo-400" />
          行政負擔也是無謂損失
        </div>
        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          納稅人花在記帳、報稅與聘請律師會計師的時間和金錢，並沒有進到國庫，屬於純粹的社會資源消耗。
        </p>
      </div>
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-3.5">
        <div class="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-stone-100 mb-1">
          <UIcon name="i-lucide-shield-check" class="text-emerald-600 dark:text-emerald-400" />
          合法避稅 vs. 非法逃稅
        </div>
        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          利用稅法扣除額與免稅規定（如市政債券優惠）節稅稱為<strong>合法避稅（Tax Avoidance）</strong>；隱匿所得不報才是<strong>非法逃稅（Tax Evasion）</strong>。
        </p>
      </div>
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-3.5">
        <div class="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-stone-100 mb-1">
          <UIcon name="i-lucide-landmark" class="text-amber-600 dark:text-amber-400" />
          為什麼簡化稅法這麼難？
        </div>
        <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
          每個人都贊成堵住「別人受惠的稅法漏洞」，卻極力捍衛「自己享有的合理扣除額」，使稅法在政治遊說下日趨複雜。
        </p>
      </div>
    </div>
  </section>
</template>
