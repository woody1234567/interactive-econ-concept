<script setup lang="ts">
import {
  calcCrossPriceElasticity,
  calcIncomeElasticity,
  formatPercent,
} from "~/utils/ch05Economy";

const emit = defineEmits<{
  (e: "complete"): void;
}>();

// 1. Income Elasticity Lab
const incomeChangePct = ref(20);
const selectedIncomeGood = ref<"bus" | "food" | "caviar">("caviar");

const incomePresets = {
  bus: {
    label: "公車搭乘（劣等財）",
    baseElasticity: -0.6,
    story:
      "加薪後大家傾向改搭計程車或買車，公車搭乘次數反而減少，所得與需求量反向變動。",
  },
  food: {
    label: "日常飲食與衣物（必需品）",
    baseElasticity: 0.4,
    story:
      "不論收入高低都得吃飯穿衣，加薪後消費會略增，但增幅小於所得增幅（0 < E_I < 1）。",
  },
  caviar: {
    label: "魚子醬與鑽石（奢侈品）",
    baseElasticity: 2.2,
    story: "收入偏低時幾乎不買，一旦大幅加薪，消費量會成倍躍升（E_I > 1）。",
  },
};

const incomeQChangePct = computed(
  () =>
    Math.round(
      incomeChangePct.value *
        incomePresets[selectedIncomeGood.value].baseElasticity *
        10,
    ) / 10,
);
const incomeResult = computed(() =>
  calcIncomeElasticity(incomeQChangePct.value, incomeChangePct.value),
);

// 2. Cross-Price Elasticity Lab
const p2ChangePct = ref(20);
const selectedCrossPair = ref<"hotdog-burger" | "pc-software">("hotdog-burger");

const crossPresets = {
  "hotdog-burger": {
    label: "熱狗 ↗ 漢堡（替代品）",
    good1: "漢堡（商品 1）",
    good2: "熱狗（商品 2）",
    baseElasticity: 0.8,
    story:
      "當熱狗變貴時，烤肉派對上大家會改買漢堡來替代，因此漢堡需求量上升（正交叉彈性）。",
  },
  "pc-software": {
    label: "電腦 ↗ 軟體（互補品）",
    good1: "電腦軟體（商品 1）",
    good2: "電腦硬體（商品 2）",
    baseElasticity: -0.9,
    story:
      "電腦與軟體必須搭配使用；當電腦漲價、買電腦的人變少，軟體需求量也跟著下滑（負交叉彈性）。",
  },
};

const crossQ1ChangePct = computed(
  () =>
    Math.round(
      p2ChangePct.value *
        crossPresets[selectedCrossPair.value].baseElasticity *
        10,
    ) / 10,
);
const crossResult = computed(() =>
  calcCrossPriceElasticity(crossQ1ChangePct.value, p2ChangePct.value),
);

function resetAll() {
  incomeChangePct.value = 20;
  selectedIncomeGood.value = "caviar";
  p2ChangePct.value = 20;
  selectedCrossPair.value = "hotdog-burger";
  emit("complete");
}
</script>

<template>
  <section id="sec-other-elasticities" class="scroll-mt-24">
    <div
      class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 shadow-sm sm:p-6 lg:p-8"
    >
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div
            class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400"
          >
            <UIcon name="i-lucide-git-compare" class="h-4 w-4" />
            <span>其他需求彈性 · 所得與交叉價格彈性</span>
          </div>
          <h2 class="mt-1 text-2xl font-bold text-slate-900 dark:text-stone-100">
            所得彈性與交叉價格彈性：正負號會說話！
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
      <div
        class="mt-3 rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300"
      >
        <div
          class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1"
        >
          背景故事 · 加薪 20% 與隔壁攤漲價的連鎖反應
        </div>
        消費者的購物車不只看商品「自己的價格」。想像今年你獲得
        <strong>20% 加薪</strong
        >，你對公車票、日常便當、精品手錶的購買量會出現完全不同的增減方向；又或者，週末烤肉時發現<strong>熱狗突然漲價</strong>，你可能立刻轉買漢堡，但若<strong>電腦漲價</strong>，你連電腦軟體都不會一起買了。與需求價格彈性（慣例取正值）不同，<strong>所得彈性</strong>與<strong>交叉價格彈性</strong>的「正負號」正是判斷商品性質的關鍵線索！
      </div>

      <div class="mt-6 grid gap-5 lg:grid-cols-2">
        <!-- Panel 1: Income Elasticity -->
        <div
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-5 flex flex-col justify-between"
        >
          <div>
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
                所得彈性（Income Elasticity）
              </h3>
              <UBadge color="primary" variant="subtle" size="xs">
                %ΔQ ÷ %Δ所得
              </UBadge>
            </div>

            <div class="mt-3 flex flex-wrap gap-1.5">
              <UButton
                v-for="(preset, key) in incomePresets"
                :key="key"
                size="xs"
                :color="selectedIncomeGood === key ? 'primary' : 'neutral'"
                :variant="selectedIncomeGood === key ? 'solid' : 'outline'"
                @click="
                  selectedIncomeGood = key;
                  emit('complete');
                "
              >
                {{ preset.label }}
              </UButton>
            </div>

            <div class="mt-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
              <div
                class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300"
              >
                <span>消費者所得變動（%ΔIncome）</span>
                <span class="font-mono text-indigo-700 dark:text-indigo-300">{{
                  formatPercent(incomeChangePct, 0)
                }}</span>
              </div>
              <input
                v-model.number="incomeChangePct"
                type="range"
                min="-40"
                max="40"
                step="5"
                class="econ-slider mt-2"
                @input="emit('complete')"
              />
              <div
                class="mt-1 flex justify-between text-[11px] font-mono text-slate-400 dark:text-stone-500"
              >
                <span>-40% (景氣衰退)</span>
                <span>0%</span>
                <span>+40% (大幅加薪)</span>
              </div>

              <div class="mt-4 grid grid-cols-2 gap-2.5">
                <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 p-2.5 text-center">
                  <div class="text-[11px] text-slate-500 dark:text-stone-400">需求量變動 (%ΔQ)</div>
                  <div
                    class="mt-0.5 font-mono text-lg font-extrabold"
                    :class="
                      incomeQChangePct > 0
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : incomeQChangePct < 0
                          ? 'text-rose-700 dark:text-rose-300'
                          : 'text-slate-600 dark:text-stone-400'
                    "
                  >
                    {{ formatPercent(incomeQChangePct) }}
                  </div>
                </div>
                <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 p-2.5 text-center">
                  <div class="text-[11px] text-slate-500 dark:text-stone-400">所得彈性數值</div>
                  <div
                    class="mt-0.5 font-mono text-lg font-extrabold text-indigo-700 dark:text-indigo-300"
                  >
                    {{
                      incomeResult.elasticity !== null
                        ? (incomeResult.elasticity > 0 ? "+" : "") +
                          incomeResult.elasticity.toFixed(2)
                        : "—"
                    }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-3">
            <UAlert
              :color="
                incomeResult.goodType === 'inferior'
                  ? 'error'
                  : incomeResult.goodType === 'normal-luxury'
                    ? 'primary'
                    : 'success'
              "
              variant="soft"
              icon="i-lucide-wallet"
              :title="incomeResult.labelZh"
              :description="incomePresets[selectedIncomeGood].story"
            />
          </div>
        </div>

        <!-- Panel 2: Cross-Price Elasticity -->
        <div
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-5 flex flex-col justify-between"
        >
          <div>
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-base font-bold text-slate-900 dark:text-stone-100">
                交叉價格彈性（Cross-Price Elasticity）
              </h3>
              <UBadge color="warning" variant="subtle" size="xs">
                %ΔQ₁ ÷ %ΔP₂
              </UBadge>
            </div>

            <div class="mt-3 flex flex-wrap gap-1.5">
              <UButton
                v-for="(preset, key) in crossPresets"
                :key="key"
                size="xs"
                :color="selectedCrossPair === key ? 'warning' : 'neutral'"
                :variant="selectedCrossPair === key ? 'solid' : 'outline'"
                @click="
                  selectedCrossPair = key;
                  emit('complete');
                "
              >
                {{ preset.label }}
              </UButton>
            </div>

            <div class="mt-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
              <div
                class="flex justify-between text-xs font-semibold text-slate-700 dark:text-stone-300"
              >
                <span
                  >{{ crossPresets[selectedCrossPair].good2 }}價格變動
                  (%ΔP₂)</span
                >
                <span class="font-mono text-amber-700 dark:text-amber-300">{{
                  formatPercent(p2ChangePct, 0)
                }}</span>
              </div>
              <input
                v-model.number="p2ChangePct"
                type="range"
                min="-40"
                max="40"
                step="5"
                class="econ-slider-amber mt-2"
                @input="emit('complete')"
              />
              <div
                class="mt-1 flex justify-between text-[11px] font-mono text-slate-400 dark:text-stone-500"
              >
                <span>-40% (降價)</span>
                <span>0%</span>
                <span>+40% (大漲價)</span>
              </div>

              <div class="mt-4 grid grid-cols-2 gap-2.5">
                <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 p-2.5 text-center">
                  <div class="text-[11px] text-slate-500 dark:text-stone-400">
                    {{ crossPresets[selectedCrossPair].good1 }}需求量 (%ΔQ₁)
                  </div>
                  <div
                    class="mt-0.5 font-mono text-lg font-extrabold"
                    :class="
                      crossQ1ChangePct > 0
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : crossQ1ChangePct < 0
                          ? 'text-rose-700 dark:text-rose-300'
                          : 'text-slate-600 dark:text-stone-400'
                    "
                  >
                    {{ formatPercent(crossQ1ChangePct) }}
                  </div>
                </div>
                <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 p-2.5 text-center">
                  <div class="text-[11px] text-slate-500 dark:text-stone-400">交叉價格彈性</div>
                  <div
                    class="mt-0.5 font-mono text-lg font-extrabold text-amber-700 dark:text-amber-300"
                  >
                    {{
                      crossResult.elasticity !== null
                        ? (crossResult.elasticity > 0 ? "+" : "") +
                          crossResult.elasticity.toFixed(2)
                        : "—"
                    }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-3">
            <UAlert
              :color="
                crossResult.relationType === 'substitutes' ? 'success' : 'error'
              "
              variant="soft"
              icon="i-lucide-shuffle"
              :title="crossResult.labelZh"
              :description="crossPresets[selectedCrossPair].story"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
