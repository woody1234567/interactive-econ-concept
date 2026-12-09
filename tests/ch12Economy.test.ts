import { describe, expect, it } from 'vitest'
import {
  FEDERAL_RECEIPTS,
  FEDERAL_SPENDING,
  PROGRESSIVE_SEVEN_BRACKET_SCHEDULE,
  SIMPLE_TWO_BRACKET_SCHEDULE,
  computeBracketTax,
  computeBudgetBalance,
  computeCombinedTax,
  computeHorizontalEquity,
  computeLumpSumTax,
  computeLuxuryTaxIncidence,
  computePizzaTaxDwl,
  computeSavingCompounding,
  computeTaxExpenditureEquivalence,
  computeThreeTaxSystems,
  simulateFiscalReform
} from '../utils/ch12Economy'

describe('ch12Economy - Tax System Design models', () => {
  it('computes federal budget deficit from receipts and spending', () => {
    const totalReceipts = FEDERAL_RECEIPTS.reduce((sum, r) => sum + r.amountBillions, 0)
    const totalSpending = FEDERAL_SPENDING.reduce((sum, s) => sum + s.amountBillions, 0)
    expect(totalReceipts).toBe(2520)
    expect(totalSpending).toBe(3757)

    const balance = computeBudgetBalance(totalReceipts, totalSpending)
    expect(balance.status).toBe('deficit')
    expect(balance.balanceBillions).toBe(-1237)
    expect(balance.absBalanceBillions).toBe(1237)
  })

  it('simulates demographic fiscal reform gap closing', () => {
    const baseline = simulateFiscalReform(0, 0, 0)
    expect(baseline.remainingGapPctGdp).toBe(10)

    const fullTaxHike = simulateFiscalReform(10, 0, 0)
    expect(fullTaxHike.remainingGapPctGdp).toBe(0)
    expect(fullTaxHike.effectiveTaxRatePctGdp).toBe(40)
    expect(fullTaxHike.taxHikeRelativePct).toBeCloseTo(33.3, 1)
  })

  it('matches Joe & Jane pizza deadweight loss example exactly', () => {
    const res = computePizzaTaxDwl(8, 6, 5, 2)
    expect(res.totalCsBefore).toBe(4)
    expect(res.joeCsBefore).toBe(3)
    expect(res.janeCsBefore).toBe(1)
    expect(res.joeBuysAfter).toBe(true)
    expect(res.janeBuysAfter).toBe(false)
    expect(res.joeCsAfter).toBe(1)
    expect(res.janeCsAfter).toBe(0)
    expect(res.totalCsAfter).toBe(1)
    expect(res.taxRevenue).toBe(2)
    expect(res.totalCsLoss).toBe(3)
    expect(res.deadweightLoss).toBe(1)
  })

  it('matches the $1,000 40-year saving compounding example (8% vs 6% after 25% tax)', () => {
    const res = computeSavingCompounding(1000, 8, 25, 40)
    expect(res.effectiveRatePct).toBe(6)
    expect(res.untaxedFinal).toBeCloseTo(21724.52, 1)
    expect(res.taxedFinal).toBeCloseTo(10285.72, 1)
    expect(res.taxedToUntaxedRatio).toBeLessThan(0.5)
  })

  it('computes simple two-bracket tax ($60,000 -> $15,000 tax, 25% avg, 50% marginal)', () => {
    const res = computeBracketTax(60000, SIMPLE_TWO_BRACKET_SCHEDULE)
    expect(res.totalTax).toBeCloseTo(15000, 2)
    expect(res.averageRate).toBeCloseTo(0.25, 4)
    expect(res.marginalRate).toBeCloseTo(0.5, 4)
  })

  it('computes 7-bracket progressive income tax for $25,000 and $1,000,000', () => {
    const low = computeBracketTax(25000, PROGRESSIVE_SEVEN_BRACKET_SCHEDULE)
    // 10% of $8,925 ($892.50) + 15% of $16,075 ($2,411.25) = $3,303.75
    expect(low.totalTax).toBeCloseTo(3303.75, 2)
    expect(low.marginalRate).toBe(0.15)
    expect(low.averageRate).toBeCloseTo(3303.75 / 25000, 4)

    const high = computeBracketTax(1000000, PROGRESSIVE_SEVEN_BRACKET_SCHEDULE)
    expect(high.breakdown[0].taxPaid).toBeCloseTo(892.5, 2)
    expect(high.marginalRate).toBe(0.396)
    expect(high.averageRate).toBeLessThan(0.396)
  })

  it('computes lump-sum tax of $4,000 with 0% marginal rate', () => {
    const at20k = computeLumpSumTax(20000, 4000)
    expect(at20k.averageRate).toBeCloseTo(0.2, 4)
    expect(at20k.marginalRate).toBe(0)

    const at40k = computeLumpSumTax(40000, 4000)
    expect(at40k.averageRate).toBeCloseTo(0.1, 4)
    expect(at40k.marginalRate).toBe(0)
  })

  it('computes combined state (4%), payroll (15.3%), and federal tax at $20,000 and $40,000', () => {
    const at20k = computeCombinedTax(20000)
    // State: 800, Payroll: 3060, Federal: 892.5 + (20000 - 8925)*0.15 = 2553.75 -> Total: 6413.75
    expect(at20k.stateTax).toBeCloseTo(800, 2)
    expect(at20k.payrollTax).toBeCloseTo(3060, 2)
    expect(at20k.federalIncomeTax).toBeCloseTo(2553.75, 2)
    expect(at20k.totalTax).toBeCloseTo(6413.75, 2)
    expect(at20k.marginalTaxRate).toBeCloseTo(0.343, 4)

    const at40k = computeCombinedTax(40000)
    // State: 1600, Payroll: 6120, Federal: 892.5 + 27325*0.15 (4098.75) + 3750*0.25 (937.5) = 5928.75 -> Total: 13648.75
    expect(at40k.federalIncomeTax).toBeCloseTo(5928.75, 2)
    expect(at40k.totalTax).toBeCloseTo(13648.75, 2)
    expect(at40k.marginalTaxRate).toBeCloseTo(0.443, 4)
  })

  it('matches proportional, regressive, and progressive anchor values at $50k, $100k, $200k', () => {
    const p50 = computeThreeTaxSystems(50000)
    expect(p50.proportionalTax).toBeCloseTo(12500, 0)
    expect(p50.regressiveTax).toBeCloseTo(15000, 0)
    expect(p50.progressiveTax).toBeCloseTo(10000, 0)

    const p100 = computeThreeTaxSystems(100000)
    expect(p100.proportionalTax).toBeCloseTo(25000, 0)
    expect(p100.regressiveTax).toBeCloseTo(25000, 0)
    expect(p100.progressiveTax).toBeCloseTo(25000, 0)

    const p200 = computeThreeTaxSystems(200000)
    expect(p200.proportionalTax).toBeCloseTo(50000, 0)
    expect(p200.regressiveTax).toBeCloseTo(40000, 0)
    expect(p200.progressiveTax).toBeCloseTo(60000, 0)
  })

  it('computes horizontal equity deductions and luxury tax incidence', () => {
    const he = computeHorizontalEquity(100000, 40000, 60000, 100, 0, 0.25)
    expect(he.smithTaxableIncome).toBe(60000)
    expect(he.smithTax).toBe(15000)
    expect(he.jonesTaxableIncome).toBe(100000)
    expect(he.jonesTax).toBe(25000)

    const fur = computeLuxuryTaxIncidence(3.0, 1.0, 1000)
    expect(fur.buyerSharePct).toBe(25)
    expect(fur.workerSellerSharePct).toBe(75)
  })

  it('proves economic equivalence of direct subsidy vs tax expenditure', () => {
    const eq = computeTaxExpenditureEquivalence(5, 100, 50000, 0.2)
    expect(eq.economicallyIdentical).toBe(true)
    expect(eq.subsidyPlan.netBudgetImpact).toBe(-500)
    expect(eq.taxCreditPlan.netBudgetImpact).toBe(-500)
    expect(eq.subsidyPlan.actorNetIncome).toBe(40500)
    expect(eq.taxCreditPlan.actorNetIncome).toBe(40500)
  })
})
