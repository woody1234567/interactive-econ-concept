import { describe, it, expect } from 'vitest'
import {
  simulateStabilizationWave,
  simulateFiscalStimulus,
  BENCHMARK_SPENDING_MULTIPLIER,
  BENCHMARK_TAX_CUT_MULTIPLIER,
  simulatePhillipsTimeInconsistency,
  calculateFeedbackRuleMoneyGrowth,
  simulateDisinflation,
  calculateRealRateSpace,
  simulateDebtSustainability,
  calculateSustainableDeficitBillions,
  calculateDebtLifetimeShare,
  simulateCompoundSavingTax,
  simulateNationalSavingEffect,
  CH36_FLASHCARDS,
  CH36_QUIZ_QUESTIONS,
  CH36_PROBLEMS
} from '../utils/ch36Economy'

describe('ch36Economy - Debate 1: Stabilization & Policy Lags', () => {
  it('returns zero policy effect in passive mode (strength = 0)', () => {
    const res = simulateStabilizationWave({ lagMonths: 6, strength: 0 })
    expect(res.volatilityChangePct).toBe(0)
    expect(res.verdict).toBe('neutral')
    expect(res.points.every(p => p.policyEffect === 0)).toBe(true)
  })

  it('strongly stabilizes the cycle when lag is 0', () => {
    const res = simulateStabilizationWave({ lagMonths: 0, strength: 0.7 })
    expect(res.verdict).toBe('stabilized')
    expect(res.netRms).toBeLessThan(res.naturalRms * 0.4)
  })

  it('destabilizes the cycle when legislative lag reaches half a cycle (16 months)', () => {
    const res = simulateStabilizationWave({ lagMonths: 16, strength: 0.7 })
    expect(res.verdict).toBe('destabilized')
    expect(res.volatilityChangePct).toBeGreaterThan(20)
  })
})

describe('ch36Economy - Debate 2: Spending Hikes vs. Tax Cuts', () => {
  it('verifies Keynesian spending multiplier exceeds tax-cut multiplier by exactly 1', () => {
    const res = simulateFiscalStimulus({
      budgetBillions: 800,
      spendingSharePct: 50,
      mpc: 0.6,
      futureTaxDiscount: 0,
      supplySideBoost: 0
    })
    expect(res.keynesianSpendingMultiplier).toBeCloseTo(2.5, 2)
    expect(res.keynesianTaxCutMultiplier).toBeCloseTo(1.5, 2)
    expect(res.keynesianSpendingMultiplier - res.keynesianTaxCutMultiplier).toBeCloseTo(1.0, 2)
  })

  it('matches benchmark multipliers ($1.59 spending vs. $0.99 tax cut)', () => {
    expect(BENCHMARK_SPENDING_MULTIPLIER).toBe(1.59)
    expect(BENCHMARK_TAX_CUT_MULTIPLIER).toBe(0.99)
  })

  it('shows tax cuts shift AS more and create lower price pressure than pure spending hikes', () => {
    const pureSpending = simulateFiscalStimulus({
      budgetBillions: 800,
      spendingSharePct: 100,
      mpc: 0.6,
      futureTaxDiscount: 0.15,
      supplySideBoost: 0.35
    })
    const pureTaxCuts = simulateFiscalStimulus({
      budgetBillions: 800,
      spendingSharePct: 0,
      mpc: 0.6,
      futureTaxDiscount: 0.15,
      supplySideBoost: 0.35
    })
    expect(pureTaxCuts.asShiftIndex).toBeGreaterThan(pureSpending.asShiftIndex)
    expect(pureTaxCuts.pricePressureIndex).toBeLessThan(pureSpending.pricePressureIndex)
  })
})

describe('ch36Economy - Debate 3: Rules vs. Discretion', () => {
  it('models time inconsistency stages along the Phillips curve', () => {
    const rule = simulatePhillipsTimeInconsistency('rule_credible', 5)
    expect(rule.actualInflationPct).toBe(0)
    expect(rule.unemploymentPct).toBe(5)

    const surprise = simulatePhillipsTimeInconsistency('discretion_surprise', 5)
    expect(surprise.actualInflationPct).toBe(3)
    expect(surprise.unemploymentPct).toBe(2)

    const skeptical = simulatePhillipsTimeInconsistency('discretion_skeptical', 5)
    expect(skeptical.expectedInflationPct).toBe(3)
    expect(skeptical.actualInflationPct).toBe(3)
    expect(skeptical.unemploymentPct).toBe(5)
  })

  it('computes active feedback money growth rule (+1% per 1% unemployment above natural rate)', () => {
    expect(calculateFeedbackRuleMoneyGrowth(5, 5, 3)).toBe(3)
    expect(calculateFeedbackRuleMoneyGrowth(7.5, 5, 3)).toBe(5.5)
    expect(calculateFeedbackRuleMoneyGrowth(4, 5, 3)).toBe(2)
  })
})

describe('ch36Economy - Debate 4: Zero Inflation vs. Moderate Inflation', () => {
  it('computes 20% annual output loss when reducing inflation from 4% to 0% with sacrifice ratio 5', () => {
    const res = simulateDisinflation({
      initialInflationPct: 4,
      targetInflationPct: 0,
      sacrificeRatio: 5,
      credibilityDiscountPct: 0
    })
    expect(res.inflationReductionPct).toBe(4)
    expect(res.rawOutputLossPct).toBe(20)
    expect(res.adjustedOutputLossPct).toBe(20)
    expect(res.breakEvenYears).toBeGreaterThan(0)
  })

  it('reduces output loss when central bank credibility lowers expectations', () => {
    const res = simulateDisinflation({
      initialInflationPct: 4,
      targetInflationPct: 0,
      sacrificeRatio: 5,
      credibilityDiscountPct: 40
    })
    expect(res.adjustedOutputLossPct).toBe(12)
  })

  it('shows zero inflation rules out negative real interest rates under the zero lower bound', () => {
    const zeroInf = calculateRealRateSpace(0, 0)
    expect(zeroInf.canAchieveNegativeRealRate).toBe(false)
    expect(zeroInf.minAchievableRealRatePct).toBe(0)

    const modInf = calculateRealRateSpace(0, 3)
    expect(modInf.canAchieveNegativeRealRate).toBe(true)
    expect(modInf.realRatePct).toBe(-3)
    expect(modInf.realWageAdjustmentWithFrozenNominalPct).toBe(-3)
  })
})

describe('ch36Economy - Debate 5: Balanced Budget & Debt Sustainability', () => {
  it('computes $565B sustainable deficit for $11.3T debt at 5% nominal GDP growth', () => {
    const sustainable = calculateSustainableDeficitBillions(11.3, 3, 2)
    expect(sustainable).toBe(565)
  })

  it('computes $36,000 debt as 1.8% (< 2%) of $2,000,000 lifetime income', () => {
    const res = calculateDebtLifetimeShare(36000, 50000, 40)
    expect(res.lifetimeIncome).toBe(2000000)
    expect(res.sharePct).toBe(1.8)
  })

  it('shows 12% GDP deficit at 5% nominal growth leads to explosive debt ratio over 20 years', () => {
    const res = simulateDebtSustainability({
      initialDebtToGdpPct: 70,
      realGrowthPct: 3,
      inflationPct: 2,
      deficitToGdpPct: 12,
      years: 20
    })
    expect(res.steadyStateDebtToGdpPct).toBe(240)
    expect(res.finalDebtToGdpPct).toBeGreaterThan(170)
    expect(res.status).toBe('explosive')
  })

  it('keeps debt-to-GDP stable when deficit equals debt * nominalGrowth', () => {
    const res = simulateDebtSustainability({
      initialDebtToGdpPct: 70,
      realGrowthPct: 3,
      inflationPct: 2,
      deficitToGdpPct: 3.5,
      years: 20
    })
    expect(res.stableDeficitToGdpPct).toBe(3.5)
    expect(res.finalDebtToGdpPct).toBeCloseTo(70, 0)
    expect(res.status).toBe('stable')
  })
})

describe('ch36Economy - Debate 6: Saving Tax Reform', () => {
  it('matches the 45-year $1,000 compound example ($72,900 tax-free vs. $13,800 at 40% tax)', () => {
    const res = simulateCompoundSavingTax({
      principal: 1000,
      years: 45,
      preTaxReturnPct: 10,
      personalTaxRatePct: 40
    })
    expect(res.afterTaxReturnPct).toBe(6)
    expect(res.taxFreeFinal).toBeCloseTo(72890.48, 0)
    expect(res.taxedFinal).toBeCloseTo(13764.61, 0)
    expect(res.wealthLostPct).toBeGreaterThan(80)
  })

  it('applies double taxation when corporate tax is active', () => {
    const single = simulateCompoundSavingTax({
      principal: 1000,
      years: 45,
      preTaxReturnPct: 10,
      personalTaxRatePct: 30,
      corporateTaxRatePct: 0
    })
    const doubleTax = simulateCompoundSavingTax({
      principal: 1000,
      years: 45,
      preTaxReturnPct: 10,
      personalTaxRatePct: 30,
      corporateTaxRatePct: 25
    })
    expect(doubleTax.effectiveTaxRatePct).toBe(47.5)
    expect(doubleTax.taxedFinal).toBeLessThan(single.taxedFinal)
  })

  it('detects when tax breaks backfire and reduce total national saving', () => {
    const backfire = simulateNationalSavingEffect({
      substitutionEffect: 60,
      incomeEffect: 40,
      taxRevenueLoss: 50
    })
    expect(backfire.privateSavingChange).toBe(20)
    expect(backfire.publicSavingChange).toBe(-50)
    expect(backfire.nationalSavingChange).toBe(-30)
    expect(backfire.backfired).toBe(true)
  })
})

describe('ch36Economy - Assessment Datasets', () => {
  it('contains 12 flashcards, 6 quiz questions, and 5 problems', () => {
    expect(CH36_FLASHCARDS.length).toBe(12)
    expect(CH36_QUIZ_QUESTIONS.length).toBe(6)
    expect(CH36_PROBLEMS.length).toBe(5)
  })
})
