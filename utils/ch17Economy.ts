export interface WaterDemandRow {
  quantity: number
  price: number
  totalRevenue: number
}

export const WATER_DEMAND_DEFAULTS = {
  intercept: 120,
  slope: 1,
  marginalCost: 0
} as const

export const WATER_DEMAND_SCHEDULE: WaterDemandRow[] = Array.from({ length: 13 }, (_, idx) => {
  const quantity = idx * 10
  const price = WATER_DEMAND_DEFAULTS.intercept - WATER_DEMAND_DEFAULTS.slope * quantity
  return {
    quantity,
    price,
    totalRevenue: quantity * price
  }
})

export interface DuopolyOutcome {
  q1: number
  q2: number
  totalQ: number
  price: number
  profit1: number
  profit2: number
  totalProfit: number
  consumerSurplus: number
  deadweightLoss: number
  bestResponse1: number
  bestResponse2: number
  isNashEquilibrium: boolean
  isCartelOutcome: boolean
  isCompetitiveOutcome: boolean
}

export function computeDuopolyOutcome(
  q1: number,
  q2: number,
  intercept: number = WATER_DEMAND_DEFAULTS.intercept,
  slope: number = WATER_DEMAND_DEFAULTS.slope,
  marginalCost: number = WATER_DEMAND_DEFAULTS.marginalCost
): DuopolyOutcome {
  const safeQ1 = Math.max(0, q1)
  const safeQ2 = Math.max(0, q2)
  const totalQ = safeQ1 + safeQ2
  const price = Math.max(0, intercept - slope * totalQ)
  const profit1 = (price - marginalCost) * safeQ1
  const profit2 = (price - marginalCost) * safeQ2
  const totalProfit = profit1 + profit2

  const maxMarketQ = intercept / slope
  const effectiveQ = Math.min(totalQ, maxMarketQ)
  const consumerSurplus = 0.5 * Math.max(0, intercept - price) * effectiveQ

  const competitiveQ = Math.max(0, (intercept - marginalCost) / slope)
  const deadweightLoss =
    price > marginalCost
      ? 0.5 * (price - marginalCost) * Math.max(0, competitiveQ - totalQ)
      : 0

  const bestResponse1 = Math.max(0, (intercept - marginalCost - slope * safeQ2) / (2 * slope))
  const bestResponse2 = Math.max(0, (intercept - marginalCost - slope * safeQ1) / (2 * slope))

  const monopolyQ = competitiveQ / 2
  const isNashEquilibrium =
    Math.abs(safeQ1 - bestResponse1) < 1e-6 && Math.abs(safeQ2 - bestResponse2) < 1e-6
  const isCartelOutcome = Math.abs(totalQ - monopolyQ) < 1e-6
  const isCompetitiveOutcome = Math.abs(totalQ - competitiveQ) < 1e-6

  return {
    q1: safeQ1,
    q2: safeQ2,
    totalQ,
    price,
    profit1,
    profit2,
    totalProfit,
    consumerSurplus,
    deadweightLoss,
    bestResponse1,
    bestResponse2,
    isNashEquilibrium,
    isCartelOutcome,
    isCompetitiveOutcome
  }
}

export interface NFirmOligopolyOutcome {
  n: number
  firmQ: number
  totalQ: number
  price: number
  firmProfit: number
  totalProfit: number
  consumerSurplus: number
  deadweightLoss: number
  monopolyQ: number
  monopolyPrice: number
  competitiveQ: number
  competitivePrice: number
  outputEffect: number
  priceEffect: number
  quantityShareOfCompetitivePct: number
  priceShareOfMonopolyPct: number
}

export function computeNFirmOligopoly(
  n: number,
  intercept: number = WATER_DEMAND_DEFAULTS.intercept,
  slope: number = WATER_DEMAND_DEFAULTS.slope,
  marginalCost: number = WATER_DEMAND_DEFAULTS.marginalCost
): NFirmOligopolyOutcome {
  const safeN = Math.max(1, Math.round(n))
  const competitiveQ = (intercept - marginalCost) / slope
  const monopolyQ = competitiveQ / 2
  const monopolyPrice = (intercept + marginalCost) / 2

  const firmQ = (intercept - marginalCost) / (slope * (safeN + 1))
  const totalQ = firmQ * safeN
  const price = (intercept + safeN * marginalCost) / (safeN + 1)
  const firmProfit = (price - marginalCost) * firmQ
  const totalProfit = firmProfit * safeN
  const consumerSurplus = 0.5 * (intercept - price) * totalQ
  const deadweightLoss = 0.5 * (price - marginalCost) * (competitiveQ - totalQ)

  // At symmetric Cournot equilibrium, marginal output effect (P - MC) exactly equals price effect (b * q_i).
  const outputEffect = price - marginalCost
  const priceEffect = slope * firmQ

  return {
    n: safeN,
    firmQ,
    totalQ,
    price,
    firmProfit,
    totalProfit,
    consumerSurplus,
    deadweightLoss,
    monopolyQ,
    monopolyPrice,
    competitiveQ,
    competitivePrice: marginalCost,
    outputEffect,
    priceEffect,
    quantityShareOfCompetitivePct: (totalQ / competitiveQ) * 100,
    priceShareOfMonopolyPct: monopolyPrice > 0 ? (price / monopolyPrice) * 100 : 0
  }
}

export interface MarginalEffectAnalysis {
  currentPrice: number
  outputEffect: number
  priceEffect: number
  netMarginalProfit: number
  recommendation: 'expand' | 'contract' | 'hold'
}

export function computeMarginalEffects(
  firmQ: number,
  totalQ: number,
  intercept: number = WATER_DEMAND_DEFAULTS.intercept,
  slope: number = WATER_DEMAND_DEFAULTS.slope,
  marginalCost: number = WATER_DEMAND_DEFAULTS.marginalCost
): MarginalEffectAnalysis {
  const currentPrice = Math.max(0, intercept - slope * totalQ)
  const outputEffect = currentPrice - marginalCost
  const priceEffect = slope * Math.max(0, firmQ)
  const netMarginalProfit = outputEffect - priceEffect

  let recommendation: 'expand' | 'contract' | 'hold' = 'hold'
  if (netMarginalProfit > 1e-6) {
    recommendation = 'expand'
  } else if (netMarginalProfit < -1e-6) {
    recommendation = 'contract'
  }

  return {
    currentPrice,
    outputEffect,
    priceEffect,
    netMarginalProfit,
    recommendation
  }
}

export interface PayoffPair {
  row: number
  col: number
}

export type Matrix2x2 = [[PayoffPair, PayoffPair], [PayoffPair, PayoffPair]]

export interface Game2x2Analysis {
  rowBestResponseForCol: [0 | 1 | 'both', 0 | 1 | 'both']
  colBestResponseForRow: [0 | 1 | 'both', 0 | 1 | 'both']
  rowDominantStrategy: 0 | 1 | null
  colDominantStrategy: 0 | 1 | null
  nashEquilibria: Array<[0 | 1, 0 | 1]>
}

export function analyzeGame2x2(matrix: Matrix2x2): Game2x2Analysis {
  const rowBR = (colIdx: 0 | 1): 0 | 1 | 'both' => {
    const r0 = matrix[0][colIdx].row
    const r1 = matrix[1][colIdx].row
    if (r0 > r1) return 0
    if (r1 > r0) return 1
    return 'both'
  }

  const colBR = (rowIdx: 0 | 1): 0 | 1 | 'both' => {
    const c0 = matrix[rowIdx][0].col
    const c1 = matrix[rowIdx][1].col
    if (c0 > c1) return 0
    if (c1 > c0) return 1
    return 'both'
  }

  const rowBestResponseForCol: [0 | 1 | 'both', 0 | 1 | 'both'] = [rowBR(0), rowBR(1)]
  const colBestResponseForRow: [0 | 1 | 'both', 0 | 1 | 'both'] = [colBR(0), colBR(1)]

  const rowDominantStrategy: 0 | 1 | null =
    rowBestResponseForCol[0] === 0 && rowBestResponseForCol[1] === 0
      ? 0
      : rowBestResponseForCol[0] === 1 && rowBestResponseForCol[1] === 1
        ? 1
        : null

  const colDominantStrategy: 0 | 1 | null =
    colBestResponseForRow[0] === 0 && colBestResponseForRow[1] === 0
      ? 0
      : colBestResponseForRow[0] === 1 && colBestResponseForRow[1] === 1
        ? 1
        : null

  const nashEquilibria: Array<[0 | 1, 0 | 1]> = []
  const indices: Array<0 | 1> = [0, 1]
  for (const r of indices) {
    for (const c of indices) {
      const rowIsBest = rowBestResponseForCol[c] === r || rowBestResponseForCol[c] === 'both'
      const colIsBest = colBestResponseForRow[r] === c || colBestResponseForRow[r] === 'both'
      if (rowIsBest && colIsBest) {
        nashEquilibria.push([r, c])
      }
    }
  }

  return {
    rowBestResponseForCol,
    colBestResponseForRow,
    rowDominantStrategy,
    colDominantStrategy,
    nashEquilibria
  }
}

export interface RepeatedWeekPoint {
  week: number
  coopWeekly: number
  defectWeekly: number
  coopCumulative: number
  defectCumulative: number
  diffCoopMinusDefect: number
}

export interface GrimTriggerSimulation {
  points: RepeatedWeekPoint[]
  finalCoopCumulative: number
  finalDefectCumulative: number
  breakEvenWeek: number | null
  cooperationWins: boolean
}

export function simulateGrimTriggerComparison(
  weeks: number,
  coopPayoff: number = 1800,
  defectPayoff: number = 2000,
  punishPayoff: number = 1600
): GrimTriggerSimulation {
  const safeWeeks = Math.max(1, Math.min(24, Math.round(weeks)))
  const points: RepeatedWeekPoint[] = []
  let coopCumulative = 0
  let defectCumulative = 0
  let breakEvenWeek: number | null = null

  for (let week = 1; week <= safeWeeks; week++) {
    const coopWeekly = coopPayoff
    const defectWeekly = week === 1 ? defectPayoff : punishPayoff
    coopCumulative += coopWeekly
    defectCumulative += defectWeekly
    const diffCoopMinusDefect = coopCumulative - defectCumulative

    if (breakEvenWeek === null && coopCumulative >= defectCumulative) {
      breakEvenWeek = week
    }

    points.push({
      week,
      coopWeekly,
      defectWeekly,
      coopCumulative,
      defectCumulative,
      diffCoopMinusDefect
    })
  }

  return {
    points,
    finalCoopCumulative: coopCumulative,
    finalDefectCumulative: defectCumulative,
    breakEvenWeek,
    cooperationWins: coopCumulative > defectCumulative
  }
}

export type RepeatedMove = 'cooperate' | 'defect'
export type AiStrategyId = 'tit-for-tat' | 'grim-trigger' | 'always-cooperate' | 'always-defect'

export function getAiStrategyMove(
  strategy: AiStrategyId,
  playerHistory: RepeatedMove[]
): RepeatedMove {
  if (strategy === 'always-cooperate') return 'cooperate'
  if (strategy === 'always-defect') return 'defect'
  if (playerHistory.length === 0) return 'cooperate'
  if (strategy === 'grim-trigger') {
    return playerHistory.includes('defect') ? 'defect' : 'cooperate'
  }
  // tit-for-tat: mirror opponent's previous round
  return playerHistory[playerHistory.length - 1]
}

export function computeRepeatedRoundPayoff(
  playerMove: RepeatedMove,
  aiMove: RepeatedMove
): { playerProfit: number; aiProfit: number; marketPrice: number; totalGallons: number } {
  if (playerMove === 'cooperate' && aiMove === 'cooperate') {
    return { playerProfit: 1800, aiProfit: 1800, marketPrice: 60, totalGallons: 60 }
  }
  if (playerMove === 'defect' && aiMove === 'cooperate') {
    return { playerProfit: 2000, aiProfit: 1500, marketPrice: 50, totalGallons: 70 }
  }
  if (playerMove === 'cooperate' && aiMove === 'defect') {
    return { playerProfit: 1500, aiProfit: 2000, marketPrice: 50, totalGallons: 70 }
  }
  return { playerProfit: 1600, aiProfit: 1600, marketPrice: 40, totalGallons: 80 }
}

export interface PredatoryPricingResult {
  incumbentPassengers: number
  entrantPassengers: number
  incumbentLoss: number
  entrantLoss: number
  totalLoss: number
  incumbentLossSharePct: number
  lossRatioIncumbentToEntrant: number
}

export function computePredatoryPricing(
  incumbentSharePct: number = 80,
  lossPerTicket: number = 50,
  demandBoostPct: number = 25,
  entrantCutbackPct: number = 50,
  baselineTotalPassengers: number = 1000
): PredatoryPricingResult {
  const clampedShare = Math.max(50, Math.min(95, incumbentSharePct)) / 100
  const safeLoss = Math.max(1, lossPerTicket)
  const safeBoost = Math.max(0, demandBoostPct) / 100
  const safeCutback = Math.max(0, Math.min(90, entrantCutbackPct)) / 100

  const baselineEntrant = baselineTotalPassengers * (1 - clampedShare)
  const entrantPassengers = Math.round(baselineEntrant * (1 - safeCutback))
  const totalWarPassengers = Math.round(baselineTotalPassengers * (1 + safeBoost))
  const incumbentPassengers = Math.max(0, totalWarPassengers - entrantPassengers)

  const incumbentLoss = incumbentPassengers * safeLoss
  const entrantLoss = entrantPassengers * safeLoss
  const totalLoss = incumbentLoss + entrantLoss
  const incumbentLossSharePct = totalLoss > 0 ? (incumbentLoss / totalLoss) * 100 : 0
  const lossRatioIncumbentToEntrant = entrantLoss > 0 ? incumbentLoss / entrantLoss : Infinity

  return {
    incumbentPassengers,
    entrantPassengers,
    incumbentLoss,
    entrantLoss,
    totalLoss,
    incumbentLossSharePct,
    lossRatioIncumbentToEntrant
  }
}

export interface TyingWtpInput {
  cityAvengers: number
  cityHamlet: number
  countryAvengers: number
  countryHamlet: number
}

export interface TyingComparisonResult {
  separatePriceAvengers: number
  separatePriceHamlet: number
  separateRevenueAvengers: number
  separateRevenueHamlet: number
  separateTotalRevenue: number
  separateSalesCount: number
  bundlePrice: number
  bundleRevenue: number
  bundleSalesCount: number
  revenueGain: number
  isBundlingBetter: boolean
}

function optimizeSingleProductPrice(wtp1: number, wtp2: number): {
  price: number
  revenue: number
  buyers: number
} {
  const candidates = Array.from(new Set([wtp1, wtp2])).filter((p) => p >= 0)
  let bestPrice = 0
  let bestRevenue = -1
  let bestBuyers = 0

  for (const p of candidates) {
    const buyers = (wtp1 >= p ? 1 : 0) + (wtp2 >= p ? 1 : 0)
    const revenue = p * buyers
    if (revenue > bestRevenue || (revenue === bestRevenue && p > bestPrice)) {
      bestPrice = p
      bestRevenue = revenue
      bestBuyers = buyers
    }
  }

  return { price: bestPrice, revenue: Math.max(0, bestRevenue), buyers: bestBuyers }
}

export function computeTyingComparison(input: TyingWtpInput): TyingComparisonResult {
  const avengersOpt = optimizeSingleProductPrice(input.cityAvengers, input.countryAvengers)
  const hamletOpt = optimizeSingleProductPrice(input.cityHamlet, input.countryHamlet)

  const cityBundleWtp = input.cityAvengers + input.cityHamlet
  const countryBundleWtp = input.countryAvengers + input.countryHamlet
  const bundleOpt = optimizeSingleProductPrice(cityBundleWtp, countryBundleWtp)

  const separateTotalRevenue = avengersOpt.revenue + hamletOpt.revenue
  const revenueGain = bundleOpt.revenue - separateTotalRevenue

  return {
    separatePriceAvengers: avengersOpt.price,
    separatePriceHamlet: hamletOpt.price,
    separateRevenueAvengers: avengersOpt.revenue,
    separateRevenueHamlet: hamletOpt.revenue,
    separateTotalRevenue,
    separateSalesCount: avengersOpt.buyers + hamletOpt.buyers,
    bundlePrice: bundleOpt.price,
    bundleRevenue: bundleOpt.revenue,
    bundleSalesCount: bundleOpt.buyers,
    revenueGain,
    isBundlingBetter: revenueGain > 0
  }
}

export function formatCh17Currency(value: number): string {
  const rounded = Math.round(value)
  const sign = rounded < 0 ? '-' : ''
  return `${sign}$${Math.abs(rounded).toLocaleString('en-US')}`
}
