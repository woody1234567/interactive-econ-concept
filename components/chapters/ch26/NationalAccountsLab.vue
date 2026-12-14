<script setup lang="ts">
import { computed, ref } from 'vue'
import { computeClosedEconomyAccounts } from '~/utils/ch26Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const Y = ref(10000)
const C = ref(6000)
const T = ref(1500)
const G = ref(1700)

const accounts = computed(() => computeClosedEconomyAccounts(Y.value, C.value, T.value, G.value))

function applyPreset(name: 'balanced' | 'deficit' | 'surplus' | 'funlandia') {
  if (name === 'balanced') {
    Y.value = 10000
    C.value = 6500
    T.value = 1800
    G.value = 1800
  } else if (name === 'deficit') {
    Y.value = 10000
    C.value = 6200
    T.value = 1500
    G.value = 2300
  } else if (name === 'surplus') {
    Y.value = 10000
    C.value = 6200
    T.value = 2200
    G.value = 1600
  } else {
    Y.value = 10000
    C.value = 6000
    T.value = 1500
    G.value = 1700
  }
  emit('complete')
}

// SVG bar chart geometry for S = S_priv + S_pub = I
const chartBars = computed(() => {
  const maxAbs = Math.max(
    Math.abs(accounts.value.privateSaving),
    Math.abs(accounts.value.publicSaving),
    Math.abs(accounts.value.nationalSaving),
    3000
  )
  const scale = 110 / maxAbs
  const zeroY = 145

  const barRect = (val: number) => {
    const h = Math.abs(val) * scale
    return val >= 0 ? { y: zeroY - h, h } : { y: zeroY, h }
  }

  return {
    zeroY,
    priv: barRect(accounts.value.privateSaving),
    pub: barRect(accounts.value.publicSaving),
    nat: barRect(accounts.value.nationalSaving),
    inv: barRect(accounts.value.investment)
  }
})

// Classification mini-game: Saving vs Investment
interface ClassificationCard {
  id: string
  scenario: string
  answer: 'saving' | 'investment'
  explanation: string
}

const classificationCards: ClassificationCard[] = [
  {
    id: 'c1',
    scenario: '小華領到薪水後，把多餘的 $200 拿去買大型電信公司的股票。',
    answer: 'saving',
    explanation: '屬於「儲蓄（Saving）」！在總體經濟學中，個人買進股票或債券並未創造新的實體資本財，而是把未消費的所得供給金融體系。'
  },
  {
    id: 'c2',
    scenario: '你的家庭向銀行申請房貸，買下一棟剛蓋好的全新住宅。',
    answer: 'investment',
    explanation: '屬於「投資（Investment）」！購買全新住宅是家庭支出中唯一被計入總體經濟「投資」的項目，因為它增加了新的房屋資本存量。'
  },
  {
    id: 'c3',
    scenario: '室友打工賺了 $100，決定存入銀行活期儲蓄帳戶。',
    answer: 'saving',
    explanation: '屬於「儲蓄（Saving）」！所得大於消費的差額存入銀行，成為銀行可貸放的資金來源。'
  },
  {
    id: 'c4',
    scenario: '捲毛企業發行新股票籌資，用募得的資金興建一座全新工廠。',
    answer: 'investment',
    explanation: '屬於「投資（Investment）」！買股票的散戶是在儲蓄，但企業把資金用來建造新廠房與添購設備，才是總體經濟的投資。'
  },
  {
    id: 'c5',
    scenario: '你向銀行貸款 $1,000 買了一輛汽車，專門用來經營披薩外送生意。',
    answer: 'investment',
    explanation: '屬於「投資（Investment）」！購置用於商業生產服務的新設備（營業用外送車）屬於新增實體資本。'
  }
]

const userChoices = ref<Record<string, 'saving' | 'investment'>>({})

function pickCategory(id: string, choice: 'saving' | 'investment') {
  userChoices.value[id] = choice
  emit('complete')
}

const correctCount = computed(() =>
  classificationCards.filter((c) => userChoices.value[c.id] === c.answer).length
)

function resetAll() {
  applyPreset('funlandia')
  userChoices.value = {}
}
</script>

<template>
  <section
    id="sec-accounts"
    class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          會計恆等式 · 國民所得帳（National Income Accounts）
        </div>
        <h2 class="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          國民儲蓄與投資恆等式（S = I）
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

    <div class="mt-3 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 mb-1">
        背景故事 · 幫整個國家記帳的會計師
      </div>
      為了看清金融市場如何運作，經濟學家先假設一個不與外國進出口或借貸的<strong>封閉經濟體（Closed Economy）</strong>，此時淨出口為零，國內生產毛額（GDP，記為 <em>Y</em>）全部流向消費（<em>C</em>）、投資（<em>I</em>）與政府購買（<em>G</em>），也就是 <code>Y = C + I + G</code>。把 <em>C</em> 與 <em>G</em> 移到等號左邊，會發現整個經濟體未消費掉的剩餘所得 <code>S = Y - C - G</code> 必然等於全社會的投資 <code>I</code>！
    </div>

    <!-- Formula bar -->
    <div class="mt-4 rounded-xl bg-slate-900 text-white p-4 text-center space-y-1">
      <div class="text-[11px] uppercase tracking-wider text-amber-300 font-bold">
        封閉經濟體核心恆等式
      </div>
      <div class="font-mono text-sm sm:text-base font-bold">
        S = (Y - T - C) + (T - G) = I
      </div>
      <div class="text-xs text-indigo-200">
        國民儲蓄（National Saving）＝ 民間儲蓄（Private Saving）＋ 公共儲蓄（Public Saving）＝ 投資（Investment）
      </div>
    </div>

    <!-- Preset buttons -->
    <div class="mt-4 flex flex-wrap gap-2">
      <UButton size="xs" variant="soft" color="primary" @click="applyPreset('funlandia')">
        奇幻島範例（赤字 -200）
      </UButton>
      <UButton size="xs" variant="soft" color="neutral" @click="applyPreset('balanced')">
        平衡預算（T = G）
      </UButton>
      <UButton size="xs" variant="soft" color="error" @click="applyPreset('deficit')">
        擴大財政赤字（G &gt; T）
      </UButton>
      <UButton size="xs" variant="soft" color="success" @click="applyPreset('surplus')">
        政府預算盈餘（T &gt; G）
      </UButton>
    </div>

    <!-- Interactive Identity Builder -->
    <div class="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
      <div class="lg:col-span-5 space-y-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
        <div>
          <div class="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1">
            <span>GDP 總所得（Y）</span>
            <span class="font-mono text-indigo-700 dark:text-indigo-300">${{ Y.toLocaleString() }}</span>
          </div>
          <USlider v-model="Y" :min="6000" :max="14000" :step="200" color="primary" @update:model-value="emit('complete')" />
        </div>
        <div>
          <div class="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1">
            <span>民間消費（C）</span>
            <span class="font-mono text-indigo-700 dark:text-indigo-300">${{ C.toLocaleString() }}</span>
          </div>
          <USlider v-model="C" :min="3000" :max="9000" :step="100" color="primary" @update:model-value="emit('complete')" />
        </div>
        <div>
          <div class="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1">
            <span>政府淨稅收（T = 稅收 − 移轉支付）</span>
            <span class="font-mono text-emerald-700 dark:text-emerald-300">${{ T.toLocaleString() }}</span>
          </div>
          <USlider v-model="T" :min="500" :max="3500" :step="100" color="success" @update:model-value="emit('complete')" />
        </div>
        <div>
          <div class="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1">
            <span>政府購買支出（G）</span>
            <span class="font-mono text-amber-700 dark:text-amber-300">${{ G.toLocaleString() }}</span>
          </div>
          <USlider v-model="G" :min="500" :max="3500" :step="100" color="secondary" @update:model-value="emit('complete')" />
        </div>
      </div>

      <div class="lg:col-span-7 min-w-0 space-y-3">
        <!-- KPI Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/30 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">民間儲蓄 (Y - T - C)</div>
            <div class="mt-1 font-mono text-lg font-extrabold" :class="accounts.privateSaving >= 0 ? 'text-indigo-700 dark:text-indigo-300' : 'text-rose-600 dark:text-rose-400'">
              ${{ accounts.privateSaving.toLocaleString() }}
            </div>
          </div>
          <div
            class="rounded-xl border p-3"
            :class="
              accounts.budgetStatus === 'surplus'
                ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/30'
                : accounts.budgetStatus === 'deficit'
                  ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50/50 dark:bg-rose-950/30'
                  : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/60'
            "
          >
            <div class="flex items-center justify-between gap-1 text-xs text-slate-500 dark:text-stone-400">
              <span>公共儲蓄 (T - G)</span>
              <UBadge
                size="xs"
                variant="soft"
                :color="
                  accounts.budgetStatus === 'surplus'
                    ? 'success'
                    : accounts.budgetStatus === 'deficit'
                      ? 'error'
                      : 'neutral'
                "
              >
                {{
                  accounts.budgetStatus === 'surplus'
                    ? '預算盈餘'
                    : accounts.budgetStatus === 'deficit'
                      ? '預算赤字'
                      : '平衡預算'
                }}
              </UBadge>
            </div>
            <div
              class="mt-1 font-mono text-lg font-extrabold"
              :class="
                accounts.publicSaving > 0
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : accounts.publicSaving < 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-700 dark:text-stone-300'
              "
            >
              {{ accounts.publicSaving >= 0 ? '' : '-' }}${{ Math.abs(accounts.publicSaving).toLocaleString() }}
            </div>
          </div>
          <div class="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/30 p-3">
            <div class="text-xs text-slate-500 dark:text-stone-400">國民儲蓄 S = 投資 I</div>
            <div class="mt-1 font-mono text-lg font-extrabold text-amber-800 dark:text-amber-300">
              ${{ accounts.nationalSaving.toLocaleString() }}
            </div>
            <div class="text-[11px] text-slate-500 dark:text-stone-400">儲蓄率 {{ accounts.savingRatePct }}%</div>
          </div>
        </div>

        <!-- SVG Accounting Bar Chart -->
        <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-3 sm:p-4">
          <svg viewBox="0 0 420 215" class="w-full h-auto max-w-full select-none" role="img" aria-label="國民儲蓄拆解與投資恆等圖">
            <!-- Zero line -->
            <line x1="25" :y1="chartBars.zeroY" x2="395" :y2="chartBars.zeroY" stroke="var(--econ-svg-muted-slate)" stroke-width="1.5" />
            <text x="20" :y="chartBars.zeroY + 4" text-anchor="end" font-size="11" fill="var(--econ-svg-muted-slate)">0</text>

            <!-- Bar 1: Private Saving -->
            <rect
              x="48"
              :y="chartBars.priv.y"
              width="58"
              :height="Math.max(2, chartBars.priv.h)"
              rx="4"
              fill="#6366f1"
            />
            <text x="77" :y="accounts.privateSaving >= 0 ? chartBars.priv.y - 6 : chartBars.priv.y + chartBars.priv.h + 13" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-indigo-text)">
              {{ accounts.privateSaving.toLocaleString() }}
            </text>
            <text x="77" y="198" text-anchor="middle" font-size="11" fill="var(--econ-svg-text)" font-weight="600">民間儲蓄</text>

            <!-- Plus sign -->
            <text x="124" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="var(--econ-svg-muted-slate)">+</text>

            <!-- Bar 2: Public Saving -->
            <rect
              x="144"
              :y="chartBars.pub.y"
              width="58"
              :height="Math.max(2, chartBars.pub.h)"
              rx="4"
              :fill="accounts.publicSaving >= 0 ? '#10b981' : '#e11d48'"
            />
            <text
              x="173"
              :y="accounts.publicSaving >= 0 ? chartBars.pub.y - 6 : chartBars.pub.y + chartBars.pub.h + 13"
              text-anchor="middle"
              font-size="11"
              font-weight="700"
              :fill="accounts.publicSaving >= 0 ? '#047857' : '#be123c'"
            >
              {{ accounts.publicSaving.toLocaleString() }}
            </text>
            <text x="173" y="198" text-anchor="middle" font-size="11" fill="var(--econ-svg-text)" font-weight="600">公共儲蓄</text>

            <!-- Equals sign -->
            <text x="220" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="var(--econ-svg-muted-slate)">=</text>

            <!-- Bar 3: National Saving -->
            <rect
              x="240"
              :y="chartBars.nat.y"
              width="58"
              :height="Math.max(2, chartBars.nat.h)"
              rx="4"
              fill="#f59e0b"
            />
            <text x="269" :y="accounts.nationalSaving >= 0 ? chartBars.nat.y - 6 : chartBars.nat.y + chartBars.nat.h + 13" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-amber-text)">
              {{ accounts.nationalSaving.toLocaleString() }}
            </text>
            <text x="269" y="198" text-anchor="middle" font-size="11" fill="var(--econ-svg-text)" font-weight="600">國民儲蓄 S</text>

            <!-- Equals sign -->
            <text x="314" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="var(--econ-svg-muted-slate)">=</text>

            <!-- Bar 4: Investment -->
            <rect
              x="330"
              :y="chartBars.inv.y"
              width="58"
              :height="Math.max(2, chartBars.inv.h)"
              rx="4"
              fill="#0ea5e9"
            />
            <text x="359" :y="accounts.investment >= 0 ? chartBars.inv.y - 6 : chartBars.inv.y + chartBars.inv.h + 13" text-anchor="middle" font-size="11" font-weight="700" fill="var(--econ-svg-sky-text)">
              {{ accounts.investment.toLocaleString() }}
            </text>
            <text x="359" y="198" text-anchor="middle" font-size="11" fill="var(--econ-svg-text)" font-weight="600">總投資 I</text>
          </svg>
        </div>
      </div>
    </div>

    <!-- Saving vs Investment Interactive Classifier -->
    <div class="mt-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/60 p-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <div>
          <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
            互動辨析：總體經濟學中的「儲蓄」vs.「投資」
          </h3>
          <p class="text-xs text-slate-600 dark:text-stone-400 mt-0.5">
            日常口語常混用兩者，但總體經濟學嚴格區分：<strong>投資專指購買新實體資本（廠房、設備、新住宅）</strong>。請判斷以下 5 種情境：
          </p>
        </div>
        <UBadge color="primary" variant="soft" size="sm">
          答對 {{ correctCount }} / {{ classificationCards.length }}
        </UBadge>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div
          v-for="card in classificationCards"
          :key="card.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 space-y-2.5"
        >
          <p class="text-xs sm:text-sm font-medium text-slate-800 dark:text-stone-200 leading-relaxed">
            {{ card.scenario }}
          </p>
          <div class="flex flex-wrap gap-2">
            <UButton
              size="xs"
              :color="
                userChoices[card.id] === 'saving'
                  ? card.answer === 'saving'
                    ? 'success'
                    : 'error'
                  : 'neutral'
              "
              :variant="userChoices[card.id] === 'saving' ? 'solid' : 'outline'"
              @click="pickCategory(card.id, 'saving')"
            >
              儲蓄（Saving）
            </UButton>
            <UButton
              size="xs"
              :color="
                userChoices[card.id] === 'investment'
                  ? card.answer === 'investment'
                    ? 'success'
                    : 'error'
                  : 'neutral'
              "
              :variant="userChoices[card.id] === 'investment' ? 'solid' : 'outline'"
              @click="pickCategory(card.id, 'investment')"
            >
              投資（Investment）
            </UButton>
          </div>
          <div
            v-if="userChoices[card.id]"
            class="rounded-lg p-2.5 text-xs leading-relaxed"
            :class="
              userChoices[card.id] === card.answer
                ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800/70'
                : 'bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 border border-rose-200 dark:border-rose-800/70'
            "
          >
            <strong>{{ userChoices[card.id] === card.answer ? '判斷正確！' : '再想一下：' }}</strong>
            {{ card.explanation }}
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
