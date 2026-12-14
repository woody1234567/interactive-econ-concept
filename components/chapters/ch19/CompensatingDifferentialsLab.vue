<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  COMPENSATING_PRESETS,
  computeCompensatingDifferential
} from '~/utils/ch19Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const selectedPresetId = ref(COMPENSATING_PRESETS[0]!.id)
const disutility = ref(COMPENSATING_PRESETS[0]!.defaultDisutility)

const activePreset = computed(
  () => COMPENSATING_PRESETS.find((p) => p.id === selectedPresetId.value) ?? COMPENSATING_PRESETS[0]!
)

const result = computed(() => computeCompensatingDifferential(disutility.value))

const selectPreset = (id: string) => {
  selectedPresetId.value = id
  const found = COMPENSATING_PRESETS.find((p) => p.id === id)
  if (found) {
    disutility.value = found.defaultDisutility
  }
  emit('complete')
}

const onSliderInput = () => {
  emit('complete')
}

const resetDefaults = () => {
  selectedPresetId.value = COMPENSATING_PRESETS[0]!.id
  disutility.value = COMPENSATING_PRESETS[0]!.defaultDisutility
}

// SVG Coordinate helpers (viewBox 0 0 320 220)
// L: 0..120 -> x: 42..294
// W: 0..48  -> y: 186..24
const mapX = (l: number) => 42 + (Math.max(0, Math.min(120, l)) / 120) * 252
const mapY = (w: number) => 186 - (Math.max(0, Math.min(48, w)) / 48) * 162

const demandLine = computed(() => ({
  x1: mapX(0),
  y1: mapY(42),
  x2: mapX(120),
  y2: mapY(42 - 0.25 * 120)
}))

const baseSupplyLine = computed(() => ({
  x1: mapX(0),
  y1: mapY(10),
  x2: mapX(120),
  y2: mapY(10 + 0.25 * 120)
}))

const pleasantSupplyLine = computed(() => ({
  x1: mapX(0),
  y1: mapY(result.value.pleasant.supplyIntercept),
  x2: mapX(120),
  y2: mapY(result.value.pleasant.supplyIntercept + 0.25 * 120)
}))

const unpleasantSupplyLine = computed(() => ({
  x1: mapX(0),
  y1: mapY(result.value.unpleasant.supplyIntercept),
  x2: mapX(120),
  y2: mapY(result.value.unpleasant.supplyIntercept + 0.25 * 120)
}))
</script>

<template>
  <section
    id="sec-compensating"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 space-y-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">核心概念 · 薪資差異的起點</UBadge>
          <UBadge color="warning" variant="soft" size="sm">互動雙市場模擬</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          為何辛苦工作薪水高？補償性工資差異（Compensating Differentials）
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

    <!-- Opening hook & zero-prerequisite recap -->
    <div class="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300 space-y-2">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
        背景故事 · 醫師、警察、廚師與海濱小鎮的暑假打工
      </div>
      <p>
        在現代經濟中，典型醫師年薪約 <strong>$200,000</strong>、警察約 <strong>$60,000</strong>、速食店廚師約 <strong>$20,000</strong>。
        在競爭的勞動市場裡，工資由「勞動供給」與「勞動需求」共同決定——企業願意支付的最高工資，取決於員工為產出帶來的<strong>邊際貢獻價值</strong>。
      </p>
      <p>
        但這只是故事的開端！假設你暑假在海濱小鎮找打工，有兩份完全不需要特殊學歷的職缺：一份是白天在海灘悠閒巡查遊客許可證，另一份是清晨四點開著吵雜又惡臭的垃圾車收垃圾。如果兩份工資一樣高，你會選哪一份？為了讓足夠的人願意去收垃圾，小鎮必須開出更高的時薪——這段用來抵銷工作「非金錢屬性（辛苦、危險、無聊）」的薪資差額，就是<strong>補償性工資差異（Compensating Differential）</strong>。
      </p>
    </div>

    <!-- Job pair presets -->
    <div class="space-y-2">
      <div class="text-xs font-semibold text-slate-600 dark:text-stone-400">切換真實職業對照組：</div>
      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="preset in COMPENSATING_PRESETS"
          :key="preset.id"
          size="xs"
          :color="selectedPresetId === preset.id ? 'primary' : 'neutral'"
          :variant="selectedPresetId === preset.id ? 'solid' : 'soft'"
          @click="selectPreset(preset.id)"
        >
          {{ preset.pleasantJob }} vs. {{ preset.unpleasantJob }}
        </UButton>
      </div>
      <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 rounded-lg px-3 py-2">
        {{ activePreset.nonmonetaryNote }}
      </p>
    </div>

    <!-- Slider control -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <label class="text-xs sm:text-sm font-semibold text-slate-800 dark:text-stone-200">
          工作「非金錢不適感／辛苦與危險落差」（調整兩市場勞動供給）
        </label>
        <UBadge color="warning" variant="solid" size="sm">
          落差強度：${{ disutility }} / 小時
        </UBadge>
      </div>
      <USlider
        v-model="disutility"
        :min="0"
        :max="20"
        :step="2"
        color="warning"
        @update:model-value="onSliderInput"
      />
      <div class="flex justify-between text-xs text-slate-500 dark:text-stone-400">
        <span>$0（工作條件完全相同）</span>
        <span>$10（中等落差）</span>
        <span>$20（極度高危／高壓）</span>
      </div>
    </div>

    <!-- Dual SVG Labor Markets -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <!-- Pleasant Job Market -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-sm font-bold text-emerald-800 dark:text-emerald-300">
            輕鬆／理想工作：{{ activePreset.pleasantJob }}
          </h3>
          <UBadge color="success" variant="subtle" size="sm">
            均衡時薪 ${{ result.pleasant.wage }}
          </UBadge>
        </div>
        <svg viewBox="0 0 320 220" class="w-full h-auto max-w-full select-none">
          <!-- Axes -->
          <line x1="42" y1="186" x2="300" y2="186" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
          <line x1="42" y1="186" x2="42" y2="18" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
          <text x="12" y="24" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">時薪</text>
          <text x="258" y="206" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">勞動量 L</text>

          <!-- Baseline supply (dashed) -->
          <line
            :x1="baseSupplyLine.x1"
            :y1="baseSupplyLine.y1"
            :x2="baseSupplyLine.x2"
            :y2="baseSupplyLine.y2"
            stroke="var(--econ-svg-muted-slate)"
            stroke-width="1.5"
            stroke-dasharray="4 4"
          />

          <!-- Demand -->
          <line
            :x1="demandLine.x1"
            :y1="demandLine.y1"
            :x2="demandLine.x2"
            :y2="demandLine.y2"
            stroke="#4f46e5"
            stroke-width="2.5"
          />
          <text :x="demandLine.x2 - 18" :y="demandLine.y2 - 6" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">D</text>

          <!-- Shifted Supply (Rightward / Lower) -->
          <line
            :x1="pleasantSupplyLine.x1"
            :y1="pleasantSupplyLine.y1"
            :x2="pleasantSupplyLine.x2"
            :y2="pleasantSupplyLine.y2"
            stroke="#059669"
            stroke-width="2.5"
          />
          <text :x="pleasantSupplyLine.x2 - 22" :y="pleasantSupplyLine.y2 + 14" class="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold">
            S (多)
          </text>

          <!-- Equilibrium guides -->
          <line
            :x1="42"
            :y1="mapY(result.pleasant.wage)"
            :x2="mapX(result.pleasant.employment)"
            :y2="mapY(result.pleasant.wage)"
            stroke="#059669"
            stroke-width="1.2"
            stroke-dasharray="3 3"
          />
          <line
            :x1="mapX(result.pleasant.employment)"
            :y1="mapY(result.pleasant.wage)"
            :x2="mapX(result.pleasant.employment)"
            :y2="186"
            stroke="#059669"
            stroke-width="1.2"
            stroke-dasharray="3 3"
          />
          <circle
            :cx="mapX(result.pleasant.employment)"
            :cy="mapY(result.pleasant.wage)"
            r="5"
            fill="#059669"
          />
          <text x="6" :y="mapY(result.pleasant.wage) + 4" class="fill-emerald-800 dark:fill-emerald-300 text-[11px] font-bold">
            ${{ result.pleasant.wage }}
          </text>
          <text :x="mapX(result.pleasant.employment) - 10" y="201" class="fill-emerald-800 dark:fill-emerald-300 text-[11px] font-bold">
            {{ result.pleasant.employment }}
          </text>
        </svg>
        <p class="text-xs text-slate-600 dark:text-stone-400">
          工作環境愈輕鬆愉快，願意應徵的人愈多，勞動供給線<strong>向右移</strong>，拉低均衡工資。
        </p>
      </div>

      <!-- Unpleasant Job Market -->
      <div class="min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-sm font-bold text-rose-800 dark:text-rose-300">
            辛苦／高壓工作：{{ activePreset.unpleasantJob }}
          </h3>
          <UBadge color="error" variant="subtle" size="sm">
            均衡時薪 ${{ result.unpleasant.wage }}
          </UBadge>
        </div>
        <svg viewBox="0 0 320 220" class="w-full h-auto max-w-full select-none">
          <!-- Axes -->
          <line x1="42" y1="186" x2="300" y2="186" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
          <line x1="42" y1="186" x2="42" y2="18" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
          <text x="12" y="24" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">時薪</text>
          <text x="258" y="206" class="fill-slate-600 dark:fill-stone-300 text-[11px] font-semibold">勞動量 L</text>

          <!-- Baseline supply (dashed) -->
          <line
            :x1="baseSupplyLine.x1"
            :y1="baseSupplyLine.y1"
            :x2="baseSupplyLine.x2"
            :y2="baseSupplyLine.y2"
            stroke="var(--econ-svg-muted-slate)"
            stroke-width="1.5"
            stroke-dasharray="4 4"
          />

          <!-- Demand -->
          <line
            :x1="demandLine.x1"
            :y1="demandLine.y1"
            :x2="demandLine.x2"
            :y2="demandLine.y2"
            stroke="#4f46e5"
            stroke-width="2.5"
          />
          <text :x="demandLine.x2 - 18" :y="demandLine.y2 - 6" class="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-bold">D</text>

          <!-- Shifted Supply (Leftward / Higher) -->
          <line
            :x1="unpleasantSupplyLine.x1"
            :y1="unpleasantSupplyLine.y1"
            :x2="unpleasantSupplyLine.x2"
            :y2="unpleasantSupplyLine.y2"
            stroke="#e11d48"
            stroke-width="2.5"
          />
          <text :x="unpleasantSupplyLine.x2 - 22" :y="Math.max(24, unpleasantSupplyLine.y2 - 6)" class="fill-rose-700 dark:fill-rose-300 text-[11px] font-bold">
            S (少)
          </text>

          <!-- Equilibrium guides -->
          <line
            :x1="42"
            :y1="mapY(result.unpleasant.wage)"
            :x2="mapX(result.unpleasant.employment)"
            :y2="mapY(result.unpleasant.wage)"
            stroke="#e11d48"
            stroke-width="1.2"
            stroke-dasharray="3 3"
          />
          <line
            :x1="mapX(result.unpleasant.employment)"
            :y1="mapY(result.unpleasant.wage)"
            :x2="mapX(result.unpleasant.employment)"
            :y2="186"
            stroke="#e11d48"
            stroke-width="1.2"
            stroke-dasharray="3 3"
          />
          <circle
            :cx="mapX(result.unpleasant.employment)"
            :cy="mapY(result.unpleasant.wage)"
            r="5"
            fill="#e11d48"
          />
          <text x="6" :y="mapY(result.unpleasant.wage) + 4" class="fill-rose-800 dark:fill-rose-300 text-[11px] font-bold">
            ${{ result.unpleasant.wage }}
          </text>
          <text :x="mapX(result.unpleasant.employment) - 10" y="201" class="fill-rose-800 dark:fill-rose-300 text-[11px] font-bold">
            {{ result.unpleasant.employment }}
          </text>
        </svg>
        <p class="text-xs text-slate-600 dark:text-stone-400">
          工作愈危險、吵雜或傷身，願意應徵的人愈少，勞動供給線<strong>向左移</strong>，推升均衡工資。
        </p>
      </div>
    </div>

    <!-- KPI summary -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 p-3">
        <div class="text-xs text-slate-500 dark:text-stone-400">補償性工資差異（時薪差額）</div>
        <div class="text-xl font-bold text-amber-700 dark:text-amber-300 mt-0.5">
          +${{ result.wageDifferential }} / hr
        </div>
      </div>
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 p-3">
        <div class="text-xs text-slate-500 dark:text-stone-400">{{ activePreset.pleasantJob }} 均衡人數</div>
        <div class="text-xl font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
          {{ result.pleasant.employment }} 人
        </div>
      </div>
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60 p-3">
        <div class="text-xs text-slate-500 dark:text-stone-400">{{ activePreset.unpleasantJob }} 均衡人數</div>
        <div class="text-xl font-bold text-rose-700 dark:text-rose-300 mt-0.5">
          {{ result.unpleasant.employment }} 人
        </div>
      </div>
    </div>

    <UAlert
      color="primary"
      variant="soft"
      icon="i-lucide-lightbulb"
      title="經濟學直覺：好工作通常薪水較低，壞工作必須用高薪補償"
      description="勞工挑工作時不只看薪水，還會衡量安全、樂趣、作息與成就感。其他條件不變下，非金錢條件越差的工作，均衡工資就必須越高，市場才能達到供需平衡。"
    />
  </section>
</template>
