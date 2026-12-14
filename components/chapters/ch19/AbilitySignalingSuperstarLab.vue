<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  SUPERSTAR_OCCUPATIONS,
  computeEducationPolicySimulation,
  computeSuperstarRevenue
} from '~/utils/ch19Economy'

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const collegeSharePct = ref(50)
const dilemmaChoice = ref<'secret-school' | 'free-diploma' | null>(null)
const selectedOccId = ref(SUPERSTAR_OCCUPATIONS[0]!.id)

const policySim = computed(() => computeEducationPolicySimulation(collegeSharePct.value))
const activeOcc = computed(
  () => SUPERSTAR_OCCUPATIONS.find((o) => o.id === selectedOccId.value) ?? SUPERSTAR_OCCUPATIONS[0]!
)
const activeOccRevenue = computed(() => computeSuperstarRevenue(activeOcc.value))

const onInteract = () => {
  emit('complete')
}

const chooseDilemma = (choice: 'secret-school' | 'free-diploma') => {
  dilemmaChoice.value = choice
  emit('complete')
}

const selectOcc = (id: string) => {
  selectedOccId.value = id
  emit('complete')
}

const resetDefaults = () => {
  collegeSharePct.value = 50
  dilemmaChoice.value = null
  selectedOccId.value = SUPERSTAR_OCCUPATIONS[0]!.id
}

const formatCompactUsd = (val: number) => {
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(1)}M`
  if (val >= 1_000) return `$${Math.round(val / 1_000)}K`
  return `$${val}`
}
</script>

<template>
  <section
    id="sec-ability-signaling"
    class="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-sm p-4 sm:p-6 space-y-6"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <UBadge color="primary" variant="subtle" size="sm">深度剖析 · 學歷、天賦與市場規模</UBadge>
          <UBadge color="warning" variant="soft" size="sm">雙理論模擬 + 巨星檢測器</UBadge>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
          天賦機運、學歷訊號之辯（Signaling）與超級巨星現象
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

    <!-- Background story -->
    <div class="rounded-xl border-l-4 border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300 space-y-2">
      <div class="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
        背景故事 · 兩個讓人抓破頭的職場謎題
      </div>
      <p>
        勞動經濟學家發現，即使把學歷、年資、年齡和工作條件全部放進統計模型，也只能解釋不到一半的薪資差異——剩下的關鍵來自難以衡量的<strong>天生能力（Ability）</strong>、<strong>努力程度（Effort）</strong>與<strong>機運（Chance）</strong>（例如苦學真空管電視維修，畢業後卻遇上固態電子發明）。
      </p>
      <p>
        更有趣的是兩個耐人尋味的問題：(1) 大學文憑到底是真的讓你變強，還是只是一張「證明你本來就很聰明」的訊號？(2) 為什麼頂尖電影明星與網球選手年賺數千萬美元，但全國手藝最好的木匠或牙醫卻當不成「超級巨星」？
      </p>
    </div>

    <!-- Part 1: Human Capital vs Signaling Policy Simulator -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
          實驗一：全民廣設大學政策模擬——人力資本論 vs. 訊號理論（Signaling Theory）
        </h3>
        <UBadge color="primary" variant="solid" size="sm">
          大學畢業比例：{{ collegeSharePct }}%
        </UBadge>
      </div>

      <p class="text-xs text-slate-600 dark:text-stone-400">
        假設社會上原本只有 50% 高能力者去念大學（因為對他們來說念完比較輕鬆）。現在政府推動政策，把大學畢業率從 50% 一路推升到 100%，讓原本沒念大學的勞工也取得學位。拖曳滑桿，看看兩種理論預測的「全體平均年薪」有何天壤之別！
      </p>

      <div class="space-y-1">
        <USlider
          v-model="collegeSharePct"
          :min="50"
          :max="100"
          :step="5"
          color="primary"
          @update:model-value="onInteract"
        />
        <div class="flex justify-between text-xs text-slate-500 dark:text-stone-400">
          <span>50%（僅高能力者念大學）</span>
          <span>75%（擴張升學）</span>
          <span>100%（人人有大學學位）</span>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- Human Capital View -->
        <div class="min-w-0 rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-white dark:bg-stone-900 p-4 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm font-bold text-indigo-800 dark:text-indigo-300">觀點 A：人力資本理論</span>
            <UBadge color="success" variant="subtle" size="sm">
              平均薪資 {{ policySim.humanCapital.wageGainVsBaseline >= 0 ? '+' : '' }}${{ policySim.humanCapital.wageGainVsBaseline }}K
            </UBadge>
          </div>
          <p class="text-xs text-slate-600 dark:text-stone-400">
            教育真的能提升每個人的生產力（每人 +$20K）。因此擴大升學能拉高整個社會的平均生產力與平均薪資。
          </p>
          <div class="grid grid-cols-2 gap-2 pt-1">
            <div class="rounded-lg bg-indigo-50/70 dark:bg-indigo-950/40 p-2.5">
              <div class="text-xs text-slate-500 dark:text-stone-400">全體平均年薪</div>
              <div class="text-lg font-bold text-indigo-800 dark:text-indigo-300">${{ policySim.humanCapital.economyAvgWage }}K</div>
            </div>
            <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 p-2.5">
              <div class="text-xs text-slate-500 dark:text-stone-400">大學畢業生均薪</div>
              <div class="text-lg font-bold text-slate-800 dark:text-stone-200">${{ policySim.humanCapital.collegeAvgWage }}K</div>
            </div>
          </div>
        </div>

        <!-- Signaling View -->
        <div class="min-w-0 rounded-xl border border-amber-200 dark:border-amber-800/70 bg-white dark:bg-stone-900 p-4 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm font-bold text-amber-800 dark:text-amber-300">觀點 B：訊號理論（Signaling）</span>
            <UBadge color="warning" variant="subtle" size="sm">
              平均薪資 +${{ policySim.signaling.wageGainVsBaseline }}K（不變）
            </UBadge>
          </div>
          <p class="text-xs text-slate-600 dark:text-stone-400">
            教育不增加生產力，只用來幫雇主「篩選」天生能力。人人都有文憑時，總產出沒變，文憑的篩選效果反而被稀釋！
          </p>
          <div class="grid grid-cols-2 gap-2 pt-1">
            <div class="rounded-lg bg-amber-50/70 dark:bg-amber-950/35 p-2.5">
              <div class="text-xs text-slate-500 dark:text-stone-400">全體平均年薪</div>
              <div class="text-lg font-bold text-amber-800 dark:text-amber-300">${{ policySim.signaling.economyAvgWage }}K</div>
            </div>
            <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 p-2.5">
              <div class="text-xs text-slate-500 dark:text-stone-400">大學畢業生均薪</div>
              <div class="text-lg font-bold text-rose-700 dark:text-rose-300">${{ policySim.signaling.collegeAvgWage }}K</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Thought experiment -->
      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 space-y-2.5">
        <div class="text-xs font-bold text-slate-800 dark:text-stone-200">
          直覺小測驗：如果有人給你二選一，哪一個更能提高你未來的薪水？
        </div>
        <div class="flex flex-wrap gap-2">
          <UButton
            size="xs"
            :color="dilemmaChoice === 'secret-school' ? 'primary' : 'neutral'"
            :variant="dilemmaChoice === 'secret-school' ? 'solid' : 'soft'"
            @click="chooseDilemma('secret-school')"
          >
            選項 1：在世界頂尖名校紮實讀 4 年，但必須保密、不能拿文憑
          </UButton>
          <UButton
            size="xs"
            :color="dilemmaChoice === 'free-diploma' ? 'warning' : 'neutral'"
            :variant="dilemmaChoice === 'free-diploma' ? 'solid' : 'soft'"
            @click="chooseDilemma('free-diploma')"
          >
            選項 2：一堂課都不用上，直接領一張世界頂尖名校正式畢業證書
          </UButton>
        </div>
        <p v-if="dilemmaChoice === 'secret-school'" class="text-xs text-indigo-800 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/40 rounded-lg p-2.5">
          你偏向<strong>人力資本理論</strong>！你相信學到的真本事與技能才是提高未來薪資的關鍵，即使沒有文憑也能靠實力勝出。
        </p>
        <p v-else-if="dilemmaChoice === 'free-diploma'" class="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/35 rounded-lg p-2.5">
          你偏向<strong>訊號理論</strong>！你認為對雇主來說，名校畢業證書本身作為「能力訊號」的敲門磚價值，甚至勝過課堂知識本身。現實世界通常是兩者的混合！
        </p>
      </div>
    </div>

    <!-- Part 2: Superstar Phenomenon Classifier -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/60 p-4 space-y-4">
      <div>
        <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
          實驗二：超級巨星體質檢測器（Superstar Phenomenon）
        </h3>
        <p class="text-xs text-slate-600 dark:text-stone-400 mt-1">
          超級巨星只會誕生在同時滿足<strong>兩大條件</strong>的市場：(1) 所有顧客都想消費「最強那位」的作品；(2) 具備低成本大量複製／傳播的技術，讓最強者能同時服務整個市場。點選下方職業進行檢測：
        </p>
      </div>

      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="occ in SUPERSTAR_OCCUPATIONS"
          :key="occ.id"
          size="xs"
          :color="selectedOccId === occ.id ? (occ.isSuperstarMarket ? 'primary' : 'warning') : 'neutral'"
          :variant="selectedOccId === occ.id ? 'solid' : 'soft'"
          @click="selectOcc(occ.id)"
        >
          {{ occ.name }}
        </UButton>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div class="lg:col-span-7 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div class="text-xs text-slate-500 dark:text-stone-400">{{ activeOcc.category }}</div>
              <div class="text-base font-bold text-slate-900 dark:text-stone-100">{{ activeOcc.name }}</div>
            </div>
            <UBadge
              :color="activeOcc.isSuperstarMarket ? 'success' : 'warning'"
              variant="solid"
              size="sm"
            >
              {{ activeOcc.isSuperstarMarket ? '會產生超級巨星' : '不會產生超級巨星' }}
            </UBadge>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div class="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35 p-2.5 flex items-center gap-2">
              <UIcon name="i-lucide-check-circle-2" class="text-emerald-600 dark:text-emerald-400 shrink-0 size-4" />
              <span>條件 1：人人都偏好最強生產者</span>
            </div>
            <div
              class="rounded-lg border p-2.5 flex items-center gap-2"
              :class="activeOcc.scalableTech ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35' : 'border-rose-200 dark:border-rose-800/70 bg-rose-50/60 dark:bg-rose-950/35'"
            >
              <UIcon
                :name="activeOcc.scalableTech ? 'i-lucide-check-circle-2' : 'i-lucide-x-circle'"
                :class="activeOcc.scalableTech ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'"
                class="shrink-0 size-4"
              />
              <span>條件 2：{{ activeOcc.scalableTech ? '可低成本同時服務百萬人' : '受限一對一工時，無法複製' }}</span>
            </div>
          </div>

          <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">
            {{ activeOcc.explanation }}
          </p>
        </div>

        <div class="lg:col-span-5 min-w-0 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 space-y-3">
          <div class="text-xs font-semibold text-slate-500 dark:text-stone-400">頂尖從業者年服務規模試算</div>
          <div class="grid grid-cols-2 gap-2">
            <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 p-2.5">
              <div class="text-xs text-slate-500 dark:text-stone-400">年服務顧客上限</div>
              <div class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
                {{ activeOcc.maxCustomersPerYear.toLocaleString('en-US') }} 人
              </div>
            </div>
            <div class="rounded-lg bg-stone-50 dark:bg-stone-800/60 p-2.5">
              <div class="text-xs text-slate-500 dark:text-stone-400">單次／每人收費</div>
              <div class="text-sm sm:text-base font-bold text-slate-900 dark:text-stone-100">
                ${{ activeOcc.feePerCustomer.toLocaleString('en-US') }}
              </div>
            </div>
          </div>
          <div class="rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/70 p-3 flex items-center justify-between">
            <span class="text-xs font-semibold text-indigo-900 dark:text-indigo-200">推估年總收入規模</span>
            <span class="text-lg font-extrabold text-indigo-700 dark:text-indigo-300">{{ formatCompactUsd(activeOccRevenue) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Part 3: Beauty Premium 3 Interpretations -->
    <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-4 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-sm font-bold text-slate-900 dark:text-stone-100">
          延伸案例：外貌溢酬（Beauty Premium）——長相真的會影響薪水嗎？
        </h3>
        <UBadge color="neutral" variant="soft" size="sm">實證研究：男女皆存在</UBadge>
      </div>
      <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300">
        經濟學家控制了學歷、經驗等標準條件後發現：外貌評分高於平均者，薪資比普通外貌者高出約 <strong>5%</strong>；而普通外貌者又比低於平均者高出 <strong>5% 至 10%</strong>。經濟學提出三種解讀：
      </p>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 space-y-1">
          <div class="font-bold text-indigo-700 dark:text-indigo-300">1. 天生生產力的一種</div>
          <p class="text-slate-600 dark:text-stone-400">在演藝、業務銷售、餐飲服務等面對顧客的職位，亮眼外型能直接吸引顧客、替公司創造更高營收。</p>
        </div>
        <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 space-y-1">
          <div class="font-bold text-amber-700 dark:text-amber-300">2. 其他能力的間接指標</div>
          <p class="text-slate-600 dark:text-stone-400">外貌印象包含穿搭、儀態與自我管理；懂得在面試展現良好形象的人，往往也擅長處理其他工作任務。</p>
        </div>
        <div class="rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3 space-y-1">
          <div class="font-bold text-rose-700 dark:text-rose-300">3. 一種市場歧視</div>
          <p class="text-slate-600 dark:text-stone-400">若職位與外貌無關，卻仍給予不同待遇，就反映出雇主或顧客的偏見（我們將在後續單元深入探討歧視）。</p>
        </div>
      </div>
    </div>
  </section>
</template>
