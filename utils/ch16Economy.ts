// Chapter 16: Monopolistic Competition — Pure TypeScript Economic Models

export type MarketStructureType =
  | 'monopoly'
  | 'oligopoly'
  | 'monopolistic-competition'
  | 'perfect-competition'

export interface ConcentrationIndustry {
  id: string
  nameZh: string
  nameEn: string
  ratio: number
  structure: MarketStructureType
  note: string
}

export const CONCENTRATION_INDUSTRIES: ConcentrationIndustry[] = [
  {
    id: 'cigarettes',
    nameZh: '香菸製造業',
    nameEn: 'Cigarettes',
    ratio: 98,
    structure: 'oligopoly',
    note: '前四大廠商幾乎囊括整個市場，策略互動極為關鍵。'
  },
  {
    id: 'laundry',
    nameZh: '家用洗衣設備',
    nameEn: 'Household Laundry Equipment',
    ratio: 98,
    structure: 'oligopoly',
    note: '高度集中的寡占市場，新進廠商面臨高門檻。'
  },
  {
    id: 'aircraft',
    nameZh: '飛機製造業',
    nameEn: 'Aircraft Manufacturing',
    ratio: 81,
    structure: 'oligopoly',
    note: '研發與資本門檻極高，全球僅少數大型製造商主導。'
  },
  {
    id: 'cereal',
    nameZh: '早餐穀片',
    nameEn: 'Breakfast Cereal',
    ratio: 80,
    structure: 'oligopoly',
    note: '雖然超市架上品牌眾多，但背後主要由四大食品巨頭掌控。'
  },
  {
    id: 'bulbs',
    nameZh: '電燈泡製造業',
    nameEn: 'Electric Lamp Bulbs',
    ratio: 75,
    structure: 'oligopoly',
    note: '四家大廠供應四分之三產量，屬於典型寡占。'
  },
  {
    id: 'typical-mc',
    nameZh: '一般多數產業（如餐飲、出版、服飾）',
    nameEn: 'Typical Industries (< 50%)',
    ratio: 32,
    structure: 'monopolistic-competition',
    note: '多數產業四大廠商集中度低於 50%，呈現眾多賣家與差異化競爭。'
  }
]

export interface MarketClassificationItem {
  id: string
  nameZh: string
  nameEn: string
  answer: MarketStructureType
  firmCountHint: string
  productHint: string
  explanation: string
}

export const MARKET_CLASSIFICATION_ITEMS: MarketClassificationItem[] = [
  {
    id: 'novels',
    nameZh: '小說出版',
    nameEn: 'Novels',
    answer: 'monopolistic-competition',
    firmCountHint: '眾多作者與出版社',
    productHint: '每本故事情節獨一無二',
    explanation: '賣家眾多且可自由進出，但每本書具高度差異化，出版社有一定定價權，是經典的獨占性競爭。'
  },
  {
    id: 'tap-water',
    nameZh: '自來水供應',
    nameEn: 'Tap Water',
    answer: 'monopoly',
    firmCountHint: '單一地區僅一家公用事業',
    productHint: '無相近替代品',
    explanation: '管線建設具自然獨占特性，單一地區通常只有一家供給者，屬於獨占市場。'
  },
  {
    id: 'wheat',
    nameZh: '小麥市場',
    nameEn: 'Wheat',
    answer: 'perfect-competition',
    firmCountHint: '成千上萬名農夫',
    productHint: '標準化同質穀物',
    explanation: '賣家極多且農產品幾乎完全同質，個別農夫只能接受市場價格，屬於完全競爭。'
  },
  {
    id: 'cigarettes',
    nameZh: '香菸市場',
    nameEn: 'Cigarettes',
    answer: 'oligopoly',
    firmCountHint: '前四大市佔達 98%',
    productHint: '少數巨頭互相牽制',
    explanation: '由極少數大型菸草公司主導市場，廠商定價與行銷彼此高度依賴，屬於寡占。'
  },
  {
    id: 'restaurants',
    nameZh: '街頭餐廳與咖啡館',
    nameEn: 'Restaurants & Cafés',
    answer: 'monopolistic-competition',
    firmCountHint: '開關店容易、家數眾多',
    productHint: '菜色、裝潢與地點各具特色',
    explanation: '賣家眾多、進出門檻低，且每家店風味與氛圍都不同，是日常生活中最常見的獨占性競爭。'
  },
  {
    id: 'electricity',
    nameZh: '地方電力服務',
    nameEn: 'Local Electricity Service',
    answer: 'monopoly',
    firmCountHint: '單一配電業者',
    productHint: '民生必需且無替代品',
    explanation: '電網屬於自然獨占設施，多數地區由單一電力公司負責供電，屬於獨占。'
  },
  {
    id: 'bottled-water',
    nameZh: '瓶裝水',
    nameEn: 'Bottled Water',
    answer: 'monopolistic-competition',
    firmCountHint: '眾多品牌競爭',
    productHint: '水源、礦物質與品牌包裝差異化',
    explanation: '市面上有大量品牌且新品牌能進入，業者透過水源故事與包裝塑造差異，屬於獨占性競爭。'
  },
  {
    id: 'tennis-balls',
    nameZh: '網球製造',
    nameEn: 'Tennis Balls',
    answer: 'oligopoly',
    firmCountHint: '全球僅少數幾家主要大廠',
    productHint: '規格高度標準化、少數大廠競爭',
    explanation: '全球網球供給高度集中在少數品牌大廠手中，屬於典型的寡占市場。'
  },
  {
    id: 'lipstick',
    nameZh: '口紅美妝',
    nameEn: 'Lipstick',
    answer: 'monopolistic-competition',
    firmCountHint: '大量美妝與獨立品牌',
    productHint: '色號、質地與品牌形象差異大',
    explanation: '市場上有無數品牌角逐，每個品牌都以獨特配方與形象差異化，屬於獨占性競爭。'
  },
  {
    id: 'copper',
    nameZh: '精煉銅原料',
    nameEn: 'Copper',
    answer: 'perfect-competition',
    firmCountHint: '全球大宗商品交易市場',
    productHint: '純度規格一致的同質金屬',
    explanation: '精煉銅為標準化大宗商品，買家不在意來源廠商，價格由全球市場供需決定，近似完全競爭。'
  }
]

// ============================================================================
// Monopolistic Competition N-Firm Exact Algebraic Model
// Demand: P = A / N - Q  =>  MR = A / N - 2Q
// Cost:   TC = F + Q^2   =>  ATC = F / Q + Q,  MC = 2Q
// Defaults: A = 100, F = 50  =>  Long-run equilibrium N* = 5, Q* = 5, P* = 15
// ============================================================================

export interface FirmModelParams {
  marketDemandScale: number // A (default 100)
  fixedCost: number // F (default 50)
  firmCount: number // N (default 5)
}

export const CH16_DEFAULT_FIRM_PARAMS: FirmModelParams = {
  marketDemandScale: 100,
  fixedCost: 50,
  firmCount: 5
}

export interface FirmEquilibriumMetrics {
  firmCount: number
  demandIntercept: number // A / N
  profitMaxQ: number // Q* = A / (4N)
  price: number // P* = 3A / (4N)
  marginalCost: number // MC(Q*) = A / (2N)
  averageTotalCost: number // ATC(Q*) = F / Q* + Q*
  totalRevenue: number
  totalCost: number
  profit: number // (P* - ATC) * Q*
  markup: number // P* - MC(Q*)
  efficientScaleQ: number // sqrt(F)
  minATC: number // 2 * sqrt(F)
  excessCapacity: number // efficientScaleQ - profitMaxQ
  sociallyEfficientQ: number // Q where P = MC => A / (3N)
  sociallyEfficientPrice: number // P = MC at Q_soc => 2A / (3N)
  regulatedProfitAtMC: number // Profit if forced to set P = MC at Q_soc
  consumerSurplus: number // 0.5 * (intercept - P*) * Q*
  deadweightLoss: number // 0.5 * (P* - MC*) * (Q_soc - Q*)
  longRunFirmCount: number // N* = A / sqrt(8F)
  regime: 'profit' | 'zero-profit' | 'loss'
}

export function ch16Round2(val: number): number {
  return Math.round(val * 100) / 100
}

export function calcDemandPrice(q: number, a: number, n: number): number {
  return Math.max(0, a / n - q)
}

export function calcMarginalRevenue(q: number, a: number, n: number): number {
  return a / n - 2 * q
}

export function calcMarginalCost(q: number): number {
  return 2 * q
}

export function calcATC(q: number, fixedCost: number): number {
  if (q <= 0.01) return fixedCost / 0.01 + 0.01
  return fixedCost / q + q
}

export function solveFirmEquilibrium(
  firmCount: number,
  marketDemandScale = CH16_DEFAULT_FIRM_PARAMS.marketDemandScale,
  fixedCost = CH16_DEFAULT_FIRM_PARAMS.fixedCost
): FirmEquilibriumMetrics {
  const n = Math.max(1, firmCount)
  const a = marketDemandScale
  const f = fixedCost

  const demandIntercept = a / n
  const profitMaxQ = a / (4 * n)
  const price = (3 * a) / (4 * n)
  const marginalCost = 2 * profitMaxQ
  const averageTotalCost = f / profitMaxQ + profitMaxQ
  const totalRevenue = price * profitMaxQ
  const totalCost = f + profitMaxQ * profitMaxQ
  const profit = totalRevenue - totalCost
  const markup = price - marginalCost

  const efficientScaleQ = Math.sqrt(f)
  const minATC = 2 * Math.sqrt(f)
  const excessCapacity = efficientScaleQ - profitMaxQ

  const sociallyEfficientQ = a / (3 * n)
  const sociallyEfficientPrice = (2 * a) / (3 * n)
  const regulatedProfitAtMC =
    sociallyEfficientPrice * sociallyEfficientQ -
    (f + sociallyEfficientQ * sociallyEfficientQ)

  const consumerSurplus = 0.5 * (demandIntercept - price) * profitMaxQ
  const deadweightLoss =
    0.5 * (price - marginalCost) * (sociallyEfficientQ - profitMaxQ)

  const longRunFirmCount = a / Math.sqrt(8 * f)

  let regime: 'profit' | 'zero-profit' | 'loss' = 'zero-profit'
  if (profit > 0.5) {
    regime = 'profit'
  } else if (profit < -0.5) {
    regime = 'loss'
  }

  return {
    firmCount: n,
    demandIntercept,
    profitMaxQ,
    price,
    marginalCost,
    averageTotalCost,
    totalRevenue,
    totalCost,
    profit,
    markup,
    efficientScaleQ,
    minATC,
    excessCapacity,
    sociallyEfficientQ,
    sociallyEfficientPrice,
    regulatedProfitAtMC,
    consumerSurplus,
    deadweightLoss,
    longRunFirmCount,
    regime
  }
}

export interface CurvePoint {
  q: number
  p: number
}

export function sampleATCCurve(
  qMin: number,
  qMax: number,
  fixedCost = CH16_DEFAULT_FIRM_PARAMS.fixedCost,
  steps = 60
): CurvePoint[] {
  const pts: CurvePoint[] = []
  for (let i = 0; i <= steps; i++) {
    const q = qMin + ((qMax - qMin) * i) / steps
    pts.push({ q, p: calcATC(q, fixedCost) })
  }
  return pts
}

// ============================================================================
// Consultant Diagnosis Cases (P, MC, ATC diagnostics)
// ============================================================================

export interface ConsultantCase {
  id: string
  conditionLabel: string
  price: number
  mc: number
  atc: number
  canBeProfitMax: boolean
  isLongRunEq: boolean
  advice: string
  longRunDynamics: string
}

export const CONSULTANT_CASES: ConsultantCase[] = [
  {
    id: 'case-a',
    conditionLabel: 'P < MC 且 P > ATC',
    price: 18,
    mc: 22,
    atc: 14,
    canBeProfitMax: false,
    isLongRunEq: false,
    advice:
      '不可能達到利潤極大！因需求線負斜率必有 MR < P，此時 MR < P < MC，代表最後一單位的邊際成本高於邊際收益，廠商應立刻「減產」以增加利潤。',
    longRunDynamics: '由於目前 P > ATC 仍有經濟利潤，長期會吸引新廠商進入市場。'
  },
  {
    id: 'case-b',
    conditionLabel: 'P > MC 且 P < ATC',
    price: 12,
    mc: 8,
    atc: 16,
    canBeProfitMax: true,
    isLongRunEq: false,
    advice:
      '「可能」正在利潤極大化（或虧損極小化）！只要 MR 恰好等於 MC = 8，且價格高於平均變動成本，短期應維持目前產量。',
    longRunDynamics: '但因 P < ATC 處於虧損狀態，並非長期均衡；長期會有部分廠商退出，留存廠商的需求線將右移直到零利潤。'
  },
  {
    id: 'case-c',
    conditionLabel: 'P = MC 且 P > ATC',
    price: 20,
    mc: 20,
    atc: 15,
    canBeProfitMax: false,
    isLongRunEq: false,
    advice:
      '不可能達到利潤極大！在獨占性競爭中 MR 必然小於 P，若 P = MC 則代表 MR < MC，廠商生產過頭了，應「減少產量」並提高售價。',
    longRunDynamics: '因目前賺取正經濟利潤，長期將吸引新競爭者進入。'
  },
  {
    id: 'case-d',
    conditionLabel: 'P > MC 且 P = ATC',
    price: 15,
    mc: 10,
    atc: 15,
    canBeProfitMax: true,
    isLongRunEq: true,
    advice:
      '完全符合長期均衡特徵！只要 MR = MC，廠商即達到利潤極大化，且價格高於邊際成本（有正加價）。',
    longRunDynamics: '因 P = ATC（經濟利潤為零），新廠商沒有誘因進入，現有廠商也不會退出，市場穩定處於長期均衡。'
  }
]

// ============================================================================
// Entry Externalities Evaluator
// ============================================================================

export interface EntryExternalityResult {
  netSocialEffect: number
  verdict: 'too-few' | 'too-many' | 'balanced'
  headline: string
  detail: string
}

export function evaluateEntryExternality(
  productVarietyWeight: number, // positive externality on consumers (0-100)
  businessStealingWeight: number // negative externality on incumbent firms (0-100)
): EntryExternalityResult {
  const net = productVarietyWeight - businessStealingWeight
  if (net > 8) {
    return {
      netSocialEffect: net,
      verdict: 'too-few',
      headline: '市場產品「過少」（進入不足）',
      detail:
        '產品多樣性外部性大於搶奪商機外部性：新產品帶給消費者的剩餘遠超過既有業者的利潤損失，但新廠商只看自身利潤，導致社會想要的特色商品數量不足。'
    }
  }
  if (net < -8) {
    return {
      netSocialEffect: net,
      verdict: 'too-many',
      headline: '市場廠商「過多」（過度進入）',
      detail:
        '搶奪商機外部性大於產品多樣性外部性：新進業者主要是在瓜分既有店家的客群（彼此重複投入固定成本），卻未帶來太多真正的新選擇。'
    }
  }
  return {
    netSocialEffect: net,
    verdict: 'balanced',
    headline: '兩種外部性大致抵銷',
    detail:
      '消費者獲得的新選擇利益與既有業者流失的利潤相當，市場進入家數恰好接近社會理想水準。'
  }
}

// ============================================================================
// Advertising Intensity & Eyeglasses Natural Experiment
// ============================================================================

export interface AdIntensityCategory {
  id: string
  labelZh: string
  examples: string
  percentMin: number
  percentMax: number
  displayBar: number
  reason: string
}

export const AD_INTENSITY_CATEGORIES: AdIntensityCategory[] = [
  {
    id: 'differentiated-consumer',
    labelZh: '高度差異化消費品',
    examples: '成藥、香水、汽水、刮鬍刀、早餐穀片、寵物食品',
    percentMin: 10,
    percentMax: 20,
    displayBar: 16,
    reason: '產品差異化高且價格遠高於邊際成本，每多搶一位客人都很賺，因此最積極砸錢打廣告。'
  },
  {
    id: 'economy-avg',
    labelZh: '全體經濟平均水準',
    examples: '跨產業整體企業營收平均',
    percentMin: 2,
    percentMax: 2,
    displayBar: 2,
    reason: '全體企業平均約將 2% 總營收投入各式線上、電視、看板與平面廣告。'
  },
  {
    id: 'industrial',
    labelZh: '工業與企業設備',
    examples: '鑽床、通訊衛星、重型機具',
    percentMin: 0.2,
    percentMax: 1,
    displayBar: 0.7,
    reason: '買家多為專業採購團隊，重視技術規格與直接業務洽談，大眾廣告投入極少。'
  },
  {
    id: 'homogeneous',
    labelZh: '同質大宗商品',
    examples: '小麥、花生、原油',
    percentMin: 0,
    percentMax: 0,
    displayBar: 0,
    reason: '各家產品完全一樣且 P = MC，個別農夫打廣告只會幫全體同業做嫁衣，幾乎完全不打廣告。'
  }
]

export const EYEGLASSES_EXPERIMENT = {
  prohibited1960s: 33,
  allowed1960s: 26,
  prohibited2012: 248,
  allowed2012: 196
}

export function calcEyeglassesSavingsPercent(): {
  percent1960s: number
  percent2012: number
} {
  const { prohibited1960s, allowed1960s, prohibited2012, allowed2012 } =
    EYEGLASSES_EXPERIMENT
  return {
    percent1960s: ch16Round2(((prohibited1960s - allowed1960s) / prohibited1960s) * 100),
    percent2012: ch16Round2(((prohibited2012 - allowed2012) / prohibited2012) * 100)
  }
}

// ============================================================================
// Advertising as a Signal of Quality (Cereal Signaling Model)
// ============================================================================

export interface SignalingParams {
  adCostM: number // Million USD (default 10)
  pricePerBox: number // USD (default 3)
  marginalCost: number // USD (default 0)
  triersM: number // Million consumers who try once (default 1)
  goodRepeatBoxes: number // Boxes bought by a satisfied customer (default 12)
  badRepeatBoxes: number // Boxes bought by a disappointed customer (default 1)
}

export const DEFAULT_SIGNALING_PARAMS: SignalingParams = {
  adCostM: 10,
  pricePerBox: 3,
  marginalCost: 0,
  triersM: 1,
  goodRepeatBoxes: 12,
  badRepeatBoxes: 1
}

export interface SignalingOutcome {
  unitProfit: number
  goodGrossProfitM: number
  badGrossProfitM: number
  goodNetProfitM: number
  badNetProfitM: number
  goodAdvertises: boolean
  badAdvertises: boolean
  minEffectiveAdCostM: number
  maxEffectiveAdCostM: number
  equilibrium: 'separating' | 'pooling-all' | 'pooling-none'
  headline: string
  explanation: string
}

export function calculateSignalingOutcome(
  params: SignalingParams = DEFAULT_SIGNALING_PARAMS
): SignalingOutcome {
  const unitProfit = Math.max(0, params.pricePerBox - params.marginalCost)
  const goodGrossProfitM = params.triersM * params.goodRepeatBoxes * unitProfit
  const badGrossProfitM = params.triersM * params.badRepeatBoxes * unitProfit
  const goodNetProfitM = goodGrossProfitM - params.adCostM
  const badNetProfitM = badGrossProfitM - params.adCostM

  const goodAdvertises = goodNetProfitM > 0
  const badAdvertises = badNetProfitM > 0

  const minEffectiveAdCostM = badGrossProfitM
  const maxEffectiveAdCostM = goodGrossProfitM

  let equilibrium: 'separating' | 'pooling-all' | 'pooling-none'
  let headline: string
  let explanation: string

  if (goodAdvertises && !badAdvertises) {
    equilibrium = 'separating'
    headline = '有效品質訊號（分離均衡）'
    explanation = `只有高品質廠商願意砸 $${params.adCostM}M 打廣告（靠回購淨賺 $${ch16Round2(goodNetProfitM)}M）；低品質廠商若跟進只會淨虧 $${ch16Round2(Math.abs(badNetProfitM))}M 而自動放棄。消費者「看廣告買單」完全理性！`
  } else if (goodAdvertises && badAdvertises) {
    equilibrium = 'pooling-all'
    headline = '廉價廣告訊號失效（混同均衡）'
    explanation = `廣告費低於 $${ch16Round2(badGrossProfitM)}M 時，連難吃的產品單靠首次嘗鮮就能回本，好壞廠商都會打廣告。消費者無法分辨品質，久而久之就會忽略這類廉價廣告。`
  } else {
    equilibrium = 'pooling-none'
    headline = '廣告過於昂貴（雙方皆放棄）'
    explanation = `廣告費高於好產品的總毛利 $${ch16Round2(goodGrossProfitM)}M，連高品質廠商也無法靠回購回收成本，雙方都不會投放廣告。`
  }

  return {
    unitProfit,
    goodGrossProfitM,
    badGrossProfitM,
    goodNetProfitM,
    badNetProfitM,
    goodAdvertises,
    badAdvertises,
    minEffectiveAdCostM,
    maxEffectiveAdCostM,
    equilibrium,
    headline,
    explanation
  }
}

// ============================================================================
// Three-Way Market Structure Comparison Matrix
// ============================================================================

export type ComparisonGroup = 'all-shared' | 'like-monopoly' | 'like-competition'

export interface MarketComparisonRow {
  id: string
  group: ComparisonGroup
  featureZh: string
  perfectCompetition: string
  monopolisticCompetition: string
  monopoly: string
}

export const MARKET_COMPARISON_ROWS: MarketComparisonRow[] = [
  {
    id: 'goal',
    group: 'all-shared',
    featureZh: '廠商目標',
    perfectCompetition: '利潤極大化',
    monopolisticCompetition: '利潤極大化',
    monopoly: '利潤極大化'
  },
  {
    id: 'rule',
    group: 'all-shared',
    featureZh: '利潤極大化法則',
    perfectCompetition: 'MR = MC',
    monopolisticCompetition: 'MR = MC',
    monopoly: 'MR = MC'
  },
  {
    id: 'sr-profit',
    group: 'all-shared',
    featureZh: '短期能否賺取經濟利潤？',
    perfectCompetition: '可以',
    monopolisticCompetition: '可以',
    monopoly: '可以'
  },
  {
    id: 'price-taker',
    group: 'like-monopoly',
    featureZh: '是否為價格接受者？',
    perfectCompetition: '是',
    monopolisticCompetition: '否（具定價權）',
    monopoly: '否（具定價權）'
  },
  {
    id: 'price-mc',
    group: 'like-monopoly',
    featureZh: '價格與邊際成本關係',
    perfectCompetition: 'P = MC',
    monopolisticCompetition: 'P > MC（有加價）',
    monopoly: 'P > MC（有加價）'
  },
  {
    id: 'welfare-max',
    group: 'like-monopoly',
    featureZh: '是否生產社會福利極大產量？',
    perfectCompetition: '是（達有效率規模）',
    monopolisticCompetition: '否（有超額產能與 DWL）',
    monopoly: '否（有顯著 DWL）'
  },
  {
    id: 'firm-count',
    group: 'like-competition',
    featureZh: '市場廠商數量',
    perfectCompetition: '眾多',
    monopolisticCompetition: '眾多',
    monopoly: '僅一家'
  },
  {
    id: 'lr-entry',
    group: 'like-competition',
    featureZh: '長期是否可自由進入？',
    perfectCompetition: '可以',
    monopolisticCompetition: '可以',
    monopoly: '不行（有進入障礙）'
  },
  {
    id: 'lr-profit',
    group: 'like-competition',
    featureZh: '長期能否維持正經濟利潤？',
    perfectCompetition: '不能（零經濟利潤）',
    monopolisticCompetition: '不能（零經濟利潤）',
    monopoly: '可以'
  }
]
