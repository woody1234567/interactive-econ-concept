<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  DEFAULT_OPEN_ECONOMY_PARAMS,
  solveOpenEconomyEquilibrium,
  compareEquilibria,
  formatSigned,
  type OpenEconomyParams
} from '~/utils/ch32Economy'
import OpenEconomyThreePanelSvg from '~/components/chapters/ch32/OpenEconomyThreePanelSvg.vue'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const deltaS = ref(0)
const deltaI = ref(0)
const deltaNCO = ref(0)
const deltaNX = ref(0)
const ncoSlope = ref(50)
const nxSlope = ref(400)

const currentParams = computed<OpenEconomyParams>(() => ({
  ...DEFAULT_OPEN_ECONOMY_PARAMS,
  deltaS: deltaS.value,
  deltaI: deltaI.value,
  deltaNCO: deltaNCO.value,
  deltaNX: deltaNX.value,
  ncoSlope: ncoSlope.value,
  nxSlope: nxSlope.value
}))

const eqBase = computed(() =>
  solveOpenEconomyEquilibrium({
    ncoSlope: ncoSlope.value,
    nxSlope: nxSlope.value
  })
)
const eqNow = computed(() => solveOpenEconomyEquilibrium(currentParams.value))
const delta = computed(() => compareEquilibria(eqBase.value, eqNow.value))

function onInteract() {
  emit('complete')
}

function resetDefaults() {
  deltaS.value = 0
  deltaI.value = 0
  deltaNCO.value = 0
  deltaNX.value = 0
  ncoSlope.value = 50
  nxSlope.value = 400
}
</script>

<template>
  <section
    id="sec-three-panel"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="success" variant="subtle" size="sm">核心沙盒 · 三圖同步均衡</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Simultaneous Equilibrium in Two Markets</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          三圖連動：開放經濟的同時均衡實驗室
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="resetDefaults"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-4 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 串連兩大相對價格的橋樑
      </div>
      開放經濟體必須同時協調四個關鍵總體變數：<strong>國民儲蓄（S）</strong>、<strong>國內投資（I）</strong>、<strong>淨資本流出（NCO）</strong>與<strong>淨出口（NX）</strong>。其中，<strong>NCO 是唯一的橋樑</strong>：它在可貸資金市場屬於「需求的一部分」，在外匯市場則化身為「本國貨幣的供給來源」。自由拖曳下方滑桿，觀察任一市場的衝擊如何透過三圖同步連動，同時改變「現在與未來的相對價格（實質利率 r）」與「國內外商品的相對價格（實質匯率 E）」。
    </div>

    <!-- Live Summary KPIs -->
    <div class="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-3">
        <div class="text-[11px] font-semibold text-stone-500 dark:text-stone-400">實質利率 r*</div>
        <div class="mt-1 text-base sm:text-lg font-bold font-mono text-slate-900 dark:text-stone-100">{{ eqNow.r.toFixed(2) }}%</div>
        <div class="text-[11px] font-mono" :class="delta.r > 0 ? 'text-rose-600 dark:text-rose-400' : delta.r < 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-stone-400 dark:text-stone-500'">
          {{ formatSigned(delta.r, 2, '%') }}
        </div>
      </div>
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-3">
        <div class="text-[11px] font-semibold text-stone-500 dark:text-stone-400">實質匯率 E*</div>
        <div class="mt-1 text-base sm:text-lg font-bold font-mono text-slate-900 dark:text-stone-100">{{ eqNow.e.toFixed(2) }}</div>
        <div class="text-[11px] font-mono" :class="delta.e > 0 ? 'text-indigo-600 dark:text-indigo-400' : delta.e < 0 ? 'text-amber-600 dark:text-amber-400' : 'text-stone-400 dark:text-stone-500'">
          {{ formatSigned(delta.e, 2) }}
        </div>
      </div>
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-3">
        <div class="text-[11px] font-semibold text-stone-500 dark:text-stone-400">國民儲蓄 S</div>
        <div class="mt-1 text-base sm:text-lg font-bold font-mono text-slate-900 dark:text-stone-100">${{ eqNow.saving }}B</div>
        <div class="text-[11px] font-mono text-stone-500 dark:text-stone-400">{{ formatSigned(delta.saving, 0, 'B') }}</div>
      </div>
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-3">
        <div class="text-[11px] font-semibold text-stone-500 dark:text-stone-400">國內投資 I</div>
        <div class="mt-1 text-base sm:text-lg font-bold font-mono text-slate-900 dark:text-stone-100">${{ eqNow.investment }}B</div>
        <div class="text-[11px] font-mono" :class="delta.investment > 0 ? 'text-emerald-600 dark:text-emerald-400' : delta.investment < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-stone-400 dark:text-stone-500'">
          {{ formatSigned(delta.investment, 0, 'B') }}
        </div>
      </div>
      <div class="rounded-xl border border-sky-200 dark:border-sky-800/70 bg-sky-50/50 dark:bg-sky-950/30 p-3">
        <div class="text-[11px] font-semibold text-sky-700 dark:text-sky-300">淨資本流出 NCO</div>
        <div class="mt-1 text-base sm:text-lg font-bold font-mono text-sky-900 dark:text-sky-200">${{ eqNow.nco }}B</div>
        <div class="text-[11px] font-mono text-sky-700 dark:text-sky-300">{{ formatSigned(delta.nco, 0, 'B') }}</div>
      </div>
      <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30 p-3">
        <div class="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">淨出口 NX (=NCO)</div>
        <div class="mt-1 text-base sm:text-lg font-bold font-mono text-emerald-900 dark:text-emerald-200">${{ eqNow.nx }}B</div>
        <div class="text-[11px] font-mono text-emerald-700 dark:text-emerald-300">{{ formatSigned(delta.nx, 0, 'B') }}</div>
      </div>
    </div>

    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <!-- Controls -->
      <div class="lg:col-span-4 space-y-4 min-w-0">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-4">
          <div class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-stone-400">曲線外生衝擊滑桿</div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
              <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">國民儲蓄移動（ΔS）</span>
              <span class="font-mono text-xs font-bold text-amber-700 dark:text-amber-300">{{ formatSigned(deltaS, 0, 'B') }}</span>
            </div>
            <USlider v-model="deltaS" :min="-300" :max="300" :step="25" color="secondary" class="w-full" @update:model-value="onInteract" />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
              <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">國內投資需求移動（ΔI）</span>
              <span class="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-300">{{ formatSigned(deltaI, 0, 'B') }}</span>
            </div>
            <USlider v-model="deltaI" :min="-250" :max="250" :step="25" color="primary" class="w-full" @update:model-value="onInteract" />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
              <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">資本外流偏好移動（ΔNCO）</span>
              <span class="font-mono text-xs font-bold text-sky-700 dark:text-sky-300">{{ formatSigned(deltaNCO, 0, 'B') }}</span>
            </div>
            <USlider v-model="deltaNCO" :min="-200" :max="250" :step="25" color="primary" class="w-full" @update:model-value="onInteract" />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
              <span class="text-xs font-semibold text-slate-700 dark:text-stone-300">淨出口需求移動（ΔNX）</span>
              <span class="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">{{ formatSigned(deltaNX, 0, 'B') }}</span>
            </div>
            <USlider v-model="deltaNX" :min="-150" :max="150" :step="25" color="success" class="w-full" @update:model-value="onInteract" />
          </div>
        </div>

        <!-- Elasticity sensitivity controls -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3">
          <div class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-stone-400">進階實驗：曲線敏感度（彈性）</div>
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
              <span class="text-xs font-medium text-slate-700 dark:text-stone-300">NCO 對利率敏感度</span>
              <span class="font-mono text-xs text-slate-600 dark:text-stone-400">{{ ncoSlope }}</span>
            </div>
            <USlider v-model="ncoSlope" :min="20" :max="120" :step="10" color="neutral" class="w-full" @update:model-value="onInteract" />
          </div>
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
              <span class="text-xs font-medium text-slate-700 dark:text-stone-300">NX 對匯率敏感度</span>
              <span class="font-mono text-xs text-slate-600 dark:text-stone-400">{{ nxSlope }}</span>
            </div>
            <USlider v-model="nxSlope" :min="200" :max="700" :step="50" color="neutral" class="w-full" @update:model-value="onInteract" />
          </div>
          <p class="text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
            提示：調高「NCO 對利率敏感度」再增加 ΔS，會發現新增儲蓄大多流向海外，對國內投資 I 提振較小；調低「NX 對匯率敏感度」則會讓匯率 E 波動幅度大幅放大！
          </p>
        </div>
      </div>

      <!-- Synchronized Three-Panel SVG -->
      <div class="lg:col-span-8 min-w-0">
        <OpenEconomyThreePanelSvg :params="currentParams" />
      </div>
    </div>
  </section>
</template>
