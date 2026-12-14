<script setup lang="ts">
import { ref, computed } from 'vue'
import { calcBankLeverageImpact } from '~/utils/ch29Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const leverageRatio = ref(20)
const assetChangePct = ref(0)

const result = computed(() =>
  calcBankLeverageImpact({
    initialAssets: 1000,
    leverageRatio: leverageRatio.value,
    assetChangePercent: assetChangePct.value
  })
)

const statusMeta = computed(() => {
  switch (result.value.status) {
    case 'healthy':
      return { color: 'success' as const, label: '資本健全（Solvent）', desc: '銀行足以全額償付存戶與債權人，能維持正常放款。' }
    case 'under-capitalized':
      return { color: 'warning' as const, label: '資本吃緊（信用緊縮風險）', desc: '資本低於監理要求，銀行可能被迫縮減放款，引發「信用緊縮（Credit Crunch）」。' }
    case 'zero-equity':
      return { color: 'error' as const, label: '股東資本歸零！', desc: '資產剛好只夠償還負債，股東投入的資本全數蒸發。' }
    case 'insolvent':
      return { color: 'error' as const, label: '資不抵債（Insolvent）', desc: '資產已低於負債，銀行無法全額償付存款與債務，面臨倒閉或政府接管注資。' }
  }
})

function setScenario(lev: number, pct: number) {
  leverageRatio.value = lev
  assetChangePct.value = pct
  emit('complete')
}

function reset() {
  leverageRatio.value = 20
  assetChangePct.value = 0
}
</script>

<template>
  <section
    id="sec-bank-leverage"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="error" variant="subtle" size="sm">進階實務 · 槓桿與金融危機</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Bank Capital, Leverage & Solvency</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          銀行資本、槓桿倍數與金融危機放大器
        </h2>
      </div>
      <UButton
        icon="i-lucide-rotate-ccw"
        variant="soft"
        color="neutral"
        size="xs"
        class="self-start sm:self-auto"
        @click="reset"
      >
        重設預設值
      </UButton>
    </div>

    <div class="mt-4 rounded-xl border-l-4 border-rose-400 bg-rose-50/50 dark:bg-rose-950/30 p-4 text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 mb-1">
        背景故事 · 為什麼資產只跌 5%，銀行就可能倒閉？
      </div>
      現實中的銀行資金來源不只有存款（$800），還有發行債券舉債（$150）與股東投入的<strong>銀行資本（Bank Capital，$50）</strong>。總資產 $1,000（準備金 $200、放款 $700、證券 $100）除以資本 $50，<strong>槓桿率（Leverage Ratio）</strong>高達 <strong>20 倍</strong>。槓桿就像槓桿原理的撬棒：資產價值只要稍微變動，對股東權益的衝擊就會被放大 20 倍。這正是 2008–2009 年房貸違約潮演變成全球信用緊縮的核心機制。
    </div>

    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <!-- Controls -->
      <div class="lg:col-span-5 min-w-0 space-y-4">
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-4">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200">槓桿率（Assets / Capital）</label>
              <span class="text-sm font-extrabold text-indigo-700 dark:text-indigo-300">{{ leverageRatio }}x</span>
            </div>
            <USlider
              v-model="leverageRatio"
              :min="2"
              :max="25"
              :step="1"
              color="primary"
              @update:model-value="emit('complete')"
            />
          </div>

          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200">資產價值變動幅度</label>
              <span
                class="text-sm font-extrabold"
                :class="assetChangePct > 0 ? 'text-emerald-700 dark:text-emerald-300' : assetChangePct < 0 ? 'text-rose-700 dark:text-rose-300' : 'text-stone-700 dark:text-stone-300'"
              >
                {{ assetChangePct > 0 ? '+' : '' }}{{ assetChangePct }}%
              </span>
            </div>
            <USlider
              v-model="assetChangePct"
              :min="-15"
              :max="10"
              :step="1"
              :color="assetChangePct < 0 ? 'error' : 'success'"
              @update:model-value="emit('complete')"
            />
          </div>

          <div class="flex flex-wrap gap-1.5 pt-1">
            <UButton size="xs" color="success" variant="soft" @click="setScenario(20, 5)">20x 資產 +5%</UButton>
            <UButton size="xs" color="error" variant="soft" @click="setScenario(20, -5)">20x 資產 −5%</UButton>
            <UButton size="xs" color="error" variant="soft" @click="setScenario(20, -7)">20x 資產 −7%</UButton>
            <UButton size="xs" color="neutral" variant="soft" @click="setScenario(5, -10)">5x 資產 −10%</UButton>
          </div>
        </div>

        <UAlert
          :color="statusMeta.color"
          variant="subtle"
          :icon="result.status === 'healthy' ? 'i-lucide-shield-check' : 'i-lucide-alert-triangle'"
          :title="statusMeta.label"
          :description="statusMeta.desc"
        />
      </div>

      <!-- Visual balance sheet -->
      <div class="lg:col-span-7 min-w-0 space-y-4">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3">
            <div class="text-xs text-stone-500 dark:text-stone-400">新總資產</div>
            <div class="text-lg font-extrabold text-stone-900 dark:text-stone-100">${{ result.newAssets.toFixed(0) }}</div>
          </div>
          <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3">
            <div class="text-xs text-stone-500 dark:text-stone-400">固定負債</div>
            <div class="text-lg font-extrabold text-stone-900 dark:text-stone-100">${{ result.newLiabilities.toFixed(0) }}</div>
          </div>
          <div class="rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/35 p-3">
            <div class="text-xs text-indigo-700 dark:text-indigo-300">新銀行資本</div>
            <div
              class="text-lg font-extrabold"
              :class="result.newCapital <= 0 ? 'text-rose-700 dark:text-rose-300' : 'text-indigo-900 dark:text-indigo-200'"
            >
              ${{ result.newCapital.toFixed(0) }}
            </div>
          </div>
          <div class="rounded-xl border border-amber-100 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/30 p-3">
            <div class="text-xs text-amber-700 dark:text-amber-300">資本變動率</div>
            <div
              class="text-lg font-extrabold"
              :class="result.capitalChangePercent > 0 ? 'text-emerald-700 dark:text-emerald-300' : result.capitalChangePercent < 0 ? 'text-rose-700 dark:text-rose-300' : 'text-stone-700 dark:text-stone-300'"
            >
              {{ result.capitalChangePercent > 0 ? '+' : '' }}{{ result.capitalChangePercent.toFixed(0) }}%
            </div>
          </div>
        </div>

        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <div class="text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">
            資產負債表視覺對照（單位：美元，初始總資產 $1,000）
          </div>
          <svg
            viewBox="0 0 420 185"
            class="w-full h-auto max-w-full select-none"
            role="img"
            aria-label="銀行資產與負債加資本長條圖"
          >
            <!-- Assets bar -->
            <text x="110" y="20" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700">資產（Assets）</text>
            <rect
              x="45"
              :y="150 - Math.min(120, Math.max(10, (result.newAssets / 1200) * 120))"
              width="130"
              :height="Math.min(120, Math.max(10, (result.newAssets / 1200) * 120))"
              fill="#6366f1"
              rx="6"
            />
            <text x="110" y="168" text-anchor="middle" fill="var(--econ-svg-indigo-text)" font-size="12" font-weight="700">
              ${{ result.newAssets.toFixed(0) }}
            </text>

            <!-- Liabilities + Capital bar -->
            <text x="310" y="20" text-anchor="middle" fill="var(--econ-svg-text)" font-size="12" font-weight="700">負債 + 資本</text>
            <!-- Liabilities -->
            <rect
              x="245"
              :y="150 - Math.min(120, (result.newLiabilities / 1200) * 120)"
              width="130"
              :height="Math.min(120, (result.newLiabilities / 1200) * 120)"
              fill="var(--econ-svg-muted)"
              rx="4"
            />
            <!-- Capital on top (if positive) -->
            <rect
              v-if="result.newCapital > 0"
              x="245"
              :y="150 - Math.min(120, ((result.newLiabilities + result.newCapital) / 1200) * 120)"
              width="130"
              :height="Math.max(4, Math.min(120, (result.newCapital / 1200) * 120))"
              fill="#10b981"
              rx="4"
            />
            <!-- Deficit indicator (if negative) -->
            <rect
              v-if="result.newCapital < 0"
              x="245"
              y="150"
              width="130"
              :height="Math.max(8, Math.min(28, (Math.abs(result.newCapital) / 1200) * 120 + 6))"
              fill="#e11d48"
              rx="4"
            />
            <text x="310" y="168" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="600">
              {{ result.newCapital >= 0
                ? `負債 $${result.newLiabilities.toFixed(0)} + 資本 $${result.newCapital.toFixed(0)}`
                : `缺口 $${Math.abs(result.newCapital).toFixed(0)}（破產）`
              }}
            </text>
          </svg>
        </div>

        <p class="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
          為確保銀行有足夠緩衝保護存戶，監理機關訂有<strong>資本適足率規定（Capital Requirement）</strong>：持有高風險放款越多，必須保留越多自有資本。2008–2009 年危機期間，許多銀行因房貸資產減損而資本不足，政府因而注資重整銀行體系以恢復放款功能。
        </p>
      </div>
    </div>
  </section>
</template>
