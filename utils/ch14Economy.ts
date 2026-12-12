export interface CompetitiveRevenueRow {
  q: number
  price: number
  tr: number
  ar: number
  mr: number
}

export interface VacaProfitRow {
  q: number
  tr: number
  tc: number
  fc: number
  vc: number
  profit: number
  mr: number | null
  mc: number | null
  changeInProfit: number | null
  action: 'start' | 'increase' | 'optimal' | 'decrease'
}

export interface VacaProfitSummary {
  price: number
  rows: VacaProfitRow[]
  maxProfit: number
  optimalQuantities: number[]
}

export interface ContinuousFirmParams {
  /** Cubic coefficient a in VC(q) = a*q^3 - b*q^2 + c*q */
  a: number
  /** Quadratic coefficient b in VC(q) = a*q^3 - b*q^2 + c*q */
  b: number
  /** Linear coefficient c in VC(q) = a*q^3 - b*q^2 + c*q */
  c: number
  /** Fixed cost FC */
  fc: number
}

export interface FirmCostPoint {
  q: number
  fc: number
  vc: number
  tc: number
  afc: number
  avc: number
  atc: number
  mc: number
}

export type FirmDecisionRegime = 'profit' | 'breakeven' | 'sr-operate-lr-exit' | 'shutdown'

export interface FirmOptimalDecision {
  price: number
  optimalQ: number
  mcAtOptimal: number
  avcAtOptimal: number
  atcAtOptimal: number
  tr: number
  vc: number
  tc: number
  profitIfProduce: number
  profitIfShutdown: number
  shouldProduceSR: boolean
  shouldStayLR: boolean
  regime: FirmDecisionRegime
  shutdownPrice: number
  shutdownQ: number
  breakEvenPrice: number
  efficientScaleQ: number
}

export interface MovieTicketResult {
  movieValue: number
  ticketPrice: number
  lostTicketCost: number
  shouldBuyAnother: boolean
  marginalNetBenefit: number
  totalSpentIfBuy: number
  sunkCostIgnored: number
}

export interface RestaurantLunchResult {
  lunchRevenue: number
  variableCost: number
  fixedRent: number
  profitIfOpen: number
  profitIfClosed: number
  contributionMargin: number
  shouldOpen: boolean
}

export interface ZeroProfitBreakdown {
  totalRevenue: number
  explicitCosts: number
  investedCapital: number
  interestRatePct: number
  forgoneInterest: number
  forgoneWage: number
  implicitCosts: number
  totalEconomicCost: number
  accountingProfit: number
  economicProfit: number
}

export interface DemandShiftStage {
  stage: 'initial' | 'short-run' | 'long-run'
  marketPrice: number
  marketQuantity: number
  firmCount: number
  firmQuantity: number
  firmAtc: number
  firmProfit: number
}

export interface DemandShiftDynamics {
  demandShift: number
  initial: DemandShiftStage
  shortRun: DemandShiftStage
  longRun: DemandShiftStage
}

export interface PainterProfile {
  id: string
  name: string
  atc: number
  capacityRooms: number
  trait: string
}

export interface PainterMarketEntry extends PainterProfile {
  active: boolean
  isMarginal: boolean
  weeklyProfit: number
}

export interface HeterogeneousMarketResult {
  price: number
  entries: PainterMarketEntry[]
  activeCount: number
  totalRoomsSupplied: number
  marginalFirmName: string | null
  totalIndustryProfit: number
}

/**
 * Default Vaca Family Dairy Farm cost schedule (Q = 0..8 gallons, FC = $3).
 */
export const VACA_TOTAL_COSTS: readonly number[] = [3, 5, 8, 12, 17, 23, 30, 38, 47]
export const VACA_FIXED_COST = 3

/**
 * Default continuous competitive firm parameters:
 *   VC(q) = 0.05q^3 - 0.6q^2 + 5q, FC = 40
 *   MC(q) = 0.15q^2 - 1.2q + 5
 *   AVC(q) = 0.05q^2 - 0.6q + 5  -> min AVC = $3.20 at q = 6
 *   ATC(q) = AVC(q) + 40/q       -> min ATC = $8.00 at q = 10 (efficient scale)
 */
export const DEFAULT_FIRM_PARAMS: ContinuousFirmParams = {
  a: 0.05,
  b: 0.6,
  c: 5,
  fc: 40
}

export const PAINTER_PROFILES: readonly PainterProfile[] = [
  { id: 'anna', name: '安娜（專業快手）', atc: 25, capacityRooms: 10, trait: '動作俐落、自備高效率噴槍' },
  { id: 'ben', name: '阿班（經驗師傅）', atc: 35, capacityRooms: 10, trait: '熟練度高、機會成本中等' },
  { id: 'claire', name: '小晴（兼職接案）', atc: 45, capacityRooms: 10, trait: '平常有室內設計兼職' },
  { id: 'david', name: '大衛（跨行轉職）', atc: 55, capacityRooms: 10, trait: '放棄原本高薪行政工作' },
  { id: 'eva', name: '伊娃（高機會成本）', atc: 65, capacityRooms: 10, trait: '原為軟體工程師，轉行門檻高' }
]

function roundCh14(value: number, decimals = 2): number {
  const factor = 10 ** decimals
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor
  return Object.is(rounded, -0) ? 0 : rounded
}

export function formatCh14Currency(value: number, decimals = 0): string {
  const rounded = roundCh14(value, decimals)
  const absFormatted = Math.abs(rounded).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })
  if (rounded < 0) return `-$${absFormatted}`
  return `$${absFormatted}`
}

/**
 * Competitive firm revenue table: P = AR = MR for any given market price.
 */
export function computeCompetitiveRevenueTable(price = 6, maxQty = 8): CompetitiveRevenueRow[] {
  const rows: CompetitiveRevenueRow[] = []
  for (let q = 1; q <= maxQty; q++) {
    const tr = roundCh14(price * q, 2)
    rows.push({
      q,
      price: roundCh14(price, 2),
      tr,
      ar: roundCh14(price, 2),
      mr: roundCh14(price, 2)
    })
  }
  return rows
}

/**
 * Vaca Family Dairy Farm discrete profit maximization table.
 */
export function computeVacaProfitTable(price = 6): VacaProfitSummary {
  const rawRows: VacaProfitRow[] = VACA_TOTAL_COSTS.map((tc, q) => {
    const tr = roundCh14(price * q, 2)
    const vc = tc - VACA_FIXED_COST
    const profit = roundCh14(tr - tc, 2)
    const mr = q === 0 ? null : roundCh14(price, 2)
    const mc = q === 0 ? null : roundCh14(tc - VACA_TOTAL_COSTS[q - 1]!, 2)
    const changeInProfit = mr !== null && mc !== null ? roundCh14(mr - mc, 2) : null

    let action: VacaProfitRow['action'] = 'start'
    if (changeInProfit !== null) {
      if (changeInProfit > 0) action = 'increase'
      else if (changeInProfit === 0) action = 'optimal'
      else action = 'decrease'
    }

    return {
      q,
      tr,
      tc,
      fc: VACA_FIXED_COST,
      vc,
      profit,
      mr,
      mc,
      changeInProfit,
      action
    }
  })

  const maxProfit = Math.max(...rawRows.map((r) => r.profit))
  const optimalQuantities = rawRows.filter((r) => Math.abs(r.profit - maxProfit) < 1e-6).map((r) => r.q)

  return {
    price: roundCh14(price, 2),
    rows: rawRows,
    maxProfit: roundCh14(maxProfit, 2),
    optimalQuantities
  }
}

/**
 * Evaluate continuous firm costs at positive quantity q.
 */
export function evaluateFirmCostAt(q: number, params: ContinuousFirmParams = DEFAULT_FIRM_PARAMS): FirmCostPoint {
  const safeQ = Math.max(0.01, q)
  const { a, b, c, fc } = params
  const vc = a * safeQ ** 3 - b * safeQ ** 2 + c * safeQ
  const tc = fc + vc
  const afc = fc / safeQ
  const avc = a * safeQ ** 2 - b * safeQ + c
  const atc = avc + afc
  const mc = 3 * a * safeQ ** 2 - 2 * b * safeQ + c

  return {
    q: roundCh14(safeQ, 3),
    fc: roundCh14(fc, 2),
    vc: roundCh14(vc, 2),
    tc: roundCh14(tc, 2),
    afc: roundCh14(afc, 2),
    avc: roundCh14(avc, 2),
    atc: roundCh14(atc, 2),
    mc: roundCh14(mc, 2)
  }
}

/**
 * Compute key thresholds (shutdown point and efficient scale / break-even point).
 */
export function getFirmKeyThresholds(params: ContinuousFirmParams = DEFAULT_FIRM_PARAMS): {
  mcMinQ: number
  shutdownQ: number
  shutdownPrice: number
  efficientScaleQ: number
  breakEvenPrice: number
} {
  const { a, b, c, fc } = params
  const mcMinQ = b / (3 * a)
  const shutdownQ = b / (2 * a)
  const shutdownPrice = a * shutdownQ ** 2 - b * shutdownQ + c

  // Solve ATC'(q) = 2a*q - b - fc/q^2 = 0  =>  2a*q^3 - b*q^2 - fc = 0 for q > shutdownQ
  let lo = shutdownQ
  let hi = Math.max(shutdownQ * 4, 20)
  while (2 * a * hi ** 3 - b * hi ** 2 - fc < 0) {
    hi *= 2
  }
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    if (2 * a * mid ** 3 - b * mid ** 2 - fc < 0) {
      lo = mid
    } else {
      hi = mid
    }
  }
  const efficientScaleQ = (lo + hi) / 2
  const breakEvenPrice = a * efficientScaleQ ** 2 - b * efficientScaleQ + c + fc / efficientScaleQ

  return {
    mcMinQ: roundCh14(mcMinQ, 3),
    shutdownQ: roundCh14(shutdownQ, 3),
    shutdownPrice: roundCh14(shutdownPrice, 2),
    efficientScaleQ: roundCh14(efficientScaleQ, 3),
    breakEvenPrice: roundCh14(breakEvenPrice, 2)
  }
}

/**
 * Invert the upward-sloping branch of MC(q) = P (for q >= mcMinQ).
 */
export function solveQuantityOnMC(price: number, params: ContinuousFirmParams = DEFAULT_FIRM_PARAMS): number {
  const { a, b, c } = params
  const mcMinQ = b / (3 * a)
  const mcMinVal = 3 * a * mcMinQ ** 2 - 2 * b * mcMinQ + c
  if (price <= mcMinVal) return mcMinQ

  const disc = (2 * b) ** 2 - 12 * a * (c - price)
  const q = (2 * b + Math.sqrt(Math.max(0, disc))) / (6 * a)
  return q
}

/**
 * Full competitive firm decision at a given market price P.
 */
export function solveFirmOptimalDecision(
  price: number,
  params: ContinuousFirmParams = DEFAULT_FIRM_PARAMS
): FirmOptimalDecision {
  const { shutdownQ, shutdownPrice, efficientScaleQ, breakEvenPrice } = getFirmKeyThresholds(params)
  const qOnMC = solveQuantityOnMC(price, params)
  const costAtMC = evaluateFirmCostAt(qOnMC, params)

  const shouldProduceSR = price >= shutdownPrice - 1e-6
  const shouldStayLR = price >= breakEvenPrice - 1e-6

  const optimalQ = shouldProduceSR ? roundCh14(qOnMC, 2) : 0
  const tr = shouldProduceSR ? roundCh14(price * qOnMC, 2) : 0
  const vc = shouldProduceSR ? costAtMC.vc : 0
  const tc = shouldProduceSR ? costAtMC.tc : params.fc
  const profitIfProduce = roundCh14(price * qOnMC - costAtMC.tc, 2)
  const profitIfShutdown = roundCh14(-params.fc, 2)

  let regime: FirmDecisionRegime = 'profit'
  if (!shouldProduceSR) {
    regime = 'shutdown'
  } else if (Math.abs(price - breakEvenPrice) < 0.05) {
    regime = 'breakeven'
  } else if (price < breakEvenPrice) {
    regime = 'sr-operate-lr-exit'
  } else {
    regime = 'profit'
  }

  return {
    price: roundCh14(price, 2),
    optimalQ,
    mcAtOptimal: shouldProduceSR ? roundCh14(costAtMC.mc, 2) : 0,
    avcAtOptimal: shouldProduceSR ? roundCh14(costAtMC.avc, 2) : shutdownPrice,
    atcAtOptimal: shouldProduceSR ? roundCh14(costAtMC.atc, 2) : breakEvenPrice,
    tr,
    vc,
    tc,
    profitIfProduce,
    profitIfShutdown,
    shouldProduceSR,
    shouldStayLR,
    regime,
    shutdownPrice,
    shutdownQ,
    breakEvenPrice,
    efficientScaleQ
  }
}

/**
 * Generate smooth curve points for SVG plotting.
 */
export function generateFirmCurvePoints(
  minQ = 2,
  maxQ = 13.5,
  step = 0.25,
  params: ContinuousFirmParams = DEFAULT_FIRM_PARAMS
): FirmCostPoint[] {
  const points: FirmCostPoint[] = []
  for (let q = minQ; q <= maxQ + 1e-6; q += step) {
    points.push(evaluateFirmCostAt(q, params))
  }
  return points
}

/**
 * Sunk cost case 1: Lost movie ticket decision.
 */
export function evaluateMovieTicketDecision(
  movieValue = 15,
  ticketPrice = 10,
  lostTicketCost = 10
): MovieTicketResult {
  const marginalNetBenefit = roundCh14(movieValue - ticketPrice, 2)
  return {
    movieValue,
    ticketPrice,
    lostTicketCost,
    shouldBuyAnother: movieValue >= ticketPrice,
    marginalNetBenefit,
    totalSpentIfBuy: lostTicketCost + ticketPrice,
    sunkCostIgnored: lostTicketCost
  }
}

/**
 * Sunk cost case 2: Near-empty restaurant lunchtime decision.
 */
export function evaluateRestaurantLunch(
  lunchRevenue = 1800,
  variableCost = 1200,
  fixedRent = 3000
): RestaurantLunchResult {
  const profitIfOpen = roundCh14(lunchRevenue - variableCost - fixedRent, 2)
  const profitIfClosed = roundCh14(-fixedRent, 2)
  const contributionMargin = roundCh14(lunchRevenue - variableCost, 2)
  return {
    lunchRevenue,
    variableCost,
    fixedRent,
    profitIfOpen,
    profitIfClosed,
    contributionMargin,
    shouldOpen: lunchRevenue >= variableCost
  }
}

/**
 * Short-run market supply horizontal summation (linear individual supply q = 100 * P).
 */
export function computeShortRunMarketSupply(price: number, firmCount = 1000): {
  price: number
  firmCount: number
  firmQuantity: number
  marketQuantity: number
} {
  const firmQuantity = roundCh14(Math.max(0, 100 * price), 0)
  const marketQuantity = roundCh14(firmQuantity * firmCount, 0)
  return {
    price: roundCh14(price, 2),
    firmCount,
    firmQuantity,
    marketQuantity
  }
}

/**
 * Accounting profit vs. economic profit in zero-profit long-run equilibrium.
 */
export function computeZeroProfitBreakdown(
  totalRevenue = 200000,
  explicitCosts = 120000,
  investedCapital = 1000000,
  interestRatePct = 5,
  forgoneWage = 30000
): ZeroProfitBreakdown {
  const forgoneInterest = roundCh14(investedCapital * (interestRatePct / 100), 0)
  const implicitCosts = roundCh14(forgoneInterest + forgoneWage, 0)
  const totalEconomicCost = roundCh14(explicitCosts + implicitCosts, 0)
  const accountingProfit = roundCh14(totalRevenue - explicitCosts, 0)
  const economicProfit = roundCh14(totalRevenue - totalEconomicCost, 0)

  return {
    totalRevenue,
    explicitCosts,
    investedCapital,
    interestRatePct,
    forgoneInterest,
    forgoneWage,
    implicitCosts,
    totalEconomicCost,
    accountingProfit,
    economicProfit
  }
}

/**
 * Demand shift dynamics in short run and long run (using DEFAULT_FIRM_PARAMS).
 * Initial market: N = 100 firms, P = $8, q = 10, Q = 1,000.
 * Demand curve: Q_D(P) = (1800 + demandShift) - 100 * P.
 */
export function computeDemandShiftDynamics(
  demandShift = 400,
  params: ContinuousFirmParams = DEFAULT_FIRM_PARAMS
): DemandShiftDynamics {
  const { breakEvenPrice, efficientScaleQ, shutdownPrice } = getFirmKeyThresholds(params)
  const initialFirmCount = 100
  const baseSlope = 100
  const baseIntercept = initialFirmCount * efficientScaleQ + baseSlope * breakEvenPrice // 1800

  const initial: DemandShiftStage = {
    stage: 'initial',
    marketPrice: breakEvenPrice,
    marketQuantity: roundCh14(initialFirmCount * efficientScaleQ, 0),
    firmCount: initialFirmCount,
    firmQuantity: efficientScaleQ,
    firmAtc: breakEvenPrice,
    firmProfit: 0
  }

  // Short-run equilibrium: N fixed at 100, solve 100 * q_s(P) = (baseIntercept + demandShift) - 100 * P
  const shiftedIntercept = baseIntercept + demandShift
  let lo = shutdownPrice
  let hi = 25
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    const qs = initialFirmCount * solveQuantityOnMC(mid, params)
    const qd = shiftedIntercept - baseSlope * mid
    if (qs < qd) {
      lo = mid
    } else {
      hi = mid
    }
  }
  const srPrice = roundCh14((lo + hi) / 2, 2)
  const srFirmQ = roundCh14(solveQuantityOnMC(srPrice, params), 2)
  const srFirmCost = evaluateFirmCostAt(srFirmQ, params)
  const srFirmProfit = roundCh14((srPrice - srFirmCost.atc) * srFirmQ, 2)

  const shortRun: DemandShiftStage = {
    stage: 'short-run',
    marketPrice: srPrice,
    marketQuantity: roundCh14(initialFirmCount * srFirmQ, 0),
    firmCount: initialFirmCount,
    firmQuantity: srFirmQ,
    firmAtc: srFirmCost.atc,
    firmProfit: srFirmProfit
  }

  // Long-run equilibrium: P returns to breakEvenPrice = $8, Q = shiftedIntercept - 100*8
  const lrMarketQ = Math.max(100, roundCh14(shiftedIntercept - baseSlope * breakEvenPrice, 0))
  const lrFirmCount = roundCh14(lrMarketQ / efficientScaleQ, 0)

  const longRun: DemandShiftStage = {
    stage: 'long-run',
    marketPrice: breakEvenPrice,
    marketQuantity: lrMarketQ,
    firmCount: lrFirmCount,
    firmQuantity: efficientScaleQ,
    firmAtc: breakEvenPrice,
    firmProfit: 0
  }

  return {
    demandShift,
    initial,
    shortRun,
    longRun
  }
}

/**
 * Evaluate heterogeneous-cost painter market at a given market price P.
 */
export function evaluateHeterogeneousPainters(
  price: number,
  profiles: readonly PainterProfile[] = PAINTER_PROFILES
): HeterogeneousMarketResult {
  const activeProfiles = profiles.filter((p) => price >= p.atc)
  const highestActiveAtc = activeProfiles.length > 0 ? Math.max(...activeProfiles.map((p) => p.atc)) : null

  const entries: PainterMarketEntry[] = profiles.map((p) => {
    const active = price >= p.atc
    const isMarginal = active && highestActiveAtc !== null && p.atc === highestActiveAtc
    const weeklyProfit = active ? roundCh14((price - p.atc) * p.capacityRooms, 2) : 0
    return {
      ...p,
      active,
      isMarginal,
      weeklyProfit
    }
  })

  const activeEntries = entries.filter((e) => e.active)
  const marginalEntry = activeEntries.find((e) => e.isMarginal) ?? null

  return {
    price: roundCh14(price, 2),
    entries,
    activeCount: activeEntries.length,
    totalRoomsSupplied: activeEntries.reduce((sum, e) => sum + e.capacityRooms, 0),
    marginalFirmName: marginalEntry ? marginalEntry.name : null,
    totalIndustryProfit: roundCh14(
      activeEntries.reduce((sum, e) => sum + e.weeklyProfit, 0),
      2
    )
  }
}

/**
 * Scarce farmland long-run supply price as industry output grows.
 */
export function computeScarceLandLongRunPrice(marketQuantity: number, baseMinAtc = 8, landSlope = 0.004): number {
  return roundCh14(baseMinAtc + landSlope * Math.max(0, marketQuantity - 1000), 2)
}

/**
 * Textbook Problem 5 (Ball Bearings, Inc.) exact verification helper.
 */
export function evaluateBallBearings(price = 50): {
  rows: Array<{ q: number; fc: number; vc: number; tc: number; afc: number | null; avc: number | null; atc: number | null; mc: number | null; profit: number }>
  bestQ: number
  bestProfit: number
  shutdownProfit: number
  q1Profit: number
} {
  const fc = 100
  const vcs = [0, 50, 70, 90, 140, 200, 360]
  const rows = vcs.map((vc, q) => {
    const tc = fc + vc
    const profit = price * q - tc
    return {
      q,
      fc,
      vc,
      tc,
      afc: q === 0 ? null : roundCh14(fc / q, 2),
      avc: q === 0 ? null : roundCh14(vc / q, 2),
      atc: q === 0 ? null : roundCh14(tc / q, 2),
      mc: q === 0 ? null : roundCh14(vc - vcs[q - 1]!, 2),
      profit
    }
  })
  const bestRow = rows.reduce((best, cur) => (cur.profit > best.profit ? cur : best), rows[0]!)
  return {
    rows,
    bestQ: bestRow.q,
    bestProfit: bestRow.profit,
    shutdownProfit: rows[0]!.profit,
    q1Profit: rows[1]!.profit
  }
}

/**
 * Textbook Problem 10 (Ectenia Apple Pies) exact verification helper.
 */
export function evaluateEcteniaApplePies(): {
  schedule: Array<{ q: number; mc: number; tc: number; atc: number }>
  shortRunAt11: { price: number; marketQ: number; firmQ: number; firmCount: number; firmProfit: number }
  longRunEquilibrium: { price: number; firmQ: number; marketQ: number; firmCount: number; firmProfit: number }
} {
  const fc = 9
  const mcs = [2, 4, 6, 8, 10, 12]
  let runningTc = fc
  const schedule = mcs.map((mc, idx) => {
    const q = idx + 1
    runningTc += mc
    return {
      q,
      mc,
      tc: runningTc,
      atc: roundCh14(runningTc / q, 2)
    }
  })

  // At P = 11: market Qd = 200; firm produces up to MC <= 11 => q = 5 (MC=10, TC=39)
  const srFirmQ = 5
  const srTc = schedule[srFirmQ - 1]!.tc
  const srMarketQ = 200
  const srFirmCount = srMarketQ / srFirmQ
  const srProfit = 11 * srFirmQ - srTc

  // Long-run equilibrium: min ATC = $7 at q = 3 (TC = 21, MC = 6 < 7 < 8)
  const minAtcRow = schedule.reduce((best, cur) => (cur.atc < best.atc ? cur : best), schedule[0]!)
  const lrPrice = minAtcRow.atc // $7
  const lrFirmQ = minAtcRow.q // 3
  const lrMarketQ = (13 - lrPrice) * 100 // 600 pies
  const lrFirmCount = lrMarketQ / lrFirmQ // 200 producers

  return {
    schedule,
    shortRunAt11: {
      price: 11,
      marketQ: srMarketQ,
      firmQ: srFirmQ,
      firmCount: srFirmCount,
      firmProfit: srProfit
    },
    longRunEquilibrium: {
      price: lrPrice,
      firmQ: lrFirmQ,
      marketQ: lrMarketQ,
      firmCount: lrFirmCount,
      firmProfit: 0
    }
  }
}
