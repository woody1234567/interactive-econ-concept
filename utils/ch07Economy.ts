export interface DiscreteBuyer {
  id: string
  name: string
  wtp: number
}

export interface DiscreteBuyerOutcome extends DiscreteBuyer {
  status: 'buyer' | 'indifferent' | 'out'
  surplus: number
  rank: number
}

export interface BuyerAuctionResult {
  price: number
  outcomes: DiscreteBuyerOutcome[]
  quantityDemanded: number
  totalConsumerSurplus: number
  marginalBuyerName: string | null
}

export interface StepScheduleRow {
  priceRange: string
  participants: string
  quantity: number
}

export interface DiscreteSeller {
  id: string
  name: string
  cost: number
}

export interface DiscreteSellerOutcome extends DiscreteSeller {
  status: 'seller' | 'indifferent' | 'out'
  surplus: number
  rank: number
}

export interface SellerAuctionResult {
  price: number
  outcomes: DiscreteSellerOutcome[]
  quantitySupplied: number
  totalProducerSurplus: number
  marginalSellerName: string | null
}

export interface LinearDemandParams {
  intercept: number
  slope: number
}

export interface ConsumerSurplusChangeResult {
  p1: number
  p2: number
  q1: number
  q2: number
  cs1: number
  cs2: number
  deltaCS: number
  existingBuyersDelta: number
  newBuyersDelta: number
  direction: 'price-drop' | 'price-rise' | 'unchanged'
}

export interface LinearSupplyParams {
  intercept: number
  slope: number
}

export interface ProducerSurplusChangeResult {
  p1: number
  p2: number
  q1: number
  q2: number
  ps1: number
  ps2: number
  deltaPS: number
  existingSellersDelta: number
  newSellersDelta: number
  direction: 'price-rise' | 'price-drop' | 'unchanged'
}

export interface LinearMarketParams {
  demandIntercept: number
  demandSlope: number
  supplyIntercept: number
  supplySlope: number
}

export interface MarketEquilibriumResult {
  qEq: number
  pEq: number
  csEq: number
  psEq: number
  tsEq: number
}

export interface PlannerEvaluationResult {
  quantity: number
  equilibrium: MarketEquilibriumResult
  marginalValue: number
  marginalCost: number
  marginalNetBenefit: number
  totalSurplus: number
  welfareLoss: number
  status: 'underproduction' | 'efficient' | 'overproduction'
}

export interface ParkingPricingResult {
  hourlyRate: number
  occupancyPct: number
  vacantSpots: number
  avgSearchMinutes: number
  hourlyRevenuePer100Spots: number
  status: 'congested' | 'target-zone' | 'underutilized'
}

export interface OrganMarketResult {
  price: number
  quantityDemanded: number
  quantitySupplied: number
  shortage: number
  equilibriumPrice: number
  equilibriumQuantity: number
  isPriceCeilingActive: boolean
}

export interface DiscreteMarketEfficiencyResult {
  efficientQuantity: number
  matchedPairs: Array<{
    unit: number
    buyerName: string
    buyerWtp: number
    sellerName: string
    sellerCost: number
    unitSurplus: number
  }>
  maxTotalSurplus: number
}

export const DEFAULT_ALBUM_BUYERS: DiscreteBuyer[] = [
  { id: 'john', name: 'John', wtp: 100 },
  { id: 'paul', name: 'Paul', wtp: 80 },
  { id: 'george', name: 'George', wtp: 70 },
  { id: 'ringo', name: 'Ringo', wtp: 50 }
]

export const DEFAULT_PAINTER_SELLERS: DiscreteSeller[] = [
  { id: 'grandma', name: 'Grandma', cost: 500 },
  { id: 'georgia', name: 'Georgia', cost: 600 },
  { id: 'frida', name: 'Frida', cost: 800 },
  { id: 'mary', name: 'Mary', cost: 900 }
]

export const DEFAULT_LINEAR_DEMAND: LinearDemandParams = {
  intercept: 100,
  slope: 1
}

export const DEFAULT_LINEAR_SUPPLY: LinearSupplyParams = {
  intercept: 10,
  slope: 1
}

export const DEFAULT_TURKEY_MARKET: LinearMarketParams = {
  demandIntercept: 100,
  demandSlope: 1,
  supplyIntercept: 20,
  supplySlope: 1
}

function roundTo(value: number, digits = 2): number {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

export function formatCurrency(value: number, digits = 0): string {
  const rounded = roundTo(value, digits)
  const sign = rounded < 0 ? '-' : ''
  const absFormatted = Math.abs(rounded).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  })
  return `${sign}$${absFormatted}`
}

export function evaluateBuyerAuction(
  buyers: DiscreteBuyer[],
  price: number
): BuyerAuctionResult {
  const sorted = [...buyers].sort((a, b) => b.wtp - a.wtp)
  const outcomes: DiscreteBuyerOutcome[] = sorted.map((buyer, index) => {
    if (buyer.wtp > price) {
      return {
        ...buyer,
        status: 'buyer',
        surplus: roundTo(buyer.wtp - price, 2),
        rank: index + 1
      }
    }
    if (buyer.wtp === price) {
      return {
        ...buyer,
        status: 'indifferent',
        surplus: 0,
        rank: index + 1
      }
    }
    return {
      ...buyer,
      status: 'out',
      surplus: 0,
      rank: index + 1
    }
  })

  const strictBuyers = outcomes.filter((item) => item.status === 'buyer')
  const indifferent = outcomes.find((item) => item.status === 'indifferent')
  const totalConsumerSurplus = roundTo(
    strictBuyers.reduce((sum, item) => sum + item.surplus, 0),
    2
  )

  const marginalBuyerName = indifferent
    ? indifferent.name
    : strictBuyers.length > 0
      ? strictBuyers[strictBuyers.length - 1].name
      : null

  return {
    price,
    outcomes,
    quantityDemanded: strictBuyers.length,
    totalConsumerSurplus,
    marginalBuyerName
  }
}

export function getAuctionClearingPriceForUnits(
  buyers: DiscreteBuyer[],
  unitsAvailable: number
): number {
  const sorted = [...buyers].sort((a, b) => b.wtp - a.wtp)
  if (unitsAvailable <= 0) {
    return (sorted[0]?.wtp ?? 0) + 10
  }
  if (unitsAvailable < sorted.length) {
    return sorted[unitsAvailable].wtp
  }
  return Math.max(0, (sorted[sorted.length - 1]?.wtp ?? 0) - 10)
}

export function buildStepDemandSchedule(buyers: DiscreteBuyer[]): StepScheduleRow[] {
  const sorted = [...buyers].sort((a, b) => b.wtp - a.wtp)
  if (sorted.length === 0) return []

  const rows: StepScheduleRow[] = [
    {
      priceRange: `高於 $${sorted[0].wtp}`,
      participants: '無',
      quantity: 0
    }
  ]

  for (let i = 0; i < sorted.length; i++) {
    const activeNames = sorted
      .slice(0, i + 1)
      .map((b) => b.name)
      .join('、')
    const upper = sorted[i].wtp
    const lower = sorted[i + 1]?.wtp
    const priceRange =
      lower !== undefined ? `$${lower} 至 $${upper}` : `$${upper} 或以下`
    rows.push({
      priceRange,
      participants: activeNames,
      quantity: i + 1
    })
  }

  return rows
}

export function evaluateSellerAuction(
  sellers: DiscreteSeller[],
  price: number
): SellerAuctionResult {
  const sorted = [...sellers].sort((a, b) => a.cost - b.cost)
  const outcomes: DiscreteSellerOutcome[] = sorted.map((seller, index) => {
    if (seller.cost < price) {
      return {
        ...seller,
        status: 'seller',
        surplus: roundTo(price - seller.cost, 2),
        rank: index + 1
      }
    }
    if (seller.cost === price) {
      return {
        ...seller,
        status: 'indifferent',
        surplus: 0,
        rank: index + 1
      }
    }
    return {
      ...seller,
      status: 'out',
      surplus: 0,
      rank: index + 1
    }
  })

  const strictSellers = outcomes.filter((item) => item.status === 'seller')
  const indifferent = outcomes.find((item) => item.status === 'indifferent')
  const totalProducerSurplus = roundTo(
    strictSellers.reduce((sum, item) => sum + item.surplus, 0),
    2
  )

  const marginalSellerName = indifferent
    ? indifferent.name
    : strictSellers.length > 0
      ? strictSellers[strictSellers.length - 1].name
      : null

  return {
    price,
    outcomes,
    quantitySupplied: strictSellers.length,
    totalProducerSurplus,
    marginalSellerName
  }
}

export function getReverseAuctionClearingPriceForJobs(
  sellers: DiscreteSeller[],
  jobsAvailable: number
): number {
  const sorted = [...sellers].sort((a, b) => a.cost - b.cost)
  if (jobsAvailable <= 0) {
    return Math.max(0, (sorted[0]?.cost ?? 0) - 100)
  }
  if (jobsAvailable < sorted.length) {
    return sorted[jobsAvailable].cost
  }
  return (sorted[sorted.length - 1]?.cost ?? 0) + 100
}

export function buildStepSupplySchedule(sellers: DiscreteSeller[]): StepScheduleRow[] {
  const sorted = [...sellers].sort((a, b) => a.cost - b.cost)
  if (sorted.length === 0) return []

  const rows: StepScheduleRow[] = []
  for (let i = sorted.length - 1; i >= 0; i--) {
    const activeNames = sorted
      .slice(0, i + 1)
      .map((s) => s.name)
      .join('、')
    const lower = sorted[i].cost
    const upper = sorted[i + 1]?.cost
    const priceRange =
      upper !== undefined ? `$${lower} 至 $${upper}` : `$${lower} 或以上`
    rows.push({
      priceRange,
      participants: activeNames,
      quantity: i + 1
    })
  }

  rows.push({
    priceRange: `低於 $${sorted[0].cost}`,
    participants: '無',
    quantity: 0
  })

  return rows
}

export function quantityDemandedLinear(
  params: LinearDemandParams,
  price: number
): number {
  if (params.slope <= 0) return 0
  return Math.max(0, roundTo((params.intercept - price) / params.slope, 4))
}

export function consumerSurplusLinear(
  params: LinearDemandParams,
  price: number
): number {
  const q = quantityDemandedLinear(params, price)
  if (q <= 0) return 0
  return roundTo(0.5 * (params.intercept - price) * q, 2)
}

export function decomposeConsumerSurplusChange(
  params: LinearDemandParams,
  p1: number,
  p2: number
): ConsumerSurplusChangeResult {
  const q1 = quantityDemandedLinear(params, p1)
  const q2 = quantityDemandedLinear(params, p2)
  const cs1 = consumerSurplusLinear(params, p1)
  const cs2 = consumerSurplusLinear(params, p2)
  const deltaCS = roundTo(cs2 - cs1, 2)

  if (p2 === p1) {
    return {
      p1,
      p2,
      q1,
      q2,
      cs1,
      cs2,
      deltaCS: 0,
      existingBuyersDelta: 0,
      newBuyersDelta: 0,
      direction: 'unchanged'
    }
  }

  if (p2 < p1) {
    const existingBuyersDelta = roundTo((p1 - p2) * q1, 2)
    const newBuyersDelta = roundTo(0.5 * (p1 - p2) * (q2 - q1), 2)
    return {
      p1,
      p2,
      q1,
      q2,
      cs1,
      cs2,
      deltaCS,
      existingBuyersDelta,
      newBuyersDelta,
      direction: 'price-drop'
    }
  }

  // Price rise: remaining buyers pay more (rectangle), exiting buyers lose triangle
  const existingBuyersDelta = roundTo(-(p2 - p1) * q2, 2)
  const newBuyersDelta = roundTo(-0.5 * (p2 - p1) * (q1 - q2), 2)
  return {
    p1,
    p2,
    q1,
    q2,
    cs1,
    cs2,
    deltaCS,
    existingBuyersDelta,
    newBuyersDelta,
    direction: 'price-rise'
  }
}

export function quantitySuppliedLinear(
  params: LinearSupplyParams,
  price: number
): number {
  if (params.slope <= 0) return 0
  return Math.max(0, roundTo((price - params.intercept) / params.slope, 4))
}

export function producerSurplusLinear(
  params: LinearSupplyParams,
  price: number
): number {
  const q = quantitySuppliedLinear(params, price)
  if (q <= 0) return 0
  return roundTo(0.5 * (price - params.intercept) * q, 2)
}

export function decomposeProducerSurplusChange(
  params: LinearSupplyParams,
  p1: number,
  p2: number
): ProducerSurplusChangeResult {
  const q1 = quantitySuppliedLinear(params, p1)
  const q2 = quantitySuppliedLinear(params, p2)
  const ps1 = producerSurplusLinear(params, p1)
  const ps2 = producerSurplusLinear(params, p2)
  const deltaPS = roundTo(ps2 - ps1, 2)

  if (p2 === p1) {
    return {
      p1,
      p2,
      q1,
      q2,
      ps1,
      ps2,
      deltaPS: 0,
      existingSellersDelta: 0,
      newSellersDelta: 0,
      direction: 'unchanged'
    }
  }

  if (p2 > p1) {
    const existingSellersDelta = roundTo((p2 - p1) * q1, 2)
    const newSellersDelta = roundTo(0.5 * (p2 - p1) * (q2 - q1), 2)
    return {
      p1,
      p2,
      q1,
      q2,
      ps1,
      ps2,
      deltaPS,
      existingSellersDelta,
      newSellersDelta,
      direction: 'price-rise'
    }
  }

  const existingSellersDelta = roundTo(-(p1 - p2) * q2, 2)
  const newSellersDelta = roundTo(-0.5 * (p1 - p2) * (q1 - q2), 2)
  return {
    p1,
    p2,
    q1,
    q2,
    ps1,
    ps2,
    deltaPS,
    existingSellersDelta,
    newSellersDelta,
    direction: 'price-drop'
  }
}

export function solveMarketEquilibrium(
  market: LinearMarketParams
): MarketEquilibriumResult {
  const denom = market.demandSlope + market.supplySlope
  const qEq = Math.max(
    0,
    roundTo((market.demandIntercept - market.supplyIntercept) / denom, 4)
  )
  const pEq = roundTo(market.demandIntercept - market.demandSlope * qEq, 2)
  const csEq = roundTo(0.5 * (market.demandIntercept - pEq) * qEq, 2)
  const psEq = roundTo(0.5 * (pEq - market.supplyIntercept) * qEq, 2)
  const tsEq = roundTo(csEq + psEq, 2)

  return { qEq, pEq, csEq, psEq, tsEq }
}

export function evaluatePlannerQuantity(
  market: LinearMarketParams,
  quantity: number
): PlannerEvaluationResult {
  const equilibrium = solveMarketEquilibrium(market)
  const q = Math.max(0, quantity)
  const marginalValue = roundTo(
    Math.max(0, market.demandIntercept - market.demandSlope * q),
    2
  )
  const marginalCost = roundTo(
    market.supplyIntercept + market.supplySlope * q,
    2
  )
  const marginalNetBenefit = roundTo(marginalValue - marginalCost, 2)

  // Integral of (P_d(x) - P_s(x)) from 0 to q
  const totalSurplus = roundTo(
    (market.demandIntercept - market.supplyIntercept) * q -
      0.5 * (market.demandSlope + market.supplySlope) * q * q,
    2
  )
  const welfareLoss = roundTo(Math.max(0, equilibrium.tsEq - totalSurplus), 2)

  let status: PlannerEvaluationResult['status'] = 'efficient'
  if (Math.abs(q - equilibrium.qEq) > 0.05) {
    status = q < equilibrium.qEq ? 'underproduction' : 'overproduction'
  }

  return {
    quantity: q,
    equilibrium,
    marginalValue,
    marginalCost,
    marginalNetBenefit,
    totalSurplus,
    welfareLoss,
    status
  }
}

/**
 * Calibrated to San Francisco Drumm Street parking experiment:
 * At $3.50/hr -> 98% occupancy; at $4.50/hr -> 86% occupancy (optimal 1-2 vacant spots per block).
 */
export function evaluateParkingPricing(hourlyRate: number): ParkingPricingResult {
  const rate = Math.max(0, Math.min(8, hourlyRate))
  const rawOccupancy = 140 - 12 * rate
  const occupancyPct = roundTo(Math.max(20, Math.min(100, rawOccupancy)), 1)
  const vacantSpots = roundTo(100 - occupancyPct, 1)

  // Circling time rises sharply when occupancy > 92%
  let avgSearchMinutes = 1.5
  if (occupancyPct >= 95) {
    avgSearchMinutes = roundTo(10 + (occupancyPct - 95) * 2.4, 1)
  } else if (occupancyPct >= 85) {
    avgSearchMinutes = roundTo(2 + (occupancyPct - 85) * 0.8, 1)
  } else {
    avgSearchMinutes = roundTo(Math.max(0.5, 2 - (85 - occupancyPct) * 0.05), 1)
  }

  const hourlyRevenuePer100Spots = roundTo(occupancyPct * rate, 2)

  let status: ParkingPricingResult['status'] = 'target-zone'
  if (occupancyPct > 90) {
    status = 'congested'
  } else if (occupancyPct < 75) {
    status = 'underutilized'
  }

  return {
    hourlyRate: rate,
    occupancyPct,
    vacantSpots,
    avgSearchMinutes,
    hourlyRevenuePer100Spots,
    status
  }
}

export function evaluateOrganMarket(
  price: number,
  isPriceCeilingActive = true
): OrganMarketResult {
  // Illustrative kidney market (in thousands of kidneys per year):
  // Q_d(P) = 120 - 2P, Q_s(P) = 20 + 2P -> P* = 25 ($25k), Q* = 70k
  const equilibriumPrice = 25
  const equilibriumQuantity = 70
  const effectivePrice = isPriceCeilingActive ? Math.min(price, equilibriumPrice) : equilibriumPrice
  const quantityDemanded = Math.max(0, roundTo(120 - 2 * effectivePrice, 1))
  const quantitySupplied = Math.max(0, roundTo(20 + 2 * effectivePrice, 1))
  const shortage = roundTo(Math.max(0, quantityDemanded - quantitySupplied), 1)

  return {
    price: effectivePrice,
    quantityDemanded,
    quantitySupplied,
    shortage,
    equilibriumPrice,
    equilibriumQuantity,
    isPriceCeilingActive
  }
}

export function evaluateDiscreteMarketEfficiency(
  buyers: DiscreteBuyer[],
  sellers: DiscreteSeller[]
): DiscreteMarketEfficiencyResult {
  const sortedBuyers = [...buyers].sort((a, b) => b.wtp - a.wtp)
  const sortedSellers = [...sellers].sort((a, b) => a.cost - b.cost)
  const maxPairs = Math.min(sortedBuyers.length, sortedSellers.length)

  const matchedPairs: DiscreteMarketEfficiencyResult['matchedPairs'] = []
  let maxTotalSurplus = 0

  for (let i = 0; i < maxPairs; i++) {
    const buyer = sortedBuyers[i]
    const seller = sortedSellers[i]
    const unitSurplus = roundTo(buyer.wtp - seller.cost, 2)
    if (unitSurplus >= 0) {
      matchedPairs.push({
        unit: i + 1,
        buyerName: buyer.name,
        buyerWtp: buyer.wtp,
        sellerName: seller.name,
        sellerCost: seller.cost,
        unitSurplus
      })
      maxTotalSurplus = roundTo(maxTotalSurplus + unitSurplus, 2)
    } else {
      break
    }
  }

  return {
    efficientQuantity: matchedPairs.length,
    matchedPairs,
    maxTotalSurplus
  }
}
