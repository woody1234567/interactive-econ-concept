<script setup lang="ts">
import { CheckCircle2, HelpCircle, RotateCcw, SlidersHorizontal } from 'lucide-vue-next'
import {
  DEFAULT_FRANK,
  DEFAULT_ROSE,
  getMaxOutputs,
  getProductionAtMeatHours,
  type ProducerConfig
} from '~/utils/ch03Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const frank = reactive<ProducerConfig>({ ...DEFAULT_FRANK })
const rose = reactive<ProducerConfig>({ ...DEFAULT_ROSE })

const frankMeatHours = ref(4)
const roseMeatHours = ref(4)
const showCustomControls = ref(false)
const showQuizAnswer = ref(false)

const frankMax = computed(() => getMaxOutputs(frank))
const roseMax = computed(() => getMaxOutputs(rose))

const frankPoint = computed(() => getProductionAtMeatHours(frank, frankMeatHours.value))
const rosePoint = computed(() => getProductionAtMeatHours(rose, roseMeatHours.value))

// SVG coordinate helper (viewBox 0 0 320 220)
const PAD_L = 44
const PAD_R = 20
const PAD_T = 20
const PAD_B = 38
const W = 320
const H = 220
const PLOT_W = W - PAD_L - PAD_R
const PLOT_H = H - PAD_T - PAD_B

const frankScaleX = computed(() => Math.max(40, Math.ceil(frankMax.value.potatoes / 8) * 8))
const frankScaleY = computed(() => Math.max(10, Math.ceil(frankMax.value.meat / 4) * 4))

const roseScaleX = computed(() => Math.max(56, Math.ceil(roseMax.value.potatoes / 12) * 12))
const roseScaleY = computed(() => Math.max(28, Math.ceil(roseMax.value.meat / 6) * 6))

function mapX(val: number, maxVal: number) {
  return PAD_L + (val / maxVal) * PLOT_W
}
function mapY(val: number, maxVal: number) {
  return H - PAD_B - (val / maxVal) * PLOT_H
}

function resetDefaults() {
  Object.assign(frank, DEFAULT_FRANK)
  Object.assign(rose, DEFAULT_ROSE)
  frankMeatHours.value = 4
  roseMeatHours.value = 4
}
</script>

<template>
  <section id="sec-ppf" class="scroll-mt-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          生產可能邊界 · Production Possibilities Frontier
        </div>
        <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
          現代經濟的寓言：生產可能邊界（PPF）
        </h2>
      </div>
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
          @click="showCustomControls = !showCustomControls"
        >
          <SlidersHorizontal class="h-3.5 w-3.5" />
          {{ showCustomControls ? '隱藏自訂效率' : '自訂生產效率' }}
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-1 rounded-lg border border-stone-200 dark:border-stone-800 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-800/60"
          @click="resetDefaults"
        >
          <RotateCcw class="h-3.5 w-3.5" />
          重設預設值
        </button>
      </div>
    </div>

    <div class="mt-4 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 草原上的兩位鄰居：農夫 Frank 與牧場主人 Rose
      </div>
      想像一片廣闊的草原上只有兩戶人家，世界裡也只有兩種食物：<strong>牛肉（Meat）</strong>與<strong>馬鈴薯（Potatoes）</strong>。農夫 <strong>Frank</strong> 每天辛勤種馬鈴薯，牧場主人 <strong>Rose</strong> 每天忙著放牧養牛。時間久了，Frank 吃膩了天天只有馬鈴薯，Rose 也吃膩了餐餐只有牛排——兩人都想同時吃到「牛排配馬鈴薯」！他們可以選擇各做各的（自給自足），也可以選擇互相交換。
    </div>

    <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-stone-400">
      不過這裡有個有趣的難題：假設兩人每天都工作 <strong>8 小時</strong>，而且<strong>牧場主人 Rose 無論養牛還是種馬鈴薯，速度都比農夫 Frank 更快</strong>！如果 Rose 樣樣都比 Frank 厲害，他們之間還有交易的理由嗎？先看看兩人的生產能力，並拖曳下方工時滑桿觀察各自的<strong>生產可能邊界（PPF，代表 8 小時內能生產的各種最大組合）</strong>：
    </p>

    <!-- Optional Custom Productivity Panel -->
    <div
      v-if="showCustomControls"
      class="mt-4 grid gap-4 rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 sm:grid-cols-2"
    >
      <div>
        <div class="text-xs font-bold text-indigo-900 dark:text-indigo-200 mb-2">Frank 生產 1 盎司所需分鐘數</div>
        <div class="grid grid-cols-2 gap-3 text-xs">
          <label class="flex flex-col gap-1">
            <span class="text-slate-600 dark:text-stone-400">肉類 (min/oz)</span>
            <input v-model.number="frank.minPerMeat" type="number" min="5" max="120" class="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 px-2.5 py-1.5 font-mono" />
          </label>
          <label class="flex flex-col gap-1">
            <span class="text-slate-600 dark:text-stone-400">馬鈴薯 (min/oz)</span>
            <input v-model.number="frank.minPerPotato" type="number" min="5" max="120" class="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 px-2.5 py-1.5 font-mono" />
          </label>
        </div>
      </div>
      <div>
        <div class="text-xs font-bold text-indigo-900 dark:text-indigo-200 mb-2">Rose 生產 1 盎司所需分鐘數</div>
        <div class="grid grid-cols-2 gap-3 text-xs">
          <label class="flex flex-col gap-1">
            <span class="text-slate-600 dark:text-stone-400">肉類 (min/oz)</span>
            <input v-model.number="rose.minPerMeat" type="number" min="5" max="120" class="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 px-2.5 py-1.5 font-mono" />
          </label>
          <label class="flex flex-col gap-1">
            <span class="text-slate-600 dark:text-stone-400">馬鈴薯 (min/oz)</span>
            <input v-model.number="rose.minPerPotato" type="number" min="5" max="120" class="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 px-2.5 py-1.5 font-mono" />
          </label>
        </div>
      </div>
    </div>

    <!-- Figure 1(a) Production Opportunities Table -->
    <div class="mt-5 overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
      <table class="w-full text-left text-sm">
        <thead class="bg-stone-50 dark:bg-stone-800/60 text-xs uppercase text-slate-500 dark:text-stone-400">
          <tr>
            <th class="px-4 py-3 font-semibold">生產者</th>
            <th class="px-4 py-3 font-semibold">生產 1 oz 肉所需時間</th>
            <th class="px-4 py-3 font-semibold">生產 1 oz 馬鈴薯所需時間</th>
            <th class="px-4 py-3 font-semibold">8 小時全產肉</th>
            <th class="px-4 py-3 font-semibold">8 小時全產馬鈴薯</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-stone-200 dark:divide-stone-800 bg-white dark:bg-stone-900">
          <tr>
            <td class="px-4 py-3 font-bold text-indigo-700 dark:text-indigo-300">Frank（農夫）</td>
            <td class="px-4 py-3 font-mono">{{ frank.minPerMeat }} 分鐘/oz</td>
            <td class="px-4 py-3 font-mono">{{ frank.minPerPotato }} 分鐘/oz</td>
            <td class="px-4 py-3 font-mono font-semibold">{{ frankMax.meat }} oz</td>
            <td class="px-4 py-3 font-mono font-semibold">{{ frankMax.potatoes }} oz</td>
          </tr>
          <tr>
            <td class="px-4 py-3 font-bold text-amber-700 dark:text-amber-300">Rose（牧場主人）</td>
            <td class="px-4 py-3 font-mono">{{ rose.minPerMeat }} 分鐘/oz</td>
            <td class="px-4 py-3 font-mono">{{ rose.minPerPotato }} 分鐘/oz</td>
            <td class="px-4 py-3 font-mono font-semibold">{{ roseMax.meat }} oz</td>
            <td class="px-4 py-3 font-mono font-semibold">{{ roseMax.potatoes }} oz</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Interactive Dual PPF Charts -->
    <div class="mt-6 grid gap-6 lg:grid-cols-2">
      <!-- Frank's PPF -->
      <div class="rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-stone-50/70 dark:bg-stone-800/60 p-4">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-indigo-900 dark:text-indigo-200">Frank 的生產可能邊界</h3>
          <span class="rounded-full bg-indigo-100 dark:bg-indigo-950/60 px-2.5 py-0.5 font-mono text-xs font-bold text-indigo-700 dark:text-indigo-300">
            點 A ({{ frankPoint.potatoes }} oz 馬鈴薯, {{ frankPoint.meat }} oz 肉)
          </span>
        </div>

        <svg :viewBox="`0 0 ${W} ${H}`" class="mt-3 w-full h-auto select-none">
          <!-- Axes -->
          <line :x1="PAD_L" :y1="PAD_T" :x2="PAD_L" :y2="H - PAD_B" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <line :x1="PAD_L" :y1="H - PAD_B" :x2="W - PAD_R" :y2="H - PAD_B" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

          <!-- Shaded feasible area -->
          <polygon
            :points="`${PAD_L},${H - PAD_B} ${PAD_L},${mapY(frankMax.meat, frankScaleY)} ${mapX(frankMax.potatoes, frankScaleX)},${H - PAD_B}`"
            fill="var(--econ-svg-area-indigo)"
            fill-opacity="0.45"
          />

          <!-- PPF Line -->
          <line
            :x1="PAD_L"
            :y1="mapY(frankMax.meat, frankScaleY)"
            :x2="mapX(frankMax.potatoes, frankScaleX)"
            :y2="H - PAD_B"
            stroke="#4f46e5"
            stroke-width="3"
            stroke-linecap="round"
          />

          <!-- Dashed guide lines for Point A -->
          <line
            :x1="PAD_L"
            :y1="mapY(frankPoint.meat, frankScaleY)"
            :x2="mapX(frankPoint.potatoes, frankScaleX)"
            :y2="mapY(frankPoint.meat, frankScaleY)"
            stroke="#6366f1"
            stroke-dasharray="4 3"
            stroke-width="1.2"
          />
          <line
            :x1="mapX(frankPoint.potatoes, frankScaleX)"
            :y1="mapY(frankPoint.meat, frankScaleY)"
            :x2="mapX(frankPoint.potatoes, frankScaleX)"
            :y2="H - PAD_B"
            stroke="#6366f1"
            stroke-dasharray="4 3"
            stroke-width="1.2"
          />

          <!-- Intercept labels -->
          <text :x="PAD_L - 8" :y="mapY(frankMax.meat, frankScaleY) + 4" text-anchor="end" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-mono">
            {{ frankMax.meat }}
          </text>
          <text :x="mapX(frankMax.potatoes, frankScaleX)" :y="H - PAD_B + 14" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-mono">
            {{ frankMax.potatoes }}
          </text>
          <text :x="PAD_L - 8" :y="H - PAD_B + 12" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">0</text>

          <!-- Dynamic Point A coordinates -->
          <text :x="PAD_L - 8" :y="mapY(frankPoint.meat, frankScaleY) + 4" text-anchor="end" class="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-mono font-bold">
            {{ frankPoint.meat }}
          </text>
          <text :x="mapX(frankPoint.potatoes, frankScaleX)" :y="H - PAD_B + 14" text-anchor="middle" class="fill-indigo-700 dark:fill-indigo-300 text-[10px] font-mono font-bold">
            {{ frankPoint.potatoes }}
          </text>

          <!-- Point A Circle -->
          <circle
            :cx="mapX(frankPoint.potatoes, frankScaleX)"
            :cy="mapY(frankPoint.meat, frankScaleY)"
            r="6"
            fill="#4f46e5"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="2"
          />
          <text
            :x="mapX(frankPoint.potatoes, frankScaleX) + 10"
            :y="mapY(frankPoint.meat, frankScaleY) - 6"
            class="fill-indigo-800 dark:fill-indigo-300 text-[11px] font-bold"
          >
            A
          </text>

          <!-- Axis Titles -->
          <text :x="PAD_L" :y="12" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-semibold">肉類 (oz)</text>
          <text :x="W - PAD_R" :y="H - 6" text-anchor="end" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-semibold">馬鈴薯 (oz)</text>
        </svg>

        <div class="mt-3">
          <div class="flex justify-between text-xs font-medium text-slate-700 dark:text-stone-300 mb-1">
            <span>種馬鈴薯：{{ 8 - frankMeatHours }} 小時</span>
            <span>養牛產肉：{{ frankMeatHours }} 小時</span>
          </div>
          <input
            v-model.number="frankMeatHours"
            type="range"
            min="0"
            max="8"
            step="0.5"
            class="econ-slider"
            @input="emit('complete')"
          />
        </div>
      </div>

      <!-- Rose's PPF -->
      <div class="rounded-xl border border-amber-100 dark:border-amber-900/60 bg-stone-50/70 dark:bg-stone-800/60 p-4">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-amber-900 dark:text-amber-200">Rose 的生產可能邊界</h3>
          <span class="rounded-full bg-amber-100 dark:bg-amber-950/60 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-800 dark:text-amber-300">
            點 B ({{ rosePoint.potatoes }} oz 馬鈴薯, {{ rosePoint.meat }} oz 肉)
          </span>
        </div>

        <svg :viewBox="`0 0 ${W} ${H}`" class="mt-3 w-full h-auto select-none">
          <!-- Axes -->
          <line :x1="PAD_L" :y1="PAD_T" :x2="PAD_L" :y2="H - PAD_B" stroke="var(--econ-svg-axis)" stroke-width="1.5" />
          <line :x1="PAD_L" :y1="H - PAD_B" :x2="W - PAD_R" :y2="H - PAD_B" stroke="var(--econ-svg-axis)" stroke-width="1.5" />

          <!-- Shaded feasible area -->
          <polygon
            :points="`${PAD_L},${H - PAD_B} ${PAD_L},${mapY(roseMax.meat, roseScaleY)} ${mapX(roseMax.potatoes, roseScaleX)},${H - PAD_B}`"
            fill="var(--econ-svg-area-amber)"
            fill-opacity="0.6"
          />

          <!-- PPF Line -->
          <line
            :x1="PAD_L"
            :y1="mapY(roseMax.meat, roseScaleY)"
            :x2="mapX(roseMax.potatoes, roseScaleX)"
            :y2="H - PAD_B"
            stroke="#d97706"
            stroke-width="3"
            stroke-linecap="round"
          />

          <!-- Dashed guide lines for Point B -->
          <line
            :x1="PAD_L"
            :y1="mapY(rosePoint.meat, roseScaleY)"
            :x2="mapX(rosePoint.potatoes, roseScaleX)"
            :y2="mapY(rosePoint.meat, roseScaleY)"
            stroke="#d97706"
            stroke-dasharray="4 3"
            stroke-width="1.2"
          />
          <line
            :x1="mapX(rosePoint.potatoes, roseScaleX)"
            :y1="mapY(rosePoint.meat, roseScaleY)"
            :x2="mapX(rosePoint.potatoes, roseScaleX)"
            :y2="H - PAD_B"
            stroke="#d97706"
            stroke-dasharray="4 3"
            stroke-width="1.2"
          />

          <!-- Intercept labels -->
          <text :x="PAD_L - 8" :y="mapY(roseMax.meat, roseScaleY) + 4" text-anchor="end" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-mono">
            {{ roseMax.meat }}
          </text>
          <text :x="mapX(roseMax.potatoes, roseScaleX)" :y="H - PAD_B + 14" text-anchor="middle" class="fill-slate-600 dark:fill-stone-300 text-[10px] font-mono">
            {{ roseMax.potatoes }}
          </text>
          <text :x="PAD_L - 8" :y="H - PAD_B + 12" text-anchor="end" class="fill-slate-400 dark:fill-stone-500 text-[10px] font-mono">0</text>

          <!-- Dynamic Point B coordinates -->
          <text :x="PAD_L - 8" :y="mapY(rosePoint.meat, roseScaleY) + 4" text-anchor="end" class="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono font-bold">
            {{ rosePoint.meat }}
          </text>
          <text :x="mapX(rosePoint.potatoes, roseScaleX)" :y="H - PAD_B + 14" text-anchor="middle" class="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono font-bold">
            {{ rosePoint.potatoes }}
          </text>

          <!-- Point B Circle -->
          <circle
            :cx="mapX(rosePoint.potatoes, roseScaleX)"
            :cy="mapY(rosePoint.meat, roseScaleY)"
            r="6"
            fill="#d97706"
            stroke="var(--econ-svg-point-stroke)"
            stroke-width="2"
          />
          <text
            :x="mapX(rosePoint.potatoes, roseScaleX) + 10"
            :y="mapY(rosePoint.meat, roseScaleY) - 6"
            class="fill-amber-800 dark:fill-amber-300 text-[11px] font-bold"
          >
            B
          </text>

          <!-- Axis Titles -->
          <text :x="PAD_L" :y="12" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-semibold">肉類 (oz)</text>
          <text :x="W - PAD_R" :y="H - 6" text-anchor="end" class="fill-slate-700 dark:fill-stone-200 text-[10px] font-semibold">馬鈴薯 (oz)</text>
        </svg>

        <div class="mt-3">
          <div class="flex justify-between text-xs font-medium text-slate-700 dark:text-stone-300 mb-1">
            <span>種馬鈴薯：{{ 8 - roseMeatHours }} 小時</span>
            <span>養牛產肉：{{ roseMeatHours }} 小時</span>
          </div>
          <input
            v-model.number="roseMeatHours"
            type="range"
            min="0"
            max="8"
            step="0.5"
            class="econ-slider-amber"
            @input="emit('complete')"
          />
        </div>
      </div>
    </div>

    <div class="mt-5 rounded-xl bg-slate-50 dark:bg-stone-800/60 border border-slate-200 dark:border-stone-800 p-4 text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
      <strong>為什麼這裡的 PPF 是一條直線（而非第 2 章的外凸曲線）？</strong><br />
      因為 Frank 與 Rose 在兩種商品之間轉換的<strong>機會成本是固定的（Constant Rate）</strong>：無論已經生產多少，Frank 每少花 1 小時產肉、改去種馬鈴薯，永遠減少 1 oz 肉並增加 4 oz 馬鈴薯。而且在<strong>沒有貿易</strong>的情況下，每個人的<strong>生產可能邊界 = 消費可能邊界</strong>。
    </div>

    <!-- Quick Quiz 1 -->
    <div class="mt-5 rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4">
      <div class="flex items-start gap-2.5">
        <HelpCircle class="mt-0.5 h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
        <div class="flex-1">
          <div class="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">隨堂思考 · PPF 與貿易</div>
          <p class="mt-1 text-sm text-slate-800 dark:text-stone-200">
            魯賓遜（Robinson Crusoe）獨自流落荒島，每天靠採椰子與捕魚維生。如果他獨自生活，他的 PPF 是否限制了他的消費？如果他能與島上原住民貿易，他還會面臨相同的消費限制嗎？
          </p>
          <button
            type="button"
            class="mt-2.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 underline hover:text-indigo-900 dark:hover:text-indigo-200"
            @click="showQuizAnswer = !showQuizAnswer"
          >
            {{ showQuizAnswer ? '隱藏解答' : '查看經濟學解析' }}
          </button>
          <div v-if="showQuizAnswer" class="mt-2 rounded-lg bg-white dark:bg-stone-900 p-3 text-xs leading-relaxed text-slate-700 dark:text-stone-300 border border-indigo-100 dark:border-indigo-900/60">
            <div class="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300 mb-1">
              <CheckCircle2 class="h-4 w-4" /> 解析：
            </div>
            當魯賓遜<strong>獨自生活（沒有貿易）</strong>時，他只能消費自己生產的數量，因此他的 PPF 就是他的消費邊界，嚴格限制了他的消費組合。但若他能<strong>與島上原住民貿易</strong>，他就能透過專業分工與交換，消費到原本 PPF <strong>以外</strong>的組合，突破原本的限制！
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
