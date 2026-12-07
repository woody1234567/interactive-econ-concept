export interface Ch08LinearMarketParams {
  /** Demand intercept a in P_D = a - b * Q */
  demandIntercept: number
  /** Demand slope magnitude b > 0 in P_D = a - b * Q */
  demandSlope: number
  /** Supply intercept c in P_S = c + d * Q (may be negative for steep inelastic curves) */
  supplyIntercept: number
  /** Supply slope d > 0 in P_S = c + d * Q */
  supplySlope: number
}

export interface TaxWelfareAreas {
  /** Consumer surplus after tax */
  areaA: number
  /** Buyer-side tax revenue */
  areaB: number
  /** Consumer-side deadweight loss */
  areaC: number
  /** Seller-side tax revenue */
  areaD: number
  /** Producer-side deadweight loss */
  areaE: number
  /** Producer surplus after tax */
  areaF: number
}

export interface TaxWelfareResult {
  tax: number
  prohibitiveTax: number
  noTaxPrice: number
  noTaxQuantity: number
  buyerPrice: number
  sellerPrice: number
  taxQuantity: number
  quantityReduction: number
  csWithoutTax: number
  psWithoutTax: number
  tsWithoutTax: number
  csWithTax: number
  psWithTax: number
  taxRevenue: number
  tsWithTax: number
  deadweightLoss: number
  csChange: number
  psChange: number
  tsChange: number
  buyerTaxSharePct: number
  sellerTaxSharePct: number
  areas: TaxWelfareAreas
}

export interface BilateralTradeResult {
  buyerValue: number
  sellerCost: number
  tax: number
  potentialGainsFromTrade: number
  tradeOccurs: boolean
  noTaxPrice: number
  buyerPriceWithTax: number | null
  sellerReceivesWithTax: number | null
  buyerSurplusWithoutTax: number
  sellerSurplusWithoutTax: number
  buyerSurplusWithTax: number
  sellerSurplusWithTax: number
  taxRevenue: number
  deadweightLoss: number
}

export interface ElasticityMarketResult {
  demandElasticity: number
  supplyElasticity: number
  tax: number
  params: Ch08LinearMarketParams
  welfare: TaxWelfareResult
}

export interface LafferPoint {
  tax: number
  quantity: number
  taxRevenue: number
  deadweightLoss: number
}

export interface DiscreteTaxOutcome {
  tax: number
  quantity: number
  quantityDrop: number
  taxRevenue: number
  deadweightLoss: number
}

/**
 * Default everyday market for the Tax Wedge & Welfare Areas lab.
 * P_D = 100 - 1.0 * Q, P_S = 10 + 0.8 * Q
 * No-tax equilibrium: Q1 = 50, P1 = 50.
 */
export const DEFAULT_TAX_MARKET: Ch08LinearMarketParams = {
  demandIntercept: 100,
  demandSlope: 1.0,
  supplyIntercept: 10,
  supplySlope: 0.8
}

/**
 * Clean linear market for the Laffer Curve & Quadratic DWL lab.
 * Q^S = 2P  => P_S = 0.5 * Q
 * Q^D = 300 - P => P_D = 300 - Q
 * No-tax equilibrium: Q1 = 200, P1 = 100; Peak tax revenue at T* = 150 (Rev = 15,000).
 */
export const LAFFER_MARKET: Ch08LinearMarketParams = {
  demandIntercept: 300,
  demandSlope: 1,
  supplyIntercept: 0,
  supplySlope: 0.5
}

export function roundCh08(value: number, decimals = 2): number {
  const factor = 10 ** decimals
  return Math.round((value + Number.EPSILON) * factor) / factor
}

/**
 * Computes pre-tax and post-tax prices, quantities, welfare areas (A-F),
 * tax revenue, and deadweight loss for a linear supply-and-demand market.
 */
export function calculateTaxWelfare(
  params: Ch08LinearMarketParams,
  rawTax: number
): TaxWelfareResult {
  const { demandIntercept: a, demandSlope: b, supplyIntercept: c, supplySlope: d } = params
  const tax = Math.max(0, rawTax)

  const noTaxQuantity = Math.max(0, (a - c) / (b + d))
  const noTaxPrice = a - b * noTaxQuantity
  const prohibitiveTax = Math.max(0, a - c)

  const csWithoutTax = 0.5 * (a - noTaxPrice) * noTaxQuantity
  // For supply curves with c < 0 (steep inelastic curve intersecting Q-axis at -c/d),
  // standard triangle height from P1 down to P_S(0)=c is still consistent for surplus changes;
  // we compute producer surplus above P=0 when c < 0 to avoid negative-price area distortion,
  // while keeping exact change areas D and E from the linear supply curve.
  const effectiveSupplyFloor = Math.max(0, c)
  const qAtZeroPrice = c < 0 ? -c / d : 0
  const psWithoutTax = c >= 0
    ? 0.5 * (noTaxPrice - c) * noTaxQuantity
    : 0.5 * noTaxPrice * (noTaxQuantity - qAtZeroPrice) + noTaxPrice * qAtZeroPrice
  const tsWithoutTax = csWithoutTax + psWithoutTax

  const effectiveTax = Math.min(tax, prohibitiveTax)
  const taxQuantity = Math.max(0, (a - c - effectiveTax) / (b + d))
  const quantityReduction = noTaxQuantity - taxQuantity

  const buyerPrice = taxQuantity > 0 ? a - b * taxQuantity : a
  const sellerPrice = taxQuantity > 0 ? c + d * taxQuantity : effectiveSupplyFloor

  const areaA = 0.5 * (a - buyerPrice) * taxQuantity
  const areaB = Math.max(0, (buyerPrice - noTaxPrice) * taxQuantity)
  const areaC = 0.5 * Math.max(0, buyerPrice - noTaxPrice) * quantityReduction
  const areaD = Math.max(0, (noTaxPrice - sellerPrice) * taxQuantity)
  const areaE = 0.5 * Math.max(0, noTaxPrice - sellerPrice) * quantityReduction

  const psWithTax = c >= 0
    ? 0.5 * Math.max(0, sellerPrice - c) * taxQuantity
    : Math.max(0, psWithoutTax - areaD - areaE)
  const areaF = psWithTax

  const csWithTax = areaA
  const taxRevenue = effectiveTax * taxQuantity
  const deadweightLoss = 0.5 * effectiveTax * quantityReduction
  const tsWithTax = csWithTax + psWithTax + taxRevenue

  const csChange = csWithTax - csWithoutTax
  const psChange = psWithTax - psWithoutTax
  const tsChange = tsWithTax - tsWithoutTax

  const buyerTaxSharePct = (b / (b + d)) * 100
  const sellerTaxSharePct = (d / (b + d)) * 100

  return {
    tax,
    prohibitiveTax: roundCh08(prohibitiveTax),
    noTaxPrice: roundCh08(noTaxPrice),
    noTaxQuantity: roundCh08(noTaxQuantity),
    buyerPrice: roundCh08(buyerPrice),
    sellerPrice: roundCh08(sellerPrice),
    taxQuantity: roundCh08(taxQuantity),
    quantityReduction: roundCh08(quantityReduction),
    csWithoutTax: roundCh08(csWithoutTax),
    psWithoutTax: roundCh08(psWithoutTax),
    tsWithoutTax: roundCh08(tsWithoutTax),
    csWithTax: roundCh08(csWithTax),
    psWithTax: roundCh08(psWithTax),
    taxRevenue: roundCh08(taxRevenue),
    tsWithTax: roundCh08(tsWithTax),
    deadweightLoss: roundCh08(deadweightLoss),
    csChange: roundCh08(csChange),
    psChange: roundCh08(psChange),
    tsChange: roundCh08(tsChange),
    buyerTaxSharePct: roundCh08(buyerTaxSharePct, 1),
    sellerTaxSharePct: roundCh08(sellerTaxSharePct, 1),
    areas: {
      areaA: roundCh08(areaA),
      areaB: roundCh08(areaB),
      areaC: roundCh08(areaC),
      areaD: roundCh08(areaD),
      areaE: roundCh08(areaE),
      areaF: roundCh08(areaF)
    }
  }
}

/**
 * Evaluates a single bilateral trade (e.g., Joe cleaning Jane's house)
 * before and after a per-service tax.
 */
export function evaluateBilateralTrade(
  buyerValue: number,
  sellerCost: number,
  rawTax: number
): BilateralTradeResult {
  const tax = Math.max(0, rawTax)
  const potentialGainsFromTrade = Math.max(0, buyerValue - sellerCost)
  const noTaxPrice = roundCh08((buyerValue + sellerCost) / 2)
  const buyerSurplusWithoutTax = potentialGainsFromTrade > 0 ? roundCh08(buyerValue - noTaxPrice) : 0
  const sellerSurplusWithoutTax = potentialGainsFromTrade > 0 ? roundCh08(noTaxPrice - sellerCost) : 0

  if (potentialGainsFromTrade <= 0) {
    return {
      buyerValue,
      sellerCost,
      tax,
      potentialGainsFromTrade: 0,
      tradeOccurs: false,
      noTaxPrice,
      buyerPriceWithTax: null,
      sellerReceivesWithTax: null,
      buyerSurplusWithoutTax: 0,
      sellerSurplusWithoutTax: 0,
      buyerSurplusWithTax: 0,
      sellerSurplusWithTax: 0,
      taxRevenue: 0,
      deadweightLoss: 0
    }
  }

  const tradeOccurs = potentialGainsFromTrade >= tax
  if (!tradeOccurs) {
    return {
      buyerValue,
      sellerCost,
      tax,
      potentialGainsFromTrade: roundCh08(potentialGainsFromTrade),
      tradeOccurs: false,
      noTaxPrice,
      buyerPriceWithTax: null,
      sellerReceivesWithTax: null,
      buyerSurplusWithoutTax,
      sellerSurplusWithoutTax,
      buyerSurplusWithTax: 0,
      sellerSurplusWithTax: 0,
      taxRevenue: 0,
      deadweightLoss: roundCh08(potentialGainsFromTrade)
    }
  }

  const remainingSurplus = potentialGainsFromTrade - tax
  const eachSurplus = remainingSurplus / 2
  const buyerPriceWithTax = buyerValue - eachSurplus
  const sellerReceivesWithTax = sellerCost + eachSurplus

  return {
    buyerValue,
    sellerCost,
    tax,
    potentialGainsFromTrade: roundCh08(potentialGainsFromTrade),
    tradeOccurs: true,
    noTaxPrice,
    buyerPriceWithTax: roundCh08(buyerPriceWithTax),
    sellerReceivesWithTax: roundCh08(sellerReceivesWithTax),
    buyerSurplusWithoutTax,
    sellerSurplusWithoutTax,
    buyerSurplusWithTax: roundCh08(eachSurplus),
    sellerSurplusWithTax: roundCh08(eachSurplus),
    taxRevenue: roundCh08(tax),
    deadweightLoss: 0
  }
}

/**
 * Builds a linear market anchored at a fixed equilibrium (Q1 = 100, P1 = 50)
 * given target point elasticities of demand and supply at equilibrium,
 * and computes the resulting tax distortion and DWL.
 */
export function calculateElasticityMarket(
  demandElasticity: number,
  supplyElasticity: number,
  tax: number,
  anchorQuantity = 100,
  anchorPrice = 50
): ElasticityMarketResult {
  const ed = Math.max(0.15, Math.min(5, demandElasticity))
  const es = Math.max(0.15, Math.min(5, supplyElasticity))

  const demandSlope = anchorPrice / (ed * anchorQuantity)
  const demandIntercept = anchorPrice + demandSlope * anchorQuantity

  const supplySlope = anchorPrice / (es * anchorQuantity)
  const supplyIntercept = anchorPrice - supplySlope * anchorQuantity

  const params: Ch08LinearMarketParams = {
    demandIntercept,
    demandSlope,
    supplyIntercept,
    supplySlope
  }

  const welfare = calculateTaxWelfare(params, tax)

  return {
    demandElasticity: roundCh08(ed, 2),
    supplyElasticity: roundCh08(es, 2),
    tax,
    params,
    welfare
  }
}

/**
 * Returns the revenue-maximizing tax rate T* for a linear market:
 * R(T) = T * (a - c - T) / (b + d) => maximized at T* = (a - c) / 2.
 */
export function calculateRevenueMaximizingTax(params: Ch08LinearMarketParams): {
  optimalTax: number
  maxRevenue: number
  dwlAtOptimalTax: number
} {
  const optimalTax = (params.demandIntercept - params.supplyIntercept) / 2
  const res = calculateTaxWelfare(params, optimalTax)
  return {
    optimalTax: roundCh08(optimalTax),
    maxRevenue: res.taxRevenue,
    dwlAtOptimalTax: res.deadweightLoss
  }
}

/**
 * Generates sample points along the DWL curve and Laffer curve from T = 0 to prohibitive tax.
 */
export function generateLafferCurvePoints(
  params: Ch08LinearMarketParams,
  steps = 60
): LafferPoint[] {
  const maxTax = Math.max(1, params.demandIntercept - params.supplyIntercept)
  const points: LafferPoint[] = []

  for (let i = 0; i <= steps; i++) {
    const tax = (maxTax * i) / steps
    const res = calculateTaxWelfare(params, tax)
    points.push({
      tax: roundCh08(tax),
      quantity: res.taxQuantity,
      taxRevenue: res.taxRevenue,
      deadweightLoss: res.deadweightLoss
    })
  }

  return points
}

/**
 * Helper for discrete tax examples such as a hotel room tax.
 */
export function calculateDiscreteTaxOutcome(
  initialQuantity: number,
  postTaxQuantity: number,
  tax: number
): DiscreteTaxOutcome {
  const quantityDrop = Math.max(0, initialQuantity - postTaxQuantity)
  const taxRevenue = tax * postTaxQuantity
  const deadweightLoss = 0.5 * tax * quantityDrop

  return {
    tax,
    quantity: postTaxQuantity,
    quantityDrop,
    taxRevenue: roundCh08(taxRevenue),
    deadweightLoss: roundCh08(deadweightLoss)
  }
}

export function formatCh08Currency(value: number, decimals = 0): string {
  const sign = value < 0 ? '-' : ''
  const absVal = Math.abs(value)
  return `${sign}$${absVal.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })}`
}
