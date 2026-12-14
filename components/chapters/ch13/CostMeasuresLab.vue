<script setup lang="ts">
import {
  buildConradCostSchedule,
  evaluateGpaAnalogy,
  findEfficientScale
} from '~/utils/ch13Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const hasInteracted = ref(false)
function markDone() {
  if (!hasInteracted.value) {
    hasInteracted.value = true
    emit('complete')
  }
}

const selectedQ = ref(5)
const showAtc = ref(true)
const showAvc = ref(true)
const showAfc = ref(true)
const showMc = ref(true)

// GPA analogy controls
const currentGpa = ref(3.0)
const nextGrade = ref(2.4)

function resetDefault() {
  selectedQ.value = 5
  showAtc.value = true
  showAvc.value = true
  showAfc.value = true
  showMc.value = true
  currentGpa.value = 3.0
  nextGrade.value = 2.4
  markDone()
}

const rows = computed(() => buildConradCostSchedule(3.0, 10))
const efficient = computed(() => findEfficientScale(rows.value))
const activeRow = computed(() => rows.value[selectedQ.value])
const gpaResult = computed(() => evaluateGpaAnalogy(currentGpa.value, 4, nextGrade.value))

// SVG geometry (viewBox 0 0 420 260)
const padL = 48
const padR = 26
const padT = 20
const padB = 38
const plotW = 420 - padL - padR
const plotH = 260 - padT - padB

function px(q: number): number {
  return padL + (q / 10) * plotW
}
function py(cost: number): number {
  return padT + plotH - (cost / 3.5) * plotH
}

function buildCurvePath(key: 'atc' | 'avc' | 'afc' | 'mc'): string {
  return rows.value
    .filter((r) => r[key] !== null)
    .map((r, idx) => `${idx === 0 ? 'M' : 'L'} ${px(r.q).toFixed(1)} ${py(r[key] as number).toFixed(1)}`)
    .join(' ')
}

const atcPath = computed(() => buildCurvePath('atc'))
const avcPath = computed(() => buildCurvePath('avc'))
const afcPath = computed(() => buildCurvePath('afc'))
const mcPath = computed(() => buildCurvePath('mc'))

const yTicks = [0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5]

const relationshipBadge = computed(() => {
  const r = activeRow.value
  if (r.q === 0 || r.mc === null || r.atc === null) {
    return { color: 'neutral' as const, text: '尚未生產（Q = 0，僅有固定成本 $3.00）' }
  }
  if (r.mc < r.atc) {
    return { color: 'success' as const, text: `MC ($${r.mc.toFixed(2)}) < ATC ($${r.atc.toFixed(2)}) → ATC 正在下降` }
  }
  if (r.mc > r.atc) {
    return { color: 'error' as const, text: `MC ($${r.mc.toFixed(2)}) > ATC ($${r.atc.toFixed(2)}) → ATC 正在上升` }
  }
  return { color: 'primary' as const, text: `MC ($${r.mc.toFixed(2)}) = ATC ($${r.atc.toFixed(2)}) → 達到最低平均成本（有效規模）` }
})
</script>

<template>
  <section
    id="sec-cost-measures"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <UBadge color="primary" variant="subtle">成本指標全圖解</UBadge>
          <UBadge color="success" variant="soft">有效規模 &amp; GPA 類比</UBadge>
        </div>
        <h2 class="mt-2 text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          固定、變動、平均與邊際成本：Conrad 的咖啡店
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        color="neutral"
        variant="soft"
        size="xs"
        @click="resetDefault"
      >
        重設預設值
      </UButton>
    </div>

    <!-- Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
        背景故事 · 隔壁 Conrad 咖啡店的兩個關鍵問題
      </div>
      Conrad 開了一家咖啡店，店租與設備不管賣幾杯都要付每小時 $3.00（<strong>固定成本 FC</strong>），咖啡豆、牛奶與兼職人手則隨杯數增加（<strong>變動成本 VC</strong>）。決定每小時該煮幾杯時，他問了兩個看似一樣、答案卻完全不同的問題：「<em>平均每杯咖啡花多少錢（ATC）？</em>」以及「<em>多煮下一杯要額外多花多少錢（MC）？</em>」
    </div>

    <!-- Main Split Lab -->
    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Left: Chart + Toggles -->
      <div class="lg:col-span-7 min-w-0 space-y-3">
        <div class="flex flex-wrap items-center gap-2">
          <UButton
            size="xs"
            :color="showAtc ? 'primary' : 'neutral'"
            :variant="showAtc ? 'solid' : 'outline'"
            @click="showAtc = !showAtc; markDone()"
          >
            ATC 平均總成本
          </UButton>
          <UButton
            size="xs"
            :color="showMc ? 'error' : 'neutral'"
            :variant="showMc ? 'solid' : 'outline'"
            @click="showMc = !showMc; markDone()"
          >
            MC 邊際成本
          </UButton>
          <UButton
            size="xs"
            :color="showAvc ? 'secondary' : 'neutral'"
            :variant="showAvc ? 'solid' : 'outline'"
            @click="showAvc = !showAvc; markDone()"
          >
            AVC 平均變動成本
          </UButton>
          <UButton
            size="xs"
            :color="showAfc ? 'success' : 'neutral'"
            :variant="showAfc ? 'solid' : 'outline'"
            @click="showAfc = !showAfc; markDone()"
          >
            AFC 平均固定成本
          </UButton>
        </div>

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg viewBox="0 0 420 260" class="w-full h-auto max-w-full select-none" role="img" aria-label="平均成本與邊際成本曲線圖">
            <!-- Horizontal grid -->
            <g v-for="t in yTicks" :key="`y-${t}`">
              <line :x1="padL" :y1="py(t)" :x2="padL + plotW" :y2="py(t)" stroke="var(--econ-svg-grid)" stroke-width="1" />
              <text :x="padL - 6" :y="py(t) + 4" text-anchor="end" fill="var(--econ-svg-muted-slate)" font-size="11">
                ${{ t.toFixed(1) }}
              </text>
            </g>

            <!-- Axes -->
            <line :x1="padL" :y1="padT" :x2="padL" :y2="padT + plotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <line :x1="padL" :y1="padT + plotH" :x2="padL + plotW" :y2="padT + plotH" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />

            <!-- Efficient Scale Band (Q = 5..6) -->
            <rect
              :x="px(5) - 6"
              :y="padT"
              :width="px(6) - px(5) + 12"
              :height="plotH"
              fill="#10b981"
              opacity="0.1"
            />
            <text :x="(px(5) + px(6)) / 2" :y="padT + 12" text-anchor="middle" fill="var(--econ-svg-emerald-text)" font-size="11" font-weight="700">
              有效規模
            </text>

            <!-- Active Q vertical cursor -->
            <line
              v-if="selectedQ > 0"
              :x1="px(selectedQ)"
              :y1="padT"
              :x2="px(selectedQ)"
              :y2="padT + plotH"
              stroke="var(--econ-svg-axis)"
              stroke-dasharray="4 3"
              stroke-width="1.3"
            />

            <!-- Curves -->
            <path v-if="showAfc" :d="afcPath" fill="none" stroke="#10b981" stroke-width="2.2" />
            <path v-if="showAvc" :d="avcPath" fill="none" stroke="#d97706" stroke-width="2.2" />
            <path v-if="showAtc" :d="atcPath" fill="none" stroke="#4f46e5" stroke-width="2.8" />
            <path v-if="showMc" :d="mcPath" fill="none" stroke="#e11d48" stroke-width="2.8" />

            <!-- Curve end labels -->
            <text v-if="showMc" :x="px(10) + 4" :y="py(2.1) + 4" fill="#e11d48" font-size="11" font-weight="700">MC</text>
            <text v-if="showAtc" :x="px(10) + 4" :y="py(1.5) + 4" fill="#4f46e5" font-size="11" font-weight="700">ATC</text>
            <text v-if="showAvc" :x="px(10) + 4" :y="py(1.2) + 4" fill="#d97706" font-size="11" font-weight="700">AVC</text>
            <text v-if="showAfc" :x="px(10) + 4" :y="py(0.3) + 4" fill="#059669" font-size="11" font-weight="700">AFC</text>

            <!-- Active Markers -->
            <circle
              v-if="showAtc && activeRow.atc !== null"
              :cx="px(selectedQ)"
              :cy="py(activeRow.atc)"
              r="5"
              fill="#4f46e5"
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="1.5"
            />
            <circle
              v-if="showMc && activeRow.mc !== null"
              :cx="px(selectedQ)"
              :cy="py(activeRow.mc)"
              r="5"
              fill="#e11d48"
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="1.5"
            />
            <circle
              v-if="showAvc && activeRow.avc !== null"
              :cx="px(selectedQ)"
              :cy="py(activeRow.avc)"
              r="4.5"
              fill="#d97706"
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="1.5"
            />
            <circle
              v-if="showAfc && activeRow.afc !== null"
              :cx="px(selectedQ)"
              :cy="py(activeRow.afc)"
              r="4.5"
              fill="#10b981"
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="1.5"
            />

            <!-- X axis ticks -->
            <text
              v-for="q in 11"
              :key="`xq-${q - 1}`"
              :x="px(q - 1)"
              :y="padT + plotH + 15"
              text-anchor="middle"
              fill="var(--econ-svg-text)"
              font-size="11"
            >
              {{ q - 1 }}
            </text>
            <text :x="padL + plotW / 2" y="253" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="600">
              咖啡產量（杯 / 小時）
            </text>
          </svg>
        </div>
      </div>

      <!-- Right: Quantity Slider, Tug-of-War, GPA Analogy -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span class="font-semibold text-slate-800 dark:text-stone-200">產量探針（杯 / 小時）</span>
            <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">Q = {{ selectedQ }} 杯</span>
          </div>
          <USlider
            v-model="selectedQ"
            :min="0"
            :max="10"
            :step="1"
            color="primary"
            @update:model-value="markDone"
          />

          <UBadge :color="relationshipBadge.color" variant="subtle" class="w-full justify-center py-1 text-center">
            {{ relationshipBadge.text }}
          </UBadge>

          <!-- Tug of War Bar: ATC = AFC + AVC -->
          <div v-if="activeRow.atc !== null && activeRow.afc !== null && activeRow.avc !== null" class="space-y-1.5 pt-1">
            <div class="text-xs font-semibold text-slate-700 dark:text-stone-300">
              U 型拔河拆解：ATC (${{ activeRow.atc.toFixed(2) }}) = AFC + AVC
            </div>
            <div class="flex h-6 w-full overflow-hidden rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-[11px] font-bold">
              <div
                class="bg-emerald-400/80 text-emerald-950 dark:text-emerald-100 flex items-center justify-center transition-all"
                :style="{ width: `${(activeRow.afc / activeRow.atc) * 100}%` }"
              >
                AFC ${{ activeRow.afc.toFixed(2) }}
              </div>
              <div
                class="bg-amber-400/80 text-amber-950 dark:text-amber-100 flex items-center justify-center transition-all"
                :style="{ width: `${(activeRow.avc / activeRow.atc) * 100}%` }"
              >
                AVC ${{ activeRow.avc.toFixed(2) }}
              </div>
            </div>
            <p class="text-xs text-slate-600 dark:text-stone-400 leading-relaxed">
              低產量時固定成本只由少數幾杯分攤（AFC 極高）；高產量時廚房擁擠使 AVC 飆升。兩股力量在 <strong>{{ efficient.quantities.join('–') }} 杯</strong>達成平衡，最低平均成本 <strong>${{ efficient.minAtc.toFixed(2) }}</strong>。
            </p>
          </div>
        </div>

        <!-- GPA Analogy Widget -->
        <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 space-y-3">
          <div class="flex items-center gap-2 text-xs font-bold text-indigo-800 dark:text-indigo-300 uppercase tracking-wider">
            <UIcon name="i-lucide-graduation-cap" class="w-4 h-4" />
            直覺類比 · 為什麼 MC 必穿過 ATC 最低點？
          </div>
          <p class="text-xs text-slate-700 dark:text-stone-300 leading-relaxed">
            把 <strong>ATC</strong> 想成你目前的<strong>累積 GPA</strong>，把 <strong>MC</strong> 想成<strong>下一科的成績</strong>：
          </p>
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
              <span class="text-slate-700 dark:text-stone-300">目前累積 GPA（已修 4 科）</span>
              <span class="font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ currentGpa.toFixed(2) }}</span>
            </div>
            <USlider
              v-model="currentGpa"
              :min="2.0"
              :max="3.8"
              :step="0.2"
              color="primary"
              @update:model-value="markDone"
            />
          </div>
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
              <span class="text-slate-700 dark:text-stone-300">下一科成績（邊際表現）</span>
              <span class="font-mono font-bold text-rose-700 dark:text-rose-300">{{ nextGrade.toFixed(2) }}</span>
            </div>
            <USlider
              v-model="nextGrade"
              :min="1.0"
              :max="4.0"
              :step="0.2"
              color="error"
              @update:model-value="markDone"
            />
          </div>
          <div class="rounded-lg bg-white dark:bg-stone-900 border border-indigo-200 dark:border-indigo-800/70 p-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
            <span class="text-slate-600 dark:text-stone-400">新累積 GPA：</span>
            <span class="font-mono font-bold text-sm" :class="gpaResult.direction === 'up' ? 'text-rose-700 dark:text-rose-300' : gpaResult.direction === 'down' ? 'text-emerald-700 dark:text-emerald-300' : 'text-indigo-700 dark:text-indigo-300'">
              {{ gpaResult.newGpa.toFixed(2) }}
              ({{ gpaResult.direction === 'up' ? '↑ 被拉高' : gpaResult.direction === 'down' ? '↓ 被拉低' : '＝ 不變' }})
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Full Cost Schedule Table -->
    <div class="mt-5 w-full overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
      <table class="w-full text-xs sm:text-sm text-left border-collapse">
        <thead class="bg-stone-50 dark:bg-stone-800/60 text-slate-600 dark:text-stone-400 border-b border-stone-200 dark:border-stone-800">
          <tr>
            <th class="px-3 py-2 font-semibold">產量 Q</th>
            <th class="px-3 py-2 font-semibold">TC</th>
            <th class="px-3 py-2 font-semibold">FC</th>
            <th class="px-3 py-2 font-semibold">VC</th>
            <th class="px-3 py-2 font-semibold text-emerald-700 dark:text-emerald-300">AFC</th>
            <th class="px-3 py-2 font-semibold text-amber-700 dark:text-amber-300">AVC</th>
            <th class="px-3 py-2 font-semibold text-indigo-700 dark:text-indigo-300">ATC</th>
            <th class="px-3 py-2 font-semibold text-rose-700 dark:text-rose-300">MC</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-stone-100 dark:divide-stone-800">
          <tr
            v-for="row in rows"
            :key="row.q"
            class="cursor-pointer transition-colors"
            :class="row.q === selectedQ ? 'bg-indigo-50/80 dark:bg-indigo-950/45 font-semibold text-indigo-950 dark:text-indigo-100' : 'hover:bg-stone-50 dark:hover:bg-stone-800/60 text-slate-700 dark:text-stone-300'"
            @click="selectedQ = row.q; markDone()"
          >
            <td class="px-3 py-1.5 font-mono">{{ row.q }}</td>
            <td class="px-3 py-1.5 font-mono">${{ row.tc.toFixed(2) }}</td>
            <td class="px-3 py-1.5 font-mono">${{ row.fc.toFixed(2) }}</td>
            <td class="px-3 py-1.5 font-mono">${{ row.vc.toFixed(2) }}</td>
            <td class="px-3 py-1.5 font-mono">{{ row.afc !== null ? `$${row.afc.toFixed(2)}` : '—' }}</td>
            <td class="px-3 py-1.5 font-mono">{{ row.avc !== null ? `$${row.avc.toFixed(2)}` : '—' }}</td>
            <td class="px-3 py-1.5 font-mono font-bold text-indigo-800 dark:text-indigo-300">{{ row.atc !== null ? `$${row.atc.toFixed(2)}` : '—' }}</td>
            <td class="px-3 py-1.5 font-mono font-bold text-rose-700 dark:text-rose-300">{{ row.mc !== null ? `$${row.mc.toFixed(2)}` : '—' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
