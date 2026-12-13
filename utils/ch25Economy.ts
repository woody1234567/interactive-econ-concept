export interface CountryGrowthRecord {
  id: string
  nameZh: string
  nameEn: string
  period: string
  years: number
  startGdp: number
  endGdp: number
  growthRatePct: number
  highlight?: string
}

export const WORLD_GROWTH_DATA: CountryGrowthRecord[] = [
  {
    id: 'japan',
    nameZh: '日本',
    nameEn: 'Japan',
    period: '1890–2010',
    years: 120,
    startGdp: 1517,
    endGdp: 34810,
    growthRatePct: 2.65,
    highlight: '百年成長冠軍：從落後阿根廷與墨西哥，躍升為全球頂尖經濟強權。'
  },
  {
    id: 'brazil',
    nameZh: '巴西',
    nameEn: 'Brazil',
    period: '1900–2010',
    years: 110,
    startGdp: 785,
    endGdp: 10980,
    growthRatePct: 2.43
  },
  {
    id: 'mexico',
    nameZh: '墨西哥',
    nameEn: 'Mexico',
    period: '1900–2010',
    years: 110,
    startGdp: 1169,
    endGdp: 14350,
    growthRatePct: 2.31
  },
  {
    id: 'china',
    nameZh: '中國',
    nameEn: 'China',
    period: '1900–2010',
    years: 110,
    startGdp: 723,
    endGdp: 7520,
    growthRatePct: 2.15,
    highlight: '近數十年加速追趕，百年間人均實質所得翻升逾十倍。'
  },
  {
    id: 'germany',
    nameZh: '德國',
    nameEn: 'Germany',
    period: '1870–2010',
    years: 140,
    startGdp: 2204,
    endGdp: 38410,
    growthRatePct: 2.06
  },
  {
    id: 'canada',
    nameZh: '加拿大',
    nameEn: 'Canada',
    period: '1870–2010',
    years: 140,
    startGdp: 2397,
    endGdp: 38370,
    growthRatePct: 2.00
  },
  {
    id: 'us',
    nameZh: '美國',
    nameEn: 'United States',
    period: '1870–2010',
    years: 140,
    startGdp: 4044,
    endGdp: 47210,
    growthRatePct: 1.77,
    highlight: '長期穩定成長約 1.8%–2%，140 年間人均所得突破 4.7 萬美元。'
  },
  {
    id: 'argentina',
    nameZh: '阿根廷',
    nameEn: 'Argentina',
    period: '1900–2010',
    years: 110,
    startGdp: 2314,
    endGdp: 15470,
    growthRatePct: 1.74,
    highlight: '1900 年原比日本富裕許多，但因長期內向政策而逐漸落後。'
  },
  {
    id: 'india',
    nameZh: '印度',
    nameEn: 'India',
    period: '1900–2010',
    years: 110,
    startGdp: 681,
    endGdp: 3330,
    growthRatePct: 1.45
  },
  {
    id: 'uk',
    nameZh: '英國',
    nameEn: 'United Kingdom',
    period: '1870–2010',
    years: 140,
    startGdp: 4853,
    endGdp: 35620,
    growthRatePct: 1.43,
    highlight: '1870 年曾是世界首富，因成長率較慢而被美國、德國與加拿大超車。'
  },
  {
    id: 'indonesia',
    nameZh: '印尼',
    nameEn: 'Indonesia',
    period: '1900–2010',
    years: 110,
    startGdp: 899,
    endGdp: 4180,
    growthRatePct: 1.41
  },
  {
    id: 'pakistan',
    nameZh: '巴基斯坦',
    nameEn: 'Pakistan',
    period: '1900–2010',
    years: 110,
    startGdp: 744,
    endGdp: 2760,
    growthRatePct: 1.20
  },
  {
    id: 'bangladesh',
    nameZh: '孟加拉',
    nameEn: 'Bangladesh',
    period: '1900–2010',
    years: 110,
    startGdp: 629,
    endGdp: 1800,
    growthRatePct: 0.96,
    highlight: '百年成長率不到 1%，多數居民仍面臨嚴峻貧窮挑戰。'
  }
]

export interface LivingStandardSnapshot {
  id: string
  countryZh: string
  countryEn: string
  tierZh: string
  gdpPerPerson: number
  extremePovertyLabel: string
  underFiveMortalityPer1000: number
  highSchoolEnrollmentPct: number
  tone: 'emerald' | 'amber' | 'rose'
}

export const LIVING_STANDARDS_SNAPSHOT: LivingStandardSnapshot[] = [
  {
    id: 'uk',
    countryZh: '英國',
    countryEn: 'United Kingdom',
    tierZh: '已開發經濟體',
    gdpPerPerson: 36010,
    extremePovertyLabel: '幾乎為 0%',
    underFiveMortalityPer1000: 5,
    highSchoolEnrollmentPct: 98,
    tone: 'emerald'
  },
  {
    id: 'mexico',
    countryZh: '墨西哥',
    countryEn: 'Mexico',
    tierZh: '中等所得國家',
    gdpPerPerson: 15390,
    extremePovertyLabel: '約 5%',
    underFiveMortalityPer1000: 16,
    highSchoolEnrollmentPct: 71,
    tone: 'amber'
  },
  {
    id: 'mali',
    countryZh: '馬利',
    countryEn: 'Mali',
    tierZh: '低所得國家',
    gdpPerPerson: 1040,
    extremePovertyLabel: '超過 75%',
    underFiveMortalityPer1000: 176,
    highSchoolEnrollmentPct: 31,
    tone: 'rose'
  }
]

/**
 * Rule of 70 approximation for doubling time (years).
 */
export function calculateRuleOf70(growthRatePct: number): number {
  if (growthRatePct <= 0) return Infinity
  return Number((70 / growthRatePct).toFixed(1))
}

/**
 * Exact doubling time: ln(2) / ln(1 + r).
 */
export function calculateExactDoublingYears(growthRatePct: number): number {
  if (growthRatePct <= 0) return Infinity
  return Number((Math.log(2) / Math.log(1 + growthRatePct / 100)).toFixed(1))
}

export interface CompoundPoint {
  year: number
  gdp: number
}

/**
 * Computes compound GDP per person trajectory over `years`.
 */
export function calculateCompoundTrajectory(
  initialGdp: number,
  growthRatePct: number,
  years: number,
  step = 5
): CompoundPoint[] {
  const safeInitial = Math.max(100, initialGdp)
  const r = growthRatePct / 100
  const points: CompoundPoint[] = []
  for (let year = 0; year <= years; year += step) {
    points.push({
      year,
      gdp: Math.round(safeInitial * Math.pow(1 + r, year))
    })
  }
  if (points[points.length - 1]?.year !== years) {
    points.push({
      year: years,
      gdp: Math.round(safeInitial * Math.pow(1 + r, years))
    })
  }
  return points
}

/**
 * Finds the exact year when Country B catches up to Country A (or vice versa)
 * if the initially poorer country has a strictly higher growth rate.
 */
export function findCrossoverYear(
  initialA: number,
  rateAPct: number,
  initialB: number,
  rateBPct: number,
  maxYears = 100
): number | null {
  if (initialA === initialB) return 0
  const gA = 1 + rateAPct / 100
  const gB = 1 + rateBPct / 100
  if (gA === gB) return null

  // initialA * gA^t = initialB * gB^t => t = ln(initialA / initialB) / ln(gB / gA)
  const t = Math.log(initialA / initialB) / Math.log(gB / gA)
  if (!Number.isFinite(t) || t <= 0 || t > maxYears) return null
  return Number(t.toFixed(1))
}

export interface ProductionInputs {
  technologyA: number
  laborL: number
  physicalCapitalK: number
  humanCapitalH: number
  naturalResourcesN: number
}

export interface ProductionResult {
  totalOutput: number
  outputPerWorker: number
  capitalPerWorker: number
  humanCapitalPerWorker: number
  naturalResourcesPerWorker: number
}

// Exponents sum to 1.0 => Constant Returns to Scale (CRS)
const ALPHA_K = 0.3
const BETA_H = 0.25
const GAMMA_N = 0.15
const DELTA_L = 0.3

/**
 * Cobb-Douglas CRS production function:
 * Y = A * K^0.30 * H^0.25 * N^0.15 * L^0.30
 * Equivalently: Y/L = A * (K/L)^0.30 * (H/L)^0.25 * (N/L)^0.15
 */
export function calculateProductionFunction(inputs: ProductionInputs): ProductionResult {
  const A = Math.max(0.1, inputs.technologyA)
  const L = Math.max(1, inputs.laborL)
  const K = Math.max(1, inputs.physicalCapitalK)
  const H = Math.max(1, inputs.humanCapitalH)
  const N = Math.max(1, inputs.naturalResourcesN)

  const totalOutput =
    A *
    Math.pow(K, ALPHA_K) *
    Math.pow(H, BETA_H) *
    Math.pow(N, GAMMA_N) *
    Math.pow(L, DELTA_L)

  const outputPerWorker = totalOutput / L

  return {
    totalOutput: Number(totalOutput.toFixed(2)),
    outputPerWorker: Number(outputPerWorker.toFixed(2)),
    capitalPerWorker: Number((K / L).toFixed(2)),
    humanCapitalPerWorker: Number((H / L).toFixed(2)),
    naturalResourcesPerWorker: Number((N / L).toFixed(2))
  }
}

export interface CrsCheckResult {
  base: ProductionResult
  scaled: ProductionResult
  scaleFactor: number
  outputRatio: number
  perWorkerRatio: number
}

export function verifyConstantReturnsToScale(
  inputs: ProductionInputs,
  scaleFactor = 2
): CrsCheckResult {
  const base = calculateProductionFunction(inputs)
  const scaled = calculateProductionFunction({
    technologyA: inputs.technologyA,
    laborL: inputs.laborL * scaleFactor,
    physicalCapitalK: inputs.physicalCapitalK * scaleFactor,
    humanCapitalH: inputs.humanCapitalH * scaleFactor,
    naturalResourcesN: inputs.naturalResourcesN * scaleFactor
  })
  return {
    base,
    scaled,
    scaleFactor,
    outputRatio: Number((scaled.totalOutput / base.totalOutput).toFixed(4)),
    perWorkerRatio: Number((scaled.outputPerWorker / base.outputPerWorker).toFixed(4))
  }
}

/**
 * Per-worker production function holding A, H/L, N/L constant:
 * y(k) = aEff * k^alpha (concave => diminishing returns to capital)
 */
export function calculatePerWorkerOutput(k: number, aEff = 12, alpha = 0.4): number {
  const safeK = Math.max(0, k)
  return Number((aEff * Math.pow(safeK, alpha)).toFixed(2))
}

export interface MarginalCapitalReturn {
  kStart: number
  kEnd: number
  yStart: number
  yEnd: number
  deltaY: number
  growthPct: number
}

export function calculateMarginalCapitalReturn(
  kStart: number,
  deltaK = 10,
  aEff = 12,
  alpha = 0.4
): MarginalCapitalReturn {
  const safeStart = Math.max(1, kStart)
  const kEnd = safeStart + Math.max(1, deltaK)
  const yStart = calculatePerWorkerOutput(safeStart, aEff, alpha)
  const yEnd = calculatePerWorkerOutput(kEnd, aEff, alpha)
  const deltaY = Number((yEnd - yStart).toFixed(2))
  const growthPct = Number(((deltaY / yStart) * 100).toFixed(2))
  return {
    kStart: safeStart,
    kEnd,
    yStart,
    yEnd,
    deltaY,
    growthPct
  }
}

export interface SavingTransitionPoint {
  year: number
  k: number
  y: number
  consumption: number
  growthRatePct: number
  baselineY: number
  baselineConsumption: number
}

export interface SavingTransitionResult {
  points: SavingTransitionPoint[]
  initialSteadyY: number
  newSteadyY: number
  peakGrowthRatePct: number
  finalGrowthRatePct: number
  immediateConsumptionDropPct: number
  longRunConsumptionChangePct: number
}

/**
 * Solow-style discrete-time simulation showing that a permanent increase in
 * the saving rate raises growth rate temporarily (for decades) and raises
 * the long-run level of output per worker permanently.
 */
export function simulateSavingRateTransition(
  newSavingRatePct: number,
  baselineSavingRatePct = 15,
  years = 60,
  policyStartYear = 5
): SavingTransitionResult {
  const aEff = 10
  const alpha = 0.35
  const depreciation = 0.08

  const s0 = Math.max(0.05, Math.min(0.5, baselineSavingRatePct / 100))
  const s1 = Math.max(0.05, Math.min(0.5, newSavingRatePct / 100))

  // Initial steady state: s0 * aEff * k^alpha = depreciation * k
  const k0 = Math.pow((s0 * aEff) / depreciation, 1 / (1 - alpha))
  const y0 = aEff * Math.pow(k0, alpha)
  const c0 = (1 - s0) * y0

  const kSteadyNew = Math.pow((s1 * aEff) / depreciation, 1 / (1 - alpha))
  const ySteadyNew = aEff * Math.pow(kSteadyNew, alpha)
  const cSteadyNew = (1 - s1) * ySteadyNew

  const points: SavingTransitionPoint[] = []
  let k = k0
  let prevY = y0
  let peakGrowth = 0

  for (let year = 0; year <= years; year++) {
    const s = year >= policyStartYear ? s1 : s0
    const y = aEff * Math.pow(k, alpha)
    const consumption = (1 - s) * y
    const growthRatePct = year === 0 ? 0 : Number((((y - prevY) / prevY) * 100).toFixed(2))

    if (year > policyStartYear && growthRatePct > peakGrowth) {
      peakGrowth = growthRatePct
    }

    points.push({
      year,
      k: Number(k.toFixed(2)),
      y: Number(y.toFixed(2)),
      consumption: Number(consumption.toFixed(2)),
      growthRatePct,
      baselineY: Number(y0.toFixed(2)),
      baselineConsumption: Number(c0.toFixed(2))
    })

    prevY = y
    k = k + s * y - depreciation * k
  }

  const immediateC = points[policyStartYear]?.consumption ?? c0
  const immediateConsumptionDropPct = Number((((immediateC - c0) / c0) * 100).toFixed(1))
  const longRunConsumptionChangePct = Number((((cSteadyNew - c0) / c0) * 100).toFixed(1))

  return {
    points,
    initialSteadyY: Number(y0.toFixed(2)),
    newSteadyY: Number(ySteadyNew.toFixed(2)),
    peakGrowthRatePct: Number(peakGrowth.toFixed(2)),
    finalGrowthRatePct: points[points.length - 1]?.growthRatePct ?? 0,
    immediateConsumptionDropPct,
    longRunConsumptionChangePct
  }
}

export interface ForeignInvestmentResult {
  gdpIncrease: number
  gnpIncrease: number
  foreignRemittance: number
  domesticWageAndLocalIncome: number
  gdpExceedsGnpBy: number
}

/**
 * Splits foreign investment output into host-country GDP vs. GNP.
 */
export function calculateForeignInvestmentImpact(
  factoryValueAdded: number,
  foreignProfitSharePct: number
): ForeignInvestmentResult {
  const output = Math.max(0, factoryValueAdded)
  const share = Math.max(0, Math.min(100, foreignProfitSharePct)) / 100
  const foreignRemittance = Number((output * share).toFixed(1))
  const domesticWageAndLocalIncome = Number((output - foreignRemittance).toFixed(1))

  return {
    gdpIncrease: Number(output.toFixed(1)),
    gnpIncrease: domesticWageAndLocalIncome,
    foreignRemittance,
    domesticWageAndLocalIncome,
    gdpExceedsGnpBy: foreignRemittance
  }
}

export interface EducationReturnResult {
  baseWage: number
  projectedWage: number
  wageMultiplier: number
  annualWageGain: number
  forgoneWages: number
  paybackYears: number
}

/**
 * Estimates wage return to additional years of schooling (~10% per year in US).
 */
export function calculateEducationReturn(
  extraYears: number,
  annualReturnPct = 10,
  baseWage = 28000
): EducationReturnResult {
  const years = Math.max(0, extraYears)
  const r = annualReturnPct / 100
  const wageMultiplier = Number(Math.pow(1 + r, years).toFixed(3))
  const projectedWage = Math.round(baseWage * wageMultiplier)
  const annualWageGain = projectedWage - baseWage
  const forgoneWages = Math.round(baseWage * years)
  const paybackYears = annualWageGain > 0 ? Number((forgoneWages / annualWageGain).toFixed(1)) : 0

  return {
    baseWage,
    projectedWage,
    wageMultiplier,
    annualWageGain,
    forgoneWages,
    paybackYears
  }
}

export interface MalthusVsTechPoint {
  year: number
  malthusFoodPerCapita: number
  techFoodPerCapita: number
  populationIndex: number
}

/**
 * Compares Malthusian fixed-resource per-capita output (no tech growth)
 * against reality where technological progress offsets population growth.
 */
export function simulateMalthusVsTech(
  popGrowthPct: number,
  techGrowthPct: number,
  years = 100,
  step = 10
): MalthusVsTechPoint[] {
  const n = popGrowthPct / 100
  const g = techGrowthPct / 100
  const landShare = 0.5 // Diminishing returns to labor on fixed land: Y/L ~ A * L^(-0.5)
  const points: MalthusVsTechPoint[] = []

  for (let year = 0; year <= years; year += step) {
    const popIndex = Math.pow(1 + n, year)
    const malthusFoodPerCapita = 100 * Math.pow(popIndex, -landShare)
    const techFactor = Math.pow(1 + g, year)
    const techFoodPerCapita = 100 * techFactor * Math.pow(popIndex, -landShare)

    points.push({
      year,
      malthusFoodPerCapita: Number(malthusFoodPerCapita.toFixed(1)),
      techFoodPerCapita: Number(techFoodPerCapita.toFixed(1)),
      populationIndex: Number((popIndex * 100).toFixed(0))
    })
  }
  return points
}

export interface CapitalDilutionResult {
  popGrowthPct: number
  doublingYears: number
  steadyCapitalPerWorker: number
  steadyOutputPerWorker: number
  educationBudgetPerChild: number
}

/**
 * Evaluates steady-state capital per worker under Solow capital dilution:
 * k* = (s * A / (delta + n))^(1 / (1 - alpha))
 */
export function calculateCapitalDilution(
  popGrowthPct: number,
  savingRatePct = 20,
  totalEducationBudget = 10000
): CapitalDilutionResult {
  const n = Math.max(0, popGrowthPct) / 100
  const s = Math.max(0.05, savingRatePct / 100)
  const delta = 0.05
  const aEff = 10
  const alpha = 0.35

  const kStar = Math.pow((s * aEff) / (delta + n), 1 / (1 - alpha))
  const yStar = aEff * Math.pow(kStar, alpha)

  // School-age cohort index grows with population growth rate
  const cohortSize = 10 * Math.pow(1 + n, 20)
  const educationBudgetPerChild = totalEducationBudget / cohortSize

  return {
    popGrowthPct,
    doublingYears: calculateRuleOf70(popGrowthPct),
    steadyCapitalPerWorker: Number(kStar.toFixed(1)),
    steadyOutputPerWorker: Number(yStar.toFixed(1)),
    educationBudgetPerChild: Math.round(educationBudgetPerChild)
  }
}

export interface KremerRegion {
  id: string
  regionZh: string
  regionEn: string
  relativePopulationScore: number
  techLevelScore: number
  statusBy1500: string
}

export const KREMER_REGIONS: KremerRegion[] = [
  {
    id: 'eurasia-africa',
    regionZh: '歐亞非舊大陸',
    regionEn: 'Eurasia-Africa',
    relativePopulationScore: 100,
    techLevelScore: 100,
    statusBy1500: '人口最龐大、交流最廣，發展出冶金、印刷、航海與複雜農業文明。'
  },
  {
    id: 'americas',
    regionZh: '美洲大陸',
    regionEn: 'The Americas',
    relativePopulationScore: 55,
    techLevelScore: 68,
    statusBy1500: '孕育阿茲特克與馬雅文明，擁有天文曆法與大型城市，但整體技術進程略晚於歐亞非。'
  },
  {
    id: 'australia',
    regionZh: '澳洲大陸',
    regionEn: 'Australia',
    relativePopulationScore: 18,
    techLevelScore: 30,
    statusBy1500: '人口密度較低，至 1500 年仍以狩獵採集與基礎工具為主。'
  },
  {
    id: 'tasmania',
    regionZh: '塔斯馬尼亞島',
    regionEn: 'Tasmania',
    relativePopulationScore: 6,
    techLevelScore: 12,
    statusBy1500: '與澳洲本島隔絕數千年，人口僅數千人，甚至失傳了生火與多數骨器、石器技術。'
  },
  {
    id: 'flinders',
    regionZh: '弗林德斯島',
    regionEn: 'Flinders Island',
    relativePopulationScore: 2,
    techLevelScore: 2,
    statusBy1500: '人口規模最小、創新機會最低，約於西元前 3000 年技術退化並完全滅絕。'
  }
]

export function formatCurrencyUsd(value: number): string {
  return `$${Math.round(value).toLocaleString('en-US')}`
}
