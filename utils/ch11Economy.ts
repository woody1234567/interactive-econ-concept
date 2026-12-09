export type GoodCategory = 'private' | 'club' | 'common' | 'public'

export interface GoodClassificationResult {
  category: GoodCategory
  labelZh: string
  labelEn: string
  externalityType: 'none' | 'positive' | 'negative'
  externalityLabelZh: string
  marketOutcomeZh: string
  colorToken: 'primary' | 'secondary' | 'error' | 'success'
}

export function classifyGood(excludable: boolean, rival: boolean): GoodClassificationResult {
  if (excludable && rival) {
    return {
      category: 'private',
      labelZh: '私有財',
      labelEn: 'Private Goods',
      externalityType: 'none',
      externalityLabelZh: '價格訊號清楚（一般無外部性）',
      marketOutcomeZh: '市場機能運作良好，均衡產量通常具效率。',
      colorToken: 'primary'
    }
  }
  if (excludable && !rival) {
    return {
      category: 'club',
      labelZh: '俱樂部財',
      labelEn: 'Club Goods',
      externalityType: 'none',
      externalityLabelZh: '可收費但多一人使用邊際成本極低',
      marketOutcomeZh: '常具自然獨占特性，業者可透過收費排除未付費者。',
      colorToken: 'secondary'
    }
  }
  if (!excludable && rival) {
    return {
      category: 'common',
      labelZh: '共有資源',
      labelEn: 'Common Resources',
      externalityType: 'negative',
      externalityLabelZh: '負向外部性（排擠他人使用）',
      marketOutcomeZh: '缺乏定價機制，自由市場下會過度使用（共有財悲劇）。',
      colorToken: 'error'
    }
  }
  return {
    category: 'public',
    labelZh: '公共財',
    labelEn: 'Public Goods',
    externalityType: 'positive',
    externalityLabelZh: '正向外部性（他人可免費受益）',
    marketOutcomeZh: '因搭便車問題，自由市場下供給不足甚至無人願意提供。',
    colorToken: 'success'
  }
}

export interface FireworksParams {
  residents: number
  valuePerResident: number
  cost: number
  ticketPrice: number
  freeRiderRate: number // 0 to 1
}

export interface FireworksResult {
  totalSocialBenefit: number
  netSocialSurplus: number
  sociallyEfficient: boolean
  willingBuyers: number
  freeRiders: number
  privateRevenue: number
  privateProfit: number
  privateProvides: boolean
  taxPerResident: number
  netGainPerResidentWithTax: number
  governmentImprovesWelfare: boolean
}

export function computeFireworksMarket(params: FireworksParams): FireworksResult {
  const residents = Math.max(1, Math.round(params.residents))
  const valuePerResident = Math.max(0, params.valuePerResident)
  const cost = Math.max(0, params.cost)
  const ticketPrice = Math.max(0, params.ticketPrice)
  const freeRiderRate = Math.min(1, Math.max(0, params.freeRiderRate))

  const totalSocialBenefit = residents * valuePerResident
  const netSocialSurplus = totalSocialBenefit - cost
  const sociallyEfficient = totalSocialBenefit > cost

  const willingBuyers =
    ticketPrice <= valuePerResident ? Math.round(residents * (1 - freeRiderRate)) : 0
  const freeRiders = residents - willingBuyers
  const privateRevenue = willingBuyers * ticketPrice
  const privateProfit = privateRevenue - cost
  const privateProvides = privateProfit >= 0

  const taxPerResident = cost / residents
  const netGainPerResidentWithTax = valuePerResident - taxPerResident
  const governmentImprovesWelfare = sociallyEfficient && netGainPerResidentWithTax > 0

  return {
    totalSocialBenefit,
    netSocialSurplus,
    sociallyEfficient,
    willingBuyers,
    freeRiders,
    privateRevenue,
    privateProfit,
    privateProvides,
    taxPerResident,
    netGainPerResidentWithTax,
    governmentImprovesWelfare
  }
}

export interface RoommateWtp {
  name: string
  wtp: number[] // 1st to 5th film
}

export const ROOMMATE_WTPS: RoommateWtp[] = [
  { name: 'Judd', wtp: [7, 6, 5, 4, 3] },
  { name: 'Joel', wtp: [5, 4, 3, 2, 1] },
  { name: 'Gus', wtp: [3, 2, 1, 0, 0] },
  { name: 'Tim', wtp: [2, 1, 0, 0, 0] }
]

export interface MovieStepRow {
  movieNumber: number
  marginalSocialBenefit: number
  marginalCost: number
  marginalSurplus: number
  cumulativeBenefit: number
  cumulativeCost: number
  cumulativeSurplus: number
  shouldRent: boolean
}

export interface RoommateOutcome {
  name: string
  totalBenefit: number
  equalCostShare: number
  netSurplus: number
}

export interface RoommateMoviesResult {
  rentalCost: number
  rows: MovieStepRow[]
  optimalMovies: number
  maxTotalSurplus: number
  equalSplitOutcomes: RoommateOutcome[]
}

export function computeRoommateMovies(rentalCost = 8): RoommateMoviesResult {
  const cost = Math.max(0, rentalCost)
  const filmCount = 5
  const rows: MovieStepRow[] = []
  let cumulativeBenefit = 0
  let cumulativeCost = 0
  let optimalMovies = 0

  for (let i = 0; i < filmCount; i++) {
    const msb = ROOMMATE_WTPS.reduce((sum, r) => sum + r.wtp[i], 0)
    const marginalSurplus = msb - cost
    cumulativeBenefit += msb
    cumulativeCost += cost
    const shouldRent = msb >= cost
    if (shouldRent) {
      optimalMovies = i + 1
    }
    rows.push({
      movieNumber: i + 1,
      marginalSocialBenefit: msb,
      marginalCost: cost,
      marginalSurplus,
      cumulativeBenefit,
      cumulativeCost,
      cumulativeSurplus: cumulativeBenefit - cumulativeCost,
      shouldRent
    })
  }

  const maxTotalSurplus = optimalMovies > 0 ? rows[optimalMovies - 1].cumulativeSurplus : 0
  const equalCostShare = (optimalMovies * cost) / ROOMMATE_WTPS.length

  const equalSplitOutcomes: RoommateOutcome[] = ROOMMATE_WTPS.map((r) => {
    let totalBenefit = 0
    for (let i = 0; i < optimalMovies; i++) {
      totalBenefit += r.wtp[i]
    }
    return {
      name: r.name,
      totalBenefit,
      equalCostShare,
      netSurplus: totalBenefit - equalCostShare
    }
  })

  return {
    rentalCost: cost,
    rows,
    optimalMovies,
    maxTotalSurplus,
    equalSplitOutcomes
  }
}

export interface TrafficLightParams {
  projectCost: number
  baselineRiskPct: number // e.g. 1.6
  postRiskPct: number // e.g. 1.1
  vslMillions: number // e.g. 10 ($10 million)
}

export interface TrafficLightResult {
  riskReductionPct: number
  riskReductionProb: number
  vslDollars: number
  expectedBenefit: number
  netBenefit: number
  benefitCostRatio: number
  approved: boolean
  breakEvenRiskReductionPct: number
  breakEvenVslMillions: number
}

export function computeTrafficLightCBA(params: TrafficLightParams): TrafficLightResult {
  const projectCost = Math.max(0, params.projectCost)
  const baselineRiskPct = Math.max(0, params.baselineRiskPct)
  const postRiskPct = Math.max(0, Math.min(baselineRiskPct, params.postRiskPct))
  const vslMillions = Math.max(0.1, params.vslMillions)
  const vslDollars = vslMillions * 1_000_000

  const riskReductionPct = Number((baselineRiskPct - postRiskPct).toFixed(4))
  const riskReductionProb = riskReductionPct / 100
  const expectedBenefit = riskReductionProb * vslDollars
  const netBenefit = expectedBenefit - projectCost
  const benefitCostRatio = projectCost > 0 ? expectedBenefit / projectCost : Infinity
  const approved = expectedBenefit >= projectCost
  const breakEvenRiskReductionPct = (projectCost / vslDollars) * 100
  const breakEvenVslMillions =
    riskReductionProb > 0 ? projectCost / (riskReductionProb * 1_000_000) : Infinity

  return {
    riskReductionPct,
    riskReductionProb,
    vslDollars,
    expectedBenefit,
    netBenefit,
    benefitCostRatio,
    approved,
    breakEvenRiskReductionPct,
    breakEvenVslMillions
  }
}

export const WIKNAM_TOTAL_POP_M = 5
export const WIKNAM_FARM_YIELD = 2
export const WIKNAM_MAX_LAKE_YIELD = 6

export interface WiknamState {
  lakeFishersM: number
  farmWorkersM: number
  lakeAvgCatch: number
  lakeMarginalProduct: number
  lakeTotalFishM: number
  farmTotalFishM: number
  totalFishM: number
  taxPerFisher: number
  afterTaxLakePay: number
  taxRevenueM: number
  rebatePerResident: number
  netIncomeLakeFisher: number
  netIncomeFarmWorker: number
  negativeExternalityPerFisher: number
}

export function computeWiknamState(lakeFishersM: number, taxPerFisher = 0): WiknamState {
  const n = Math.min(WIKNAM_TOTAL_POP_M, Math.max(0, lakeFishersM))
  const farmWorkersM = Number((WIKNAM_TOTAL_POP_M - n).toFixed(4))
  const lakeAvgCatch = Math.max(0, WIKNAM_MAX_LAKE_YIELD - n)
  const lakeMarginalProduct = WIKNAM_MAX_LAKE_YIELD - 2 * n
  const lakeTotalFishM = n * lakeAvgCatch
  const farmTotalFishM = farmWorkersM * WIKNAM_FARM_YIELD
  const totalFishM = lakeTotalFishM + farmTotalFishM

  const tax = Math.max(0, taxPerFisher)
  const afterTaxLakePay = lakeAvgCatch - tax
  const taxRevenueM = n * tax
  const rebatePerResident = taxRevenueM / WIKNAM_TOTAL_POP_M
  const netIncomeLakeFisher = afterTaxLakePay + rebatePerResident
  const netIncomeFarmWorker = WIKNAM_FARM_YIELD + rebatePerResident
  const negativeExternalityPerFisher = n

  return {
    lakeFishersM: n,
    farmWorkersM,
    lakeAvgCatch,
    lakeMarginalProduct,
    lakeTotalFishM,
    farmTotalFishM,
    totalFishM,
    taxPerFisher: tax,
    afterTaxLakePay,
    taxRevenueM,
    rebatePerResident,
    netIncomeLakeFisher,
    netIncomeFarmWorker,
    negativeExternalityPerFisher
  }
}

export function solveWiknamEquilibrium(taxPerFisher = 0): WiknamState {
  const tax = Math.max(0, taxPerFisher)
  // Equilibrium condition: 6 - N - T = 2  =>  N = 4 - T
  const equilibriumN = Math.min(WIKNAM_TOTAL_POP_M, Math.max(0, 4 - tax))
  return computeWiknamState(equilibriumN, tax)
}

export function getWiknamSchedule(): WiknamState[] {
  return [0, 1, 2, 3, 4, 5].map((n) => computeWiknamState(n, 0))
}

export interface CongestionPricingParams {
  tollDollars: number // e.g. 5.75
  timeSavedMinutes: number // e.g. 27
  hourlyValueOfTime: number // e.g. 20 ($/hr)
  rushHourDemandIndex: number // 20 to 100
}

export interface CongestionPricingResult {
  impliedHourlyCost: number
  timeSavingsValue: number
  netDriverBenefit: number
  worthPaying: boolean
  freeLaneSpeedMph: number
  tolledLaneSpeedMph: number
  freeLaneThroughputIdx: number
  tolledLaneThroughputIdx: number
}

export function computeCongestionPricing(params: CongestionPricingParams): CongestionPricingResult {
  const tollDollars = Math.max(0, params.tollDollars)
  const timeSavedMinutes = Math.max(0, params.timeSavedMinutes)
  const hourlyValueOfTime = Math.max(0, params.hourlyValueOfTime)
  const demand = Math.min(100, Math.max(20, params.rushHourDemandIndex))

  const hoursSaved = timeSavedMinutes / 60
  const impliedHourlyCost = hoursSaved > 0 ? tollDollars / hoursSaved : Infinity
  const timeSavingsValue = hoursSaved * hourlyValueOfTime
  const netDriverBenefit = timeSavingsValue - tollDollars
  const worthPaying = timeSavingsValue >= tollDollars

  // Free lane speed drops steeply under high rush-hour demand (hyper-congestion)
  const freeLaneSpeedMph = Math.round(Math.max(12, 62 - Math.max(0, demand - 30) * 0.72))
  // Dynamic tolling keeps managed lanes flowing at >= 45 mph
  const tollRelief = Math.min(35, tollDollars * 4.5)
  const tolledLaneSpeedMph = Math.round(
    Math.min(60, Math.max(45, freeLaneSpeedMph + tollRelief + 12))
  )

  // Throughput rises until congestion breaks down speed (around demand=65), then collapses
  const freeLaneThroughputIdx = Math.round(
    demand <= 65 ? 55 + (demand - 20) * 0.9 : Math.max(42, 95 - (demand - 65) * 1.4)
  )
  const tolledLaneThroughputIdx = Math.round(Math.min(100, Math.max(82, 84 + tollDollars * 2.2)))

  return {
    impliedHourlyCost,
    timeSavingsValue,
    netDriverBenefit,
    worthPaying,
    freeLaneSpeedMph,
    tolledLaneSpeedMph,
    freeLaneThroughputIdx,
    tolledLaneThroughputIdx
  }
}

export function formatCh11Currency(value: number, decimals = 0): string {
  const abs = Math.abs(value)
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })
  return value < 0 ? `-$${formatted}` : `$${formatted}`
}
