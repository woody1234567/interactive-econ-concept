export interface IncomeQuintileCutoff {
  id: 'bottom' | 'second' | 'middle' | 'fourth' | 'top'
  labelZh: string
  labelEn: string
  min: number
  max: number | null
  rangeText: string
}

export interface HistoricalQuintileYear {
  year: number
  bottom: number
  second: number
  middle: number
  fourth: number
  top: number
  top5: number
}

export interface WorldInequalityItem {
  id: string
  nameZh: string
  nameEn: string
  ratio: number
  group: 'advanced' | 'developing'
}

export interface PovertyHistoryPoint {
  year: number
  rate: number
  note?: string
}

export interface PovertyGroupItem {
  id: string
  category: 'all' | 'race' | 'age' | 'family'
  labelZh: string
  labelEn: string
  rate: number
}

export interface AlternativeMeasureStep {
  id: string
  labelZh: string
  labelEn: string
  ratio: number
  detail: string
}

export interface LeakyBucketResult {
  transferFromPeter: number
  leakRatePct: number
  waterLost: number
  receivedByPaul: number
  peterFinal: number
  paulFinal: number
  peterUtility: number
  paulUtility: number
  totalUtility: number
  baselineTotalUtility: number
  netUtilityGain: number
  optimalTransfer: number
  optimalTotalUtility: number
}

export interface NegativeIncomeTaxResult {
  earnedIncome: number
  marginalRate: number
  baseSubsidy: number
  taxesOwed: number
  subsidyReceived: number
  afterTaxIncome: number
  breakevenIncome: number
}

export interface MinimumWageSimResult {
  minWage: number
  eqWage: number
  eqEmployment: number
  isBinding: boolean
  laborDemanded: number
  laborSupplied: number
  unemployment: number
  jobsLost: number
  totalWageBill: number
  eqWageBill: number
}

export interface AntipovertyWorkResult {
  earnedIncome: number
  guarantee: number
  phaseOutRate: number
  benefit: number
  totalIncome: number
  cutoffIncome: number
  effectiveMarginalTaxRate: number
  inPhaseOutZone: boolean
}

export const US_MEDIAN_FAMILY_INCOME_2011 = 60974
export const US_POVERTY_LINE_FAMILY_OF_4_2011 = 23021
export const US_POVERTY_RATE_2011 = 15.0
export const TOP_5_PERCENT_CUTOFF_2011 = 205200

export const US_INCOME_CUTOFFS_2011: IncomeQuintileCutoff[] = [
  { id: 'bottom', labelZh: '最低五等分位（後 20%）', labelEn: 'Bottom Fifth', min: 0, max: 27218, rangeText: '低於 $27,218' },
  { id: 'second', labelZh: '第二五等分位（20%–40%）', labelEn: 'Second Fifth', min: 27218, max: 48502, rangeText: '$27,218 – $48,502' },
  { id: 'middle', labelZh: '中間五等分位（40%–60%）', labelEn: 'Middle Fifth', min: 48502, max: 75000, rangeText: '$48,502 – $75,000' },
  { id: 'fourth', labelZh: '第四五等分位（60%–80%）', labelEn: 'Fourth Fifth', min: 75000, max: 115866, rangeText: '$75,000 – $115,866' },
  { id: 'top', labelZh: '最高五等分位（前 20%）', labelEn: 'Top Fifth', min: 115866, max: null, rangeText: '$115,866 以上' }
]

export const HISTORICAL_QUINTILES: HistoricalQuintileYear[] = [
  { year: 1935, bottom: 4.1, second: 9.2, middle: 14.1, fourth: 20.9, top: 51.7, top5: 26.5 },
  { year: 1950, bottom: 4.5, second: 12.0, middle: 17.4, fourth: 23.4, top: 42.7, top5: 17.3 },
  { year: 1960, bottom: 4.8, second: 12.2, middle: 17.8, fourth: 24.0, top: 41.3, top5: 15.9 },
  { year: 1970, bottom: 5.5, second: 12.2, middle: 17.6, fourth: 23.8, top: 40.9, top5: 15.6 },
  { year: 1980, bottom: 5.2, second: 11.5, middle: 17.5, fourth: 24.3, top: 41.5, top5: 15.3 },
  { year: 1990, bottom: 4.6, second: 10.8, middle: 16.6, fourth: 23.8, top: 44.3, top5: 17.4 },
  { year: 2000, bottom: 4.3, second: 9.8, middle: 15.5, fourth: 22.8, top: 47.4, top5: 20.8 },
  { year: 2010, bottom: 3.8, second: 9.5, middle: 15.4, fourth: 23.5, top: 48.8, top5: 20.0 },
  { year: 2011, bottom: 3.8, second: 9.3, middle: 15.1, fourth: 23.0, top: 48.9, top5: 21.3 }
]

export const WORLD_INEQUALITY_25: WorldInequalityItem[] = [
  { id: 'jpn', nameZh: '日本', nameEn: 'Japan', ratio: 3.4, group: 'advanced' },
  { id: 'eth', nameZh: '衣索比亞', nameEn: 'Ethiopia', ratio: 4.2, group: 'developing' },
  { id: 'deu', nameZh: '德國', nameEn: 'Germany', ratio: 4.3, group: 'advanced' },
  { id: 'bgd', nameZh: '孟加拉', nameEn: 'Bangladesh', ratio: 4.3, group: 'developing' },
  { id: 'egy', nameZh: '埃及', nameEn: 'Egypt', ratio: 4.6, group: 'developing' },
  { id: 'kor', nameZh: '南韓', nameEn: 'South Korea', ratio: 4.7, group: 'advanced' },
  { id: 'pak', nameZh: '巴基斯坦', nameEn: 'Pakistan', ratio: 4.7, group: 'developing' },
  { id: 'ind', nameZh: '印度', nameEn: 'India', ratio: 5.6, group: 'developing' },
  { id: 'fra', nameZh: '法國', nameEn: 'France', ratio: 5.6, group: 'advanced' },
  { id: 'idn', nameZh: '印尼', nameEn: 'Indonesia', ratio: 5.9, group: 'developing' },
  { id: 'vnm', nameZh: '越南', nameEn: 'Vietnam', ratio: 6.2, group: 'developing' },
  { id: 'ita', nameZh: '義大利', nameEn: 'Italy', ratio: 6.5, group: 'advanced' },
  { id: 'irn', nameZh: '伊朗', nameEn: 'Iran', ratio: 7.0, group: 'developing' },
  { id: 'gbr', nameZh: '英國', nameEn: 'United Kingdom', ratio: 7.2, group: 'advanced' },
  { id: 'tur', nameZh: '土耳其', nameEn: 'Turkey', ratio: 8.0, group: 'developing' },
  { id: 'rus', nameZh: '俄羅斯', nameEn: 'Russia', ratio: 8.2, group: 'developing' },
  { id: 'chn', nameZh: '中國', nameEn: 'China', ratio: 8.4, group: 'developing' },
  { id: 'usa', nameZh: '美國', nameEn: 'United States', ratio: 8.5, group: 'advanced' },
  { id: 'phl', nameZh: '菲律賓', nameEn: 'Philippines', ratio: 9.0, group: 'developing' },
  { id: 'cod', nameZh: '剛果', nameEn: 'Congo', ratio: 9.2, group: 'developing' },
  { id: 'nga', nameZh: '奈及利亞', nameEn: 'Nigeria', ratio: 9.5, group: 'developing' },
  { id: 'mex', nameZh: '墨西哥', nameEn: 'Mexico', ratio: 14.4, group: 'developing' },
  { id: 'tha', nameZh: '泰國', nameEn: 'Thailand', ratio: 15.0, group: 'developing' },
  { id: 'bra', nameZh: '巴西', nameEn: 'Brazil', ratio: 17.6, group: 'developing' },
  { id: 'zaf', nameZh: '南非', nameEn: 'South Africa', ratio: 20.2, group: 'developing' }
]

export const POVERTY_RATE_SERIES: PovertyHistoryPoint[] = [
  { year: 1959, rate: 22.4, note: '官方統計起始高點' },
  { year: 1962, rate: 21.0 },
  { year: 1965, rate: 17.3 },
  { year: 1968, rate: 12.8 },
  { year: 1973, rate: 11.1, note: '歷史低點：水漲船高' },
  { year: 1978, rate: 11.4 },
  { year: 1983, rate: 15.2 },
  { year: 1989, rate: 12.8 },
  { year: 1993, rate: 15.1 },
  { year: 2000, rate: 11.3 },
  { year: 2005, rate: 12.6 },
  { year: 2010, rate: 15.1 },
  { year: 2011, rate: 15.0, note: '不均擴大抵銷成長紅利' }
]

export const POVERTY_BY_GROUP: PovertyGroupItem[] = [
  { id: 'all', category: 'all', labelZh: '全體人口', labelEn: 'All persons', rate: 15.0 },
  { id: 'white', category: 'race', labelZh: '白人（非西裔）', labelEn: 'White, not Hispanic', rate: 9.8 },
  { id: 'asian', category: 'race', labelZh: '亞裔', labelEn: 'Asian', rate: 12.3 },
  { id: 'hispanic', category: 'race', labelZh: '西班牙裔', labelEn: 'Hispanic', rate: 25.3 },
  { id: 'black', category: 'race', labelZh: '非裔', labelEn: 'Black', rate: 27.6 },
  { id: 'elderly', category: 'age', labelZh: '高齡長者（65 歲以上）', labelEn: 'Elderly (over age 64)', rate: 8.7 },
  { id: 'children', category: 'age', labelZh: '兒童（未滿 18 歲）', labelEn: 'Children (under age 18)', rate: 21.9 },
  { id: 'married', category: 'family', labelZh: '雙親已婚家庭', labelEn: 'Married-couple families', rate: 6.2 },
  { id: 'female-head', category: 'family', labelZh: '女性單親家庭（無配偶）', labelEn: 'Female household, no spouse', rate: 31.2 }
]

export const ALTERNATIVE_INEQUALITY_MEASURES: AlternativeMeasureStep[] = [
  {
    id: 'pre-tax',
    labelZh: '稅前家庭年所得',
    labelEn: 'Pre-Tax Household Income',
    ratio: 15.0,
    detail: '最富 20% 家庭平均年所得 $149,963，最窮 20% 為 $9,974，差距高達 15 倍。'
  },
  {
    id: 'after-tax',
    labelZh: '稅後家庭年所得',
    labelEn: 'After-Tax Household Income',
    ratio: 14.0,
    detail: '納入累進所得稅後，高所得組負擔較高稅率，差距略降至 14 倍。'
  },
  {
    id: 'consumption',
    labelZh: '家庭實際消費支出',
    labelEn: 'Household Consumption',
    ratio: 3.9,
    detail: '高所得組在豐年傾向儲蓄、低所得組在歉年動用儲蓄或借貸平滑消費，差距驟降至 3.9 倍。'
  },
  {
    id: 'per-person',
    labelZh: '人均實際消費支出',
    labelEn: 'Per-Person Consumption',
    ratio: 2.1,
    detail: '最富 20% 家庭平均 3.1 人（多為雙薪），最窮 20% 平均僅 1.7 人；按人頭換算後僅剩 2.1 倍。'
  }
]

export function classifyFamilyIncome(annualIncome: number): {
  quintile: IncomeQuintileCutoff
  isTop5Percent: boolean
  belowPovertyLine4: boolean
  ratioToMedian: number
} {
  const clamped = Math.max(0, annualIncome)
  let quintile = US_INCOME_CUTOFFS_2011[US_INCOME_CUTOFFS_2011.length - 1]
  for (const q of US_INCOME_CUTOFFS_2011) {
    if (q.max === null || clamped < q.max) {
      quintile = q
      break
    }
  }
  return {
    quintile,
    isTop5Percent: clamped >= TOP_5_PERCENT_CUTOFF_2011,
    belowPovertyLine4: clamped < US_POVERTY_LINE_FAMILY_OF_4_2011,
    ratioToMedian: Number((clamped / US_MEDIAN_FAMILY_INCOME_2011).toFixed(2))
  }
}

export function getQuintileMetrics(year: number): {
  record: HistoricalQuintileYear
  topToBottomRatio: number
  bottom40Share: number
  top5ExceedsBottom40: boolean
} {
  const record =
    HISTORICAL_QUINTILES.find((item) => item.year === year) ??
    HISTORICAL_QUINTILES[HISTORICAL_QUINTILES.length - 1]
  const topToBottomRatio = Number((record.top / record.bottom).toFixed(2))
  const bottom40Share = Number((record.bottom + record.second).toFixed(1))
  return {
    record,
    topToBottomRatio,
    bottom40Share,
    top5ExceedsBottom40: record.top5 > bottom40Share
  }
}

export function computeLifeCycleProfile(age: number): {
  age: number
  annualIncome: number
  permanentConsumption: number
  netSaving: number
  stageZh: string
} {
  const clampedAge = Math.max(20, Math.min(80, Math.round(age)))
  let annualIncome: number
  if (clampedAge <= 50) {
    // Rises smoothly from $24,000 at age 20 to $90,000 peak at age 50
    const progress = (clampedAge - 20) / 30
    annualIncome = Math.round(24000 + 66000 * Math.sin((progress * Math.PI) / 2))
  } else if (clampedAge < 65) {
    // Slight plateau / gentle decline before retirement ($90,000 -> $78,000)
    const progress = (clampedAge - 50) / 15
    annualIncome = Math.round(90000 - 12000 * progress)
  } else {
    // Sharp drop at retirement age 65 to pension/social security level
    const progress = (clampedAge - 65) / 15
    annualIncome = Math.round(32000 - 4000 * progress)
  }

  const permanentConsumption = 60000
  const netSaving = annualIncome - permanentConsumption
  let stageZh = '中年高儲蓄期（累積退休金與償還貸款）'
  if (clampedAge < 32) {
    stageZh = '青年求學／初入職場期（所得較低，常透過借貸平滑生活）'
  } else if (clampedAge >= 65) {
    stageZh = '退休期（年所得驟降，動用中年儲蓄維持生活水準）'
  }

  return {
    age: clampedAge,
    annualIncome,
    permanentConsumption,
    netSaving,
    stageZh
  }
}

export function computeOrangeGrowerScenario(frostState: 'normal' | 'florida-frost' | 'california-frost'): {
  floridaAnnual: number
  californiaAnnual: number
  permanentIncome: number
  consumption: number
  annualRatio: number
  consumptionRatio: number
  summaryZh: string
} {
  const permanentIncome = 60000
  const consumption = 58000
  if (frostState === 'florida-frost') {
    return {
      floridaAnnual: 25000,
      californiaAnnual: 95000,
      permanentIncome,
      consumption,
      annualRatio: Number((95000 / 25000).toFixed(2)),
      consumptionRatio: 1.0,
      summaryZh: '佛州遭遇霜害導致柳橙減產，佛州果農當年所得驟降；柳橙價格大漲反而讓加州果農大豐收。但兩人知道這只是暫時衝擊，各自透過儲蓄與借貸維持相近消費水準。'
    }
  }
  if (frostState === 'california-frost') {
    return {
      floridaAnnual: 95000,
      californiaAnnual: 25000,
      permanentIncome,
      consumption,
      annualRatio: Number((95000 / 25000).toFixed(2)),
      consumptionRatio: 1.0,
      summaryZh: '隔年換成加州遭遇霜害，兩地果農的單年所得完全對調。只看任何單一年度的所得都會高估兩人的長期生活差距。'
    }
  }
  return {
    floridaAnnual: 60000,
    californiaAnnual: 60000,
    permanentIncome,
    consumption,
    annualRatio: 1.0,
    consumptionRatio: 1.0,
    summaryZh: '氣候正常時，佛州與加州果農的年所得皆等於各自的恆常所得 $60,000，消費水準也相同。'
  }
}

export function computeIntergenerationalMobility(fatherAboveAvgPct: number): {
  fatherAboveAvgPct: number
  sonAboveAvgPct: number
  grandsonAboveAvgPct: number
} {
  return {
    fatherAboveAvgPct,
    sonAboveAvgPct: Number((fatherAboveAvgPct * 0.4).toFixed(1)),
    grandsonAboveAvgPct: Number((fatherAboveAvgPct * 0.16).toFixed(1))
  }
}

export function computeUtility(income: number): number {
  if (income <= 0) return 0
  return Number((100 * Math.sqrt(income / 1000)).toFixed(2))
}

export function simulateLeakyBucket(
  transferFromPeter: number,
  leakRatePct: number,
  peterInitial = 80000,
  paulInitial = 20000
): LeakyBucketResult {
  const leakRate = Math.max(0, Math.min(0.8, leakRatePct / 100))
  const keepRatio = 1 - leakRate
  const maxTransfer = Math.max(0, peterInitial - 5000)
  const transfer = Math.max(0, Math.min(maxTransfer, transferFromPeter))

  const waterLost = Math.round(transfer * leakRate)
  const receivedByPaul = Math.round(transfer * keepRatio)
  const peterFinal = peterInitial - transfer
  const paulFinal = paulInitial + receivedByPaul

  const peterUtility = computeUtility(peterFinal)
  const paulUtility = computeUtility(paulFinal)
  const totalUtility = Number((peterUtility + paulUtility).toFixed(2))

  const baselineTotalUtility = Number(
    (computeUtility(peterInitial) + computeUtility(paulInitial)).toFixed(2)
  )
  const netUtilityGain = Number((totalUtility - baselineTotalUtility).toFixed(2))

  // Analytical optimum for U(y) = k * sqrt(y):
  // T* = ((1-L)^2 * Y_P - Y_L) / ((1-L) + (1-L)^2)
  const rawOptimal =
    keepRatio > 0
      ? (keepRatio * keepRatio * peterInitial - paulInitial) / (keepRatio + keepRatio * keepRatio)
      : 0
  const optimalTransfer = Math.max(0, Math.min(maxTransfer, Math.round(rawOptimal)))
  const optimalTotalUtility = Number(
    (
      computeUtility(peterInitial - optimalTransfer) +
      computeUtility(paulInitial + optimalTransfer * keepRatio)
    ).toFixed(2)
  )

  return {
    transferFromPeter: transfer,
    leakRatePct,
    waterLost,
    receivedByPaul,
    peterFinal,
    paulFinal,
    peterUtility,
    paulUtility,
    totalUtility,
    baselineTotalUtility,
    netUtilityGain,
    optimalTransfer,
    optimalTotalUtility
  }
}

export function evaluatePhilosophyChoice(
  incomesA: number[],
  incomesB: number[]
): {
  utilitarianWinner: 'A' | 'B' | 'tie'
  rawlsWinner: 'A' | 'B' | 'tie'
  totalUtilityA: number
  totalUtilityB: number
  minIncomeA: number
  minIncomeB: number
  totalIncomeA: number
  totalIncomeB: number
} {
  const totalUtilityA = Number(incomesA.reduce((acc, v) => acc + computeUtility(v), 0).toFixed(1))
  const totalUtilityB = Number(incomesB.reduce((acc, v) => acc + computeUtility(v), 0).toFixed(1))
  const minIncomeA = Math.min(...incomesA)
  const minIncomeB = Math.min(...incomesB)
  const totalIncomeA = incomesA.reduce((acc, v) => acc + v, 0)
  const totalIncomeB = incomesB.reduce((acc, v) => acc + v, 0)

  const utilitarianWinner =
    Math.abs(totalUtilityA - totalUtilityB) < 0.05 ? 'tie' : totalUtilityA > totalUtilityB ? 'A' : 'B'
  const rawlsWinner = minIncomeA === minIncomeB ? 'tie' : minIncomeA > minIncomeB ? 'A' : 'B'

  return {
    utilitarianWinner,
    rawlsWinner,
    totalUtilityA,
    totalUtilityB,
    minIncomeA,
    minIncomeB,
    totalIncomeA,
    totalIncomeB
  }
}

export function computeNegativeIncomeTax(
  earnedIncome: number,
  marginalRate = 1 / 3,
  baseSubsidy = 10000
): NegativeIncomeTaxResult {
  const income = Math.max(0, earnedIncome)
  const rate = Math.max(0.05, Math.min(0.8, marginalRate))
  const subsidy = Math.max(0, baseSubsidy)
  const taxesOwed = Math.round(rate * income - subsidy)
  const subsidyReceived = taxesOwed < 0 ? Math.abs(taxesOwed) : 0
  const afterTaxIncome = income - taxesOwed
  const breakevenIncome = Math.round(subsidy / rate)

  return {
    earnedIncome: income,
    marginalRate: rate,
    baseSubsidy: subsidy,
    taxesOwed,
    subsidyReceived,
    afterTaxIncome,
    breakevenIncome
  }
}

export function simulateMinimumWage(
  minWage: number,
  elasticityMode: 'inelastic' | 'elastic'
): MinimumWageSimResult {
  const eqWage = 8
  const eqEmployment = 100 // thousand workers
  const isBinding = minWage > eqWage
  const wageDiff = isBinding ? minWage - eqWage : 0

  // Demand slope: inelastic loses 4k jobs per $1; elastic loses 14k jobs per $1
  const demandSlope = elasticityMode === 'inelastic' ? 4 : 14
  const supplySlope = 10

  const laborDemanded = Math.max(10, Math.round(eqEmployment - demandSlope * wageDiff))
  const laborSupplied = Math.round(eqEmployment + supplySlope * wageDiff)
  const unemployment = isBinding ? laborSupplied - laborDemanded : 0
  const jobsLost = isBinding ? eqEmployment - laborDemanded : 0
  const activeWage = isBinding ? minWage : eqWage

  return {
    minWage,
    eqWage,
    eqEmployment,
    isBinding,
    laborDemanded,
    laborSupplied,
    unemployment,
    jobsLost,
    totalWageBill: activeWage * laborDemanded,
    eqWageBill: eqWage * eqEmployment
  }
}

export function computeAntipovertyProgram(
  earnedIncome: number,
  guarantee = 20000,
  phaseOutRate = 1.0
): AntipovertyWorkResult {
  const income = Math.max(0, earnedIncome)
  const rate = Math.max(0.1, Math.min(1.0, phaseOutRate))
  const cutoffIncome = Math.round(guarantee / rate)
  const benefit = Math.max(0, Math.round(guarantee - rate * income))
  const totalIncome = income + benefit
  const inPhaseOutZone = income < cutoffIncome
  const effectiveMarginalTaxRate = inPhaseOutZone ? Number((rate * 100).toFixed(0)) : 0

  return {
    earnedIncome: income,
    guarantee,
    phaseOutRate: rate,
    benefit,
    totalIncome,
    cutoffIncome,
    effectiveMarginalTaxRate,
    inPhaseOutZone
  }
}

export function estimateAntipovertyFiscalCost(
  guarantee: number,
  phaseOutRate: number
): {
  eligiblePct: number
  totalCostPer100Families: number
  cutoffIncome: number
} {
  const rate = Math.max(0.1, Math.min(1.0, phaseOutRate))
  const cutoffIncome = Math.round(guarantee / rate)
  // Sample 100 families uniformly spaced from $0 to $99,000 ($1,000 increments)
  let eligibleCount = 0
  let totalCost = 0
  for (let i = 0; i < 100; i++) {
    const familyIncome = i * 1000
    const benefit = Math.max(0, guarantee - rate * familyIncome)
    if (benefit > 0) {
      eligibleCount += 1
      totalCost += benefit
    }
  }
  return {
    eligiblePct: eligibleCount,
    totalCostPer100Families: Math.round(totalCost),
    cutoffIncome
  }
}

export function formatUSD(amount: number): string {
  const sign = amount < 0 ? '-' : ''
  return `${sign}$${Math.abs(Math.round(amount)).toLocaleString('en-US')}`
}
