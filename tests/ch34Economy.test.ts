import { describe, it, expect } from 'vitest'
import {
  BASE_INTEREST_RATE,
  BASE_MONEY_SUPPLY,
  BASE_OUTPUT,
  BASE_PRICE_LEVEL,
  calculateMoneyMarket,
  calculateLinkedAd,
  getAdOutputAtPrice,
  simulateTargetRegime,
  calculateZlbRealRate,
  calculateMultiplierRounds,
  calculateFiscalNetEffect,
  calculateTaxVsSpending,
  simulateBusinessCycle,
  CH34_FLASHCARDS,
  CH34_QUIZ_QUESTIONS,
  CH34_PROBLEMS
} from '../utils/ch34Economy'

describe('ch34Economy - Theory of Liquidity Preference & Money Market', () => {
  it('computes baseline equilibrium at 5% interest rate', () => {
    const eq = calculateMoneyMarket({})
    expect(eq.moneySupply).toBe(BASE_MONEY_SUPPLY)
    expect(eq.priceLevel).toBe(BASE_PRICE_LEVEL)
    expect(eq.equilibriumRate).toBe(BASE_INTEREST_RATE)
    expect(eq.status).toBe('equilibrium')
    expect(eq.excessMoney).toBe(0)
  })

  it('detects money surplus above equilibrium and shortage below equilibrium', () => {
    const highRate = calculateMoneyMarket({ testRate: 7 })
    expect(highRate.status).toBe('surplus')
    expect(highRate.moneyDemandedAtTestRate).toBe(800)
    expect(highRate.excessMoney).toBe(200)

    const lowRate = calculateMoneyMarket({ testRate: 3 })
    expect(lowRate.status).toBe('shortage')
    expect(lowRate.moneyDemandedAtTestRate).toBe(1200)
    expect(lowRate.excessMoney).toBe(-200)
  })

  it('links higher price level to higher interest rate and lower output along AD', () => {
    const base = calculateLinkedAd({ priceLevel: 100 })
    const highP = calculateLinkedAd({ priceLevel: 140 })
    const lowP = calculateLinkedAd({ priceLevel: 60 })

    expect(base.output).toBe(BASE_OUTPUT)
    expect(highP.moneyMarket.equilibriumRate).toBe(7)
    expect(highP.output).toBe(1800)
    expect(lowP.moneyMarket.equilibriumRate).toBe(3)
    expect(lowP.output).toBe(2200)
    expect(highP.adCurveShift).toBe(0) // movement along AD, not a shift
  })

  it('links monetary injection to lower interest rate and rightward AD shift', () => {
    const injection = calculateLinkedAd({ moneySupply: 1200, priceLevel: 100 })
    expect(injection.moneyMarket.equilibriumRate).toBe(3)
    expect(injection.output).toBe(2200)
    expect(injection.adCurveShift).toBe(200)
    expect(getAdOutputAtPrice(140, 1200)).toBe(2000)

    const contraction = calculateLinkedAd({ moneySupply: 800, priceLevel: 100 })
    expect(contraction.moneyMarket.equilibriumRate).toBe(7)
    expect(contraction.output).toBe(1800)
    expect(contraction.adCurveShift).toBe(-200)
  })
})

describe('ch34Economy - Interest-Rate Target & Zero Lower Bound', () => {
  it('shows interest-rate target stabilizes output against money demand shocks', () => {
    const shock = simulateTargetRegime(200)
    expect(shock.fixedMsRate).toBe(7)
    expect(shock.fixedMsOutputDelta).toBe(-200)
    expect(shock.rateTargetMs).toBe(1200)
    expect(shock.rateTargetRate).toBe(5)
    expect(shock.rateTargetOutputDelta).toBe(0)
  })

  it('enforces zero lower bound on nominal interest rate and computes real rate', () => {
    const zlbZeroInf = calculateZlbRealRate(-1, 0)
    expect(zlbZeroInf.nominalRate).toBe(0)
    expect(zlbZeroInf.atZeroLowerBound).toBe(true)
    expect(zlbZeroInf.realRate).toBe(0)
    expect(zlbZeroInf.minAchievableRealRate).toBe(0)

    const zlbFourInf = calculateZlbRealRate(0, 4)
    expect(zlbFourInf.atZeroLowerBound).toBe(true)
    expect(zlbFourInf.realRate).toBe(-4)
    expect(zlbFourInf.minAchievableRealRate).toBe(-4)
  })
})

describe('ch34Economy - Fiscal Multiplier, Crowding Out & Taxes', () => {
  it('matches canonical spending multiplier examples', () => {
    // $20B Boeing order with MPC = 3/4 -> multiplier = 4, total = $80B
    const boeing = calculateMultiplierRounds(20, 0.75)
    expect(boeing.multiplier).toBe(4)
    expect(boeing.totalShift).toBe(80)
    expect(boeing.rounds[0].delta).toBe(20)
    expect(boeing.rounds[1].delta).toBe(15)
    expect(boeing.rounds[2].delta).toBe(11.25)

    // MPC = 1/2 -> multiplier = 2, total = $40B
    const halfMpc = calculateMultiplierRounds(20, 0.5)
    expect(halfMpc.multiplier).toBe(2)
    expect(halfMpc.totalShift).toBe(40)

    // Overseas recession -$10B NX with MPC = 3/4 -> -$40B
    const nxShock = calculateMultiplierRounds(-10, 0.75)
    expect(nxShock.totalShift).toBe(-40)

    // Quiz Q4: $1,200 with MPC = 2/3 -> $3,600
    const quizQ4 = calculateMultiplierRounds(1200, 2 / 3)
    expect(quizQ4.multiplier).toBe(3)
    expect(quizQ4.totalShift).toBe(3600)
  })

  it('models crowding out reducing net AD shift below gross and potentially below initial G', () => {
    const noCrowdingOut = calculateFiscalNetEffect(20, 0.75, 0)
    expect(noCrowdingOut.grossMultiplierShift).toBe(80)
    expect(noCrowdingOut.crowdingOutAmount).toBe(0)
    expect(noCrowdingOut.netAdShift).toBe(80)
    expect(noCrowdingOut.netExceedsInitial).toBe(true)

    const strongCrowdingOut = calculateFiscalNetEffect(20, 0.75, 0.95)
    expect(strongCrowdingOut.netAdShift).toBeLessThan(20)
    expect(strongCrowdingOut.netExceedsInitial).toBe(false)
    expect(strongCrowdingOut.deltaInterestRate).toBeGreaterThan(0)
  })

  it('compares government purchases, permanent tax cuts, temporary tax cuts, and balanced budget', () => {
    const res = calculateTaxVsSpending(20, 0.75, 0.3)
    expect(res.spendingInitial).toBe(20)
    expect(res.spendingTotal).toBe(80)
    expect(res.permanentTaxInitial).toBe(15)
    expect(res.permanentTaxTotal).toBe(60)
    expect(res.temporaryTaxInitial).toBe(4.5)
    expect(res.temporaryTaxTotal).toBe(18)
    expect(res.balancedBudgetNet).toBe(20)
  })
})

describe('ch34Economy - Stabilization Policy, Lags & Automatic Stabilizers', () => {
  it('simulates 12 quarters showing automatic stabilizers dampen volatility while balanced-budget rules amplify it', () => {
    const cycle = simulateBusinessCycle('pessimism', 4)
    expect(cycle).toHaveLength(12)

    const trough = cycle[2] // Q3 peak of pessimism
    expect(trough.noPolicy).toBeLessThan(0)
    expect(Math.abs(trough.autoStabilizer)).toBeLessThan(Math.abs(trough.noPolicy))
    expect(Math.abs(trough.balancedBudgetRule)).toBeGreaterThan(Math.abs(trough.noPolicy))
    expect(Math.abs(trough.timelyActive)).toBeLessThan(Math.abs(trough.autoStabilizer))

    // Lagged policy creates positive overshoot around Q7 after downturn ends
    expect(cycle[6].laggedActive).toBeGreaterThan(0)
  })

  it('provides complete assessment datasets', () => {
    expect(CH34_FLASHCARDS.length).toBeGreaterThanOrEqual(8)
    expect(CH34_QUIZ_QUESTIONS.length).toBe(6)
    expect(CH34_PROBLEMS.length).toBe(6)
  })
})
