<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  computeBudgetConstraint,
  evaluateBundleAffordability,
  generateBudgetTable,
  roundCh21
} from '~/utils/ch21Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const income = ref(1000)
const pricePizza = ref(10)
const pricePepsi = ref(2)
const chosenPizza = ref(50)
const chosenPepsi = ref(250)

const bc = computed(() =>
  computeBudgetConstraint(income.value, pricePizza.value, pricePepsi.value)
)

const budgetRows = computed(() =>
  generateBudgetTable(income.value, pricePizza.value, pricePepsi.value, 10)
)

const bundleStatus = computed(() =>
  evaluateBundleAffordability(
    chosenPizza.value,
    chosenPepsi.value,
    income.value,
    pricePizza.value,
    pricePepsi.value
  )
)

const activePreset = ref<string>('default')

const applyPreset = (id: string) => {
  activePreset.value = id
  if (id === 'default') {
    income.value = 1000
    pricePizza.value = 10
    pricePepsi.value = 2
    chosenPizza.value = 50
    chosenPepsi.value = 250
  } else if (id === 'raise') {
    income.value = 1500
    pricePizza.value = 10
    pricePepsi.value = 2
    chosenPizza.value = 75
    chosenPepsi.value = 375
  } else if (id === 'pepsi-sale') {
    income.value = 1000
    pricePizza.value = 10
    pricePepsi.value = 1
    chosenPizza.value = 50
    chosenPepsi.value = 500
  } else if (id === 'inflation-neutral') {
    income.value = 1500
    pricePizza.value = 15
    pricePepsi.value = 3
    chosenPizza.value = 50
    chosenPepsi.value = 250
  }
  emit('complete')
}

const selectBundleRow = (qtyX: number, qtyY: number) => {
  chosenPizza.value = Math.round(qtyX)
  chosenPepsi.value = Math.round(qtyY)
  emit('complete')
}

const handleControlChange = () => {
  activePreset.value = 'custom'
  emit('complete')
}

// SVG Coordinate Mapping (viewBox 0 0 420 270)
const padL = 56
const padR = 24
const padT = 22
const padB = 46
const plotW = 420 - padL - padR
const plotH = 270 - padT - padB
const axisMaxX = 200
const axisMaxY = 1000

const toSvgX = (x: number) => padL + (Math.min(x, axisMaxX) / axisMaxX) * plotW
const toSvgY = (y: number) => padT + plotH - (Math.min(y, axisMaxY) / axisMaxY) * plotH

// Baseline reference ($1,000, $10, $2) -> (100, 0) to (0, 500)
const baseX = toSvgX(100)
const baseY = toSvgY(500)

// Current budget line endpoints clipped to plot box
const currentLine = computed(() => {
  const xInt = bc.value.maxX
  const yInt = bc.value.maxY

  // Start at x = 0 (or where y hits axisMaxY)
  let x1 = 0
  let y1 = yInt
  if (y1 > axisMaxY) {
    y1 = axisMaxY
    x1 = (income.value - pricePepsi.value * axisMaxY) / pricePizza.value
  }

  // End at y = 0 (or where x hits axisMaxX)
  let x2 = xInt
  let y2 = 0
  if (x2 > axisMaxX) {
    x2 = axisMaxX
    y2 = (income.value - pricePizza.value * axisMaxX) / pricePepsi.value
  }

  return {
    x1: toSvgX(Math.max(0, x1)),
    y1: toSvgY(Math.max(0, y1)),
    x2: toSvgX(Math.max(0, x2)),
    y2: toSvgY(Math.max(0, y2))
  }
})

const affordablePolygon = computed(() => {
  const originX = toSvgX(0)
  const originY = toSvgY(0)
  const { x1, y1, x2, y2 } = currentLine.value
  const pts: string[] = [`${originX},${originY}`]
  if (bc.value.maxY > axisMaxY) {
    pts.push(`${originX},${toSvgY(axisMaxY)}`)
  }
  pts.push(`${x1},${y1}`, `${x2},${y2}`)
  if (bc.value.maxX > axisMaxX) {
    pts.push(`${toSvgX(axisMaxX)},${originY}`)
  }
  return pts.join(' ')
})

const pointSvg = computed(() => ({
  x: toSvgX(chosenPizza.value),
  y: toSvgY(chosenPepsi.value)
}))

const threeMysteries = [
  {
    icon: 'i-lucide-trending-up',
    title: '漲價反而買更多？',
    desc: '所有需求曲線都一定向下傾斜嗎？極端貧困下主食漲價可能打破常規。'
  },
  {
    icon: 'i-lucide-clock',
    title: '加薪反而少加班？',
    desc: '時薪提高時，人們會拚命多賺錢，還是趁荷包變厚多買點休閒時間？'
  },
  {
    icon: 'i-lucide-piggy-bank',
    title: '升息反而存更少？',
    desc: '銀行利率翻倍時，大家真的會更努力存退休金，還是現在就先多花一點？'
  }
]
</script>

<template>
  <section
    id="sec-budget"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 space-y-6"
  >
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">核心起點 · 預算限制線</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">消費能力邊界</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          預算限制線（Budget Constraint）：消費者買得起什麼？
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        @click="applyPreset('default')"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Self-contained Background Story -->
    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300 space-y-2">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
        背景故事 · 走進超市的兩難與三大生活謎題
      </div>
      <p>
        想像你剛領到這個月的零用與餐費預算 <strong>$1,000</strong>，走進超市面對琳瑯滿目的商品。為了把問題看清楚，我們先假設你只買兩種東西：<strong>披薩（每份 $10）</strong>與<strong>可樂（每公升 $2）</strong>。因為荷包有限，每多拿一份披薩，就得少拿幾公升可樂——這條衡量「買得起與買不起」的邊界，就是<strong>預算限制線（Budget Constraint）</strong>。
      </p>
      <p class="text-slate-600 dark:text-stone-400">
        學會這套分析框架後，我們將解開三個看似毫無關聯、卻都源自同一套選擇邏輯的生活謎題：
      </p>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
        <div
          v-for="item in threeMysteries"
          :key="item.title"
          class="rounded-lg bg-white/85 dark:bg-stone-900/85 border border-amber-200/80 dark:border-amber-800/60 p-2.5 flex items-start gap-2"
        >
          <UIcon :name="item.icon" class="size-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div class="min-w-0">
            <div class="text-xs font-bold text-slate-800 dark:text-stone-200">{{ item.title }}</div>
            <div class="text-xs text-slate-600 dark:text-stone-400 leading-snug mt-0.5">{{ item.desc }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Preset Buttons -->
    <div class="flex flex-wrap gap-2">
      <UButton
        size="xs"
        :variant="activePreset === 'default' ? 'solid' : 'soft'"
        :color="activePreset === 'default' ? 'primary' : 'neutral'"
        @click="applyPreset('default')"
      >
        基準情境 ($1,000 / $10 / $2)
      </UButton>
      <UButton
        size="xs"
        :variant="activePreset === 'raise' ? 'solid' : 'soft'"
        :color="activePreset === 'raise' ? 'primary' : 'neutral'"
        @click="applyPreset('raise')"
      >
        加薪至 $1,500（平行外移）
      </UButton>
      <UButton
        size="xs"
        :variant="activePreset === 'pepsi-sale' ? 'solid' : 'soft'"
        :color="activePreset === 'pepsi-sale' ? 'primary' : 'neutral'"
        @click="applyPreset('pepsi-sale')"
      >
        可樂半價 $1（旋轉外移）
      </UButton>
      <UButton
        size="xs"
        :variant="activePreset === 'inflation-neutral' ? 'solid' : 'soft'"
        :color="activePreset === 'inflation-neutral' ? 'primary' : 'neutral'"
        @click="applyPreset('inflation-neutral')"
      >
        所得與物價同漲 50%（預算不變）
      </UButton>
    </div>

    <!-- Interactive Controls + SVG Chart -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Left Controls -->
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4 space-y-4">
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-slate-800 dark:text-stone-200">每月所得（Income, I）</span>
              <span class="font-bold text-indigo-700 dark:text-indigo-300">${{ income.toLocaleString() }}</span>
            </div>
            <USlider
              v-model="income"
              :min="400"
              :max="1800"
              :step="50"
              color="primary"
              @update:model-value="handleControlChange"
            />
          </div>

          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-slate-800 dark:text-stone-200">披薩價格（P_pizza）</span>
              <span class="font-bold text-amber-700 dark:text-amber-300">${{ pricePizza }} / 份</span>
            </div>
            <USlider
              v-model="pricePizza"
              :min="5"
              :max="25"
              :step="1"
              color="secondary"
              @update:model-value="handleControlChange"
            />
          </div>

          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-slate-800 dark:text-stone-200">可樂價格（P_pepsi）</span>
              <span class="font-bold text-emerald-700 dark:text-emerald-300">${{ pricePepsi }} / 公升</span>
            </div>
            <USlider
              v-model="pricePepsi"
              :min="1"
              :max="10"
              :step="0.5"
              color="success"
              @update:model-value="handleControlChange"
            />
          </div>
        </div>

        <!-- Test any bundle -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3">
          <div class="text-xs font-bold text-slate-800 dark:text-stone-200">檢驗購物車組合（拖曳測試是否買得起）</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1">
              <div class="flex justify-between text-xs">
                <span class="text-slate-600 dark:text-stone-400">披薩數量</span>
                <span class="font-bold text-slate-900 dark:text-stone-100">{{ chosenPizza }} 份</span>
              </div>
              <USlider
                v-model="chosenPizza"
                :min="0"
                :max="180"
                :step="5"
                color="primary"
                @update:model-value="emit('complete')"
              />
            </div>
            <div class="space-y-1">
              <div class="flex justify-between text-xs">
                <span class="text-slate-600 dark:text-stone-400">可樂數量</span>
                <span class="font-bold text-slate-900 dark:text-stone-100">{{ chosenPepsi }} 公升</span>
              </div>
              <USlider
                v-model="chosenPepsi"
                :min="0"
                :max="900"
                :step="25"
                color="primary"
                @update:model-value="emit('complete')"
              />
            </div>
          </div>

          <UAlert
            :color="
              bundleStatus.status === 'on-budget'
                ? 'success'
                : bundleStatus.status === 'affordable'
                  ? 'primary'
                  : 'error'
            "
            variant="soft"
            :icon="
              bundleStatus.status === 'unaffordable'
                ? 'i-lucide-alert-triangle'
                : 'i-lucide-check-circle-2'
            "
            :title="
              bundleStatus.status === 'on-budget'
                ? '剛好花完預算（位於預算線上）'
                : bundleStatus.status === 'affordable'
                  ? `買得起！還剩餘 $${roundCh21(bundleStatus.remaining, 1)}`
                  : `超出預算 $${roundCh21(Math.abs(bundleStatus.remaining), 1)}（買不起）`
            "
            :description="`目前花費：${chosenPizza} × $${pricePizza} + ${chosenPepsi} × $${pricePepsi} = $${roundCh21(bundleStatus.cost, 1)}`"
          />
        </div>

        <!-- KPI Metrics -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">斜率（相對價格）</div>
            <div class="text-lg font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">
              {{ roundCh21(bc.relativePrice, 2) }} <span class="text-xs font-normal text-slate-600 dark:text-stone-400">公升/份</span>
            </div>
            <div class="text-xs text-slate-500 dark:text-stone-400 mt-0.5">1 份披薩 = {{ roundCh21(bc.relativePrice, 2) }} 公升可樂</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">最大可買量（截距）</div>
            <div class="text-sm font-bold text-slate-900 dark:text-stone-100 mt-1">
              披薩 {{ roundCh21(bc.maxX, 1) }} 份
            </div>
            <div class="text-sm font-bold text-slate-900 dark:text-stone-100">
              可樂 {{ roundCh21(bc.maxY, 1) }} 公升
            </div>
          </div>
        </div>
      </div>

      <!-- Right SVG Diagram -->
      <div class="lg:col-span-7 min-w-0 space-y-3">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg
            viewBox="0 0 420 270"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="預算限制線互動圖表"
          >
            <!-- Grid lines -->
            <g stroke="var(--econ-svg-grid)" stroke-width="1">
              <line v-for="yVal in [250, 500, 750, 1000]" :key="'gy-' + yVal" :x1="padL" :y1="toSvgY(yVal)" :x2="420 - padR" :y2="toSvgY(yVal)" />
              <line v-for="xVal in [50, 100, 150, 200]" :key="'gx-' + xVal" :x1="toSvgX(xVal)" :y1="padT" :x2="toSvgX(xVal)" :y2="270 - padB" />
            </g>

            <!-- Affordable shaded area -->
            <polygon :points="affordablePolygon" fill="#6366f1" fill-opacity="0.10" />

            <!-- Baseline dashed reference -->
            <line
              :x1="padL"
              :y1="baseY"
              :x2="baseX"
              :y2="270 - padB"
              stroke="var(--econ-svg-muted-slate)"
              stroke-width="1.5"
              stroke-dasharray="5,4"
            />
            <text
              :x="baseX - 4"
              :y="baseY + 26"
              text-anchor="end"
              fill="var(--econ-svg-muted-slate)"
              font-size="11"
            >
              基準線
            </text>

            <!-- Current budget constraint line -->
            <line
              :x1="currentLine.x1"
              :y1="currentLine.y1"
              :x2="currentLine.x2"
              :y2="currentLine.y2"
              stroke="#4f46e5"
              stroke-width="3"
            />

            <!-- Axes -->
            <line :x1="padL" :y1="padT" :x2="padL" :y2="270 - padB" stroke="var(--econ-svg-axis)" stroke-width="1.8" />
            <line :x1="padL" :y1="270 - padB" :x2="420 - padR" :y2="270 - padB" stroke="var(--econ-svg-axis)" stroke-width="1.8" />

            <!-- Axis ticks & labels -->
            <g fill="var(--econ-svg-text)" font-size="11">
              <text v-for="yVal in [0, 250, 500, 750, 1000]" :key="'ty-' + yVal" :x="padL - 8" :y="toSvgY(yVal) + 4" text-anchor="end">
                {{ yVal }}
              </text>
              <text v-for="xVal in [0, 50, 100, 150, 200]" :key="'tx-' + xVal" :x="toSvgX(xVal)" :y="270 - padB + 16" text-anchor="middle">
                {{ xVal }}
              </text>
            </g>

            <!-- Axis titles -->
            <text :x="padL + plotW / 2" y="262" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700">
              披薩數量（份）
            </text>
            <text x="14" :y="padT + plotH / 2" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700" :transform="`rotate(-90 14 ${padT + plotH / 2})`">
              可樂數量（公升）
            </text>

            <!-- Chosen bundle dashed guides & marker -->
            <line
              :x1="padL"
              :y1="pointSvg.y"
              :x2="pointSvg.x"
              :y2="pointSvg.y"
              stroke="var(--econ-svg-muted-slate)"
              stroke-width="1"
              stroke-dasharray="3,3"
            />
            <line
              :x1="pointSvg.x"
              :y1="pointSvg.y"
              :x2="pointSvg.x"
              :y2="270 - padB"
              stroke="var(--econ-svg-muted-slate)"
              stroke-width="1"
              stroke-dasharray="3,3"
            />
            <circle
              :cx="pointSvg.x"
              :cy="pointSvg.y"
              r="6"
              :fill="
                bundleStatus.status === 'on-budget'
                  ? '#10b981'
                  : bundleStatus.status === 'affordable'
                    ? '#4f46e5'
                    : '#e11d48'
              "
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="2"
            />
            <text
              :x="Math.min(pointSvg.x + 10, 345)"
              :y="Math.max(pointSvg.y - 8, 34)"
              :fill="bundleStatus.status === 'unaffordable' ? '#be123c' : '#1e293b'"
              font-size="11"
              font-weight="700"
            >
              ({{ chosenPizza }}, {{ chosenPepsi }})
            </text>
          </svg>
        </div>

        <!-- Intuition note -->
        <div class="rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/35 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
          <strong class="text-indigo-900 dark:text-indigo-200">關鍵直覺：</strong>
          預算線的<strong>斜率（絕對值）= 兩財貨的相對價格（P_pizza / P_pepsi）</strong>，代表市場開出的交換條件。當所得變動但價格不變，預算線會<strong>平行移動</strong>；當單一商品價格變動，預算線則會以另一軸截距為支點<strong>旋轉</strong>。
        </div>
      </div>
    </div>

    <!-- Interactive Budget Schedule Table -->
    <div class="space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">花完所有預算的可行組合表（點擊任一列可在圖上標記）</h3>
        <span class="text-xs text-slate-500 dark:text-stone-400">總花費恆等於 ${{ income.toLocaleString() }}</span>
      </div>
      <div class="w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
        <table class="w-full text-left text-xs sm:text-sm border-collapse">
          <thead>
            <tr class="bg-stone-100/80 dark:bg-stone-800/80 text-slate-700 dark:text-stone-300 border-b border-stone-200 dark:border-stone-800">
              <th class="py-2 px-3 font-semibold">披薩（份）</th>
              <th class="py-2 px-3 font-semibold">可樂（公升）</th>
              <th class="py-2 px-3 font-semibold">披薩支出</th>
              <th class="py-2 px-3 font-semibold">可樂支出</th>
              <th class="py-2 px-3 font-semibold">總支出</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(row, idx) in budgetRows"
              :key="idx"
              class="border-b border-stone-100 dark:border-stone-800/80 last:border-b-0 cursor-pointer transition-colors"
              :class="
                Math.abs(chosenPizza - row.qtyX) < 1 && Math.abs(chosenPepsi - row.qtyY) < 2
                  ? 'bg-indigo-50 dark:bg-indigo-950/40 font-semibold text-indigo-900 dark:text-indigo-200'
                  : 'hover:bg-stone-50 dark:hover:bg-stone-800/60 text-slate-700 dark:text-stone-300'
              "
              @click="selectBundleRow(row.qtyX, row.qtyY)"
            >
              <td class="py-2 px-3">{{ row.qtyX }}</td>
              <td class="py-2 px-3">{{ row.qtyY }}</td>
              <td class="py-2 px-3">${{ row.spendX }}</td>
              <td class="py-2 px-3">${{ row.spendY }}</td>
              <td class="py-2 px-3 font-medium">${{ row.totalSpend }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
