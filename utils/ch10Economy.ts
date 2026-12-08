export type ExternalityPresetKey = 'aluminum' | 'education' | 'theater'

export interface ExternalityMarketParams {
  demandIntercept: number
  demandSlope: number
  supplyIntercept: number
  supplySlope: number
  externalCost: number
  externalBenefit: number
  /** Positive = corrective tax, negative = corrective subsidy */
  policyTax: number
}

export interface ExternalityMarketPreset extends ExternalityMarketParams {
  key: ExternalityPresetKey
  title: string
  goodName: string
  unitLabel: string
  priceUnit: string
  summary: string
  defaultMaxQ: number
  defaultMaxP: number
}

export const EXTERNALITY_PRESETS: Record<ExternalityPresetKey, ExternalityMarketPreset> = {
  aluminum: {
    key: 'aluminum',
    title: '負向外部性：煉鋁與空氣污染',
    goodName: '鋁材',
    unitLabel: '千噸',
    priceUnit: '$',
    summary: '每生產一單位鋁材都會排放黑煙造成健康風險，使社會成本高於工廠私人成本。',
    demandIntercept: 100,
    demandSlope: 1,
    supplyIntercept: 10,
    supplySlope: 1,
    externalCost: 20,
    externalBenefit: 0,
    policyTax: 0,
    defaultMaxQ: 90,
    defaultMaxP: 120
  },
  education: {
    key: 'education',
    title: '正向外部性：教育與社會紅利',
    goodName: '教育服務',
    unitLabel: '千學分',
    priceUnit: '$',
    summary: '受教育不只提高個人薪資，也帶來更低犯罪率、更理性選民與科技創新外溢，使社會價值高於私人需求。',
    demandIntercept: 90,
    demandSlope: 1,
    supplyIntercept: 10,
    supplySlope: 1,
    externalCost: 0,
    externalBenefit: 20,
    policyTax: 0,
    defaultMaxQ: 90,
    defaultMaxP: 120
  },
  theater: {
    key: 'theater',
    title: '雙重外部性：舊金山社區劇院',
    goodName: '劇院門票',
    unitLabel: '百張',
    priceUnit: '$',
    summary: '社區劇院同時帶來每張票 $5 的交通壅塞外部成本，以及夜間排練人潮改善治安的 $2 外部效益。',
    demandIntercept: 40,
    demandSlope: 0.25,
    supplyIntercept: 10,
    supplySlope: 0.25,
    externalCost: 5,
    externalBenefit: 2,
    policyTax: 0,
    defaultMaxQ: 120,
    defaultMaxP: 50
  }
}

export interface ExternalityMarketResult {
  qMarket: number
  pMarket: number
  qOptimum: number
  pOptimum: number
  qPolicy: number
  pBuyerPolicy: number
  pSellerPolicy: number
  optimalNetTax: number
  netExternalityPerUnit: number
  dwlMarket: number
  dwlPolicy: number
  dwlReduced: number
  governmentFiscalEffect: number
  efficiencyStatus: 'optimal' | 'overproduction' | 'underproduction'
  policyStatus: 'optimal' | 'overproduction' | 'underproduction'
}

function round2(value: number): number {
  return Math.round(value * 100) / 100
}

export function computeExternalityMarket(params: ExternalityMarketParams): ExternalityMarketResult {
  const {
    demandIntercept: a,
    demandSlope: b,
    supplyIntercept: c,
    supplySlope: d,
    externalCost: ec,
    externalBenefit: eb,
    policyTax: t
  } = params

  const denom = b + d

  const qMarket = Math.max(0, (a - c) / denom)
  const pMarket = a - b * qMarket

  // Social value: (a + eb) - bQ; Social cost: (c + ec) + dQ
  const qOptimum = Math.max(0, (a + eb - (c + ec)) / denom)
  const pOptimum = c + ec + d * qOptimum

  // Policy: buyer price = a - bQ, seller price = c + dQ, with P_buyer - P_seller = t
  const qPolicy = Math.max(0, (a - c - t) / denom)
  const pBuyerPolicy = a - b * qPolicy
  const pSellerPolicy = c + d * qPolicy

  const optimalNetTax = ec - eb
  // Positive net externality means external benefit > external cost
  const netExternalityPerUnit = eb - ec

  const dwlAt = (q: number): number => {
    return 0.5 * denom * (q - qOptimum) * (q - qOptimum)
  }

  const dwlMarket = dwlAt(qMarket)
  const dwlPolicy = dwlAt(qPolicy)
  const dwlReduced = dwlMarket - dwlPolicy
  const governmentFiscalEffect = t * qPolicy

  const classify = (q: number): 'optimal' | 'overproduction' | 'underproduction' => {
    if (Math.abs(q - qOptimum) < 0.05) return 'optimal'
    return q > qOptimum ? 'overproduction' : 'underproduction'
  }

  return {
    qMarket: round2(qMarket),
    pMarket: round2(pMarket),
    qOptimum: round2(qOptimum),
    pOptimum: round2(pOptimum),
    qPolicy: round2(qPolicy),
    pBuyerPolicy: round2(pBuyerPolicy),
    pSellerPolicy: round2(pSellerPolicy),
    optimalNetTax: round2(optimalNetTax),
    netExternalityPerUnit: round2(netExternalityPerUnit),
    dwlMarket: round2(dwlMarket),
    dwlPolicy: round2(dwlPolicy),
    dwlReduced: round2(dwlReduced),
    governmentFiscalEffect: round2(governmentFiscalEffect),
    efficiencyStatus: classify(qMarket),
    policyStatus: classify(qPolicy)
  }
}

/* -------------------------------------------------------------------------- */
/*  Section 3: Pollution Policy (Regulation vs. Taxes vs. Tradable Permits)   */
/* -------------------------------------------------------------------------- */

export interface PollutingFirmInput {
  id: string
  name: string
  initialPollution: number
  abatementCostPerUnit: number
  initialPermits: number
}

export interface FirmPolicyOutcome extends PollutingFirmInput {
  noTradeAbatement: number
  noTradeEmissions: number
  noTradeCost: number
  marketAbatement: number
  marketEmissions: number
  marketCost: number
  /** Positive = buys permits, Negative = sells permits */
  permitsTraded: number
}

export interface PermitTradingResult {
  firms: FirmPolicyOutcome[]
  totalInitialPollution: number
  targetTotalPollution: number
  requiredTotalAbatement: number
  totalNoTradeCost: number
  totalMarketCost: number
  costSavings: number
  savingsPercent: number
  clearingPriceMin: number
  clearingPriceMax: number
}

export const HAPPY_VALLEY_FIRMS: PollutingFirmInput[] = [
  { id: 'A', name: '工廠 A', initialPollution: 70, abatementCostPerUnit: 20, initialPermits: 40 },
  { id: 'B', name: '工廠 B', initialPollution: 80, abatementCostPerUnit: 25, initialPermits: 40 },
  { id: 'C', name: '工廠 C', initialPollution: 50, abatementCostPerUnit: 10, initialPermits: 40 }
]

export const RIVER_MILLS_FIRMS: PollutingFirmInput[] = [
  { id: 'paper', name: '造紙廠', initialPollution: 500, abatementCostPerUnit: 30, initialPermits: 300 },
  { id: 'steel', name: '煉鋼廠', initialPollution: 500, abatementCostPerUnit: 70, initialPermits: 300 }
]

export function computePermitTrading(
  firmsInput: PollutingFirmInput[],
  targetTotalPollution?: number
): PermitTradingResult {
  const totalInitialPollution = firmsInput.reduce((acc, f) => acc + f.initialPollution, 0)
  const totalInitialPermits = firmsInput.reduce((acc, f) => acc + f.initialPermits, 0)
  const target = Math.max(0, Math.min(totalInitialPollution, targetTotalPollution ?? totalInitialPermits))
  const requiredTotalAbatement = Math.max(0, totalInitialPollution - target)

  // Re-scale initial permits proportionally if target differs from sum of initialPermits
  const permitScale = totalInitialPermits > 0 ? target / totalInitialPermits : 0
  const scaledFirms = firmsInput.map((f) => ({
    ...f,
    initialPermits: round2(f.initialPermits * permitScale)
  }))

  // Market-based optimal abatement: sort by abatementCostPerUnit ascending
  const sortedByCost = [...scaledFirms].sort((a, b) => a.abatementCostPerUnit - b.abatementCostPerUnit)
  const marketAbatementMap: Record<string, number> = {}
  let remainingAbatement = requiredTotalAbatement

  for (const firm of sortedByCost) {
    const abated = Math.min(firm.initialPollution, remainingAbatement)
    marketAbatementMap[firm.id] = round2(abated)
    remainingAbatement = Math.max(0, remainingAbatement - abated)
  }

  // Determine market clearing permit price range
  // Marginal abater = highest-cost firm doing positive abatement
  // Marginal emitter = lowest-cost firm still emitting positive pollution
  const abatingFirms = sortedByCost.filter((f) => (marketAbatementMap[f.id] ?? 0) > 0.001)
  const emittingFirms = sortedByCost.filter((f) => f.initialPollution - (marketAbatementMap[f.id] ?? 0) > 0.001)

  const clearingPriceMin = abatingFirms.length > 0
    ? abatingFirms[abatingFirms.length - 1]!.abatementCostPerUnit
    : 0
  const clearingPriceMax = emittingFirms.length > 0
    ? emittingFirms[0]!.abatementCostPerUnit
    : clearingPriceMin

  const firms: FirmPolicyOutcome[] = scaledFirms.map((firm) => {
    const noTradeEmissions = Math.min(firm.initialPollution, firm.initialPermits)
    const noTradeAbatement = Math.max(0, firm.initialPollution - noTradeEmissions)
    const noTradeCost = noTradeAbatement * firm.abatementCostPerUnit

    const marketAbatement = marketAbatementMap[firm.id] ?? 0
    const marketEmissions = Math.max(0, firm.initialPollution - marketAbatement)
    const marketCost = marketAbatement * firm.abatementCostPerUnit
    const permitsTraded = marketEmissions - firm.initialPermits

    return {
      ...firm,
      noTradeAbatement: round2(noTradeAbatement),
      noTradeEmissions: round2(noTradeEmissions),
      noTradeCost: round2(noTradeCost),
      marketAbatement: round2(marketAbatement),
      marketEmissions: round2(marketEmissions),
      marketCost: round2(marketCost),
      permitsTraded: round2(permitsTraded)
    }
  })

  const totalNoTradeCost = round2(firms.reduce((acc, f) => acc + f.noTradeCost, 0))
  const totalMarketCost = round2(firms.reduce((acc, f) => acc + f.marketCost, 0))
  const costSavings = round2(Math.max(0, totalNoTradeCost - totalMarketCost))
  const savingsPercent = totalNoTradeCost > 0 ? round2((costSavings / totalNoTradeCost) * 100) : 0

  return {
    firms,
    totalInitialPollution: round2(totalInitialPollution),
    targetTotalPollution: round2(target),
    requiredTotalAbatement: round2(requiredTotalAbatement),
    totalNoTradeCost,
    totalMarketCost,
    costSavings,
    savingsPercent,
    clearingPriceMin: round2(clearingPriceMin),
    clearingPriceMax: round2(clearingPriceMax)
  }
}

export interface PollutionRightsMarketParams {
  demandIntercept: number
  demandSlope: number
  taxRate: number
  permitCap: number
  /** Downward vertical shift in demand for pollution rights due to cleaner tech */
  techShift: number
}

export interface PollutionRightsMarketResult {
  effectiveIntercept: number
  maxQuantity: number
  taxQuantity: number
  taxPrice: number
  taxRevenue: number
  permitQuantity: number
  permitPrice: number
  permitAuctionRevenue: number
}

export function computePollutionRightsMarket(
  params: PollutionRightsMarketParams
): PollutionRightsMarketResult {
  const { demandIntercept, demandSlope, taxRate, permitCap, techShift } = params
  const effectiveIntercept = Math.max(0, demandIntercept - techShift)
  const maxQuantity = demandSlope > 0 ? effectiveIntercept / demandSlope : 0

  const taxQuantity = Math.max(0, (effectiveIntercept - taxRate) / demandSlope)
  const taxPrice = taxRate
  const taxRevenue = taxPrice * taxQuantity

  const permitQuantity = Math.min(permitCap, maxQuantity)
  const permitPrice = Math.max(0, effectiveIntercept - demandSlope * permitCap)
  const permitAuctionRevenue = permitPrice * permitQuantity

  return {
    effectiveIntercept: round2(effectiveIntercept),
    maxQuantity: round2(maxQuantity),
    taxQuantity: round2(taxQuantity),
    taxPrice: round2(taxPrice),
    taxRevenue: round2(taxRevenue),
    permitQuantity: round2(permitQuantity),
    permitPrice: round2(permitPrice),
    permitAuctionRevenue: round2(permitAuctionRevenue)
  }
}

/* -------------------------------------------------------------------------- */
/*  Section 4: Coase Theorem Bargaining Simulator                             */
/* -------------------------------------------------------------------------- */

export type InitialRightHolder = 'dick' | 'jane'

export interface CoaseParams {
  dickBenefit: number
  janeCost: number
  transactionCost: number
  initialRight: InitialRightHolder
}

export interface CoaseOutcome {
  efficientOutcome: 'keep' | 'remove' | 'indifferent'
  initialOutcome: 'keep' | 'remove'
  actualOutcome: 'keep' | 'remove'
  bargainNeeded: boolean
  bargainSucceeds: boolean
  grossGain: number
  netSurplusGain: number
  payer: 'jane' | 'dick' | 'none'
  minPrice: number | null
  maxPrice: number | null
  suggestedPrice: number | null
  isEfficient: boolean
}

export function computeCoaseOutcome(params: CoaseParams): CoaseOutcome {
  const { dickBenefit, janeCost, transactionCost, initialRight } = params

  const efficientOutcome: 'keep' | 'remove' | 'indifferent' =
    dickBenefit > janeCost ? 'keep' : janeCost > dickBenefit ? 'remove' : 'indifferent'

  const initialOutcome: 'keep' | 'remove' = initialRight === 'dick' ? 'keep' : 'remove'
  const bargainNeeded = efficientOutcome !== 'indifferent' && initialOutcome !== efficientOutcome
  const grossGain = bargainNeeded ? Math.abs(dickBenefit - janeCost) : 0
  const bargainSucceeds = !bargainNeeded || transactionCost < grossGain

  const actualOutcome: 'keep' | 'remove' =
    bargainNeeded && bargainSucceeds
      ? (efficientOutcome as 'keep' | 'remove')
      : initialOutcome

  const isEfficient = efficientOutcome === 'indifferent' || actualOutcome === efficientOutcome
  const netSurplusGain = bargainNeeded && bargainSucceeds ? grossGain - transactionCost : 0

  let payer: 'jane' | 'dick' | 'none' = 'none'
  let minPrice: number | null = null
  let maxPrice: number | null = null
  let suggestedPrice: number | null = null

  if (bargainNeeded && bargainSucceeds) {
    if (initialRight === 'dick') {
      // Jane pays Dick to get rid of Spot
      payer = 'jane'
      minPrice = round2(dickBenefit)
      maxPrice = round2(janeCost)
      suggestedPrice = round2((dickBenefit + janeCost) / 2)
    } else {
      // Dick pays Jane to allow Spot to stay
      payer = 'dick'
      minPrice = round2(janeCost)
      maxPrice = round2(dickBenefit)
      suggestedPrice = round2((janeCost + dickBenefit) / 2)
    }
  }

  return {
    efficientOutcome,
    initialOutcome,
    actualOutcome,
    bargainNeeded,
    bargainSucceeds,
    grossGain: round2(grossGain),
    netSurplusGain: round2(netSurplusGain),
    payer,
    minPrice,
    maxPrice,
    suggestedPrice,
    isEfficient
  }
}

/* -------------------------------------------------------------------------- */
/*  Section 5: Whoville Zlurp Discrete Welfare Simulator                      */
/* -------------------------------------------------------------------------- */

export const ZLURP_WTP = [5, 4, 3, 2, 1] as const
export const ZLURP_PRIVATE_COST = 1.5
export const ZLURP_EXTERNAL_COST = 1.0

export interface ZlurpBottleRow {
  bottle: number
  wtp: number
  privateCost: number
  socialCost: number
  consumed: boolean
  consumerSurplusContribution: number
  socialNetContribution: number
}

export interface ZlurpWelfareResult {
  tax: number
  pricePaid: number
  voluntaryReduction: number
  quantity: number
  consumerSurplus: number
  externalCost: number
  taxRevenue: number
  totalSurplus: number
  optimalQuantity: number
  optimalTotalSurplus: number
  deadweightLoss: number
  bottles: ZlurpBottleRow[]
}

export function computeZlurpWelfare(
  tax = 0,
  voluntaryReduction = 0
): ZlurpWelfareResult {
  const pricePaid = ZLURP_PRIVATE_COST + tax
  const marketDemandQty = ZLURP_WTP.filter((wtp) => wtp >= pricePaid).length
  const quantity = Math.max(0, marketDemandQty - Math.max(0, Math.floor(voluntaryReduction)))

  const bottles: ZlurpBottleRow[] = ZLURP_WTP.map((wtp, idx) => {
    const bottle = idx + 1
    const consumed = bottle <= quantity
    const socialCost = ZLURP_PRIVATE_COST + ZLURP_EXTERNAL_COST
    return {
      bottle,
      wtp,
      privateCost: ZLURP_PRIVATE_COST,
      socialCost,
      consumed,
      consumerSurplusContribution: consumed ? round2(wtp - pricePaid) : 0,
      socialNetContribution: consumed ? round2(wtp - socialCost) : 0
    }
  })

  const consumerSurplus = round2(bottles.reduce((acc, b) => acc + b.consumerSurplusContribution, 0))
  const externalCost = round2(quantity * ZLURP_EXTERNAL_COST)
  const taxRevenue = round2(quantity * tax)
  const totalSurplus = round2(consumerSurplus + taxRevenue - externalCost)

  // Social optimum: consume all bottles where WTP >= privateCost + externalCost ($2.50) -> 3 bottles
  const optimalQuantity = ZLURP_WTP.filter((wtp) => wtp >= ZLURP_PRIVATE_COST + ZLURP_EXTERNAL_COST).length
  const optimalTotalSurplus = round2(
    ZLURP_WTP.slice(0, optimalQuantity).reduce((acc, wtp) => acc + (wtp - (ZLURP_PRIVATE_COST + ZLURP_EXTERNAL_COST)), 0)
  )
  const deadweightLoss = round2(Math.max(0, optimalTotalSurplus - totalSurplus))

  return {
    tax: round2(tax),
    pricePaid: round2(pricePaid),
    voluntaryReduction: Math.max(0, Math.floor(voluntaryReduction)),
    quantity,
    consumerSurplus,
    externalCost,
    taxRevenue,
    totalSurplus,
    optimalQuantity,
    optimalTotalSurplus,
    deadweightLoss,
    bottles
  }
}
