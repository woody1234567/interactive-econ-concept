<script setup lang="ts">
const emit = defineEmits<{
  (e: 'complete'): void
}>()

interface ExtraBenefit {
  id: string
  titleZh: string
  titleEn: string
  icon: string
  summary: string
  example: string
}

const extraBenefits: ExtraBenefit[] = [
  {
    id: 'variety',
    titleZh: '商品多樣化',
    titleEn: 'Increased Variety of Goods',
    icon: 'i-lucide-sparkles',
    summary: '不同國家生產的商品各具特色，開放貿易讓消費者能享受更多元選擇，而非只買得到國內單一規格的產品。',
    example: '例：德國精釀啤酒與美國精釀啤酒風味截然不同，跨國貿易讓兩國消費者都能同時享用。'
  },
  {
    id: 'scale',
    titleZh: '規模經濟降低成本',
    titleEn: 'Lower Costs through Economies of Scale',
    icon: 'i-lucide-factory',
    summary: '許多產業唯有大量生產才能壓低單位成本（規模經濟）。小國廠商若只靠內需市場無法做大，開放貿易讓它們能面向全球市場。',
    example: '例：小國的精密機械廠透過出口賣向全世界，產量放大後單位成本大幅下降。'
  },
  {
    id: 'competition',
    titleZh: '促進市場競爭',
    titleEn: 'Increased Competition',
    icon: 'i-lucide-swords',
    summary: '長期受保護的國內廠商容易形成獨占或寡占並抬高售價（市場失靈）。引進外國競爭者能迫使國內廠商降價並提升效率。',
    example: '例：開放進口車競爭後，國內車廠無法再隨意漲價，必須改進品質與售後服務。'
  },
  {
    id: 'ideas',
    titleZh: '加速技術與創意流通',
    titleEn: 'Enhanced Flow of Ideas',
    icon: 'i-lucide-lightbulb',
    summary: '先進技術往往蘊含在實體商品裡；透過進口高科技設備，開發中國家能更快吸收全球最新的技術與知識。',
    example: '例：農業國想跟上資訊革命，最有效的方法是直接進口電腦與軟體，而非閉門從零自製。'
  }
]

interface TradeArgument {
  id: string
  titleZh: string
  titleEn: string
  icon: string
  lobbyistClaim: string
  economistRebuttal: string
  verdictBadge: string
  nuance: string
}

const tradeArguments: TradeArgument[] = [
  {
    id: 'jobs',
    titleZh: '就業論點',
    titleEn: 'The Jobs Argument',
    icon: 'i-lucide-briefcase',
    lobbyistClaim: '「開放進口會讓便宜外國貨湧入，國內紡織廠倒閉、大量勞工失業！萬一外國什麼都做得比我們便宜，國內豈不是沒有工作了？」',
    economistRebuttal: '自由貿易在淘汰進口競爭產業工作機會的同時，也會創造出口產業的新工作。當我們向外國買布料，外國拿到錢就會買我們擁有「比較利益」的商品。貿易取決於比較利益而非絕對利益，就算一國生產力全面落後，依然有具比較利益的產業可以雇用勞工。',
    verdictBadge: '短期有轉職陣痛，長期提升生活水準',
    nuance: '勞工從萎縮產業轉移至出口產業確實需要時間與陣痛，但不代表國家整體工作機會會永久消失。'
  },
  {
    id: 'security',
    titleZh: '國家安全論點',
    titleEn: 'The National-Security Argument',
    icon: 'i-lucide-shield-alert',
    lobbyistClaim: '「鋼鐵是製造坦克與軍艦的關鍵物資！如果依賴外國進口鋼鐵，一旦爆發戰爭供應中斷，國家將無力自衛。」',
    economistRebuttal: '經濟學家承認真正的國防安全考量有其道理，但須高度警惕這個論點是否出自「產業遊說團」而非「國防專家」。廠商常誇大自身對國防的重要性以換取保護；事實上，身為消費者的軍方反而能受惠於便宜進口鋼鐵，以更低成本建立戰備庫存。',
    verdictBadge: '少數情境成立，但極易遭產業濫用',
    nuance: '應由國防部客觀評估是否需要戰略儲備或補貼，而非聽信業者一面之詞實施全面關稅。'
  },
  {
    id: 'infant',
    titleZh: '幼稚產業論點',
    titleEn: 'The Infant-Industry Argument',
    icon: 'i-lucide-sprout',
    lobbyistClaim: '「我們的新興產業（或正在轉型的老產業）現在規模還小，需要政府『暫時』課稅保護幾年，等長大成熟後就能跟外國巨頭一較高下！」',
    economistRebuttal: '實務上政府極難精準「挑選贏家（Picking Winners）」，政治運作常讓背景最硬、而非最有潛力的產業拿到保護，且「暫時」關稅往往變得難以取消。原則上，若一項產業長期真的會賺錢，民間投資人本來就願意承擔初期虧損來換取未來利潤，無需強迫消費者買單。',
    verdictBadge: '實務上難以挑選贏家，暫時保護常變永久',
    nuance: '歷史上許多成功的新創企業都是在沒有關稅保護下，自行承擔初期虧損並成長茁壯。'
  },
  {
    id: 'unfair',
    titleZh: '不公平競爭論點',
    titleEn: 'The Unfair-Competition Argument',
    icon: 'i-lucide-scale',
    lobbyistClaim: '「鄰國政府給他們國內的紡織廠鉅額補貼和減稅，才賣得這麼便宜！遊戲規則不公平，我們必須課反補貼關稅！」',
    economistRebuttal: '如果鄰國政府拿自家納稅人的錢補貼紡織品、再低價賣給我們，吃虧的是鄰國納稅人！對我國而言，消費者買到超便宜商品的收益（B + D）依然大於國內廠商的損失（B）。與其抗議不公平，我們或許應該寄張感謝卡給鄰國納稅人！',
    verdictBadge: '外國補貼等同送禮給本國消費者',
    nuance: '不論進口品便宜是因為技術進步還是外國政府補貼，對進口國整體福利而言都是淨利得。'
  },
  {
    id: 'bargaining',
    titleZh: '談判籌碼論點',
    titleEn: 'The Protection-as-a-Bargaining-Chip Argument',
    icon: 'i-lucide-handshake',
    lobbyistClaim: '「我也支持自由貿易，但我們應該先威脅對鄰國紡織品課關稅，逼他們取消對我們小麥的關稅！」',
    economistRebuttal: '這種威脅策略風險極高：萬一對手不買帳，你將陷入兩難——若真的執行關稅，會傷害本國消費者與整體福利；若臨時退縮，則會喪失國際談判信譽。屆時政府只會後悔當初不該發出威脅。',
    verdictBadge: '威脅失效將陷入自傷或失信兩難',
    nuance: '與其單邊威脅報復，不如透過多邊貿易協定與國際組織機制協商互降關稅。'
  }
]

const selectedArgId = ref<string>('jobs')
const revealedRebuttals = ref<Record<string, boolean>>({ jobs: true })

const selectedArg = computed(
  () => tradeArguments.find(a => a.id === selectedArgId.value) ?? tradeArguments[0]
)

function selectArgument(id: string) {
  selectedArgId.value = id
  emit('complete')
}

function toggleRebuttal(id: string) {
  revealedRebuttals.value[id] = !revealedRebuttals.value[id]
  emit('complete')
}
</script>

<template>
  <section id="sec-trade-arguments" class="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-6 shadow-sm">
    <div>
      <div class="flex flex-wrap items-center gap-2 mb-1">
        <UBadge color="secondary" variant="subtle" size="sm">深度思辨 · 自由貿易攻防戰</UBadge>
        <UBadge color="neutral" variant="soft" size="sm">四大額外紅利 × 五大保護論點</UBadge>
      </div>
      <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-stone-100">
        限制貿易的五大論點攻防與四大額外紅利
      </h2>
    </div>

    <div class="mt-3 rounded-xl border-l-4 border-amber-400 bg-amber-50/60 dark:bg-amber-950/35 p-4 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-stone-300">
      <div class="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
        背景故事 · 國會公聽會上的激烈交鋒
      </div>
      孤島國總統看完經濟顧問團的報告後，開始傾向開放紡織品貿易，但決定先召開公聽會聽取國內紡織業者的意見。果不其然，產業遊說團一口氣端出五個看似極具說服力的「限制貿易理由」。與此同時，經濟顧問團除了逐一拆解這五大論點，還補充了標準供需圖中沒畫出來的四項自由貿易紅利。
    </div>

    <!-- Part A: 4 Additional Benefits -->
    <div class="mt-5">
      <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200 mb-3 flex items-center gap-2">
        <UIcon name="i-lucide-plus-circle" class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
        標準剩餘模型之外：自由貿易的四大額外紅利
      </h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          v-for="item in extraBenefits"
          :key="item.id"
          class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/50 p-3.5 hover:border-emerald-300 dark:hover:border-emerald-700 transition-colors"
        >
          <div class="flex items-center gap-2 mb-1.5">
            <div class="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <UIcon :name="item.icon" class="w-4 h-4" />
            </div>
            <div>
              <div class="text-sm font-bold text-slate-900 dark:text-stone-100">{{ item.titleZh }}</div>
              <div class="text-xs text-slate-500 dark:text-stone-400">{{ item.titleEn }}</div>
            </div>
          </div>
          <p class="text-xs sm:text-sm text-slate-700 dark:text-stone-300 leading-relaxed">{{ item.summary }}</p>
          <p class="mt-1.5 text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/35 rounded-lg px-2.5 py-1.5">
            {{ item.example }}
          </p>
        </div>
      </div>
    </div>

    <!-- Part B: 5 Arguments Public Hearing Simulator -->
    <div class="mt-6">
      <h3 class="text-sm sm:text-base font-bold text-slate-800 dark:text-stone-200 mb-2 flex items-center gap-2">
        <UIcon name="i-lucide-gavel" class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        公聽會五大論點攻防模擬器
      </h3>
      <p class="text-xs sm:text-sm text-slate-600 dark:text-stone-400 mb-3">
        點選下方任一項保護主義論點，先閱讀產業遊說團的主張，思考看看漏洞在哪裡，再點擊展開經濟學家的反駁！
      </p>

      <div class="flex flex-wrap gap-2 mb-4">
        <UButton
          v-for="arg in tradeArguments"
          :key="arg.id"
          size="xs"
          :icon="arg.icon"
          :color="selectedArgId === arg.id ? 'primary' : 'neutral'"
          :variant="selectedArgId === arg.id ? 'solid' : 'soft'"
          @click="selectArgument(arg.id)"
        >
          {{ arg.titleZh }}
        </UButton>
      </div>

      <div class="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-800/40 p-4 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <div class="text-base font-bold text-slate-900 dark:text-stone-100">
              {{ selectedArg.titleZh }}（{{ selectedArg.titleEn }}）
            </div>
          </div>
          <UBadge color="warning" variant="soft" size="xs" class="self-start sm:self-auto">
            {{ selectedArg.verdictBadge }}
          </UBadge>
        </div>

        <!-- Lobbyist Claim -->
        <div class="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/60 dark:bg-rose-950/35 p-3.5">
          <div class="text-xs font-bold text-rose-800 dark:text-rose-300 mb-1 flex items-center gap-1.5">
            <UIcon name="i-lucide-megaphone" class="w-3.5 h-3.5" />
            產業遊說團主張（反對開放貿易）
          </div>
          <p class="text-xs sm:text-sm text-slate-800 dark:text-stone-200 leading-relaxed">
            {{ selectedArg.lobbyistClaim }}
          </p>
        </div>

        <!-- Reveal Toggle -->
        <div class="flex flex-wrap items-center justify-between gap-2">
          <UButton
            size="sm"
            color="primary"
            :variant="revealedRebuttals[selectedArg.id] ? 'soft' : 'solid'"
            :icon="revealedRebuttals[selectedArg.id] ? 'i-lucide-eye-off' : 'i-lucide-sparkles'"
            @click="toggleRebuttal(selectedArg.id)"
          >
            {{ revealedRebuttals[selectedArg.id] ? '收起經濟學家回應' : '查看經濟學家如何反駁' }}
          </UButton>
          <span class="text-xs text-slate-500 dark:text-stone-400">
            已探索 {{ Object.values(revealedRebuttals).filter(Boolean).length }} / {{ tradeArguments.length }} 項論點
          </span>
        </div>

        <!-- Economist Rebuttal -->
        <div
          v-if="revealedRebuttals[selectedArg.id]"
          class="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/35 p-3.5 space-y-2"
        >
          <div class="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
            <UIcon name="i-lucide-graduation-cap" class="w-4 h-4" />
            經濟顧問團反駁與核心拆解
          </div>
          <p class="text-xs sm:text-sm text-slate-800 dark:text-stone-200 leading-relaxed">
            {{ selectedArg.economistRebuttal }}
          </p>
          <div class="text-xs text-emerald-900 dark:text-emerald-200 bg-white/80 dark:bg-stone-900/80 rounded-lg px-3 py-2 border border-emerald-100 dark:border-emerald-900/60">
            <strong>現實評估重點：</strong>{{ selectedArg.nuance }}
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
