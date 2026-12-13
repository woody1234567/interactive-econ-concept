import { describe, expect, it } from 'vitest'
import {
  computeBondYield,
  computeClosedEconomyAccounts,
  computeFundGrowthSeries,
  computeLoanableFundsEquilibrium,
  computeRealInterestRate,
  computeStockMetrics,
  computeStudentLoanMarket,
  computeTaxedSavingCompounding,
  evaluateLoanableFundsAtRate,
  solveClosedEconomyEquilibriumRate
} from '../utils/ch26Economy'

describe('ch26Economy - Saving, Investment, and the Financial System', () => {
  it('prices bonds higher for longer term, higher credit risk, and taxable status', () => {
    const shortTreasury = computeBondYield({
      termYears: 2,
      creditTier: 'treasury',
      taxExempt: false
    })
    const longTreasury = computeBondYield({
      termYears: 30,
      creditTier: 'treasury',
      taxExempt: false
    })
    const junkBond = computeBondYield({
      termYears: 10,
      creditTier: 'high_yield',
      taxExempt: false
    })
    const muniBond = computeBondYield({
      termYears: 10,
      creditTier: 'treasury',
      taxExempt: true
    })
    const taxableSameTerm = computeBondYield({
      termYears: 10,
      creditTier: 'treasury',
      taxExempt: false
    })

    expect(longTreasury.nominalYieldPct).toBeGreaterThan(shortTreasury.nominalYieldPct)
    expect(junkBond.nominalYieldPct).toBeGreaterThan(taxableSameTerm.nominalYieldPct)
    expect(muniBond.nominalYieldPct).toBeLessThan(taxableSameTerm.nominalYieldPct)
  })

  it('calculates stock P/E ratio, dividend yield, and retained earnings', () => {
    const metrics = computeStockMetrics(60, 4, 1.5)
    expect(metrics.peRatio).toBe(15)
    expect(metrics.dividendYieldPct).toBe(2.5)
    expect(metrics.payoutRatioPct).toBe(37.5)
    expect(metrics.retainedEarningsPerShare).toBe(2.5)
    expect(metrics.valuationLabel).toBe('接近歷史常態水準')
  })

  it('shows index funds outperform active funds with higher fees over long horizons', () => {
    const result = computeFundGrowthSeries(10000, 8, 1.5, 0.1, 30)
    expect(result.finalIndex).toBeGreaterThan(result.finalActive)
    expect(result.totalFeeGap).toBe(result.finalIndex - result.finalActive)
    expect(result.series).toHaveLength(31)
  })

  it('computes closed-economy national income identities (S = I) accurately', () => {
    // Quick Check Q3 style check: Y = 1000, G = 200, T = 150, I = 250 => C = 550, S_priv = 300, S_pub = -50
    const qc3 = computeClosedEconomyAccounts(1000, 550, 150, 200)
    expect(qc3.privateSaving).toBe(300)
    expect(qc3.publicSaving).toBe(-50)
    expect(qc3.nationalSaving).toBe(250)
    expect(qc3.investment).toBe(250)
    expect(qc3.budgetStatus).toBe('deficit')

    // Problem 4 style check: Y = 8, T = 1.5, S_priv = 0.5 => C = 6.0; S_pub = 0.2 => G = 1.3; S = I = 0.7
    const prob4 = computeClosedEconomyAccounts(8, 6, 1.5, 1.3)
    expect(prob4.privateSaving).toBeCloseTo(0.5, 5)
    expect(prob4.publicSaving).toBeCloseTo(0.2, 5)
    expect(prob4.nationalSaving).toBeCloseTo(0.7, 5)
    expect(prob4.budgetStatus).toBe('surplus')
  })

  it('solves Funlandia closed-economy equilibrium real interest rate', () => {
    // Y = 10000, C = 6000, T = 1500, G = 1700, I = 3300 - 100r
    const res = solveClosedEconomyEquilibriumRate(10000, 6000, 1500, 1700, 3300, 100)
    expect(res.privateSaving).toBe(2500)
    expect(res.publicSaving).toBe(-200)
    expect(res.nationalSaving).toBe(2300)
    expect(res.investment).toBe(2300)
    expect(res.equilibriumRealRatePct).toBe(10)
  })

  it('reproduces all loanable funds equilibria and policy shifts exactly', () => {
    const base = computeLoanableFundsEquilibrium(0, 0)
    expect(base.equilibriumRatePct).toBe(5)
    expect(base.equilibriumQuantity).toBe(1200)

    // Policy 1: Saving incentives (+600 supply shift) -> r = 4%, Q = 1600
    const savingIncentive = computeLoanableFundsEquilibrium(600, 0)
    expect(savingIncentive.equilibriumRatePct).toBe(4)
    expect(savingIncentive.equilibriumQuantity).toBe(1600)

    // Policy 2: Investment incentives (+600 demand shift) -> r = 6%, Q = 1400
    const investmentIncentive = computeLoanableFundsEquilibrium(0, 600)
    expect(investmentIncentive.equilibriumRatePct).toBe(6)
    expect(investmentIncentive.equilibriumQuantity).toBe(1400)

    // Policy 3: Budget deficit (-600 supply shift) -> r = 6%, Q = 800, crowding out = 400
    const deficit = computeLoanableFundsEquilibrium(-600, 0)
    expect(deficit.equilibriumRatePct).toBe(6)
    expect(deficit.equilibriumQuantity).toBe(800)
    expect(deficit.crowdingOutAmount).toBe(400)
  })

  it('diagnoses shortage and surplus at non-equilibrium interest rates', () => {
    const low = evaluateLoanableFundsAtRate(3)
    expect(low.status).toBe('shortage')
    expect(low.quantityDemanded).toBeGreaterThan(low.quantitySupplied)

    const high = evaluateLoanableFundsAtRate(7)
    expect(high.status).toBe('surplus')
    expect(high.quantitySupplied).toBeGreaterThan(high.quantityDemanded)

    const eq = evaluateLoanableFundsAtRate(5)
    expect(eq.status).toBe('equilibrium')
    expect(eq.gap).toBe(0)
  })

  it('computes real interest rate and 30-year taxed saving compounding accurately', () => {
    expect(computeRealInterestRate(7.5, 2.5)).toBe(5)

    // $1,000 for 30 years at 9% untaxed vs 33% tax (6% after-tax)
    const comp = computeTaxedSavingCompounding(1000, 9, 33, 30)
    expect(comp.afterTaxRatePct).toBeCloseTo(6.03, 1)
    expect(comp.untaxedFinalValue).toBe(13268)
    // With exact 33% tax, after-tax rate is 6.03%; check near $5,743-$5,800
    expect(comp.taxedFinalValue).toBeGreaterThan(5700)
    expect(comp.taxedFinalValue).toBeLessThan(5850)

    // With 33.333% (1/3) tax => exactly 6% => $5,743
    const compOneThird = computeTaxedSavingCompounding(1000, 9, 100 / 3, 30)
    expect(compOneThird.taxedFinalValue).toBe(5743)
  })

  it('models the 3-student loanable funds market (Harry, Ron, Hermione)', () => {
    const at7 = computeStudentLoanMarket(7)
    expect(at7.quantitySupplied).toBe(1000)
    expect(at7.quantityDemanded).toBe(2000)
    expect(at7.status).toBe('shortage')

    const at10 = computeStudentLoanMarket(10)
    expect(at10.quantitySupplied).toBe(2000)
    expect(at10.quantityDemanded).toBe(1000)
    expect(at10.status).toBe('surplus')

    const at8 = computeStudentLoanMarket(8)
    expect(at8.status).toBe('equilibrium')
    expect(at8.quantitySupplied).toBe(1000)
    expect(at8.quantityDemanded).toBe(1000)
    expect(at8.totalAutarkyWealth).toBe(3330)
    expect(at8.totalMarketWealth).toBe(3480)
    expect(at8.totalGain).toBe(150)

    const harry = at8.students.find((s) => s.id === 'harry')
    const ron = at8.students.find((s) => s.id === 'ron')
    const hermione = at8.students.find((s) => s.id === 'hermione')
    expect(harry?.marketFinalWealth).toBe(1080)
    expect(ron?.marketFinalWealth).toBe(1080)
    expect(hermione?.marketFinalWealth).toBe(1320)
  })
})
