import { describe, expect, it } from 'vitest'
import {
  calcActiveVsIndexGrowth,
  calcAnnuityPresentValue,
  calcBreakEvenRate,
  calcExpectedCoinFlipStreaks,
  calcFutureValue,
  calcPortfolioStdDev,
  calcPresentValue,
  calcRiskReturnAllocation,
  calcRuleOf70FutureValue,
  calcRuleOf70Years,
  calcSqrtUtility,
  calcStockIntrinsicValue,
  classifyStockValuation,
  evaluateCoinFlipGamble,
  evaluateTwoOutcomeGamble,
  generateRandomWalk
} from '../utils/ch27Economy'

describe('ch27Economy - Time Value of Money', () => {
  it('computes future value with annual compounding ($100 at 5% for 10 years ≈ $163)', () => {
    const fv = calcFutureValue(100, 0.05, 10)
    expect(fv).toBeCloseTo(162.89, 2)
    expect(Math.round(fv)).toBe(163)
  })

  it('computes present value of $200 in 10 years at 5% (≈ $123) and 8% (≈ $93)', () => {
    expect(Math.round(calcPresentValue(200, 0.05, 10))).toBe(123)
    expect(Math.round(calcPresentValue(200, 0.08, 10))).toBe(93)
  })

  it('computes present value of $150 in 10 years at 7% (≈ $76.25)', () => {
    expect(calcPresentValue(150, 0.07, 10)).toBeCloseTo(76.25, 2)
  })

  it('computes million-dollar lottery annuity ($20,000/yr for 50 yrs at 7% ≈ $276,000)', () => {
    const pv = calcAnnuityPresentValue(20000, 0.07, 50)
    expect(pv).toBeCloseTo(276014.93, 0)
    expect(pv).toBeLessThan(400000)
    expect(calcAnnuityPresentValue(20000, 0, 50)).toBe(1000000)
  })

  it('computes break-even interest rate for corporate investment projects', () => {
    // $100M cost, $200M in 10 years -> ~7.18%
    expect(calcBreakEvenRate(100, 200, 10)).toBeCloseTo(0.07177, 4)
    // $10M cost, $15M in 4 years -> ~10.67%
    expect(calcBreakEvenRate(10, 15, 4)).toBeCloseTo(0.10668, 4)
  })

  it('applies compounding and Rule of 70 to Marshall vs. Lily and Ben Franklin', () => {
    // Marshall: $30,000 at 1% for 40 years ≈ $45,000
    expect(Math.round(calcFutureValue(30000, 0.01, 40) / 1000) * 1000).toBe(45000)
    // Lily: $30,000 at 3% for 40 years ≈ $98,000
    expect(Math.round(calcFutureValue(30000, 0.03, 40) / 1000) * 1000).toBe(98000)
    expect(calcRuleOf70Years(1)).toBe(70)
    expect(calcRuleOf70Years(3)).toBeCloseTo(23.33, 2)
    expect(calcRuleOf70Years(7)).toBe(10)
    // Ben Franklin $5,000 at 7% for 200 years using Rule of 70 -> 2^20 * 5000 ≈ $5.24B
    expect(calcRuleOf70FutureValue(5000, 7, 200)).toBeCloseTo(5242880000, -5)
  })
})

describe('ch27Economy - Risk Aversion & Utility', () => {
  it('demonstrates risk aversion for a fair $1,000 coin-flip gamble', () => {
    const res = evaluateCoinFlipGamble(5000, 1000, 0.5)
    expect(res.expectedWealth).toBe(5000)
    expect(res.utilityLoss).toBeGreaterThan(res.utilityGain)
    expect(res.expectedUtility).toBeLessThan(res.utilityCurrent)
    expect(res.willAccept).toBe(false)
  })

  it('solves the game show choice ($4M sure vs 60% $1M / 40% $9M under U = W^(1/2))', () => {
    expect(calcSqrtUtility(4)).toBe(2)
    const res = evaluateTwoOutcomeGamble(4, 1, 9, 0.4)
    expect(res.expectedPrize).toBeCloseTo(4.2, 5)
    expect(res.sureUtility).toBeCloseTo(2.0, 5)
    expect(res.expectedUtility).toBeCloseTo(1.8, 5)
    expect(res.preferSureOption).toBe(true)
  })
})

describe('ch27Economy - Diversification & Risk-Return Trade-off', () => {
  it('reduces firm-specific risk as N grows while market risk (20%) remains', () => {
    const p1 = calcPortfolioStdDev(1)
    const p10 = calcPortfolioStdDev(10)
    const p20 = calcPortfolioStdDev(20)
    const p40 = calcPortfolioStdDev(40)

    expect(p1.totalRisk).toBeCloseTo(49, 1)
    expect(p10.totalRisk).toBeCloseTo(24.5, 1)
    expect(p20.totalRisk).toBeLessThan(p10.totalRisk)
    expect(p40.totalRisk).toBeGreaterThan(20)
    expect(p40.marketRisk).toBe(20)
  })

  it('computes risk-return trade-off along the stock/bond allocation frontier', () => {
    const zero = calcRiskReturnAllocation(0)
    expect(zero.expectedReturn).toBe(3)
    expect(zero.stdDev).toBe(0)

    const half = calcRiskReturnAllocation(50)
    expect(half.expectedReturn).toBeCloseTo(5.5, 2)
    expect(half.stdDev).toBeCloseTo(10, 2)

    const full = calcRiskReturnAllocation(100)
    expect(full.expectedReturn).toBe(8)
    expect(full.stdDev).toBe(20)
    expect(full.range95Low).toBe(-32)
    expect(full.range95High).toBe(48)
  })
})

describe('ch27Economy - Asset Valuation & Efficient Markets', () => {
  it('values a stock from dividends and expected sale price (XYZ Corp example)', () => {
    const val = calcStockIntrinsicValue(5, 3, 120, 0.08)
    expect(val.intrinsicValue).toBeCloseTo(108.15, 2)
    expect(classifyStockValuation(110, val.intrinsicValue)).toBe('overvalued')
    expect(classifyStockValuation(100, val.intrinsicValue)).toBe('undervalued')
    expect(classifyStockValuation(108, val.intrinsicValue)).toBe('fairly-valued')
  })

  it('computes expected coin-flip streaks and index vs. active fund wealth gap', () => {
    expect(calcExpectedCoinFlipStreaks(5000, 10)).toBeCloseTo(4.88, 2)
    const comp = calcActiveVsIndexGrowth(10000, 10, 0.08, 0.0121)
    expect(comp.indexFinal).toBeGreaterThan(comp.activeFinal)
    expect(comp.wealthGap).toBeGreaterThan(2000)
  })

  it('generates deterministic random walk series for a given seed', () => {
    const walkA = generateRandomWalk(100, 20, 7)
    const walkB = generateRandomWalk(100, 20, 7)
    const walkC = generateRandomWalk(100, 20, 99)
    expect(walkA).toEqual(walkB)
    expect(walkA).not.toEqual(walkC)
    expect(walkA).toHaveLength(21)
  })
})
