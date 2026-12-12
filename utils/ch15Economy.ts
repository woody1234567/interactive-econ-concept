export interface NaturalMonopolySplitResult {
  firmCount: number
  marketQuantity: number
  firmQuantity: number
  fixedCostPerFirm: number
  marginalCost: number
  atcPerFirm: number
  totalIndustryCost: number
  extraDuplicateFixedCost: number
}

export interface WaterMonopolyRow {
  q: number
  price: number
  tr: number
  ar: number | null
  mr: number | null
  outputEffect: number | null
  priceEffect: number | null
}

export interface LinearMonopolyResult {
  a: number
  b: number
  mc: number
  fc: number
  monopolyQ: number
  monopolyP: number
  monopolyAtc: number
  monopolyProfit: number
  monopolyCS: number
  monopolyPSGross: number
  competitiveQ: number
  competitiveP: number
  competitiveCS: number
  deadweightLoss: number
  perfectPDProfit: number
  perfectPDCS: number
  perfectPDDWL: number
}

export type ReadalotStrategy = 'single-high' | 'single-low' | 'discriminate' | 'arbitrage'

export interface ReadalotResult {
  strategy: ReadalotStrategy
  auPrice: number
  usPrice: number
  auSold: number
  usSold: number
  totalSold: number
  totalRevenue: number
  fixedCost: number
  profit: number
  consumerSurplus: number
  deadweightLoss: number
  totalSurplusGross: number
}

export type RegulationMode = 'unregulated' | 'mc-pricing' | 'atc-pricing'

export interface NaturalMonopolyRegulationResult {
  mode: RegulationMode
  price: number
  quantity: number
  atc: number
  mc: number
  profit: number
  consumerSurplus: number
  deadweightLoss: number
  subsidyNeeded: number
}

function roundCh15(value: number, decimals = 2): number {
  const factor = 10 ** decimals
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor
  return Object.is(rounded, -0) ? 0 : rounded
}

export function formatCh15Currency(value: number, decimals = 0): string {
  const rounded = roundCh15(value, decimals)
  const absFormatted = Math.abs(rounded).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })
  if (rounded < 0) return `-$${absFormatted}`
  return `$${absFormatted}`
}

/**
 * Natural monopoly economies of scale: splitting market output across N firms duplicates fixed cost.
 */
export function computeNaturalMonopolySplit(
  firmCount = 1,
  marketQuantity = 12000,
  fixedCostPerFirm = 120000,
  marginalCost = 10
): NaturalMonopolySplitResult {
  const safeN = Math.max(1, Math.round(firmCount))
  const safeQ = Math.max(1000, marketQuantity)
  const firmQuantity = roundCh15(safeQ / safeN, 0)
  const atcPerFirm = roundCh15(fixedCostPerFirm / firmQuantity + marginalCost, 2)
  const totalIndustryCost = roundCh15(safeN * fixedCostPerFirm + safeQ * marginalCost, 0)
  const extraDuplicateFixedCost = roundCh15((safeN - 1) * fixedCostPerFirm, 0)

  return {
    firmCount: safeN,
    marketQuantity: safeQ,
    firmQuantity,
    fixedCostPerFirm,
    marginalCost,
    atcPerFirm,
    totalIndustryCost,
    extraDuplicateFixedCost
  }
}

/**
 * Town water monopolist demand & revenue schedule (P = 11 - Q, Q = 0..8).
 */
export function computeWaterMonopolyTable(maxQty = 8, intercept = 11): WaterMonopolyRow[] {
  const rows: WaterMonopolyRow[] = []
  for (let q = 0; q <= maxQty; q++) {
    const price = intercept - q
    const tr = price * q
    const prevTr = q === 0 ? 0 : (intercept - (q - 1)) * (q - 1)
    const mr = q === 0 ? null : tr - prevTr
    const outputEffect = q === 0 ? null : price
    const priceEffect = q === 0 ? null : -(q - 1)

    rows.push({
      q,
      price,
      tr,
      ar: q === 0 ? null : price,
      mr,
      outputEffect,
      priceEffect
    })
  }
  return rows
}

/**
 * Linear-demand monopoly with constant MC and fixed cost FC:
 *   Demand: P = a - b*Q
 *   MR:     MR = a - 2*b*Q
 */
export function solveLinearMonopoly(
  a = 100,
  b = 1,
  mc = 20,
  fc = 400
): LinearMonopolyResult {
  const competitiveQ = Math.max(0, (a - mc) / b)
  const competitiveP = mc
  const competitiveCS = 0.5 * (a - mc) * competitiveQ

  const monopolyQ = Math.max(0, (a - mc) / (2 * b))
  const monopolyP = a - b * monopolyQ
  const monopolyAtc = monopolyQ > 0 ? mc + fc / monopolyQ : mc
  const monopolyPSGross = (monopolyP - mc) * monopolyQ
  const monopolyProfit = monopolyPSGross - fc
  const monopolyCS = 0.5 * (a - monopolyP) * monopolyQ
  const deadweightLoss = 0.5 * (monopolyP - mc) * (competitiveQ - monopolyQ)

  const perfectPDProfit = competitiveCS - fc

  return {
    a,
    b,
    mc,
    fc,
    monopolyQ: roundCh15(monopolyQ, 2),
    monopolyP: roundCh15(monopolyP, 2),
    monopolyAtc: roundCh15(monopolyAtc, 2),
    monopolyProfit: roundCh15(monopolyProfit, 2),
    monopolyCS: roundCh15(monopolyCS, 2),
    monopolyPSGross: roundCh15(monopolyPSGross, 2),
    competitiveQ: roundCh15(competitiveQ, 2),
    competitiveP: roundCh15(competitiveP, 2),
    competitiveCS: roundCh15(competitiveCS, 2),
    deadweightLoss: roundCh15(deadweightLoss, 2),
    perfectPDProfit: roundCh15(perfectPDProfit, 2),
    perfectPDCS: 0,
    perfectPDDWL: 0
  }
}

/**
 * Readalot Publishing price discrimination parable:
 *   100,000 die-hard fans (Australia) willing to pay $30
 *   400,000 general readers (US) willing to pay $5
 *   Author fixed fee = $2,000,000, MC = $0
 */
export function evaluateReadalotParable(strategy: ReadalotStrategy): ReadalotResult {
  const fixedCost = 2_000_000
  const fansCount = 100_000
  const fansWtp = 30
  const generalCount = 400_000
  const generalWtp = 5

  if (strategy === 'single-high') {
    const auSold = fansCount
    const usSold = 0
    const totalRevenue = auSold * 30
    return {
      strategy,
      auPrice: 30,
      usPrice: 30,
      auSold,
      usSold,
      totalSold: auSold,
      totalRevenue,
      fixedCost,
      profit: totalRevenue - fixedCost,
      consumerSurplus: 0,
      deadweightLoss: generalCount * generalWtp,
      totalSurplusGross: totalRevenue
    }
  }

  if (strategy === 'single-low' || strategy === 'arbitrage') {
    const auSold = fansCount
    const usSold = generalCount
    const totalSold = auSold + usSold
    const totalRevenue = totalSold * 5
    const consumerSurplus = fansCount * (fansWtp - 5)
    return {
      strategy,
      auPrice: 5,
      usPrice: 5,
      auSold,
      usSold,
      totalSold,
      totalRevenue,
      fixedCost,
      profit: totalRevenue - fixedCost,
      consumerSurplus,
      deadweightLoss: 0,
      totalSurplusGross: totalRevenue + consumerSurplus
    }
  }

  // 'discriminate': $30 in Australia, $5 in US
  const totalRevenue = fansCount * 30 + generalCount * 5
  return {
    strategy,
    auPrice: 30,
    usPrice: 5,
    auSold: fansCount,
    usSold: generalCount,
    totalSold: fansCount + generalCount,
    totalRevenue,
    fixedCost,
    profit: totalRevenue - fixedCost,
    consumerSurplus: 0,
    deadweightLoss: 0,
    totalSurplusGross: totalRevenue
  }
}

/**
 * Natural monopoly price regulation model:
 *   Demand: P = 100 - Q, constant MC = 10, fixed cost FC = 1,200.
 */
export function solveNaturalMonopolyRegulation(
  mode: RegulationMode,
  fc = 1200,
  mc = 10,
  demandIntercept = 100
): NaturalMonopolyRegulationResult {
  const competitiveQ = demandIntercept - mc // 90

  if (mode === 'unregulated') {
    const quantity = (demandIntercept - mc) / 2 // 45
    const price = demandIntercept - quantity // 55
    const atc = mc + fc / quantity
    const profit = (price - mc) * quantity - fc
    const cs = 0.5 * (demandIntercept - price) * quantity
    const dwl = 0.5 * (price - mc) * (competitiveQ - quantity)
    return {
      mode,
      price: roundCh15(price, 2),
      quantity: roundCh15(quantity, 2),
      atc: roundCh15(atc, 2),
      mc,
      profit: roundCh15(profit, 2),
      consumerSurplus: roundCh15(cs, 2),
      deadweightLoss: roundCh15(dwl, 2),
      subsidyNeeded: 0
    }
  }

  if (mode === 'mc-pricing') {
    const quantity = competitiveQ // 90
    const price = mc // 10
    const atc = mc + fc / quantity
    const profit = -fc
    const cs = 0.5 * (demandIntercept - price) * quantity
    return {
      mode,
      price: roundCh15(price, 2),
      quantity: roundCh15(quantity, 2),
      atc: roundCh15(atc, 2),
      mc,
      profit: roundCh15(profit, 2),
      consumerSurplus: roundCh15(cs, 2),
      deadweightLoss: 0,
      subsidyNeeded: fc
    }
  }

  // 'atc-pricing': P = ATC => demandIntercept - Q = mc + fc / Q => Q^2 - (demandIntercept - mc)*Q + fc = 0
  const span = demandIntercept - mc
  const disc = Math.max(0, span * span - 4 * fc)
  const quantity = (span + Math.sqrt(disc)) / 2
  const price = demandIntercept - quantity
  const atc = mc + fc / quantity
  const cs = 0.5 * (demandIntercept - price) * quantity
  const dwl = 0.5 * (price - mc) * (competitiveQ - quantity)

  return {
    mode,
    price: roundCh15(price, 2),
    quantity: roundCh15(quantity, 2),
    atc: roundCh15(atc, 2),
    mc,
    profit: 0,
    consumerSurplus: roundCh15(cs, 2),
    deadweightLoss: roundCh15(dwl, 2),
    subsidyNeeded: 0
  }
}

/**
 * Problem 4 verifier: River Bridge ($2M build cost, MC = 0, Q(P) = (8 - P)*100,000).
 */
export function evaluateBridgeProblem(): {
  monopolyPrice: number
  monopolyCrossings: number
  monopolyProfit: number
  shouldPrivateBuild: boolean
  govPrice: number
  govCrossings: number
  govTotalSurplusNet: number
  shouldGovBuild: boolean
} {
  const buildCost = 2_000_000
  const monopolyPrice = 4
  const monopolyCrossings = 400_000
  const monopolyProfit = monopolyPrice * monopolyCrossings - buildCost // -$400,000
  const govPrice = 0
  const govCrossings = 800_000
  const govTotalSurplusGross = 0.5 * 8 * govCrossings // $3,200,000
  const govTotalSurplusNet = govTotalSurplusGross - buildCost // +$1,200,000

  return {
    monopolyPrice,
    monopolyCrossings,
    monopolyProfit,
    shouldPrivateBuild: monopolyProfit > 0,
    govPrice,
    govCrossings,
    govTotalSurplusNet,
    shouldGovBuild: govTotalSurplusNet > 0
  }
}

/**
 * Problem 6 verifier: Ectenia Economics Museum (FC = $2.4M, 100k residents, Q_D = 10 - P).
 */
export function evaluateMuseumProblem(): {
  freeVisitsPerPerson: number
  freeNetBenefitPerPerson: number
  breakEvenAdmissionPrice: number
  breakEvenVisitsPerPerson: number
  breakEvenCSPerPerson: number
} {
  // Tax = $2.4M / 100k = $24 per person; free entry => Q = 10, CS = 0.5 * 10 * 10 = $50, net = $26
  const freeVisitsPerPerson = 10
  const freeNetBenefitPerPerson = 0.5 * 10 * 10 - 24 // $26

  // Break-even: P * (10 - P) * 100,000 = 2,400,000 => P(10 - P) = 24 => P = 4 or 6; lowest is P = $4
  const breakEvenAdmissionPrice = 4
  const breakEvenVisitsPerPerson = 10 - breakEvenAdmissionPrice // 6
  const breakEvenCSPerPerson = 0.5 * (10 - breakEvenAdmissionPrice) * breakEvenVisitsPerPerson // $18

  return {
    freeVisitsPerPerson,
    freeNetBenefitPerPerson,
    breakEvenAdmissionPrice,
    breakEvenVisitsPerPerson,
    breakEvenCSPerPerson
  }
}

/**
 * Problem 8 verifier: Town Play (FC = $2,000, MC = 0, Adults & Children schedules).
 */
export function evaluateTownPlayProblem(fixedCost = 2000): {
  discrimAdultPrice: number
  discrimChildPrice: number
  discrimProfit: number
  singlePrice: number
  singleProfit: number
} {
  // Adults: $7 * 300 = $2,100 (vs $8*200=$1,600, $9*100=$900)
  // Children: $4 * 200 = $800 (vs $5*100=$500)
  const discrimAdultPrice = 7
  const discrimChildPrice = 4
  const discrimProfit = 2100 + 800 - fixedCost // $900 when FC=$2000

  // Single price: P=$7 -> 300*7 = $2,100; P=$4 -> 500*4 = $2,000; P=$5 -> 400*5 = $2,000
  const singlePrice = 7
  const singleProfit = 2100 - fixedCost // $100 when FC=$2000

  return {
    discrimAdultPrice,
    discrimChildPrice,
    discrimProfit,
    singlePrice,
    singleProfit
  }
}
