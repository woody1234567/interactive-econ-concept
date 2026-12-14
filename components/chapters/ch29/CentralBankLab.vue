<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const mode = ref<'purchase' | 'sale'>('purchase')
const selectedRole = ref<'board' | 'fomc' | 'regional'>('fomc')

function setMode(next: 'purchase' | 'sale') {
  mode.value = next
  emit('complete')
}

function setRole(next: 'board' | 'fomc' | 'regional') {
  selectedRole.value = next
  emit('complete')
}

function reset() {
  mode.value = 'purchase'
  selectedRole.value = 'fomc'
}
</script>

<template>
  <section
    id="sec-central-bank"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1.5">
          <UBadge color="primary" variant="subtle" size="sm">制度架構 · 中央銀行</UBadge>
          <span class="text-xs font-medium text-stone-500 dark:text-stone-400">Central Bank & Open-Market Operations</span>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
          中央銀行架構與公開市場操作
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

    <div class="mt-4 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 1907 年銀行恐慌後的制度設計
      </div>
      只要一個國家採用「法定貨幣」制度，就必須有專責機構負責監管銀行與調節貨幣總量。美國在 1907 年爆發一連串銀行倒閉危機後，於 1913 年成立<strong>聯邦準備體系（Federal Reserve，簡稱 Fed）</strong>。為了避免貨幣政策淪為短期選舉工具，央行理事享有長達 <strong>14 年的任期</strong>，藉此與短期政治壓力保持距離。
    </div>

    <div class="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
      <!-- Left: Organization explorer -->
      <div class="lg:col-span-5 min-w-0 space-y-3">
        <div class="text-sm font-bold text-stone-900 dark:text-stone-100">中央銀行的三大支柱（點擊探索）</div>
        <div class="space-y-2.5">
          <button
            type="button"
            class="w-full text-left rounded-xl border p-3.5 transition-all cursor-pointer"
            :class="selectedRole === 'board'
              ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 ring-1 ring-indigo-500'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 hover:border-indigo-300 dark:hover:border-indigo-700'"
            @click="setRole('board')"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="font-bold text-sm text-stone-900 dark:text-stone-100">理事會（Board of Governors）</span>
              <UBadge color="primary" variant="subtle" size="xs">7 位理事</UBadge>
            </div>
            <p class="mt-1 text-xs text-stone-600 dark:text-stone-400">
              總統提名、參議院同意，任期 14 年；其中主席（Chair）每 4 年任命一次，主持會議並定期向國會作證。
            </p>
          </button>

          <button
            type="button"
            class="w-full text-left rounded-xl border p-3.5 transition-all cursor-pointer"
            :class="selectedRole === 'regional'
              ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/35 ring-1 ring-amber-500'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 hover:border-amber-300 dark:hover:border-amber-700'"
            @click="setRole('regional')"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="font-bold text-sm text-stone-900 dark:text-stone-100">12 家地區準備銀行</span>
              <UBadge color="secondary" variant="subtle" size="xs">監理與清算</UBadge>
            </div>
            <p class="mt-1 text-xs text-stone-600 dark:text-stone-400">
              負責監督當地銀行健全度、清算支票，並在銀行急缺現金時扮演<strong>「最後貸款者（Lender of Last Resort）」</strong>，穩定整體金融體系。
            </p>
          </button>

          <button
            type="button"
            class="w-full text-left rounded-xl border p-3.5 transition-all cursor-pointer"
            :class="selectedRole === 'fomc'
              ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/35 ring-1 ring-emerald-500'
              : 'border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 hover:border-emerald-300 dark:hover:border-emerald-700'"
            @click="setRole('fomc')"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="font-bold text-sm text-stone-900 dark:text-stone-100">聯邦公開市場委員會（FOMC）</span>
              <UBadge color="success" variant="subtle" size="xs">每 6 週開會</UBadge>
            </div>
            <p class="mt-1 text-xs text-stone-600 dark:text-stone-400">
              由 7 位理事＋5 位輪值地區銀行總裁組成（12 位總裁皆列席，紐約聯準總裁因主責債券交易室而常任投票）。負責決定<strong>貨幣政策（Monetary Policy）</strong>。
            </p>
          </button>
        </div>
      </div>

      <!-- Right: Helicopter vs Vacuum Open-Market Operation SVG -->
      <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
          <div class="text-sm font-bold text-stone-900 dark:text-stone-100">公開市場操作（Open-Market Operations）</div>
          <div class="flex flex-wrap gap-2">
            <UButton
              size="xs"
              icon="i-lucide-trending-up"
              :color="mode === 'purchase' ? 'success' : 'neutral'"
              :variant="mode === 'purchase' ? 'solid' : 'soft'"
              @click="setMode('purchase')"
            >
              買進公債（擴張）
            </UButton>
            <UButton
              size="xs"
              icon="i-lucide-trending-down"
              :color="mode === 'sale' ? 'error' : 'neutral'"
              :variant="mode === 'sale' ? 'solid' : 'soft'"
              @click="setMode('sale')"
            >
              賣出公債（緊縮）
            </UButton>
          </div>
        </div>

        <svg
          viewBox="0 0 440 200"
          class="w-full h-auto max-w-full select-none"
          role="img"
          aria-label="公開市場操作資金與公債流向圖"
        >
          <!-- Central Bank box -->
          <rect x="20" y="48" width="126" height="104" rx="12" fill="var(--econ-svg-area-indigo)" stroke="#4f46e5" stroke-width="2" />
          <text x="83" y="88" text-anchor="middle" fill="var(--econ-svg-indigo-text)" font-size="13" font-weight="700">中央銀行</text>
          <text x="83" y="108" text-anchor="middle" fill="var(--econ-svg-indigo-text)" font-size="11">紐約交易室</text>
          <text x="83" y="128" text-anchor="middle" fill="#6366f1" font-size="10">
            {{ mode === 'purchase' ? '🚁 直升機灑錢比喻' : '🧹 巨型吸塵器比喻' }}
          </text>

          <!-- Public / Bond Market box -->
          <rect x="294" y="48" width="126" height="104" rx="12" fill="var(--econ-svg-area-amber)" stroke="#ca8a04" stroke-width="2" />
          <text x="357" y="88" text-anchor="middle" fill="var(--econ-svg-amber-text)" font-size="13" font-weight="700">公眾／債券市場</text>
          <text x="357" y="108" text-anchor="middle" fill="var(--econ-svg-amber-text)" font-size="11">家庭・企業・銀行</text>
          <text x="357" y="128" text-anchor="middle" fill="var(--econ-svg-amber-text)" font-size="10">
            {{ mode === 'purchase' ? '手中貨幣增加' : '手中貨幣減少' }}
          </text>

          <!-- Top flow: Cash -->
          <line
            x1="154"
            y1="78"
            x2="286"
            y2="78"
            :stroke="mode === 'purchase' ? '#059669' : '#e11d48'"
            stroke-width="3"
          />
          <polygon
            v-if="mode === 'purchase'"
            points="288,78 276,72 276,84"
            fill="#059669"
          />
          <polygon
            v-else
            points="152,78 164,72 164,84"
            fill="#e11d48"
          />
          <text
            x="220"
            y="67"
            text-anchor="middle"
            :fill="mode === 'purchase' ? '#065f46' : '#9f1239'"
            font-size="12"
            font-weight="700"
          >
            {{ mode === 'purchase' ? '創造並流出美元 💵' : '收回美元離開流通 💵' }}
          </text>

          <!-- Bottom flow: Bonds -->
          <line
            x1="154"
            y1="126"
            x2="286"
            y2="126"
            stroke="var(--econ-svg-muted)"
            stroke-width="2.5"
            stroke-dasharray="6 4"
          />
          <polygon
            v-if="mode === 'purchase'"
            points="152,126 164,120 164,132"
            fill="var(--econ-svg-muted)"
          />
          <polygon
            v-else
            points="288,126 276,120 276,132"
            fill="var(--econ-svg-muted)"
          />
          <text x="220" y="146" text-anchor="middle" fill="var(--econ-svg-text)" font-size="11" font-weight="600">
            {{ mode === 'purchase' ? '政府公債流入央行 📄' : '政府公債賣給公眾 📄' }}
          </text>

          <!-- Result banner -->
          <rect
            x="70"
            y="166"
            width="300"
            height="24"
            rx="12"
            :fill="mode === 'purchase' ? '#d1fae5' : '#ffe4e6'"
          />
          <text
            x="220"
            y="182"
            text-anchor="middle"
            :fill="mode === 'purchase' ? '#065f46' : '#9f1239'"
            font-size="11"
            font-weight="700"
          >
            {{ mode === 'purchase' ? '結果：貨幣供給（Money Supply）擴張 ↑' : '結果：貨幣供給（Money Supply）緊縮 ↓' }}
          </text>
        </svg>

        <p class="mt-2 text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
          {{ mode === 'purchase'
            ? '央行像「從直升機灑下鈔票」一樣，創造新美元向市場買進公債。拿到錢的民眾可能留作現金，或存入銀行引發連鎖放貸。'
            : '央行像「用巨型吸塵器吸走鈔票」一樣，把公債賣給公眾並收回美元，直接壓縮流通貨幣與銀行體系可用準備金。'
          }}
        </p>
      </div>
    </div>
  </section>
</template>
