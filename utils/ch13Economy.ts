// Chapter 13: The Costs of Production — Pure Economic Models & Calculations

export interface ProfitScenarioInput {
  totalRevenue: number
  explicitOperatingCost: number
  forgoneWagePerHour: number
  ownerHours: number
  totalCapitalInvested: number
  borrowedCapital: number
  interestRatePct: number
}

export interface ProfitComparisonResult {
  totalRevenue: number
  explicitOperatingCost: number
  ownSavingsCapital: number
  borrowedCapital: number
  loanInterestExplicit: number
  forgoneSavingsInterestImplicit: number
  totalCapitalOpportunityCost: number
  forgoneTimeImplicit: number
  totalExplicitCost: number
  totalImplicitCost: number
  totalOpportunityCost: number
  accountingProfit: number
  economicProfit: number
  decision: 'stay' | 'breakeven' | 'exit'
}

export function evaluateProfitComparison(input: ProfitScenarioInput): ProfitComparisonResult {
  const totalCapital = Math.max(0, input.totalCapitalInvested)
  const borrowed = Math.min(Math.max(0, input.borrowedCapital), totalCapital)
  const ownSavings = totalCapital - borrowed
  const rate = Math.max(0, input.interestRatePct) / 100

  const loanInterestExplicit = borrowed * rate
  const forgoneSavingsInterestImplicit = ownSavings * rate
  const totalCapitalOpportunityCost = loanInterestExplicit + forgoneSavingsInterestImplicit
  const forgoneTimeImplicit = Math.max(0, input.forgoneWagePerHour) * Math.max(0, input.ownerHours)

  const explicitOperating = Math.max(0, input.explicitOperatingCost)
  const totalExplicitCost = explicitOperating + loanInterestExplicit
  const totalImplicitCost = forgoneTimeImplicit + forgoneSavingsInterestImplicit
  const totalOpportunityCost = totalExplicitCost + totalImplicitCost

  const accountingProfit = input.totalRevenue - totalExplicitCost
  const economicProfit = input.totalRevenue - totalOpportunityCost

  const decision: 'stay' | 'breakeven' | 'exit' =
    economicProfit > 0 ? 'stay' : economicProfit < 0 ? 'exit' : 'breakeven'

  return {
    totalRevenue: input.totalRevenue,
    explicitOperatingCost: explicitOperating,
    ownSavingsCapital: ownSavings,
    borrowedCapital: borrowed,
    loanInterestExplicit,
    forgoneSavingsInterestImplicit,
    totalCapitalOpportunityCost,
    forgoneTimeImplicit,
    totalExplicitCost,
    totalImplicitCost,
    totalOpportunityCost,
    accountingProfit,
    economicProfit,
    decision
  }
}

export interface ProductionRow {
  inputQty: number
  output: number
  marginalProduct: number | null
  fixedCost: number
  variableCost: number
  totalCost: number
  marginalCostOfStep: number | null
}

export const CAROLINE_COOKIE_OUTPUTS = [0, 50, 90, 120, 140, 150, 155]
export const FARMER_JONES_WHEAT_OUTPUTS = [0, 3, 5, 6]

export function buildProductionSchedule(
  outputs: number[],
  fixedCost: number,
  unitInputCost: number
): ProductionRow[] {
  return outputs.map((output, idx) => {
    const prevOutput = idx > 0 ? outputs[idx - 1] : null
    const marginalProduct = prevOutput !== null ? output - prevOutput : null
    const variableCost = idx * unitInputCost
    const totalCost = fixedCost + variableCost
    const marginalCostOfStep =
      marginalProduct !== null && marginalProduct > 0 ? unitInputCost / marginalProduct : null

    return {
      inputQty: idx,
      output,
      marginalProduct,
      fixedCost,
      variableCost,
      totalCost,
      marginalCostOfStep
    }
  })
}

export interface CostScheduleRow {
  q: number
  tc: number
  fc: number
  vc: number
  afc: number | null
  avc: number | null
  atc: number | null
  mc: number | null
}

// Conrad's Coffee Shop: VC(Q) = 0.1 * Q^2 + 0.2 * Q, FC = $3.00
export function conradVariableCost(q: number): number {
  return Number((0.1 * q * q + 0.2 * q).toFixed(2))
}

export function buildConradCostSchedule(fixedCost = 3.0, maxQ = 10): CostScheduleRow[] {
  const rows: CostScheduleRow[] = []
  for (let q = 0; q <= maxQ; q++) {
    const vc = conradVariableCost(q)
    const tc = Number((fixedCost + vc).toFixed(2))
    const prevTc = q > 0 ? rows[q - 1].tc : null
    const mc = prevTc !== null ? Number((tc - prevTc).toFixed(2)) : null
    const afc = q > 0 ? Number((fixedCost / q).toFixed(2)) : null
    const avc = q > 0 ? Number((vc / q).toFixed(2)) : null
    const atc = q > 0 ? Number((tc / q).toFixed(2)) : null

    rows.push({
      q,
      tc,
      fc: Number(fixedCost.toFixed(2)),
      vc,
      afc,
      avc,
      atc,
      mc
    })
  }
  return rows
}

export function findEfficientScale(rows: CostScheduleRow[]): {
  minAtc: number
  quantities: number[]
} {
  const valid = rows.filter((r): r is CostScheduleRow & { atc: number } => r.atc !== null)
  if (valid.length === 0) {
    return { minAtc: 0, quantities: [] }
  }
  const minAtc = Math.min(...valid.map((r) => r.atc))
  const quantities = valid.filter((r) => Math.abs(r.atc - minAtc) < 1e-9).map((r) => r.q)
  return { minAtc, quantities }
}

export interface GpaAnalogyResult {
  currentGpa: number
  nextGrade: number
  newGpa: number
  delta: number
  direction: 'up' | 'down' | 'same'
}

export function evaluateGpaAnalogy(
  currentGpa: number,
  completedCourses: number,
  nextGrade: number
): GpaAnalogyResult {
  const n = Math.max(1, completedCourses)
  const newGpa = (currentGpa * n + nextGrade) / (n + 1)
  const delta = newGpa - currentGpa
  const direction: 'up' | 'down' | 'same' =
    Math.abs(delta) < 1e-6 ? 'same' : delta > 0 ? 'up' : 'down'
  return {
    currentGpa,
    nextGrade,
    newGpa: Number(newGpa.toFixed(3)),
    delta: Number(delta.toFixed(3)),
    direction
  }
}

// Typical firm with increasing then diminishing marginal product:
// Base FC = 3.0, Base VC(Q) = 0.015 Q^3 - 0.18 Q^2 + 1.10 Q
export interface TypicalCostPoint {
  q: number
  fc: number
  vc: number
  tc: number
  afc: number
  avc: number
  atc: number
  mc: number
}

export function typicalFirmCosts(
  q: number,
  lumpSumTax = 0,
  perUnitTax = 0,
  baseFixedCost = 3.0
): TypicalCostPoint {
  const safeQ = Math.max(0.25, q)
  const fc = baseFixedCost + Math.max(0, lumpSumTax)
  const unitTax = Math.max(0, perUnitTax)
  const vc = 0.015 * safeQ ** 3 - 0.18 * safeQ ** 2 + (1.1 + unitTax) * safeQ
  const tc = fc + vc
  const afc = fc / safeQ
  const avc = 0.015 * safeQ ** 2 - 0.18 * safeQ + (1.1 + unitTax)
  const atc = afc + avc
  const mc = 0.045 * safeQ ** 2 - 0.36 * safeQ + (1.1 + unitTax)

  return { q: safeQ, fc, vc, tc, afc, avc, atc, mc }
}

// Finds Q where MC(Q) = ATC(Q), which is the analytical minimum of ATC
export function findTypicalEfficientScale(
  lumpSumTax = 0,
  perUnitTax = 0,
  baseFixedCost = 3.0
): { q: number; atc: number } {
  let lo = 1.0
  let hi = 20.0
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    const pt = typicalFirmCosts(mid, lumpSumTax, perUnitTax, baseFixedCost)
    if (pt.mc < pt.atc) {
      lo = mid
    } else {
      hi = mid
    }
  }
  const q = (lo + hi) / 2
  const pt = typicalFirmCosts(q, lumpSumTax, perUnitTax, baseFixedCost)
  return { q: Number(q.toFixed(2)), atc: Number(pt.atc.toFixed(3)) }
}

// Short-run vs. Long-run ATC (Ford factory scale model)
export type FactorySize = 'small' | 'medium' | 'large'
export type ScaleRegion = 'economies' | 'constant' | 'diseconomies'

export function fordLongRunAtc(q: number): number {
  if (q < 1000) {
    return 10000 + 0.006 * (1000 - q) ** 2
  }
  if (q <= 1600) {
    return 10000
  }
  return 10000 + 0.008 * (q - 1600) ** 2
}

export function fordShortRunAtc(size: FactorySize, q: number): number {
  if (size === 'small') {
    // Tangent to LRATC at q = 550 (LRATC = 11215, slope = -5.4)
    return 11215 - 5.4 * (q - 550) + 0.03 * (q - 550) ** 2
  }
  if (size === 'medium') {
    // Tangent to LRATC at q = 1000 (LRATC = 10000), hits $12,000 at q = 1200
    return 10000 + 0.05 * (q - 1000) ** 2
  }
  // Large factory: tangent to LRATC at q = 1850 (LRATC = 10500, slope = +4.0)
  return 10500 + 4.0 * (q - 1850) + 0.03 * (q - 1850) ** 2
}

export function classifyScaleRegion(q: number): ScaleRegion {
  if (q < 1000) return 'economies'
  if (q <= 1600) return 'constant'
  return 'diseconomies'
}

export interface ScaleComparisonResult {
  atc1: number
  atc2: number
  region: ScaleRegion
}

export function evaluateScaleBetween(
  q1: number,
  tc1: number,
  q2: number,
  tc2: number
): ScaleComparisonResult {
  const atc1 = tc1 / q1
  const atc2 = tc2 / q2
  const diff = atc2 - atc1
  const region: ScaleRegion =
    Math.abs(diff) < 1e-6 ? 'constant' : diff < 0 ? 'economies' : 'diseconomies'
  return {
    atc1: Number(atc1.toFixed(4)),
    atc2: Number(atc2.toFixed(4)),
    region
  }
}

export function formatCh13Currency(value: number, decimals = 0): string {
  const sign = value < 0 ? '-' : ''
  const abs = Math.abs(value)
  return `${sign}$${abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })}`
}
