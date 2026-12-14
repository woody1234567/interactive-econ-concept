import { describe, it, expect } from 'vitest'
import {
  calcCompoundPriceLevel,
  calcMoneyMarketEquilibrium,
  getMoneyDemandCurvePoints,
  calcMoneyMarketDisequilibrium,
  calcMonetaryNeutrality,
  calcVelocity,
  calcQuantityGrowthPolicy,
  calcMonthlyToAnnualInflation,
  calcFisherEffect,
  calcRealRaise,
  calcShoeleatherWithdrawal,
  calcRelativePricePath,
  calcInterestTaxDistortion,
  calcCapitalGainsTaxDistortion,
  calcLoanRedistribution,
  CH30_FLASHCARDS,
  CH30_QUIZ_QUESTIONS,
  CH30_PROBLEMS,
  HYPERINFLATION_COUNTRIES,
  WIZARD_OF_OZ_ALLEGORIES
} from '../utils/ch30Economy'

describe('Chapter 30: Money Growth and Inflation Economy Model', () => {
  describe('Compound Price Level (80-year 3.6% example)', () => {
    it('reproduces ~17-fold price level increase over 80 years at 3.6% inflation', () => {
      const res = calcCompoundPriceLevel(0.05, 3.6, 80)
      expect(res.multiplier).toBeCloseTo(16.95, 1)
      expect(res.finalPrice).toBeCloseTo(0.85, 2)
      expect(res.totalPctIncrease).toBeGreaterThan(1590)
    })

    it('handles deflation (negative inflation rate)', () => {
      const res = calcCompoundPriceLevel(100, -2, 10)
      expect(res.finalPrice).toBeLessThan(100)
      expect(res.totalPctIncrease).toBeLessThan(0)
    })
  })

  describe('Money Market Equilibrium & Monetary Injection', () => {
    it('starts at P = 2 and 1/P = 0.5 when Ms = 100 and k = 50', () => {
      const eq = calcMoneyMarketEquilibrium(100, 50)
      expect(eq.priceLevel).toBeCloseTo(2, 5)
      expect(eq.valueOfMoney).toBeCloseTo(0.5, 5)
    })

    it('doubles P to 4 and halves 1/P to 0.25 when Ms doubles to 200', () => {
      const eq = calcMoneyMarketEquilibrium(200, 50)
      expect(eq.priceLevel).toBeCloseTo(4, 5)
      expect(eq.valueOfMoney).toBeCloseTo(0.25, 5)
    })

    it('raises P when credit cards reduce money demand factor k', () => {
      const eqBefore = calcMoneyMarketEquilibrium(100, 50)
      const eqAfter = calcMoneyMarketEquilibrium(100, 40)
      expect(eqAfter.priceLevel).toBeCloseTo(2.5, 5)
      expect(eqAfter.priceLevel).toBeGreaterThan(eqBefore.priceLevel)
      expect(eqAfter.valueOfMoney).toBeCloseTo(0.4, 5)
    })

    it('detects excess money supply immediately after injection at old P = 2', () => {
      const diseq = calcMoneyMarketDisequilibrium(200, 50, 2)
      expect(diseq.quantityDemanded).toBe(100)
      expect(diseq.excessSupply).toBe(100)
      expect(diseq.status).toBe('excess-supply')
    })

    it('generates downward-sloping money demand curve in (M, 1/P) space', () => {
      const pts = getMoneyDemandCurvePoints(50, 0.2, 1.0, 10)
      expect(pts.length).toBe(11)
      expect(pts[0].valueOfMoney).toBeCloseTo(1.0, 5)
      expect(pts[0].m).toBeCloseTo(50, 5)
      expect(pts[10].valueOfMoney).toBeCloseTo(0.2, 5)
      expect(pts[10].m).toBeCloseTo(250, 5)
    })
  })

  describe('Classical Dichotomy & Monetary Neutrality', () => {
    it('scales all nominal variables proportionally while keeping real variables unchanged', () => {
      const base = calcMonetaryNeutrality(1)
      const doubled = calcMonetaryNeutrality(2)

      expect(doubled.cornPriceUsd).toBe(base.cornPriceUsd * 2)
      expect(doubled.wheatPriceUsd).toBe(base.wheatPriceUsd * 2)
      expect(doubled.nominalWageUsd).toBe(base.nominalWageUsd * 2)
      expect(doubled.nominalGdpUsd).toBe(base.nominalGdpUsd * 2)

      expect(doubled.relativeCornToWheat).toBe(base.relativeCornToWheat)
      expect(doubled.realWageInCorn).toBe(base.realWageInCorn)
      expect(doubled.realGdpUnits).toBe(base.realGdpUnits)
      expect(doubled.realInterestRatePct).toBe(base.realInterestRatePct)
    })
  })

  describe('Velocity and Quantity Equation (M * V = P * Y)', () => {
    it('matches the pizza economy example: 100 pizzas at $10 with M = $50 => V = 20', () => {
      const res = calcVelocity(10, 100, 50)
      expect(res.nominalGdp).toBe(1000)
      expect(res.velocity).toBe(20)
    })

    it('matches Quick Check Q2: Nominal GDP $400, Real GDP $200, M $100 => P = 2, V = 4', () => {
      const res = calcVelocity(2, 200, 100)
      expect(res.nominalGdp).toBe(400)
      expect(res.velocity).toBe(4)
    })

    it('computes zero-inflation money growth when real output grows 5% and velocity is constant', () => {
      const holdM = calcQuantityGrowthPolicy(0, 0, 5)
      expect(holdM.approxInflationPct).toBe(-5)
      expect(holdM.exactInflationPct).toBeCloseTo(-4.76, 1)
      expect(holdM.requiredMoneyGrowthForZeroInflationPct).toBeCloseTo(5, 5)

      const target10 = calcQuantityGrowthPolicy(15.5, 0, 5)
      expect(target10.exactInflationPct).toBeCloseTo(10, 3)
    })
  })

  describe('Hyperinflation Threshold', () => {
    it('classifies >= 50% monthly inflation as hyperinflation (>100-fold annual increase)', () => {
      const hyper = calcMonthlyToAnnualInflation(50)
      expect(hyper.isHyperinflation).toBe(true)
      expect(hyper.annualMultiplier).toBeCloseTo(129.75, 1)

      const moderate = calcMonthlyToAnnualInflation(1)
      expect(moderate.isHyperinflation).toBe(false)
      expect(moderate.annualRatePct).toBeCloseTo(12.68, 1)
    })

    it('includes all four 1920s hyperinflation country series', () => {
      expect(HYPERINFLATION_COUNTRIES.map(c => c.id)).toEqual([
        'austria',
        'hungary',
        'germany',
        'poland'
      ])
    })
  })

  describe('Fisher Effect', () => {
    it('adjusts nominal rate one-for-one with expected inflation', () => {
      const base = calcFisherEffect(4, 3)
      expect(base.nominalRatePct).toBe(7)
      expect(base.realizedRealRatePct).toBe(4)

      const higher = calcFisherEffect(4, 8)
      expect(higher.nominalRatePct).toBe(12)
      expect(higher.realizedRealRatePct).toBe(4)
    })

    it('reduces realized real interest rate when actual inflation exceeds expected inflation', () => {
      const surprise = calcFisherEffect(4, 3, 5)
      expect(surprise.nominalRatePct).toBe(7)
      expect(surprise.realizedRealRatePct).toBe(2)
      expect(surprise.inflationSurprisePct).toBe(2)
    })
  })

  describe('Inflation Fallacy, Shoeleather & Relative-Price Variability', () => {
    it('demonstrates the inflation fallacy: 10% raise at 6% inflation equals 4% raise at 0% inflation', () => {
      expect(calcRealRaise(10, 6).realRaisePct).toBe(4)
      expect(calcRealRaise(4, 0).realRaisePct).toBe(4)
    })

    it('reduces average cash holdings from $100 to $25 when withdrawing $50/week instead of $200/4 weeks', () => {
      const once = calcShoeleatherWithdrawal(200, 1, 10)
      const weekly = calcShoeleatherWithdrawal(200, 4, 10)
      expect(once.withdrawalPerTrip).toBe(200)
      expect(once.averageCashHeld).toBe(100)
      expect(weekly.withdrawalPerTrip).toBe(50)
      expect(weekly.averageCashHeld).toBe(25)
      expect(weekly.annualInflationLossOnCash).toBeLessThan(once.annualInflationLossOnCash)
    })

    it('generates declining monthly relative price path when menu is fixed at 12% inflation', () => {
      const path = calcRelativePricePath(12, 1)
      expect(path.length).toBe(12)
      expect(path[0].relativePriceIndex).toBeGreaterThan(path[11].relativePriceIndex)

      const zeroPath = calcRelativePricePath(0, 1)
      expect(zeroPath[0].relativePriceIndex).toBeCloseTo(100, 5)
      expect(zeroPath[11].relativePriceIndex).toBeCloseTo(100, 5)
    })
  })

  describe('Inflation-Induced Tax Distortions', () => {
    it('reproduces Economy A (0% inflation) vs Economy B (8% inflation) at 25% tax rate', () => {
      const econA = calcInterestTaxDistortion(4, 0, 25, false)
      expect(econA.nominalRatePct).toBe(4)
      expect(econA.taxPaidPct).toBe(1)
      expect(econA.afterTaxNominalPct).toBe(3)
      expect(econA.afterTaxRealPct).toBe(3)
      expect(econA.effectiveTaxRateOnRealPct).toBeCloseTo(25, 5)

      const econB = calcInterestTaxDistortion(4, 8, 25, false)
      expect(econB.nominalRatePct).toBe(12)
      expect(econB.taxPaidPct).toBe(3)
      expect(econB.afterTaxNominalPct).toBe(9)
      expect(econB.afterTaxRealPct).toBe(1)
      expect(econB.effectiveTaxRateOnRealPct).toBeCloseTo(75, 5)

      const econBIndexed = calcInterestTaxDistortion(4, 8, 25, true)
      expect(econBIndexed.afterTaxRealPct).toBe(3)
    })

    it('reproduces Problem 6 (40% tax rate) after-tax real interest rates', () => {
      expect(calcInterestTaxDistortion(5, 5, 40).afterTaxRealPct).toBeCloseTo(1.0, 5)
      expect(calcInterestTaxDistortion(4, 2, 40).afterTaxRealPct).toBeCloseTo(1.6, 5)
      expect(calcInterestTaxDistortion(3, 1, 40).afterTaxRealPct).toBeCloseTo(1.4, 5)
    })

    it('reproduces Apple stock capital gains distortion ($10 -> $50 with 2x price level)', () => {
      const unindexed = calcCapitalGainsTaxDistortion(10, 50, 2, 25, false)
      expect(unindexed.nominalGain).toBe(40)
      expect(unindexed.inflationAdjustedCost).toBe(20)
      expect(unindexed.realGain).toBe(30)
      expect(unindexed.taxOwed).toBe(10)
      expect(unindexed.afterTaxRealGain).toBe(20)

      const indexed = calcCapitalGainsTaxDistortion(10, 50, 2, 25, true)
      expect(indexed.taxableGain).toBe(30)
      expect(indexed.taxOwed).toBe(7.5)
      expect(indexed.afterTaxRealGain).toBe(22.5)
    })
  })

  describe('Unexpected Inflation Loan Redistribution & Datasets', () => {
    it('enriches borrower during unexpected high inflation and enriches lender during deflation', () => {
      const hyper = calcLoanRedistribution(20000, 7, 10, 3, 15)
      expect(hyper.nominalRepayment).toBeCloseTo(39343.03, 1)
      expect(hyper.actualRealRepayment).toBeLessThan(hyper.expectedRealRepayment)
      expect(hyper.winner).toBe('borrower')

      const deflation = calcLoanRedistribution(20000, 7, 10, 3, -3)
      expect(deflation.actualRealRepayment).toBeGreaterThan(deflation.expectedRealRepayment)
      expect(deflation.winner).toBe('lender')
    })

    it('contains complete assessment and allegory datasets', () => {
      expect(CH30_FLASHCARDS.length).toBe(11)
      expect(CH30_QUIZ_QUESTIONS.length).toBe(6)
      expect(CH30_PROBLEMS.length).toBe(5)
      expect(WIZARD_OF_OZ_ALLEGORIES.length).toBe(7)
    })
  })
})
