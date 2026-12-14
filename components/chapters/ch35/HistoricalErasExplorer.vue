<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { HISTORICAL_ERAS, calcMiseryIndex } from '~/utils/ch35Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const activeEraId = ref<string>(HISTORICAL_ERAS[0].id)

const eraTabs = HISTORICAL_ERAS.map(e => ({
  label: e.tabLabel,
  value: e.id
}))

const currentEra = computed(
  () => HISTORICAL_ERAS.find(e => e.id === activeEraId.value) ?? HISTORICAL_ERAS[0]
)

const selectedIndex = ref<number>(currentEra.value.points.length - 1)

watch(activeEraId, () => {
  selectedIndex.value = currentEra.value.points.length - 1
  emit('complete')
})

const visiblePoints = computed(() =>
  currentEra.value.points.slice(0, selectedIndex.value + 1)
)

const activePoint = computed(
  () => currentEra.value.points[selectedIndex.value] ?? currentEra.value.points[0]
)

const activeMisery = computed(() =>
  calcMiseryIndex(activePoint.value.inflation, activePoint.value.unemployment)
)

function onStepChange() {
  emit('complete')
}

function selectPoint(idx: number) {
  selectedIndex.value = idx
  emit('complete')
}

// SVG coordinate mapping (viewBox 0 0 460 280)
const xU = (u: number) => 56 + (u / 11) * 378
const yPi = (pi: number) => 236 - (pi / 11) * 204

const polylinePoints = computed(() =>
  visiblePoints.value
    .map(p => `${xU(p.unemployment).toFixed(1)},${yPi(p.inflation).toFixed(1)}`)
    .join(' ')
)
</script>

<template>
  <section
    id="sec-historical-eras"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">歷史實證 · 半世紀巡禮</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">U.S. Economy 1961–2012</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          美國半世紀真實軌跡：從 1960 年代到金融海嘯
        </h2>
      </div>
      <UBadge color="neutral" variant="soft" size="sm" class="self-start sm:self-auto">
        {{ currentEra.period }}
      </UBadge>
    </div>

    <!-- Self-contained Background Story -->
    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 當經濟學理論遇上真實歷史的殘酷考驗
      </div>
      關於通膨與失業的思想演變，幾乎完全與美國 1960 年代以來的真實經濟史同步。
      切換下方五個歷史時期並拖動年份滑桿，你將親眼見證：短期曲線如何在 1960 年代完美成形、1970 年代如何崩解與遭遇石油停滯性通膨、
      1980 年代伏克爾如何付出高失業代價壓下通膨，以及 2008 年金融海嘯為何能靠「央行公信力」把通膨預期穩穩釘在 2%！
    </div>

    <!-- Era Switcher Tabs -->
    <div class="mt-5">
      <UTabs
        v-model="activeEraId"
        :items="eraTabs"
        color="primary"
        variant="pill"
      />
    </div>

    <div class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <!-- Interactive Historical Trajectory SVG -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200">{{ currentEra.title }}</span>
          <span class="text-xs text-stone-500 dark:text-stone-400">點擊圓點或拖動下方年份</span>
        </div>

        <svg viewBox="0 0 460 280" class="w-full h-auto max-w-full select-none">
          <!-- Grid lines -->
          <g v-for="pTick in [2, 4, 6, 8, 10]" :key="`hp-${pTick}`">
            <line x1="56" :y1="yPi(pTick)" x2="434" :y2="yPi(pTick)" stroke="var(--econ-svg-grid)" stroke-width="1" />
            <text x="48" :y="yPi(pTick) + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted)">{{ pTick }}%</text>
          </g>
          <g v-for="uTick in [2, 4, 6, 8, 10]" :key="`hu-${uTick}`">
            <line :x1="xU(uTick)" y1="30" :x2="xU(uTick)" y2="236" stroke="var(--econ-svg-grid)" stroke-width="1" />
            <text :x="xU(uTick)" y="253" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)">{{ uTick }}%</text>
          </g>

          <!-- Axes -->
          <line x1="56" y1="236" x2="438" y2="236" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <line x1="56" y1="236" x2="56" y2="26" stroke="var(--econ-svg-muted)" stroke-width="1.5" />
          <text x="247" y="272" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)" font-weight="600">
            失業率（Unemployment Rate, %）
          </text>
          <text x="16" y="132" text-anchor="middle" font-size="11" fill="var(--econ-svg-muted)" font-weight="600" transform="rotate(-90 16 132)">
            年通貨膨脹率（%）
          </text>

          <!-- Trajectory path -->
          <polyline
            :points="polylinePoints"
            fill="none"
            stroke="#e11d48"
            stroke-width="2.4"
            stroke-linejoin="round"
            stroke-linecap="round"
          />

          <!-- Points -->
          <g
            v-for="(pt, idx) in visiblePoints"
            :key="pt.year"
            class="cursor-pointer"
            @click="selectPoint(idx)"
          >
            <circle
              :cx="xU(pt.unemployment)"
              :cy="yPi(pt.inflation)"
              :r="idx === selectedIndex ? 7 : 4.5"
              :fill="idx === selectedIndex ? '#4f46e5' : pt.marker ? '#d97706' : '#e11d48'"
              stroke="var(--econ-svg-point-stroke)"
              stroke-width="1.5"
            />
            <text
              v-if="idx === selectedIndex || idx === 0 || pt.marker || idx === visiblePoints.length - 1"
              :x="xU(pt.unemployment) + 7"
              :y="yPi(pt.inflation) - 6"
              font-size="10.5"
              :fill="idx === selectedIndex ? '#3730a3' : '#57534e'"
              :font-weight="idx === selectedIndex || pt.marker ? '700' : '500'"
            >
              {{ pt.marker ? `${pt.marker} (${pt.year})` : pt.year }}
            </text>
          </g>
        </svg>

        <!-- Timeline Slider -->
        <div class="mt-3 space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span class="font-semibold text-stone-700 dark:text-stone-300">時間軸回放（逐年觀察軌跡）</span>
            <span class="font-bold text-indigo-700 dark:text-indigo-300">目前年份：{{ activePoint.year }} 年</span>
          </div>
          <USlider
            v-model="selectedIndex"
            :min="0"
            :max="currentEra.points.length - 1"
            :step="1"
            color="primary"
            @update:model-value="onStepChange"
          />
        </div>
      </div>

      <!-- Right: Year Detail Card & Era Takeaway -->
      <div class="lg:col-span-5 min-w-0 flex flex-col justify-between gap-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-base font-bold text-stone-900 dark:text-stone-100">
              {{ activePoint.year }} 年經濟快照
            </div>
            <UBadge v-if="activePoint.marker" color="secondary" variant="solid" size="xs">
              關鍵階段點 {{ activePoint.marker }}
            </UBadge>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-2.5 text-center">
              <div class="text-[11px] text-stone-500 dark:text-stone-400">失業率</div>
              <div class="text-base font-bold text-amber-700 dark:text-amber-300">{{ activePoint.unemployment.toFixed(1) }}%</div>
            </div>
            <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-2.5 text-center">
              <div class="text-[11px] text-stone-500 dark:text-stone-400">通膨率</div>
              <div class="text-base font-bold text-rose-700 dark:text-rose-300">{{ activePoint.inflation.toFixed(1) }}%</div>
            </div>
            <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-2.5 text-center">
              <div class="text-[11px] text-stone-500 dark:text-stone-400">痛苦指數</div>
              <div class="text-base font-bold text-stone-900 dark:text-stone-100">{{ activeMisery.toFixed(1) }}</div>
            </div>
          </div>

          <p class="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
            {{ activePoint.note }}
          </p>
        </div>

        <UAlert
          color="primary"
          variant="soft"
          icon="i-lucide-landmark"
          title="該時期的核心經濟教訓"
          :description="currentEra.takeaway"
        />

        <!-- Quick Year Pills -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5">
          <div class="text-xs font-semibold text-stone-500 dark:text-stone-400 mb-2">快速跳至年份</div>
          <div class="flex flex-wrap gap-1.5">
            <UButton
              v-for="(pt, idx) in currentEra.points"
              :key="`btn-${pt.year}`"
              size="xs"
              :variant="idx === selectedIndex ? 'solid' : 'soft'"
              :color="idx === selectedIndex ? 'primary' : 'neutral'"
              @click="selectPoint(idx)"
            >
              {{ pt.year }}
            </UButton>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
